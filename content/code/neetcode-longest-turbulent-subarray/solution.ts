// LeetCode 978: Longest Turbulent Subarray. Chạy: node solution.ts
// BEGIN SOLUTION
// So sánh hai số: 1 nếu a > b, -1 nếu a < b, 0 nếu bằng.
function cmp(a: number, b: number): number {
    return a > b ? 1 : a < b ? -1 : 0
}

// Cách 1: vét cạn. Từ mỗi điểm đầu, kéo dài tới khi chiều so sánh không còn đổi dấu.
function bruteForce(arr: number[]): number {
    const n = arr.length
    let best = 1
    for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
            const c = cmp(arr[j], arr[j - 1])
            if (c === 0) break // hai số bằng nhau thì không có chiều nào
            if (j >= i + 2 && c === cmp(arr[j - 1], arr[j - 2])) break // cùng chiều với cặp trước
            best = Math.max(best, j - i + 1)
        }
    }
    return best
}

// Cách 2: hai bộ đếm. up = đoạn dài nhất kết thúc ở i với bước cuối đi lên, down = đi xuống.
function upDown(arr: number[]): number {
    let up = 1, down = 1, best = 1
    for (let i = 1; i < arr.length; i++) {
        if (arr[i] > arr[i - 1]) {
            up = down + 1 // bước lên nối sau một đoạn kết thúc bằng bước xuống
            down = 1
        } else if (arr[i] < arr[i - 1]) {
            down = up + 1
            up = 1
        } else {
            up = down = 1 // bằng nhau: không đoạn nào vượt qua được chỗ này
        }
        best = Math.max(best, up, down)
    }
    return best
}

// Cách 3: cửa sổ khởi động lại. start là đầu đoạn đang sống; gãy thì dời start.
function maxTurbulenceSize(arr: number[]): number {
    let start = 0, best = 1
    for (let i = 1; i < arr.length; i++) {
        const c = cmp(arr[i], arr[i - 1])
        if (c === 0) start = i // gãy ở chính i: đoạn mới chỉ có arr[i]
        else if (i >= 2 && c === cmp(arr[i - 1], arr[i - 2])) start = i - 1 // cùng chiều: giữ cặp cuối
        best = Math.max(best, i - start + 1)
    }
    return best
}
// END SOLUTION

// ---- kiểm tra
const cases: [number[], number][] = [
    [[9, 4, 2, 10, 7, 8, 8, 1, 9], 5],
    [[4, 8, 12, 16], 2],
    [[100], 1],
    [[5, 5, 5], 1],
    [[2, 2, 1], 2],
    [[0, 1, 0, 1, 0, 1], 6],
    [[1000000000, 0, 1000000000, 0], 4],
]
let ok = 0
for (const [arr, expected] of cases) {
    const got = [bruteForce(arr), upDown(arr), maxTurbulenceSize(arr)]
    if (got.every(v => v === expected)) ok++
    else console.log(`sai ở [${arr}]: ${got}`)
}
// Ca 8: ba cách khớp nhau trên 500 mảng ngẫu nhiên (sinh số giả ngẫu nhiên cố định).
let seed = 12345
const rand = () => (seed = (seed * 48271) % 2147483647) // Park-Miller, vừa số thực 53 bit
let agree = true
for (let t = 0; t < 500; t++) {
    const n = 1 + (rand() % 12)
    const arr = Array.from({ length: n }, () => rand() % 4)
    const r = bruteForce(arr)
    if (upDown(arr) !== r || maxTurbulenceSize(arr) !== r) agree = false
}
if (agree) ok++
console.log(`${ok}/${cases.length + 1} ca đúng`)

// Đo: vét cạn dừng sớm nên nhanh trên mảng ngẫu nhiên, nhưng O(n²) trên mảng răng cưa.
const n = 20000
const random = Array.from({ length: n }, () => rand() % 1000)
const zigzag = Array.from({ length: n }, (_, i) => i % 2)
for (const [name, arr] of [["ngẫu nhiên", random], ["răng cưa", zigzag]] as const) {
    let t0 = performance.now()
    const a = bruteForce(arr as number[])
    const brute = performance.now() - t0
    t0 = performance.now()
    const b = maxTurbulenceSize(arr as number[])
    const fast = performance.now() - t0
    console.log(`${name}, n=${n}: vét cạn ${brute.toFixed(1)} ms, cửa sổ ${fast.toFixed(2)} ms, đáp án ${b}, khớp: ${a === b}`)
}
