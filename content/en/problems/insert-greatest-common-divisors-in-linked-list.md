---
title: "Insert Greatest Common Divisors in Linked List"
description: "Find greatest common divisors with Euclid’s algorithm and insert one node in each original gap."
date: 2026-12-02
tags: [algorithms, neetcode, linked-list]
type: problem
level: intermediate
draft: false
lc: 2807
lang: en
sources:
  - https://leetcode.com/problems/insert-greatest-common-divisors-in-linked-list/
  - https://mathcs.clarku.edu/~djoyce/java/elements/bookVII/propVII2.html
  - https://doc.rust-lang.org/std/option/enum.Option.html
---

> [!tldr] Quick read
> - Insert exactly one node in each gap between **original** nodes, carrying the greatest common divisor of their values.
> - Save the right node before changing `next`. After insertion, move straight to that saved right node.
> - The [[en/concepts/euclidean-algorithm|Euclidean algorithm]] reduces the work per pair from O(V) to O(1 + log V), where V is the largest input value.

> [!info] Context
> LeetCode 2807 belongs to [[en/posts/2026-11-24-neetcode-linked-list|station LINK-01: Linked List Pointers]] on the **NeetCode Linked Structures line**. I handle two jobs separately: choosing the value of a new node and splicing it into the gap while preserving the next pair.

> [!abstract]- Quick glossary for this post (click to open)
> - The **GCD** (greatest common divisor) is the largest positive integer dividing both numbers, for example `gcd(20, 12) = 4`.
> - The **remainder** `a % b` is what is left after integer division of a by b.
> - An **original node** is a node in the starting list. An inserted node only appears in the result.

## Picture it first: fitting couplers between train cars

Each pair of original cars needs a new coupling sized to fit both. I remember the car on the right, install the coupling, then move directly to that car to work on the next gap.

| Everyday life | Concept |
|---|---|
| Car I'm next to | `current` |
| Next car I remembered | `right` |
| New coupling between the cars | Node with `gcd(current.val, right.val)` |
| Step to the right car | `current = right` |

## The problem: insert only between original nodes

The singly linked list has 1 to 5,000 nodes, each an integer from 1 to 1,000. For every originally adjacent pair, insert a node with the GCD of that pair. Keep the original nodes in order and return the head. For `[20, 12, 9]`, the result is `[20, 4, 12, 3, 9]`. A one-node list has no gaps.

## How it works

### Save the right node, then insert

Suppose `current` is an original node and every gap before it has been filled. Save `right = current.next`. Point `current.next` at a new node whose `next` points to `right`. Move `current` to `right` so the invariant holds for the next pair. When `current.next` is empty, all `n - 1` gaps are filled.

```mermaid
flowchart TB
  A["Start: 20 → 12 → 9"]
  B["Save 12<br/>Insert GCD 4"]
  C["20 → 4 → 12 → 9<br/>Continue from 12"]
  D["Insert GCD 3<br/>20 → 4 → 12 → 3 → 9"]
  A --> B --> C --> D
```

### From trial division to Euclid

The reference implementation tries candidates starting at `min(a, b)` and counting down. The first candidate dividing both numbers is the largest because we visit candidates in descending order. This takes up to O(V) trials per pair.

Euclid replaces `(a, b)` with `(b, a % b)`. The common divisors stay the same: if d divides a and b, it divides `a - q × b`. If d divides b and that remainder, it also divides `q × b + remainder`, which is a. The remainders decrease and stay nonnegative, so when b reaches 0, a is the GCD. The second operand at least halves in at most two steps. If the first remainder exceeds half of b, the next remainder is b minus that first remainder. Each pair therefore takes O(1 + log V) steps.

The whole list takes O(nV) with trial division or O(n(1 + log V)) with Euclid. Both use O(1) auxiliary space outside the `n - 1` required output nodes. On 5,000 nodes alternating between 610 and 987, the JavaScript implementation recorded 3,049,390 candidate trials and 72,486 remainder iterations. These are two operation counts rather than elapsed milliseconds.

## Runnable example

[TypeScript](../code/neetcode-insert-greatest-common-divisors-in-linked-list/solution.ts) · [Python](../code/neetcode-insert-greatest-common-divisors-in-linked-list/solution.py) · [Go](../code/neetcode-insert-greatest-common-divisors-in-linked-list/solution.go) · [Java](../code/neetcode-insert-greatest-common-divisors-in-linked-list/solution.java) · [JavaScript](../code/neetcode-insert-greatest-common-divisors-in-linked-list/solution.js) · [PHP](../code/neetcode-insert-greatest-common-divisors-in-linked-list/solution.php) · [Rust](../code/neetcode-insert-greatest-common-divisors-in-linked-list/solution.rs)

Each file runs both GCD implementations on six cases, covering a GCD larger than 1, a coprime pair, repeated values, the pair 1 and 1,000, a one-node list and a 5,000-node list. The cases also check the identity of the original nodes at even zero-based positions and the end of the result.

```ts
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
```

```python
def gcd_by_trial(a, b):
    divisor = min(a, b)
    while a % divisor != 0 or b % divisor != 0:
        divisor -= 1
    return divisor


def gcd_euclid(a, b):
    while b != 0:
        a, b = b, a % b
    return a


def insert_gcds(head, gcd=gcd_euclid):
    current = head
    while current.next is not None:
        right = current.next
        current.next = ListNode(gcd(current.val, right.val), right)
        current = right
    return head
```

```go
func gcdByTrial(a, b int) int {
	divisor := min(a, b)
	for a%divisor != 0 || b%divisor != 0 {
		divisor--
	}
	return divisor
}

func gcdEuclid(a, b int) int {
	for b != 0 {
		a, b = b, a%b
	}
	return a
}

func insertGCDs(head *ListNode, gcd func(int, int) int) *ListNode {
	for current := head; current.Next != nil; {
		right := current.Next
		current.Next = &ListNode{Val: gcd(current.Val, right.Val), Next: right}
		current = right
	}
	return head
}

```

```java
static int gcdByTrial(int a, int b) {
    int divisor = Math.min(a, b);
    while (a % divisor != 0 || b % divisor != 0) divisor--;
    return divisor;
}

static int gcdEuclid(int a, int b) {
    while (b != 0) {
        int remainder = a % b;
        a = b;
        b = remainder;
    }
    return a;
}

static ListNode insertGcds(ListNode head, IntBinaryOperator gcd) {
    for (var current = head; current.next != null; ) {
        var right = current.next;
        current.next = new ListNode(gcd.applyAsInt(current.val, right.val), right);
        current = right;
    }
    return head;
}
```

```javascript
function gcdByTrial(a, b) {
  let divisor = Math.min(a, b)
  while (a % divisor !== 0 || b % divisor !== 0) divisor--
  return divisor
}

function gcdEuclid(a, b) {
  while (b !== 0) {
    const remainder = a % b
    a = b
    b = remainder
  }
  return a
}

function insertGcds(head, gcd = gcdEuclid) {
  let current = head
  while (current.next) {
    const right = current.next
    current.next = new ListNode(gcd(current.val, right.val), right)
    current = right
  }
  return head
}
```

```php
function gcdByTrial(int $a, int $b): int {
    $divisor = min($a, $b);
    while ($a % $divisor !== 0 || $b % $divisor !== 0) $divisor--;
    return $divisor;
}

function gcdEuclid(int $a, int $b): int {
    while ($b !== 0) {
        $remainder = $a % $b;
        $a = $b;
        $b = $remainder;
    }
    return $a;
}

function insertGcds(ListNode $head, callable $gcd): ListNode {
    $current = $head;
    while ($current->next !== null) {
        $right = $current->next;
        $current->next = new ListNode($gcd($current->val, $right->val), $right);
        $current = $right;
    }
    return $head;
}
```

```rust
fn gcd_by_trial(a: i32, b: i32) -> i32 {
    let mut divisor = a.min(b);
    while a % divisor != 0 || b % divisor != 0 {
        divisor -= 1;
    }
    divisor
}

fn gcd_euclid(mut a: i32, mut b: i32) -> i32 {
    while b != 0 {
        (a, b) = (b, a % b);
    }
    a
}

fn insert_gcds(mut head: Link, gcd: fn(i32, i32) -> i32) -> Link {
    let mut cursor = &mut head;
    while let Some(current) = cursor {
        let Some(right) = current.next.take() else {
            break;
        };
        let inserted = current.next.insert(Box::new(ListNode {
            val: gcd(current.val, right.val),
            next: Some(right),
        }));
        cursor = &mut inserted.next;
    }
    head
}
```

```text
6/6 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

## Misconceptions and common traps

- **Stepping onto the inserted node.** After assigning `current.next`, setting `current = current.next` would process a pair outside the problem. Advance to the saved `right`.
- **Identifying original nodes by value.** The inserted node can match both neighbors. Distinguish nodes by their role in the traversal or by identity.
- **Taking a remainder modulo zero.** The Euclid loop checks `b != 0` before taking the remainder. Positive input ensures trial division stops at 1 or earlier.
- **Assigning the two operands.** Python and Go can update both operands with a multi-variable assignment. In Java, TypeScript, JavaScript and PHP, compute `remainder` before overwriting a.
- **The right-hand node in Rust.** `take()` takes ownership of the right-hand node out of the old link. Move the right-hand node into `inserted.next`, then advance the mutable borrow into that slot.

## Self-check questions

> [!question]- All three original nodes contain 8. How long is the result?
> There are two original gaps, so there are five nodes in the result. They all contain 8.

> [!question]- Why does the function return the original head?
> It only updates links between pairs of nodes. Every insertion happens after the first node.

> [!question]- In `gcd(20, 12)`, why can I discard 20?
> We have `20 = 1 × 12 + 8`. A number divides both 20 and 12 exactly when it divides both 12 and 8, so the GCD stays the same.

## References

- [Insert Greatest Common Divisors in Linked List (LeetCode 2807)](https://leetcode.com/problems/insert-greatest-common-divisors-in-linked-list/)
- [Euclid, Elements, Book VII, Proposition 2](https://mathcs.clarku.edu/~djoyce/java/elements/bookVII/propVII2.html)
- [Rust `Option::take` and `Option::insert`](https://doc.rust-lang.org/std/option/enum.Option.html)
