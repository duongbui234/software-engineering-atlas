// Rotate Image (LeetCode 48): ma trận vuông n x n, xoay 90° theo chiều kim đồng hồ, tại chỗ
// Quy ước của đề: 1 <= n <= 20, -1000 <= matrix[i][j] <= 1000, không được cấp phát ma trận thứ hai
// Chạy: node rotate.ts
type Mat = number[][]

// Cách chính: lật qua đường chéo chính (transpose, chỉ nửa trên tam giác), rồi đảo từng hàng — O(n²) thời gian, O(1) bộ nhớ phụ
function rotate(matrix: Mat, counter = { swaps: 0 }): void {
    const n = matrix.length
    for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
            const t = matrix[i][j]
            matrix[i][j] = matrix[j][i]
            matrix[j][i] = t
            counter.swaps++ // tráo a[i][j] và a[j][i], chỉ nửa tam giác trên
        }
    }
    for (let i = 0; i < n; i++) {
        for (let lo = 0, hi = n - 1; lo < hi; lo++, hi--) {
            const t = matrix[i][lo]
            matrix[i][lo] = matrix[i][hi]
            matrix[i][hi] = t
            counter.swaps++ // đảo hàng i
        }
    }
}

// Vét cạn: dựng ma trận mới theo new[j][n-1-i] = old[i][j], rồi copy lại vào matrix — O(n²) thời gian, O(n²) bộ nhớ phụ
function rotateBrute(matrix: Mat, counter = { writes: 0 }): void {
    const n = matrix.length
    const out: Mat = Array.from({ length: n }, () => new Array(n).fill(0))
    for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) {
            out[j][n - 1 - i] = matrix[i][j]
            counter.writes++
        }
    }
    for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) {
            matrix[i][j] = out[i][j]
            counter.writes++
        }
    }
}

function cloneMat(m: Mat): Mat {
    return m.map((row) => [...row])
}

function matEq(a: Mat, b: Mat): boolean {
    return a.length === b.length && a.every((row, i) => row.length === b[i].length && row.every((v, j) => v === b[i][j]))
}

// Bộ sinh ngẫu nhiên Park-Miller (MINSTD): cùng công thức ở cả bảy ngôn ngữ nên số ca đối chiếu ra giống nhau
function makeRng(seed: number) {
    let state = seed
    return {
        next(): number {
            state = (state * 48271) % 2147483647
            return state
        },
        range(lo: number, hi: number): number {
            const v = this.next() / 2147483647
            return lo + Math.floor(v * (hi - lo + 1))
        },
    }
}

function randomMat(rng: ReturnType<typeof makeRng>, n: number): Mat {
    const m: Mat = []
    for (let i = 0; i < n; i++) {
        const row: number[] = []
        for (let j = 0; j < n; j++) row.push(rng.range(-1000, 1000))
        m.push(row)
    }
    return m
}

const cases: { input: Mat; expected: Mat }[] = [
    { input: [[7]], expected: [[7]] },
    {
        input: [
            [1, 2],
            [3, 4],
        ],
        expected: [
            [3, 1],
            [4, 2],
        ],
    },
    {
        input: [
            [2, 4, 6],
            [8, 10, 12],
            [14, 16, 18],
        ],
        expected: [
            [14, 8, 2],
            [16, 10, 4],
            [18, 12, 6],
        ],
    },
    {
        input: [
            [-5, 0, 3, 10],
            [2, -8, 7, 1],
            [9, 4, -1, 6],
            [0, 5, 8, -3],
        ],
        expected: [
            [0, 9, 2, -5],
            [5, 4, -8, 0],
            [8, -1, 7, 3],
            [-3, 6, 1, 10],
        ],
    },
    {
        input: [
            [1, 1],
            [1, 1],
        ],
        expected: [
            [1, 1],
            [1, 1],
        ],
    },
    {
        input: [
            [-1000, 1, 2, 3, 4],
            [5, 6, 7, 8, 9],
            [10, 11, 12, 13, 14],
            [15, 16, 17, 18, 1000],
            [19, 20, 21, 22, 23],
        ],
        expected: [
            [19, 15, 10, 5, -1000],
            [20, 16, 11, 6, 1],
            [21, 17, 12, 7, 2],
            [22, 18, 13, 8, 3],
            [23, 1000, 14, 9, 4],
        ],
    },
]

function runCases(): [number, number] {
    let ok = 0
    let total = 0

    for (const { input, expected } of cases) {
        total++
        const m = cloneMat(input)
        rotate(m)
        if (matEq(m, expected)) ok++
    }

    // xoay 90° bốn lần phải quay lại đúng ma trận gốc (360°)
    total++
    {
        const original = [
            [-5, 0, 3, 10],
            [2, -8, 7, 1],
            [9, 4, -1, 6],
            [0, 5, 8, -3],
        ]
        const m = cloneMat(original)
        for (let k = 0; k < 4; k++) rotate(m)
        if (matEq(m, original)) ok++
    }

    // cách chính và vét cạn phải khớp nhau trên một ma trận 6x6 không nằm trong các ca trên
    total++
    {
        const m6: Mat = Array.from({ length: 6 }, (_, i) => Array.from({ length: 6 }, (_, j) => i * 6 + j - 18))
        const a = cloneMat(m6)
        const b = cloneMat(m6)
        rotate(a)
        rotateBrute(b)
        if (matEq(a, b)) ok++
    }

    return [ok, total]
}

function crossCheck(trials: number): [number, number] {
    const rng = makeRng(20261128)
    let ok = 0
    for (let t = 0; t < trials; t++) {
        const n = rng.range(1, 8)
        const m = randomMat(rng, n)
        const a = cloneMat(m)
        const b = cloneMat(m)
        rotate(a)
        rotateBrute(b)
        if (matEq(a, b)) ok++
    }
    return [ok, trials]
}

function measure(n: number): { swaps: number; writes: number; cells: number } {
    const m: Mat = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => ((i * n + j) % 2001) - 1000))
    const a = cloneMat(m)
    const b = cloneMat(m)
    const swapCounter = { swaps: 0 }
    const writeCounter = { writes: 0 }
    rotate(a, swapCounter)
    rotateBrute(b, writeCounter)
    if (!matEq(a, b)) throw new Error('rotate và rotateBrute lệch nhau ở phép đo')
    return { swaps: swapCounter.swaps, writes: writeCounter.writes, cells: n * n }
}

const [ok, total] = runCases()
console.log(`${ok}/${total} ca đúng`)

const [okCross, totalCross] = crossCheck(3000)
console.log(`${okCross}/${totalCross} ca đúng (đối chiếu vét cạn)`)

const { swaps, writes, cells } = measure(50)
console.log(`n = 50: tại chỗ ${swaps} phép tráo, bộ nhớ phụ 0 ô; vét cạn ${writes} lần viết, bộ nhớ phụ ${cells} ô (ma trận mới)`)
