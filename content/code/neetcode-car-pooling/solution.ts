// LeetCode 1094: Car Pooling. Chạy: node solution.ts
// BEGIN SOLUTION
// Cách 1: vét cạn. Ở mỗi cây số từ 0 tới điểm xa nhất, cộng số khách của mọi chuyến
// đang ngồi trên xe (from ≤ km < to). Khách xuống ở `to` nên không tính ở cây số đó.
function carPoolingBrute(trips: number[][], capacity: number): boolean {
    let far = 0
    for (const [, , to] of trips) far = Math.max(far, to)
    for (let km = 0; km < far; km++) {
        let load = 0
        for (const [p, from, to] of trips) {
            if (from <= km && km < to) load += p
        }
        if (load > capacity) return false
    }
    return true
}

// Cách 2: đường quét. Mỗi chuyến thành hai sự kiện (from, +p) và (to, −p),
// sắp theo (vị trí, thay đổi) để ở cùng vị trí khách xuống trước, khách lên sau.
function carPoolingSweep(trips: number[][], capacity: number): boolean {
    const events: [number, number][] = []
    for (const [p, from, to] of trips) {
        events.push([from, p])
        events.push([to, -p])
    }
    events.sort((a, b) => a[0] - b[0] || a[1] - b[1])
    let load = 0
    for (const [, delta] of events) {
        load += delta
        if (load > capacity) return false
    }
    return true
}

// Cách 3: mảng hiệu. Vị trí chỉ từ 0 tới 1000, nên ghi +p ở from, −p ở to,
// rồi cộng dồn từ trái sang: tổng dồn ở km chính là số khách đang ngồi.
function carPooling(trips: number[][], capacity: number): boolean {
    const diff = new Array<number>(1001).fill(0)
    for (const [p, from, to] of trips) {
        diff[from] += p
        diff[to] -= p
    }
    let load = 0
    for (const d of diff) {
        load += d
        if (load > capacity) return false
    }
    return true
}
// END SOLUTION

// ---- kiểm tra
const cases: [number[][], number, boolean][] = [
    [[[2, 1, 5], [3, 5, 7]], 3, true],
    [[[2, 1, 5], [3, 4, 7]], 4, false],
    [[[2, 1, 5], [3, 4, 7]], 5, true],
    [[[5, 0, 1000]], 5, true],
    [[[5, 0, 1000]], 4, false],
    [[[3, 2, 7], [3, 7, 9], [8, 3, 9]], 11, true],
    [[[9, 0, 1], [3, 3, 7]], 4, false],
    [[[1, 1, 2], [1, 1, 2], [1, 1, 2]], 3, true],
    [[[1, 1, 2], [1, 1, 2], [1, 1, 2]], 2, false],
]
let ok = 0
for (const [trips, cap, expected] of cases) {
    const got = [carPoolingBrute(trips, cap), carPoolingSweep(trips, cap), carPooling(trips, cap)]
    if (got.every(v => v === expected)) ok++
    else console.log(`sai ở ${JSON.stringify(trips)}, cap=${cap}: ${got}`)
}
// Ca 10: 300 bộ chuyến ngẫu nhiên (bộ sinh Park-Miller cố định), ba cách khớp nhau.
let seed = 2024
const rand = (m: number) => { seed = (seed * 48271) % 2147483647; return seed % m }
let agree = true
for (let t = 0; t < 300; t++) {
    const trips: number[][] = []
    const k = 1 + rand(6)
    for (let i = 0; i < k; i++) {
        const from = rand(20)
        trips.push([1 + rand(5), from, from + 1 + rand(10)])
    }
    const cap = 1 + rand(12)
    const a = carPoolingBrute(trips, cap)
    if (carPoolingSweep(trips, cap) !== a || carPooling(trips, cap) !== a) {
        agree = false
        console.log(`lệch ở ${JSON.stringify(trips)}, cap=${cap}`)
    }
}
if (agree) ok++

// Đo ở giới hạn của đề: 1000 chuyến, mỗi chuyến đi gần hết quãng 0..1000.
const big: number[][] = []
for (let i = 0; i < 1000; i++) big.push([1, rand(10), 990 + rand(10)])
for (const [name, f] of [["vét cạn", carPoolingBrute], ["đường quét", carPoolingSweep], ["mảng hiệu", carPooling]] as const) {
    const t0 = performance.now()
    for (let r = 0; r < 20; r++) f(big, 100000)
    console.log(`n=1000, ${name}: ${((performance.now() - t0) / 20).toFixed(3)} ms mỗi lần`)
}
console.log(`${ok}/${cases.length + 1} ca đúng`)
