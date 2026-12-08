// LeetCode 3133: Minimum Array End. Chạy: node solution.ts
// Đáp án có thể vượt 2^32, mà toán tử bit của number chỉ làm trên 32 bit, nên mọi cách dùng BigInt.
// BEGIN SOLUTION
// Cách 1: dò từng số. Mỗi phần tử mới là số nhỏ nhất lớn hơn số trước và chứa đủ mọi bit 1 của x.
function minEndScan(n: number, x: number): bigint {
    const X = BigInt(x)
    let cur = X
    for (let k = 1; k < n; k++) {
        cur++
        while ((cur & X) !== X) cur++
    }
    return cur
}

// Cách 2: nhảy thẳng. (cur + 1) | x là số nhỏ nhất lớn hơn cur mà vẫn chứa x.
function minEndJump(n: number, x: number): bigint {
    const X = BigInt(x)
    let cur = X
    for (let k = 1; k < n; k++) cur = (cur + 1n) | X
    return cur
}

// Cách 3: ghi bit. Phần tử thứ k (đếm từ 0) là x với k ghi vào các ô bit 0 của x.
// Phần tử cuối là k = n − 1: đi từ bit thấp, ô nào của x là 0 thì lấy bit kế tiếp của n − 1.
function minEnd(n: number, x: number): bigint {
    let rest = BigInt(n - 1)
    let result = BigInt(x)
    for (let bit = 1n; rest > 0n; bit <<= 1n) {
        if ((result & bit) === 0n) {
            if (rest & 1n) result |= bit
            rest >>= 1n
        }
    }
    return result
}
// END SOLUTION

// ---- kiểm tra
const cases: [number, number, bigint][] = [
    [3, 4, 6n],
    [2, 7, 15n],
    [1, 5, 5n],
    [1, 1, 1n],
    [5, 1, 9n],
    [4, 2, 7n],
    [100, 67108863, 6710886399n],
    [100000000, 100000000, 409632367103n],
]
let ok = 0
for (const [n, x, expected] of cases) {
    const got = [minEnd(n, x)]
    // dò từng số chỉ chạy trên ca nhỏ
    // dò từng số chỉ chạy trên ca nhỏ
    if (n * x <= 1e6) got.push(minEndScan(n, x), minEndJump(n, x))
    if (got.every(v => v === expected)) ok++
    else console.log(`sai ở (${n}, ${x}): ${got}`)
}
// Ca 9: 300 cặp ngẫu nhiên (bộ sinh Park-Miller cố định), ba cách khớp nhau.
let seed = 2024
const rand = (m: number) => { seed = (seed * 48271) % 2147483647; return seed % m }
let agree = true
for (let t = 0; t < 300; t++) {
    const n = 1 + rand(60), x = 1 + rand(300)
    const a = minEndScan(n, x)
    if (minEndJump(n, x) !== a || minEnd(n, x) !== a) { agree = false; console.log(`lệch ở (${n}, ${x})`) }
}
if (agree) ok++

// Bẫy: cùng phép nhảy nhưng bằng number thì toán tử | cắt về 32 bit.
let curNum = 67108863
for (let k = 1; k < 100; k++) curNum = (curNum + 1) | 67108863
console.log(`n=100, x=67108863: number cho ${curNum}, BigInt cho ${minEndJump(100, 67108863)}`)

// Đo: x = 4095 có 12 bit thấp là 1, nên giữa hai phần tử liền nhau có 4095 số bị dò bỏ.
for (const [n, x] of [[200, 4095], [2000, 4095]]) {
    let t0 = performance.now()
    const a = minEndScan(n, x)
    const msScan = performance.now() - t0
    t0 = performance.now()
    const b = minEndJump(n, x)
    const msJump = performance.now() - t0
    t0 = performance.now()
    const c = minEnd(n, x)
    const msDeposit = performance.now() - t0
    console.log(`n=${n}, x=${x}: dò từng số ${msScan.toFixed(1)} ms; nhảy ${msJump.toFixed(2)} ms; ghi bit ${msDeposit.toFixed(3)} ms; khớp: ${a === b && b === c}`)
}
{
    const n = 1e8, x = 1
    let t0 = performance.now()
    const b = minEndJump(n, x)
    const msJump = performance.now() - t0
    t0 = performance.now()
    const c = minEnd(n, x)
    const msDeposit = performance.now() - t0
    console.log(`n=${n}, x=${x}: nhảy ${msJump.toFixed(1)} ms; ghi bit ${msDeposit.toFixed(3)} ms; khớp: ${b === c}`)
}
console.log(`${ok}/${cases.length + 1} ca đúng`)
