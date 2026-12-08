// LeetCode 860: Lemonade Change. Chạy: node solution.ts
// BEGIN SOLUTION
// Cách 1: quay lui. Với tờ 20, thử cả hai cách thối: 10 + 5, hoặc 5 + 5 + 5.
function bruteForce(bills: number[]): boolean {
    function go(i: number, fives: number, tens: number): boolean {
        if (i === bills.length) return true
        const b = bills[i]
        if (b === 5) return go(i + 1, fives + 1, tens)
        if (b === 10) return fives > 0 && go(i + 1, fives - 1, tens + 1)
        return (tens > 0 && fives > 0 && go(i + 1, fives - 1, tens - 1)) ||
            (fives >= 3 && go(i + 1, fives - 3, tens))
    }
    return go(0, 0, 0)
}

// Cách 2: nhớ các trạng thái (số tờ 5, số tờ 10) có thể có sau mỗi khách.
function lemonadeChangeStates(bills: number[]): boolean {
    let states = new Set<string>(["0,0"])
    for (const b of bills) {
        const next = new Set<string>()
        for (const s of states) {
            const [f, t] = s.split(",").map(Number)
            if (b === 5) next.add(`${f + 1},${t}`)
            else if (b === 10) { if (f > 0) next.add(`${f - 1},${t + 1}`) }
            else {
                if (t > 0 && f > 0) next.add(`${f - 1},${t - 1}`)
                if (f >= 3) next.add(`${f - 3},${t}`)
            }
        }
        if (next.size === 0) return false
        states = next
    }
    return true
}

// Cách 3: tham lam. Tờ 20 ưu tiên thối 10 + 5, vì tờ 5 làm được mọi việc của tờ 10.
function lemonadeChange(bills: number[]): boolean {
    let fives = 0
    let tens = 0 // tờ 20 không bao giờ dùng để thối, nên không cần đếm
    for (const b of bills) {
        if (b === 5) fives++
        else if (b === 10) {
            if (fives === 0) return false
            fives--
            tens++
        } else if (tens > 0 && fives > 0) {
            tens--
            fives--
        } else if (fives >= 3) fives -= 3
        else return false
    }
    return true
}
// END SOLUTION

// ---- kiểm tra
const cases: [number[], boolean][] = [
    [[5, 5, 5, 10, 20], true],
    [[5, 5, 10, 10, 20], false], // tổng tiền đủ 20 nhưng không có tờ 5 nào
    [[10], false],
    [[20], false],
    [[5, 5, 5, 10, 5, 20, 10], true], // ưu tiên 5 + 5 + 5 sẽ ra false
    [[5, 5, 5, 5, 20, 20, 5, 5, 20, 5], false],
    [[5, 10, 5, 20], true],
]
let ok = 0
for (const [bills, expected] of cases) {
    const got = [bruteForce(bills), lemonadeChangeStates(bills), lemonadeChange(bills)]
    if (got.every(v => v === expected)) ok++
    else console.log(`sai ở ${JSON.stringify(bills)}: ${got}`)
}
// Ca 8: 300 dãy ngẫu nhiên nhỏ, ba cách khớp nhau.
let seed = 11
const rand = (m: number) => {
    seed = (seed * 1103515245 + 12345) % 2147483648
    return seed % m
}
let agree = true
for (let t = 0; t < 300; t++) {
    const bills = Array.from({ length: 1 + rand(14) }, () => [5, 5, 10, 20][rand(4)])
    const r = bruteForce(bills)
    if (lemonadeChangeStates(bills) !== r || lemonadeChange(bills) !== r) agree = false
}
if (agree) ok++
// Ca 9: 100.000 khách theo mẫu 5, 5, 10, 20 lặp lại: luôn thối được.
const big: number[] = []
for (let k = 0; k < 25000; k++) big.push(5, 5, 10, 20)
if (lemonadeChange(big) && lemonadeChangeStates(big)) ok++
console.log(`${ok}/${cases.length + 2} ca đúng`)

// Đo: m nhóm (5, 5, 5, 10), rồi m tờ 20, rồi thêm m + 1 tờ 20 không ai thối nổi.
// Quay lui phải đi hết mọi nhánh trước khi trả false.
let calls = 0
function countedBrute(bills: number[]): boolean {
    function go(i: number, f: number, t: number): boolean {
        calls++
        if (i === bills.length) return true
        const b = bills[i]
        if (b === 5) return go(i + 1, f + 1, t)
        if (b === 10) return f > 0 && go(i + 1, f - 1, t + 1)
        return (t > 0 && f > 0 && go(i + 1, f - 1, t - 1)) || (f >= 3 && go(i + 1, f - 3, t))
    }
    return go(0, 0, 0)
}
for (const m of [12, 16, 20]) {
    const bills: number[] = []
    for (let k = 0; k < m; k++) bills.push(5, 5, 5, 10)
    for (let k = 0; k < 2 * m + 1; k++) bills.push(20)
    calls = 0
    const t0 = performance.now()
    countedBrute(bills)
    const ms = performance.now() - t0
    console.log(`m=${m}: ${bills.length} khách, quay lui ${calls} lời gọi, ${ms.toFixed(1)} ms; tham lam ${bills.length} bước`)
}
