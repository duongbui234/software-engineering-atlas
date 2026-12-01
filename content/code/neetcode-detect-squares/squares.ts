type Pt = [number, number]

// Trọng tài: vét cạn O(n³). Dữ liệu là danh sách các "lần thêm" (duplicate coi là khác nhau);
// với mỗi truy vấn, thử mọi cách chọn 3 lần thêm và kiểm chúng cùng điểm truy vấn có tạo
// hình vuông cạnh song song trục, diện tích dương không. Không dùng công thức tần suất,
// nên là trọng tài độc lập cho bản chính.
class BruteSquares {
    private pts: Pt[] = []

    add(p: Pt): void {
        this.pts.push(p)
    }

    count(q: Pt): number {
        const pts = this.pts
        let total = 0
        for (let i = 0; i < pts.length; i++)
            for (let j = i + 1; j < pts.length; j++)
                for (let k = j + 1; k < pts.length; k++)
                    if (formsSquare(q, pts[i], pts[j], pts[k])) total++
        return total
    }
}

// Bốn điểm tạo hình vuông cạnh song song trục, diện tích dương, khi: chỉ có đúng 2 giá trị x
// khác nhau và 2 giá trị y khác nhau, cạnh (hiệu hai x) bằng cạnh (hiệu hai y) và dương, và bốn
// điểm khớp đúng bốn góc (x1,y1),(x1,y2),(x2,y1),(x2,y2) — không điểm nào lệch ra ngoài bốn góc đó.
function formsSquare(a: Pt, b: Pt, c: Pt, d: Pt): boolean {
    const xs = [...new Set([a[0], b[0], c[0], d[0]])].sort((p, q) => p - q)
    const ys = [...new Set([a[1], b[1], c[1], d[1]])].sort((p, q) => p - q)
    if (xs.length !== 2 || ys.length !== 2) return false
    const side = xs[1] - xs[0]
    if (side <= 0 || side !== ys[1] - ys[0]) return false
    const corners = [[xs[0], ys[0]], [xs[0], ys[1]], [xs[1], ys[0]], [xs[1], ys[1]]].map(([x, y]) => `${x},${y}`).sort()
    const given = [a, b, c, d].map(([x, y]) => `${x},${y}`).sort()
    return corners.every((s, i) => s === given[i])
}

// Cách chính (axis-aligned-square-counting): bảng tần suất `freq` theo tọa độ, cộng một chỉ mục
// `cols` theo cột x → (y → số lần). Một điểm cùng cột x với điểm truy vấn đã cố định cạnh
// d = |y2 - y|; hai góc còn lại là (x±d, y) và (x±d, y2), tra tần suất rồi NHÂN ba số lại
// (không cộng), vì trùng tọa độ là những cách chọn khác nhau.
class DetectSquares {
    private freq = new Map<string, number>()
    private cols = new Map<number, Map<number, number>>() // x → (y → số lần)

    add([x, y]: Pt): void {
        const key = `${x},${y}`
        this.freq.set(key, (this.freq.get(key) ?? 0) + 1)
        if (!this.cols.has(x)) this.cols.set(x, new Map())
        const col = this.cols.get(x)!
        col.set(y, (col.get(y) ?? 0) + 1)
    }

    count([x, y]: Pt, counter = { steps: 0 }): number {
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
    private freq = new Map<string, number>()
    private distinct: Pt[] = [] // mọi tọa độ khác nhau đã gặp, theo thứ tự thêm lần đầu

    add([x, y]: Pt): void {
        const key = `${x},${y}`
        if (!this.freq.has(key)) this.distinct.push([x, y])
        this.freq.set(key, (this.freq.get(key) ?? 0) + 1)
    }

    count([x, y]: Pt, counter = { steps: 0 }): number {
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
type Op = ["add", Pt] | ["count", Pt, number]
const cases: [string, Op[]][] = [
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

interface Squares {
    add(p: Pt): void
    count(p: Pt): number
}

function check(name: string, make: () => Squares): void {
    const bad: string[] = []
    for (const [label, ops] of cases) {
        const sq = make()
        const got: number[] = []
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

// Đối chiếu ngẫu nhiên với trọng tài vét cạn: 500 chuỗi lệnh, 16 lệnh mỗi chuỗi, tọa độ 0..5.
// Bộ sinh ngẫu nhiên mulberry32: trạng thái 32 bit, mọi phép nhân qua Math.imul.
function mulberry32(seed: number): () => number {
    let a = seed | 0
    return () => {
        a = (a + 0x6d2b79f5) | 0
        let t = Math.imul(a ^ (a >>> 15), 1 | a)
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
}
const rand = mulberry32(2013)
const ri = (n: number) => Math.floor(rand() * n)
let sequences = 500
let mismatches = 0, countCalls = 0, nonZero = 0
for (let r = 0; r < sequences; r++) {
    const brute = new BruteSquares()
    const main = new DetectSquares()
    for (let s = 0; s < 16; s++) {
        const x = ri(6), y = ri(6)
        if (ri(2) === 0) { brute.add([x, y]); main.add([x, y]) }
        else {
            countCalls++
            const b = brute.count([x, y])
            if (b > 0) nonZero++
            if (b !== main.count([x, y])) mismatches++
        }
    }
}
console.log(`\nĐối chiếu ${sequences} chuỗi lệnh ngẫu nhiên (16 lệnh mỗi chuỗi, tọa độ 0..5, trọng tài vét cạn): ${countCalls} lần count, ${nonZero} lần ra số dương, ${mismatches} lần lệch`)

// Đo: 3 000 lần add (giới hạn tối đa của đề là 3 000 lệnh add/count gộp lại), tọa độ trải theo
// công thức cố định, rồi 3 000 lần count. So bản chính (chỉ mục theo cột) với quét toàn bộ.
function time(fn: () => void): number {
    const t0 = performance.now()
    fn()
    return performance.now() - t0
}
// Công thức cố định: x chỉ nhận 50 giá trị (dồn nhiều điểm vào mỗi cột) và y chỉ nhận 60 giá trị,
// nên các cột dùng lại đúng những y giống nhau và nhiều hình vuông thật sự khớp nhau. Một công
// thức rải đều cả x và y (ví dụ i·37 mod 1001) vô tình làm mỗi cột chỉ có một điểm và không hình
// vuông nào khớp — không sai, nhưng không thấy được phần "nhân" của công thức.
const N = 3000
const pts: Pt[] = Array.from({ length: N }, (_, i) => [i % 50, i % 60])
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
