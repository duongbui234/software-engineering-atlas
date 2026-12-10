// LeetCode 232: Implement Queue using Stacks. Chạy: node solution.ts
// BEGIN SOLUTION
// Đề chỉ cho dùng năm thao tác của ngăn xếp: đẩy lên đỉnh, xem đỉnh, lấy đỉnh, đếm, hỏi rỗng.
// Mảng JS làm ngăn xếp tốt (push, pop ở cuối đều O(1)); lớp Stack chỉ để lộ đúng năm thao tác đó.
class Stack {
    private items: number[] = []
    push(x: number): void { this.items.push(x) }
    peek(): number { return this.items[this.items.length - 1] }
    pop(): number { return this.items.pop()! }
    size(): number { return this.items.length }
    isEmpty(): boolean { return this.items.length === 0 }
}

interface MyQueue {
    moved: number // số lần lấy một phần tử khỏi ngăn này rồi đẩy sang ngăn kia, để đo
    push(x: number): void
    pop(): number
    peek(): number
    empty(): boolean
}

// Đổ hết `from` sang `to`: thứ tự bị lật ngược. Trả về số phần tử đã dời.
function pour(from: Stack, to: Stack): number {
    let k = 0
    while (!from.isEmpty()) { to.push(from.pop()); k++ }
    return k
}

// Cách 1: đổ qua rồi đổ về ở mỗi lần lấy. push O(1), pop và peek O(n).
class PourBackEveryTime implements MyQueue {
    private s1 = new Stack() // phần tử mới nhất ở đỉnh
    private s2 = new Stack()
    moved = 0
    push(x: number): void { this.s1.push(x) }
    pop(): number {
        this.moved += pour(this.s1, this.s2) // giờ phần tử cũ nhất ở đỉnh s2
        const x = this.s2.pop()
        this.moved += pour(this.s2, this.s1) // đổ về như cũ
        return x
    }
    peek(): number {
        this.moved += pour(this.s1, this.s2)
        const x = this.s2.peek()
        this.moved += pour(this.s2, this.s1)
        return x
    }
    empty(): boolean { return this.s1.isEmpty() }
}

// Cách 2: luôn giữ s1 theo thứ tự hàng đợi (đỉnh là phần tử cũ nhất). push O(n), pop và peek O(1).
class PushCostly implements MyQueue {
    private s1 = new Stack()
    private s2 = new Stack()
    moved = 0
    push(x: number): void {
        this.moved += pour(this.s1, this.s2)
        this.s1.push(x) // phần tử mới nằm đáy
        this.moved += pour(this.s2, this.s1)
    }
    pop(): number { return this.s1.pop() }
    peek(): number { return this.s1.peek() }
    empty(): boolean { return this.s1.isEmpty() }
}

// Cách 3: hai ngăn lười. Mọi push vào inbox; chỉ khi outbox rỗng mới đổ cả inbox sang.
// Mỗi phần tử vào và ra mỗi ngăn đúng một lần, nên n thao tác tốn O(n): O(1) khấu hao.
class LazyTwoStacks implements MyQueue {
    private inbox = new Stack()
    private outbox = new Stack()
    moved = 0
    maxPour = 0 // lần đổ lớn nhất: chi phí xấu nhất của một lời gọi
    push(x: number): void { this.inbox.push(x) }
    private refill(): void {
        if (this.outbox.isEmpty()) { // outbox còn hàng thì không được đổ thêm, sẽ sai thứ tự
            const k = pour(this.inbox, this.outbox)
            this.moved += k
            this.maxPour = Math.max(this.maxPour, k)
        }
    }
    pop(): number { this.refill(); return this.outbox.pop() }
    peek(): number { this.refill(); return this.outbox.peek() }
    empty(): boolean { return this.inbox.isEmpty() && this.outbox.isEmpty() }
}
// END SOLUTION

const makers: [string, () => MyQueue][] = [
    ["đổ qua đổ về mỗi lần lấy", () => new PourBackEveryTime()],
    ["giữ thứ tự hàng đợi khi đẩy", () => new PushCostly()],
    ["hai ngăn lười", () => new LazyTwoStacks()],
]

type Op = [string, number]

// Chạy dãy thao tác trên hàng đợi mẫu (mảng cộng chỉ số đầu) để lấy đáp án.
function expected(ops: Op[]): (number | boolean | null)[] {
    const ref: number[] = []
    let head = 0
    return ops.map(([name, x]) => {
        if (name === "push") { ref.push(x); return null }
        if (name === "pop") return ref[head++]
        if (name === "peek") return ref[head]
        return head === ref.length
    })
}

function run(q: MyQueue, ops: Op[]): (number | boolean | null)[] {
    return ops.map(([name, x]) => {
        if (name === "push") { q.push(x); return null }
        if (name === "pop") return q.pop()
        if (name === "peek") return q.peek()
        return q.empty()
    })
}

let seed = 232
const rand = (m: number) => { seed = (seed * 48271) % 2147483647; return seed % m }

// Dãy ngẫu nhiên hợp lệ: pop và peek chỉ gọi khi hàng có phần tử, x trong [1, 9] như đề.
function randomOps(len: number): Op[] {
    const ops: Op[] = []
    let size = 0
    for (let i = 0; i < len; i++) {
        const r = rand(10)
        if (size === 0 || r < 4) { ops.push(["push", 1 + rand(9)]); size++ }
        else if (r < 7) { ops.push(["pop", 0]); size-- }
        else if (r < 9) ops.push(["peek", 0])
        else ops.push(["empty", 0])
    }
    return ops
}

const cases: Op[][] = [
    [["push", 1], ["push", 2], ["peek", 0], ["pop", 0], ["empty", 0], ["pop", 0], ["empty", 0]],
    // đổ sang outbox giữa chừng, rồi đẩy thêm: phần tử mới phải chờ sau các phần tử đã ở outbox
    [["push", 3], ["push", 1], ["pop", 0], ["push", 4], ["push", 1], ["peek", 0], ["pop", 0],
     ["pop", 0], ["push", 5], ["pop", 0], ["pop", 0], ["empty", 0]],
    [["push", 7], ["pop", 0], ["empty", 0], ["push", 8], ["push", 9], ["pop", 0], ["peek", 0], ["push", 6], ["peek", 0]],
]
for (let i = 0; i < 5; i++) cases.push(randomOps(2000))

let ok = 0
for (const ops of cases) {
    const want = JSON.stringify(expected(ops))
    if (makers.every(([, make]) => JSON.stringify(run(make(), ops)) === want)) ok++
}

// Đo: đẩy n phần tử rồi lấy hết.
const n = 10_000
console.log(`đẩy ${n}, rồi lấy hết`)
for (const [name, make] of makers) {
    const q = make()
    const t0 = performance.now()
    for (let i = 0; i < n; i++) q.push(1 + (i % 9))
    for (let i = 0; i < n; i++) q.pop()
    console.log(`  ${name}: ${q.moved} lần dời, ${(performance.now() - t0).toFixed(1)} ms`)
}
const big = 1_000_000
const lazy = new LazyTwoStacks()
const t0 = performance.now()
for (let i = 0; i < big; i++) lazy.push(1 + (i % 9))
for (let i = 0; i < big; i++) lazy.pop()
console.log(`hai ngăn lười, đẩy ${big} rồi lấy hết: ${lazy.moved} lần dời, lần đổ lớn nhất ${lazy.maxPour}, ${(performance.now() - t0).toFixed(1)} ms`)

console.log(`${ok}/${cases.length} ca đúng`)
