// LeetCode 918: Maximum Sum Circular Subarray. Chạy: node solution.js
// BEGIN SOLUTION
// Cách 1: vét cạn. Thử mọi điểm đầu, kéo dài tối đa n phần tử, đi vòng bằng % n.
function bruteForce(nums) {
    const n = nums.length
    let best = -Infinity
    for (let start = 0; start < n; start++) {
        let sum = 0
        for (let len = 1; len <= n; len++) {
            sum += nums[(start + len - 1) % n]
            best = Math.max(best, sum)
        }
    }
    return best
}

// Cách 2: tiền tố + hậu tố. Đoạn vòng = một hậu tố [j..n-1] nối với một tiền tố [0..i], i < j.
function prefixSuffix(nums) {
    const n = nums.length
    let run = nums[0], best = nums[0] // Kadane thường cho đoạn không vòng
    for (let i = 1; i < n; i++) {
        run = run < 0 ? nums[i] : run + nums[i]
        best = Math.max(best, run)
    }
    const leftMax = new Array(n) // leftMax[i] = tổng tiền tố lớn nhất trong nums[0..i]
    let prefix = nums[0]
    leftMax[0] = prefix
    for (let i = 1; i < n; i++) {
        prefix += nums[i]
        leftMax[i] = Math.max(leftMax[i - 1], prefix)
    }
    let suffix = 0
    for (let j = n - 1; j >= 1; j--) {
        suffix += nums[j] // tổng nums[j..n-1]
        best = Math.max(best, suffix + leftMax[j - 1])
    }
    return best
}

// Cách 3: Kadane hai chiều. Đoạn vòng tốt nhất = tổng cả mảng trừ đoạn liền tệ nhất.
function maxSubarraySumCircular(nums) {
    let total = 0
    let curMax = 0, bestMax = nums[0]
    let curMin = 0, bestMin = nums[0]
    for (const x of nums) {
        curMax = Math.max(curMax + x, x)
        bestMax = Math.max(bestMax, curMax)
        curMin = Math.min(curMin + x, x)
        bestMin = Math.min(bestMin, curMin)
        total += x
    }
    // Toàn số âm: bestMin là cả mảng, total - bestMin = 0 ứng với đoạn rỗng, không hợp lệ.
    if (bestMax < 0) return bestMax
    return Math.max(bestMax, total - bestMin)
}
// END SOLUTION

// ---- kiểm tra
const cases = [
    [[1, -2, 3, -2], 3],
    [[5, -3, 5], 10],
    [[-3, -2, -3], -2],
    [[3, -1, 2, -1], 4],
    [[3, -2, 2, -3], 3],
    [[-2], -2],
    [[8, -1, -9, 4, 5], 17],
]
let ok = 0
for (const [nums, expected] of cases) {
    const got = [bruteForce(nums), prefixSuffix(nums), maxSubarraySumCircular(nums)]
    if (got.every(v => v === expected)) ok++
    else console.log(`sai ở [${nums}]: ${got}`)
}
// Ca 8: ba cách khớp nhau trên 500 mảng ngẫu nhiên (sinh số giả ngẫu nhiên cố định).
let seed = 12345
const rand = () => (seed = (seed * 48271) % 2147483647) // Park-Miller, vừa số thực 53 bit
let agree = true
for (let t = 0; t < 500; t++) {
    const n = 1 + (rand() % 12)
    const nums = Array.from({ length: n }, () => (rand() % 21) - 10)
    const r = bruteForce(nums)
    if (prefixSuffix(nums) !== r || maxSubarraySumCircular(nums) !== r) agree = false
}
if (agree) ok++
console.log(`${ok}/${cases.length + 1} ca đúng`)
