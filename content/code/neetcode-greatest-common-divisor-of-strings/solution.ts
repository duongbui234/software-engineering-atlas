// LeetCode 1071: Greatest Common Divisor of Strings. Chạy: node solution.ts
// BEGIN SOLUTION
// Cách 1: vét cạn. Thử mọi độ dài k từ lớn tới nhỏ. k phải chia hết cả hai độ dài,
// và lặp tiền tố dài k đúng số lần phải dựng lại được cả hai chuỗi.
function gcdOfStringsBrute(str1: string, str2: string): string {
    for (let k = Math.min(str1.length, str2.length); k >= 1; k--) {
        if (str1.length % k !== 0 || str2.length % k !== 0) continue
        const base = str1.slice(0, k)
        if (base.repeat(str1.length / k) === str1 && base.repeat(str2.length / k) === str2) return base
    }
    return ""
}

// Cách 2: Euclid trên chuỗi. Chuỗi dài phải bắt đầu bằng chuỗi ngắn;
// cắt bỏ phần đầu đó rồi lặp lại, giống thay (a, b) bằng (a − b, b).
function gcdOfStringsEuclid(str1: string, str2: string): string {
    let a = str1, b = str2
    while (a.length > 0 && b.length > 0) {
        if (a.length < b.length) [a, b] = [b, a]
        if (!a.startsWith(b)) return ""
        a = a.slice(b.length)
    }
    return a.length > 0 ? a : b
}

// Cách 3: hai chuỗi có ước chung khi và chỉ khi ghép hai chiều cho cùng kết quả.
// Khi đó ước lớn nhất là tiền tố dài gcd(độ dài 1, độ dài 2).
function gcdOfStrings(str1: string, str2: string): string {
    if (str1 + str2 !== str2 + str1) return ""
    const gcd = (x: number, y: number): number => (y === 0 ? x : gcd(y, x % y))
    return str1.slice(0, gcd(str1.length, str2.length))
}
// END SOLUTION

// ---- kiểm tra
const cases: [string, string, string][] = [
    ["ABCABC", "ABC", "ABC"],
    ["ABABAB", "ABAB", "AB"],
    ["LEET", "CODE", ""],
    ["A", "A", "A"],
    ["AAAA", "AA", "AA"],
    ["ABAB", "ABA", ""],
    ["TAUXX".repeat(5), "TAUXX".repeat(9), "TAUXX"],
    ["ABCDEF", "ABC", ""],
    ["AB", "ABAB", "AB"],
    ["ABCABCABC", "ABCABC", "ABC"],
]
let ok = 0
for (const [s1, s2, expected] of cases) {
    const got = [gcdOfStringsBrute(s1, s2), gcdOfStringsEuclid(s1, s2), gcdOfStrings(s1, s2)]
    if (got.every(v => v === expected)) ok++
    else console.log(`sai ở ${s1}, ${s2}: ${JSON.stringify(got)}`)
}
// Ca 11: 300 cặp ngẫu nhiên (bộ sinh Park-Miller cố định): lặp cùng một gốc,
// một phần ba số cặp bị đổi một chữ trong chuỗi thứ hai. Ba cách phải khớp nhau.
let seed = 2024
const rand = (m: number) => { seed = (seed * 48271) % 2147483647; return seed % m }
let agree = true
for (let t = 0; t < 300; t++) {
    const base = Array.from({ length: 1 + rand(3) }, () => "AB"[rand(2)]).join("")
    const s1 = base.repeat(1 + rand(6))
    let s2 = base.repeat(1 + rand(6))
    if (rand(3) === 0) {
        const i = rand(s2.length)
        s2 = s2.slice(0, i) + (s2[i] === "A" ? "B" : "A") + s2.slice(i + 1)
    }
    const a = gcdOfStringsBrute(s1, s2)
    if (gcdOfStringsEuclid(s1, s2) !== a || gcdOfStrings(s1, s2) !== a) { agree = false; console.log(`lệch ở ${s1}, ${s2}`) }
}
if (agree) ok++

// Đo: nếu đề cho chuỗi rất dài. 720720 có 240 ước, và chỉ chữ cuối của chuỗi 2 khác,
// nên vét cạn phải dựng lại chuỗi ở mọi độ dài chung rồi mới biết là không có ước.
for (const m of [5040, 55440, 720720]) {
    const s1 = "A".repeat(m)
    const s2 = "A".repeat(m - 1) + "B"
    let t0 = performance.now()
    const a = gcdOfStringsBrute(s1, s2)
    const msBrute = performance.now() - t0
    t0 = performance.now()
    const b = gcdOfStrings(s1, s2)
    const msFast = performance.now() - t0
    console.log(`m=${m}: vét cạn ${msBrute.toFixed(1)} ms; ghép hai chiều ${msFast.toFixed(2)} ms; khớp: ${a === b}`)
}
console.log(`${ok}/${cases.length + 1} ca đúng`)
