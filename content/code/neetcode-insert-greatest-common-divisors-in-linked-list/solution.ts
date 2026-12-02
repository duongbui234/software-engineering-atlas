class ListNode {
  val: number
  next: ListNode | null

  constructor(val: number, next: ListNode | null = null) {
    this.val = val
    this.next = next
  }
}

// BEGIN SOLUTION
function gcdByTrial(a: number, b: number): number {
  let divisor = Math.min(a, b)
  while (a % divisor !== 0 || b % divisor !== 0) divisor--
  return divisor
}

function gcdEuclid(a: number, b: number): number {
  while (b !== 0) {
    const remainder = a % b
    a = b
    b = remainder
  }
  return a
}

function insertGcds(head: ListNode, gcd = gcdEuclid): ListNode {
  let current = head
  while (current.next) {
    const right = current.next
    current.next = new ListNode(gcd(current.val, right.val), right)
    current = right
  }
  return head
}
// END SOLUTION

const large = Array.from({ length: 5000 }, (_, i) => (i % 2 === 0 ? 610 : 987))
const cases: [number[], number[]][] = [
  [
    [20, 12, 9],
    [20, 4, 12, 3, 9],
  ],
  [
    [15, 35, 11],
    [15, 5, 35, 1, 11],
  ],
  [
    [8, 8, 8],
    [8, 8, 8, 8, 8],
  ],
  [
    [1, 1000],
    [1, 1, 1000],
  ],
  [[23], [23]],
  [large, large.flatMap((val, i) => (i + 1 < large.length ? [val, 1] : [val]))],
]
for (const [values, expected] of cases) {
  for (const gcd of [gcdByTrial, gcdEuclid]) {
    const originals = values.map((val) => new ListNode(val))
    for (let i = 0; i + 1 < originals.length; i++) originals[i].next = originals[i + 1]
    let node: ListNode | null = insertGcds(originals[0], gcd)
    for (const [i, value] of expected.entries()) {
      if (!node || node.val !== value || (i % 2 === 0 && node !== originals[i / 2])) {
        throw new Error(gcd.name)
      }
      node = node.next
    }
    if (node) throw new Error("Unexpected suffix")
  }
}
console.log(`${cases.length}/${cases.length} ca đúng`)
