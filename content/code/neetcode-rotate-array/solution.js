// LeetCode 189: Rotate Array. Chạy: node solution.js
// BEGIN SOLUTION
// Cách 1: xoay từng bước, k lần. Mỗi bước nhấc số cuối, dời cả mảng sang phải một ô
// rồi đặt số đó vào đầu. O(n · k) thời gian, O(1) bộ nhớ phụ.
function rotateStep(nums, k) {
    const n = nums.length
    k %= n
    for (let s = 0; s < k; s++) {
        const last = nums[n - 1]
        for (let i = n - 1; i > 0; i--) nums[i] = nums[i - 1]
        nums[0] = last
    }
}

// Cách 2: mảng phụ. Số ở ô i đi tới ô (i + k) % n, rồi chép ngược vào nums.
// O(n) thời gian, O(n) bộ nhớ phụ.
function rotateCopy(nums, k) {
    const n = nums.length
    const out = new Array(n)
    for (let i = 0; i < n; i++) out[(i + k) % n] = nums[i]
    for (let i = 0; i < n; i++) nums[i] = out[i] // gán `nums = out` chỉ đổi biến cục bộ
}

// Cách 3: ba lần đảo. Đảo cả mảng, rồi đảo k số đầu, rồi đảo n − k số còn lại.
// O(n) thời gian, O(1) bộ nhớ phụ.
function reverse(nums, lo, hi) {
    while (lo < hi) {
        ;[nums[lo], nums[hi]] = [nums[hi], nums[lo]]
        lo++
        hi--
    }
}

function rotate(nums, k) {
    const n = nums.length
    k %= n // k có thể lớn hơn n; xoay n bước là về chỗ cũ
    reverse(nums, 0, n - 1)
    reverse(nums, 0, k - 1)
    reverse(nums, k, n - 1)
}

// Cách 4: đi theo vòng. Cầm số ở ô start, đặt nó vào ô (start + k) % n, cầm số bị đẩy ra,
// cứ thế tới khi về lại start. Có gcd(n, k) vòng như vậy; đếm đủ n lần đặt là xong.
function rotateCycles(nums, k) {
    const n = nums.length
    k %= n
    let moved = 0
    for (let start = 0; moved < n; start++) {
        let cur = start
        let carry = nums[start]
        do {
            const next = (cur + k) % n
            const tmp = nums[next]
            nums[next] = carry
            carry = tmp
            cur = next
            moved++
        } while (cur !== start)
    }
}
// END SOLUTION

// ---- kiểm tra
const cases = [
    [[1, 2, 3, 4, 5, 6, 7], 3, [5, 6, 7, 1, 2, 3, 4]],
    [[-1, -100, 3, 99], 2, [3, 99, -1, -100]],
    [[1], 0, [1]],
    [[1], 5, [1]],
    [[1, 2], 3, [2, 1]],
    [[1, 2, 3, 4, 5, 6], 6, [1, 2, 3, 4, 5, 6]],
    [[1, 2, 3, 4, 5, 6], 2, [5, 6, 1, 2, 3, 4]],
    [[1, 2, 3, 4, 5, 6], 4, [3, 4, 5, 6, 1, 2]],
    [[1, 2, 3, 4, 5, 6, 7, 8, 9], 100000, [9, 1, 2, 3, 4, 5, 6, 7, 8]],
]
const all = [rotateStep, rotateCopy, rotate, rotateCycles]
let ok = 0
for (const [nums, k, expected] of cases) {
    const got = all.map(f => { const a = [...nums]; f(a, k); return a })
    if (got.every(a => a.join() === expected.join())) ok++
    else console.log(`sai ở ${JSON.stringify(nums)}, k=${k}: ${JSON.stringify(got)}`)
}
// Ca 10: 500 mảng ngẫu nhiên (bộ sinh Park-Miller cố định), bốn cách khớp nhau.
let seed = 2024
const rand = m => { seed = (seed * 48271) % 2147483647; return seed % m }
let agree = true
for (let t = 0; t < 500; t++) {
    const n = 1 + rand(15)
    const nums = Array.from({ length: n }, () => rand(100))
    const k = rand(40)
    const got = all.map(f => { const a = [...nums]; f(a, k); return a.join() })
    if (!got.every(s => s === got[0])) {
        agree = false
        console.log(`lệch ở ${JSON.stringify(nums)}, k=${k}`)
    }
}
if (agree) ok++
console.log(`${ok}/${cases.length + 1} ca đúng`)
