// LeetCode 706: Design HashMap. Chạy: node solution.ts
// BEGIN SOLUTION
// Cách 1: mảng địa chỉ trực tiếp. Khóa và giá trị nằm trong [0, 10⁶], nên ô thứ key
// giữ luôn giá trị, và -1 (không bao giờ là giá trị thật) nghĩa là "chưa có".
class DirectMap {
    private slots = new Int32Array(1_000_001).fill(-1)
    put(key: number, value: number): void { this.slots[key] = value }
    get(key: number): number { return this.slots[key] }
    remove(key: number): void { this.slots[key] = -1 }
}

// Cách 2 và 3: separate chaining. Mỗi ô là một danh sách liên kết có nút giả ở đầu,
// nên xóa nút đầu chuỗi cũng giống xóa nút giữa: luôn sửa prev.next.
class ChainNode {
    key: number
    value: number
    next: ChainNode | null
    constructor(key: number, value: number, next: ChainNode | null) {
        this.key = key
        this.value = value
        this.next = next
    }
}

class ChainMap {
    private capacity: number
    private resize: boolean
    private buckets: ChainNode[]
    private size = 0
    moved = 0 // số nút đã chuyển khi rehash, để đo chi phí khấu hao

    // resize = false giữ nguyên số ô (cách 2); true thì gấp đôi khi tải vượt 0,75 (cách 3).
    constructor(capacity = 16, resize = true) {
        this.capacity = capacity
        this.resize = resize
        this.buckets = ChainMap.heads(capacity)
    }

    private static heads(n: number): ChainNode[] {
        return Array.from({ length: n }, () => new ChainNode(-1, -1, null))
    }

    // Trả về nút đứng ngay trước nút có key, hoặc nút cuối chuỗi nếu không có key.
    private findPrev(key: number): ChainNode {
        let prev = this.buckets[key % this.capacity]
        while (prev.next !== null && prev.next.key !== key) prev = prev.next
        return prev
    }

    put(key: number, value: number): void {
        const prev = this.findPrev(key)
        if (prev.next !== null) {
            prev.next.value = value // khóa đã có: sửa giá trị, không nối thêm nút trùng
            return
        }
        prev.next = new ChainNode(key, value, null)
        this.size++
        if (this.resize && this.size > 0.75 * this.capacity) this.grow()
    }

    get(key: number): number {
        const node = this.findPrev(key).next
        return node === null ? -1 : node.value
    }

    remove(key: number): void {
        const prev = this.findPrev(key)
        if (prev.next !== null) {
            prev.next = prev.next.next
            this.size--
        }
    }

    // Gấp đôi số ô rồi chuyển từng nút sang ô mới của nó (key % capacity mới).
    private grow(): void {
        const old = this.buckets
        this.capacity *= 2
        this.buckets = ChainMap.heads(this.capacity)
        for (const head of old) {
            let node = head.next
            while (node !== null) {
                const next = node.next
                const dst = this.buckets[node.key % this.capacity]
                node.next = dst.next
                dst.next = node
                this.moved++
                node = next
            }
        }
    }

    longestChain(): number {
        let best = 0
        for (const head of this.buckets) {
            let len = 0
            for (let n = head.next; n !== null; n = n.next) len++
            best = Math.max(best, len)
        }
        return best
    }
}

// Cách 4: open addressing, dò tuyến tính. Ô bị xóa được đánh dấu bia mộ (TOMB)
// để chuỗi dò đi qua nó không bị đứt; lần ghi sau có thể dùng lại ô đó.
const EMPTY = -1
const TOMB = -2

class ProbeMap {
    private capacity: number // luôn là lũy thừa của 2
    private keys: Int32Array
    private vals: Int32Array
    private size = 0 // số khóa đang sống
    private used = 0 // khóa sống + bia mộ, tức số ô không còn EMPTY

    constructor(capacity = 16) {
        this.capacity = capacity
        this.keys = new Int32Array(capacity).fill(EMPTY)
        this.vals = new Int32Array(capacity)
    }

    private find(key: number): number {
        const mask = this.capacity - 1
        let i = key & mask
        while (this.keys[i] !== EMPTY) {
            if (this.keys[i] === key) return i
            i = (i + 1) & mask
        }
        return -1
    }

    put(key: number, value: number): void {
        const mask = this.capacity - 1
        let i = key & mask
        let tomb = -1
        while (this.keys[i] !== EMPTY) {
            if (this.keys[i] === key) {
                this.vals[i] = value
                return
            }
            if (this.keys[i] === TOMB && tomb < 0) tomb = i
            i = (i + 1) & mask
        }
        if (tomb >= 0) i = tomb // dùng lại bia mộ đầu tiên trên đường dò
        else this.used++
        this.keys[i] = key
        this.vals[i] = value
        this.size++
        // Giữ ít nhất một nửa số ô EMPTY để mọi vòng dò đều dừng.
        if (this.used * 2 > this.capacity) {
            this.rehash(this.size * 4 > this.capacity ? this.capacity * 2 : this.capacity)
        }
    }

    get(key: number): number {
        const i = this.find(key)
        return i < 0 ? -1 : this.vals[i]
    }

    remove(key: number): void {
        const i = this.find(key)
        if (i >= 0) {
            this.keys[i] = TOMB // không đặt EMPTY: sẽ cắt đứt chuỗi dò của khóa phía sau
            this.size--
        }
    }

    // Xây lại bảng chỉ với khóa sống; bia mộ biến mất.
    private rehash(newCap: number): void {
        const oldKeys = this.keys
        const oldVals = this.vals
        this.capacity = newCap
        this.keys = new Int32Array(newCap).fill(EMPTY)
        this.vals = new Int32Array(newCap)
        this.size = 0
        this.used = 0
        for (let i = 0; i < oldKeys.length; i++) {
            if (oldKeys[i] >= 0) this.put(oldKeys[i], oldVals[i])
        }
    }
}
// END SOLUTION

type Op = ["put", number, number] | ["get", number, number] | ["remove", number]
type HashMapLike = { put(k: number, v: number): void; get(k: number): number; remove(k: number): void }
const makers: [string, () => HashMapLike][] = [
    ["mảng trực tiếp", () => new DirectMap()],
    ["chaining 1009 ô cố định", () => new ChainMap(1009, false)],
    ["chaining tự giãn", () => new ChainMap()],
    ["dò tuyến tính", () => new ProbeMap()],
]

// Mỗi ca là một chuỗi thao tác; ["get", k, x] nghĩa là get(k) phải trả về x.
const many: Op[] = []
for (let k = 0; k < 1000; k++) many.push(["put", k, 2 * k])
for (let k = 0; k < 1000; k += 2) many.push(["remove", k])
for (let k = 0; k < 1000; k++) many.push(["get", k, k % 2 === 0 ? -1 : 2 * k])

const cases: Op[][] = [
    // thêm, đọc, sửa, xóa
    [["put", 5, 50], ["put", 7, 70], ["get", 5, 50], ["get", 9, -1], ["put", 7, 71], ["get", 7, 71], ["remove", 7], ["get", 7, -1]],
    // put cùng khóa hai lần rồi xóa: nếu nối thêm nút trùng, bản cũ sẽ hiện lại
    [["put", 3, 1], ["put", 3, 2], ["get", 3, 2], ["remove", 3], ["get", 3, -1]],
    // các khóa cùng ô (bội của 16 và của 1009), xóa nút giữa chuỗi
    [["put", 0, 1], ["put", 16, 2], ["put", 32, 3], ["put", 1009, 4], ["put", 2018, 5],
     ["remove", 16], ["get", 0, 1], ["get", 16, -1], ["get", 32, 3], ["remove", 0], ["get", 32, 3], ["get", 2018, 5]],
    // xóa khóa không có, xóa hai lần
    [["remove", 42], ["get", 42, -1], ["put", 42, 0], ["remove", 42], ["remove", 42], ["get", 42, -1]],
    // biên: khóa 0, giá trị 0, khóa và giá trị 10⁶
    [["put", 0, 0], ["get", 0, 0], ["put", 1000000, 1000000], ["get", 1000000, 1000000], ["get", 999999, -1]],
    // bia mộ: xóa khóa đứng giữa chuỗi dò, khóa phía sau vẫn tìm được, rồi ghi lại khóa đã xóa
    [["put", 1, 10], ["put", 17, 20], ["put", 33, 30], ["remove", 17], ["get", 33, 30], ["put", 17, 21], ["get", 17, 21], ["get", 1, 10]],
    // 1000 khóa, đủ để giãn nhiều lần, rồi xóa các khóa chẵn
    many,
]

let ok = 0
for (const ops of cases) {
    let pass = true
    for (const [name, make] of makers) {
        const m = make()
        for (const op of ops) {
            if (op[0] === "put") m.put(op[1], op[2])
            else if (op[0] === "remove") m.remove(op[1])
            else if (m.get(op[1]) !== op[2]) {
                pass = false
                console.log(`${name}: get(${op[1]}) = ${m.get(op[1])}, cần ${op[2]}`)
            }
        }
    }
    if (pass) ok++
}

// Ca cuối: 20 000 thao tác ngẫu nhiên (bộ sinh Park-Miller cố định), so với Map có sẵn.
let seed = 706
const rand = (m: number) => { seed = (seed * 48271) % 2147483647; return seed % m }
const impls = makers.map(([, make]) => make())
const oracle = new Map<number, number>()
let agree = true
for (let t = 0; t < 20000; t++) {
    const op = rand(3)
    const key = rand(2000)
    if (op === 0) {
        const value = rand(1000001)
        oracle.set(key, value)
        for (const m of impls) m.put(key, value)
    } else if (op === 1) {
        oracle.delete(key)
        for (const m of impls) m.remove(key)
    } else {
        const want = oracle.get(key) ?? -1
        for (const m of impls) if (m.get(key) !== want) agree = false
    }
}
if (agree) ok++
else console.log("lệch với Map ở chuỗi ngẫu nhiên")

// Đo: 10⁵ lần put rồi 10⁵ lần get, khóa ngẫu nhiên trong [0, 10⁶].
const N = 100000
seed = 2024
const keys = Array.from({ length: N }, () => rand(1000001))
const timeIt = (make: () => HashMapLike) => {
    const t0 = performance.now()
    const m = make()
    for (const k of keys) m.put(k, k)
    let sum = 0
    for (const k of keys) sum += m.get(k)
    return [(performance.now() - t0).toFixed(1), sum] as const
}
for (const [name, make] of [...makers, ["Map có sẵn", () => {
    const m = new Map<number, number>()
    return { put: (k: number, v: number) => void m.set(k, v), get: (k: number) => m.get(k) ?? -1, remove: (k: number) => void m.delete(k) }
}] as [string, () => HashMapLike]]) {
    const [ms] = timeIt(make)
    console.log(`n=${N}: ${name} ${ms} ms`)
}

// Chi phí giãn bảng và độ dài chuỗi dài nhất.
const grown = new ChainMap()
for (const k of keys) grown.put(k, k)
console.log(`chaining tự giãn, n=${N}: chuyển ${grown.moved} nút khi rehash (${(grown.moved / N).toFixed(2)} lần mỗi khóa), chuỗi dài nhất ${grown.longestChain()}`)
const fixed = new ChainMap(1009, false)
for (const k of keys) fixed.put(k, k)
console.log(`chaining 1009 ô cố định, n=${N}: chuỗi dài nhất ${fixed.longestChain()}`)
const skewed = new ChainMap()
for (let i = 0; i < 1000; i++) skewed.put(i * 1024, i)
console.log(`chaining tự giãn, 1000 khóa là bội của 1024: chuỗi dài nhất ${skewed.longestChain()}`)

console.log(`${ok}/${cases.length + 1} ca đúng`)
