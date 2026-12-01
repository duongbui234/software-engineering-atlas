// Set Matrix Zeroes (LeetCode 73): vét cạn O(mn·(m+n)), cờ hàng/cột O(m+n), marker hàng 0/cột 0 O(1)
// Quy ước: nếu matrix[i][j] == 0 thì cả hàng i và cả cột j phải hoá 0, làm tại chỗ (in place)
// Chạy: node zero.ts

type Mat = number[][]

const cloneMat = (m: Mat): Mat => m.map((row) => [...row]) // [...m] chỉ chép mảng ngoài, phải chép từng hàng

// Vét cạn: dò lại cả hàng và cột của ma trận GỐC cho từng ô. O(mn·(m+n)) thời gian, O(mn) bộ nhớ cho bản sao để đọc.
function zeroesBrute(matrix: Mat): Mat {
    const src = cloneMat(matrix) // đọc từ bản gốc, không đụng bản đang xây
    const m = src.length
    const n = src[0].length
    const out = cloneMat(src)
    for (let i = 0; i < m; i++) {
        for (let j = 0; j < n; j++) {
            let zero = false
            for (let k = 0; k < n && !zero; k++) if (src[i][k] === 0) zero = true
            for (let k = 0; k < m && !zero; k++) if (src[k][j] === 0) zero = true
            if (zero) out[i][j] = 0
        }
    }
    return out
}

// Cờ hàng/cột: quét lượt 1 ghi nhớ hàng/cột nào có 0 vào hai mảng boolean, quét lượt 2 áp dụng. O(mn) thời gian, O(m + n) bộ nhớ.
function zeroesFlags(matrix: Mat): Mat {
    const m = matrix.length
    const n = matrix[0].length
    const zeroRow = new Array(m).fill(false)
    const zeroCol = new Array(n).fill(false)
    for (let i = 0; i < m; i++)
        for (let j = 0; j < n; j++) if (matrix[i][j] === 0) { zeroRow[i] = true; zeroCol[j] = true }
    for (let i = 0; i < m; i++)
        for (let j = 0; j < n; j++) if (zeroRow[i] || zeroCol[j]) matrix[i][j] = 0
    return matrix
}

// Cách chính: dùng hàng 0 và cột 0 của chính ma trận làm nơi ghi dấu, O(1) bộ nhớ phụ.
// - Chụp firstRowZero trước khi hàng 0 bị ghi đè.
// - Chỉ quét từ hàng 1 để ghi dấu (hàng 0 không phải nguồn đánh dấu, chỉ là nơi chứa dấu cho các cột).
// - Ô (0,0) cuối cùng mang nghĩa "cột 0 có cần hoá 0 không", KHÔNG mang nghĩa "hàng 0 có 0 không" — hai việc đó phải tách
//   bằng firstRowZero, nếu không cột 0 sẽ bị hoá 0 sai khi chỉ hàng 0 có số 0 (xem Hiểu lầm và bẫy trên trang bài).
function setZeroes(matrix: Mat): Mat {
    const m = matrix.length
    const n = matrix[0].length
    let firstRowZero = false
    for (let j = 0; j < n; j++) if (matrix[0][j] === 0) firstRowZero = true
    for (let i = 1; i < m; i++)
        for (let j = 0; j < n; j++)
            if (matrix[i][j] === 0) { matrix[i][0] = 0; matrix[0][j] = 0 } // j = 0: tự ghi dấu cột 0 vào góc (0,0)
    for (let i = 1; i < m; i++)
        for (let j = 1; j < n; j++)
            if (matrix[i][0] === 0 || matrix[0][j] === 0) matrix[i][j] = 0
    if (matrix[0][0] === 0) for (let i = 0; i < m; i++) matrix[i][0] = 0 // góc (0,0) báo cột 0 cần hoá 0
    if (firstRowZero) for (let j = 0; j < n; j++) matrix[0][j] = 0
    return matrix
}

// Bản sai thường gặp: quét một lượt, hễ gặp 0 thì HOÁ 0 NGAY cả hàng cả cột. Số 0 mới tạo ra lại bị coi là 0 "gốc"
// ở các bước sau trong CÙNG lượt quét, nên lan rộng hơn đáp án đúng.
function zeroesNaiveBug(matrix: Mat): Mat {
    const m = matrix.length
    const n = matrix[0].length
    for (let i = 0; i < m; i++)
        for (let j = 0; j < n; j++)
            if (matrix[i][j] === 0) {
                for (let k = 0; k < n; k++) matrix[i][k] = 0
                for (let k = 0; k < m; k++) matrix[k][j] = 0
            }
    return matrix
}

const matEq = (a: Mat, b: Mat) => JSON.stringify(a) === JSON.stringify(b)

const cases: [Mat, Mat][] = [
    [[[0]], [[0]]],
    [[[5]], [[5]]],
    [[[1, 0, 3]], [[0, 0, 0]]],
    [[[1], [0], [3]], [[0], [0], [0]]],
    [[[0, 2, 3], [4, 5, 6], [7, 8, 9]], [[0, 0, 0], [0, 5, 6], [0, 8, 9]]], // 0 ở góc (0,0): cả hàng 0 và cột 0 hoá 0
    [[[1, 2], [3, 4]], [[1, 2], [3, 4]]], // không có 0
    [[[0, 0], [0, 0]], [[0, 0], [0, 0]]], // toàn 0
    [[[1, 2, 3, 4], [5, 0, 7, 8]], [[1, 0, 3, 4], [0, 0, 0, 0]]], // hình chữ nhật, m ≠ n
    [[[-1, 0, -3], [4, 5, 6]], [[0, 0, 0], [4, 0, 6]]], // số âm
    [[[1, 2, 3], [4, 5, 6], [7, 8, 0]], [[1, 2, 0], [4, 5, 0], [0, 0, 0]]], // 0 ở góc đối diện (m-1, n-1)
    [[[1, 0, 1], [1, 1, 1], [1, 1, 1]], [[0, 0, 0], [1, 0, 1], [1, 0, 1]]], // 0 chỉ ở hàng 0: cột 0 KHÔNG được đụng tới
    [[[1, 1, 1], [0, 1, 1], [1, 1, 1]], [[0, 1, 1], [0, 0, 0], [0, 1, 1]]], // 0 chỉ ở cột 0 (không phải góc): cả cột 0 phải hoá 0
]
let ok = 0
for (const [input, want] of cases) {
    const brute = zeroesBrute(input)
    const flags = zeroesFlags(cloneMat(input))
    const opt = setZeroes(cloneMat(input))
    if (matEq(brute, want) && matEq(flags, want) && matEq(opt, want)) ok++
    else console.log('sai ở', JSON.stringify(input), { brute, flags, opt, want })
}
console.log(`${ok}/${cases.length} ca đúng`)

// Đối chiếu vét cạn: mọi ma trận nhị phân (0/1) với m, n từ 1 đến 4
let total = 0
let good = 0
let wrongNaive = 0
for (let m = 1; m <= 4; m++) {
    for (let n = 1; n <= 4; n++) {
        const cells = m * n
        for (let mask = 0; mask < 1 << cells; mask++) {
            const mat: Mat = []
            for (let i = 0; i < m; i++) {
                const row: number[] = []
                for (let j = 0; j < n; j++) row.push((mask >> (i * n + j)) & 1)
                mat.push(row)
            }
            total++
            const ref = zeroesBrute(mat)
            const flags = zeroesFlags(cloneMat(mat))
            const opt = setZeroes(cloneMat(mat))
            if (matEq(flags, ref) && matEq(opt, ref)) good++
            const naive = zeroesNaiveBug(cloneMat(mat))
            if (!matEq(naive, ref)) wrongNaive++
        }
    }
}
console.log(`${good}/${total} ca đúng (đối chiếu vét cạn)`)
console.log(`Quét một lượt, hoá 0 ngay khi gặp: sai ${wrongNaive}/${total} ca`)

// Đo: m = n = 200 (biên trên của đề), rắc 0 theo công thức cố định
const M = 200
const N = 200
const big: Mat = []
for (let i = 0; i < M; i++) {
    const row: number[] = []
    for (let j = 0; j < N; j++) row.push((i * 37 + j * 11) % 23 === 0 ? 0 : i * N + j + 1)
    big.push(row)
}
let t0 = performance.now()
const rb = zeroesBrute(big)
const bruteMs = performance.now() - t0
t0 = performance.now()
const rf = zeroesFlags(cloneMat(big))
const flagsMs = performance.now() - t0
t0 = performance.now()
const ro = setZeroes(cloneMat(big))
const optMs = performance.now() - t0
console.log(
    `m = n = ${M}, ba cách ${matEq(rb, rf) && matEq(rf, ro) ? 'khớp' : 'lệch'}: vét cạn ${bruteMs.toFixed(2)} ms, cờ hàng/cột ${flagsMs.toFixed(2)} ms, marker ${optMs.toFixed(2)} ms`,
)
