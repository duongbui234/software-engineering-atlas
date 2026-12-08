// LeetCode 201: Bitwise AND of Numbers Range. Chạy: node solution.ts
// BEGIN SOLUTION
// Cách 1: vét cạn. AND lần lượt mọi số từ left tới right, dừng sớm khi kết quả về 0.
// Vòng lặp dừng bằng i === right thay vì i <= right, để không bao giờ tính right + 1.
function rangeBitwiseAndBrute(left: number, right: number): number {
    let acc = left
    for (let i = left; i !== right && acc !== 0; ) {
        i++
        acc &= i
    }
    return acc
}

// Cách 2: tiền tố chung. Dịch cả hai số sang phải tới khi bằng nhau,
// đếm số lần dịch, rồi dịch phần chung trở lại chỗ cũ.
function rangeBitwiseAnd(left: number, right: number): number {
    let shift = 0
    while (left !== right) {
        left >>>= 1
        right >>>= 1
        shift++
    }
    return left << shift
}

// Cách 3: xóa bit 1 thấp nhất của right cho tới khi right không còn lớn hơn left.
function rangeBitwiseAndKernighan(left: number, right: number): number {
    while (right > left) right &= right - 1
    return right
}
// END SOLUTION

// ---- kiểm tra
const MAX = 2147483647
const cases: [number, number, number][] = [
    [5, 7, 4],
    [0, 0, 0],
    [1, MAX, 0],
    [MAX, MAX, MAX],
    [12, 15, 12],
    [16, 31, 16],
    [6, 7, 6],
    [1073741824, MAX, 1073741824],
    [MAX - 2, MAX, MAX - 3],
]
let ok = 0
for (const [l, r, expected] of cases) {
    const got = [rangeBitwiseAnd(l, r), rangeBitwiseAndKernighan(l, r)]
    // vét cạn chỉ chạy trên khoảng ngắn hơn 2^28 số
    if (r - l < 2 ** 28) got.push(rangeBitwiseAndBrute(l, r))
    if (got.every(v => v === expected)) ok++
    else console.log(`sai ở (${l}, ${r}): ${got}`)
}
// Ca 10: 300 khoảng ngẫu nhiên (bộ sinh Park-Miller cố định), ba cách khớp nhau.
let seed = 2024
const rand = (m: number) => { seed = (seed * 48271) % 2147483647; return seed % m }
let agree = true
for (let t = 0; t < 300; t++) {
    const l = rand(5000)
    const r = l + rand(3000)
    const a = rangeBitwiseAndBrute(l, r)
    if (rangeBitwiseAnd(l, r) !== a || rangeBitwiseAndKernighan(l, r) !== a) { agree = false; console.log(`lệch ở (${l}, ${r})`) }
}
if (agree) ok++

// Đo: mọi số trong [2^k, 2^(k+1) − 1] đều giữ bit k, nên kết quả không về 0 và vét cạn đi hết khoảng.
for (const k of [20, 24, 27]) {
    const l = 2 ** k, r = 2 ** (k + 1) - 1
    let t0 = performance.now()
    const a = rangeBitwiseAndBrute(l, r)
    const msBrute = performance.now() - t0
    t0 = performance.now()
    const b = rangeBitwiseAnd(l, r)
    const msPrefix = performance.now() - t0
    console.log(`k=${k}: ${r - l + 1} số, vét cạn ${msBrute.toFixed(1)} ms; tiền tố chung ${msPrefix.toFixed(3)} ms; khớp: ${a === b}`)
}
console.log(`${ok}/${cases.length + 1} ca đúng`)
