// LeetCode 705: Design HashSet. Chạy: node solution.ts
// BEGIN SOLUTION
// Khóa nằm trong [0, 10^6]. Mỗi lớp có add, remove, contains như đề.

// Cách 1: một danh sách, quét từng phần tử. O(n) mỗi thao tác.
class ListSet {
    private items: number[] = []
    add(key: number): void {
        if (!this.contains(key)) this.items.push(key)
    }
    remove(key: number): void {
        const i = this.items.indexOf(key)
        if (i >= 0) {
            this.items[i] = this.items[this.items.length - 1] // đổi với phần tử cuối rồi bỏ cuối
            this.items.pop()
        }
    }
    contains(key: number): boolean {
        return this.items.indexOf(key) >= 0
    }
}

// Cách 2: địa chỉ trực tiếp. Ô thứ key ghi có hay không. O(1), tốn 10^6 + 1 byte.
class BoolSet {
    private seen = new Uint8Array(1_000_001)
    add(key: number): void { this.seen[key] = 1 }
    remove(key: number): void { this.seen[key] = 0 }
    contains(key: number): boolean { return this.seen[key] === 1 }
}

// Cách 2b: như trên nhưng mỗi khóa chỉ tốn 1 bit: 31 251 từ 32 bit, khoảng 125 KB.
class BitSet {
    private words = new Uint32Array((1_000_001 + 31) >>> 5)
    add(key: number): void { this.words[key >>> 5] |= 1 << (key & 31) }
    remove(key: number): void { this.words[key >>> 5] &= ~(1 << (key & 31)) }
    contains(key: number): boolean { return ((this.words[key >>> 5] >>> (key & 31)) & 1) === 1 }
}

// Cách 3: xâu chuỗi (separate chaining). Mỗi ô giữ một danh sách nhỏ các khóa có cùng
// key % m. Bắt đầu với m = 769 (số nguyên tố); khi số khóa vượt 0,75 · m thì nhân đôi
// số ô (2m + 1) và rải lại. O(1) trung bình.
class ChainSet {
    private buckets: number[][] = Array.from({ length: 769 }, () => [])
    private size = 0
    private slot(key: number): number[] {
        return this.buckets[key % this.buckets.length]
    }
    add(key: number): void {
        const b = this.slot(key)
        if (b.includes(key)) return
        b.push(key)
        this.size++
        if (this.size > 0.75 * this.buckets.length) this.grow()
    }
    remove(key: number): void {
        const b = this.slot(key)
        const i = b.indexOf(key)
        if (i < 0) return
        b[i] = b[b.length - 1]
        b.pop()
        this.size--
    }
    contains(key: number): boolean {
        return this.slot(key).includes(key)
    }
    private grow(): void {
        const old = this.buckets
        this.buckets = Array.from({ length: 2 * old.length + 1 }, () => [])
        for (const b of old) for (const key of b) this.slot(key).push(key)
    }
}

// Cách 4: địa chỉ mở, dò tuyến tính. Một mảng phẳng; va chạm thì thử ô kế tiếp.
// Xóa không được để ô trống lại (sẽ cắt đứt chuỗi dò), mà đặt bia mộ TOMB.
// Giữ (khóa + bia mộ) ≤ nửa mảng; khi vượt thì dựng lại mảng và bỏ hết bia mộ.
const EMPTY = -1
const TOMB = -2
class ProbeSet {
    private slots = new Int32Array(17).fill(EMPTY)
    private size = 0
    private tombs = 0
    private find(key: number): number {
        const cap = this.slots.length
        let i = key % cap
        while (this.slots[i] !== EMPTY) { // bia mộ không dừng vòng dò
            if (this.slots[i] === key) return i
            i = (i + 1) % cap
        }
        return -1
    }
    add(key: number): void {
        if (this.find(key) >= 0) return
        if ((this.size + this.tombs + 1) * 2 > this.slots.length) {
            this.rebuild(this.size * 4 > this.slots.length ? 2 * this.slots.length + 1 : this.slots.length)
        }
        const cap = this.slots.length
        let i = key % cap
        while (this.slots[i] !== EMPTY && this.slots[i] !== TOMB) i = (i + 1) % cap
        if (this.slots[i] === TOMB) this.tombs-- // tái dùng bia mộ đầu tiên gặp
        this.slots[i] = key
        this.size++
    }
    remove(key: number): void {
        const i = this.find(key)
        if (i < 0) return
        this.slots[i] = TOMB
        this.size--
        this.tombs++
    }
    contains(key: number): boolean {
        return this.find(key) >= 0
    }
    private rebuild(cap: number): void {
        const old = this.slots
        this.slots = new Int32Array(cap).fill(EMPTY)
        this.size = 0
        this.tombs = 0
        for (const key of old) if (key >= 0) this.add(key)
    }
}
// END SOLUTION

// ---- kiểm tra
type HashSetLike = { add(k: number): void; remove(k: number): void; contains(k: number): boolean }
const makers: [string, () => HashSetLike][] = [
    ["danh sách", () => new ListSet()],
    ["mảng bool", () => new BoolSet()],
    ["mảng bit", () => new BitSet()],
    ["xâu chuỗi", () => new ChainSet()],
    ["dò tuyến tính", () => new ProbeSet()],
]
// Mỗi ca là một dãy thao tác; "c" là contains, kèm kết quả mong đợi.
type Op = ["a" | "r", number] | ["c", number, boolean]
const cases: Op[][] = [
    // ví dụ tự đặt: thêm, tra, xóa, tra lại
    [["a", 1], ["a", 2], ["c", 1, true], ["c", 3, false], ["a", 2], ["c", 2, true], ["r", 2], ["c", 2, false]],
    // biên của khóa
    [["a", 0], ["a", 1_000_000], ["c", 0, true], ["c", 1_000_000, true], ["c", 999_999, false]],
    // xóa khóa không có, thêm trùng nhiều lần, xóa một lần là hết
    [["r", 5], ["c", 5, false], ["a", 5], ["a", 5], ["a", 5], ["r", 5], ["c", 5, false]],
    // va chạm có chủ đích: cùng phần dư với 769 và với 17
    [["a", 3], ["a", 3 + 769], ["a", 3 + 2 * 769], ["a", 3 + 17], ["r", 3 + 769], ["c", 3, true], ["c", 3 + 2 * 769, true], ["c", 3 + 769, false], ["c", 3 + 17, true]],
    // bẫy bia mộ: xóa khóa đứng đầu chuỗi dò, khóa sau nó vẫn phải tìm thấy
    [["a", 4], ["a", 21], ["a", 38], ["r", 4], ["c", 21, true], ["c", 38, true], ["a", 4], ["c", 4, true]],
    // thêm 1000 khóa liên tiếp (ép mảng giãn nhiều lần), xóa nửa chẵn
    [...Array.from({ length: 1000 }, (_, i): Op => ["a", i * 7]), ...Array.from({ length: 500 }, (_, i): Op => ["r", i * 14]),
        ["c", 7, true], ["c", 14, false], ["c", 6993, true], ["c", 6986, false]],
]
let ok = 0
let total = 0
for (const ops of cases) {
    total++
    let good = true
    for (const [name, make] of makers) {
        const s = make()
        for (const op of ops) {
            if (op[0] === "a") s.add(op[1])
            else if (op[0] === "r") s.remove(op[1])
            else if (s.contains(op[1]) !== op[2]) {
                good = false
                console.log(`sai ở ${name}: contains(${op[1]}) phải là ${op[2]}`)
            }
        }
    }
    if (good) ok++
}
// Hai ca ngẫu nhiên: 20 000 thao tác so với Set có sẵn (bộ sinh Park-Miller cố định).
// Ca đầu dồn khóa vào [0, 300) để va chạm và bia mộ dày đặc; ca sau rải trên cả [0, 10^6].
let seed = 705
const rand = (m: number) => { seed = (seed * 48271) % 2147483647; return seed % m }
for (const range of [300, 1_000_001]) {
    total++
    const sets = makers.map(([, make]) => make())
    const oracle = new Set<number>()
    let good = true
    for (let t = 0; t < 20000 && good; t++) {
        const op = rand(3)
        const key = rand(range)
        if (op === 0) { oracle.add(key); sets.forEach(s => s.add(key)) }
        else if (op === 1) { oracle.delete(key); sets.forEach(s => s.remove(key)) }
        else {
            const want = oracle.has(key)
            sets.forEach((s, i) => {
                if (s.contains(key) !== want) { good = false; console.log(`lệch ở ${makers[i][0]}, khóa ${key}`) }
            })
        }
    }
    if (good) ok++
}

// Bản sai: xóa bằng cách để ô trống lại thay vì đặt bia mộ.
{
    const slots = new Int32Array(17).fill(EMPTY)
    const put = (k: number) => { let i = k % 17; while (slots[i] !== EMPTY) i = (i + 1) % 17; slots[i] = k }
    const has = (k: number) => { let i = k % 17; while (slots[i] !== EMPTY) { if (slots[i] === k) return true; i = (i + 1) % 17 } return false }
    put(4); put(21) // 21 % 17 = 4, nên 21 bị dời sang ô 5
    slots[4] = EMPTY // "xóa" 4 bằng cách để trống
    console.log(`bản sai: xóa 4 xong, contains(21) = ${has(21)}`)
}

// Vì sao số ô nên là số nguyên tố: 1000 khóa đều là bội của 1024.
{
    const keys = Array.from({ length: 1000 }, (_, i) => i * 1024)
    for (const m of [1024, 1031]) {
        const count = new Map<number, number>()
        for (const k of keys) count.set(k % m, (count.get(k % m) ?? 0) + 1)
        console.log(`m=${m}: khóa rơi vào ${count.size} ô, ô đông nhất có ${Math.max(...count.values())} khóa`)
    }
}

// Đo: 10^5 lần add rồi 10^5 lần contains, khóa ngẫu nhiên trong [0, 10^6].
{
    const keys = Array.from({ length: 100_000 }, () => rand(1_000_001))
    const time = (make: () => HashSetLike, n: number) => {
        const t0 = performance.now()
        const s = make()
        for (let i = 0; i < n; i++) s.add(keys[i])
        for (let i = 0; i < n; i++) s.contains(keys[(i * 7) % n])
        return (performance.now() - t0).toFixed(1)
    }
    console.log(`n=10000: danh sách ${time(makers[0][1], 10000)} ms; xâu chuỗi ${time(makers[3][1], 10000)} ms`)
    const parts = makers.slice(1).map(([name, make]) => `${name} ${time(make, 100000)} ms`)
    console.log(`n=100000: ${parts.join("; ")}; Set có sẵn ${time(() => { const s = new Set<number>(); return { add: k => { s.add(k) }, remove: k => { s.delete(k) }, contains: k => s.has(k) } }, 100000)} ms`)
}
console.log(`${ok}/${total} ca đúng`)
