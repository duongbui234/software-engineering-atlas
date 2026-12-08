// LeetCode 3133: Minimum Array End. Chạy: node solution.js
// Đáp án có thể vượt 2^32, mà toán tử bit của number chỉ làm trên 32 bit, nên mọi cách dùng BigInt.
// BEGIN SOLUTION
// Cách 1: dò từng số. Mỗi phần tử mới là số nhỏ nhất lớn hơn số trước và chứa đủ mọi bit 1 của x.
function minEndScan(n, x) {
    const X = BigInt(x)
    let cur = X
    for (let k = 1; k < n; k++) {
        cur++
        while ((cur & X) !== X) cur++
    }
    return cur
}

// Cách 2: nhảy thẳng. (cur + 1) | x là số nhỏ nhất lớn hơn cur mà vẫn chứa x.
function minEndJump(n, x) {
    const X = BigInt(x)
    let cur = X
    for (let k = 1; k < n; k++) cur = (cur + 1n) | X
    return cur
}

// Cách 3: ghi bit. Phần tử thứ k (đếm từ 0) là x với k ghi vào các ô bit 0 của x.
// Phần tử cuối là k = n − 1: đi từ bit thấp, ô nào của x là 0 thì lấy bit kế tiếp của n − 1.
function minEnd(n, x) {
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
const cases = [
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
const rand = m => { seed = (seed * 48271) % 2147483647; return seed % m }
let agree = true
for (let t = 0; t < 300; t++) {
    const n = 1 + rand(60), x = 1 + rand(300)
    const a = minEndScan(n, x)
    if (minEndJump(n, x) !== a || minEnd(n, x) !== a) { agree = false; console.log(`lệch ở (${n}, ${x})`) }
}
if (agree) ok++
console.log(`${ok}/${cases.length + 1} ca đúng`)
