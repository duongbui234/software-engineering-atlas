// LeetCode 860: Lemonade Change. Chạy: node solution.js
// BEGIN SOLUTION
// Cách 1: quay lui. Với tờ 20, thử cả hai cách thối: 10 + 5, hoặc 5 + 5 + 5.
function bruteForce(bills) {
    function go(i, fives, tens) {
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
function lemonadeChangeStates(bills) {
    let states = new Set(["0,0"]) // khóa chuỗi: Set so mảng theo tham chiếu, không theo giá trị
    for (const b of bills) {
        const next = new Set()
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
function lemonadeChange(bills) {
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
const cases = [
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
const rand = m => {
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
const big = []
for (let k = 0; k < 25000; k++) big.push(5, 5, 10, 20)
if (lemonadeChange(big) && lemonadeChangeStates(big)) ok++
console.log(`${ok}/${cases.length + 2} ca đúng`)
