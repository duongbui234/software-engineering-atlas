import { deepStrictEqual } from "node:assert/strict"

class MinHeap<T> {
  private data: T[] = []
  private before: (a: T, b: T) => boolean

  constructor(before: (a: T, b: T) => boolean) {
    this.before = before
  }

  peek(): T | undefined {
    return this.data[0]
  }

  push(value: T): void {
    const a = this.data
    let i = a.length
    a.push(value)
    while (i > 0) {
      const parent = Math.floor((i - 1) / 2)
      if (!this.before(a[i], a[parent])) break
      ;[a[i], a[parent]] = [a[parent], a[i]]
      i = parent
    }
  }

  pop(): T {
    const a = this.data
    const first = a[0]
    const last = a.pop()!
    if (a.length === 0) return first
    a[0] = last
    let i = 0
    while (2 * i + 1 < a.length) {
      const left = 2 * i + 1
      const right = left + 1
      const child = right < a.length && this.before(a[right], a[left]) ? right : left
      if (!this.before(a[child], a[i])) break
      ;[a[i], a[child]] = [a[child], a[i]]
      i = child
    }
    return first
  }
}

type Task = [enqueue: number, duration: number]

function scanOrder(tasks: Task[]): number[] {
  const done = new Set<number>()
  const order = []
  let now = 0
  while (order.length < tasks.length) {
    let best = -1
    let nextArrival = Infinity
    for (let id = 0; id < tasks.length; id++) {
      if (done.has(id)) continue
      const [enqueue, duration] = tasks[id]
      if (enqueue > now) {
        nextArrival = Math.min(nextArrival, enqueue)
      } else if (best < 0 || duration < tasks[best][1]) {
        best = id
      }
    }
    if (best < 0) {
      now = nextArrival
      continue
    }
    now += tasks[best][1]
    done.add(best)
    order.push(best)
  }
  return order
}

function heapOrder(tasks: Task[]): number[] {
  const arrivals = tasks.map(([enqueue, duration], id) => ({ enqueue, duration, id }))
  arrivals.sort((a, b) => a.enqueue - b.enqueue)
  const ready = new MinHeap<(typeof arrivals)[number]>(
    (a, b) => a.duration < b.duration || (a.duration === b.duration && a.id < b.id),
  )
  const order = []
  let now = 0
  let next = 0
  while (order.length < tasks.length) {
    if (ready.peek() === undefined) now = Math.max(now, arrivals[next].enqueue)
    while (next < arrivals.length && arrivals[next].enqueue <= now) {
      ready.push(arrivals[next++])
    }
    const task = ready.pop()
    order.push(task.id)
    now += task.duration
  }
  return order
}

const cases: [Task[], number[]][] = [
  [[[4, 6]], [0]],
  [
    [
      [8, 2],
      [1, 3],
      [1, 3],
      [4, 1],
      [3, 4],
    ],
    [1, 3, 2, 0, 4],
  ],
  [
    [
      [2, 5],
      [3, 1],
      [7, 1],
      [1, 1],
    ],
    [3, 0, 1, 2],
  ],
  [
    [
      [50, 1],
      [1, 1],
      [20, 2],
    ],
    [1, 2, 0],
  ],
  [
    [
      [1, 1_000_000_000],
      [2, 1_000_000_000],
      [3, 1_000_000_000],
      [1_000_000_000, 1],
    ],
    [0, 3, 1, 2],
  ],
  [
    [
      [6, 4],
      [6, 2],
      [6, 2],
      [6, 1],
    ],
    [3, 1, 2, 0],
  ],
]

for (const [tasks, expected] of cases) {
  deepStrictEqual(scanOrder(tasks), expected)
  deepStrictEqual(heapOrder(tasks), expected)
}
console.log(`${cases.length}/${cases.length} ca đúng`)
