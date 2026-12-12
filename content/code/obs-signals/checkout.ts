// Lab giả lập: 2000 lần bấm "Thanh toán" qua 3 pod của dịch vụ checkout.
// Mỗi request phát đủ ba tín hiệu: dòng log có cấu trúc, số đo metric, trace gồm nhiều span.
// Cả ba mang chung trace_id, nên đi được từ con số p99 xấu tới đúng pod và đúng bước chậm.
// Chạy: node content/code/obs-signals/checkout.ts (Node 22.18+ tự bỏ type)
import assert from "node:assert/strict"

// PRNG có seed: chạy lần nào cũng ra cùng một bộ số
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
const rand = mulberry32(42)
const between = (lo: number, hi: number) => Math.round(lo + rand() * (hi - lo))
const hex = (n: number) => Array.from({ length: n }, () => Math.floor(rand() * 16).toString(16)).join("")

type LogRecord = { trace_id: string; span_id: string; "service.name": string; pod: string; step: string; duration_ms: number; msg: string }
type Span = { trace_id: string; span_id: string; parent_id: string | null; name: string; pod: string; duration_ms: number }

// Ba "kho" mà người trực đọc: kho log, kho metric, kho trace
const logStore: LogRecord[] = []
const metricStore = { requests: 0, durations: [] as number[] } // đếm + danh sách thời gian (đã gộp, không còn trace_id)
const traceStore = new Map<string, Span[]>()

const PODS = ["checkout-a", "checkout-b", "checkout-c"]
const STEPS = ["giu-kho", "goi-cong-thanh-toan", "luu-don"]

function stepDuration(pod: string, step: string): number {
  if (step === "giu-kho") return between(1, 4)
  if (step === "luu-don") return between(5, 15)
  // checkout-c dùng một kết nối hỏng tới cổng thanh toán: 6% request của nó treo vài giây
  if (pod === "checkout-c" && rand() < 0.06) return between(4000, 8000)
  return between(40, 90)
}

function checkout(i: number): void {
  const pod = PODS[i % PODS.length]
  const traceId = hex(32)
  const rootId = hex(16)
  const spans: Span[] = []
  let total = between(2, 6) // thời gian ở cổng API trước khi tới pod
  for (const step of STEPS) {
    const ms = stepDuration(pod, step)
    const spanId = hex(16)
    spans.push({ trace_id: traceId, span_id: spanId, parent_id: rootId, name: step, pod, duration_ms: ms })
    logStore.push({ trace_id: traceId, span_id: spanId, "service.name": "checkout", pod, step, duration_ms: ms, msg: "xong bước" })
    total += ms
  }
  spans.unshift({ trace_id: traceId, span_id: rootId, parent_id: null, name: "POST /checkout", pod, duration_ms: total })
  traceStore.set(traceId, spans)
  metricStore.requests += 1
  metricStore.durations.push(total)
}

// Probe từ ngoài (black-box): gọi GET /health trên từng pod.
// /health chỉ hỏi "process còn sống không", không đi qua cổng thanh toán, nên vẫn 200.
function probeHealth(pod: string): number {
  return PODS.includes(pod) ? 200 : 503
}

for (let i = 0; i < 2000; i++) checkout(i)
const probes = Array.from({ length: 10 }, (_, i) => probeHealth(PODS[i % PODS.length]))

const sorted = [...metricStore.durations].sort((a, b) => a - b)
const pct = (p: number) => sorted[Math.ceil((p / 100) * sorted.length) - 1] // nearest-rank
const avg = Math.round(sorted.reduce((s, x) => s + x, 0) / sorted.length)
const DASHBOARD_LIMIT_MS = 300

// Metric chỉ nói "có request chậm". Muốn biết request nào, phải tìm trace chậm nhất
// (ở hệ thật, exemplar gắn sẵn trace_id vào điểm metric; ở đây mình quét kho trace).
const slowest = [...traceStore.values()]
  .map((spans) => spans[0])
  .sort((a, b) => b.duration_ms - a.duration_ms)
  .slice(0, 5)

// Lọc kho log theo trace_id của từng request chậm: pod nào, bước nào ăn thời gian
const culprits = slowest.map((root) => {
  const lines = logStore.filter((l) => l.trace_id === root.trace_id)
  const worst = lines.reduce((a, b) => (b.duration_ms > a.duration_ms ? b : a))
  return { traceId: root.trace_id, total: root.duration_ms, pod: worst.pod, step: worst.step, stepMs: worst.duration_ms, lines: lines.length }
})

console.log(`Lab giả lập: ${metricStore.requests} lần bấm "Thanh toán" qua ${PODS.length} pod (seed 42)`)
console.log(`Dashboard: độ trễ trung bình ${avg} ms (ngưỡng ${DASHBOARD_LIMIT_MS} ms) → ${avg < DASHBOARD_LIMIT_MS ? "xanh" : "đỏ"}`)
console.log(`Probe ngoài: ${probes.filter((c) => c === 200).length}/${probes.length} lần GET /health trả 200`)
console.log(`Metric: p50 = ${pct(50)} ms, p95 = ${pct(95)} ms, p99 = ${pct(99)} ms`)
const first = culprits[0]
console.log(`Trace chậm nhất: ${first.traceId.slice(0, 8)}… tổng ${first.total} ms`)
console.log(`Log lọc theo trace_id đó: ${first.lines} dòng, pod=${first.pod}, bước ${first.step} = ${first.stepMs} ms`)
const allC = culprits.filter((c) => c.pod === "checkout-c").length
const allPay = culprits.filter((c) => c.step === "goi-cong-thanh-toan").length
console.log(`5 trace chậm nhất: ${allC}/5 ở checkout-c, ${allPay}/5 chậm ở bước goi-cong-thanh-toan`)

const checks = [
  avg < DASHBOARD_LIMIT_MS, // trung bình trông ổn
  probes.every((c) => c === 200), // probe ngoài vẫn xanh
  pct(99) > 10 * pct(50), // nhưng đuôi p99 xấu
  allC === 5 && allPay === 5, // nối bằng trace_id chỉ ra đúng pod và đúng bước
]
for (const ok of checks) assert.ok(ok)
console.log(`Kiểm tra: ${checks.filter(Boolean).length}/${checks.length} đúng`)
