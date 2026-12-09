---
title: "Hash Table Design: Design HashMap and Design HashSet"
description: "Station 9 of the NeetCode Arrays and Strings line: build a hash table on top of a plain array, from the hash function that picks a slot, through handling two keys that land in the same slot, to a table that grows by itself while every operation stays O(1)."
date: 2026-12-09T12:00:00+07:00
tags: [algorithms, neetcode, hashing]
type: learn
level: intermediate
series: neetcode-arr
part: 9
draft: false
lang: en
sources:
  - https://leetcode.com/problems/design-hashmap/
  - https://leetcode.com/problems/design-hashset/
  - https://github.com/openjdk/jdk/blob/master/src/java.base/share/classes/java/util/HashMap.java
  - https://github.com/python/cpython/blob/main/Objects/dictobject.c
---

> [!tldr] Quick read
> - Pattern: build a hash table yourself on top of an array. A hash function turns a key into a slot index; the rest of the work is handling two keys that land in the same slot.
> - Two ways to handle collisions: [[en/concepts/separate-chaining|separate chaining]], where each slot holds a list (Design HashMap, the anchor), and [[en/concepts/open-addressing|open addressing]], where a taken slot sends you on to the next one (Design HashSet). Deleting under open addressing needs [[en/concepts/tombstone-deletion|tombstones]].
> - The table has to grow by itself: when the [[en/concepts/load-factor|load factor]] passes a threshold, double the slots and rehash every key. One resize costs O(n), but spread over all operations each one is still [[en/concepts/amortized-o1|amortized O(1)]].
> - The hash must use every bit of the key. Using the low bits as the slot index piles 20,000 keys that are multiples of 1024 into a chain of 625; Fibonacci hashing takes the high bits of a multiplication, and the longest chain is 2.
> - Keys in both problems only go up to 10⁶, so an array of 10⁶ + 1 cells also passes. That trades memory for simplicity, and it stops working once keys are strings or 64-bit numbers.

> [!info] Context
> Station 9 of [[en/series/neetcode-arr|the NeetCode line: Arrays and Strings]]. At [[en/posts/2026-11-22-neetcode-hash-lookup|station 1: Hash Lookup]], I used the built-in [[en/concepts/hash-set|hash set]] and [[en/concepts/hash-map|hash map]] as a black box that answers "seen it yet?" in O(1). This station opens that box: the problems forbid hash table libraries, so I build one. You need arrays, [[en/concepts/linked-list|linked lists]] and the remainder operator.

> [!abstract]- Quick glossary for this post (click to open)
> - **Hash function**: a function that turns a key into an integer; the same key always gives the same number.
> - **Slot (bucket)**: one element of the array underneath a hash table. A table has m slots, numbered 0 to m − 1.
> - **Collision**: the hash function sends two different keys to the same slot. See [[en/concepts/hash-collision|Hash Collision]].
> - **Linked list**: a chain of nodes, each holding data and a pointer to the next node. See [[en/concepts/linked-list|Linked List]].
> - **Unsigned right shift (`>>>`)**: moves the bits right and fills the left with 0, even for negative numbers. The plain `>>` fills with the sign bit.
> - **Amortized**: the average cost per operation when a few expensive operations are spread over the whole sequence. See [[en/concepts/amortized-o1|Amortized O(1)]].

## Picture it first: the bag lockers at a supermarket

A supermarket has a row of numbered bag lockers. A customer hands over a ticket, the attendant works out a locker number from the ticket number with a fixed rule, and stores the bag there; on the way out, the same rule points straight at the right locker, with no need to open every one. The catch is that two different tickets sometimes give the same locker number. The attendant has two options: hang another bag on a hook in the same locker, or, finding the locker full, use the one next to it. Once the lockers are three-quarters full, they move to a room with twice as many lockers and lay everything out again.

| Everyday life | Concept |
|---|---|
| A row of lockers numbered 0 to m − 1 | the hash table's slot array |
| The rule that turns a ticket number into a locker number | hash function |
| Two tickets give the same locker number | [[en/concepts/hash-collision\|collision]] |
| Hang another bag on a hook in the same locker | [[en/concepts/separate-chaining\|separate chaining]]: Design HashMap |
| A full locker sends the bag to the one next to it | [[en/concepts/open-addressing\|open addressing]], linear probing: Design HashSet |
| A "returned, keep looking" sign on a locker just emptied | [[en/concepts/tombstone-deletion\|tombstone]] |
| Three-quarters full means moving to a room twice the size | [[en/concepts/load-factor\|load factor]] and rehashing |
| Every ticket number has a locker of its own | direct-address table |

```mermaid
flowchart TB
  A["put(key, value)"] --> B["hash the key<br/>to a slot index"]
  B --> C["walk that<br/>slot's chain"]
  C --> D["found the key?"]
  D -->|"yes"| E["overwrite the value"]
  D -->|"no"| F["insert a new node<br/>at the front"]
  F --> G["keys exceed<br/>3/4 of slots?"]
  G -->|"yes"| H["double the slots,<br/>rehash every node"]
  G -->|"no"| I["done"]
```

## The problem: no built-in hash tables allowed

Design HashMap asks for three operations, `put`, `get` and `remove`; Design HashSet asks for `add`, `contains` and `remove`. Keys and values are integers from 0 to 10⁶, there are at most 10⁴ calls, and hash table libraries are off limits.

I used to think the only "right" answer was an array of 10⁶ + 1 cells, one per key (a **direct-address** table). It does pass, and each operation is a single array access. But it allocates 10⁶ cells for at most 10⁴ keys, and it stops working the moment keys are strings or 64-bit numbers: no array is 2⁶⁴ long. A real hash table needs memory proportional to the **number of keys present**, not to the range of possible keys. Getting there means answering two questions: which slot does a key go to, and what happens when two keys go to the same slot.

## How it works

### Step 1: from a key to a slot index

The table has m = 2<sup>bits</sup> slots. The easiest choice is `key % m`, or `key & (m − 1)` since m is a power of 2. Both keep only the **low** `bits` bits of the key. Patterned keys break this: every multiple of 1024 has its low 10 bits equal to 0, so in a table of 32,768 slots they land in only 32 different slots.

I use **Fibonacci hashing** (Knuth's multiplicative hashing): multiply the key by the constant `0x9E3779B1` (the prime 2,654,435,761, very close to 2³²/φ, where φ is the golden ratio), keep the low 32 bits of the product, then take the **high** `bits` bits of those 32. The high bits of the product depend on every bit of the key, so evenly spaced keys still spread out. The code file measures exactly this with 20,000 keys that are multiples of 1024:

| How the slot is picked | Longest chain | Time for 20,000 puts + 20,000 gets |
|---|---|---|
| low bits: `key & (m − 1)` | 625 | about 34 to 50 ms |
| Fibonacci hashing: high bits of `key × 0x9E3779B1` | 2 | about 2 to 3 ms |

625 = 20,000 / 32: exactly 32 slots are in use. Java's `HashMap` runs into the same problem because it also picks the slot from the low bits, so before picking a slot it mixes the hash code with `h ^ (h >>> 16)` to let the high bits feed the low ones.

### The anchor, Design HashMap: separate chaining

Each slot holds the head of a linked list of `(key, value)` nodes. All three operations start the same way: hash the key to a slot, then walk **exactly one chain**.

| Operation | What happens in the slot's chain | Cost |
|---|---|---|
| `put(k, v)` | on a node with key k, overwrite with v; reaching the end without one, insert a new node at the **front** of the chain | O(1 + chain length) |
| `get(k)` | on a node with key k, return its value; at the end of the chain, return −1 | O(1 + chain length) |
| `remove(k)` | link the node **before** the node with key k to the node **after** it; for the head node, the slot points straight at the next node | O(1 + chain length) |

Hashing only picks the slot; inside it every key is still compared, so each node stores the key itself, not just the value. The average chain length is the load factor α = n / m, so keeping α small keeps each operation O(1).

<figure class="figure-map" style="--ar: 3 / 4">
<div class="frame"><iframe data-archify="../../diagrams/neetcode-hash-table-design/chain-walk.en.html" title="A chained hash table through seven steps of put, get, grow and remove" loading="lazy"></iframe></div>
<figcaption><span><b>Figure 1.</b> An 8-slot table: keys 5 and 13 collide in slot 0, a get has to walk the chain, and when the table doubles to 16 slots that chain splits in two.</span><a href="../diagrams/neetcode-hash-table-design/chain-walk.en.html" target="_blank" rel="noopener">Open full screen</a></figcaption>
</figure>

### Step 2: the table grows by itself

I don't know in advance how many keys are coming, so I start with 8 slots. Each `put` of a new key checks `size × 4 > m × 3`, that is α > 0.75 (written as an integer multiplication to avoid comparing floats). Past the threshold, allocate 2m slots and **rehash** every node: the slot index depends on `bits`, so copying the old array across position by position is wrong. Figure 1 shows the chain `13 → 5` in slot 0 splitting as `bits` goes from 3 to 4: 13 stays in slot 0, 5 moves to slot 1.

One resize copies every node, O(n). But because the table doubles each time, when it reaches n keys the total number of nodes ever copied is 7 + 13 + 25 + … < 2n (the last resize copies fewer than n nodes, and each earlier one copies about half as many as the one after it), so each `put` still averages O(1) amortized.

### The shared template

```text
1. Pick m = 2^bits slots; the hash takes the top bits bits of (key × odd constant) mod 2^32.
2. Each operation: hash the key to slot i, then look only at what "belongs" to slot i
   (a chain, or a probe sequence starting at i).
3. A new key bumps the counter; past the load-factor threshold, double m and rehash.
4. Compare real keys, not just slots: two different keys can share a slot.
```

### Two problems, two ways to handle collisions

| Problem | What differs |
|---|---|
| [[en/problems/design-hashmap\|Design HashMap]] | The anchor. Separate chaining: each slot is a list of (key, value) nodes. Removing links the node before to the node after and leaves no trace. Grow when α > 0.75. |
| [[en/problems/design-hashset\|Design HashSet]] | Keys only, no values. The shared file uses open addressing: an array of integers, and a taken slot sends you to the next one. A delete must leave a tombstone, and the resize threshold must count tombstones too. |

**Design HashSet** could use exactly the anchor's structure, minus the values. The station's shared file deliberately does it differently to show the second approach. The table is an array of integers, each slot holding at most one key. To add a key: hash it to slot i; if i holds a different key, try i + 1, i + 2, … (wrapping around to the start) until reaching a slot that was **never used**. A search follows the same sequence and stops at a never-used slot.

The hard part is deleting. I used to think a delete just writes "empty" into the slot. It turns out that makes every key that had to probe **past** that slot when it was added disappear: the search stops early at the newly empty slot. I planted exactly this bug in a copy of the TypeScript file: all five random runs against the built-in `Set` failed, and so did the case that deletes from the middle of a run. The fix is to write a third value, a **tombstone**: a search that meets a tombstone keeps probing, and an add may overwrite the first tombstone it meets. Tombstones do not free a slot, so I keep a separate count `used` (live keys plus tombstones) and rebuild the table when `used` passes half the slots; the rebuild drops every tombstone. Without that step, a table that keeps adding and deleting runs out of empty slots and the probe loop never ends.

Linear probing keeps a lower threshold than chaining (here 1/2 instead of 3/4) because keys bunch into runs. By Knuth's analysis, an unsuccessful search takes about ½(1 + 1/(1 − α)²) probes: 2.5 probes at α = 0.5 but 50.5 at α = 0.9.

## Runnable example

Each file builds both tables (chaining for HashMap, open addressing for HashSet) without using a built-in hash table for the table itself, then runs 17 cases. The seven hand-written ones cover overwriting, keys 0 and 10⁶, removing a missing key, growing to 1000 keys, deleting from the middle of a run of six keys that share a slot, and 50 rounds of adding then deleting so the table fills with tombstones. The other ten run 20,000 random operations and compare every result with the language's built-in `Map`, `dict`, `HashMap` and so on, used as the answer key. The TypeScript, JavaScript, Go, Java and Rust versions also measure the two ways of picking a slot shown above.

Download [TypeScript](../code/neetcode-hash-table-design/station.ts), [Python](../code/neetcode-hash-table-design/station.py), [Go](../code/neetcode-hash-table-design/station.go), [Java](../code/neetcode-hash-table-design/station.java), [JavaScript](../code/neetcode-hash-table-design/station.js), [PHP](../code/neetcode-hash-table-design/station.php) or [Rust](../code/neetcode-hash-table-design/station.rs). The tabs show only the anchor.

```ts
// Fibonacci hashing: multiply by 0x9E3779B1 ≈ 2^32 / φ and take the TOP `bits` bits of the 32-bit product.
// Take the high bits so every bit of the key feeds the slot index, even when keys are 1024 apart.
function fibSlot(key: number, bits: number): number {
  return Math.imul(key, 0x9e3779b1) >>> (32 - bits);
}

type ChainNode = { key: number; value: number; next: ChainNode | null };

// 706. Design HashMap (the anchor): each slot holds a chain of nodes (separate chaining).
class MyHashMap {
  protected bits = 3; // 2^3 = 8 slots to start
  protected heads: (ChainNode | null)[] = new Array(8).fill(null);
  size = 0;

  protected slot(key: number): number {
    return fibSlot(key, this.bits);
  }

  put(key: number, value: number): void {
    const i = this.slot(key);
    for (let n = this.heads[i]; n !== null; n = n.next) {
      if (n.key === key) { n.value = value; return; } // key already present: overwrite
    }
    this.heads[i] = { key, value, next: this.heads[i] }; // insert at the front of the chain
    this.size++;
    if (this.size * 4 > this.heads.length * 3) this.grow(); // load factor > 0.75
  }

  get(key: number): number {
    for (let n = this.heads[this.slot(key)]; n !== null; n = n.next) {
      if (n.key === key) return n.value;
    }
    return -1;
  }

  remove(key: number): void {
    const i = this.slot(key);
    let prev: ChainNode | null = null;
    for (let n = this.heads[i]; n !== null; prev = n, n = n.next) {
      if (n.key !== key) continue;
      if (prev === null) this.heads[i] = n.next;
      else prev.next = n.next;
      this.size--;
      return;
    }
  }

  // Double the slots and rehash every node: the slot index depends on bits, so nodes cannot keep their old slots.
  protected grow(): void {
    const old = this.heads;
    this.bits++;
    this.heads = new Array(1 << this.bits).fill(null);
    for (let n of old) {
      while (n !== null) {
        const next = n.next;
        const j = this.slot(n.key);
        n.next = this.heads[j];
        this.heads[j] = n;
        n = next;
      }
    }
  }
}
```
```py
def fib_slot(key: int, bits: int) -> int:
    # Fibonacci hashing: multiply by 0x9E3779B1 ≈ 2^32 / φ, keep the low 32 bits of the product, then take the top `bits` bits of those 32.
    # Python integers never overflow, so cut back to 32 bits by hand with & 0xFFFFFFFF.
    return ((key * 0x9E3779B1) & 0xFFFFFFFF) >> (32 - bits)


class ChainNode:
    __slots__ = ("key", "value", "next")

    def __init__(self, key: int, value: int, next: ChainNode | None) -> None:
        self.key = key
        self.value = value
        self.next = next


class MyHashMap:  # 706, the anchor: each slot holds a chain of nodes (separate chaining)
    def __init__(self) -> None:
        self.bits = 3  # 2^3 = 8 slots to start
        self.heads: list[ChainNode | None] = [None] * 8
        self.size = 0

    def slot(self, key: int) -> int:
        return fib_slot(key, self.bits)

    def put(self, key: int, value: int) -> None:
        i = self.slot(key)
        n = self.heads[i]
        while n is not None:
            if n.key == key:
                n.value = value  # key already present: overwrite
                return
            n = n.next
        self.heads[i] = ChainNode(key, value, self.heads[i])  # insert at the front of the chain
        self.size += 1
        if self.size * 4 > len(self.heads) * 3:  # load factor > 0.75
            self.grow()

    def get(self, key: int) -> int:
        n = self.heads[self.slot(key)]
        while n is not None:
            if n.key == key:
                return n.value
            n = n.next
        return -1

    def remove(self, key: int) -> None:
        i = self.slot(key)
        prev, n = None, self.heads[i]
        while n is not None:
            if n.key == key:
                if prev is None:
                    self.heads[i] = n.next
                else:
                    prev.next = n.next
                self.size -= 1
                return
            prev, n = n, n.next

    def grow(self) -> None:
        # Double the slots and rehash every node: the slot index depends on bits, so nodes cannot keep their old slots.
        old = self.heads
        self.bits += 1
        self.heads = [None] * (1 << self.bits)
        for n in old:
            while n is not None:
                nxt = n.next
                j = self.slot(n.key)
                n.next = self.heads[j]
                self.heads[j] = n
                n = nxt
```
```go
// Fibonacci hashing: multiply by 0x9E3779B1 ≈ 2^32 / φ on uint32 (the overflow is intended), then take the top `bits` bits.
func fibSlot(key int, bits uint) int {
	return int((uint32(key) * 0x9E3779B1) >> (32 - bits))
}

type chainNode struct {
	key, value int
	next       *chainNode
}

// 706. Design HashMap (the anchor): each slot holds a chain of nodes (separate chaining).
type MyHashMap struct {
	bits  uint // 2^3 = 8 slots to start
	heads []*chainNode
	size  int
	slot  func(key int, bits uint) int // picks the slot; the measurement swaps in maskSlot
}

func NewMyHashMap() *MyHashMap {
	return &MyHashMap{bits: 3, heads: make([]*chainNode, 8), slot: fibSlot}
}

func (m *MyHashMap) Put(key, value int) {
	i := m.slot(key, m.bits)
	for n := m.heads[i]; n != nil; n = n.next {
		if n.key == key {
			n.value = value // key already present: overwrite
			return
		}
	}
	m.heads[i] = &chainNode{key, value, m.heads[i]} // insert at the front of the chain
	m.size++
	if m.size*4 > len(m.heads)*3 { // load factor > 0.75
		m.grow()
	}
}

func (m *MyHashMap) Get(key int) int {
	for n := m.heads[m.slot(key, m.bits)]; n != nil; n = n.next {
		if n.key == key {
			return n.value
		}
	}
	return -1
}

func (m *MyHashMap) Remove(key int) {
	// A pointer to whatever holds the node: removing the head and a middle node is the same assignment.
	for p := &m.heads[m.slot(key, m.bits)]; *p != nil; p = &(*p).next {
		if (*p).key == key {
			*p = (*p).next
			m.size--
			return
		}
	}
}

// Double the slots and rehash every node: the slot index depends on bits, so nodes cannot keep their old slots.
func (m *MyHashMap) grow() {
	old := m.heads
	m.bits++
	m.heads = make([]*chainNode, 1<<m.bits)
	for _, n := range old {
		for n != nil {
			next := n.next
			j := m.slot(n.key, m.bits)
			n.next = m.heads[j]
			m.heads[j] = n
			n = next
		}
	}
}
```
```java
// Fibonacci hashing: multiply by 0x9E3779B1 ≈ 2^32 / φ on int (the overflow is intended), then take the top `bits` bits with >>>.
// With >> instead of >>>, the sign bit is dragged along and the slot index goes negative.
static int fibSlot(int key, int bits) {
    return (key * 0x9E3779B1) >>> (32 - bits);
}

static final class ChainNode {
    final int key;
    int value;
    ChainNode next;

    ChainNode(int key, int value, ChainNode next) {
        this.key = key;
        this.value = value;
        this.next = next;
    }
}

// 706. Design HashMap (the anchor): each slot holds a chain of nodes (separate chaining).
static class MyHashMap {
    int bits = 3; // 2^3 = 8 slots to start
    ChainNode[] heads = new ChainNode[8];
    int size = 0;

    int slot(int key) {
        return fibSlot(key, bits);
    }

    void put(int key, int value) {
        int i = slot(key);
        for (ChainNode n = heads[i]; n != null; n = n.next) {
            if (n.key == key) { // key already present: overwrite
                n.value = value;
                return;
            }
        }
        heads[i] = new ChainNode(key, value, heads[i]); // insert at the front of the chain
        size++;
        if (size * 4 > heads.length * 3) grow(); // load factor > 0.75
    }

    int get(int key) {
        for (ChainNode n = heads[slot(key)]; n != null; n = n.next) {
            if (n.key == key) return n.value;
        }
        return -1;
    }

    void remove(int key) {
        int i = slot(key);
        ChainNode prev = null;
        for (ChainNode n = heads[i]; n != null; prev = n, n = n.next) {
            if (n.key != key) continue;
            if (prev == null) heads[i] = n.next;
            else prev.next = n.next;
            size--;
            return;
        }
    }

    // Double the slots and rehash every node: the slot index depends on bits, so nodes cannot keep their old slots.
    void grow() {
        ChainNode[] old = heads;
        bits++;
        heads = new ChainNode[1 << bits];
        for (ChainNode n : old) {
            while (n != null) {
                ChainNode next = n.next;
                int j = slot(n.key);
                n.next = heads[j];
                heads[j] = n;
                n = next;
            }
        }
    }
}
```
```js
// Fibonacci hashing: multiply by 0x9E3779B1 ≈ 2^32 / φ and take the TOP `bits` bits of the 32-bit product.
// Take the high bits so every bit of the key feeds the slot index, even when keys are 1024 apart.
function fibSlot(key, bits) {
  return Math.imul(key, 0x9e3779b1) >>> (32 - bits);
}

// 706. Design HashMap (the anchor): each slot holds a chain of nodes (separate chaining).
class MyHashMap {
  bits = 3; // 2^3 = 8 slots to start
  heads = new Array(8).fill(null);
  size = 0;

  slot(key) {
    return fibSlot(key, this.bits);
  }

  put(key, value) {
    const i = this.slot(key);
    for (let n = this.heads[i]; n !== null; n = n.next) {
      if (n.key === key) { n.value = value; return; } // key already present: overwrite
    }
    this.heads[i] = { key, value, next: this.heads[i] }; // insert at the front of the chain
    this.size++;
    if (this.size * 4 > this.heads.length * 3) this.grow(); // load factor > 0.75
  }

  get(key) {
    for (let n = this.heads[this.slot(key)]; n !== null; n = n.next) {
      if (n.key === key) return n.value;
    }
    return -1;
  }

  remove(key) {
    const i = this.slot(key);
    let prev = null;
    for (let n = this.heads[i]; n !== null; prev = n, n = n.next) {
      if (n.key !== key) continue;
      if (prev === null) this.heads[i] = n.next;
      else prev.next = n.next;
      this.size--;
      return;
    }
  }

  // Double the slots and rehash every node: the slot index depends on bits, so nodes cannot keep their old slots.
  grow() {
    const old = this.heads;
    this.bits++;
    this.heads = new Array(1 << this.bits).fill(null);
    for (let n of old) {
      while (n !== null) {
        const next = n.next;
        const j = this.slot(n.key);
        n.next = this.heads[j];
        this.heads[j] = n;
        n = next;
      }
    }
  }
}
```
```php
// Fibonacci hashing: multiply by 0x9E3779B1 ≈ 2^32 / φ, keep the low 32 bits of the product, then take the top `bits` bits of those 32.
// PHP integers are 64-bit: for keys up to 10^6 the product does not overflow, but it must be cut back to 32 bits by hand.
function fibSlot(int $key, int $bits): int
{
    return (($key * 0x9E3779B1) & 0xFFFFFFFF) >> (32 - $bits);
}

final class ChainNode
{
    public function __construct(public int $key, public int $value, public ?ChainNode $next) {}
}

// 706. Design HashMap (the anchor): each slot holds a chain of nodes (separate chaining).
class MyHashMap
{
    protected int $bits = 3; // 2^3 = 8 slots to start
    protected array $heads;
    public int $size = 0;

    public function __construct()
    {
        $this->heads = array_fill(0, 8, null);
    }

    protected function slot(int $key): int
    {
        return fibSlot($key, $this->bits);
    }

    public function put(int $key, int $value): void
    {
        $i = $this->slot($key);
        for ($n = $this->heads[$i]; $n !== null; $n = $n->next) {
            if ($n->key === $key) { // key already present: overwrite
                $n->value = $value;
                return;
            }
        }
        $this->heads[$i] = new ChainNode($key, $value, $this->heads[$i]); // insert at the front of the chain
        $this->size++;
        if ($this->size * 4 > count($this->heads) * 3) { // load factor > 0.75
            $this->grow();
        }
    }

    public function get(int $key): int
    {
        for ($n = $this->heads[$this->slot($key)]; $n !== null; $n = $n->next) {
            if ($n->key === $key) {
                return $n->value;
            }
        }
        return -1;
    }

    public function remove(int $key): void
    {
        $i = $this->slot($key);
        $prev = null;
        for ($n = $this->heads[$i]; $n !== null; $prev = $n, $n = $n->next) {
            if ($n->key !== $key) {
                continue;
            }
            if ($prev === null) {
                $this->heads[$i] = $n->next;
            } else {
                $prev->next = $n->next;
            }
            $this->size--;
            return;
        }
    }

    // Double the slots and rehash every node: the slot index depends on bits, so nodes cannot keep their old slots.
    protected function grow(): void
    {
        $old = $this->heads;
        $this->bits++;
        $this->heads = array_fill(0, 1 << $this->bits, null);
        foreach ($old as $n) {
            while ($n !== null) {
                $next = $n->next;
                $j = $this->slot($n->key);
                $n->next = $this->heads[$j];
                $this->heads[$j] = $n;
                $n = $next;
            }
        }
    }
}
```
```rs
// Fibonacci hashing: multiply by 0x9E3779B1 ≈ 2^32 / φ with wrapping_mul (the overflow is intended), then take the top `bits` bits.
// A plain * would panic on overflow in a debug build.
fn fib_slot(key: i32, bits: u32) -> usize {
    ((key as u32).wrapping_mul(0x9E37_79B1) >> (32 - bits)) as usize
}

struct ChainNode {
    key: i32,
    value: i32,
    next: Option<Box<ChainNode>>,
}

// 706. Design HashMap (the anchor): each slot holds a chain of nodes (separate chaining).
struct MyHashMap {
    bits: u32, // 2^3 = 8 slots to start
    heads: Vec<Option<Box<ChainNode>>>,
    size: usize,
    slot: fn(i32, u32) -> usize, // picks the slot; the measurement swaps in mask_slot
}

impl MyHashMap {
    fn new() -> Self {
        MyHashMap { bits: 3, heads: (0..8).map(|_| None).collect(), size: 0, slot: fib_slot }
    }

    fn put(&mut self, key: i32, value: i32) {
        let i = (self.slot)(key, self.bits);
        let mut cur = self.heads[i].as_deref_mut();
        while let Some(node) = cur {
            if node.key == key {
                node.value = value; // key already present: overwrite
                return;
            }
            cur = node.next.as_deref_mut();
        }
        let next = self.heads[i].take();
        self.heads[i] = Some(Box::new(ChainNode { key, value, next })); // insert at the front of the chain
        self.size += 1;
        if self.size * 4 > self.heads.len() * 3 {
            self.grow(); // load factor > 0.75
        }
    }

    fn get(&self, key: i32) -> i32 {
        let mut cur = self.heads[(self.slot)(key, self.bits)].as_deref();
        while let Some(node) = cur {
            if node.key == key {
                return node.value;
            }
            cur = node.next.as_deref();
        }
        -1
    }

    fn remove(&mut self, key: i32) {
        let i = (self.slot)(key, self.bits);
        // cur points at whatever holds the node (the slot head or a next field): removing the head and a middle node look the same.
        let mut cur = &mut self.heads[i];
        while cur.as_ref().is_some_and(|n| n.key != key) {
            cur = &mut cur.as_mut().unwrap().next;
        }
        if let Some(node) = cur.take() {
            *cur = node.next;
            self.size -= 1;
        }
    }

    // Double the slots and rehash every node: the slot index depends on bits, so nodes cannot keep their old slots.
    fn grow(&mut self) {
        self.bits += 1;
        let old = std::mem::replace(&mut self.heads, (0..1usize << self.bits).map(|_| None).collect());
        for mut head in old {
            while let Some(mut node) = head {
                head = node.next.take();
                let j = (self.slot)(node.key, self.bits);
                node.next = self.heads[j].take();
                self.heads[j] = Some(node);
            }
        }
    }
}
```

```text
$ node station.ts
20000 keys that are multiples of 1024, low bits: 49.9 ms, longest chain 625
20000 keys that are multiples of 1024, Fibonacci hashing: 3.1 ms, longest chain 2
17/17 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

Python, Go, Java, JavaScript, PHP and Rust also print `17/17 ca đúng`. The milliseconds change with the machine and from run to run (another run gave me 34 ms and 1.8 ms); the chain lengths do not.

## Misconceptions and common traps

- **"Collisions are rare, you can ignore them."** With 8 slots, two random keys already have a 1 in 8 chance of colliding; with 365 slots, just 23 keys make the chance of at least one collision exceed 50% (the birthday problem). Collisions are everyday events, not exceptions.
- **Picking the slot from the key's low bits.** Patterned keys (multiples of 1024, even numbers, aligned memory addresses) pile into a few slots; see the measurement above. Mix the bits first, or take the high bits of a multiplication.
- **The remainder of a negative number.** `-7 % 8` is −7 in JavaScript, Java, Go, PHP and Rust, but 1 in Python. A negative index breaks the array. Use `& (m − 1)` on an unsigned value, `Math.floorMod`, or convert the key to unsigned first.
- **Java: `>>` instead of `>>>`.** The product `key * 0x9E3779B1` routinely overflows into a negative number; `>>` drags the sign bit along and the slot index goes negative. Use `>>>`.
- **Python and Rust with an overflowing multiply.** Python integers never overflow, so the product keeps growing and has to be cut with `& 0xFFFFFFFF`. Rust is the opposite: an overflowing `*` panics in a debug build, so use `wrapping_mul`.
- **Growing without rehashing.** Copy the old array into the first half of the new one and keys sit in the wrong slots for the new `bits`, so `get` returns −1 for keys that are present.
- **Open addressing: deleting by writing "empty", or forgetting to count tombstones.** The first loses later keys in the same run; the second leaves the table with no empty slot, and the probe loop never stops.
- **PHP: a constant cannot be named `EMPTY`.** `empty` is a language construct and case-insensitive, so `const EMPTY = -1` is a syntax error right on the declaration line. The PHP version uses `SLOT_EMPTY`.

## Self-check questions

> [!question]- An 8-slot table picks the slot with `key & 7`. After adding keys 0, 8, 16 and 24, how long is the longest chain?
> 4: all four keys have their low 3 bits equal to 0, so they all go to slot 0. Fibonacci hashing sends them to slots 0, 7, 7 and 6, so the longest chain is 2.

> [!question]- Why, when doubling the table, can't I copy the old slot array into the new one position by position?
> The slot index is the top `bits` bits of the product, so when `bits` grows a key's index can change. Every node's slot has to be recomputed; in Figure 1, key 5 moves from slot 0 to slot 1.

> [!question]- Open-addressing table: A and B both hash to slot 3, A sits in slot 3 and B probes on to slot 4. Delete A by writing "empty" into slot 3, then search for B. What happens?
> The search for B starts at slot 3, sees an empty slot and stops, reporting B absent even though B is still in slot 4. With a tombstone in slot 3, the search keeps probing to slot 4 and finds B.

> [!question]- Starting from 8 slots and doubling whenever α > 0.75, why is the total number of nodes copied by resizes after n puts still below 2n?
> The last resize copies fewer than n nodes, the one before about half that, the one before that a quarter… A sum that halves at every step is always less than twice its largest term.

## References

- LeetCode: [706. Design HashMap](https://leetcode.com/problems/design-hashmap/), [705. Design HashSet](https://leetcode.com/problems/design-hashset/)
- [NeetCode 250](https://neetcode.io/practice/practice/neetcode250) (problem list and groups)
- Donald E. Knuth, *The Art of Computer Programming*, volume 3, section 6.4 (multiplicative hashing, linear probing and its expected probe counts, Algorithm R for deleting without tombstones)
- OpenJDK source, [`java/util/HashMap.java`](https://github.com/openjdk/jdk/blob/master/src/java.base/share/classes/java/util/HashMap.java): separate chaining, the 0.75 threshold, the `h ^ (h >>> 16)` bit mix, turning a chain into a tree at 8 nodes
- CPython source, [`Objects/dictobject.c`](https://github.com/python/cpython/blob/main/Objects/dictobject.c): open addressing, a threshold of about 2/3, deleted keys marked with tombstones
- Cormen, Leiserson, Rivest, Stein, *Introduction to Algorithms*, chapter 11 (hash tables)
