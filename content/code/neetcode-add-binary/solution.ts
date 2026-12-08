// LeetCode 67: Add Binary. Chạy: node solution.ts
// BEGIN SOLUTION
// Cách 1: cộng bằng XOR và AND theo lượt, như Sum of Two Integers nhưng trên mảng bit.
// Mỗi lượt: tổng tạm = x XOR y, số nhớ = (x AND y) dịch sang trái một cột.
// Lặp tới khi hết số nhớ. Chuỗi số nhớ dài thì cần tới n lượt, mỗi lượt O(n).
let rounds = 0
function addBinaryRounds(a: string, b: string): string {
    const len = Math.max(a.length, b.length) + 1 // tổng dài thêm tối đa một bit
    // mảng bit đảo ngược: ô 0 là bit thấp nhất (ký tự cuối chuỗi)
    let x = new Array<number>(len).fill(0)
    let y = new Array<number>(len).fill(0)
    for (let i = 0; i < a.length; i++) x[i] = a.charCodeAt(a.length - 1 - i) - 48
    for (let i = 0; i < b.length; i++) y[i] = b.charCodeAt(b.length - 1 - i) - 48
    rounds = 0
    while (y.some(bit => bit === 1)) {
        rounds++
        const sum = new Array<number>(len).fill(0)
        const carry = new Array<number>(len).fill(0)
        for (let i = 0; i < len; i++) {
            sum[i] = x[i] ^ y[i]
            if (i + 1 < len) carry[i + 1] = x[i] & y[i]
        }
        x = sum
        y = carry
    }
    let top = len - 1
    while (top > 0 && x[top] === 0) top-- // bỏ số 0 thừa ở đầu, giữ lại ít nhất "0"
    let out = ""
    for (let i = top; i >= 0; i--) out += x[i]
    return out
}

// Cách 2: đặt tính cột. Đi từ cuối hai chuỗi, cộng hai chữ số và số nhớ,
// ghi bit thấp của tổng, mang bit cao sang cột kế. Một lượt O(max(m, n)).
function addBinary(a: string, b: string): string {
    const out: string[] = []
    let i = a.length - 1, j = b.length - 1, carry = 0
    while (i >= 0 || j >= 0 || carry > 0) {
        let sum = carry
        if (i >= 0) sum += a.charCodeAt(i--) - 48 // '0' có mã 48
        if (j >= 0) sum += b.charCodeAt(j--) - 48
        out.push(sum & 1 ? "1" : "0")
        carry = sum >> 1
    }
    return out.reverse().join("")
}
// END SOLUTION

// ---- kiểm tra
const ones70 = "1".repeat(70)
const cases: [string, string, string][] = [
    ["0", "0", "0"],
    ["1", "1", "10"],
    ["110", "11", "1001"],
    ["1", "111", "1000"],
    ["1111", "1111", "11110"],
    ["100", "1", "101"],
    ["0", "1011", "1011"],
    [ones70, "1", "1" + "0".repeat(70)], // 71 bit: vượt mọi kiểu số nguyên 64 bit
]
let ok = 0
for (const [a, b, expected] of cases) {
    const got = [addBinaryRounds(a, b), addBinary(a, b)]
    if (got.every(v => v === expected)) ok++
    else console.log(`sai ở ${a} + ${b}: ${got}`)
}
// Ca 9: 300 cặp ngẫu nhiên dài tới 80 bit (bộ sinh Park-Miller cố định).
// Hai cách phải khớp nhau và khớp BigInt.
let seed = 2024
const rand = (m: number) => { seed = (seed * 48271) % 2147483647; return seed % m }
function randomBinary(): string {
    const len = 1 + rand(80)
    if (len === 1) return String(rand(2))
    let s = "1" // không có số 0 ở đầu
    for (let k = 1; k < len; k++) s += String(rand(2))
    return s
}
let agree = true
for (let t = 0; t < 300; t++) {
    const a = randomBinary(), b = randomBinary()
    const want = (BigInt("0b" + a) + BigInt("0b" + b)).toString(2)
    if (addBinaryRounds(a, b) !== want || addBinary(a, b) !== want) { agree = false; console.log(`lệch ở ${a} + ${b}`) }
}
if (agree) ok++

// Đo: "11…1" cộng "1" là ca xấu nhất của cách 1, số nhớ chỉ tiến một cột mỗi lượt.
for (const n of [2000, 5000, 10000]) {
    const a = "1".repeat(n)
    let t0 = performance.now()
    addBinaryRounds(a, "1")
    const msRounds = performance.now() - t0
    t0 = performance.now()
    addBinary(a, "1")
    const msColumn = performance.now() - t0
    console.log(`n=${n}: XOR/AND ${rounds} lượt, ${msRounds.toFixed(1)} ms; đặt tính cột ${msColumn.toFixed(2)} ms`)
}
// Với bit ngẫu nhiên, chuỗi nhớ thường ngắn: số lượt của cách 1 trên 20 cặp dài 10.000 bit.
const roundCounts: number[] = []
for (let t = 0; t < 20; t++) {
    let a = "1", b = "1"
    for (let k = 1; k < 10000; k++) { a += String(rand(2)); b += String(rand(2)) }
    addBinaryRounds(a, b)
    roundCounts.push(rounds)
}
console.log(`ngẫu nhiên n=10000: số lượt từ ${Math.min(...roundCounts)} tới ${Math.max(...roundCounts)}`)
console.log(`${ok}/${cases.length + 1} ca đúng`)
