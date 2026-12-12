// Lab ga 2 tuyến Observability: counter, gauge, histogram và percentile.
// Mô phỏng theo mô hình của Prometheus, dữ liệu giả lập, seed cố định.
// Chạy: node content/code/obs-metrics/buckets.ts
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

// ---------- Counter và rate ----------
type Sample = { t: number; v: number }

// Giống ý tưởng rate() nhưng đơn giản hơn: không ngoại suy ra hai đầu cửa sổ.
// Giá trị tụt xuống được hiểu là process đã khởi động lại (counter về 0).
function simpleRate(samples: Sample[]): number {
  let increase = 0
  for (let i = 1; i < samples.length; i++) {
    const diff = samples[i].v - samples[i - 1].v
    increase += diff >= 0 ? diff : samples[i].v
  }
  return increase / (samples[samples.length - 1].t - samples[0].t)
}

// 10 request/giây, scrape mỗi 15 giây. Pod chết ở giây 66 và chạy lại ngay.
const counterSamples: Sample[] = []
for (let t = 0; t <= 120; t += 15) {
  const v = t < 66 ? 1000 + 10 * t : 10 * (t - 66)
  counterSamples.push({ t, v })
}
const first = counterSamples[0]
const last = counterSamples[counterSamples.length - 1]
const naiveRate = (last.v - first.v) / (last.t - first.t)
const rate = simpleRate(counterSamples)

// ---------- Gauge: số request đang xử lý, lên xuống tự do ----------
const inflight: Sample[] = [
  { t: 0, v: 5 }, { t: 15, v: 12 }, { t: 30, v: 3 }, { t: 45, v: 8 },
]
const rateOnGauge = simpleRate(inflight) // sai cách dùng: coi lần giảm là reset

// ---------- Histogram cổ điển ----------
class Histogram {
  bounds: number[] // cận trên của từng bucket, phần tử cuối là Infinity
  counts: number[] // đếm riêng từng bucket (chưa cộng dồn)
  sum = 0
  count = 0
  constructor(bounds: number[]) {
    this.bounds = bounds
    this.counts = bounds.map(() => 0)
  }
  observe(seconds: number): void {
    const i = this.bounds.findIndex((le) => seconds <= le)
    this.counts[i]++
    this.sum += seconds
    this.count++
  }
  // Những gì /metrics để lộ ra: _bucket{le} cộng dồn
  cumulative(): number[] {
    let running = 0
    return this.counts.map((c) => (running += c))
  }
}

// Giống histogram_quantile: nội suy tuyến tính trong bucket chứa hạng cần tìm.
function histogramQuantile(q: number, bounds: number[], cum: number[]): number {
  const total = cum[cum.length - 1]
  const rank = q * total
  const b = cum.findIndex((c) => c >= rank)
  if (b === bounds.length - 1) return bounds[bounds.length - 2] // rơi vào +Inf
  const lower = b === 0 ? 0 : bounds[b - 1]
  const prev = b === 0 ? 0 : cum[b - 1]
  return lower + (bounds[b] - lower) * ((rank - prev) / (cum[b] - prev))
}

function exactQuantile(q: number, values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b)
  return sorted[Math.ceil(q * sorted.length) - 1] // nearest-rank
}

// ---------- Ba pod, một pod chậm ----------
const BOUNDS = [0.05, 0.1, 0.25, 0.5, 1, 2.5, Infinity]
const rand = mulberry32(20261212)
function lognormal(median: number, sigma: number): number {
  const z = Math.sqrt(-2 * Math.log(1 - rand())) * Math.cos(2 * Math.PI * rand())
  return median * Math.exp(sigma * z)
}
const pods = [
  { name: 'pod-a', median: 0.06, sigma: 0.5 },
  { name: 'pod-b', median: 0.06, sigma: 0.5 },
  { name: 'pod-c', median: 0.35, sigma: 0.4 }, // pod chậm
].map((p) => {
  const h = new Histogram(BOUNDS)
  const raw: number[] = []
  for (let i = 0; i < 2000; i++) {
    const v = lognormal(p.median, p.sigma)
    raw.push(v)
    h.observe(v)
  }
  return { ...p, h, raw }
})

const podP95 = pods.map((p) => exactQuantile(0.95, p.raw))
const avgOfP95 = podP95.reduce((a, b) => a + b, 0) / podP95.length
const pooledP95 = exactQuantile(0.95, pods.flatMap((p) => p.raw))
// sum by (le): cộng bucket cùng le của 3 pod rồi mới tính quantile
const summed = BOUNDS.map((_, i) => pods.reduce((s, p) => s + p.h.cumulative()[i], 0))
const estP95 = histogramQuantile(0.95, BOUNDS, summed)

// ---------- Bucket đặt sai chỗ (tái hiện ví dụ trong tài liệu Prometheus) ----------
const near320: number[] = []
for (let i = 0; i < 1000; i++) near320.push(0.315 + 0.01 * rand())
function estimateWith(bounds: number[]): number {
  const h = new Histogram(bounds)
  near320.forEach((v) => h.observe(v))
  return histogramQuantile(0.95, bounds, h.cumulative())
}
const coarse = estimateWith([0.1, 0.2, 0.3, 0.45, 1, Infinity])
const fine = estimateWith([0.1, 0.2, 0.3, 0.325, 0.35, 0.45, 1, Infinity])
const trueNear320 = exactQuantile(0.95, near320)

const ms = (s: number) => `${Math.round(s * 1000)} ms`
console.log(`Counter: rate đơn giản ${rate.toFixed(2)} req/s, trừ thẳng đầu cuối ${naiveRate.toFixed(2)} req/s`)
console.log(`Gauge in-flight 5 → 12 → 3 → 8: rate đọc thành ${rateOnGauge.toFixed(2)}/s, thay đổi thật ${((8 - 5) / 45).toFixed(2)}/s`)
console.log(`p95 từng pod: ${podP95.map(ms).join(', ')}`)
console.log(`Trung bình ba p95: ${ms(avgOfP95)}`)
console.log(`p95 gộp thật (sort 6000 mẫu): ${ms(pooledP95)}`)
console.log(`Cộng bucket rồi histogram_quantile: ${ms(estP95)}`)
console.log(`Quanh 320 ms: p95 thật ${ms(trueNear320)}, bucket 300–450 cho ${ms(coarse)}, bucket mịn cho ${ms(fine)}`)

let passed = 0
const check = (cond: boolean, msg: string) => { assert.ok(cond, msg); passed++ }
check(Math.abs(rate - 9.5) < 1e-9 && naiveRate < 0, 'rate phải tự xử lý reset')
check(Math.abs(rateOnGauge - (8 - 5) / 45) > 0.1, 'rate trên gauge phải ra số sai')
check(pooledP95 > 1.5 * avgOfP95, 'trung bình ba p95 phải lệch xa p95 gộp')
const b = BOUNDS.findIndex((le) => pooledP95 <= le)
check(estP95 > BOUNDS[b - 1] && estP95 <= BOUNDS[b], 'ước lượng gộp phải nằm cùng bucket với p95 thật')
check(Math.abs(coarse - 0.4425) < 0.005 && Math.abs(fine - trueNear320) < 0.01, 'bucket thưa lệch, bucket mịn gần đúng')
console.log(`Kiểm tra: ${passed}/5 đúng`)
