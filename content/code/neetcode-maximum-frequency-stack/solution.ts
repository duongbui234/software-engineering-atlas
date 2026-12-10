// LeetCode 895: Maximum Frequency Stack. Chạy: node solution.ts
// BEGIN SOLUTION
// Mỗi lớp có push(val) và pop() như đề: pop lấy ra giá trị xuất hiện nhiều nhất,
// hòa thì lấy giá trị được đẩy vào gần đây nhất.

// Cách 1: giữ nguyên ngăn xếp và bảng đếm, pop quét từ đỉnh xuống. O(n) mỗi pop.
class ScanFreqStack {
    private items: number[] = []
    private count = new Map<number, number>()
    push(val: number): void {
        this.items.push(val)
        this.count.set(val, (this.count.get(val) ?? 0) + 1)
    }
    pop(): number {
        let maxF = 0
        for (const c of this.count.values()) if (c > maxF) maxF = c
        // phần tử gần đỉnh nhất có tần suất maxF chính là đáp án
        let i = this.items.length - 1
        while (this.count.get(this.items[i]) !== maxF) i--
        const val = this.items[i]
        this.items.splice(i, 1) // dời mọi phần tử phía sau: O(n)
        const c = this.count.get(val)! - 1
        if (c === 0) this.count.delete(val)
        else this.count.set(val, c)
        return val
    }
}

// Cách 2: heap lớn nhất theo (tần suất lúc đẩy, thứ tự đẩy). O(log n) mỗi thao tác.
type Entry = [freq: number, seq: number, val: number]
function above(a: Entry, b: Entry): boolean {
    return a[0] !== b[0] ? a[0] > b[0] : a[1] > b[1]
}
class HeapFreqStack {
    private heap: Entry[] = []
    private count = new Map<number, number>()
    private seq = 0
    push(val: number): void {
        const f = (this.count.get(val) ?? 0) + 1
        this.count.set(val, f)
        const h = this.heap
        h.push([f, this.seq++, val])
        let i = h.length - 1 // vun lên
        while (i > 0) {
            const p = (i - 1) >> 1
            if (!above(h[i], h[p])) break
            ;[h[i], h[p]] = [h[p], h[i]]
            i = p
        }
    }
    pop(): number {
        const h = this.heap
        const top = h[0]
        const last = h.pop()!
        if (h.length > 0) {
            h[0] = last
            let i = 0 // vun xuống
            for (;;) {
                const l = 2 * i + 1, r = l + 1
                let best = i
                if (l < h.length && above(h[l], h[best])) best = l
                if (r < h.length && above(h[r], h[best])) best = r
                if (best === i) break
                ;[h[i], h[best]] = [h[best], h[i]]
                i = best
            }
        }
        this.count.set(top[2], top[0] - 1) // bản sao ở tần suất thấp hơn vẫn nằm trong heap
        return top[2]
    }
}

// Cách 3: một ngăn xếp cho mỗi tần suất. O(1) mỗi thao tác.
// Giá trị có tần suất f nằm trong cả f ngăn xếp 1, 2, …, f.
class FreqStack {
    private freq = new Map<number, number>()
    private group: number[][] = [[]] // group[f]: các giá trị lúc chạm tần suất f, theo thứ tự đẩy
    private maxFreq = 0
    push(val: number): void {
        const f = (this.freq.get(val) ?? 0) + 1
        this.freq.set(val, f)
        if (f > this.maxFreq) {
            this.maxFreq = f
            this.group.push([])
        }
        this.group[f].push(val)
    }
    pop(): number {
        const val = this.group[this.maxFreq].pop()!
        this.freq.set(val, this.freq.get(val)! - 1)
        // val vẫn còn một bản ở group[maxFreq - 1], nên maxFreq chỉ cần giảm 1
        if (this.group[this.maxFreq].length === 0) {
            this.group.pop()
            this.maxFreq--
        }
        return val
    }
}
// END SOLUTION

interface FS { push(val: number): void; pop(): number }
const makers: [string, () => FS][] = [
    ["quét", () => new ScanFreqStack()],
    ["heap", () => new HeapFreqStack()],
    ["ngăn theo tần suất", () => new FreqStack()],
]

// Đáp án mẫu: đếm lại từ đầu mỗi lần pop, viết thẳng theo định nghĩa.
function reference(ops: (number | null)[]): number[] {
    const items: number[] = [], out: number[] = []
    for (const op of ops) {
        if (op !== null) { items.push(op); continue }
        const cnt = new Map<number, number>()
        for (const v of items) cnt.set(v, (cnt.get(v) ?? 0) + 1)
        let best = -1
        for (let i = items.length - 1; i >= 0; i--) {
            if (best < 0 || cnt.get(items[i])! > cnt.get(items[best])!) best = i
        }
        out.push(items[best])
        items.splice(best, 1)
    }
    return out
}

function run(make: () => FS, ops: (number | null)[]): number[] {
    const s = make(), out: number[] = []
    for (const op of ops) {
        if (op === null) out.push(s.pop())
        else s.push(op)
    }
    return out
}

// null là một lần pop
const P = null
const handCases: [(number | null)[], number[]][] = [
    [[4, 7, 4, 9, 7, 4, P, P, P, P, P, P], [4, 7, 4, 9, 7, 4]],
    [[1, 1, P, 2, P, P], [1, 2, 1]],
    [[5, 5, 5, P, P, P], [5, 5, 5]],
    [[0, 1_000_000_000, 0, P, P, P], [0, 1_000_000_000, 0]],
]

let seed = 895
function rnd(n: number): number {
    seed = (Math.imul(seed, 1103515245) + 12345) >>> 0
    return (seed >>> 8) % n
}

let ok = 0, total = 0
for (const [ops, want] of handCases) {
    total++
    if (makers.every(([, mk]) => JSON.stringify(run(mk, ops)) === JSON.stringify(want))) ok++
    else console.log("sai ở ca viết tay", total)
}
for (let t = 0; t < 10; t++) {
    const ops: (number | null)[] = []
    let size = 0
    for (let i = 0; i < 2000; i++) {
        if (size > 0 && rnd(10) < 4) { ops.push(P); size-- }
        else { ops.push(rnd(6)); size++ }
    }
    const want = JSON.stringify(reference(ops))
    total++
    if (makers.every(([, mk]) => JSON.stringify(run(mk, ops)) === want)) ok++
    else console.log("sai ở ca ngẫu nhiên", t)
}

// Đo: n lần push (nửa đầu toàn số 0, nửa sau toàn số khác nhau) rồi n lần pop.
// Lúc đầu số 0 có tần suất cao nhất nhưng nằm dưới đáy, nên cách quét phải đi qua nửa trên mỗi lần.
for (const n of [10_000, 20_000]) {
    const parts: string[] = []
    for (const [name, mk] of makers) {
        const s = mk()
        const t0 = performance.now()
        for (let i = 0; i < n; i++) s.push(i < n / 2 ? 0 : i)
        for (let i = 0; i < n; i++) s.pop()
        parts.push(`${name} ${(performance.now() - t0).toFixed(1)} ms`)
    }
    console.log(`${2 * n} lời gọi: ${parts.join("; ")}`)
}

console.log(`${ok}/${total} ca đúng`)
