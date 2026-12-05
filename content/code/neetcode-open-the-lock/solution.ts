// LeetCode 752. Open the Lock: BFS trên đồ thị ẩn 10 000 trạng thái.
// Chạy: node solution.ts

// Trạng thái "0429" được mã hóa thành số 429; vòng thứ p ứng với lũy thừa 10^p.
const POW = [1, 10, 100, 1000]

// Tám hàng xóm: mỗi vòng xoay lên hoặc xuống một nấc, 9 lên thành 0, 0 xuống thành 9.
function neighbors(state: number): number[] {
  const out: number[] = []
  for (const pw of POW) {
    const d = Math.floor(state / pw) % 10
    const base = state - d * pw
    out.push(base + ((d + 1) % 10) * pw, base + ((d + 9) % 10) * pw)
  }
  return out
}

type Result = { steps: number; expanded: number }

// Cách 1: BFS một chiều từ "0000". `expanded` đếm số trạng thái được lấy ra khỏi hàng.
function openLockBfs(deadends: string[], target: string): Result {
  const blocked = new Uint8Array(10000)
  for (const d of deadends) blocked[Number(d)] = 1
  const goal = Number(target)
  if (blocked[0]) return { steps: -1, expanded: 0 }
  if (goal === 0) return { steps: 0, expanded: 0 }
  const dist = new Int16Array(10000).fill(-1)
  dist[0] = 0
  const queue = [0]
  let head = 0
  while (head < queue.length) {
    const state = queue[head++]
    for (const next of neighbors(state)) {
      if (blocked[next] || dist[next] !== -1) continue
      dist[next] = dist[state] + 1 // đánh dấu khi đưa vào hàng
      if (next === goal) return { steps: dist[next], expanded: head }
      queue.push(next)
    }
  }
  return { steps: -1, expanded: head }
}

// Cách 2: BFS hai đầu. Mỗi vòng mở rộng trọn một tầng của phía đang nhỏ hơn.
function openLockBidirectional(deadends: string[], target: string): Result {
  const blocked = new Uint8Array(10000)
  for (const d of deadends) blocked[Number(d)] = 1
  const goal = Number(target)
  if (blocked[0]) return { steps: -1, expanded: 0 }
  if (goal === 0) return { steps: 0, expanded: 0 }
  // side[s] = 1 nếu phía "0000" đã gặp s, 2 nếu phía đích đã gặp s.
  const side = new Uint8Array(10000)
  side[0] = 1
  side[goal] = 2
  let front = [0], back = [goal]
  let frontSide = 1, steps = 0, expanded = 0
  while (front.length > 0 && back.length > 0) {
    if (front.length > back.length) {
      ;[front, back] = [back, front]
      frontSide = 3 - frontSide
    }
    steps++
    const nextLayer: number[] = []
    for (const state of front) {
      expanded++
      for (const next of neighbors(state)) {
        if (blocked[next]) continue
        if (side[next] === 3 - frontSide) return { steps, expanded } // hai phía chạm nhau
        if (side[next] === 0) {
          side[next] = frontSide
          nextLayer.push(next)
        }
      }
    }
    front = nextLayer
  }
  return { steps: -1, expanded }
}

const ring = (s: string) => neighbors(Number(s)).map((n) => String(n).padStart(4, '0'))

type Case = { name: string; deadends: string[]; target: string; want: number }
const cases: Case[] = [
  { name: 'đích là 0000', deadends: [], target: '0000', want: 0 },
  { name: '9 nằm cạnh 0', deadends: [], target: '0009', want: 1 },
  { name: 'xa nhất có thể', deadends: [], target: '5555', want: 20 },
  { name: '0000 bị chặn', deadends: ['0000'], target: '8888', want: -1 },
  { name: 'đích bị vây kín', deadends: ring('3456'), target: '3456', want: -1 },
  {
    name: 'chỉ còn một lối ra',
    deadends: ['1000', '9000', '0100', '0900', '0010', '0090', '0001'],
    target: '0011',
    want: 6,
  },
]

let ok = 0
const total = cases.length + 1
for (const { name, deadends, target, want } of cases) {
  const a = openLockBfs(deadends, target).steps
  const b = openLockBidirectional(deadends, target).steps
  if (a === want && b === want) ok++
  else console.log(`SAI ${name}: muốn ${want}, được ${a}, ${b}`)
}

// 300 bộ ngẫu nhiên: mỗi bộ 300 ô chết và một đích, hai cách phải cho cùng số bước.
let seed = 752
const nextRand = () => (seed = (seed * 48271) % 2147483647)
let randomOk = true
for (let t = 0; t < 300; t++) {
  const deadends: string[] = []
  for (let i = 0; i < 300; i++) deadends.push(String(nextRand() % 10000).padStart(4, '0'))
  let target = String(nextRand() % 10000).padStart(4, '0')
  while (deadends.includes(target)) target = String(nextRand() % 10000).padStart(4, '0')
  if (openLockBfs(deadends, target).steps !== openLockBidirectional(deadends, target).steps) randomOk = false
}
if (randomOk) ok++
else console.log('SAI: 300 bộ ngẫu nhiên')

// Đo: số trạng thái phải lấy ra và thời gian, trung vị 5 lần × 200 lượt gọi.
function median(f: () => void): number {
  const times: number[] = []
  for (let run = 0; run < 5; run++) {
    const t0 = performance.now()
    for (let i = 0; i < 200; i++) f()
    times.push(performance.now() - t0)
  }
  return times.sort((x, y) => x - y)[2]
}
for (const target of ['0202', '2222', '5555']) {
  const a = openLockBfs([], target), b = openLockBidirectional([], target)
  const ta = median(() => openLockBfs([], target))
  const tb = median(() => openLockBidirectional([], target))
  console.log(
    `đích ${target} (${a.steps} bước): BFS lấy ra ${a.expanded} trạng thái, ${ta.toFixed(1)} ms; ` +
      `hai đầu ${b.expanded} trạng thái, ${tb.toFixed(1)} ms (200 lượt)`,
  )
}

console.log(`${ok}/${total} ca đúng`)
