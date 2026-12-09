---
title: "Design HashMap"
description: "Build your own hash map for keys and values in [0, 10⁶]: a direct-address array, separate chaining with a dummy head that grows when the load passes 0.75, then linear probing with tombstones. Each operation is O(1) on average."
date: 2026-12-09
tags: [algorithms, neetcode, hash-map, design]
type: problem
lc: 706
level: intermediate
draft: false
lang: en
sources:
  - https://leetcode.com/problems/design-hashmap/
  - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html
  - https://github.com/openjdk/jdk/blob/master/src/java.base/share/classes/java/util/HashMap.java
  - https://en.wikipedia.org/wiki/Linear_probing
  - https://www.php.net/manual/en/reserved.keywords.php
---

> [!tldr] Quick read
> - Keys only lie in [0, 10⁶], so the most direct approach is an array of 10⁶ + 1 cells: cell `key` holds the value, and `-1` means absent. It is the fastest, but costs about 4 MB even when it stores only a few keys.
> - The general approach is [[en/concepts/separate-chaining|separate chaining]]: `key % capacity` picks a bucket, and each bucket is a chain of (key, value) pairs. A [[en/concepts/dummy-node|dummy node]] at the head of the chain makes deleting the first node exactly like deleting a middle one.
> - The classic bug: `put` on an existing key appends a new node. The old copy stays in the chain and "comes back to life" after the new one is removed.
> - With a fixed bucket count, chains grow with n. Doubling when the [[en/concepts/load-factor|load factor]] passes 0.75 keeps chains short, and on average each key is moved fewer than 2 times over the table's whole life.
> - [[en/concepts/open-addressing|Open addressing]] stores keys in the array itself and probes the next cell on a clash. Deleting must leave a [[en/concepts/tombstone-deletion|tombstone]], because resetting the cell to empty cuts the probe path of keys further along.

> [!info] Context
> This is LeetCode problem 706, the anchor problem of [[en/posts/2026-12-09-neetcode-hash-table-design|station 09: Hash Table Design]] on **the NeetCode Line: Arrays and Strings**. Earlier stations used a built-in hash map as a black box for O(1) lookups. This problem opens the box: write `put`, `get` and `remove` without any hash table library. You only need arrays, the remainder operation and [[en/concepts/linked-list|linked lists]].

> [!abstract]- Quick glossary for this post (click to open)
> - A [[en/concepts/hash-map|hash map]] stores (key, value) pairs and looks a key up in O(1) on average.
> - A **hash function** turns a key into a bucket number. Here it is `key % capacity`, where capacity is the number of buckets.
> - A [[en/concepts/hash-collision|collision]] is when two different keys land in the same bucket.
> - [[en/concepts/separate-chaining|Separate chaining]] gives each bucket a chain holding every key that lands in it.
> - [[en/concepts/open-addressing|Open addressing]] stores keys in the bucket array itself; when a cell is taken, it probes another cell.
> - The [[en/concepts/load-factor|load factor]] is the number of keys divided by the number of buckets.
> - **Rehashing** builds a bigger table and puts each key into its new bucket.
> - A [[en/concepts/tombstone-deletion|tombstone]] is a mark saying "this cell held a key that was deleted; keep probing".
> - [[en/concepts/amortized-o1|Amortized O(1)]]: once in a while one operation is expensive, but spread over all operations each one is still O(1).

## Picture it first: the bag check at a supermarket

A supermarket has a bag check. A shopper hands over a bag with a ticket number and later shows the ticket to get the bag back. If ticket numbers only run from 0 to 10⁶, the store could build exactly 10⁶ + 1 lockers, one per ticket number. Finding a bag is instant, but almost every locker sits empty.

A thriftier store builds only 16 lockers and picks one by "ticket number modulo 16". Shopper 5 and shopper 21 both land in locker 5. Each locker has a hook, bags hang one after another on the hook, and the clerk finds a bag by running down the hook. When lockers hold more than three quarters of a bag each on average, the clerk opens a row of lockers twice as long and moves every bag over. Another kind of counter has no hooks: if a locker already holds a bag, the new bag goes into the next locker. When a bag is taken out, the clerk hangs a sign "taken, check the next locker", so someone looking for a bag placed further along does not stop halfway.

| Everyday | Concept |
|---|---|
| A shopper's ticket number | key |
| The checked bag | value |
| One locker per ticket number | direct-address array |
| "Ticket number modulo 16" | hash function `key % capacity` |
| Two shoppers in the same locker | [[en/concepts/hash-collision\|collision]] |
| Bags hanging one after another on a hook | [[en/concepts/separate-chaining\|separate chaining]] |
| The top of the hook always stays empty | [[en/concepts/dummy-node\|dummy node]] |
| Over three quarters of a bag per locker, open a row twice as long | [[en/concepts/load-factor\|load factor]] 0.75, rehash |
| Locker taken, use the next one | [[en/concepts/open-addressing\|linear probing]] |
| The sign "taken, check the next locker" | [[en/concepts/tombstone-deletion\|tombstone]] |

```mermaid
flowchart TB
  A["key 37"] --> B["37 % 16 = 5"]
  B --> C["bucket 5"]
  C --> D["walk the chain<br/>in bucket 5"]
  D --> E["found key 37?"]
  E -- "yes" --> F["return the value"]
  E -- "no" --> G["return -1"]
```

## The problem: write put, get and remove yourself

Write a class `MyHashMap` without any built-in hash table library, with three operations:

- `put(key, value)`: set the value for the key. If the key exists, replace the old value.
- `get(key)`: return the key's value, or `-1` if the key is absent.
- `remove(key)`: delete the key if it exists.

Keys and values are integers in [0, 10⁶], and there are at most 10⁴ calls. [Original problem, LeetCode 706](https://leetcode.com/problems/design-hashmap/)

Example: `put(5, 50)`, `put(7, 70)`, `get(5)` returns 50, `get(9)` returns -1, `put(7, 71)` replaces the value so `get(7)` returns 71, then `remove(7)` and `get(7)` returns -1.

I used to think "write your own hash map" meant coming up with a clever hash function. It turns out that for small integer keys, `key % capacity` is enough. The real difficulty lies in three other places: handling collisions, keeping chains short as the number of keys grows, and deleting without breaking the remaining keys.

## How it works

### Approach 1: a direct-address array

Keys lie in [0, 10⁶], so the key itself serves as the index. The array has 10⁶ + 1 cells, all set to `-1`. `put` writes `slots[key] = value`, `get` reads `slots[key]`, and `remove` writes `-1` back.

`-1` works as the "absent" mark because the problem promises non-negative values, so no real value equals -1. If values could be negative, you would need a separate flag array.

Every operation is O(1), with no collisions. In exchange, memory is O(U), where U = 10⁶ + 1 is the number of possible keys, not the number of real ones. An `Int32Array` takes about 4 MB. This only works because the key range is small. With string keys or 64-bit numbers, an array that size is impossible.

### Approach 2: separate chaining with a fixed bucket count

Pick m buckets, say m = 1009 (a prime). Key `key` goes to bucket `key % m`. Each bucket is a [[en/concepts/linked-list|linked list]] holding every (key, value) pair that lands in it.

Each chain starts with a [[en/concepts/dummy-node|dummy node]] that holds no real key. All three operations share one function `findPrev(key)`: it walks the chain and returns the node **just before** the node holding that key, or the last node of the chain if the key is not found.

| Operation | Call `prev = findPrev(key)`, then |
|---|---|
| `get` | if `prev.next` exists, return its value; otherwise return -1 |
| `put` | if `prev.next` exists, **update its value in place**; otherwise attach a new node at `prev.next` |
| `remove` | if `prev.next` exists, skip it: `prev.next = prev.next.next` |

Thanks to the dummy node, the first real node also has a `prev`. Deleting the first node of a chain needs no special branch to fix the bucket's head pointer.

```mermaid
flowchart TB
  subgraph B0["bucket 0"]
    direction LR
    h0["dummy"] --> n0["0 : 1"] --> n16["16 : 2"]
  end
  subgraph B1["bucket 1"]
    direction LR
    h1["dummy"] --> n1["1 : 9"]
  end
  subgraph B2["bucket 2"]
    direction LR
    h2["dummy"]
  end
  B0 ~~~ B1 ~~~ B2
```

With n keys and m buckets, each chain has length n / m on average, so each operation costs O(1 + n/m) on average. With m fixed, chains grow with n. Measured with 10⁵ random keys in 1009 buckets, the longest chain has 130 nodes.

### Approach 3: grow the table when the load factor passes 0.75

The [[en/concepts/load-factor|load factor]] α = n / m is the average chain length. To keep chains short, keep α below a threshold: after each new key, if n > 0.75 · m, double m and move each node to its bucket `key % new_m`. Java's `HashMap` uses exactly this default threshold of 0.75 and 16 initial buckets.

```mermaid
flowchart TB
  A["put(key, value)"] --> B["prev = findPrev(key)"]
  B --> C["prev.next has this key?"]
  C -- "yes" --> D["update value, done"]
  C -- "no" --> E["attach new node<br/>size + 1"]
  E --> F["size > 0.75 · m?"]
  F -- "no" --> G["done"]
  F -- "yes" --> H["double m<br/>move every node"]
```

One growth costs O(n) because every node moves. But it is rare. The table grows when the key count passes 12, 24, 48, …, so by the time it has grown to m buckets, the total number of node moves is only about 0.75 · (16 + 32 + … + m/2) < 0.75 · m. At that point n > 0.375 · m, so that total is less than 2n. By [[en/concepts/aggregate-analysis|aggregate analysis]], each `put` carries O(1) [[en/concepts/amortized-o1|amortized]] cost. Measured with 10⁵ `put` calls on random keys: 98,305 node moves in total, about 0.98 per key.

Growing only helps when the hash function spreads keys evenly. This code uses `key % m` with m a power of 2, so only a few low bits of the key decide the bucket. 1000 keys that are multiples of 1024 all have their 10 lowest bits equal to 0. After the table grows to 2048 buckets, they sit only in bucket 0 and bucket 1024: the longest chain has 500 nodes, as if the table had never grown. Java's `HashMap` mixes the high 16 bits into the low 16 bits (`h ^ (h >>> 16)`) before picking a bucket to reduce this kind of collision. A prime bucket count also helps.

### Approach 4: open addressing, linear probing and tombstones

[[en/concepts/open-addressing|Open addressing]] has no chains. Keys sit directly in an array `keys`, with values in a parallel array `vals`. A key lands in cell `key & (m − 1)`. If that cell holds another key, probe the next cell, wrapping around to the start of the array. `get` probes until it meets the right key, or an empty cell (`EMPTY`): then the key is absent, because if it were present it would have been placed in that empty cell.

That very rule, "stop at an empty cell", makes deletion hard. Say keys 1, 17 and 33 all hash to cell 1 in a 16-cell table, so they sit in cells 1, 2 and 3. Deleting 17 by setting cell 2 back to `EMPTY` makes `get(33)` probe cell 1, meet the empty cell 2 and stop, returning -1 even though 33 is still in cell 3. I ran exactly this case and got -1. So `remove` sets the cell to a separate mark, the [[en/concepts/tombstone-deletion|tombstone]] `TOMB`: `get` walks past it, and `put` of a new key may reuse it.

```mermaid
flowchart TB
  subgraph X["EMPTY: wrong"]
    direction LR
    x1["1"] --> x2["empty"] -. "stop" .-> x3["33"]
  end
  subgraph Y["tombstone: right"]
    direction LR
    y1["1"] --> y2["tomb"] --> y3["33"]
  end
  X ~~~ Y
```

A tombstone never disappears on its own, so it keeps taking space on probe paths. The code counts `used` as live keys plus tombstones. When `used` passes half the cells, it rebuilds the table with the live keys only, doubling the cell count if there are many live keys. Keeping at least half the cells empty also guarantees that every probe loop meets an `EMPTY` cell and stops. With load factor α, Knuth's classic analysis gives an average of about ½(1 + 1/(1 − α)) probes for a successful search and ½(1 + 1/(1 − α)²) for an unsuccessful one. At α = 0.5, those numbers are 1.5 and 2.5 cells.

| Approach | `put` / `get` / `remove` | Memory |
|---|---|---|
| Direct-address array | O(1) | O(U), U = 10⁶ + 1 cells |
| Chaining, m fixed buckets | O(1 + n/m) average | O(m + n) |
| Chaining that grows at α > 0.75 | O(1) average, amortized | O(n) |
| Linear probing + tombstones, α ≤ 0.5 | O(1) average, amortized | O(n) |

Every "O(1) on average" here assumes keys spread evenly over the buckets. Bad keys like the multiples of 1024 above can push one operation up to O(n).

### Measured: four approaches and the built-in Map

The timing section at the end of `solution.ts`, Node 24: 10⁵ `put` calls then 10⁵ `get` calls, random keys in [0, 10⁶], including the time to build the table.

| Approach | Time | Longest chain |
|---|---|---|
| Direct-address array | about 5 ms | no chains |
| Chaining, 1009 fixed buckets | about 140 ms | 130 |
| Chaining that grows | about 40 ms | 6 |
| Linear probing + tombstones | about 11 ms | no chains |
| Built-in `Map` | about 11 ms | |

The fixed bucket count is about 3.5 times slower than the growing version, because each lookup walks past about 100 nodes on average. Linear probing is nearly as fast as the built-in `Map`: it only reads two contiguous number arrays, instead of jumping from node to node through pointers as chaining does. The Python version of the same file gives the same order (about 29, 470, 250 and 120 ms).

## Runnable example

[TypeScript](../code/neetcode-design-hashmap/solution.ts) · [Python](../code/neetcode-design-hashmap/solution.py) · [Go](../code/neetcode-design-hashmap/solution.go) · [Java](../code/neetcode-design-hashmap/solution.java) · [JavaScript](../code/neetcode-design-hashmap/solution.js) · [PHP](../code/neetcode-design-hashmap/solution.php) · [Rust](../code/neetcode-design-hashmap/solution.rs)

```ts
// Approach 1: a direct-address array. Keys and values lie in [0, 10⁶], so cell key
// holds the value itself, and -1 (never a real value) means "absent".
class DirectMap {
    private slots = new Int32Array(1_000_001).fill(-1)
    put(key: number, value: number): void { this.slots[key] = value }
    get(key: number): number { return this.slots[key] }
    remove(key: number): void { this.slots[key] = -1 }
}

// Approaches 2 and 3: separate chaining. Each bucket is a linked list with a dummy head,
// so deleting the first node is the same as deleting a middle one: always fix prev.next.
class ChainNode {
    key: number
    value: number
    next: ChainNode | null
    constructor(key: number, value: number, next: ChainNode | null) {
        this.key = key
        this.value = value
        this.next = next
    }
}

class ChainMap {
    private capacity: number
    private resize: boolean
    private buckets: ChainNode[]
    private size = 0
    moved = 0 // nodes moved during rehashing, to measure the amortized cost

    // resize = false keeps the bucket count fixed (approach 2); true doubles it when the load passes 0.75 (approach 3).
    constructor(capacity = 16, resize = true) {
        this.capacity = capacity
        this.resize = resize
        this.buckets = ChainMap.heads(capacity)
    }

    private static heads(n: number): ChainNode[] {
        return Array.from({ length: n }, () => new ChainNode(-1, -1, null))
    }

    // Returns the node just before the node holding key, or the last node of the chain if key is absent.
    private findPrev(key: number): ChainNode {
        let prev = this.buckets[key % this.capacity]
        while (prev.next !== null && prev.next.key !== key) prev = prev.next
        return prev
    }

    put(key: number, value: number): void {
        const prev = this.findPrev(key)
        if (prev.next !== null) {
            prev.next.value = value // key already present: update the value, don't append a duplicate node
            return
        }
        prev.next = new ChainNode(key, value, null)
        this.size++
        if (this.resize && this.size > 0.75 * this.capacity) this.grow()
    }

    get(key: number): number {
        const node = this.findPrev(key).next
        return node === null ? -1 : node.value
    }

    remove(key: number): void {
        const prev = this.findPrev(key)
        if (prev.next !== null) {
            prev.next = prev.next.next
            this.size--
        }
    }

    // Double the bucket count, then move each node to its new bucket (key % new capacity).
    private grow(): void {
        const old = this.buckets
        this.capacity *= 2
        this.buckets = ChainMap.heads(this.capacity)
        for (const head of old) {
            let node = head.next
            while (node !== null) {
                const next = node.next
                const dst = this.buckets[node.key % this.capacity]
                node.next = dst.next
                dst.next = node
                this.moved++
                node = next
            }
        }
    }

    longestChain(): number {
        let best = 0
        for (const head of this.buckets) {
            let len = 0
            for (let n = head.next; n !== null; n = n.next) len++
            best = Math.max(best, len)
        }
        return best
    }
}

// Approach 4: open addressing with linear probing. A deleted cell is marked with a tombstone (TOMB)
// so a probe sequence through it is not broken; a later insert may reuse the cell.
const EMPTY = -1
const TOMB = -2

class ProbeMap {
    private capacity: number // always a power of 2
    private keys: Int32Array
    private vals: Int32Array
    private size = 0 // number of live keys
    private used = 0 // live keys + tombstones, i.e. cells that are no longer EMPTY

    constructor(capacity = 16) {
        this.capacity = capacity
        this.keys = new Int32Array(capacity).fill(EMPTY)
        this.vals = new Int32Array(capacity)
    }

    private find(key: number): number {
        const mask = this.capacity - 1
        let i = key & mask
        while (this.keys[i] !== EMPTY) {
            if (this.keys[i] === key) return i
            i = (i + 1) & mask
        }
        return -1
    }

    put(key: number, value: number): void {
        const mask = this.capacity - 1
        let i = key & mask
        let tomb = -1
        while (this.keys[i] !== EMPTY) {
            if (this.keys[i] === key) {
                this.vals[i] = value
                return
            }
            if (this.keys[i] === TOMB && tomb < 0) tomb = i
            i = (i + 1) & mask
        }
        if (tomb >= 0) i = tomb // reuse the first tombstone on the probe path
        else this.used++
        this.keys[i] = key
        this.vals[i] = value
        this.size++
        // Keep at least half the cells EMPTY so every probe loop stops.
        if (this.used * 2 > this.capacity) {
            this.rehash(this.size * 4 > this.capacity ? this.capacity * 2 : this.capacity)
        }
    }

    get(key: number): number {
        const i = this.find(key)
        return i < 0 ? -1 : this.vals[i]
    }

    remove(key: number): void {
        const i = this.find(key)
        if (i >= 0) {
            this.keys[i] = TOMB // not EMPTY: that would cut the probe path of keys further along
            this.size--
        }
    }

    // Rebuild the table with the live keys only; tombstones disappear.
    private rehash(newCap: number): void {
        const oldKeys = this.keys
        const oldVals = this.vals
        this.capacity = newCap
        this.keys = new Int32Array(newCap).fill(EMPTY)
        this.vals = new Int32Array(newCap)
        this.size = 0
        this.used = 0
        for (let i = 0; i < oldKeys.length; i++) {
            if (oldKeys[i] >= 0) this.put(oldKeys[i], oldVals[i])
        }
    }
}
```

```python
# Approach 1: a direct-address array. Keys and values lie in [0, 10⁶], so cell key
# holds the value itself, and -1 (never a real value) means "absent".
class DirectMap:
    def __init__(self) -> None:
        self.slots = [-1] * 1_000_001

    def put(self, key: int, value: int) -> None:
        self.slots[key] = value

    def get(self, key: int) -> int:
        return self.slots[key]

    def remove(self, key: int) -> None:
        self.slots[key] = -1


# Approaches 2 and 3: separate chaining. Each bucket is a linked list with a dummy head,
# so deleting the first node is the same as deleting a middle one: always fix prev.next.
class ChainNode:
    __slots__ = ("key", "value", "next")

    def __init__(self, key: int, value: int, nxt: "ChainNode | None") -> None:
        self.key = key
        self.value = value
        self.next = nxt


class ChainMap:
    # resize=False keeps the bucket count fixed (approach 2); True doubles it when the load passes 0.75 (approach 3).
    def __init__(self, capacity: int = 16, resize: bool = True) -> None:
        self.capacity = capacity
        self.resize = resize
        self.buckets = [ChainNode(-1, -1, None) for _ in range(capacity)]
        self.size = 0
        self.moved = 0  # nodes moved during rehashing, to measure the amortized cost

    # Returns the node just before the node holding key, or the last node of the chain if key is absent.
    def _find_prev(self, key: int) -> ChainNode:
        prev = self.buckets[key % self.capacity]
        while prev.next is not None and prev.next.key != key:
            prev = prev.next
        return prev

    def put(self, key: int, value: int) -> None:
        prev = self._find_prev(key)
        if prev.next is not None:
            prev.next.value = value  # key already present: update the value, don't append a duplicate node
            return
        prev.next = ChainNode(key, value, None)
        self.size += 1
        if self.resize and self.size > 0.75 * self.capacity:
            self._grow()

    def get(self, key: int) -> int:
        node = self._find_prev(key).next
        return -1 if node is None else node.value

    def remove(self, key: int) -> None:
        prev = self._find_prev(key)
        if prev.next is not None:
            prev.next = prev.next.next
            self.size -= 1

    # Double the bucket count, then move each node to its new bucket (key % new capacity).
    def _grow(self) -> None:
        old = self.buckets
        self.capacity *= 2
        self.buckets = [ChainNode(-1, -1, None) for _ in range(self.capacity)]
        for head in old:
            node = head.next
            while node is not None:
                nxt = node.next
                dst = self.buckets[node.key % self.capacity]
                node.next = dst.next
                dst.next = node
                self.moved += 1
                node = nxt

    def longest_chain(self) -> int:
        best = 0
        for head in self.buckets:
            length, node = 0, head.next
            while node is not None:
                length += 1
                node = node.next
            best = max(best, length)
        return best


# Approach 4: open addressing with linear probing. A deleted cell is marked with a tombstone (TOMB)
# so a probe sequence through it is not broken; a later insert may reuse the cell.
EMPTY, TOMB = -1, -2


class ProbeMap:
    def __init__(self, capacity: int = 16) -> None:  # capacity is always a power of 2
        self.capacity = capacity
        self.keys = [EMPTY] * capacity
        self.vals = [0] * capacity
        self.size = 0  # number of live keys
        self.used = 0  # live keys + tombstones, i.e. cells that are no longer EMPTY

    def _find(self, key: int) -> int:
        mask = self.capacity - 1
        i = key & mask
        while self.keys[i] != EMPTY:
            if self.keys[i] == key:
                return i
            i = (i + 1) & mask
        return -1

    def put(self, key: int, value: int) -> None:
        mask = self.capacity - 1
        i, tomb = key & mask, -1
        while self.keys[i] != EMPTY:
            if self.keys[i] == key:
                self.vals[i] = value
                return
            if self.keys[i] == TOMB and tomb < 0:
                tomb = i
            i = (i + 1) & mask
        if tomb >= 0:
            i = tomb  # reuse the first tombstone on the probe path
        else:
            self.used += 1
        self.keys[i], self.vals[i] = key, value
        self.size += 1
        # Keep at least half the cells EMPTY so every probe loop stops.
        if self.used * 2 > self.capacity:
            self._rehash(self.capacity * 2 if self.size * 4 > self.capacity else self.capacity)

    def get(self, key: int) -> int:
        i = self._find(key)
        return -1 if i < 0 else self.vals[i]

    def remove(self, key: int) -> None:
        i = self._find(key)
        if i >= 0:
            self.keys[i] = TOMB  # not EMPTY: that would cut the probe path of keys further along
            self.size -= 1

    # Rebuild the table with the live keys only; tombstones disappear.
    def _rehash(self, new_cap: int) -> None:
        old = list(zip(self.keys, self.vals))
        self.capacity = new_cap
        self.keys = [EMPTY] * new_cap
        self.vals = [0] * new_cap
        self.size = self.used = 0
        for k, v in old:
            if k >= 0:
                self.put(k, v)
```

```go
// Approach 1: a direct-address array. Keys and values lie in [0, 10⁶], so cell key
// holds the value itself, and -1 (never a real value) means "absent".
type DirectMap struct{ slots []int32 }

func NewDirectMap() *DirectMap {
	s := make([]int32, 1_000_001)
	for i := range s {
		s[i] = -1 // make gives all zeros, and 0 is a valid value
	}
	return &DirectMap{s}
}

func (m *DirectMap) Put(key, value int) { m.slots[key] = int32(value) }
func (m *DirectMap) Get(key int) int    { return int(m.slots[key]) }
func (m *DirectMap) Remove(key int)     { m.slots[key] = -1 }

// Approaches 2 and 3: separate chaining. Each bucket is a linked list with a dummy head,
// so deleting the first node is the same as deleting a middle one: always fix prev.next.
type chainNode struct {
	key, value int
	next       *chainNode
}

type ChainMap struct {
	buckets  []chainNode // each element is the dummy head of a chain
	capacity int
	size     int
	resize   bool // false keeps the bucket count fixed (approach 2); true doubles it when the load passes 0.75 (approach 3)
	moved    int  // nodes moved during rehashing, to measure the amortized cost
}

func NewChainMap(capacity int, resize bool) *ChainMap {
	return &ChainMap{buckets: make([]chainNode, capacity), capacity: capacity, resize: resize}
}

// Returns the node just before the node holding key, or the last node of the chain if key is absent.
func (m *ChainMap) findPrev(key int) *chainNode {
	prev := &m.buckets[key%m.capacity]
	for prev.next != nil && prev.next.key != key {
		prev = prev.next
	}
	return prev
}

func (m *ChainMap) Put(key, value int) {
	prev := m.findPrev(key)
	if prev.next != nil {
		prev.next.value = value // key already present: update the value, don't append a duplicate node
		return
	}
	prev.next = &chainNode{key, value, nil}
	m.size++
	if m.resize && 4*m.size > 3*m.capacity {
		m.grow()
	}
}

func (m *ChainMap) Get(key int) int {
	if node := m.findPrev(key).next; node != nil {
		return node.value
	}
	return -1
}

func (m *ChainMap) Remove(key int) {
	prev := m.findPrev(key)
	if prev.next != nil {
		prev.next = prev.next.next
		m.size--
	}
}

// Double the bucket count, then move each node to its new bucket (key % new capacity).
func (m *ChainMap) grow() {
	old := m.buckets
	m.capacity *= 2
	m.buckets = make([]chainNode, m.capacity)
	for i := range old {
		for node := old[i].next; node != nil; {
			next := node.next
			dst := &m.buckets[node.key%m.capacity]
			node.next = dst.next
			dst.next = node
			m.moved++
			node = next
		}
	}
}

func (m *ChainMap) longestChain() int {
	best := 0
	for i := range m.buckets {
		n := 0
		for node := m.buckets[i].next; node != nil; node = node.next {
			n++
		}
		best = max(best, n)
	}
	return best
}

// Approach 4: open addressing with linear probing. A deleted cell is marked with a tombstone (tomb)
// so a probe sequence through it is not broken; a later insert may reuse the cell.
const (
	empty = -1
	tomb  = -2
)

type ProbeMap struct {
	keys, vals []int
	capacity   int // always a power of 2
	size       int // number of live keys
	used       int // live keys + tombstones, i.e. cells that are no longer empty
}

func NewProbeMap(capacity int) *ProbeMap {
	m := &ProbeMap{keys: make([]int, capacity), vals: make([]int, capacity), capacity: capacity}
	for i := range m.keys {
		m.keys[i] = empty
	}
	return m
}

func (m *ProbeMap) find(key int) int {
	mask := m.capacity - 1
	for i := key & mask; m.keys[i] != empty; i = (i + 1) & mask {
		if m.keys[i] == key {
			return i
		}
	}
	return -1
}

func (m *ProbeMap) Put(key, value int) {
	mask := m.capacity - 1
	i, firstTomb := key&mask, -1
	for ; m.keys[i] != empty; i = (i + 1) & mask {
		if m.keys[i] == key {
			m.vals[i] = value
			return
		}
		if m.keys[i] == tomb && firstTomb < 0 {
			firstTomb = i
		}
	}
	if firstTomb >= 0 {
		i = firstTomb // reuse the first tombstone on the probe path
	} else {
		m.used++
	}
	m.keys[i], m.vals[i] = key, value
	m.size++
	// Keep at least half the cells empty so every probe loop stops.
	if m.used*2 > m.capacity {
		newCap := m.capacity
		if m.size*4 > m.capacity {
			newCap *= 2
		}
		m.rehash(newCap)
	}
}

func (m *ProbeMap) Get(key int) int {
	if i := m.find(key); i >= 0 {
		return m.vals[i]
	}
	return -1
}

func (m *ProbeMap) Remove(key int) {
	if i := m.find(key); i >= 0 {
		m.keys[i] = tomb // not empty: that would cut the probe path of keys further along
		m.size--
	}
}

// Rebuild the table with the live keys only; tombstones disappear.
func (m *ProbeMap) rehash(newCap int) {
	oldKeys, oldVals := m.keys, m.vals
	*m = *NewProbeMap(newCap)
	for i, k := range oldKeys {
		if k >= 0 {
			m.Put(k, oldVals[i])
		}
	}
}
```

```java
// Approach 1: a direct-address array. Keys and values lie in [0, 10⁶], so cell key
// holds the value itself, and -1 (never a real value) means "absent".
static class DirectMap implements IntMap {
    private final int[] slots = new int[1_000_001];

    DirectMap() { Arrays.fill(slots, -1); } // new int[] gives all zeros, and 0 is a valid value

    public void put(int key, int value) { slots[key] = value; }
    public int get(int key) { return slots[key]; }
    public void remove(int key) { slots[key] = -1; }
}

// Approaches 2 and 3: separate chaining. Each bucket is a linked list with a dummy head,
// so deleting the first node is the same as deleting a middle one: always fix prev.next.
static class Node {
    int key, value;
    Node next;
    Node(int key, int value, Node next) { this.key = key; this.value = value; this.next = next; }
}

static class ChainMap implements IntMap {
    private Node[] buckets;
    private int capacity, size;
    private final boolean resize; // false keeps the bucket count fixed (approach 2); true doubles it when the load passes 0.75 (approach 3)
    long moved = 0; // nodes moved during rehashing, to measure the amortized cost

    ChainMap(int capacity, boolean resize) {
        this.capacity = capacity;
        this.resize = resize;
        this.buckets = heads(capacity);
    }

    private static Node[] heads(int n) {
        Node[] b = new Node[n];
        for (int i = 0; i < n; i++) b[i] = new Node(-1, -1, null);
        return b;
    }

    // Returns the node just before the node holding key, or the last node of the chain if key is absent.
    private Node findPrev(int key) {
        Node prev = buckets[key % capacity];
        while (prev.next != null && prev.next.key != key) prev = prev.next;
        return prev;
    }

    public void put(int key, int value) {
        Node prev = findPrev(key);
        if (prev.next != null) {
            prev.next.value = value; // key already present: update the value, don't append a duplicate node
            return;
        }
        prev.next = new Node(key, value, null);
        size++;
        if (resize && size > 0.75 * capacity) grow();
    }

    public int get(int key) {
        Node node = findPrev(key).next;
        return node == null ? -1 : node.value;
    }

    public void remove(int key) {
        Node prev = findPrev(key);
        if (prev.next != null) {
            prev.next = prev.next.next;
            size--;
        }
    }

    // Double the bucket count, then move each node to its new bucket (key % new capacity).
    private void grow() {
        Node[] old = buckets;
        capacity *= 2;
        buckets = heads(capacity);
        for (Node head : old) {
            Node node = head.next;
            while (node != null) {
                Node next = node.next;
                Node dst = buckets[node.key % capacity];
                node.next = dst.next;
                dst.next = node;
                moved++;
                node = next;
            }
        }
    }
}

// Approach 4: open addressing with linear probing. A deleted cell is marked with a tombstone (TOMB)
// so a probe sequence through it is not broken; a later insert may reuse the cell.
static final int EMPTY = -1, TOMB = -2;

static class ProbeMap implements IntMap {
    private int[] keys, vals;
    private int capacity; // always a power of 2
    private int size = 0; // number of live keys
    private int used = 0; // live keys + tombstones, i.e. cells that are no longer EMPTY

    ProbeMap(int capacity) {
        this.capacity = capacity;
        keys = new int[capacity];
        vals = new int[capacity];
        Arrays.fill(keys, EMPTY);
    }

    private int find(int key) {
        int mask = capacity - 1;
        for (int i = key & mask; keys[i] != EMPTY; i = (i + 1) & mask) {
            if (keys[i] == key) return i;
        }
        return -1;
    }

    public void put(int key, int value) {
        int mask = capacity - 1, i = key & mask, tomb = -1;
        for (; keys[i] != EMPTY; i = (i + 1) & mask) {
            if (keys[i] == key) {
                vals[i] = value;
                return;
            }
            if (keys[i] == TOMB && tomb < 0) tomb = i;
        }
        if (tomb >= 0) i = tomb; // reuse the first tombstone on the probe path
        else used++;
        keys[i] = key;
        vals[i] = value;
        size++;
        // Keep at least half the cells EMPTY so every probe loop stops.
        if (used * 2 > capacity) rehash(size * 4 > capacity ? capacity * 2 : capacity);
    }

    public int get(int key) {
        int i = find(key);
        return i < 0 ? -1 : vals[i];
    }

    public void remove(int key) {
        int i = find(key);
        if (i >= 0) {
            keys[i] = TOMB; // not EMPTY: that would cut the probe path of keys further along
            size--;
        }
    }

    // Rebuild the table with the live keys only; tombstones disappear.
    private void rehash(int newCap) {
        int[] oldKeys = keys, oldVals = vals;
        capacity = newCap;
        keys = new int[newCap];
        vals = new int[newCap];
        Arrays.fill(keys, EMPTY);
        size = used = 0;
        for (int i = 0; i < oldKeys.length; i++) {
            if (oldKeys[i] >= 0) put(oldKeys[i], oldVals[i]);
        }
    }
}
```

```js
// Approach 1: a direct-address array. Keys and values lie in [0, 10⁶], so cell key
// holds the value itself, and -1 (never a real value) means "absent".
class DirectMap {
    slots = new Int32Array(1_000_001).fill(-1)
    put(key, value) { this.slots[key] = value }
    get(key) { return this.slots[key] }
    remove(key) { this.slots[key] = -1 }
}

// Approaches 2 and 3: separate chaining. Each bucket is a linked list with a dummy head,
// so deleting the first node is the same as deleting a middle one: always fix prev.next.
class ChainNode {
    constructor(key, value, next) {
        this.key = key
        this.value = value
        this.next = next
    }
}

class ChainMap {
    size = 0
    moved = 0 // nodes moved during rehashing, to measure the amortized cost

    // resize = false keeps the bucket count fixed (approach 2); true doubles it when the load passes 0.75 (approach 3).
    constructor(capacity = 16, resize = true) {
        this.capacity = capacity
        this.resize = resize
        this.buckets = ChainMap.heads(capacity)
    }

    static heads(n) {
        return Array.from({ length: n }, () => new ChainNode(-1, -1, null))
    }

    // Returns the node just before the node holding key, or the last node of the chain if key is absent.
    findPrev(key) {
        let prev = this.buckets[key % this.capacity]
        while (prev.next !== null && prev.next.key !== key) prev = prev.next
        return prev
    }

    put(key, value) {
        const prev = this.findPrev(key)
        if (prev.next !== null) {
            prev.next.value = value // key already present: update the value, don't append a duplicate node
            return
        }
        prev.next = new ChainNode(key, value, null)
        this.size++
        if (this.resize && this.size > 0.75 * this.capacity) this.grow()
    }

    get(key) {
        const node = this.findPrev(key).next
        return node === null ? -1 : node.value
    }

    remove(key) {
        const prev = this.findPrev(key)
        if (prev.next !== null) {
            prev.next = prev.next.next
            this.size--
        }
    }

    // Double the bucket count, then move each node to its new bucket (key % new capacity).
    grow() {
        const old = this.buckets
        this.capacity *= 2
        this.buckets = ChainMap.heads(this.capacity)
        for (const head of old) {
            let node = head.next
            while (node !== null) {
                const next = node.next
                const dst = this.buckets[node.key % this.capacity]
                node.next = dst.next
                dst.next = node
                this.moved++
                node = next
            }
        }
    }

    longestChain() {
        let best = 0
        for (const head of this.buckets) {
            let len = 0
            for (let n = head.next; n !== null; n = n.next) len++
            best = Math.max(best, len)
        }
        return best
    }
}

// Approach 4: open addressing with linear probing. A deleted cell is marked with a tombstone (TOMB)
// so a probe sequence through it is not broken; a later insert may reuse the cell.
const EMPTY = -1
const TOMB = -2

class ProbeMap {
    size = 0 // number of live keys
    used = 0 // live keys + tombstones, i.e. cells that are no longer EMPTY

    constructor(capacity = 16) { // capacity is always a power of 2
        this.capacity = capacity
        this.keys = new Int32Array(capacity).fill(EMPTY)
        this.vals = new Int32Array(capacity)
    }

    find(key) {
        const mask = this.capacity - 1
        let i = key & mask
        while (this.keys[i] !== EMPTY) {
            if (this.keys[i] === key) return i
            i = (i + 1) & mask
        }
        return -1
    }

    put(key, value) {
        const mask = this.capacity - 1
        let i = key & mask
        let tomb = -1
        while (this.keys[i] !== EMPTY) {
            if (this.keys[i] === key) {
                this.vals[i] = value
                return
            }
            if (this.keys[i] === TOMB && tomb < 0) tomb = i
            i = (i + 1) & mask
        }
        if (tomb >= 0) i = tomb // reuse the first tombstone on the probe path
        else this.used++
        this.keys[i] = key
        this.vals[i] = value
        this.size++
        // Keep at least half the cells EMPTY so every probe loop stops.
        if (this.used * 2 > this.capacity) {
            this.rehash(this.size * 4 > this.capacity ? this.capacity * 2 : this.capacity)
        }
    }

    get(key) {
        const i = this.find(key)
        return i < 0 ? -1 : this.vals[i]
    }

    remove(key) {
        const i = this.find(key)
        if (i >= 0) {
            this.keys[i] = TOMB // not EMPTY: that would cut the probe path of keys further along
            this.size--
        }
    }

    // Rebuild the table with the live keys only; tombstones disappear.
    rehash(newCap) {
        const oldKeys = this.keys
        const oldVals = this.vals
        this.capacity = newCap
        this.keys = new Int32Array(newCap).fill(EMPTY)
        this.vals = new Int32Array(newCap)
        this.size = 0
        this.used = 0
        for (let i = 0; i < oldKeys.length; i++) {
            if (oldKeys[i] >= 0) this.put(oldKeys[i], oldVals[i])
        }
    }
}
```

```php
<?php
// Approach 1: a direct-address array. Keys and values lie in [0, 10⁶], so cell key
// holds the value itself, and -1 (never a real value) means "absent".
// SplFixedArray is a contiguously indexed array, not a hash table like PHP's array.
class DirectMap {
    private SplFixedArray $slots;

    function __construct() {
        $this->slots = new SplFixedArray(1000001);
        for ($i = 0; $i <= 1000000; $i++) $this->slots[$i] = -1;
    }

    function put(int $key, int $value): void { $this->slots[$key] = $value; }
    function get(int $key): int { return $this->slots[$key]; }
    function remove(int $key): void { $this->slots[$key] = -1; }
}

// Approaches 2 and 3: separate chaining. Each bucket is a linked list with a dummy head,
// so deleting the first node is the same as deleting a middle one: always fix $prev->next.
class ChainNode {
    function __construct(public int $key, public int $value, public ?ChainNode $next) {}
}

class ChainMap {
    private array $buckets;
    private int $size = 0;
    public int $moved = 0; // nodes moved during rehashing, to measure the amortized cost

    // $resize = false keeps the bucket count fixed (approach 2); true doubles it when the load passes 0.75 (approach 3).
    function __construct(private int $capacity = 16, private bool $resize = true) {
        $this->buckets = self::heads($capacity);
    }

    private static function heads(int $n): array {
        $b = [];
        for ($i = 0; $i < $n; $i++) $b[] = new ChainNode(-1, -1, null);
        return $b;
    }

    // Returns the node just before the node holding key, or the last node of the chain if key is absent.
    private function findPrev(int $key): ChainNode {
        $prev = $this->buckets[$key % $this->capacity];
        while ($prev->next !== null && $prev->next->key !== $key) $prev = $prev->next;
        return $prev;
    }

    function put(int $key, int $value): void {
        $prev = $this->findPrev($key);
        if ($prev->next !== null) {
            $prev->next->value = $value; // key already present: update the value, don't append a duplicate node
            return;
        }
        $prev->next = new ChainNode($key, $value, null);
        $this->size++;
        if ($this->resize && $this->size > 0.75 * $this->capacity) $this->grow();
    }

    function get(int $key): int {
        $node = $this->findPrev($key)->next;
        return $node === null ? -1 : $node->value;
    }

    function remove(int $key): void {
        $prev = $this->findPrev($key);
        if ($prev->next !== null) {
            $prev->next = $prev->next->next;
            $this->size--;
        }
    }

    // Double the bucket count, then move each node to its new bucket (key % new capacity).
    private function grow(): void {
        $old = $this->buckets;
        $this->capacity *= 2;
        $this->buckets = self::heads($this->capacity);
        foreach ($old as $head) {
            $node = $head->next;
            while ($node !== null) {
                $next = $node->next;
                $dst = $this->buckets[$node->key % $this->capacity];
                $node->next = $dst->next;
                $dst->next = $node;
                $this->moved++;
                $node = $next;
            }
        }
    }
}

// Approach 4: open addressing with linear probing. A deleted cell is marked with a tombstone (TOMB)
// so a probe sequence through it is not broken; a later insert may reuse the cell.
// A never-used cell is FREE: PHP does not allow a constant named EMPTY because it clashes with the keyword empty.
const FREE = -1;
const TOMB = -2;

class ProbeMap {
    private array $keys;
    private array $vals;
    private int $size = 0; // number of live keys
    private int $used = 0; // live keys + tombstones, i.e. cells that are no longer FREE

    function __construct(private int $capacity = 16) { // capacity is always a power of 2
        $this->keys = array_fill(0, $capacity, FREE);
        $this->vals = array_fill(0, $capacity, 0);
    }

    private function find(int $key): int {
        $mask = $this->capacity - 1;
        for ($i = $key & $mask; $this->keys[$i] !== FREE; $i = ($i + 1) & $mask) {
            if ($this->keys[$i] === $key) return $i;
        }
        return -1;
    }

    function put(int $key, int $value): void {
        $mask = $this->capacity - 1;
        $i = $key & $mask;
        $tomb = -1;
        for (; $this->keys[$i] !== FREE; $i = ($i + 1) & $mask) {
            if ($this->keys[$i] === $key) {
                $this->vals[$i] = $value;
                return;
            }
            if ($this->keys[$i] === TOMB && $tomb < 0) $tomb = $i;
        }
        if ($tomb >= 0) $i = $tomb; // reuse the first tombstone on the probe path
        else $this->used++;
        $this->keys[$i] = $key;
        $this->vals[$i] = $value;
        $this->size++;
        // Keep at least half the cells FREE so every probe loop stops.
        if ($this->used * 2 > $this->capacity) {
            $this->rehash($this->size * 4 > $this->capacity ? $this->capacity * 2 : $this->capacity);
        }
    }

    function get(int $key): int {
        $i = $this->find($key);
        return $i < 0 ? -1 : $this->vals[$i];
    }

    function remove(int $key): void {
        $i = $this->find($key);
        if ($i >= 0) {
            $this->keys[$i] = TOMB; // not FREE: that would cut the probe path of keys further along
            $this->size--;
        }
    }

    // Rebuild the table with the live keys only; tombstones disappear.
    private function rehash(int $newCap): void {
        $oldKeys = $this->keys;
        $oldVals = $this->vals;
        $this->capacity = $newCap;
        $this->keys = array_fill(0, $newCap, FREE);
        $this->vals = array_fill(0, $newCap, 0);
        $this->size = $this->used = 0;
        foreach ($oldKeys as $i => $k) {
            if ($k >= 0) $this->put($k, $oldVals[$i]);
        }
    }
}
```

```rust
// Approach 1: a direct-address array. Keys and values lie in [0, 10⁶], so cell key
// holds the value itself, and -1 (never a real value) means "absent".
struct DirectMap {
    slots: Vec<i32>,
}

impl DirectMap {
    fn new() -> Self {
        DirectMap { slots: vec![-1; 1_000_001] }
    }
    fn put(&mut self, key: i32, value: i32) {
        self.slots[key as usize] = value;
    }
    fn get(&self, key: i32) -> i32 {
        self.slots[key as usize]
    }
    fn remove(&mut self, key: i32) {
        self.slots[key as usize] = -1;
    }
}

// Approaches 2 and 3: separate chaining. In Rust, an Option<Box<Node>> linked list
// means fighting the borrow checker link by link, so each bucket here is a Vec of (key, value) pairs.
// The idea is the same: keys in one bucket share one "chain" and are scanned in order.
struct ChainMap {
    buckets: Vec<Vec<(i32, i32)>>,
    size: usize,
    resize: bool, // false keeps the bucket count fixed (approach 2); true doubles it when the load passes 0.75 (approach 3)
}

impl ChainMap {
    fn new(capacity: usize, resize: bool) -> Self {
        ChainMap { buckets: vec![Vec::new(); capacity], size: 0, resize }
    }

    fn slot(&self, key: i32) -> usize {
        key as usize % self.buckets.len()
    }

    fn put(&mut self, key: i32, value: i32) {
        let b = self.slot(key);
        if let Some(entry) = self.buckets[b].iter_mut().find(|e| e.0 == key) {
            entry.1 = value; // key already present: update the value, don't push a duplicate pair
            return;
        }
        self.buckets[b].push((key, value));
        self.size += 1;
        if self.resize && 4 * self.size > 3 * self.buckets.len() {
            self.grow();
        }
    }

    fn get(&self, key: i32) -> i32 {
        self.buckets[self.slot(key)].iter().find(|e| e.0 == key).map_or(-1, |e| e.1)
    }

    fn remove(&mut self, key: i32) {
        let b = self.slot(key);
        if let Some(pos) = self.buckets[b].iter().position(|e| e.0 == key) {
            self.buckets[b].swap_remove(pos); // order inside a bucket does not matter
            self.size -= 1;
        }
    }

    // Double the bucket count, then move each pair to its new bucket (key % new bucket count).
    fn grow(&mut self) {
        let cap = self.buckets.len() * 2;
        let old = std::mem::replace(&mut self.buckets, vec![Vec::new(); cap]);
        for (key, value) in old.into_iter().flatten() {
            self.buckets[key as usize % cap].push((key, value));
        }
    }
}

// Approach 4: open addressing with linear probing. A deleted cell is marked with a tombstone (TOMB)
// so a probe sequence through it is not broken; a later insert may reuse the cell.
const EMPTY: i32 = -1;
const TOMB: i32 = -2;

struct ProbeMap {
    keys: Vec<i32>,
    vals: Vec<i32>,
    size: usize, // number of live keys
    used: usize, // live keys + tombstones, i.e. cells that are no longer EMPTY
}

impl ProbeMap {
    fn new(capacity: usize) -> Self {
        // capacity is always a power of 2
        ProbeMap { keys: vec![EMPTY; capacity], vals: vec![0; capacity], size: 0, used: 0 }
    }

    fn find(&self, key: i32) -> Option<usize> {
        let mask = self.keys.len() - 1;
        let mut i = key as usize & mask;
        while self.keys[i] != EMPTY {
            if self.keys[i] == key {
                return Some(i);
            }
            i = (i + 1) & mask;
        }
        None
    }

    fn put(&mut self, key: i32, value: i32) {
        let cap = self.keys.len();
        let mask = cap - 1;
        let mut i = key as usize & mask;
        let mut tomb = None;
        while self.keys[i] != EMPTY {
            if self.keys[i] == key {
                self.vals[i] = value;
                return;
            }
            if self.keys[i] == TOMB && tomb.is_none() {
                tomb = Some(i);
            }
            i = (i + 1) & mask;
        }
        match tomb {
            Some(t) => i = t, // reuse the first tombstone on the probe path
            None => self.used += 1,
        }
        self.keys[i] = key;
        self.vals[i] = value;
        self.size += 1;
        // Keep at least half the cells EMPTY so every probe loop stops.
        if self.used * 2 > cap {
            self.rehash(if self.size * 4 > cap { cap * 2 } else { cap });
        }
    }

    fn get(&self, key: i32) -> i32 {
        self.find(key).map_or(-1, |i| self.vals[i])
    }

    fn remove(&mut self, key: i32) {
        if let Some(i) = self.find(key) {
            self.keys[i] = TOMB; // not EMPTY: that would cut the probe path of keys further along
            self.size -= 1;
        }
    }

    // Rebuild the table with the live keys only; tombstones disappear.
    fn rehash(&mut self, new_cap: usize) {
        let old = std::mem::replace(self, ProbeMap::new(new_cap));
        for (k, v) in old.keys.into_iter().zip(old.vals) {
            if k >= 0 {
                self.put(k, v);
            }
        }
    }
}
```

Each file runs all four approaches on 8 cases. 7 cases are hand-written operation sequences: insert, update, delete, keys sharing a bucket, deleting an absent key, the edges 0 and 10⁶, a tombstone in the middle of a probe path, and 1000 keys, enough to grow several times. The 8th case is 20,000 random operations on 2000 keys, checking every `get` against that language's built-in map. The Rust version uses a `Vec` of pairs for each bucket instead of a linked list (see the traps). The downloadable files keep their comments in Vietnamese. The result in all seven languages:

```text
8/8 cases passed
```

## Misconceptions and common traps

- **`put` appends a node for an existing key.** I ran the buggy version: `put(3, 1)` then `put(3, 2)` leaves two nodes for key 3. `get(3)` returns 1 because it meets the old node first. After `remove(3)` only one node goes, and `get(3)` returns 2 instead of -1. Look the key up first, and if it exists, update the value in place.
- **Deleting in open addressing by resetting the cell to empty.** The probe path of later keys gets cut. With 1, 17 and 33 in the same bucket, deleting 17 with `EMPTY` makes `get(33)` return -1. Use a [[en/concepts/tombstone-deletion|tombstone]].
- **Forgetting to initialize with `-1`.** `make([]int32, n)` in Go, `new int[n]` in Java and `vec![0; n]` give all zeros, and 0 is a valid value. Without filling in `-1`, `get` on an absent key returns 0.
- **`%` with negative numbers.** This problem promises non-negative keys. With a negative key, `-7 % 16` is -7 in JS, Java, Go, Rust and PHP, a negative array index. Python gives 9. Use `((k % m) + m) % m`, or `k & (m − 1)` when m is a power of 2.
- **Growing cannot rescue a poor hash function.** 1000 keys that are multiples of 1024 give a chain of 500 even after growing. Java's `Integer.hashCode()` returns the value itself, and `HashMap` itself mixes in the high bits to fix exactly this.
- **Java: unboxing `null`.** With a `HashMap<Integer, Integer>`, `int v = map.get(key)` throws a `NullPointerException` when the key is absent. Use `getOrDefault(key, -1)`.
- **PHP: a constant named `EMPTY` is invalid.** `const EMPTY = -1;` is a syntax error, because `empty` is a keyword and PHP keywords are case-insensitive. The PHP version names it `FREE`. Also, PHP's `array` is already an ordered hash table, so using an `array` as the "direct array" quietly uses a hash map. The PHP version uses `SplFixedArray` for approach 1.
- **JavaScript: a plain object is not a number map.** Keys of `{}` are always converted to strings, so `obj[1]` and `obj["1"]` are the same. `Map` keeps the key type. This problem forbids both, so the JS version uses an `Int32Array` and hand-written classes.
- **Rust: linked lists are hard to write.** Editing an `Option<Box<Node>>` in place runs straight into the borrow checker. A `Vec<(i32, i32)>` per bucket is still separate chaining: scan the bucket in order, and delete with `swap_remove` because the order inside a bucket does not matter.

## Self-check questions

> [!question]- Why does `-1` work as the "absent" mark in the direct-address approach?
> Because the problem promises values in [0, 10⁶], no real value is -1. If values could be negative, you would need a separate flag array, or a mark value outside the value range.

> [!question]- How does the dummy node at the head of each chain help `remove`?
> It gives the first real node a node before it. Every deletion is `prev.next = prev.next.next`, with no special branch to fix the bucket's head pointer when the first node goes.

> [!question]- The table doubles at α > 0.75, starting from 16 buckets. After 10⁵ `put` calls with distinct keys, roughly how many node moves happen in total?
> The table grows when the key count passes 12, 24, 48, … and each growth moves every key present. The total is 12 + 24 + … + 98,304 ≈ 2 · 98,304, around 2 · 10⁵ if every key is distinct, i.e. fewer than 2 moves per key. The measurement above gives 98,305 because 10⁵ random keys contain repeats (about 95,000 distinct keys), so the last growth at 98,304 keys never happens.

> [!question]- In open addressing, why may `get` stop at an `EMPTY` cell but not at a tombstone?
> An `EMPTY` cell never held a key. If the key you are looking for is in the table, it was placed in the first empty cell on its probe path when it was inserted, that is, before this `EMPTY` cell. A tombstone did hold a key, and that cell may have been busy when the wanted key was inserted, so the key may sit further along.

## References

- [LeetCode 706: Design HashMap](https://leetcode.com/problems/design-hashmap/)
- [Java SE 21: HashMap](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html). The default load factor of 0.75, the 16 initial buckets, and why 0.75 was chosen.
- [OpenJDK: HashMap.java](https://github.com/openjdk/jdk/blob/master/src/java.base/share/classes/java/util/HashMap.java). The `hash()` function mixes the high 16 bits into the low 16 bits before picking a bucket.
- [Wikipedia: Linear probing](https://en.wikipedia.org/wiki/Linear_probing). The average number of probes by load factor (Knuth's analysis) and how deletion works.
- [PHP manual: List of reserved words](https://www.php.net/manual/en/reserved.keywords.php)
