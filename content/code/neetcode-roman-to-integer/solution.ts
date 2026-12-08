// LeetCode 13: Roman to Integer. Chạy: node solution.ts
// BEGIN SOLUTION
const VALUE: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 }

// Cách 1: vét cạn. Viết sẵn mọi số từ 1 tới 3999 sang chữ La Mã, rồi tra ngược.
// Chỉ làm được vì đề chặn giá trị ở 3999.
const PAIRS: [number, string][] = [
    [1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"],
    [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"],
]
function intToRoman(n: number): string {
    let out = ""
    for (const [v, sym] of PAIRS) {
        while (n >= v) { out += sym; n -= v }
    }
    return out
}
let table: Map<string, number> | null = null
function romanToIntTable(s: string): number {
    if (table === null) {
        table = new Map()
        for (let n = 1; n <= 3999; n++) table.set(intToRoman(n), n)
    }
    return table.get(s) ?? -1
}

// Cách 2: nhìn trước hai ký tự. Gặp một trong sáu cặp trừ (IV, IX, XL, XC, CD, CM)
// thì cộng giá trị cả cặp và nhảy hai bước, ngược lại cộng một ký hiệu.
const SUBTRACTIVE: Record<string, number> = { IV: 4, IX: 9, XL: 40, XC: 90, CD: 400, CM: 900 }
function romanToIntPairs(s: string): number {
    let total = 0
    let i = 0
    while (i < s.length) {
        const pair = SUBTRACTIVE[s.slice(i, i + 2)]
        if (pair !== undefined) { total += pair; i += 2 }
        else { total += VALUE[s[i]]; i += 1 }
    }
    return total
}

// Cách 3: so với ký hiệu kế bên phải. Nhỏ hơn ký hiệu kế thì trừ, ngược lại cộng.
function romanToInt(s: string): number {
    let total = 0
    for (let i = 0; i < s.length; i++) {
        const v = VALUE[s[i]]
        if (i + 1 < s.length && v < VALUE[s[i + 1]]) total -= v
        else total += v
    }
    return total
}
// END SOLUTION

// ---- kiểm tra
const cases: [string, number][] = [
    ["I", 1],
    ["IV", 4],
    ["IX", 9],
    ["XLII", 42],
    ["CDXLIV", 444],
    ["DCCCXC", 890],
    ["MMXXVI", 2026],
    ["MMMCMXCIX", 3999],
]
let ok = 0
for (const [s, expected] of cases) {
    const got = [romanToIntTable(s), romanToIntPairs(s), romanToInt(s)]
    if (got.every(v => v === expected)) ok++
    else console.log(`sai ở ${s}: ${got}`)
}
// Ca 9: mọi số từ 1 tới 3999, viết sang La Mã rồi đọc lại bằng cả ba cách.
let roundTrip = true
for (let n = 1; n <= 3999; n++) {
    const s = intToRoman(n)
    if (romanToIntTable(s) !== n || romanToIntPairs(s) !== n || romanToInt(s) !== n) {
        roundTrip = false
        console.log(`lệch ở ${n} = ${s}`)
    }
}
if (roundTrip) ok++
console.log(`${ok}/${cases.length + 1} ca đúng`)
