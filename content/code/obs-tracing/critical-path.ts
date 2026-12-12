// Lab: traceparent (W3C Trace Context) và critical path của một trace thanh toán.
// Dữ liệu giả lập, cố định. Chạy: node content/code/obs-tracing/critical-path.ts
import assert from 'node:assert/strict'

// ---------- 1. ID ngẫu nhiên nhưng lặp lại được (PRNG có seed) ----------
function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return (t ^ (t >>> 14)) >>> 0
  }
}
const rand = mulberry32(20261212)
function randomHex(bytes: number): string {
  let out = ''
  while (out.length < bytes * 2) out += rand().toString(16).padStart(8, '0')
  return out.slice(0, bytes * 2)
}

// ---------- 2. traceparent: version-traceid-parentid-flags ----------
type TraceContext = { traceId: string; parentId: string; flags: number }
const LOWER_HEX = /^[0-9a-f]+$/
const ALL_ZERO = /^0+$/

function parseTraceparent(header: string): TraceContext | null {
  const parts = header.split('-')
  if (parts.length < 4) return null
  const [version, traceId, parentId, flags] = parts
  if (version.length !== 2 || !LOWER_HEX.test(version) || version === 'ff') return null
  if (version === '00' && parts.length !== 4) return null // version 00 có đúng 4 trường
  if (traceId.length !== 32 || !LOWER_HEX.test(traceId) || ALL_ZERO.test(traceId)) return null
  if (parentId.length !== 16 || !LOWER_HEX.test(parentId) || ALL_ZERO.test(parentId)) return null
  if (flags.length !== 2 || !LOWER_HEX.test(flags)) return null
  return { traceId, parentId, flags: parseInt(flags, 16) }
}

function formatTraceparent(ctx: TraceContext): string {
  return `00-${ctx.traceId}-${ctx.parentId}-${ctx.flags.toString(16).padStart(2, '0')}`
}

const isSampled = (ctx: TraceContext): boolean => (ctx.flags & 0x01) === 0x01

// Bên nhận: header hỏng thì bỏ qua, bắt đầu trace mới và xóa tracestate.
function receive(headers: { traceparent?: string; tracestate?: string }) {
  const incoming = headers.traceparent ? parseTraceparent(headers.traceparent) : null
  const spanId = randomHex(8)
  if (!incoming) {
    return { traceId: randomHex(16), parentSpanId: null, spanId, tracestate: undefined, continued: false }
  }
  return { traceId: incoming.traceId, parentSpanId: incoming.parentId, spanId, tracestate: headers.tracestate, continued: true }
}

// ---------- 3. Một trace thanh toán giả lập (đơn vị: ms) ----------
type Kind = 'SERVER' | 'CLIENT' | 'INTERNAL' | 'PRODUCER' | 'CONSUMER'
type Span = {
  label: string; name: string; kind: Kind; spanId: string; parentId: string | null
  start: number; end: number; status: 'UNSET' | 'ERROR' | 'OK'
}

function buildCheckoutTrace(promoMs: number, stockRetry: boolean): Span[] {
  const spans: Span[] = []
  const add = (label: string, name: string, kind: Kind, parent: Span | null, start: number, end: number, status: Span['status'] = 'UNSET'): Span => {
    const s = { label, name, kind, spanId: randomHex(8), parentId: parent ? parent.spanId : null, start, end, status }
    spans.push(s)
    return s
  }
  const gw = add('gateway', 'POST /checkout', 'SERVER', null, 0, 0)
  const co = add('checkout', 'POST /checkout', 'SERVER', gw, 40, 0)
  const fork = 60 // checkout bắt đầu hai lời gọi song song
  let stockEnd: number
  if (stockRetry) {
    add('giữ kho #1', 'redis EVAL reserve', 'CLIENT', co, fork, fork + 300, 'ERROR') // hết timeout 300 ms
    add('giữ kho #2', 'redis EVAL reserve', 'CLIENT', co, fork + 340, fork + 620) // chờ 40 ms rồi thử lại
    stockEnd = fork + 620
  } else {
    add('giữ kho', 'redis EVAL reserve', 'CLIENT', co, fork, fork + 280)
    stockEnd = fork + 280
  }
  add('khuyến mãi', 'GET /promotions', 'CLIENT', co, fork, fork + promoMs)
  let t = Math.max(stockEnd, fork + promoMs) + 20 // chờ cả hai nhánh xong
  add('cổng thanh toán', 'POST /charges', 'CLIENT', co, t, t + 550)
  t += 550 + 20
  add('lưu đơn', 'INSERT orders', 'CLIENT', co, t, t + 430)
  co.end = t + 430 + 60
  gw.end = co.end + 40
  return spans
}

// ---------- 4. Self time và critical path ----------
const childrenOf = (spans: Span[], p: Span) => spans.filter((s) => s.parentId === p.spanId)

function selfTime(spans: Span[], span: Span): number {
  const iv = childrenOf(spans, span)
    .map((c) => [Math.max(c.start, span.start), Math.min(c.end, span.end)])
    .filter(([a, b]) => b > a)
    .sort((x, y) => x[0] - y[0])
  let covered = 0, curStart = -1, curEnd = -1
  for (const [a, b] of iv) {
    if (a > curEnd) { covered += curEnd - curStart; curStart = a; curEnd = b } else curEnd = Math.max(curEnd, b)
  }
  covered += curEnd - curStart
  return span.end - span.start - covered
}

// Đi lùi từ lúc span kết thúc: chọn con kết thúc muộn nhất mà vẫn trước "con trỏ".
function criticalPath(spans: Span[], span: Span, out = new Map<string, number>()): Map<string, number> {
  out.set(span.label, out.get(span.label) ?? 0)
  let cursor = span.end
  const kids = childrenOf(spans, span)
  for (;;) {
    const next = kids.filter((c) => c.end <= cursor && c.start >= span.start).sort((a, b) => b.end - a.end)[0]
    if (!next) break
    out.set(span.label, out.get(span.label)! + (cursor - next.end)) // khoảng span tự làm
    criticalPath(spans, next, out)
    cursor = next.start
  }
  out.set(span.label, out.get(span.label)! + (cursor - span.start))
  return out
}

const total = (spans: Span[]) => spans[0].end - spans[0].start

// ---------- 5. Chạy và tự kiểm ----------
let passed = 0, checks = 0
const check = (cond: boolean, what: string) => { checks++; assert.ok(cond, what); passed++ }

const root = { traceId: randomHex(16), parentId: randomHex(8), flags: 0x01 }
const sent = formatTraceparent(root)
const got = receive({ traceparent: sent, tracestate: 'shop=a1' })
check(got.continued && got.traceId === root.traceId && got.parentSpanId === root.parentId, 'nối tiếp trace')
check(isSampled(root) && !isSampled({ ...root, flags: 0x00 }), 'bit sampled')

const bad = [
  `00-${'0'.repeat(32)}-${root.parentId}-01`, // trace-id toàn 0
  `00-${root.traceId}-${'0'.repeat(16)}-01`, // parent-id toàn 0
  `00-${root.traceId.slice(2)}-${root.parentId}-01`, // trace-id thiếu 2 ký tự
  `00-${root.traceId.toUpperCase()}-${root.parentId}-01`, // chữ hoa
  `ff-${root.traceId}-${root.parentId}-01`, // version ff
]
const restarted = bad.map((h) => receive({ traceparent: h, tracestate: 'shop=a1' }))
check(restarted.every((r) => !r.continued && r.tracestate === undefined && r.traceId !== root.traceId), 'header xấu')
check(parseTraceparent(`01-${root.traceId}-${root.parentId}-01-x`) !== null, 'version cao hơn vẫn đọc 4 trường đầu')

const trace = buildCheckoutTrace(590, true)
const cp = criticalPath(trace, trace[0])
const startOf = (label: string) => trace.find((s) => s.label === label)!.start
const onPath = [...cp.entries()].sort((a, b) => startOf(a[0]) - startOf(b[0])) // theo thời gian
const sumSelf = trace.reduce((s, sp) => s + selfTime(trace, sp), 0)
check(onPath.reduce((s, [, ms]) => s + ms, 0) === total(trace), 'critical path cộng lại đúng bằng tổng')

const leaves = trace.filter((s) => childrenOf(trace, s).length === 0)
const slowest = leaves.sort((a, b) => (b.end - b.start) - (a.end - a.start))[0]
check(slowest.label === 'khuyến mãi' && !cp.has(slowest.label), 'span chậm nhất không nằm trên critical path')

const fasterPromo = total(buildCheckoutTrace(100, true))
const noRetry = buildCheckoutTrace(590, false)
const both = total(buildCheckoutTrace(100, false))
check(fasterPromo === 1800, 'tối ưu khuyến mãi không giúp gì')
check(total(noRetry) === 1770 && criticalPath(noRetry, noRetry[0]).has('khuyến mãi'), 'critical path đổi chỗ')

console.log(`traceparent gateway gửi: ${sent} (sampled: ${isSampled(root) ? 'có' : 'không'})`)
console.log(`checkout nhận: cùng trace_id, span cha = ${got.parentSpanId}, tracestate giữ nguyên`)
console.log(`Header xấu bị bỏ qua: ${restarted.filter((r) => !r.continued).length}/${bad.length}, mỗi lần mở trace mới và xóa tracestate`)
console.log(`Trace: ${trace.length} span, tổng ${total(trace)} ms; cộng self time từng span = ${sumSelf} ms`)
console.log(`Critical path (ms): ${onPath.map(([l, ms]) => `${l} ${ms}`).join(' > ')}`)
console.log(`Span lá chậm nhất: ${slowest.label} ${slowest.end - slowest.start} ms, trên critical path: ${cp.has(slowest.label) ? 'có' : 'không'}`)
console.log(`Khuyến mãi còn 100 ms: tổng ${fasterPromo} ms`)
console.log(`Giữ kho không phải thử lại: tổng ${total(noRetry)} ms (khuyến mãi lên critical path)`)
console.log(`Sửa cả hai: tổng ${both} ms`)
console.log(`Kiểm tra: ${passed}/${checks} đúng`)
