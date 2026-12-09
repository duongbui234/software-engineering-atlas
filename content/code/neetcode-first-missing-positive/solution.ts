// LeetCode 41: First Missing Positive. Chạy: node solution.ts
// BEGIN SOLUTION
// Cách 1: sắp xếp rồi đếm lên. `want` là số dương nhỏ nhất chưa gặp;
// gặp đúng `want` thì tăng, số trùng hoặc số khác thì bỏ qua.
function firstMissingSort(nums: number[]): number {
    const a = [...nums].sort((x, y) => x - y)
    let want = 1
    for (const v of a) {
        if (v === want) want++
    }
    return want
}

// Cách 2: tập băm. Bỏ hết số vào Set rồi hỏi 1, 2, 3… tới n + 1.
function firstMissingSet(nums: number[]): number {
    const seen = new Set(nums)
    let want = 1
    while (seen.has(want)) want++
    return want
}

// Cách 3: đặt mỗi số v vào ô v − 1 (cyclic sort), O(n) thời gian, O(1) bộ nhớ phụ.
// Điều kiện dừng phải so với ô đích, không so với chỉ số i: nếu ô đích đã giữ đúng v
// (số trùng) mà vẫn đổi chỗ thì vòng while quay mãi.
function firstMissingPositive(nums: number[]): number {
    const n = nums.length
    for (let i = 0; i < n; i++) {
        while (nums[i] >= 1 && nums[i] <= n && nums[nums[i] - 1] !== nums[i]) {
            const j = nums[i] - 1
            ;[nums[i], nums[j]] = [nums[j], nums[i]]
        }
    }
    for (let i = 0; i < n; i++) {
        if (nums[i] !== i + 1) return i + 1
    }
    return n + 1
}

// Cách 4: đánh dấu bằng dấu âm. Đổi mọi số ngoài [1, n] thành n + 1,
// rồi với mỗi v trong [1, n], làm âm ô v − 1. Ô dương đầu tiên là số thiếu.
function firstMissingSign(nums: number[]): number {
    const n = nums.length
    for (let i = 0; i < n; i++) {
        if (nums[i] <= 0 || nums[i] > n) nums[i] = n + 1
    }
    for (let i = 0; i < n; i++) {
        const v = Math.abs(nums[i])
        if (v <= n) nums[v - 1] = -Math.abs(nums[v - 1])
    }
    for (let i = 0; i < n; i++) {
        if (nums[i] > 0) return i + 1
    }
    return n + 1
}
// END SOLUTION

// ---- kiểm tra
const cases: [number[], number][] = [
    [[1, 2, 0], 3],
    [[3, 4, -1, 1], 2],
    [[7, 8, 9, 11, 12], 1],
    [[1], 2],
    [[2], 1],
    [[1, 1], 2],
    [[2, 2, 2, 1], 3],
    [[-5, -3, 0], 1],
    [[5, 4, 3, 2, 1], 6],
    [[2147483647, -2147483648, 1], 2],
]
const all = [firstMissingSort, firstMissingSet, firstMissingPositive, firstMissingSign]
let ok = 0
for (const [nums, expected] of cases) {
    const got = all.map(f => f([...nums]))
    if (got.every(v => v === expected)) ok++
    else console.log(`sai ở ${JSON.stringify(nums)}: ${got}`)
}
// Ca 11: 500 mảng ngẫu nhiên (bộ sinh Park-Miller cố định), bốn cách khớp nhau.
let seed = 2024
const rand = (m: number) => { seed = (seed * 48271) % 2147483647; return seed % m }
let agree = true
for (let t = 0; t < 500; t++) {
    const n = 1 + rand(12)
    const nums = Array.from({ length: n }, () => rand(16) - 3)
    const got = all.map(f => f([...nums]))
    if (!got.every(v => v === got[0])) {
        agree = false
        console.log(`lệch ở ${JSON.stringify(nums)}: ${got}`)
    }
}
if (agree) ok++

// Đo: n = 10⁵, một hoán vị của 1..n bỏ đi một số.
const N = 100000
const perm = Array.from({ length: N }, (_, i) => i + 1)
for (let i = N - 1; i > 0; i--) { const j = rand(i + 1); [perm[i], perm[j]] = [perm[j], perm[i]] }
perm[rand(N)] = -1
for (const [name, f] of [["sắp xếp", firstMissingSort], ["tập băm", firstMissingSet], ["đặt vào ô", firstMissingPositive], ["dấu âm", firstMissingSign]] as const) {
    let r = 0
    const t0 = performance.now()
    for (let k = 0; k < 20; k++) r = f([...perm])
    console.log(`n=${N}, ${name}: ${((performance.now() - t0) / 20).toFixed(2)} ms mỗi lần, đáp án ${r}`)
}
console.log(`${ok}/${cases.length + 1} ca đúng`)
