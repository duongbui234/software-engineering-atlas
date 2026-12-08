// LeetCode 881: Boats to Save People. Chạy: node solution.ts
// BEGIN SOLUTION
// Cách 1: vét cạn. Người đầu danh sách đi một mình, hoặc đi chung với một người vừa tải.
function bruteForce(people: number[], limit: number): number {
    if (people.length === 0) return 0
    const [first, ...rest] = people
    let best = 1 + bruteForce(rest, limit) // đi một mình
    for (let j = 0; j < rest.length; j++) {
        if (first + rest[j] <= limit) {
            const others = rest.filter((_, k) => k !== j)
            best = Math.min(best, 1 + bruteForce(others, limit))
        }
    }
    return best
}

// Cách 2: sắp xếp rồi hai con trỏ. Người nặng nhất luôn xuống thuyền,
// và kéo theo người nhẹ nhất nếu vừa tải.
function numRescueBoats(people: number[], limit: number): number {
    const p = [...people].sort((a, b) => a - b) // so sánh số, không phải chuỗi
    let i = 0
    let j = p.length - 1
    let boats = 0
    while (i <= j) {
        if (p[i] + p[j] <= limit) i++ // người nhẹ nhất đi chung
        j-- // người nặng nhất luôn đi
        boats++
    }
    return boats
}

// Cách 3: đếm theo cân nặng (1 ≤ cân nặng ≤ limit), rồi hai con trỏ trên các cân nặng.
function numRescueBoatsCounting(people: number[], limit: number): number {
    const count = new Array<number>(limit + 1).fill(0)
    for (const w of people) count[w]++
    let lo = 1
    let hi = limit
    let left = people.length
    let boats = 0
    while (left > 0) {
        while (count[hi] === 0) hi--
        count[hi]-- // người nặng nhất còn lại
        left--
        boats++
        if (left === 0) break
        while (count[lo] === 0) lo++
        if (lo + hi <= limit) { // người nhẹ nhất còn lại đi chung
            count[lo]--
            left--
        }
    }
    return boats
}
// END SOLUTION

// ---- kiểm tra
const cases: [number[], number, number][] = [
    [[1, 2], 3, 1],
    [[3, 2, 2, 1], 3, 3],
    [[3, 5, 3, 4], 5, 4],
    [[5], 5, 1],
    [[1, 1, 2, 2], 3, 2], // ghép hai người nhẹ liền nhau thì ra 3
    [[2, 2, 2, 2], 4, 2],
    [[10, 9, 2, 1], 11, 2], // sort() mặc định so chuỗi sẽ ra 3
]
let ok = 0
for (const [people, limit, expected] of cases) {
    const got = [bruteForce(people, limit), numRescueBoats(people, limit), numRescueBoatsCounting(people, limit)]
    if (got.every(v => v === expected)) ok++
    else console.log(`sai ở ${JSON.stringify(people)}, limit=${limit}: ${got}`)
}
// Ca 8: 300 mảng ngẫu nhiên nhỏ, ba cách khớp nhau.
let seed = 7
const rand = (m: number) => {
    seed = (seed * 1103515245 + 12345) % 2147483648
    return seed % m
}
let agree = true
for (let t = 0; t < 300; t++) {
    const limit = 1 + rand(12)
    const people = Array.from({ length: 1 + rand(8) }, () => 1 + rand(limit))
    const r = bruteForce(people, limit)
    if (numRescueBoats(people, limit) !== r || numRescueBoatsCounting(people, limit) !== r) agree = false
}
if (agree) ok++
// Ca 9: 50.000 người, limit 30.000: cách 2 và cách 3 khớp nhau.
const big = Array.from({ length: 50000 }, () => 1 + rand(30000))
if (numRescueBoats(big, 30000) === numRescueBoatsCounting(big, 30000)) ok++
console.log(`${ok}/${cases.length + 2} ca đúng`)

// Đo: vét cạn khi ai cũng đi chung được với ai, so với hai con trỏ.
let calls = 0
function countedBrute(people: number[], limit: number): number {
    calls++
    if (people.length === 0) return 0
    const [first, ...rest] = people
    let best = 1 + countedBrute(rest, limit)
    for (let j = 0; j < rest.length; j++) {
        if (first + rest[j] <= limit) best = Math.min(best, 1 + countedBrute(rest.filter((_, k) => k !== j), limit))
    }
    return best
}
for (const n of [10, 12, 14]) {
    calls = 0
    const t0 = performance.now()
    countedBrute(new Array(n).fill(1), 2)
    const ms = performance.now() - t0
    console.log(`n=${n}: vét cạn ${calls} lời gọi, ${ms.toFixed(1)} ms; hai con trỏ ${Math.ceil(n / 2)} bước`)
}
