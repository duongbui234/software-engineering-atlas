// LeetCode 225: Implement Stack using Queues. Chạy: node solution.ts
// BEGIN SOLUTION
// Đề chỉ cho dùng năm thao tác của hàng đợi: thêm vào cuối, xem đầu, lấy đầu, đếm, hỏi rỗng.
// Mảng JS có shift(), nhưng shift() dời mọi phần tử còn lại nên có thể tốn O(n).
// Vì vậy mình tự viết hàng đợi trên một mảng cộng chỉ số đầu, và chỉ để lộ đúng năm thao tác đó.
class Queue {
    private items: number[] = []
    private head = 0
    pushBack(x: number): void { this.items.push(x) }
    peekFront(): number { return this.items[this.head] }
    popFront(): number {
        const x = this.items[this.head++]
        if (this.head * 2 >= this.items.length) { // đã lấy quá nửa: cắt phần đã lấy cho mảng khỏi phình
            this.items = this.items.slice(this.head)
            this.head = 0
        }
        return x
    }
    size(): number { return this.items.length - this.head }
    isEmpty(): boolean { return this.size() === 0 }
}

interface MyStack {
    moved: number // số lần lấy một phần tử ra rồi xếp lại vào hàng, để đo
    push(x: number): void
    pop(): number
    top(): number
    empty(): boolean
}

// Cách 1: hai hàng đợi, đẩy tốn O(n). q1 luôn xếp theo thứ tự ngăn xếp: đầu hàng là đỉnh.
class PushCostlyTwoQueues implements MyStack {
    private q1 = new Queue()
    private q2 = new Queue()
    moved = 0
    push(x: number): void {
        this.q2.pushBack(x) // phần tử mới đứng đầu q2
        while (!this.q1.isEmpty()) { // xếp mọi phần tử cũ vào sau nó
            this.q2.pushBack(this.q1.popFront())
            this.moved++
        }
        ;[this.q1, this.q2] = [this.q2, this.q1]
    }
    pop(): number { return this.q1.popFront() }
    top(): number { return this.q1.peekFront() }
    empty(): boolean { return this.q1.isEmpty() }
}

// Cách 2: hai hàng đợi, lấy tốn O(n). push O(1); pop dời n − 1 phần tử sang q2, phần tử còn lại là đỉnh.
class PopCostlyTwoQueues implements MyStack {
    private q1 = new Queue()
    private q2 = new Queue()
    private topValue = 0 // nhớ phần tử vào sau cùng để top() là O(1)
    moved = 0
    push(x: number): void {
        this.q1.pushBack(x)
        this.topValue = x
    }
    pop(): number {
        while (this.q1.size() > 1) {
            this.topValue = this.q1.popFront() // phần tử dời sau cùng sẽ là đỉnh mới
            this.q2.pushBack(this.topValue)
            this.moved++
        }
        const x = this.q1.popFront()
        ;[this.q1, this.q2] = [this.q2, this.q1]
        return x
    }
    top(): number { return this.topValue }
    empty(): boolean { return this.q1.isEmpty() }
}

// Cách 3: một hàng đợi, xoay khi đẩy. Thêm x vào cuối rồi xoay size − 1 phần tử đứng trước nó ra sau.
class RotateOnPush implements MyStack {
    private q = new Queue()
    moved = 0
    push(x: number): void {
        this.q.pushBack(x)
        for (let i = this.q.size() - 1; i > 0; i--) {
            this.q.pushBack(this.q.popFront())
            this.moved++
        }
    }
    pop(): number { return this.q.popFront() }
    top(): number { return this.q.peekFront() }
    empty(): boolean { return this.q.isEmpty() }
}

// Cách 4: một hàng đợi, xoay khi lấy. push O(1); pop xoay size − 1 phần tử ra sau rồi lấy đầu hàng.
class RotateOnPop implements MyStack {
    private q = new Queue()
    private topValue = 0
    moved = 0
    push(x: number): void {
        this.q.pushBack(x)
        this.topValue = x
    }
    pop(): number {
        for (let i = this.q.size() - 1; i > 0; i--) {
            this.topValue = this.q.popFront()
            this.q.pushBack(this.topValue)
            this.moved++
        }
        return this.q.popFront()
    }
    top(): number { return this.topValue }
    empty(): boolean { return this.q.isEmpty() }
}
// END SOLUTION

const makers: [string, () => MyStack][] = [
    ["hai hàng đợi, đẩy O(n)", () => new PushCostlyTwoQueues()],
    ["hai hàng đợi, lấy O(n)", () => new PopCostlyTwoQueues()],
    ["một hàng đợi, xoay khi đẩy", () => new RotateOnPush()],
    ["một hàng đợi, xoay khi lấy", () => new RotateOnPop()],
]

type Op = [string, number]

// Chạy dãy thao tác trên ngăn xếp mẫu (mảng) để lấy đáp án.
function expected(ops: Op[]): (number | boolean | null)[] {
    const ref: number[] = []
    return ops.map(([name, x]) => {
        if (name === "push") { ref.push(x); return null }
        if (name === "pop") return ref.pop()!
        if (name === "top") return ref[ref.length - 1]
        return ref.length === 0
    })
}

function run(s: MyStack, ops: Op[]): (number | boolean | null)[] {
    return ops.map(([name, x]) => {
        if (name === "push") { s.push(x); return null }
        if (name === "pop") return s.pop()
        if (name === "top") return s.top()
        return s.empty()
    })
}

let seed = 225
const rand = (m: number) => { seed = (seed * 48271) % 2147483647; return seed % m }

// Dãy ngẫu nhiên hợp lệ: pop và top chỉ gọi khi ngăn xếp có phần tử, x trong [1, 9] như đề.
function randomOps(len: number): Op[] {
    const ops: Op[] = []
    let size = 0
    for (let i = 0; i < len; i++) {
        const r = rand(10)
        if (size === 0 || r < 4) { ops.push(["push", 1 + rand(9)]); size++ }
        else if (r < 7) { ops.push(["pop", 0]); size-- }
        else if (r < 9) ops.push(["top", 0])
        else ops.push(["empty", 0])
    }
    return ops
}

const cases: Op[][] = [
    [["push", 1], ["push", 2], ["top", 0], ["pop", 0], ["empty", 0], ["pop", 0], ["empty", 0]],
    [["push", 3], ["push", 1], ["push", 4], ["push", 1], ["push", 5], ["top", 0], ["pop", 0], ["pop", 0],
     ["top", 0], ["pop", 0], ["pop", 0], ["pop", 0], ["empty", 0]],
    [["push", 7], ["pop", 0], ["empty", 0], ["push", 8], ["push", 9], ["pop", 0], ["top", 0], ["push", 6], ["top", 0]],
]
for (let i = 0; i < 5; i++) cases.push(randomOps(2000))

let ok = 0
for (const ops of cases) {
    const want = JSON.stringify(expected(ops))
    if (makers.every(([, make]) => JSON.stringify(run(make(), ops)) === want)) ok++
}

// Đo: cùng số phần tử, hai kiểu tải.
const n = 10_000
function measure(title: string, ops: (s: MyStack) => void): void {
    console.log(title)
    for (const [name, make] of makers) {
        const s = make()
        const t0 = performance.now()
        ops(s)
        console.log(`  ${name}: ${s.moved} lần dời, ${(performance.now() - t0).toFixed(1)} ms`)
    }
}
measure(`đẩy ${n}, rồi xem đỉnh ${n} lần`, (s) => {
    for (let i = 0; i < n; i++) s.push(1 + (i % 9))
    for (let i = 0; i < n; i++) s.top()
})
measure(`đẩy ${n}, rồi lấy hết`, (s) => {
    for (let i = 0; i < n; i++) s.push(1 + (i % 9))
    for (let i = 0; i < n; i++) s.pop()
})

// Bẫy shift(): lấy hết m phần tử khỏi đầu một mảng thường, so với hàng đợi có chỉ số đầu ở trên.
for (const m of [10_000, 100_000]) {
    const arr = Array.from({ length: m }, (_, i) => i)
    let t0 = performance.now()
    while (arr.length > 0) arr.shift()
    const shiftMs = performance.now() - t0
    const q = new Queue()
    for (let i = 0; i < m; i++) q.pushBack(i)
    t0 = performance.now()
    while (!q.isEmpty()) q.popFront()
    console.log(`lấy hết ${m} phần tử: shift() ${shiftMs.toFixed(1)} ms, hàng đợi có chỉ số đầu ${(performance.now() - t0).toFixed(1)} ms`)
}

console.log(`${ok}/${cases.length} ca đúng`)
