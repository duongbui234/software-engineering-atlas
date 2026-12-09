// LeetCode 75: Sort Colors. Chạy: node solution.ts
// BEGIN SOLUTION
// Cách 1: đếm rồi ghi lại (hai lượt). Lượt một đếm số 0, 1, 2; lượt hai ghi đè mảng
// theo thứ tự đó. O(n) thời gian, O(1) bộ nhớ phụ.
function sortColorsCounting(nums: number[]): void {
    const count = [0, 0, 0]
    for (const x of nums) count[x]++
    let k = 0
    for (let color = 0; color < 3; color++) {
        for (let c = 0; c < count[color]; c++) nums[k++] = color
    }
}

// Cách 2: cờ Hà Lan (một lượt). Bất biến của ba con trỏ:
//   nums[0..lo) toàn 0, nums[lo..i) toàn 1, nums[i..hi] chưa xét, nums(hi..n) toàn 2.
// Gặp 0: đổi về đầu khúc 1 rồi tiến cả lo và i. Gặp 2: đổi ra cuối, lùi hi,
// KHÔNG tiến i vì ô vừa đổi về chưa xét. Gặp 1: chỉ tiến i.
function sortColors(nums: number[]): void {
    let lo = 0, i = 0, hi = nums.length - 1
    while (i <= hi) {
        if (nums[i] === 0) {
            ;[nums[lo], nums[i]] = [nums[i], nums[lo]]
            lo++
            i++
        } else if (nums[i] === 2) {
            ;[nums[i], nums[hi]] = [nums[hi], nums[i]]
            hi--
        } else {
            i++
        }
    }
}
// END SOLUTION

// ---- bản sai để minh họa bẫy: tiến i cả sau khi đổi với hi
function sortColorsBuggy(nums: number[]): void {
    let lo = 0, i = 0, hi = nums.length - 1
    while (i <= hi) {
        if (nums[i] === 0) { [nums[lo], nums[i]] = [nums[i], nums[lo]]; lo++ }
        else if (nums[i] === 2) { [nums[i], nums[hi]] = [nums[hi], nums[i]]; hi-- }
        i++
    }
}

// ---- kiểm tra
const cases: number[][] = [
    [2, 0, 2, 1, 1, 0],
    [2, 0, 1],
    [0],
    [1],
    [2, 2, 2],
    [0, 0, 1, 1, 2, 2],
    [2, 1, 0],
    [1, 2, 0],
]
const same = (a: number[], b: number[]) => a.length === b.length && a.every((v, i) => v === b[i])
const check = (c: number[]) => {
    const want = [...c].sort((x, y) => x - y)
    return [sortColorsCounting, sortColors].every(f => { const a = [...c]; f(a); return same(a, want) })
}
let ok = 0
for (const c of cases) {
    if (check(c)) ok++
    else console.log(`sai ở ${JSON.stringify(c)}`)
}
// Ca 9: 300 mảng ngẫu nhiên dài 1..300 (bộ sinh Park-Miller cố định).
let seed = 2024
const rand = (m: number) => { seed = (seed * 48271) % 2147483647; return seed % m }
let agree = true
for (let t = 0; t < 300; t++) {
    const a = Array.from({ length: 1 + rand(300) }, () => rand(3))
    if (!check(a)) { agree = false; console.log(`lệch ở ${JSON.stringify(a)}`) }
}
if (agree) ok++
// Ca 10: bản sai cho [1, 0, 2] với [1, 2, 0], đúng như phân tích ở trang bài.
const trap = [1, 2, 0]
sortColorsBuggy(trap)
console.log(`bản tiến i sau khi đổi với hi: [1, 2, 0] thành ${JSON.stringify(trap)}`)
if (same(trap, [1, 0, 2])) ok++
console.log(`${ok}/${cases.length + 2} ca đúng`)
