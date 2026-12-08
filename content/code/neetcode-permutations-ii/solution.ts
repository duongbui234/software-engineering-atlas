// LeetCode 47: Permutations II. Chạy: node solution.ts
// BEGIN SOLUTION
// Cách 1: vét cạn. Sinh mọi hoán vị như bài Permutations, rồi bỏ trùng bằng một tập khóa.
function permuteUniqueBrute(nums: number[]): number[][] {
    const seen = new Set<string>()
    const result: number[][] = []
    const path: number[] = []
    const used = new Array<boolean>(nums.length).fill(false)
    function walk(): void {
        if (path.length === nums.length) {
            const key = path.join(',')
            if (!seen.has(key)) {
                seen.add(key)
                result.push([...path])
            }
            return
        }
        for (let i = 0; i < nums.length; i++) {
            if (used[i]) continue
            used[i] = true
            path.push(nums[i])
            walk()
            path.pop()
            used[i] = false
        }
    }
    walk()
    return result
}

// Cách 2: sắp xếp, rồi trong một nhóm số bằng nhau chỉ dùng theo thứ tự trái sang phải.
function permuteUnique(nums: number[]): number[][] {
    const a = [...nums].sort((x, y) => x - y) // so số, không so chuỗi
    const result: number[][] = []
    const path: number[] = []
    const used = new Array<boolean>(a.length).fill(false)
    function walk(): void {
        if (path.length === a.length) {
            result.push([...path])
            return
        }
        for (let i = 0; i < a.length; i++) {
            if (used[i]) continue
            // Bản sao bên trái chưa dùng: đặt a[i] ở đây sẽ lặp lại nhánh của nó.
            if (i > 0 && a[i] === a[i - 1] && !used[i - 1]) continue
            used[i] = true
            path.push(a[i])
            walk()
            path.pop()
            used[i] = false
        }
    }
    walk()
    return result
}

// Cách 3: đếm số lần xuất hiện. Mỗi tầng thử mỗi giá trị khác nhau đúng một lần.
function permuteUniqueCount(nums: number[]): number[][] {
    const count = new Map<number, number>()
    for (const x of nums) count.set(x, (count.get(x) ?? 0) + 1)
    const values = [...count.keys()]
    const result: number[][] = []
    const path: number[] = []
    function walk(): void {
        if (path.length === nums.length) {
            result.push([...path])
            return
        }
        for (const v of values) {
            const c = count.get(v)!
            if (c === 0) continue
            count.set(v, c - 1)
            path.push(v)
            walk()
            path.pop()
            count.set(v, c) // trả lại một bản
        }
    }
    walk()
    return result
}
// END SOLUTION

// Đưa kết quả về dạng chuẩn để so: chuỗi của từng hoán vị, sắp xếp.
function canon(perms: number[][]): string {
    return perms.map(p => p.join(',')).sort().join(' | ')
}

const cases: [number[], string[]][] = [
    [[1, 1, 2], ['1,1,2', '1,2,1', '2,1,1']],
    [[1, 2, 3], ['1,2,3', '1,3,2', '2,1,3', '2,3,1', '3,1,2', '3,2,1']],
    [[1], ['1']],
    [[2, 2, 2], ['2,2,2']],
    [[1, 1, 2, 2], ['1,1,2,2', '1,2,1,2', '1,2,2,1', '2,1,1,2', '2,1,2,1', '2,2,1,1']],
    [[3, 3, 0, 3], ['0,3,3,3', '3,0,3,3', '3,3,0,3', '3,3,3,0']],
    [[10, -10, 2], ['-10,10,2', '-10,2,10', '10,-10,2', '10,2,-10', '2,-10,10', '2,10,-10']],
]
let ok = 0
for (const [nums, expected] of cases) {
    const want = [...expected].sort().join(' | ')
    const got = [permuteUnique(nums), permuteUniqueCount(nums), permuteUniqueBrute(nums)].map(canon)
    if (got.every(g => g === want)) ok++
    else console.log(`sai ở [${nums}]: ${got}`)
}
// Ca 8: mảng 8 số có lặp: 8!/(3!·3!·2!) = 560 hoán vị, ba cách khớp nhau và không có hoán vị nào lặp.
const big = [-1, 2, -1, 2, 1, -1, 2, 1]
const r2 = permuteUnique(big)
const distinct = new Set(r2.map(p => p.join(','))).size
if (r2.length === 560 && distinct === 560 && canon(r2) === canon(permuteUniqueCount(big)) && canon(r2) === canon(permuteUniqueBrute(big))) ok++
else console.log(`sai ở ca 8: ${r2.length} hoán vị, ${distinct} khác nhau`)
console.log(`${ok}/${cases.length + 1} ca đúng`)

// Đo: số lần gọi walk với [1,1,2,2,3,3,4,4] (2520 hoán vị khác nhau).
function measure(name: string, skip: 'none' | 'left-unused' | 'left-used'): void {
    const a = [1, 1, 2, 2, 3, 3, 4, 4]
    const used = new Array<boolean>(a.length).fill(false)
    const seen = new Set<string>()
    const path: number[] = []
    let calls = 0
    let leaves = 0
    function walk(): void {
        calls++
        if (path.length === a.length) {
            leaves++
            seen.add(path.join(','))
            return
        }
        for (let i = 0; i < a.length; i++) {
            if (used[i]) continue
            if (i > 0 && a[i] === a[i - 1]) {
                if (skip === 'left-unused' && !used[i - 1]) continue
                if (skip === 'left-used' && used[i - 1]) continue
            }
            used[i] = true
            path.push(a[i])
            walk()
            path.pop()
            used[i] = false
        }
    }
    const t0 = performance.now()
    walk()
    const ms = performance.now() - t0
    console.log(`${name}: ${calls} lần gọi, ${leaves} lá, ${seen.size} khác nhau, ${ms.toFixed(1)} ms`)
}
measure('vét cạn + tập khóa', 'none')
measure('bỏ khi bản trái chưa dùng', 'left-unused')
measure('bỏ khi bản trái đang dùng', 'left-used')
let countCalls = 0
{
    const count = new Map<number, number>([[1, 2], [2, 2], [3, 2], [4, 2]])
    let depth = 0
    function walk(): void {
        countCalls++
        if (depth === 8) return
        for (const [v, c] of count) {
            if (c === 0) continue
            count.set(v, c - 1); depth++
            walk()
            depth--; count.set(v, c)
        }
    }
    walk()
}
console.log(`đếm số lần xuất hiện: ${countCalls} lần gọi`)
