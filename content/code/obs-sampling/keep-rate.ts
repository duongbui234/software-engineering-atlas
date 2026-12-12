// Lab sampling: head 5% so với tail (lỗi + chậm + nền 5%), rồi chia span cho 2 collector.
// Dữ liệu giả lập bằng PRNG có seed, không phải số đo thật.
import assert from 'node:assert/strict'

type Span = { traceId: string; name: string; start: number; end: number; error: boolean }
type Trace = { traceId: string; spans: Span[]; error: boolean; slow: boolean }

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

const rand = mulberry32(20261212)
const TRACES = 20000
const SLOW_MS = 1500

function newTraceId(): string {
  let hex = ''
  for (let i = 0; i < 4; i++) hex += Math.floor(rand() * 2 ** 32).toString(16).padStart(8, '0')
  return hex // 32 ký tự hex = 128 bit, như trace_id của W3C traceparent
}

// Một lần bấm "Thanh toán": gateway → checkout → Redis → cổng thanh toán → PostgreSQL
function makeTrace(): Trace {
  const traceId = newTraceId()
  const isError = rand() < 0.005
  const isSlow = !isError && rand() < 0.01
  const redis = 1 + rand() * 4
  const pay = isSlow ? 2000 + rand() * 2000 : 80 + rand() * 220
  const db = 5 + rand() * 25
  const failAt = rand() < 0.5 ? 'payment' : 'postgres'
  let t = 2
  const child = (name: string, ms: number): Span => {
    const s = { traceId, name, start: t, end: t + ms, error: isError && name === failAt }
    t += ms
    return s
  }
  const inner = [child('redis', redis), child('payment', pay), child('postgres', db)]
  const checkout: Span = { traceId, name: 'checkout', start: 1, end: t + 1, error: false }
  const gateway: Span = { traceId, name: 'gateway', start: 0, end: t + 2, error: false }
  return { traceId, spans: [gateway, checkout, ...inner], error: isError, slow: isSlow }
}

// Head sampling nhất quán: lấy 56 bit thấp của trace_id làm R, giữ khi R >= ngưỡng T.
// Service nào cũng tính được cùng kết quả chỉ từ trace_id, không cần hỏi nhau.
function headKeep(traceId: string, ratio: number): boolean {
  const r = BigInt('0x' + traceId.slice(-14))
  const threshold = BigInt(Math.round((1 - ratio) * 2 ** 56))
  return r >= threshold
}

// Tail sampling: chỉ nhìn được những span đã tới tay mình.
function tailKeep(spans: Span[], ratio: number): boolean {
  if (spans.some((s) => s.error)) return true
  const start = Math.min(...spans.map((s) => s.start))
  const end = Math.max(...spans.map((s) => s.end))
  if (end - start > SLOW_MS) return true
  return headKeep(spans[0].traceId, ratio)
}

function fnv1a(text: string): number {
  let h = 0x811c9dc5
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193) >>> 0
  return h
}

// Hai collector cùng chạy tail sampling; trả về các trace được giữ ĐỦ 5 span.
function twoCollectors(traces: Trace[], pick: (s: Span) => number): Set<string> {
  const inbox: Map<string, Span[]>[] = [new Map(), new Map()]
  for (const tr of traces) {
    for (const s of tr.spans) {
      const box = inbox[pick(s)]
      box.set(s.traceId, [...(box.get(s.traceId) ?? []), s])
    }
  }
  const keptSpans = new Map<string, number>()
  for (const box of inbox) {
    for (const [id, spans] of box) {
      if (tailKeep(spans, 0.05)) keptSpans.set(id, (keptSpans.get(id) ?? 0) + spans.length)
    }
  }
  return new Set([...keptSpans].filter(([, n]) => n === 5).map(([id]) => id))
}

const traces = Array.from({ length: TRACES }, makeTrace)
const errors = traces.filter((t) => t.error)
const slows = traces.filter((t) => t.slow)

const head = traces.filter((t) => headKeep(t.traceId, 0.05))
const tail = traces.filter((t) => tailKeep(t.spans, 0.05))
const count = (list: Trace[], f: (t: Trace) => boolean) => list.filter(f).length

console.log(`Giả lập: ${TRACES} trace, ${errors.length} lỗi, ${slows.length} chậm (> ${SLOW_MS} ms)`)
console.log(`Head 5%: giữ ${head.length} trace (${head.length * 5} span), lỗi ${count(head, (t) => t.error)}/${errors.length}, chậm ${count(head, (t) => t.slow)}/${slows.length}`)
console.log(`Tail: giữ ${tail.length} trace (${tail.length * 5} span), lỗi ${count(tail, (t) => t.error)}/${errors.length}, chậm ${count(tail, (t) => t.slow)}/${slows.length}`)
console.log(`Ước lượng số lỗi từ head: ${count(head, (t) => t.error)} × 20 = ${count(head, (t) => t.error) * 20} (thật: ${errors.length})`)

// Gateway và checkout tự quyết, chỉ dựa vào trace_id
const gatewaySays = traces.map((t) => headKeep(t.traceId, 0.05))
const checkoutSays = traces.map((t) => headKeep(t.traceId, 0.05))
const agree = gatewaySays.every((v, i) => v === checkoutSays[i])
console.log(`Gateway và checkout quyết định giống nhau: ${agree ? 'có' : 'không'} (${TRACES} trace)`)

const randomSplit = twoCollectors(traces, () => (rand() < 0.5 ? 0 : 1))
const hashSplit = twoCollectors(traces, (s) => fnv1a(s.traceId) % 2)
const fullErrors = (kept: Set<string>) => errors.filter((t) => kept.has(t.traceId)).length
const fullSlows = (kept: Set<string>) => slows.filter((t) => kept.has(t.traceId)).length
console.log(`2 collector, chia span ngẫu nhiên: trace lỗi giữ đủ ${fullErrors(randomSplit)}/${errors.length}, trace chậm giữ đủ ${fullSlows(randomSplit)}/${slows.length}`)
console.log(`2 collector, chia theo hash(trace_id): trace lỗi giữ đủ ${fullErrors(hashSplit)}/${errors.length}, trace chậm giữ đủ ${fullSlows(hashSplit)}/${slows.length}`)

let ok = 0
const checks: [string, () => void][] = [
  ['head nhất quán giữa hai service', () => assert.ok(agree)],
  ['head 5% bỏ lỡ phần lớn trace lỗi', () => assert.ok(count(head, (t) => t.error) < errors.length / 5)],
  ['tail giữ mọi trace lỗi và chậm', () => {
    assert.equal(count(tail, (t) => t.error), errors.length)
    assert.equal(count(tail, (t) => t.slow), slows.length)
  }],
  ['chia ngẫu nhiên làm vỡ trace lỗi', () => assert.ok(fullErrors(randomSplit) < errors.length)],
  ['chia theo trace_id khớp với một collector', () => {
    assert.equal(fullErrors(hashSplit), errors.length)
    assert.equal(fullSlows(hashSplit), slows.length)
    assert.equal(hashSplit.size, tail.length)
  }],
]
for (const [, run] of checks) {
  run()
  ok++
}
console.log(`Kiểm tra: ${ok}/${checks.length} đúng`)
