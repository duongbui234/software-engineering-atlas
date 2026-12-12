// Lab: một phút giả lập quanh 20:00 của trang thanh toán flash-sale.
// Tính RED theo route, USE cho pool kết nối PostgreSQL,
// rồi đếm số time series khi chọn nhãn đúng và khi gắn nhãn sai.
// Mọi con số là dữ liệu giả lập (PRNG có seed), không phải số đo thật.
import assert from 'node:assert/strict'

function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const rnd = mulberry32(20)
const between = (lo: number, hi: number) => lo + rnd() * (hi - lo)
const pick = <T>(xs: T[]) => xs[Math.floor(rnd() * xs.length)]

type Req = {
  at: number // ms tính từ 20:00:00
  method: string
  rawUrl: string
  userId: string
  pod: string
  status: number
  ms: number // thời gian xử lý
}

const WINDOW_MS = 60_000
const PODS = ['pod-a', 'pod-b', 'pod-c']
const POOL_SIZE = 20 // số kết nối PostgreSQL của pool
const ACQUIRE_TIMEOUT_MS = 250 // chờ quá mức này thì bỏ, trả 503

// Chuẩn hóa URL thô thành route mẫu: /orders/48213 -> /orders/{id}
function normalize(url: string): string {
  return url.replace(/\/\d+(?=\/|$)/g, '/{id}')
}

// Sinh request thô (chưa có status cho checkout, pool quyết định sau)
const reqs: Req[] = []
function add(n: number, method: string, path: string, burst: number) {
  for (let i = 0; i < n; i++) {
    // một phần dồn vào 10 giây đầu (mở bán), phần còn lại rải đều
    const at = rnd() < burst ? between(0, 10_000) : between(0, WINDOW_MS)
    const id = Math.floor(between(10_000, 99_999))
    reqs.push({
      at, method, rawUrl: path.replace('{id}', String(id)),
      userId: 'u' + Math.floor(between(1, 5_000)), pod: pick(PODS), status: 200, ms: 0,
    })
  }
}
add(18_000, 'GET', '/products/{id}', 0.2)
add(6_000, 'GET', '/orders/{id}', 0.1)
add(6_000, 'POST', '/checkout', 0.7)
reqs.sort((x, y) => x.at - y.at)

// Pool kết nối: mỗi kết nối nhớ lúc nó rảnh lại (freeAt).
// Request checkout lấy kết nối rảnh sớm nhất; chờ quá hạn thì lỗi timeout.
const freeAt: number[] = new Array(POOL_SIZE).fill(0)
let busyMs = 0, busyBurstMs = 0, waitMs = 0, waited = 0, timeouts = 0
for (const r of reqs) {
  if (r.method !== 'POST') {
    r.ms = between(5, 60)
    const x = rnd()
    r.status = x < 0.02 ? 404 : x < 0.023 ? 500 : 200
    continue
  }
  if (rnd() < 0.03) { r.status = 400; r.ms = between(2, 8); continue } // dữ liệu gửi lên sai
  let k = 0
  for (let i = 1; i < POOL_SIZE; i++) if (freeAt[i] < freeAt[k]) k = i
  const start = Math.max(r.at, freeAt[k])
  const wait = start - r.at
  if (wait > 0) waited++
  if (wait > ACQUIRE_TIMEOUT_MS) {
    timeouts++
    waitMs += ACQUIRE_TIMEOUT_MS
    r.status = 503
    r.ms = ACQUIRE_TIMEOUT_MS + between(1, 5)
    continue
  }
  const hold = between(30, 80) // giữ kết nối để trừ kho và ghi đơn
  freeAt[k] = start + hold
  busyMs += hold
  busyBurstMs += Math.max(0, Math.min(start + hold, 10_000) - Math.min(start, 10_000))
  waitMs += wait
  r.ms = wait + hold + between(10, 30)
}

// RED theo route (lỗi = 5xx, phía server chịu trách nhiệm)
function p95(xs: number[]): number {
  if (xs.length === 0) return 0
  const s = [...xs].sort((a, b) => a - b)
  return s[Math.ceil(0.95 * s.length) - 1]
}
const red = new Map<string, { n: number; err: number; okMs: number[]; errMs: number[] }>()
for (const r of reqs) {
  const key = r.method + ' ' + normalize(r.rawUrl)
  const e = red.get(key) ?? { n: 0, err: 0, okMs: [], errMs: [] }
  e.n++
  if (r.status >= 500) { e.err++; e.errMs.push(r.ms) } else e.okMs.push(r.ms)
  red.set(key, e)
}
console.log('RED theo route (cửa sổ 60 giây):')
for (const [route, e] of red) {
  const errP95 = e.err > 0 ? ` | p95 lỗi ${Math.round(p95(e.errMs))} ms` : ''
  console.log(`  ${route.padEnd(20)} ${String(Math.round(e.n / 60)).padStart(3)} req/s | lỗi ${(100 * e.err / e.n).toFixed(1)}% | p95 thành công ${Math.round(p95(e.okMs))} ms${errP95}`)
}

// USE cho pool kết nối
const util60 = busyMs / (POOL_SIZE * WINDOW_MS)
const util10 = busyBurstMs / (POOL_SIZE * 10_000)
const avgQueue = waitMs / WINDOW_MS // Little: số request chờ trung bình = tổng thời gian chờ / cửa sổ
console.log('USE cho pool PostgreSQL (20 kết nối):')
console.log(`  Utilization ${Math.round(util60 * 100)}% cả phút, ${Math.round(util10 * 100)}% trong 10 giây đầu`)
console.log(`  Saturation: ${waited} request phải chờ, trung bình cả phút ${avgQueue.toFixed(1)} request đứng chờ`)
console.log(`  Errors: ${timeouts} lần hết hạn chờ kết nối (${ACQUIRE_TIMEOUT_MS} ms)`)

// Đếm time series của http_requests_total
const statusClass = (s: number) => Math.floor(s / 100) + 'xx'
function countSeries(labels: (r: Req) => string[]): number {
  return new Set(reqs.map((r) => labels(r).join('|'))).size
}
const good = countSeries((r) => [normalize(r.rawUrl), r.method, statusClass(r.status), r.pod])
const bad = countSeries((r) => [r.rawUrl, r.method, statusClass(r.status), r.pod, r.userId])
const HIST_SERIES_PER_SET = 11 + 2 // 10 mốc bucket + le="+Inf", cộng _sum và _count
console.log('Số time series của http_requests_total:')
console.log(`  {route, method, status_class, pod}: ${good}`)
console.log(`  thêm user_id và URL thô:           ${bad}`)
console.log(`  histogram độ trễ 10 mốc với nhãn tốt: ${good} × ${HIST_SERIES_PER_SET} = ${good * HIST_SERIES_PER_SET}`)

// Tự kiểm
const checkout = red.get('POST /checkout')!
const checks: [string, boolean][] = [
  ['chuẩn hóa route', normalize('/orders/48213') === '/orders/{id}' && normalize('/checkout') === '/checkout'],
  ['nhãn tốt không vượt tích số giá trị (3 route × 3 lớp status × 3 pod)', good <= 3 * 3 * 3],
  ['nhãn sai làm số series tăng hơn 500 lần', bad > 500 * good],
  ['lỗi checkout (RED) đúng bằng lỗi pool (USE)', checkout.err === timeouts && timeouts > 0],
  ['trung bình cả phút che mất đợt dồn', util10 > 0.85 && util60 < 0.5],
]
let ok = 0
for (const [name, pass] of checks) {
  assert.ok(pass, name)
  ok++
}
console.log(`Kiểm tra: ${ok}/${checks.length} đúng`)
