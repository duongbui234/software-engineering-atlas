// Lab: cảnh báo ngưỡng thô so với cảnh báo burn rate đa cửa sổ (SLO 99,9%),
// rồi gộp nhóm, khử trùng lặp và inhibition kiểu Alertmanager.
// Dữ liệu giả lập: 3 ngày 8 giờ theo phút, PRNG có seed, không phải số đo thật.
import assert from 'node:assert/strict'

function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const rand = mulberry32(20261212)
const MIN = 3 * 24 * 60 + 8 * 60 // 3 ngày + 8 giờ, mỗi ô là một phút
const at = (day: number, h: number, m: number) => (day - 1) * 1440 + h * 60 + m
const SALE_START = at(3, 20, 0)
const SALE_END = at(3, 21, 0)
const INCIDENT_START = at(3, 20, 6) // cổng thanh toán ngoài timeout
const INCIDENT_END = at(3, 20, 18) // 12 phút, 25% request lỗi
const LEAK_START = at(1, 12, 0) // lỗi rỉ rả: 0,3% request lỗi kéo dài

const requests: number[] = []
const errors: number[] = []
for (let t = 0; t < MIN; t++) {
  const n = t >= SALE_START && t < SALE_END ? 5000 : 200
  let p = 0.0002
  if (t >= LEAK_START) p += 0.003
  if (t >= INCIDENT_START && t < INCIDENT_END) p = 0.25
  let e = 0
  for (let i = 0; i < n; i++) if (rand() < p) e++
  requests.push(n)
  errors.push(e)
}

// Tổng cộng dồn để tính tỉ lệ lỗi trong một cửa sổ bất kỳ.
const cum = (xs: number[]) => xs.reduce((acc, x) => { acc.push(acc[acc.length - 1] + x); return acc }, [0])
const R = cum(requests)
const E = cum(errors)
function ratio(t: number, windowMin: number): number {
  const from = Math.max(0, t + 1 - windowMin)
  return (E[t + 1] - E[from]) / (R[t + 1] - R[from])
}

const BUDGET = 1 - 0.999 // SLO 99,9% → được lỗi 0,1%
const burn = (t: number, w: number) => ratio(t, w) / BUDGET

// Bảng của SRE workbook cho SLO 99,9%: cửa sổ ngắn = 1/12 cửa sổ dài.
const pageRule = (t: number) =>
  (burn(t, 60) > 14.4 && burn(t, 5) > 14.4) || (burn(t, 360) > 6 && burn(t, 30) > 6)
const longOnlyRule = (t: number) => burn(t, 60) > 14.4 || burn(t, 360) > 6
const ticketRule = (t: number) => burn(t, 4320) > 1 && burn(t, 360) > 1
const rawRule = (t: number) => ratio(t, 1) > 0.01 // "lỗi > 1% trong 1 phút"

type Episode = { start: number; end: number }
// Mỗi lần chuyển sang firing là một lần gọi. keepFor mô phỏng keep_firing_for.
function evaluate(rule: (t: number) => boolean, keepFor = 0): Episode[] {
  const eps: Episode[] = []
  let firing = false
  let lastTrue = -Infinity
  for (let t = 0; t < MIN; t++) {
    if (rule(t)) lastTrue = t
    const now = t - lastTrue <= keepFor
    if (now && !firing) eps.push({ start: t, end: MIN })
    if (!now && firing) eps[eps.length - 1].end = t
    firing = now
  }
  return eps
}

const hhmm = (t: number) =>
  `ngày ${Math.floor(t / 1440) + 1} ${String(Math.floor((t % 1440) / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`

const raw = evaluate(rawRule)
const rawKeep = evaluate(rawRule, 10)
const page = evaluate(pageRule)
const longOnly = evaluate(longOnlyRule)
const ticket = evaluate(ticketRule, 30) // keep_firing_for 30 phút: ticket không mở rồi đóng liên tục
const pageHit = page.find((e) => e.start >= INCIDENT_START)!
const longHit = longOnly.find((e) => e.start >= INCIDENT_START)!

console.log(`Ngưỡng thô (lỗi > 1%/phút): ${raw.length} lần gọi`)
console.log(`Ngưỡng thô + keep_firing_for 10 phút: ${rawKeep.length} lần gọi`)
console.log(`Burn rate đa cửa sổ: ${page.length} lần gọi, kêu lúc ${hhmm(pageHit.start)}, tắt lúc ${hhmm(pageHit.end)}`)
console.log(`Chỉ cửa sổ dài (1h, 6h): tắt lúc ${hhmm(longHit.end)}`)
console.log(`Lỗi rỉ rả 0,3%: không gọi ai, mở ticket lúc ${hhmm(ticket[0].start)}`)

// Phần 2: 2 bản Prometheus (HA) cùng gửi 40 cảnh báo CPU theo pod + 1 cảnh báo triệu chứng.
type Alert = { labels: Record<string, string> }
const incoming: Alert[] = []
for (const replica of ['prom-a', 'prom-b']) {
  void replica // hai bản gửi cùng một tập nhãn
  for (let i = 1; i <= 40; i++) {
    incoming.push({ labels: { alertname: 'HighCpu', service: 'checkout', pod: `checkout-${i}`, severity: 'warning' } })
  }
  incoming.push({ labels: { alertname: 'CheckoutErrorBudgetBurn', service: 'checkout', severity: 'page' } })
}

const fingerprint = (a: Alert) => Object.entries(a.labels).sort().map(([k, v]) => `${k}=${v}`).join(',')
const unique = [...new Map(incoming.map((a) => [fingerprint(a), a])).values()]

// inhibit_rules: nguồn = cảnh báo triệu chứng, đích = severity warning, equal: [service]
const sources = unique.filter((a) => a.labels.alertname === 'CheckoutErrorBudgetBurn')
const inhibited = (a: Alert) =>
  a.labels.severity === 'warning' && sources.some((s) => s.labels.service === a.labels.service)

const groupBy = (alerts: Alert[]) => new Set(alerts.map((a) => `${a.labels.alertname}/${a.labels.service}`))
const groupsNoInhibit = groupBy(unique)
const groups = groupBy(unique.filter((a) => !inhibited(a)))

console.log(`Alertmanager: nhận ${incoming.length} → khử trùng còn ${unique.length} → gộp nhóm còn ${groupsNoInhibit.size} → chặn CPU còn ${groups.size} thông báo: ${[...groups].join(', ')}`)

const checks = [
  raw.length > 20, // ngưỡng thô nhấp nháy nhiều lần
  pageHit.start - INCIDENT_START <= 2 && page.length === 1, // bắt sự cố nặng trong ≤ 2 phút, và chỉ gọi đúng một lần
  pageHit.end - INCIDENT_END <= 35 && longHit.end - INCIDENT_END > 240, // cửa sổ ngắn cho tắt nhanh
  ticket.length === 1 && ticket[0].start < SALE_START, // lỗi rỉ rả ra ticket, không ra page
  unique.length === 41 && groupsNoInhibit.size === 2 && groups.size === 1,
]
checks.forEach((ok, i) => assert.ok(ok, `kiểm tra ${i + 1} sai`))
console.log(`Kiểm tra: ${checks.filter(Boolean).length}/${checks.length} đúng`)
