// LeetCode 867: Transpose Matrix. Chạy: node solution.ts
// BEGIN SOLUTION
// Cách 1: ma trận mới n × m. Ô (i, j) của bản gốc sang ô (j, i) của bản mới.
function transpose(matrix: number[][]): number[][] {
    const m = matrix.length, n = matrix[0].length
    // mỗi hàng là một mảng riêng; Array(n).fill(new Array(m)) sẽ dùng chung một hàng
    const res = Array.from({ length: n }, () => new Array<number>(m))
    for (let i = 0; i < m; i++) {
        for (let j = 0; j < n; j++) res[j][i] = matrix[i][j]
    }
    return res
}

// Cách 2: chỉ khi m = n. Tráo a[i][j] với a[j][i] ở nửa trên đường chéo, ngay trên bản gốc.
function transposeSquareInPlace(a: number[][]): void {
    const n = a.length
    for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
            const t = a[i][j]; a[i][j] = a[j][i]; a[j][i] = t
        }
    }
}

// Cách 3: ma trận chữ nhật nằm phẳng trong một mảng (hàng nối hàng).
// Ô ở vị trí p = i·n + j phải sang vị trí j·m + i. Phép chuyển chỗ này tách thành
// các vòng; đi hết từng vòng, mỗi bước đặt phần tử đang cầm vào chỗ mới.
function transposeFlatInPlace(buf: number[], m: number, n: number): void {
    const size = m * n
    const done = new Uint8Array(size)
    for (let start = 1; start < size - 1; start++) { // ô đầu và ô cuối không đổi chỗ
        if (done[start]) continue
        let p = start, carry = buf[start]
        do {
            const next = (p % n) * m + Math.floor(p / n)
            const t = buf[next]; buf[next] = carry; carry = t
            done[next] = 1
            p = next
        } while (p !== start)
    }
}
// END SOLUTION

// ---- kiểm tra
const cases: [number[][], number[][]][] = [
    [[[1, 2, 3], [4, 5, 6]], [[1, 4], [2, 5], [3, 6]]],
    [[[1, 2], [3, 4]], [[1, 3], [2, 4]]],
    [[[7]], [[7]]],
    [[[1, 2, 3, 4]], [[1], [2], [3], [4]]],
    [[[1], [2], [3]], [[1, 2, 3]]],
    [[[-1e9, 5], [0, 1e9], [3, -3]], [[-1e9, 0, 3], [5, 1e9, -3]]],
    [[[1, 2, 3], [4, 5, 6], [7, 8, 9]], [[1, 4, 7], [2, 5, 8], [3, 6, 9]]],
]
const same = (x: number[][], y: number[][]) => JSON.stringify(x) === JSON.stringify(y)
function allAgree(a: number[][], expected: number[][]): boolean {
    const m = a.length, n = a[0].length
    if (!same(transpose(a), expected)) return false
    const buf = a.flat()
    transposeFlatInPlace(buf, m, n)
    const back = Array.from({ length: n }, (_, j) => buf.slice(j * m, j * m + m))
    if (!same(back, expected)) return false
    if (m === n) {
        const copy = a.map(r => [...r])
        transposeSquareInPlace(copy)
        if (!same(copy, expected)) return false
    }
    return true
}
let ok = 0
for (const [a, expected] of cases) {
    if (allAgree(a, expected)) ok++
    else console.log(`sai ở ${JSON.stringify(a)}`)
}
// Ca 8: 200 ma trận ngẫu nhiên tới 7 × 7 (bộ sinh Park-Miller cố định):
// ba cách khớp với định nghĩa, và transpose hai lần trả lại bản gốc.
let seed = 2024
const rand = (k: number) => { seed = (seed * 48271) % 2147483647; return seed % k }
let agree = true
for (let t = 0; t < 200; t++) {
    const m = 1 + rand(7), n = 1 + rand(7)
    const a = Array.from({ length: m }, () => Array.from({ length: n }, () => rand(100) - 50))
    const expected = Array.from({ length: n }, (_, j) => Array.from({ length: m }, (_, i) => a[i][j]))
    if (!allAgree(a, expected) || !same(transpose(transpose(a)), a)) {
        agree = false
        console.log(`lệch ở ${JSON.stringify(a)}`)
    }
}
if (agree) ok++
console.log(`${ok}/${cases.length + 1} ca đúng`)
