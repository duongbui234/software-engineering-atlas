// LeetCode 912: Sort an Array. Chạy: node solution.ts
// BEGIN SOLUTION
// Cách 1: merge sort. Chia đôi tới đoạn 1 phần tử, rồi trộn hai nửa đã sắp.
// Dùng chung một mảng phụ `buf` cho mọi lần trộn: O(n) bộ nhớ phụ, ổn định.
function mergeSort(nums: number[]): number[] {
    const buf = new Array<number>(nums.length)
    const sort = (lo: number, hi: number): void => { // sắp nums[lo..hi)
        if (hi - lo < 2) return
        const mid = (lo + hi) >> 1
        sort(lo, mid)
        sort(mid, hi)
        let i = lo, j = mid, k = lo
        while (i < mid && j < hi) buf[k++] = nums[i] <= nums[j] ? nums[i++] : nums[j++] // <= giữ ổn định
        while (i < mid) buf[k++] = nums[i++]
        while (j < hi) buf[k++] = nums[j++]
        for (k = lo; k < hi; k++) nums[k] = buf[k]
    }
    sort(0, nums.length)
    return nums
}

// Cách 2: heap sort. Dựng max-heap ngay trên mảng, rồi lần lượt đổi đỉnh (lớn nhất)
// về cuối và vun lại phần còn lại. O(n log n) trong mọi trường hợp, O(1) bộ nhớ phụ.
function heapSort(nums: number[]): number[] {
    const n = nums.length
    const siftDown = (i: number, size: number): void => {
        while (true) {
            const l = 2 * i + 1, r = l + 1
            let big = i
            if (l < size && nums[l] > nums[big]) big = l
            if (r < size && nums[r] > nums[big]) big = r
            if (big === i) return
            ;[nums[i], nums[big]] = [nums[big], nums[i]]
            i = big
        }
    }
    for (let i = (n >> 1) - 1; i >= 0; i--) siftDown(i, n) // heapify O(n)
    for (let end = n - 1; end > 0; end--) {
        ;[nums[0], nums[end]] = [nums[end], nums[0]]
        siftDown(0, end)
    }
    return nums
}

// Cách 3: quicksort chốt ngẫu nhiên, phân hoạch ba phần (< chốt | = chốt | > chốt).
// Chốt ngẫu nhiên chặn input đã sắp; khúc "= chốt" chặn input toàn số trùng.
// Đệ quy vào khúc nhỏ, vòng lặp cho khúc lớn: ngăn xếp gọi sâu tối đa O(log n).
function quickSort(nums: number[]): number[] {
    const sort = (lo: number, hi: number): void => { // sắp nums[lo..hi]
        while (lo < hi) {
            const pivot = nums[lo + Math.floor(Math.random() * (hi - lo + 1))]
            let lt = lo, i = lo, gt = hi
            while (i <= gt) {
                const x = nums[i]
                if (x < pivot) { nums[i] = nums[lt]; nums[lt] = x; lt++; i++ }
                else if (x > pivot) { nums[i] = nums[gt]; nums[gt] = x; gt-- } // i đứng yên: ô vừa đổi về chưa xét
                else i++
            }
            // [lo, lt) < chốt, [lt, gt] = chốt, (gt, hi] > chốt
            if (lt - lo < hi - gt) { sort(lo, lt - 1); lo = gt + 1 }
            else { sort(gt + 1, hi); hi = lt - 1 }
        }
    }
    sort(0, nums.length - 1)
    return nums
}

// Cách 4: counting sort. Giá trị chỉ từ -50000 tới 50000, nên đếm số lần mỗi giá trị
// xuất hiện rồi ghi lại theo thứ tự. O(n + K) với K = 100001, không so sánh nào.
function countingSort(nums: number[]): number[] {
    const OFFSET = 50000
    const count = new Int32Array(2 * OFFSET + 1)
    for (const x of nums) count[x + OFFSET]++
    let k = 0
    for (let v = 0; v < count.length; v++) {
        for (let c = count[v]; c > 0; c--) nums[k++] = v - OFFSET
    }
    return nums
}
// END SOLUTION

// ---- phiên bản chỉ để đo: quicksort chốt cố định (phần tử cuối), phân hoạch Lomuto
let comparisons = 0
function quickSortFixed(nums: number[], lo = 0, hi = nums.length - 1): void {
    if (lo >= hi) return
    const pivot = nums[hi]
    let store = lo
    for (let i = lo; i < hi; i++) {
        comparisons++
        if (nums[i] < pivot) { [nums[i], nums[store]] = [nums[store], nums[i]]; store++ }
    }
    ;[nums[store], nums[hi]] = [nums[hi], nums[store]]
    quickSortFixed(nums, lo, store - 1)
    quickSortFixed(nums, store + 1, hi)
}
// Quicksort chốt ngẫu nhiên nhưng vẫn Lomuto hai phần: trùng giá trị dồn hết về một phía.
function quickSortRandomLomuto(nums: number[], lo = 0, hi = nums.length - 1): void {
    if (lo >= hi) return
    const p = lo + Math.floor(Math.random() * (hi - lo + 1))
    ;[nums[p], nums[hi]] = [nums[hi], nums[p]]
    const pivot = nums[hi]
    let store = lo
    for (let i = lo; i < hi; i++) {
        comparisons++
        if (nums[i] < pivot) { [nums[i], nums[store]] = [nums[store], nums[i]]; store++ }
    }
    ;[nums[store], nums[hi]] = [nums[hi], nums[store]]
    quickSortRandomLomuto(nums, lo, store - 1)
    quickSortRandomLomuto(nums, store + 1, hi)
}

// ---- kiểm tra
let seed = 2024
const rand = (m: number) => { seed = (seed * 48271) % 2147483647; return seed % m }
const cases: number[][] = [
    [5, 2, 3, 1],
    [5, 1, 1, 2, 0, 0],
    [7],
    [3, 3, 3, 3, 3],
    [1, 2, 3, 4, 5, 6],
    [6, 5, 4, 3, 2, 1],
    [50000, -50000, 0, -1, 1, 50000, -50000],
    [2, 1],
]
const methods = [mergeSort, heapSort, quickSort, countingSort]
const ref = (a: number[]) => [...a].sort((x, y) => x - y)
const same = (a: number[], b: number[]) => a.length === b.length && a.every((v, i) => v === b[i])
let ok = 0
for (const c of cases) {
    const want = ref(c)
    if (methods.every(f => same(f([...c]), want))) ok++
    else console.log(`sai ở ${JSON.stringify(c)}`)
}
// Ca 9: 300 mảng ngẫu nhiên (bộ sinh Park-Miller cố định), cả bốn cách khớp với mảng sắp sẵn.
let agree = true
for (let t = 0; t < 300; t++) {
    const n = 1 + rand(60)
    const range = 1 + rand(100001)
    const a = Array.from({ length: n }, () => rand(range) - Math.floor(range / 2))
    const want = ref(a)
    if (!methods.every(f => same(f([...a]), want))) { agree = false; console.log(`lệch ở ${JSON.stringify(a)}`) }
}
if (agree) ok++

// Đo: n = 5000, ba kiểu input, đếm số phép so sánh của bước phân hoạch.
const n = 5000
const inputs: [string, () => number[]][] = [
    ["ngẫu nhiên", () => Array.from({ length: n }, () => rand(100001) - 50000)],
    ["đã sắp", () => Array.from({ length: n }, (_, i) => i)],
    ["toàn số 7", () => new Array(n).fill(7)],
]
for (const [label, make] of inputs) {
    const parts: string[] = []
    for (const [name, f] of [["chốt cố định", quickSortFixed], ["chốt ngẫu nhiên, 2 phần", quickSortRandomLomuto]] as const) {
        const a = make()
        comparisons = 0
        const t0 = performance.now()
        f(a)
        parts.push(`${name} ${comparisons} phép so, ${(performance.now() - t0).toFixed(1)} ms`)
    }
    const a = make()
    const t0 = performance.now()
    quickSort(a)
    parts.push(`ba phần ${(performance.now() - t0).toFixed(1)} ms`)
    console.log(`n=${n}, ${label}: ${parts.join("; ")}`)
}
// Đo bốn cách ở giới hạn của đề: n = 50000 số ngẫu nhiên, trung bình 20 lần.
const big = Array.from({ length: 50000 }, () => rand(100001) - 50000)
for (const [name, f] of [["merge sort", mergeSort], ["heap sort", heapSort], ["quicksort ba phần", quickSort], ["counting sort", countingSort], ["Array.sort", (a: number[]) => a.sort((x, y) => x - y)]] as const) {
    const t0 = performance.now()
    for (let r = 0; r < 20; r++) f([...big])
    console.log(`n=50000, ${name}: ${((performance.now() - t0) / 20).toFixed(2)} ms mỗi lần`)
}
console.log(`${ok}/${cases.length + 1} ca đúng`)
