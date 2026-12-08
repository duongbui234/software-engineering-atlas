// LeetCode 135: Candy. Chạy: node solution.ts
// BEGIN SOLUTION
// Cách 1: vét cạn. Bắt đầu mỗi em 1 kẹo, quét trái sang phải và sửa mọi chỗ sai
// cho tới khi một lượt quét không đổi gì. Mỗi lượt chỉ nâng lên mức tối thiểu.
function candyBrute(ratings: number[]): number {
    const n = ratings.length
    const c = new Array<number>(n).fill(1)
    let changed = true
    while (changed) {
        changed = false
        for (let i = 0; i < n; i++) {
            if (i > 0 && ratings[i] > ratings[i - 1] && c[i] <= c[i - 1]) {
                c[i] = c[i - 1] + 1
                changed = true
            }
            if (i < n - 1 && ratings[i] > ratings[i + 1] && c[i] <= c[i + 1]) {
                c[i] = c[i + 1] + 1
                changed = true
            }
        }
    }
    return c.reduce((a, b) => a + b, 0)
}

// Cách 2: hai lượt. Lượt trái → phải lo luật với hàng xóm trái,
// lượt phải → trái lo luật với hàng xóm phải, giữ max của hai đòi hỏi.
function candy(ratings: number[]): number {
    const n = ratings.length
    const c = new Array<number>(n).fill(1)
    for (let i = 1; i < n; i++) {
        if (ratings[i] > ratings[i - 1]) c[i] = c[i - 1] + 1
    }
    for (let i = n - 2; i >= 0; i--) {
        if (ratings[i] > ratings[i + 1]) c[i] = Math.max(c[i], c[i + 1] + 1)
    }
    return c.reduce((a, b) => a + b, 0)
}

// Cách 3: một lượt, O(1) bộ nhớ. Đếm độ dài dốc lên (up) và dốc xuống (down);
// peak nhớ độ cao đỉnh, để biết khi nào dốc xuống dài tới mức phải nâng đỉnh.
function candyOnePass(ratings: number[]): number {
    const n = ratings.length
    if (n === 0) return 0
    let total = 1, up = 0, down = 0, peak = 0
    for (let i = 1; i < n; i++) {
        if (ratings[i] > ratings[i - 1]) {
            up++; peak = up; down = 0
            total += 1 + up
        } else if (ratings[i] === ratings[i - 1]) {
            up = 0; down = 0; peak = 0
            total += 1
        } else {
            up = 0; down++
            // cả dốc xuống được nâng thêm 1; đỉnh chỉ phải nâng khi down vượt peak
            total += 1 + down - (peak >= down ? 1 : 0)
        }
    }
    return total
}
// END SOLUTION

// ---- kiểm tra
const cases: [number[], number][] = [
    [[7], 1],
    [[2, 2], 2],
    [[1, 3, 2], 4],
    [[5, 4, 3, 2, 1], 15],
    [[1, 2, 3, 4, 5], 15],
    [[1, 3, 4, 5, 2], 11],
    [[4, 2, 6, 6, 1], 8],
    [[1, 6, 10, 8, 7, 3, 2], 18],
]
let ok = 0
for (const [r, expected] of cases) {
    const got = [candyBrute(r), candy(r), candyOnePass(r)]
    if (got.every(v => v === expected)) ok++
    else console.log(`sai ở [${r}]: ${got}`)
}
// Ca 9: 300 mảng ngẫu nhiên (bộ sinh Park-Miller cố định), ba cách khớp nhau.
let seed = 2024
const rand = (m: number) => { seed = (seed * 48271) % 2147483647; return seed % m }
let agree = true
for (let t = 0; t < 300; t++) {
    const r = Array.from({ length: 1 + rand(12) }, () => rand(5))
    const a = candyBrute(r)
    if (candy(r) !== a || candyOnePass(r) !== a) { agree = false; console.log(`lệch ở [${r}]`) }
}
if (agree) ok++
console.log(`${ok}/${cases.length + 1} ca đúng`)

// Đo: mảng giảm dần là ca xấu nhất của vét cạn, mỗi lượt chỉ đẩy được một bậc.
let passes = 0
function countedBrute(ratings: number[]): number {
    const n = ratings.length
    const c = new Array<number>(n).fill(1)
    let changed = true
    passes = 0
    while (changed) {
        changed = false
        passes++
        for (let i = 0; i < n; i++) {
            if (i > 0 && ratings[i] > ratings[i - 1] && c[i] <= c[i - 1]) { c[i] = c[i - 1] + 1; changed = true }
            if (i < n - 1 && ratings[i] > ratings[i + 1] && c[i] <= c[i + 1]) { c[i] = c[i + 1] + 1; changed = true }
        }
    }
    return c.reduce((a, b) => a + b, 0)
}
for (const n of [2000, 5000, 20000]) {
    const r = Array.from({ length: n }, (_, i) => n - i)
    let t0 = performance.now()
    countedBrute(r)
    const msBrute = performance.now() - t0
    t0 = performance.now()
    candy(r)
    const msTwo = performance.now() - t0
    console.log(`n=${n}: vét cạn ${passes} lượt, ${msBrute.toFixed(1)} ms; hai lượt ${msTwo.toFixed(2)} ms`)
}
