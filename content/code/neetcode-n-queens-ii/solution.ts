// LeetCode 52: N-Queens II. Chạy: node solution.ts
// BEGIN SOLUTION
// Cách 1: vét cạn. Mỗi hàng một hậu ở một cột khác nhau là một hoán vị cột;
// sinh hết rồi mới kiểm tra đường chéo ở lá.
function totalNQueensBrute(n: number): number {
    const cols: number[] = []
    const used = new Array<boolean>(n).fill(false)
    let count = 0
    function walk(): void {
        if (cols.length === n) {
            if (diagonalsOk(cols)) count++
            return
        }
        for (let c = 0; c < n; c++) {
            if (used[c]) continue
            used[c] = true
            cols.push(c)
            walk()
            cols.pop()
            used[c] = false
        }
    }
    walk()
    return count
}
function diagonalsOk(cols: number[]): boolean {
    for (let a = 0; a < cols.length; a++) {
        for (let b = a + 1; b < cols.length; b++) {
            if (Math.abs(cols[a] - cols[b]) === b - a) return false
        }
    }
    return true
}

// Cách 2: đặt từng hàng, ba mảng đánh dấu cột, chéo r-c và chéo r+c. Chỉ đếm, không dựng bàn.
function totalNQueensSets(n: number): number {
    const col = new Array<boolean>(n).fill(false)
    const diag = new Array<boolean>(2 * n - 1).fill(false) // r - c + n - 1
    const anti = new Array<boolean>(2 * n - 1).fill(false) // r + c
    function place(r: number): number {
        if (r === n) return 1 // đặt đủ n hàng: một cách
        let total = 0
        for (let c = 0; c < n; c++) {
            const d = r - c + n - 1
            if (col[c] || diag[d] || anti[r + c]) continue
            col[c] = diag[d] = anti[r + c] = true
            total += place(r + 1)
            col[c] = diag[d] = anti[r + c] = false
        }
        return total
    }
    return place(0)
}

// Cách 3: bitmask. Ba tập là ba số nguyên, truyền theo giá trị nên không cần gỡ dấu.
function totalNQueens(n: number): number {
    const full = (1 << n) - 1
    function place(cols: number, left: number, right: number): number {
        if (cols === full) return 1
        let total = 0
        let free = full & ~(cols | left | right)
        while (free !== 0) {
            const bit = free & -free // cột trống thấp nhất
            free ^= bit
            total += place(cols | bit, ((left | bit) << 1) & full, (right | bit) >> 1)
        }
        return total
    }
    return place(0, 0, 0)
}

// Cách 4: bitmask + đối xứng gương. Hàng 0 chỉ thử nửa trái rồi nhân đôi;
// n lẻ thì cộng riêng cột giữa.
function totalNQueensMirror(n: number): number {
    const full = (1 << n) - 1
    function place(cols: number, left: number, right: number): number {
        if (cols === full) return 1
        let total = 0
        let free = full & ~(cols | left | right)
        while (free !== 0) {
            const bit = free & -free
            free ^= bit
            total += place(cols | bit, ((left | bit) << 1) & full, (right | bit) >> 1)
        }
        return total
    }
    let total = 0
    const half = n >> 1
    for (let c = 0; c < half; c++) {
        const bit = 1 << c
        total += place(bit, (bit << 1) & full, bit >> 1)
    }
    total *= 2
    if (n % 2 === 1) {
        const bit = 1 << half
        total += place(bit, (bit << 1) & full, bit >> 1)
    }
    return total
}
// END SOLUTION

const expected = [1, 0, 0, 2, 10, 4, 40, 92, 352] // n = 1..9, OEIS A000170
let ok = 0
for (let n = 1; n <= 9; n++) {
    const got = [totalNQueens(n), totalNQueensSets(n), totalNQueensMirror(n)]
    if (n <= 8) got.push(totalNQueensBrute(n))
    if (got.every(v => v === expected[n - 1])) ok++
    else console.log(`sai ở n=${n}: ${got}`)
}
// Ca 10: ngoài giới hạn đề, n = 10 và 11 vẫn khớp OEIS ở cả ba cách nhanh.
const more = [724, 2680]
let agree = true
for (let n = 10; n <= 11; n++) {
    const want = more[n - 10]
    if (totalNQueens(n) !== want || totalNQueensSets(n) !== want || totalNQueensMirror(n) !== want) agree = false
}
if (agree) ok++
console.log(`${ok}/10 ca đúng`)

// Đo: số lần gọi và thời gian.
let calls = 0
function countedBits(n: number, mirror: boolean): number {
    const full = (1 << n) - 1
    function place(cols: number, left: number, right: number): number {
        calls++
        if (cols === full) return 1
        let total = 0
        let free = full & ~(cols | left | right)
        while (free !== 0) {
            const bit = free & -free
            free ^= bit
            total += place(cols | bit, ((left | bit) << 1) & full, (right | bit) >> 1)
        }
        return total
    }
    if (!mirror) return place(0, 0, 0)
    let total = 0
    for (let c = 0; c < n >> 1; c++) total += place(1 << c, ((1 << c) << 1) & full, (1 << c) >> 1)
    total *= 2
    if (n % 2 === 1) { const b = 1 << (n >> 1); total += place(b, (b << 1) & full, b >> 1) }
    return total
}
for (const n of [8, 12]) {
    calls = 0; countedBits(n, false); const a = calls
    calls = 0; countedBits(n, true); const b = calls
    console.log(`n=${n}: bitmask ${a} lần gọi, có đối xứng ${b} lần gọi`)
}
function time(name: string, f: (n: number) => number, n: number): void {
    const t0 = performance.now()
    const r = f(n)
    console.log(`n=${n} ${name}: ${r} cách, ${(performance.now() - t0).toFixed(1)} ms`)
}
time('vét hoán vị', totalNQueensBrute, 10)
time('ba mảng', totalNQueensSets, 10)
time('ba mảng', totalNQueensSets, 13)
time('bitmask', totalNQueens, 13)
time('bitmask + đối xứng', totalNQueensMirror, 13)
