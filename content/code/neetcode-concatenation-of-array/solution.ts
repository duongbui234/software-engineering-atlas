// LeetCode 1929: Concatenation of Array. Chạy: node solution.ts
// BEGIN SOLUTION
// Đề: trả về mảng ans dài 2n, ans[i] = nums[i] và ans[i + n] = nums[i].

// Cách 1: hàm nối có sẵn. O(n) thời gian, chỉ cấp phát mảng kết quả.
function concatBuiltin(nums: number[]): number[] {
    return nums.concat(nums)
}

// Cách 2: đẩy từng phần tử vào mảng đang lớn dần, hai lượt.
// Mỗi push là O(1) khấu hao; mảng thỉnh thoảng phải cấp phát lại và chép.
function concatPush(nums: number[]): number[] {
    const ans: number[] = []
    for (let pass = 0; pass < 2; pass++) {
        for (const x of nums) ans.push(x)
    }
    return ans
}

// Cách 3: cấp phát trước 2n ô, một vòng lặp ghi hai ô cùng lúc.
function concatIndex(nums: number[]): number[] {
    const n = nums.length
    const ans = new Array<number>(2 * n).fill(0) // fill để không còn ô trống (hole)
    for (let i = 0; i < n; i++) {
        ans[i] = nums[i]
        ans[i + n] = nums[i]
    }
    return ans
}

// Tổng quát: k bản sao. Ô j của kết quả lấy từ nums[j % n].
function repeatK(nums: number[], k: number): number[] {
    const n = nums.length
    const ans = new Array<number>(k * n).fill(0)
    for (let j = 0; j < k * n; j++) ans[j] = nums[j % n]
    return ans
}
// END SOLUTION

// Kiểm tra theo đúng định nghĩa của đề, không dựa vào cách nào ở trên.
function isConcat(nums: number[], ans: number[], k: number): boolean {
    const n = nums.length
    if (ans.length !== k * n) return false
    for (let r = 0; r < k; r++) {
        for (let i = 0; i < n; i++) if (ans[r * n + i] !== nums[i]) return false
    }
    return true
}

let seed = 1929
function rand(lo: number, hi: number): number {
    seed = (seed * 1103515245 + 12345) % 2147483648
    return lo + (seed % (hi - lo + 1))
}

const cases: number[][] = [[1, 2, 1], [1, 3, 2, 1], [7], [1000, 1, 1000]]
for (let t = 0; t < 10; t++) {
    const n = rand(1, 1000)
    cases.push(Array.from({ length: n }, () => rand(1, 1000)))
}

let ok = 0
for (const nums of cases) {
    const before = nums.slice()
    const good =
        isConcat(nums, concatBuiltin(nums), 2) &&
        isConcat(nums, concatPush(nums), 2) &&
        isConcat(nums, concatIndex(nums), 2) &&
        isConcat(nums, repeatK(nums, 2), 2) &&
        isConcat(nums, repeatK(nums, 3), 3) &&
        isConcat(before, nums, 1) // không cách nào được sửa nums
    if (good) ok++
}

// Bẫy: new Array(n) tạo mảng toàn ô trống, và map bỏ qua ô trống.
const holes = new Array(3).map((_, i) => i)
console.log(`new Array(3).map(...): length ${holes.length}, ô 0 có mặt? ${0 in holes}`)

// Đo với n lớn hơn giới hạn của đề (đề chỉ tới 1000) để thấy khác biệt.
function bench(name: string, f: (a: number[]) => number[], nums: number[]): string {
    for (let w = 0; w < 3; w++) f(nums) // làm nóng
    const t0 = performance.now()
    for (let r = 0; r < 10; r++) f(nums)
    return `${name} ${((performance.now() - t0) / 10).toFixed(1)} ms`
}
const big = Array.from({ length: 2_000_000 }, (_, i) => i % 1000)
console.log(`n=2000000, trung bình 10 lần: ` + [
    bench("concat", concatBuiltin, big),
    bench("push", concatPush, big),
    bench("cấp phát trước", concatIndex, big),
].join("; "))

console.log(`${ok}/${cases.length} ca đúng`)
