---
title: "Reverse Linked List II"
description: "Reverse a single linked list segment with a dummy node and moves to the front of the segment."
date: 2026-12-02
tags: [algorithms, neetcode, linked-list]
type: problem
level: intermediate
draft: false
lc: 92
lang: en
sources:
  - https://leetcode.com/problems/reverse-linked-list-ii/
  - https://doc.rust-lang.org/std/option/enum.Option.html#method.take
---

> [!tldr] Quick read
> - Reverse **the nodes themselves** from `left` to `right` (numbered from 1), preserving the order of both outside segments.
> - Collecting references in an array and reconnecting them is easy to check and uses O(n) space. A dummy node and repeated moves to the front of the segment use O(1) auxiliary space.
> - The node originally at `left` always ends the reversed part. Each iteration takes the node directly after that tail and moves it to the front of the segment.

> [!info] Context
> LeetCode 92 belongs to [[en/posts/2026-11-24-neetcode-linked-list|station LINK-01: Linked List Pointers]] on the **NeetCode Linked Structures line**. The anchor [[en/problems/reverse-linked-list|Reverse Linked List]] flips the entire list. This time I flip one segment and preserve the links at both boundaries.

> [!abstract]- Quick glossary for this post (click to open)
> - The **prefix and suffix** are the nodes before and after the segment to reverse.
> - A **dummy node** sits ahead of `head` so a segment starting at position 1 still has a predecessor. See [[en/concepts/dummy-node|Dummy Node]].
> - **Node identity** means the particular node a variable points to. Two nodes with equal values are still separate nodes.

## Picture it first: reversing a few train cars

I leave the front and rear of the train in place and move each next car in the chosen stretch to the front of that stretch. The coupling right before the stretch is where the moved car goes.

| Everyday life | Concept |
|---|---|
| Coupling just before the segment | `before.next` |
| The first car in the segment, which ends up last | `tail` |
| Car taken from right after `tail` | `moved` |
| Cars remaining after the stretch | Suffix |

## The problem: reversing the inclusive range [left, right]

The singly linked list has 1 through 500 nodes, each with a value in [−500, 500]. Given `1 ≤ left ≤ right ≤ n`, return the head after reversing the order of the nodes within the range. For instance, `[9, 2, 7, 5, 8]` with `left = 2` and `right = 4` becomes `[9, 5, 7, 2, 8]`. If the range starts at position 1, the result may have a different head.

## How it works

### Using an array of references

Follow `next` from beginning to end and collect the nodes in an array. Reverse the half-open array range `[left - 1, right)`, then reconnect the nodes in their new order, setting the tail's next link to `null`. The array holds every node while the links are updated. This preserves node identity and gives me a simple reference solution. It reads the entire list and costs O(n) time and O(n) auxiliary space.

### Moving one node at a time to the front

Let `before` be the node immediately before the segment and `tail` be the original node at `left`. In the example, `before` is 9 and `tail` stays at 2. Move 7 directly after 9, then do the same with 5.

```mermaid
flowchart TB
  A["Start<br/>9 → 2 → 7 → 5 → 8"]
  B["Move 7 before 2<br/>9 → 7 → 2 → 5 → 8"]
  C["Move 5 to the front<br/>9 → 5 → 7 → 2 → 8"]
  A --> B --> C
```

Each iteration saves `moved = tail.next`, makes `tail.next` bypass `moved`, then inserts `moved` right after `before`. After k moves, the first k + 1 nodes of the segment are reversed. `tail` is at the end of that part and `tail.next` points to the unprocessed nodes. The next iteration extends the reversed part by exactly one node. After `right - left` moves, `tail.next` points to the suffix, including when the suffix is empty.

The traversal only needs to reach position `right`, so it takes O(right) time, at most O(n), and O(1) auxiliary space. In Rust, `Option<Box<ListNode>>` owns the next node. I use `take()` to detach, reverse the boxes, then walk the reversed segment once more to reconnect the suffix. The Rust version also takes O(right) time and O(1) auxiliary space.

On a 500-node list, when reversing positions 2–4, the JavaScript array version read/wrote an original node's `next` field 500/500 times, while the move-to-front version did so 7/6 times. I counted accesses through getters and setters and excluded the dummy node and list setup.

## Runnable example

[TypeScript](../code/neetcode-reverse-linked-list-ii/solution.ts) · [Python](../code/neetcode-reverse-linked-list-ii/solution.py) · [Go](../code/neetcode-reverse-linked-list-ii/solution.go) · [Java](../code/neetcode-reverse-linked-list-ii/solution.java) · [JavaScript](../code/neetcode-reverse-linked-list-ii/solution.js) · [PHP](../code/neetcode-reverse-linked-list-ii/solution.php) · [Rust](../code/neetcode-reverse-linked-list-ii/solution.rs)

Each file runs both versions on six cases, covering an interior range, a range touching either end, a full reversal with equal values, a one-node range and a 500-node list. Every case checks node identities, values and where the list ends.

```ts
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
```

```python
def reverse_with_array(head, left, right):
    nodes = []
    node = head
    while node is not None:
        nodes.append(node)
        node = node.next
    a, b = left - 1, right - 1
    while a < b:
        nodes[a], nodes[b] = nodes[b], nodes[a]
        a, b = a + 1, b - 1
    for i, node in enumerate(nodes):
        node.next = nodes[i + 1] if i + 1 < len(nodes) else None
    return nodes[0]


def reverse_between(head, left, right):
    dummy = ListNode(0, head)
    before = dummy
    for _ in range(left - 1):
        before = before.next
    tail = before.next
    for _ in range(right - left):
        moved = tail.next
        tail.next = moved.next
        moved.next = before.next
        before.next = moved
    return dummy.next
```

```go
func reverseWithArray(head *ListNode, left, right int) *ListNode {
	nodes := []*ListNode{}
	for node := head; node != nil; node = node.Next {
		nodes = append(nodes, node)
	}
	for a, b := left-1, right-1; a < b; a, b = a+1, b-1 {
		nodes[a], nodes[b] = nodes[b], nodes[a]
	}
	for i := 0; i+1 < len(nodes); i++ {
		nodes[i].Next = nodes[i+1]
	}
	nodes[len(nodes)-1].Next = nil
	return nodes[0]
}

func reverseBetween(head *ListNode, left, right int) *ListNode {
	dummy := ListNode{Next: head}
	before := &dummy
	for pos := 1; pos < left; pos++ {
		before = before.Next
	}
	tail := before.Next
	for pos := left; pos < right; pos++ {
		moved := tail.Next
		tail.Next = moved.Next
		moved.Next = before.Next
		before.Next = moved
	}
	return dummy.Next
}

```

```java
static ListNode reverseWithArray(ListNode head, int left, int right) {
    var nodes = new ArrayList<ListNode>();
    for (var node = head; node != null; node = node.next) nodes.add(node);
    for (int a = left - 1, b = right - 1; a < b; a++, b--) {
        Collections.swap(nodes, a, b);
    }
    for (int i = 0; i + 1 < nodes.size(); i++) nodes.get(i).next = nodes.get(i + 1);
    nodes.getLast().next = null;
    return nodes.getFirst();
}

static ListNode reverseBetween(ListNode head, int left, int right) {
    var dummy = new ListNode(0, head);
    var before = dummy;
    for (int pos = 1; pos < left; pos++) before = before.next;
    var tail = before.next;
    for (int pos = left; pos < right; pos++) {
        var moved = tail.next;
        tail.next = moved.next;
        moved.next = before.next;
        before.next = moved;
    }
    return dummy.next;
}
```

```javascript
function reverseWithArray(head, left, right) {
  const nodes = []
  for (let node = head; node; node = node.next) nodes.push(node)
  for (let a = left - 1, b = right - 1; a < b; a++, b--) {
    ;[nodes[a], nodes[b]] = [nodes[b], nodes[a]]
  }
  for (let i = 0; i < nodes.length; i++) nodes[i].next = nodes[i + 1] ?? null
  return nodes[0]
}

function reverseBetween(head, left, right) {
  const dummy = new ListNode(0, head)
  let before = dummy
  for (let pos = 1; pos < left; pos++) before = before.next
  const tail = before.next
  for (let pos = left; pos < right; pos++) {
    const moved = tail.next
    tail.next = moved.next
    moved.next = before.next
    before.next = moved
  }
  return dummy.next
}
```

```php
function reverseWithArray(ListNode $head, int $left, int $right): ListNode {
    $nodes = [];
    for ($node = $head; $node !== null; $node = $node->next) $nodes[] = $node;
    for ($a = $left - 1, $b = $right - 1; $a < $b; $a++, $b--) {
        [$nodes[$a], $nodes[$b]] = [$nodes[$b], $nodes[$a]];
    }
    foreach ($nodes as $i => $node) $node->next = $nodes[$i + 1] ?? null;
    return $nodes[0];
}

function reverseBetween(ListNode $head, int $left, int $right): ListNode {
    $dummy = new ListNode(0, $head);
    $before = $dummy;
    for ($pos = 1; $pos < $left; $pos++) $before = $before->next;
    $tail = $before->next;
    for ($pos = $left; $pos < $right; $pos++) {
        $moved = $tail->next;
        $tail->next = $moved->next;
        $moved->next = $before->next;
        $before->next = $moved;
    }
    return $dummy->next;
}
```

```rust
fn reverse_with_array(mut head: Link, left: usize, right: usize) -> Link {
    let mut nodes = Vec::new();
    while let Some(mut node) = head {
        head = node.next.take();
        nodes.push(node);
    }
    nodes[left - 1..right].reverse();
    for mut node in nodes.into_iter().rev() {
        node.next = head;
        head = Some(node);
    }
    head
}

fn reverse_between(mut head: Link, left: usize, right: usize) -> Link {
    let mut before = &mut head;
    for _ in 1..left {
        before = &mut before.as_mut().unwrap().next;
    }
    let mut rest = before.take();
    let mut reversed = None;
    for _ in left..=right {
        let mut node = rest.take().unwrap();
        rest = node.next.take();
        node.next = reversed;
        reversed = Some(node);
    }
    *before = reversed;
    for _ in left..=right {
        before = &mut before.as_mut().unwrap().next;
    }
    *before = rest;
    head
}
```

```text
6/6 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

## Misconceptions and common traps

- **Mixing up indices.** The input counts from 1. The array range `[left - 1, right)` still contains the node at position `right`.
- **Swapping values instead of links.** A list with two equal values can show the right numbers even when the nodes are misplaced. The tests compare objects or node addresses.
- **Losing a link or creating a cycle.** Remove `moved` from after `tail` before pointing `moved.next` back to the front of the segment. Return `dummy.next` to recover the new head when `left = 1`.
- **Reading an empty reference.** The TypeScript `!` operator relies on the problem's bounds and the iteration count. Java needs the same assignment order. Go needs a `*ListNode` pointer, because mutating a copied struct only changes the copy.
- **Changing the representation in Rust.** Assigning straight into `next` can drop the currently owned sublist. `take()` transfers ownership to a variable before assigning the link slot again.

## Self-check questions

> [!question]- Why does `tail` stay in place across iterations?
> Each iteration puts a node taken directly after `tail` in front of the entire reversed part. `tail` still ends that part.

> [!question]- What does the move-to-front approach do when `left = right`?
> The loop runs zero times. The list stays as it was and `dummy.next` is still its head.

> [!question]- When do I have to reconnect the suffix separately?
> When the algorithm detaches the segment to reverse it, as in Rust. Moving nodes to the front updates `tail.next` on each iteration, so the suffix ends up just after `tail`.

## References

- [Reverse Linked List II (LeetCode 92)](https://leetcode.com/problems/reverse-linked-list-ii/)
- [Rust `Option::take`](https://doc.rust-lang.org/std/option/enum.Option.html#method.take)
