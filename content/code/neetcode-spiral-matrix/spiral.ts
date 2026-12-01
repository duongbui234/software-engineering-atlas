// Spiral Matrix (LeetCode 54): ma trận m×n, không nhất thiết vuông, đi theo chiều kim đồng hồ
// Quy ước: hàng trên → cột phải → hàng dưới → cột trái, mỗi lần đi hết một cạnh thì co biên đó vào
// Chạy: node spiral.ts

type Matrix = number[][]

// Trọng tài: mô phỏng bốn hướng phải/xuống/trái/lên bằng ma trận visited, đổi hướng khi ô kế tiếp
// ra ngoài biên hoặc đã đi qua. Cách viết độc lập với cách chính, dùng để đối chiếu.
function spiralOrderSim(matrix: Matrix): number[] {
    const m = matrix.length
    const n = matrix[0].length
    const visited: boolean[][] = Array.from({ length: m }, () => Array(n).fill(false))
    const dirs = [
        [0, 1],
        [1, 0],
        [0, -1],
        [-1, 0],
    ] // phải, xuống, trái, lên
    const res: number[] = []
    let row = 0,
        col = 0,
        d = 0
    for (let step = 0; step < m * n; step++) {
        res.push(matrix[row][col])
        visited[row][col] = true
        const nr = row + dirs[d][0]
        const nc = col + dirs[d][1]
        if (nr < 0 || nr >= m || nc < 0 || nc >= n || visited[nr][nc]) {
            d = (d + 1) % 4
        }
        row += dirs[d][0]
        col += dirs[d][1]
    }
    return res
}

// Cách chính: bốn biên top/bottom/left/right, không cần ma trận phụ nào
function spiralOrder(matrix: Matrix): number[] {
    const res: number[] = []
    let top = 0,
        bottom = matrix.length - 1
    let left = 0,
        right = matrix[0].length - 1
    while (top <= bottom && left <= right) {
        for (let col = left; col <= right; col++) res.push(matrix[top][col])
        top++
        if (top > bottom) break // ma trận chỉ còn 1 hàng: đừng đi lại hàng đó theo cột phải
        for (let row = top; row <= bottom; row++) res.push(matrix[row][right])
        right--
        if (left > right) break // chỉ còn 1 cột: đừng đi lại theo hàng dưới
        for (let col = right; col >= left; col--) res.push(matrix[bottom][col])
        bottom--
        if (top > bottom) break
        for (let row = bottom; row >= top; row--) res.push(matrix[row][left])
        left++
    }
    return res
}

// Sai lầm A: giả định ma trận vuông, lấy luôn số hàng làm số cột
function spiralOrderSquareBug(matrix: Matrix): number[] {
    const res: number[] = []
    const size = matrix.length // BUG: bỏ qua matrix[0].length thật
    let top = 0,
        bottom = size - 1
    let left = 0,
        right = size - 1
    while (top <= bottom && left <= right) {
        for (let col = left; col <= right; col++) res.push(matrix[top]?.[col] ?? NaN)
        top++
        if (top > bottom) break
        for (let row = top; row <= bottom; row++) res.push(matrix[row]?.[right] ?? NaN)
        right--
        if (left > right) break
        for (let col = right; col >= left; col--) res.push(matrix[bottom]?.[col] ?? NaN)
        bottom--
        if (top > bottom) break
        for (let row = bottom; row >= top; row--) res.push(matrix[row]?.[left] ?? NaN)
        left++
    }
    return res
}

// Sai lầm B: thiếu hai lần kiểm tra biên giữa các cạnh
function spiralOrderNoCheckBug(matrix: Matrix): number[] {
    const res: number[] = []
    let top = 0,
        bottom = matrix.length - 1
    let left = 0,
        right = matrix[0].length - 1
    while (top <= bottom && left <= right) {
        for (let col = left; col <= right; col++) res.push(matrix[top][col])
        top++
        for (let row = top; row <= bottom; row++) res.push(matrix[row][right])
        right--
        for (let col = right; col >= left; col--) res.push(matrix[bottom][col])
        bottom--
        for (let row = bottom; row >= top; row--) res.push(matrix[row][left])
        left++
    }
    return res
}

function eq(a: number[], b: number[]): boolean {
    return a.length === b.length && a.every((x, i) => x === b[i])
}

function buildMatrix(m: number, n: number, v: number): Matrix {
    return Array.from({ length: m }, (_, i) =>
        Array.from({ length: n }, (_, j) => ((v * 97 + m * 31 + n * 19 + i * 13 + j * 7) % 201) - 100),
    )
}

function main() {
    const hardCases: [Matrix, number[]][] = [
        [
            [
                [1, 2, 3],
                [4, 5, 6],
                [7, 8, 9],
            ],
            [1, 2, 3, 6, 9, 8, 7, 4, 5],
        ],
        [
            [
                [1, 2, 3, 4],
                [5, 6, 7, 8],
                [9, 10, 11, 12],
            ],
            [1, 2, 3, 4, 8, 12, 11, 10, 9, 5, 6, 7],
        ],
        [[[7]], [7]],
        [[[1, 2, 3, 4, 5]], [1, 2, 3, 4, 5]],
        [[[1], [2], [3], [4]], [1, 2, 3, 4]],
        [
            [
                [1, 2],
                [3, 4],
            ],
            [1, 2, 4, 3],
        ],
        [
            [
                [1, 2, 3],
                [4, 5, 6],
            ],
            [1, 2, 3, 6, 5, 4],
        ],
        [
            [
                [1, 2],
                [3, 4],
                [5, 6],
            ],
            [1, 2, 4, 6, 5, 3],
        ],
        [
            [
                [-1, -2],
                [-3, -4],
            ],
            [-1, -2, -4, -3],
        ],
    ]
    let ok = 0
    for (const [matrix, expected] of hardCases) {
        if (eq(spiralOrder(matrix), expected)) ok++
    }
    console.log(`${ok}/${hardCases.length} ca đúng`)

    let total = 0,
        okMain = 0,
        failSquare = 0,
        failNoCheck = 0
    for (let m = 1; m <= 8; m++) {
        for (let n = 1; n <= 8; n++) {
            for (let v = 0; v < 3; v++) {
                const matrix = buildMatrix(m, n, v)
                total++
                const ref = spiralOrderSim(matrix)
                if (eq(spiralOrder(matrix), ref)) okMain++
                if (!eq(spiralOrderSquareBug(matrix), ref)) failSquare++
                if (!eq(spiralOrderNoCheckBug(matrix), ref)) failNoCheck++
            }
        }
    }
    console.log(`${okMain}/${total} ca đúng (đối chiếu mô phỏng bốn hướng)`)
    console.log(`Giả định ma trận vuông: sai ${failSquare}/${total} ca`)
    console.log(`Thiếu kiểm tra biên giữa các cạnh: sai ${failNoCheck}/${total} ca`)
}

main()
