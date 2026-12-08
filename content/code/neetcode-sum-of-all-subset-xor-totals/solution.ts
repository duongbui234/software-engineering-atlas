// LeetCode 1863: Sum of All Subset XOR Totals. Chạy: node solution.ts
// BEGIN SOLUTION
// Cách 1: quay lui theo khuôn tập con. Mỗi nút của cây lựa chọn là một tập con,
// cur là XOR của tập đó, nên cộng cur ở mọi nút.
function xorSumBacktrack(nums: number[]): number {
    let total = 0
    function walk(start: number, cur: number): void {
        total += cur // ghi ở mọi nút, kể cả gốc (tập rỗng, XOR = 0)
        for (let i = start; i < nums.length; i++) {
            walk(i + 1, cur ^ nums[i]) // cur là số, truyền giá trị nên không cần gỡ
        }
    }
    walk(0, 0)
    return total
}

// Cách 2: mặt nạ bit. Bit j của mask bật nghĩa là lấy nums[j].
function xorSumBitmask(nums: number[]): number {
    const n = nums.length
    let total = 0
    for (let mask = 0; mask < 1 << n; mask++) {
        let x = 0
        for (let j = 0; j < n; j++) {
            if (mask & (1 << j)) x ^= nums[j]
        }
        total += x
    }
    return total
}

// Cách 3: đếm theo bit. Bit b xuất hiện trong OR của mảng thì nó bật
// ở đúng một nửa số tập con, tức 2^(n-1) tập. Đáp án = OR · 2^(n-1).
function subsetXORSum(nums: number[]): number {
    let or = 0
    for (const x of nums) or |= x
    return or << (nums.length - 1)
}
// END SOLUTION

// ---- kiểm tra
const cases: [number[], number][] = [
    [[1, 3], 6],
    [[5, 1, 6], 28],
    [[3, 4, 5, 6, 7, 8], 480],
    [[7], 7],
    [[0, 0, 0], 0],
    [[20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20], 20 * 2048],
]
let ok = 0
for (const [nums, expected] of cases) {
    const got = [xorSumBacktrack(nums), xorSumBitmask(nums), subsetXORSum(nums)]
    if (got.every(v => v === expected)) ok++
    else console.log(`sai ở [${nums}]: ${got}`)
}
// Ca 7: ba cách khớp nhau trên 12 mảng dựng sẵn, dài 1..12, giá trị 0..20.
let agree = true
for (let n = 1; n <= 12; n++) {
    const nums = Array.from({ length: n }, (_, i) => (i * 7 + n * 3) % 21)
    const a = xorSumBacktrack(nums)
    if (xorSumBitmask(nums) !== a || subsetXORSum(nums) !== a) agree = false
}
if (agree) ok++
console.log(`${ok}/${cases.length + 1} ca đúng`)
