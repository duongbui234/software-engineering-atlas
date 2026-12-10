// LeetCode 622: Design Circular Queue. Chạy: node solution.js
// BEGIN SOLUTION
// Mỗi lớp có enQueue, deQueue, Front, Rear, isEmpty, isFull như đề; sức chứa k cố định.
// Front và Rear trả -1 khi hàng đợi rỗng.

// Cách 1: mảng thường, deQueue dời mọi phần tử lên một ô. O(k) mỗi deQueue.
class ShiftQueue {
    items = []
    constructor(k) { this.k = k }
    enQueue(value) {
        if (this.items.length === this.k) return false
        this.items.push(value)
        return true
    }
    deQueue() {
        const n = this.items.length
        if (n === 0) return false
        for (let i = 1; i < n; i++) this.items[i - 1] = this.items[i] // dời tay, đúng O(n)
        this.items.length = n - 1
        return true
    }
    Front() { return this.items.length === 0 ? -1 : this.items[0] }
    Rear() { return this.items.length === 0 ? -1 : this.items[this.items.length - 1] }
    isEmpty() { return this.items.length === 0 }
    isFull() { return this.items.length === this.k }
}

// Cách 2: danh sách liên kết đơn có con trỏ đầu và đuôi. O(1), nhưng mỗi lần enQueue cấp một nút.
class LinkedQueue {
    head = null
    tail = null
    size = 0
    constructor(k) { this.k = k }
    enQueue(value) {
        if (this.size === this.k) return false
        const node = { value, next: null }
        if (this.tail === null) this.head = node
        else this.tail.next = node
        this.tail = node
        this.size++
        return true
    }
    deQueue() {
        if (this.head === null) return false
        this.head = this.head.next
        if (this.head === null) this.tail = null // vừa lấy phần tử cuối cùng
        this.size--
        return true
    }
    Front() { return this.head === null ? -1 : this.head.value }
    Rear() { return this.tail === null ? -1 : this.tail.value }
    isEmpty() { return this.size === 0 }
    isFull() { return this.size === this.k }
}

// Cách 3: bộ đệm vòng, giữ chỉ số đầu và số phần tử. O(1), một mảng k ô cấp một lần.
class MyCircularQueue {
    head = 0  // ô của phần tử đầu
    count = 0 // số phần tử đang có
    constructor(k) {
        this.k = k
        this.buf = new Array(k).fill(0)
    }
    enQueue(value) {
        if (this.count === this.k) return false
        this.buf[(this.head + this.count) % this.k] = value // ô ngay sau phần tử cuối, quấn về 0
        this.count++
        return true
    }
    deQueue() {
        if (this.count === 0) return false
        this.head = (this.head + 1) % this.k
        this.count--
        return true
    }
    Front() { return this.count === 0 ? -1 : this.buf[this.head] }
    Rear() { return this.count === 0 ? -1 : this.buf[(this.head + this.count - 1) % this.k] }
    isEmpty() { return this.count === 0 }
    isFull() { return this.count === this.k }
}

// Cách 3b: chỉ giữ hai chỉ số head và tail, mảng k + 1 ô, luôn bỏ trống một ô.
// head === tail nghĩa là rỗng; tail đứng ngay trước head nghĩa là đầy.
class SlackQueue {
    head = 0 // ô của phần tử đầu
    tail = 0 // ô sẽ ghi phần tử kế tiếp
    constructor(k) { this.buf = new Array(k + 1).fill(0) }
    enQueue(value) {
        if (this.isFull()) return false
        this.buf[this.tail] = value
        this.tail = (this.tail + 1) % this.buf.length
        return true
    }
    deQueue() {
        if (this.isEmpty()) return false
        this.head = (this.head + 1) % this.buf.length
        return true
    }
    Front() { return this.isEmpty() ? -1 : this.buf[this.head] }
    Rear() {
        const n = this.buf.length
        return this.isEmpty() ? -1 : this.buf[(this.tail - 1 + n) % n] // + n để không ra số âm
    }
    isEmpty() { return this.head === this.tail }
    isFull() { return (this.tail + 1) % this.buf.length === this.head }
}
// END SOLUTION

const makers = [
    ["dời mảng", k => new ShiftQueue(k)],
    ["danh sách liên kết", k => new LinkedQueue(k)],
    ["bộ đệm vòng", k => new MyCircularQueue(k)],
    ["bỏ trống một ô", k => new SlackQueue(k)],
]

// Mỗi thao tác là [tên, tham số]
function run(q, ops) {
    return ops.map(([name, arg]) => {
        switch (name) {
            case "en": return q.enQueue(arg)
            case "de": return q.deQueue()
            case "front": return q.Front()
            case "rear": return q.Rear()
            case "empty": return q.isEmpty()
            default: return q.isFull()
        }
    })
}

// Đáp án mẫu: mảng chỉ thêm vào cuối, cộng một chỉ số "đầu" chỉ tăng, không bao giờ quấn vòng.
function reference(k, ops) {
    const all = []
    let start = 0
    return ops.map(([name, arg]) => {
        const n = all.length - start
        switch (name) {
            case "en": if (n === k) return false; all.push(arg); return true
            case "de": if (n === 0) return false; start++; return true
            case "front": return n === 0 ? -1 : all[start]
            case "rear": return n === 0 ? -1 : all[all.length - 1]
            case "empty": return n === 0
            default: return n === k
        }
    })
}

const handCases = [
    [2,
        [["front"], ["rear"], ["empty"], ["de"], ["en", 7], ["en", 8], ["full"], ["en", 9], ["de"], ["en", 9],
         ["front"], ["rear"], ["de"], ["de"], ["empty"], ["front"]],
        [-1, -1, true, false, true, true, true, false, true, true, 8, 9, true, true, true, -1]],
    [1,
        [["en", 0], ["full"], ["rear"], ["front"], ["en", 1], ["de"], ["empty"], ["rear"]],
        [true, true, 0, 0, false, true, true, -1]],
]

let seed = 622
function rnd(n) {
    seed = (Math.imul(seed, 1103515245) + 12345) >>> 0
    return (seed >>> 8) % n
}
const names = ["en", "en", "de", "front", "rear", "empty", "full"]

let ok = 0, total = 0
for (const [k, ops, want] of handCases) {
    total++
    if (makers.every(([, mk]) => JSON.stringify(run(mk(k), ops)) === JSON.stringify(want))) ok++
    else console.log("sai ở ca viết tay", total)
}
for (let t = 0; t < 12; t++) {
    const k = 1 + rnd(8)
    const ops = []
    for (let i = 0; i < 300; i++) {
        const name = names[rnd(names.length)]
        ops.push(name === "en" ? [name, rnd(1001)] : [name])
    }
    const want = JSON.stringify(reference(k, ops))
    total++
    if (makers.every(([, mk]) => JSON.stringify(run(mk(k), ops)) === want)) ok++
    else console.log("sai ở ca ngẫu nhiên", t)
}

// Vì sao chỉ head và tail là chưa đủ khi mảng đúng k ô: rỗng và đầy cho cùng một cặp số.
{
    const k = 3, q = new MyCircularQueue(k)
    const state = () => `head=${q.head} tail=${(q.head + q.count) % k}`
    const emptyState = state()
    for (let v = 1; v <= k; v++) q.enQueue(v)
    console.log(`k=3, rỗng: ${emptyState}; đầy: ${state()}`)
}

// Đo: đổ đầy k phần tử rồi k lần (deQueue, enQueue). Dời mảng tốn k bước mỗi lần deQueue.
for (const k of [10_000, 20_000]) {
    const parts = []
    for (const [name, mk] of makers) {
        const q = mk(k)
        const t0 = performance.now()
        for (let i = 0; i < k; i++) q.enQueue(i)
        for (let i = 0; i < k; i++) { q.deQueue(); q.enQueue(i) }
        parts.push(`${name} ${(performance.now() - t0).toFixed(1)} ms`)
    }
    console.log(`k=${k}: ${parts.join("; ")}`)
}

console.log(`${ok}/${total} ca đúng`)
