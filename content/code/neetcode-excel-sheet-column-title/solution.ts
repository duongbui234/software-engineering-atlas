// LeetCode 168: Excel Sheet Column Title. Chạy: node solution.ts
// BEGIN SOLUTION
// Cách 1: đếm như đồng hồ công-tơ-mét. Bắt đầu ở "A", tăng tên cột n − 1 lần.
// Mỗi lần tăng: chữ cuối khác Z thì lên một chữ; là Z thì về A và nhớ sang trái.
function convertToTitleCount(n: number): string {
    const s: number[] = [0] // 0 là A, 25 là Z
    for (let step = 1; step < n; step++) {
        let i = s.length - 1
        while (i >= 0 && s[i] === 25) {
            s[i] = 0
            i--
        }
        if (i < 0) s.unshift(0) // ZZ…Z → AA…A, thêm một chữ ở đầu
        else s[i]++
    }
    return s.map(d => String.fromCharCode(65 + d)).join("")
}

// Cách 2: hệ cơ số 26 không có chữ số 0 (chữ số từ 1 tới 26).
// Trừ 1 trước khi lấy dư để đưa chữ số về 0..25, rồi chia 26.
function convertToTitle(n: number): string {
    const out: string[] = []
    while (n > 0) {
        n-- // Z là 26: (26 − 1) % 26 = 25 → "Z", và 26 − 1 chia 26 được 0, dừng
        out.push(String.fromCharCode(65 + (n % 26)))
        n = Math.floor(n / 26)
    }
    return out.reverse().join("")
}

// Chiều ngược (LeetCode 171), dùng để kiểm tra khứ hồi.
function titleToNumber(title: string): number {
    let n = 0
    for (const ch of title) n = n * 26 + (ch.charCodeAt(0) - 64)
    return n
}
// END SOLUTION

// ---- kiểm tra
const cases: [number, string][] = [
    [1, "A"],
    [26, "Z"],
    [27, "AA"],
    [28, "AB"],
    [52, "AZ"],
    [701, "ZY"],
    [702, "ZZ"],
    [703, "AAA"],
    [18278, "ZZZ"],
    [2147483647, "FXSHRXW"],
]
let ok = 0
for (const [n, expected] of cases) {
    const got = convertToTitle(n)
    const count = n <= 20000 ? convertToTitleCount(n) : got // cách 1 quá chậm với n lớn
    if (got === expected && count === expected) ok++
    else console.log(`sai ở ${n}: ${got} ${count}`)
}
// Ca 11: với n = 1..5000, cách 1 và cách 2 cho cùng tên cột.
let agree = true
for (let n = 1; n <= 5000; n++) {
    if (convertToTitleCount(n) !== convertToTitle(n)) { agree = false; console.log(`lệch ở ${n}`) }
}
if (agree) ok++
// Ca 12: 300 số ngẫu nhiên (bộ sinh Park-Miller cố định), đổi đi rồi đổi về.
let seed = 2024
const rand = (m: number) => { seed = (seed * 48271) % 2147483647; return seed % m }
let roundTrip = true
for (let t = 0; t < 300; t++) {
    const n = 1 + rand(2147483647)
    if (titleToNumber(convertToTitle(n)) !== n) { roundTrip = false; console.log(`khứ hồi sai ở ${n}`) }
}
if (roundTrip) ok++

// Đo: cách 1 tốn n − 1 lần tăng, cách 2 chỉ tốn số chữ của kết quả.
for (const n of [1000000, 10000000, 100000000]) {
    let t0 = performance.now()
    const a = convertToTitleCount(n)
    const msCount = performance.now() - t0
    t0 = performance.now()
    const b = convertToTitle(n)
    const msBase = performance.now() - t0
    console.log(`n=${n}: ${a}; đếm từng cột ${msCount.toFixed(1)} ms; cơ số 26 ${(msBase * 1000).toFixed(1)} µs; khớp: ${a === b}`)
}
console.log(`${ok}/${cases.length + 2} ca đúng`)
