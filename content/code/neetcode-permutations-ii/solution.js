// LeetCode 47: Permutations II. Chạy: node solution.js
// BEGIN SOLUTION
// Cách 1: vét cạn. Sinh mọi hoán vị như bài Permutations, rồi bỏ trùng bằng một tập khóa.
function permuteUniqueBrute(nums) {
    const seen = new Set()
    const result = []
    const path = []
    const used = new Array(nums.length).fill(false)
    function walk() {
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
function permuteUnique(nums) {
    const a = [...nums].sort((x, y) => x - y) // so số, không so chuỗi
    const result = []
    const path = []
    const used = new Array(a.length).fill(false)
    function walk() {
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
function permuteUniqueCount(nums) {
    const count = new Map()
    for (const x of nums) count.set(x, (count.get(x) ?? 0) + 1)
    const values = [...count.keys()]
    const result = []
    const path = []
    function walk() {
        if (path.length === nums.length) {
            result.push([...path])
            return
        }
        for (const v of values) {
            const c = count.get(v)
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

function canon(perms) {
    return perms.map(p => p.join(',')).sort().join(' | ')
}

const cases = [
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
