import { strictEqual } from "node:assert/strict"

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

type Meeting = [start: number, end: number]
type Booking = { end: number; room: number }

function mostUsed(counts: number[]): number {
  let best = 0
  for (let room = 1; room < counts.length; room++) {
    if (counts[room] > counts[best]) best = room
  }
  return best
}

function scanRooms(n: number, meetings: Meeting[]): number {
  const finish = Array(n).fill(0)
  const counts = Array(n).fill(0)
  for (const [start, end] of meetings.slice().sort((a, b) => a[0] - b[0])) {
    let best = 0
    for (let room = 0; room < n; room++) {
      if (finish[room] <= start) {
        best = room
        break
      }
      if (finish[room] < finish[best]) best = room
    }
    finish[best] = Math.max(start, finish[best]) + (end - start)
    counts[best]++
  }
  return mostUsed(counts)
}

function heapRooms(n: number, meetings: Meeting[]): number {
  const free = new MinHeap<number>((a, b) => a < b)
  const busy = new MinHeap<Booking>((a, b) => a.end < b.end || (a.end === b.end && a.room < b.room))
  for (let room = 0; room < n; room++) free.push(room)
  const counts = Array(n).fill(0)
  for (const [start, end] of meetings.slice().sort((a, b) => a[0] - b[0])) {
    let booking = busy.peek()
    while (booking !== undefined && booking.end <= start) {
      free.push(busy.pop().room)
      booking = busy.peek()
    }
    let room: number
    let finish = end
    if (free.peek() !== undefined) {
      room = free.pop()
    } else {
      const booking = busy.pop()
      room = booking.room
      finish = booking.end + (end - start)
    }
    busy.push({ end: finish, room })
    counts[room]++
  }
  return mostUsed(counts)
}

const longQueue: Meeting[] = Array.from({ length: 11_000 }, (_, s) => [
  s,
  s + (s === 0 ? 500_000 : 400_000),
])
const cases: [number, Meeting[], number][] = [
  [
    1,
    [
      [4, 6],
      [1, 3],
    ],
    0,
  ],
  [
    2,
    [
      [9, 19],
      [11, 17],
      [17, 18],
      [19, 32],
    ],
    0,
  ],
  [
    2,
    [
      [0, 12],
      [3, 6],
      [4, 9],
      [18, 19],
    ],
    0,
  ],
  [
    2,
    [
      [5, 18],
      [0, 13],
      [4, 11],
      [3, 6],
    ],
    0,
  ],
  [
    2,
    [
      [0, 15],
      [1, 3],
      [2, 4],
      [4, 6],
    ],
    1,
  ],
  [2, longQueue, 0],
]

for (const [rooms, meetings, expected] of cases) {
  strictEqual(scanRooms(rooms, meetings), expected)
  strictEqual(heapRooms(rooms, meetings), expected)
}
console.log(`${cases.length}/${cases.length} ca đúng`)
