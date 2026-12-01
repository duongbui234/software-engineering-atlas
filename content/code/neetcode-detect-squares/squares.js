// Cách chính (axis-aligned-square-counting): bảng tần suất `freq` theo tọa độ, cộng một chỉ mục
// `cols` theo cột x → (y → số lần). Một điểm cùng cột x với điểm truy vấn đã cố định cạnh
// d = |y2 - y|; hai góc còn lại là (x±d, y) và (x±d, y2), tra tần suất rồi NHÂN ba số lại
// (không cộng), vì trùng tọa độ là những cách chọn khác nhau.
class DetectSquares {
  constructor() {
    this.freq = new Map()
    this.cols = new Map() // x → (y → số lần)
  }
  add([x, y]) {
    const key = `${x},${y}`
    this.freq.set(key, (this.freq.get(key) ?? 0) + 1)
    if (!this.cols.has(x)) this.cols.set(x, new Map())
    const col = this.cols.get(x)
    col.set(y, (col.get(y) ?? 0) + 1)
  }
  count([x, y], counter = { steps: 0 }) {
    const col = this.cols.get(x)
    if (!col) return 0
    let total = 0
    for (const [y2, c2] of col) {
      counter.steps++
      if (y2 === y) continue // chính cột của điểm truy vấn: không có cạnh
      const d = y2 - y
      for (const cx of [x + d, x - d]) {
        total += c2 * (this.freq.get(`${cx},${y}`) ?? 0) * (this.freq.get(`${cx},${y2}`) ?? 0)
      }
    }
    return total
  }
}

// So sánh: cùng công thức, nhưng KHÔNG có chỉ mục theo cột. Mỗi lần count phải quét toàn bộ
// các tọa độ khác nhau đã thêm để tìm những điểm cùng cột — bản năng đầu tiên khi chỉ có một
// bảng tần suất phẳng. Đúng như cách chính, nhưng mỗi lần count tốn O(số tọa độ khác nhau)
// thay vì O(số điểm trong đúng cột đó).
class FullScanSquares {
  constructor() {
    this.freq = new Map()
    this.distinct = [] // mọi tọa độ khác nhau đã gặp, theo thứ tự thêm lần đầu
  }
  add([x, y]) {
    const key = `${x},${y}`
    if (!this.freq.has(key)) this.distinct.push([x, y])
    this.freq.set(key, (this.freq.get(key) ?? 0) + 1)
  }
  count([x, y], counter = { steps: 0 }) {
    let total = 0
    for (const [px, y2] of this.distinct) {
      counter.steps++
      if (px !== x || y2 === y) continue // phải lọc từng điểm, không có cột để tra sẵn
      const d = y2 - y
      const c2 = this.freq.get(`${x},${y2}`) ?? 0
      for (const cx of [x + d, x - d]) {
        total += c2 * (this.freq.get(`${cx},${y}`) ?? 0) * (this.freq.get(`${cx},${y2}`) ?? 0)
      }
    }
    return total
  }
}

// Một lệnh: ["add", điểm] | ["count", điểm, kỳ vọng]
const cases = [
  ["ví dụ của đề", [
    ["add", [3, 10]], ["add", [11, 2]], ["add", [3, 2]],
    ["count", [11, 10], 1], ["count", [14, 8], 0],
    ["add", [11, 2]], ["count", [11, 10], 2],
  ]],
  ["chưa thêm điểm nào", [["count", [5, 5], 0]]],
  ["mới có hai điểm, chưa đủ ba góc", [["add", [0, 0]], ["add", [0, 5]], ["count", [0, 2], 0]]],
  ["điểm trùng tọa độ nhân tần suất", [
    ["add", [0, 0]], ["add", [0, 0]],
    ["add", [0, 4]], ["add", [0, 4]], ["add", [0, 4]],
    ["add", [4, 0]], ["add", [4, 0]], ["add", [4, 0]], ["add", [4, 0]], ["add", [4, 0]],
    ["add", [4, 4]],
    ["count", [0, 0], 15],
  ]],
  ["hình chữ nhật không phải hình vuông", [
    ["add", [0, 0]], ["add", [0, 5]], ["add", [3, 0]], ["add", [3, 5]], ["count", [0, 0], 0],
  ]],
  ["hai hình vuông khác cỡ chung một góc", [
    ["add", [5, 7]], ["add", [7, 5]], ["add", [7, 7]],
    ["add", [5, 9]], ["add", [9, 5]], ["add", [9, 9]],
    ["count", [5, 5], 2],
  ]],
  ["góc tại biên 0 và 1000", [
    ["add", [0, 1000]], ["add", [1000, 0]], ["add", [1000, 1000]], ["count", [0, 0], 1],
  ]],
  ["thiếu một góc thì không tính", [
    ["add", [2, 2]], ["add", [2, 6]], ["add", [6, 2]], ["count", [2, 2], 0],
  ]],
  ["điểm truy vấn cũng được thêm trùng, không tự nhân với chính nó", [
    ["add", [1, 1]], ["add", [1, 1]], ["add", [1, 4]], ["add", [4, 1]], ["add", [4, 4]],
    ["count", [1, 1], 1],
  ]],
]

function check(name, make) {
  const bad = []
  for (const [label, ops] of cases) {
    const sq = make()
    const got = []
    let ok = true
    for (const op of ops) {
      if (op[0] === "add") sq.add(op[1])
      else {
        const r = sq.count(op[1])
        got.push(r)
        if (r !== op[2]) ok = false
      }
    }
    if (!ok) bad.push(`${label} → [${got.join(", ")}]`)
  }
  console.log(`${name.padEnd(16)} ${cases.length - bad.length}/${cases.length} ca đúng${bad.length ? "; sai ở: " + bad.join("; ") : ""}`)
}

check("DetectSquares", () => new DetectSquares())
check("FullScanSquares", () => new FullScanSquares())

// Đo: 3 000 điểm theo công thức cố định, rồi 3 000 lần count. So bản chính (chỉ mục theo cột)
// với quét toàn bộ. x chỉ nhận 50 giá trị, y chỉ nhận 60 giá trị: các cột dùng lại đúng những y
// giống nhau và nhiều hình vuông thật sự khớp nhau (một công thức rải đều cả x, y làm mỗi cột
// chỉ có một điểm và không hình vuông nào khớp).
function time(fn) {
  const t0 = performance.now()
  fn()
  return performance.now() - t0
}
const N = 3000
const pts = Array.from({ length: N }, (_, i) => [i % 50, i % 60])
const main = new DetectSquares()
const scan = new FullScanSquares()
for (const p of pts) { main.add(p); scan.add(p) }

let mainTotal = 0
const mainSteps = { steps: 0 }
const tMain = time(() => { for (const p of pts) mainTotal += main.count(p, mainSteps) })
let scanTotal = 0
const scanSteps = { steps: 0 }
const tScan = time(() => { for (const p of pts) scanTotal += scan.count(p, scanSteps) })
console.log(`\nn = ${N} điểm, ${N} lần count: chỉ mục theo cột ${mainSteps.steps} bước (${tMain.toFixed(2)} ms), quét toàn bộ ${scanSteps.steps} bước (${tScan.toFixed(2)} ms), cùng ra ${mainTotal} hình vuông${mainTotal === scanTotal ? " (khớp)" : " (LỆCH!)"}`)
