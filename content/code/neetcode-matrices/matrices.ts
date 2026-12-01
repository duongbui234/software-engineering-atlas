// Ma trận (NeetCode MISC-06): dùng chính lưới 2D làm bộ nhớ phụ, thay vì cấp phát mảng/tập thứ hai.

// Rotate Image: transpose (tráo a[i][j] với a[j][i], nửa tam giác trên) rồi đảo từng hàng để xoay 90° theo kim đồng hồ.
function rotate(matrix: number[][]): void {
    const n = matrix.length
    for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
            [matrix[i][j], matrix[j][i]] = [matrix[j][i], matrix[i][j]] // chỉ nửa trên, nửa dưới tự khớp
        }
    }
    for (const row of matrix) row.reverse() // đảo hàng: xoay thuận; đảo cột (trước transpose) sẽ ra xoay ngược
}

// Spiral Matrix: bốn biên top/bottom/left/right thay cho ma trận visited; đi hết một cạnh thì co biên đó vào.
function spiralOrder(matrix: number[][]): number[] {
    const res: number[] = []
    let top = 0, bottom = matrix.length - 1
    let left = 0, right = matrix[0].length - 1
    while (top <= bottom && left <= right) {
        for (let j = left; j <= right; j++) res.push(matrix[top][j])
        top++
        for (let i = top; i <= bottom; i++) res.push(matrix[i][right])
        right--
        if (top <= bottom) { // hàng dưới còn chưa đi (ma trận không chỉ còn một hàng)
            for (let j = right; j >= left; j--) res.push(matrix[bottom][j])
            bottom--
        }
        if (left <= right) { // cột trái còn chưa đi (ma trận không chỉ còn một cột)
            for (let i = bottom; i >= top; i--) res.push(matrix[i][left])
            left++
        }
    }
    return res
}

// Set Matrix Zeroes: dùng hàng 0 và cột 0 của chính ma trận làm "sổ ghi chú" hàng/cột cần hoá 0.
function setZeroes(matrix: number[][]): void {
    const m = matrix.length, n = matrix[0].length
    const firstRowZero = matrix[0].some((v) => v === 0) // lưu trước khi bước đánh dấu ghi đè lên (0, *)
    const firstColZero = matrix.some((row) => row[0] === 0) // lưu trước khi bước đánh dấu ghi đè lên (*, 0)
    for (let i = 0; i < m; i++) {
        for (let j = 0; j < n; j++) {
            if (matrix[i][j] === 0) {
                matrix[i][0] = 0 // đánh dấu hàng i cần hoá 0
                matrix[0][j] = 0 // đánh dấu cột j cần hoá 0
            }
        }
    }
    for (let i = 1; i < m; i++) { // bỏ qua hàng 0 và cột 0: chúng chính là dấu, xử lý riêng ở dưới
        for (let j = 1; j < n; j++) {
            if (matrix[i][0] === 0 || matrix[0][j] === 0) matrix[i][j] = 0
        }
    }
    if (firstColZero) for (let i = 0; i < m; i++) matrix[i][0] = 0 // (0,0) dùng chung nên xử lý cột 0 bằng cờ đã lưu
    if (firstRowZero) for (let j = 0; j < n; j++) matrix[0][j] = 0 // rồi mới xử lý hàng 0, cũng bằng cờ đã lưu
}

// Detect Squares: bài thiết kế (add/count theo luồng điểm), không phải hàm thuần trên một mảng cho sẵn.
class DetectSquares {
    private countMap = new Map<string, number>() // "x,y" -> số lần điểm đó được add (trùng toạ độ vẫn tính riêng)

    add(point: [number, number]): void {
        const key = `${point[0]},${point[1]}`
        this.countMap.set(key, (this.countMap.get(key) ?? 0) + 1)
    }

    count(point: [number, number]): number {
        const [x, y] = point
        let total = 0
        for (const [key, c] of this.countMap) {
            const [px, py] = key.split(',').map(Number)
            if (px !== x || py === y) continue // cần cùng cột x, khác hàng y (cạnh > 0)
            const d = py - y // cạnh hình vuông, có dấu
            for (const x2 of [x + d, x - d]) { // hình vuông có thể mở sang bên nào cũng được, nên thử cả hai phía
                const corner1 = this.countMap.get(`${x2},${y}`) ?? 0
                const corner2 = this.countMap.get(`${x2},${py}`) ?? 0
                total += c * corner1 * corner2 // nhân, không cộng: điểm trùng toạ độ là các hình vuông khác nhau
            }
        }
        return total
    }
}

// Đáp án mong đợi tính trước bằng vét cạn độc lập (xoay bằng mảng mới, mô phỏng xoắn ốc, tìm 0 bằng Set, thử mọi bộ ba điểm).
const show = (x: unknown) => JSON.stringify(x)
const runRotate = (m: number[][]) => { rotate(m); return show(m) }
const runSetZeroes = (m: number[][]) => { setZeroes(m); return show(m) }
const runDetect = (ops: [string, [number, number]][]) => {
    const ds = new DetectSquares()
    let last = -1
    for (const [op, pt] of ops) {
        if (op === 'add') ds.add(pt)
        else last = ds.count(pt)
    }
    return last
}

const cases: [string, () => unknown, unknown][] = [
    ["rotate 1x1", () => runRotate([[5]]), "[[5]]"],
    ["rotate 2x2", () => runRotate([[1, 2], [3, 4]]), "[[3,1],[4,2]]"],
    ["rotate 3x3 đề gốc", () => runRotate([[1, 2, 3], [4, 5, 6], [7, 8, 9]]), "[[7,4,1],[8,5,2],[9,6,3]]"],
    ["rotate 4x4 đề gốc", () => runRotate([[5, 1, 9, 11], [2, 4, 8, 10], [13, 3, 6, 7], [15, 14, 12, 16]]), "[[15,13,2,5],[14,3,4,1],[12,6,8,9],[16,7,10,11]]"],
    ["rotate số âm", () => runRotate([[-1, -2], [-3, -4]]), "[[-3,-1],[-4,-2]]"],
    ["rotate không nhầm hướng", () => runRotate([[1, 1, 1], [2, 2, 2], [3, 3, 3]]), "[[3,2,1],[3,2,1],[3,2,1]]"],
    ["spiral 3x3", () => show(spiralOrder([[1, 2, 3], [4, 5, 6], [7, 8, 9]])), "[1,2,3,6,9,8,7,4,5]"],
    ["spiral 3x4 rộng hơn cao", () => show(spiralOrder([[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]])), "[1,2,3,4,8,12,11,10,9,5,6,7]"],
    ["spiral 4x3 cao hơn rộng", () => show(spiralOrder([[1, 2, 3], [4, 5, 6], [7, 8, 9], [10, 11, 12]])), "[1,2,3,6,9,12,11,10,7,4,5,8]"],
    ["spiral một hàng", () => show(spiralOrder([[1, 2, 3, 4]])), "[1,2,3,4]"],
    ["spiral một cột", () => show(spiralOrder([[1], [2], [3]])), "[1,2,3]"],
    ["spiral 1x1", () => show(spiralOrder([[7]])), "[7]"],
    ["zeroes không có 0", () => runSetZeroes([[1, 2], [3, 4]]), "[[1,2],[3,4]]"],
    ["zeroes 0 giữa đề gốc", () => runSetZeroes([[1, 1, 1], [1, 0, 1], [1, 1, 1]]), "[[1,0,1],[0,0,0],[1,0,1]]"],
    ["zeroes 0 ở (0,0) đề gốc", () => runSetZeroes([[0, 1, 2, 0], [3, 4, 5, 2], [1, 3, 1, 5]]), "[[0,0,0,0],[0,4,5,0],[0,3,1,0]]"],
    ["zeroes 0 chỉ ở cột, không ở hàng 0", () => runSetZeroes([[1, 2, 3], [0, 5, 6], [7, 8, 9]]), "[[0,2,3],[0,0,0],[0,8,9]]"],
    ["zeroes toàn 0", () => runSetZeroes([[0, 0], [0, 0]]), "[[0,0],[0,0]]"],
    ["zeroes một hàng", () => runSetZeroes([[1, 0, 3]]), "[[0,0,0]]"],
    ["detect ví dụ LeetCode: count đầu", () => runDetect([["add", [3, 10]], ["add", [11, 2]], ["add", [3, 2]], ["count", [11, 10]]]), 1],
    ["detect ví dụ LeetCode: không khớp", () => runDetect([["add", [3, 10]], ["add", [11, 2]], ["add", [3, 2]], ["count", [14, 8]]]), 0],
    ["detect ví dụ LeetCode: thêm trùng nhân đôi", () => runDetect([["add", [3, 10]], ["add", [11, 2]], ["add", [3, 2]], ["add", [11, 2]], ["count", [11, 10]]]), 2],
    ["detect chưa có điểm nào", () => runDetect([["count", [1, 1]]]), 0],
    ["detect chỉ điểm truy vấn", () => runDetect([["add", [5, 5]], ["count", [5, 5]]]), 0],
    ["detect bốn góc trùng nhân chồng", () => runDetect([["add", [0, 0]], ["add", [0, 0]], ["add", [0, 2]], ["add", [0, 2]], ["add", [2, 0]], ["add", [2, 0]], ["add", [2, 2]], ["add", [2, 2]], ["count", [0, 0]]]), 8],
    ["detect thiếu góc", () => runDetect([["add", [1, 1]], ["add", [1, 5]], ["count", [1, 1]]]), 0],
]

let ok = 0
for (const [name, run, want] of cases) {
    const got = run()
    if (got === want) ok++
    else console.log(`SAI ${name}: được ${got}, cần ${want}`)
}
console.log(`${ok}/${cases.length} ca đúng`)
