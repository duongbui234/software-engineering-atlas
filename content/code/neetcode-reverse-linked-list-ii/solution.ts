class ListNode {
  val: number
  next: ListNode | null

  constructor(val: number, next: ListNode | null = null) {
    this.val = val
    this.next = next
  }
}

// BEGIN SOLUTION
function reverseWithArray(head: ListNode, left: number, right: number): ListNode {
  const nodes: ListNode[] = []
  for (let node: ListNode | null = head; node; node = node.next) nodes.push(node)
  for (let a = left - 1, b = right - 1; a < b; a++, b--) {
    ;[nodes[a], nodes[b]] = [nodes[b], nodes[a]]
  }
  for (let i = 0; i < nodes.length; i++) nodes[i].next = nodes[i + 1] ?? null
  return nodes[0]
}

function reverseBetween(head: ListNode, left: number, right: number): ListNode {
  const dummy = new ListNode(0, head)
  let before = dummy
  for (let pos = 1; pos < left; pos++) before = before.next!
  const tail = before.next!
  for (let pos = left; pos < right; pos++) {
    const moved = tail.next!
    tail.next = moved.next
    moved.next = before.next
    before.next = moved
  }
  return dummy.next!
}
// END SOLUTION

function nodesFrom(values: number[]): ListNode[] {
  const nodes = values.map((value) => new ListNode(value))
  for (let i = 0; i + 1 < nodes.length; i++) nodes[i].next = nodes[i + 1]
  return nodes
}

const cases: [number[], number, number, number[]][] = [
  [[9, 2, 7, 5, 8], 2, 4, [9, 5, 7, 2, 8]],
  [[4, -2, 9, 6], 1, 3, [9, -2, 4, 6]],
  [[6, 3, 8, 2], 3, 4, [6, 3, 2, 8]],
  [[5, 5, -4], 1, 3, [-4, 5, 5]],
  [[-6], 1, 1, [-6]],
  [
    Array.from({ length: 500 }, (_, i) => i - 250),
    2,
    499,
    [-250, ...Array.from({ length: 498 }, (_, i) => 248 - i), 249],
  ],
]

for (const [values, left, right, expected] of cases) {
  for (const solve of [reverseWithArray, reverseBetween]) {
    const nodes = nodesFrom(values)
    const order = [
      ...nodes.slice(0, left - 1),
      ...nodes.slice(left - 1, right).reverse(),
      ...nodes.slice(right),
    ]
    let node: ListNode | null = solve(nodes[0], left, right)
    for (const [i, value] of expected.entries()) {
      if (node !== order[i] || node.val !== value) throw new Error(solve.name)
      node = node.next
    }
    if (node) throw new Error("Unexpected suffix")
  }
}
console.log(`${cases.length}/${cases.length} ca đúng`)
