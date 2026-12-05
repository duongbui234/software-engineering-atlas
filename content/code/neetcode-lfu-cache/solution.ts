// BEGIN SOLUTION
// Cách 1: mỗi key nhớ tần suất và lần dùng cuối; đầy thì quét tìm nạn nhân.
class ScanLFU {
  private entries = new Map<number, { value: number; freq: number; tick: number }>()
  private clock = 0
  private capacity: number

  constructor(capacity: number) {
    this.capacity = capacity
  }

  get(key: number): number {
    const e = this.entries.get(key)
    if (!e) return -1
    e.freq++
    e.tick = ++this.clock
    return e.value
  }

  put(key: number, value: number): void {
    const e = this.entries.get(key)
    if (e) {
      e.value = value
      e.freq++
      e.tick = ++this.clock
      return
    }
    if (this.entries.size === this.capacity) {
      let victim = -1
      let best = { freq: Infinity, tick: Infinity }
      for (const [k, c] of this.entries) {
        if (c.freq < best.freq || (c.freq === best.freq && c.tick < best.tick)) {
          victim = k
          best = c
        }
      }
      this.entries.delete(victim)
    }
    this.entries.set(key, { value, freq: 1, tick: ++this.clock })
  }
}

// Cách 2: mỗi tần suất một danh sách hai chiều (mới dùng ở đầu), cộng minFreq.
class Node {
  freq = 1
  prev: Node = this
  next: Node = this
  key: number
  value: number
  constructor(key: number, value: number) {
    this.key = key
    this.value = value
  }
}

class Bucket {
  head = new Node(0, 0) // nút canh: head.next mới nhất, head.prev cũ nhất
  size = 0
  pushFront(node: Node): void {
    node.next = this.head.next
    node.prev = this.head
    this.head.next.prev = node
    this.head.next = node
    this.size++
  }
  remove(node: Node): void {
    node.prev.next = node.next
    node.next.prev = node.prev
    this.size--
  }
  oldest(): Node {
    return this.head.prev
  }
}

class LFUCache {
  private nodes = new Map<number, Node>()
  private buckets = new Map<number, Bucket>()
  private minFreq = 0
  private capacity: number

  constructor(capacity: number) {
    this.capacity = capacity
  }

  private bucket(freq: number): Bucket {
    let b = this.buckets.get(freq)
    if (!b) this.buckets.set(freq, (b = new Bucket()))
    return b
  }

  private touch(node: Node): void {
    const from = this.buckets.get(node.freq)!
    from.remove(node)
    if (from.size === 0) {
      this.buckets.delete(node.freq)
      if (this.minFreq === node.freq) this.minFreq++
    }
    node.freq++
    this.bucket(node.freq).pushFront(node)
  }

  get(key: number): number {
    const node = this.nodes.get(key)
    if (!node) return -1
    this.touch(node)
    return node.value
  }

  put(key: number, value: number): void {
    const node = this.nodes.get(key)
    if (node) {
      node.value = value
      this.touch(node)
      return
    }
    if (this.nodes.size === this.capacity) {
      const b = this.buckets.get(this.minFreq)!
      const victim = b.oldest()
      b.remove(victim)
      if (b.size === 0) this.buckets.delete(this.minFreq)
      this.nodes.delete(victim.key)
    }
    const fresh = new Node(key, value)
    this.nodes.set(key, fresh)
    this.bucket(1).pushFront(fresh)
    this.minFreq = 1
  }
}
// END SOLUTION

// Mỗi thao tác: [0, key, value] là put, [1, key, kỳ vọng] là get.
type Op = [number, number, number]
const cases: [number, Op[]][] = [
  [3, [[0, 1, 10], [0, 2, 20], [0, 3, 30], [1, 1, 10], [1, 2, 20], [0, 4, 40], [1, 3, -1],
       [0, 2, 25], [0, 5, 50], [1, 4, -1], [1, 2, 25], [1, 5, 50], [1, 1, 10]]],
  [1, [[0, 1, 1], [0, 2, 2], [1, 1, -1], [1, 2, 2], [0, 3, 3], [1, 2, -1], [1, 3, 3]]],
  [2, [[0, 1, 1], [0, 2, 2], [1, 2, 2], [1, 1, 1], [0, 3, 3], [1, 2, -1], [1, 1, 1], [1, 3, 3]]],
  [2, [[0, 1, 1], [0, 2, 2], [0, 1, 100], [0, 2, 200], [1, 1, 100], [1, 2, 200]]],
  [2, [[0, 1, 1], [1, 1, 1], [1, 1, 1], [0, 2, 2], [1, 2, 2], [0, 3, 3], [0, 4, 4],
       [1, 3, -1], [1, 4, 4], [1, 1, 1], [1, 2, -1]]],
]

let ok = 0
for (const [cap, ops] of cases) {
  const caches = [new ScanLFU(cap), new LFUCache(cap)]
  let good = true
  for (const [kind, key, x] of ops) {
    for (const c of caches) {
      if (kind === 0) c.put(key, x)
      else if (c.get(key) !== x) good = false
    }
  }
  if (good) ok++
}

// Ca ngẫu nhiên: hai cách phải trả cùng kết quả (MINSTD, seed 42).
let seed = 42
const next = () => (seed = (seed * 48271) % 2147483647)
let same = true
for (let cap = 1; cap <= 4; cap++) {
  const a = new ScanLFU(cap)
  const b = new LFUCache(cap)
  for (let i = 0; i < 500; i++) {
    const key = next() % 8
    const r = next()
    if (r % 2 === 0) {
      if (a.get(key) !== b.get(key)) same = false
    } else {
      a.put(key, r % 1000)
      b.put(key, r % 1000)
    }
  }
}
if (same) ok++
console.log(`${ok}/${cases.length + 1} ca đúng`)
