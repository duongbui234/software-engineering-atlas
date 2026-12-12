// SLI, SLO, error budget và burn rate trên 30 ngày dữ liệu giả lập theo phút.
// Chạy: node content/code/obs-slo/budget.ts (Node 22.6+ tự bỏ type)
import assert from 'node:assert/strict'

const SLO = 0.999 // 99,9% request thanh toán tốt
const DAYS = 30
const MIN_PER_DAY = 24 * 60
const PERIOD_MIN = DAYS * MIN_PER_DAY // 43.200 phút

// PRNG có seed để lần chạy nào cũng ra cùng số
function mulberry32(seed: number): () => number {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const rand = mulberry32(2026)

type Minute = { valid: number; bad: number } // bad = 5xx hoặc chậm hơn 800ms
const at = (day: number, h: number, m: number) => (day - 1) * MIN_PER_DAY + h * 60 + m

// Các sự cố giả lập: [phút bắt đầu, số phút, tỉ lệ lỗi, hệ số traffic]
const incidents = [
  { name: 'Sự cố ngày 6 (2% lỗi, 2 giờ)', start: at(6, 14, 0), len: 120, errorRate: 0.02, traffic: 1 },
  { name: 'Sự cố ngày 13 (sập 8 phút)', start: at(13, 10, 0), len: 8, errorRate: 1, traffic: 1 },
  { name: 'Mở bán ngày 25 (20:00-20:10)', start: at(25, 20, 0), len: 10, errorRate: 0.025, traffic: 50 },
]

const minutes: Minute[] = []
for (let i = 0; i < PERIOD_MIN; i++) {
  const hour = Math.floor((i % MIN_PER_DAY) / 60)
  let traffic = hour >= 8 ? 400 : 80 // ban ngày đông, ban đêm vắng
  let errorRate = 0.0001 // lỗi nền 0,01%
  for (const inc of incidents) {
    if (i >= inc.start && i < inc.start + inc.len) {
      traffic *= inc.traffic
      errorRate = inc.errorRate
    }
  }
  const valid = Math.round(traffic * (0.9 + 0.2 * rand()))
  const bad = Math.min(valid, Math.floor(valid * errorRate + rand())) // làm tròn ngẫu nhiên
  minutes.push({ valid, bad })
}

function sum(from: number, to: number): Minute {
  let valid = 0
  let bad = 0
  for (let i = Math.max(0, from); i < to; i++) {
    valid += minutes[i].valid
    bad += minutes[i].bad
  }
  return { valid, bad }
}

// SLI = tốt / hợp lệ; budget = (1 - SLO) × số request hợp lệ
const all = sum(0, PERIOD_MIN)
const sli = (all.valid - all.bad) / all.valid
const allowedBad = (1 - SLO) * all.valid
const spentShare = all.bad / allowedBad

// burn rate = tỉ lệ lỗi quan sát / (1 - SLO)
function burnRate(endMin: number, windowMin: number): number {
  const w = sum(endMin - windowMin, endMin)
  return w.bad / w.valid / (1 - SLO)
}

const pct = (x: number, d = 1) => (x * 100).toFixed(d).replace('.', ',') + '%'
const num = (x: number, d = 1) => x.toFixed(d).replace('.', ',')

const fullOutageMin = (1 - SLO) * PERIOD_MIN
console.log(`SLO 99,9% trong 30 ngày: được phép hỏng toàn phần ${num(fullOutageMin)} phút`)
console.log(`Request hợp lệ: ${all.valid} | lỗi: ${all.bad} | SLI = ${pct(sli, 3)}`)
console.log(`Budget: được phép ${Math.round(allowedBad)} request lỗi, đã tiêu ${pct(spentShare)}, còn ${pct(1 - spentShare)}`)
for (const inc of incidents) {
  const s = sum(inc.start, inc.start + inc.len)
  console.log(`${inc.name}: tiêu ${pct(s.bad / allowedBad)} budget`)
}
const saleDay = sum(at(25, 0, 0), at(26, 0, 0))
console.log(`Cả ngày 25: tiêu ${pct(saleDay.bad / allowedBad)} budget`)

const now = at(25, 20, 10)
const b1h = burnRate(now, 60)
const b6h = burnRate(now, 6 * 60)
const b3d = burnRate(now, 3 * MIN_PER_DAY)
console.log(`Burn rate lúc 20:10 ngày 25: 1 giờ = ${num(b1h)}, 6 giờ = ${num(b6h)}, 3 ngày = ${num(b3d)}`)

// budget đã tiêu = burn rate × độ dài cửa sổ / chu kỳ SLO
const consumed = (14.4 * 60) / PERIOD_MIN
console.log(`Burn rate 14,4 kéo dài 1 giờ: tiêu ${pct(consumed)} budget 30 ngày`)

let ok = 0
const checks: Array<() => void> = [
  () => assert.ok(Math.abs(fullOutageMin - 43.2) < 1e-9),
  () => assert.ok(Math.abs(consumed - 0.02) < 1e-12),
  // cửa sổ = cả chu kỳ: burn rate trung bình đúng bằng phần budget đã tiêu
  () => assert.ok(Math.abs(burnRate(PERIOD_MIN, PERIOD_MIN) - spentShare) < 1e-9),
  () => assert.ok(sli >= SLO && spentShare > 0.5), // vẫn đạt SLO nhưng đã tiêu quá nửa budget
  () => {
    const sale = sum(incidents[2].start, incidents[2].start + 10)
    assert.ok(sale.bad / allowedBad > 0.3) // 10 phút mở bán ngốn hơn 30% budget
  },
]
for (const c of checks) {
  c()
  ok++
}
console.log(`Kiểm tra: ${ok}/${checks.length} đúng`)
