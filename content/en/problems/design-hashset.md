---
title: "Design HashSet"
description: "Build an integer set without a hashing library: from an O(n) scanned list and an index-marked array to a hash table with separate chaining and one with linear probing and tombstones, with measurements and the traps of deleting."
date: 2026-12-09
tags: [algorithms, neetcode, hashing, design]
type: problem
lc: 705
level: intermediate
draft: false
lang: en
sources:
  - https://leetcode.com/problems/design-hashset/
  - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html
  - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayList.html#remove(int)
  - https://doc.rust-lang.org/std/vec/struct.Vec.html#method.swap_remove
  - https://go.dev/ref/spec#Appending_and_copying_slices
---

> [!tldr] Quick read
> - Keys lie in [0, 10⁶] and there are at most 10⁴ calls. A marker array of 10⁶ + 1 cells is already enough, O(1) per operation. But the problem wants a **hash table** built by hand: a much smaller array, with each key sent to slot `key % m`.
> - Two keys in the same slot are a [[en/concepts/hash-collision|collision]]. There are two ways to live with collisions: [[en/concepts/separate-chaining|separate chaining]] (each slot holds a small list) and [[en/concepts/open-addressing|open addressing]] (a taken slot sends you to the next one).
> - The number of keys divided by the number of slots is the [[en/concepts/load-factor|load factor]]. Let it grow too large and every lookup walks far; past a threshold, grow the array and redistribute every key.
> - With open addressing, a delete must not leave the slot empty. An empty slot stops the probe early and a key further along "disappears". Put a [[en/concepts/tombstone-deletion|tombstone]] there instead.

> [!info] Context
> This is LeetCode problem 705, on [[en/posts/2026-12-09-neetcode-hash-table-design|station 09: Hash Table Design]] of **the NeetCode Line: Arrays and Strings**. Earlier stations used the built-in `Set` and `Map` as a black box. This station opens the box: write the hashing, the collision handling and the growing by hand. You only need arrays, the remainder operation and how to write a class with a few methods.

> [!abstract]- Quick glossary for this post (click to open)
> - A [[en/concepts/hash-set|hash set]] is a structure that answers "is this key here yet?" in O(1) on average.
> - A **hash function** maps a key to a slot index. In this problem it is just `key % m`, where m is the number of slots.
> - A **slot** (bucket) is one position in the hash table's main array.
> - A [[en/concepts/hash-collision|collision]] is two different keys landing in the same slot.
> - [[en/concepts/separate-chaining|Separate chaining]]: each slot holds a list of the keys that land in it.
> - [[en/concepts/open-addressing|Open addressing]]: every key sits directly in the array; a busy slot sends you probing to another one. This problem uses linear probing: try the next slot.
> - The [[en/concepts/load-factor|load factor]] is the number of keys divided by the number of slots.
> - A [[en/concepts/tombstone-deletion|tombstone]] is a marker saying "a key used to be here, it was deleted, keep probing".
> - A [[en/concepts/bitmask|bitmask]] (bitset): each bit of an integer records one yes-or-no answer.
> - [[en/concepts/amortized-o1|Amortized O(1)]]: an occasional operation is expensive (growing the array), but spread over all operations each one is still O(1).

## Picture it first: the row of lockers at a supermarket

A supermarket has a row of lockers numbered 0 to m − 1. Each customer holds a numbered ticket (the key). The attendant keeps no book of who is in which locker, only a rule: customer `key` uses locker `key % m`. To know whether a customer has left a bag, the attendant opens exactly that one locker instead of searching the whole row.

Trouble starts when two customers get the same locker number. Supermarket A puts hooks in each locker so it can hold several bags: that is separate chaining. Supermarket B allows one bag per locker; if yours is taken, you use the next one: that is linear probing. At supermarket B, when a customer collects a bag, the attendant does not leave the locker bare but hangs a sign "collected, check the next locker". Without that sign, someone looking for a customer further along would see an empty locker, assume the row ended and give up.

| Everyday life | Concept |
|---|---|
| The number on the ticket | the key `key` |
| The rule "ticket k uses locker k % m" | the hash function `key % m` |
| A million lockers, one per ticket number | an index-marked array |
| Two customers with the same locker number | a [[en/concepts/hash-collision\|collision]] |
| Hooks holding several bags in one locker | [[en/concepts/separate-chaining\|separate chaining]] |
| Locker taken, use the next one | [[en/concepts/open-addressing\|linear probing]] |
| The sign "collected, check the next" | a [[en/concepts/tombstone-deletion\|tombstone]] |
| Over half full, build a new row twice as long | the [[en/concepts/load-factor\|load factor]] and growing |

```mermaid
flowchart TB
  A["contains(key)"]
  B["i = key % m"]
  C["slot i truly empty?"]
  D["not present<br/>return false"]
  E["slot i holds key?"]
  F["present<br/>return true"]
  G["other key<br/>or tombstone:<br/>i = i + 1"]
  A --> B --> C
  C -- "yes" --> D
  C -- "no" --> E
  E -- "yes" --> F
  E -- "no" --> G --> C
```

## The problem: an integer set without a library

Write a class `MyHashSet` with three methods. `add(key)` puts the key in the set, `remove(key)` takes it out (and does nothing if it is absent), and `contains(key)` says whether the key is in the set. Keys lie in [0, 10⁶] and there are at most 10⁴ calls in total. Built-in hash table libraries are not allowed. [The original LeetCode 705](https://leetcode.com/problems/design-hashset/)

For example: add 1, add 2, look up 1 and get `true`, look up 3 and get `false`, add 2 again (nothing changes), remove 2, look up 2 and get `false`.

I used to think a hash table was something complicated buried deep in the runtime. It turns out the core is only three ideas: an array, a remainder, and a rule for when two keys collide. The hard part sits in two places few people think of at first: how to delete without breaking the search path of another key, and when to grow the array.

## How it works

### Approach 1: a list, scanning every element

Keep every key in an array. `add` scans to see whether the key is there before appending, `contains` scans the whole array, and `remove` finds the position, swaps it with the last element and drops the last. Order in a set does not matter, so swapping with the last is valid and avoids shifting the whole array.

Each operation is O(n), where n is the current number of keys. With 10⁴ calls it still passes, but it is the baseline that shows how much faster a hash table is.

### Approach 2: direct addressing

Keys never exceed 10⁶, so use the key itself as the index: an array of 10⁶ + 1 cells, where cell `key` records present or not. All three operations are O(1), and there are no collisions.

The price is memory, and it depends on the language more than I expected. I measured it in Python and PHP:

| Storing 10⁶ + 1 cells as | Memory |
|---|---|
| Python `[False] * 1000001` | 8,000,064 bytes (each cell is an 8-byte pointer) |
| Python `bytearray(1000001)` | 1,000,058 bytes |
| Python `bytearray(125001)`, 1 bit per key | 125,058 bytes |
| PHP `array_fill(0, 1000001, false)` | about 16.8 MB |
| PHP `str_repeat("0", 1000001)` | about 1 MB |

The 1-bit version is called a bitset: key `key` lives in word `key >> 5` (32-bit words) or `key >> 6` (64-bit words), at bit `key & 31` or `key & 63`. Set the bit with `|=`, clear it with `&= ~`, and read it by shifting right and taking `& 1`.

This only works when keys are small, dense integers. If keys are strings, or integers up to 2³¹, there cannot be one cell per key.

### Approach 3: separate chaining

Use m slots, with m much smaller than the key range. Each slot holds a small list of the keys with the same `key % m`. All three operations scan only the list in exactly one slot.

```mermaid
flowchart TB
  K["add(1541)"]
  H["1541 % 769 = 3"]
  subgraph B3["slot 3"]
    direction LR
    X["3"] --> Y["772"] --> Z["1541"]
  end
  K --> H --> B3
```

If the keys spread evenly, each list has average length equal to the load factor α = n / m, so each operation costs O(1 + α). The version in the code starts with m = 769. When n passes 0.75 · m, it builds a new array of 2m + 1 slots and redistributes every key, because `key % m` changes when m changes. That growth costs O(n), but the array doubles each time, so spread over every `add` it is still [[en/concepts/amortized-o1|amortized O(1)]]. The 0.75 threshold is also the default load factor of Java's `HashMap`.

**Why the slot count should be prime.** `key % m` only looks at the remainder. If m = 1024, the remainder depends only on the lowest 10 bits of the key, and every key with the same low 10 bits piles into one slot. I put 1000 keys that are all multiples of 1024 into two tables:

| Slot count m | Slots with keys | Fullest slot |
|---|---|---|
| 1024 | 1 | 1000 keys |
| 1031 (prime) | 1000 | 1 key |

With m = 1024, the hash table turns into one list of length 1000. A prime shares no factor with the step of the data, so evenly spaced keys still spread out. Real libraries often use a power of 2 for m so they can use a fast `&`, but they mix the hash bits before taking the remainder to compensate.

### Approach 4: open addressing, linear probing

There are no lists: every key sits directly in one flat array. Key `key` tries slot `key % m`; if another key is there, it tries the next slot, wrapping to 0 at the end. `contains` probes the same path and stops when it meets the right key (present) or a **truly empty** slot (absent).

That stopping rule is exactly what makes deleting hard. Say m = 17, add 4 and then 21. Slot 4 already holds 4, so 21 (also 21 % 17 = 4) sits in slot 5. If deleting 4 leaves slot 4 empty again, `contains(21)` starts at slot 4, sees it empty and returns `false`. I ran this broken version: it prints exactly `contains(21) = false`.

```mermaid
flowchart TB
  S1["add 4, add 21<br/>slot 4 = 4, slot 5 = 21"]
  S2["remove 4"]
  W["slot 4 left empty"]
  WR["contains(21):<br/>slot 4 empty, stop<br/>returns false (wrong)"]
  T["slot 4 = tombstone"]
  TR["contains(21):<br/>slot 4 tombstone, go on<br/>slot 5 = 21, true"]
  S1 --> S2
  S2 -- "broken" --> W --> WR
  S2 -- "correct" --> T --> TR
```

The correct version writes a special value TOMB into the deleted slot. A lookup treats a tombstone as occupied: keep probing. An insert treats it as empty: it can be reused.

Tombstones have their own cost: they hold no key but still lengthen the probe path. The version in the code counts keys and tombstones together. When that total passes half the array, it rebuilds the array and drops every tombstone. The new array doubles if real keys fill more than a quarter of it; otherwise it keeps the old size and only clears the tombstones. The load factor stays below 0.5 because linear probing tends to form runs of adjacent slots: a key that lands in the middle of a run has to walk to its end.

| Approach | add / remove / contains | Memory | Notes |
|---|---|---|---|
| List | O(n) | O(n) | baseline |
| Marker array | O(1) | O(U), U = 10⁶ + 1 | only for small, dense keys |
| Bitset | O(1) | O(U / 8) bytes | as above, 8 times smaller |
| Separate chaining | O(1) on average | O(n + m) | grows when α > 0.75 |
| Linear probing | O(1) on average | O(m) | deletes with tombstones, keeps α < 0.5 |

### Measurement: five approaches

The TypeScript version adds n random keys in [0, 10⁶] and then does n lookups. One run on my machine:

| n | Approach | Time |
|---|---|---|
| 10⁴ | List | about 75 ms |
| 10⁴ | Separate chaining | about 8 ms |
| 10⁵ | Bool array | about 4 ms |
| 10⁵ | Bitset | about 4 ms |
| 10⁵ | Separate chaining | about 80 ms |
| 10⁵ | Linear probing | about 16 ms |
| 10⁵ | Built-in `Set` | about 9 ms |

The list is about 10 times slower than separate chaining already at 10⁴. The marker array is fastest because it neither hashes nor probes. Separate chaining at 10⁵ is about 5 times slower than linear probing. My guess is that it creates a separate small JS array for every slot and recreates all of them on each growth; I have not measured that part on its own. The millisecond figures vary by tens of percent between runs, so read only the ratios.

## Runnable example

Each file runs the five approaches on 6 hand-written operation sequences (including the edges 0 and 10⁶, deliberately colliding keys, the tombstone trap, and 1000 keys that force the array to grow many times). It also runs 2 sequences of 20,000 random operations, checking every answer against the language's built-in set. The first random sequence packs keys into [0, 300) so collisions and tombstones are dense.

[TypeScript](../code/neetcode-design-hashset/solution.ts) · [Python](../code/neetcode-design-hashset/solution.py) · [Go](../code/neetcode-design-hashset/solution.go) · [Java](../code/neetcode-design-hashset/solution.java) · [JavaScript](../code/neetcode-design-hashset/solution.js) · [PHP](../code/neetcode-design-hashset/solution.php) · [Rust](../code/neetcode-design-hashset/solution.rs)

```ts
// Keys lie in [0, 10^6]. Each class has add, remove, contains as the problem asks.

// Approach 1: one list, scan every element. O(n) per operation.
class ListSet {
    private items: number[] = []
    add(key: number): void {
        if (!this.contains(key)) this.items.push(key)
    }
    remove(key: number): void {
        const i = this.items.indexOf(key)
        if (i >= 0) {
            this.items[i] = this.items[this.items.length - 1] // swap with the last element, then drop the last
            this.items.pop()
        }
    }
    contains(key: number): boolean {
        return this.items.indexOf(key) >= 0
    }
}

// Approach 2: direct addressing. Cell number key records present or not. O(1), costs 10^6 + 1 bytes.
class BoolSet {
    private seen = new Uint8Array(1_000_001)
    add(key: number): void { this.seen[key] = 1 }
    remove(key: number): void { this.seen[key] = 0 }
    contains(key: number): boolean { return this.seen[key] === 1 }
}

// Approach 2b: as above, but each key costs only 1 bit: 31,251 32-bit words, about 125 KB.
class BitSet {
    private words = new Uint32Array((1_000_001 + 31) >>> 5)
    add(key: number): void { this.words[key >>> 5] |= 1 << (key & 31) }
    remove(key: number): void { this.words[key >>> 5] &= ~(1 << (key & 31)) }
    contains(key: number): boolean { return ((this.words[key >>> 5] >>> (key & 31)) & 1) === 1 }
}

// Approach 3: separate chaining. Each bucket holds a small list of the keys with the same
// key % m. Start with m = 769 (a prime); when the key count passes 0.75 · m, double
// the bucket count (2m + 1) and redistribute. O(1) on average.
class ChainSet {
    private buckets: number[][] = Array.from({ length: 769 }, () => [])
    private size = 0
    private slot(key: number): number[] {
        return this.buckets[key % this.buckets.length]
    }
    add(key: number): void {
        const b = this.slot(key)
        if (b.includes(key)) return
        b.push(key)
        this.size++
        if (this.size > 0.75 * this.buckets.length) this.grow()
    }
    remove(key: number): void {
        const b = this.slot(key)
        const i = b.indexOf(key)
        if (i < 0) return
        b[i] = b[b.length - 1]
        b.pop()
        this.size--
    }
    contains(key: number): boolean {
        return this.slot(key).includes(key)
    }
    private grow(): void {
        const old = this.buckets
        this.buckets = Array.from({ length: 2 * old.length + 1 }, () => [])
        for (const b of old) for (const key of b) this.slot(key).push(key)
    }
}

// Approach 4: open addressing, linear probing. One flat array; on a collision, try the next slot.
// A delete must not leave the slot empty (that cuts the probe chain); it writes the tombstone TOMB.
// Keep (keys + tombstones) ≤ half the array; past that, rebuild the array and drop every tombstone.
const EMPTY = -1
const TOMB = -2
class ProbeSet {
    private slots = new Int32Array(17).fill(EMPTY)
    private size = 0
    private tombs = 0
    private find(key: number): number {
        const cap = this.slots.length
        let i = key % cap
        while (this.slots[i] !== EMPTY) { // a tombstone does not stop the probe
            if (this.slots[i] === key) return i
            i = (i + 1) % cap
        }
        return -1
    }
    add(key: number): void {
        if (this.find(key) >= 0) return
        if ((this.size + this.tombs + 1) * 2 > this.slots.length) {
            this.rebuild(this.size * 4 > this.slots.length ? 2 * this.slots.length + 1 : this.slots.length)
        }
        const cap = this.slots.length
        let i = key % cap
        while (this.slots[i] !== EMPTY && this.slots[i] !== TOMB) i = (i + 1) % cap
        if (this.slots[i] === TOMB) this.tombs-- // reuse the first tombstone met
        this.slots[i] = key
        this.size++
    }
    remove(key: number): void {
        const i = this.find(key)
        if (i < 0) return
        this.slots[i] = TOMB
        this.size--
        this.tombs++
    }
    contains(key: number): boolean {
        return this.find(key) >= 0
    }
    private rebuild(cap: number): void {
        const old = this.slots
        this.slots = new Int32Array(cap).fill(EMPTY)
        this.size = 0
        this.tombs = 0
        for (const key of old) if (key >= 0) this.add(key)
    }
}
```

```python
# Keys lie in [0, 10^6]. Each class has add, remove, contains as the problem asks.


# Approach 1: one list, scan every element. O(n) per operation.
class ListSet:
    def __init__(self):
        self.items = []

    def add(self, key: int) -> None:
        if key not in self.items:
            self.items.append(key)

    def remove(self, key: int) -> None:
        if key in self.items:
            i = self.items.index(key)
            self.items[i] = self.items[-1]  # swap with the last element, then drop the last
            self.items.pop()

    def contains(self, key: int) -> bool:
        return key in self.items


# Approach 2: direct addressing. bytearray takes exactly 1 byte per cell;
# [False] * (10**6 + 1) costs 8 bytes per cell (each cell is a pointer).
class BoolSet:
    def __init__(self):
        self.seen = bytearray(1_000_001)

    def add(self, key: int) -> None:
        self.seen[key] = 1

    def remove(self, key: int) -> None:
        self.seen[key] = 0

    def contains(self, key: int) -> bool:
        return self.seen[key] == 1


# Approach 2b: 1 bit per key, 125,001 bytes.
class BitSet:
    def __init__(self):
        self.bits = bytearray((1_000_001 + 7) // 8)

    def add(self, key: int) -> None:
        self.bits[key >> 3] |= 1 << (key & 7)

    def remove(self, key: int) -> None:
        self.bits[key >> 3] &= ~(1 << (key & 7)) & 0xFF  # ~ gives a negative number in Python

    def contains(self, key: int) -> bool:
        return (self.bits[key >> 3] >> (key & 7)) & 1 == 1


# Approach 3: separate chaining. Each bucket holds a list of the keys with the same key % m. Start with m = 769
# (a prime); when the key count passes 0.75 · m, switch to 2m + 1 buckets and redistribute.
class ChainSet:
    def __init__(self):
        self.buckets = [[] for _ in range(769)]  # [[]] * 769 would be 769 names for the SAME list
        self.size = 0

    def _slot(self, key: int) -> list:
        return self.buckets[key % len(self.buckets)]

    def add(self, key: int) -> None:
        b = self._slot(key)
        if key in b:
            return
        b.append(key)
        self.size += 1
        if self.size > 0.75 * len(self.buckets):
            self._grow()

    def remove(self, key: int) -> None:
        b = self._slot(key)
        if key in b:
            i = b.index(key)
            b[i] = b[-1]
            b.pop()
            self.size -= 1

    def contains(self, key: int) -> bool:
        return key in self._slot(key)

    def _grow(self) -> None:
        old = self.buckets
        self.buckets = [[] for _ in range(2 * len(old) + 1)]
        for b in old:
            for key in b:
                self._slot(key).append(key)


# Approach 4: open addressing, linear probing, delete with the tombstone TOMB.
# Keep (keys + tombstones) ≤ half the array; past that, rebuild the array and drop every tombstone.
EMPTY, TOMB = -1, -2


class ProbeSet:
    def __init__(self, cap: int = 17):
        self.slots = [EMPTY] * cap
        self.size = 0
        self.tombs = 0

    def _find(self, key: int) -> int:
        cap = len(self.slots)
        i = key % cap
        while self.slots[i] != EMPTY:  # a tombstone does not stop the probe
            if self.slots[i] == key:
                return i
            i = (i + 1) % cap
        return -1

    def add(self, key: int) -> None:
        if self._find(key) >= 0:
            return
        cap = len(self.slots)
        if (self.size + self.tombs + 1) * 2 > cap:
            self._rebuild(2 * cap + 1 if self.size * 4 > cap else cap)
            cap = len(self.slots)
        i = key % cap
        while self.slots[i] != EMPTY and self.slots[i] != TOMB:
            i = (i + 1) % cap
        if self.slots[i] == TOMB:
            self.tombs -= 1  # reuse the first tombstone met
        self.slots[i] = key
        self.size += 1

    def remove(self, key: int) -> None:
        i = self._find(key)
        if i >= 0:
            self.slots[i] = TOMB
            self.size -= 1
            self.tombs += 1

    def contains(self, key: int) -> bool:
        return self._find(key) >= 0

    def _rebuild(self, cap: int) -> None:
        old = self.slots
        self.slots = [EMPTY] * cap
        self.size = self.tombs = 0
        for key in old:
            if key >= 0:
                self.add(key)
```

```go
// Keys lie in [0, 10^6]. Each type has Add, Remove, Contains as the problem asks.

// Approach 1: one slice, scan every element. O(n) per operation.
type ListSet struct{ items []int }

func (s *ListSet) index(key int) int {
	for i, v := range s.items {
		if v == key {
			return i
		}
	}
	return -1
}
func (s *ListSet) Add(key int) {
	if s.index(key) < 0 {
		s.items = append(s.items, key)
	}
}
func (s *ListSet) Remove(key int) {
	if i := s.index(key); i >= 0 {
		last := len(s.items) - 1
		s.items[i] = s.items[last] // swap with the last element, then cut off the last
		s.items = s.items[:last]
	}
}
func (s *ListSet) Contains(key int) bool { return s.index(key) >= 0 }

// Approach 2: direct addressing, 1 byte per cell (a Go bool takes 1 byte).
type BoolSet struct{ seen [1_000_001]bool }

func (s *BoolSet) Add(key int)           { s.seen[key] = true }
func (s *BoolSet) Remove(key int)        { s.seen[key] = false }
func (s *BoolSet) Contains(key int) bool { return s.seen[key] }

// Approach 2b: 1 bit per key, 15,626 64-bit words.
type BitSet struct{ words [(1_000_001 + 63) / 64]uint64 }

func (s *BitSet) Add(key int)           { s.words[key>>6] |= 1 << (key & 63) }
func (s *BitSet) Remove(key int)        { s.words[key>>6] &^= 1 << (key & 63) }
func (s *BitSet) Contains(key int) bool { return s.words[key>>6]>>(key&63)&1 == 1 }

// Approach 3: separate chaining. Each bucket is a slice of the keys with the same key % m. Start with m = 769
// (a prime); when the key count passes 0.75 · m, switch to 2m + 1 buckets and redistribute.
type ChainSet struct {
	buckets [][]int
	size    int
}

func NewChainSet() *ChainSet { return &ChainSet{buckets: make([][]int, 769)} }

func (s *ChainSet) Add(key int) {
	h := key % len(s.buckets)
	for _, v := range s.buckets[h] {
		if v == key {
			return
		}
	}
	s.buckets[h] = append(s.buckets[h], key) // assign it back: append may return a new array
	s.size++
	if s.size*4 > 3*len(s.buckets) {
		s.grow()
	}
}
func (s *ChainSet) Remove(key int) {
	h := key % len(s.buckets)
	b := s.buckets[h]
	for i, v := range b {
		if v == key {
			b[i] = b[len(b)-1]
			s.buckets[h] = b[:len(b)-1] // cutting only the local b leaves bucket h as long as before
			s.size--
			return
		}
	}
}
func (s *ChainSet) Contains(key int) bool {
	for _, v := range s.buckets[key%len(s.buckets)] {
		if v == key {
			return true
		}
	}
	return false
}
func (s *ChainSet) grow() {
	old := s.buckets
	s.buckets = make([][]int, 2*len(old)+1)
	for _, b := range old {
		for _, key := range b {
			h := key % len(s.buckets)
			s.buckets[h] = append(s.buckets[h], key)
		}
	}
}

// Approach 4: open addressing, linear probing, delete with the tombstone tomb.
// Keep (keys + tombstones) ≤ half the array; past that, rebuild the array and drop every tombstone.
const (
	empty = -1
	tomb  = -2
)

type ProbeSet struct {
	slots       []int
	size, tombs int
}

func NewProbeSet() *ProbeSet { return &ProbeSet{slots: filled(17)} }

func filled(n int) []int {
	a := make([]int, n)
	for i := range a {
		a[i] = empty
	}
	return a
}
func (s *ProbeSet) find(key int) int {
	n := len(s.slots)
	for i := key % n; s.slots[i] != empty; i = (i + 1) % n { // a tombstone does not stop the probe
		if s.slots[i] == key {
			return i
		}
	}
	return -1
}
func (s *ProbeSet) Add(key int) {
	if s.find(key) >= 0 {
		return
	}
	if (s.size+s.tombs+1)*2 > len(s.slots) {
		n := len(s.slots)
		if s.size*4 > n {
			n = 2*n + 1
		}
		s.rebuild(n)
	}
	n := len(s.slots)
	i := key % n
	for s.slots[i] != empty && s.slots[i] != tomb {
		i = (i + 1) % n
	}
	if s.slots[i] == tomb {
		s.tombs-- // reuse the first tombstone met
	}
	s.slots[i] = key
	s.size++
}
func (s *ProbeSet) Remove(key int) {
	if i := s.find(key); i >= 0 {
		s.slots[i] = tomb
		s.size--
		s.tombs++
	}
}
func (s *ProbeSet) Contains(key int) bool { return s.find(key) >= 0 }
func (s *ProbeSet) rebuild(n int) {
	old := s.slots
	s.slots, s.size, s.tombs = filled(n), 0, 0
	for _, key := range old {
		if key >= 0 {
			s.Add(key)
		}
	}
}
```

```java
// Keys lie in [0, 10^6]. Each class has add, remove, contains as the problem asks.
interface IntSet {
    void add(int key);
    void remove(int key);
    boolean contains(int key);
}

// Approach 1: one list, scan every element. O(n) per operation.
static class ListSet implements IntSet {
    private final ArrayList<Integer> items = new ArrayList<>();
    public void add(int key) { if (!contains(key)) items.add(key); }
    public void remove(int key) {
        int i = items.indexOf(key); // indexOf compares with equals, not ==
        if (i >= 0) {
            items.set(i, items.get(items.size() - 1)); // swap with the last element, then drop the last
            items.remove(items.size() - 1);
        }
    }
    public boolean contains(int key) { return items.indexOf(key) >= 0; }
}

// Approach 2: direct addressing, 1 byte per cell (boolean[] uses 1 byte per element on HotSpot).
static class BoolSet implements IntSet {
    private final boolean[] seen = new boolean[1_000_001];
    public void add(int key) { seen[key] = true; }
    public void remove(int key) { seen[key] = false; }
    public boolean contains(int key) { return seen[key]; }
}

// Approach 2b: 1 bit per key, 15,626 long words.
static class BitSet implements IntSet {
    private final long[] words = new long[(1_000_001 + 63) / 64];
    public void add(int key) { words[key >>> 6] |= 1L << (key & 63); } // 1L, not 1
    public void remove(int key) { words[key >>> 6] &= ~(1L << (key & 63)); }
    public boolean contains(int key) { return (words[key >>> 6] >>> (key & 63) & 1L) == 1L; }
}

// Approach 3: separate chaining. Each bucket is a list of the keys with the same key % m. Start with m = 769
// (a prime); when the key count passes 0.75 · m, switch to 2m + 1 buckets and redistribute.
static class ChainSet implements IntSet {
    private ArrayList<Integer>[] buckets = newBuckets(769);
    private int size = 0;

    @SuppressWarnings("unchecked")
    private static ArrayList<Integer>[] newBuckets(int m) {
        ArrayList<Integer>[] b = new ArrayList[m];
        for (int i = 0; i < m; i++) b[i] = new ArrayList<>();
        return b;
    }
    private ArrayList<Integer> slot(int key) { return buckets[key % buckets.length]; }
    public void add(int key) {
        ArrayList<Integer> b = slot(key);
        if (b.contains(key)) return;
        b.add(key);
        if (++size * 4 > 3 * buckets.length) grow();
    }
    public void remove(int key) {
        // b.remove(key) with an int removes at INDEX key; box it as an Integer.
        if (slot(key).remove(Integer.valueOf(key))) size--;
    }
    public boolean contains(int key) { return slot(key).contains(key); }
    private void grow() {
        ArrayList<Integer>[] old = buckets;
        buckets = newBuckets(2 * old.length + 1);
        for (ArrayList<Integer> b : old) for (int key : b) slot(key).add(key);
    }
}

// Approach 4: open addressing, linear probing, delete with the tombstone TOMB.
// Keep (keys + tombstones) ≤ half the array; past that, rebuild the array and drop every tombstone.
static final int EMPTY = -1, TOMB = -2;

static class ProbeSet implements IntSet {
    private int[] slots = filled(17);
    private int size = 0, tombs = 0;

    private static int[] filled(int n) {
        int[] a = new int[n];
        Arrays.fill(a, EMPTY);
        return a;
    }
    private int find(int key) {
        int n = slots.length;
        for (int i = key % n; slots[i] != EMPTY; i = (i + 1) % n) { // a tombstone does not stop the probe
            if (slots[i] == key) return i;
        }
        return -1;
    }
    public void add(int key) {
        if (find(key) >= 0) return;
        if ((size + tombs + 1) * 2 > slots.length) {
            rebuild(size * 4 > slots.length ? 2 * slots.length + 1 : slots.length);
        }
        int n = slots.length, i = key % n;
        while (slots[i] != EMPTY && slots[i] != TOMB) i = (i + 1) % n;
        if (slots[i] == TOMB) tombs--; // reuse the first tombstone met
        slots[i] = key;
        size++;
    }
    public void remove(int key) {
        int i = find(key);
        if (i >= 0) { slots[i] = TOMB; size--; tombs++; }
    }
    public boolean contains(int key) { return find(key) >= 0; }
    private void rebuild(int n) {
        int[] old = slots;
        slots = filled(n);
        size = 0;
        tombs = 0;
        for (int key : old) if (key >= 0) add(key);
    }
}
```

```js
// Keys lie in [0, 10^6]. Each class has add, remove, contains as the problem asks.

// Approach 1: one list, scan every element. O(n) per operation.
class ListSet {
    items = []
    add(key) {
        if (!this.contains(key)) this.items.push(key)
    }
    remove(key) {
        const i = this.items.indexOf(key)
        if (i >= 0) {
            this.items[i] = this.items[this.items.length - 1] // swap with the last element, then drop the last
            this.items.pop()
        }
    }
    contains(key) {
        return this.items.indexOf(key) >= 0
    }
}

// Approach 2: direct addressing. Cell number key records present or not. O(1), costs 10^6 + 1 bytes.
class BoolSet {
    seen = new Uint8Array(1_000_001)
    add(key) { this.seen[key] = 1 }
    remove(key) { this.seen[key] = 0 }
    contains(key) { return this.seen[key] === 1 }
}

// Approach 2b: as above, but each key costs only 1 bit: 31,251 32-bit words, about 125 KB.
class BitSet {
    words = new Uint32Array((1_000_001 + 31) >>> 5)
    add(key) { this.words[key >>> 5] |= 1 << (key & 31) }
    remove(key) { this.words[key >>> 5] &= ~(1 << (key & 31)) }
    contains(key) { return ((this.words[key >>> 5] >>> (key & 31)) & 1) === 1 }
}

// Approach 3: separate chaining. Each bucket holds a small list of the keys with the same
// key % m. Start with m = 769 (a prime); when the key count passes 0.75 · m, double
// the bucket count (2m + 1) and redistribute. O(1) on average.
class ChainSet {
    buckets = Array.from({ length: 769 }, () => [])
    size = 0
    slot(key) {
        return this.buckets[key % this.buckets.length]
    }
    add(key) {
        const b = this.slot(key)
        if (b.includes(key)) return
        b.push(key)
        this.size++
        if (this.size > 0.75 * this.buckets.length) this.grow()
    }
    remove(key) {
        const b = this.slot(key)
        const i = b.indexOf(key)
        if (i < 0) return
        b[i] = b[b.length - 1]
        b.pop()
        this.size--
    }
    contains(key) {
        return this.slot(key).includes(key)
    }
    grow() {
        const old = this.buckets
        this.buckets = Array.from({ length: 2 * old.length + 1 }, () => [])
        for (const b of old) for (const key of b) this.slot(key).push(key)
    }
}

// Approach 4: open addressing, linear probing. One flat array; on a collision, try the next slot.
// A delete must not leave the slot empty (that cuts the probe chain); it writes the tombstone TOMB.
// Keep (keys + tombstones) ≤ half the array; past that, rebuild the array and drop every tombstone.
const EMPTY = -1
const TOMB = -2
class ProbeSet {
    slots = new Int32Array(17).fill(EMPTY)
    size = 0
    tombs = 0
    find(key) {
        const cap = this.slots.length
        let i = key % cap
        while (this.slots[i] !== EMPTY) { // a tombstone does not stop the probe
            if (this.slots[i] === key) return i
            i = (i + 1) % cap
        }
        return -1
    }
    add(key) {
        if (this.find(key) >= 0) return
        if ((this.size + this.tombs + 1) * 2 > this.slots.length) {
            this.rebuild(this.size * 4 > this.slots.length ? 2 * this.slots.length + 1 : this.slots.length)
        }
        const cap = this.slots.length
        let i = key % cap
        while (this.slots[i] !== EMPTY && this.slots[i] !== TOMB) i = (i + 1) % cap
        if (this.slots[i] === TOMB) this.tombs-- // reuse the first tombstone met
        this.slots[i] = key
        this.size++
    }
    remove(key) {
        const i = this.find(key)
        if (i < 0) return
        this.slots[i] = TOMB
        this.size--
        this.tombs++
    }
    contains(key) {
        return this.find(key) >= 0
    }
    rebuild(cap) {
        const old = this.slots
        this.slots = new Int32Array(cap).fill(EMPTY)
        this.size = 0
        this.tombs = 0
        for (const key of old) if (key >= 0) this.add(key)
    }
}
```

```php
<?php
// Keys lie in [0, 10^6]. A PHP array is already an ordered hash table, so the classes below
// use arrays only as index sequences 0..n−1, to do the hashing by hand.

// Approach 1: one list, scan every element. O(n) per operation.
class ListSet {
    private array $items = [];
    public function add(int $key): void {
        if (!$this->contains($key)) $this->items[] = $key;
    }
    public function remove(int $key): void {
        $i = array_search($key, $this->items, true); // true: strict comparison ===
        if ($i !== false) {                          // !== false: position 0 also means "found"
            $this->items[$i] = $this->items[count($this->items) - 1];
            array_pop($this->items);
        }
    }
    public function contains(int $key): bool {
        return in_array($key, $this->items, true);
    }
}

// Approach 2: direct addressing. A string of 10^6 + 1 bytes, each byte "0" or "1".
// (array_fill(0, 10**6 + 1, false) takes about 16 MB because each cell is a zval.)
class BoolSet {
    private string $seen;
    public function __construct() { $this->seen = str_repeat("0", 1_000_001); }
    public function add(int $key): void { $this->seen[$key] = "1"; }
    public function remove(int $key): void { $this->seen[$key] = "0"; }
    public function contains(int $key): bool { return $this->seen[$key] === "1"; }
}

// Approach 2b: 1 bit per key, 15,626 64-bit integers.
class BitSet {
    private array $words;
    public function __construct() { $this->words = array_fill(0, intdiv(1_000_001 + 63, 64), 0); }
    public function add(int $key): void { $this->words[$key >> 6] |= 1 << ($key & 63); }
    public function remove(int $key): void { $this->words[$key >> 6] &= ~(1 << ($key & 63)); }
    public function contains(int $key): bool { return (($this->words[$key >> 6] >> ($key & 63)) & 1) === 1; }
}

// Approach 3: separate chaining. Each bucket is an array of the keys with the same key % m. Start with m = 769
// (a prime); when the key count passes 0.75 · m, switch to 2m + 1 buckets and redistribute.
class ChainSet {
    private array $buckets;
    private int $size = 0;
    public function __construct() { $this->buckets = array_fill(0, 769, []); }
    public function add(int $key): void {
        $h = $key % count($this->buckets);
        if (in_array($key, $this->buckets[$h], true)) return;
        $this->buckets[$h][] = $key; // write straight into $this->buckets[$h]; $b = $this->buckets[$h] is a copy
        if (++$this->size * 4 > 3 * count($this->buckets)) $this->grow();
    }
    public function remove(int $key): void {
        $h = $key % count($this->buckets);
        $i = array_search($key, $this->buckets[$h], true);
        if ($i === false) return;
        $b = &$this->buckets[$h]; // a reference, so the original bucket changes
        $b[$i] = $b[count($b) - 1];
        array_pop($b);
        unset($b);
        $this->size--;
    }
    public function contains(int $key): bool {
        return in_array($key, $this->buckets[$key % count($this->buckets)], true);
    }
    private function grow(): void {
        $old = $this->buckets;
        $m = 2 * count($old) + 1;
        $this->buckets = array_fill(0, $m, []);
        foreach ($old as $b) foreach ($b as $key) $this->buckets[$key % $m][] = $key;
    }
}

// Approach 4: open addressing, linear probing, delete with the tombstone TOMBSTONE.
// Keep (keys + tombstones) ≤ half the array; past that, rebuild the array and drop every tombstone.
const FREE = -1;  // not named EMPTY: empty is a PHP keyword
const TOMBSTONE = -2;

class ProbeSet {
    private array $slots;
    private int $size = 0;
    private int $tombs = 0;
    public function __construct() { $this->slots = array_fill(0, 17, FREE); }
    private function find(int $key): int {
        $n = count($this->slots);
        for ($i = $key % $n; $this->slots[$i] !== FREE; $i = ($i + 1) % $n) { // a tombstone does not stop the probe
            if ($this->slots[$i] === $key) return $i;
        }
        return -1;
    }
    public function add(int $key): void {
        if ($this->find($key) >= 0) return;
        $n = count($this->slots);
        if (($this->size + $this->tombs + 1) * 2 > $n) {
            $this->rebuild($this->size * 4 > $n ? 2 * $n + 1 : $n);
            $n = count($this->slots);
        }
        $i = $key % $n;
        while ($this->slots[$i] !== FREE && $this->slots[$i] !== TOMBSTONE) $i = ($i + 1) % $n;
        if ($this->slots[$i] === TOMBSTONE) $this->tombs--; // reuse the first tombstone met
        $this->slots[$i] = $key;
        $this->size++;
    }
    public function remove(int $key): void {
        $i = $this->find($key);
        if ($i >= 0) {
            $this->slots[$i] = TOMBSTONE;
            $this->size--;
            $this->tombs++;
        }
    }
    public function contains(int $key): bool { return $this->find($key) >= 0; }
    private function rebuild(int $n): void {
        $old = $this->slots;
        $this->slots = array_fill(0, $n, FREE);
        $this->size = $this->tombs = 0;
        foreach ($old as $key) if ($key >= 0) $this->add($key);
    }
}
```

```rust
// Keys lie in [0, 10^6]. Each type has add, remove, contains as the problem asks.

// Approach 1: one Vec, scan every element. O(n) per operation.
struct ListSet {
    items: Vec<i32>,
}
impl ListSet {
    fn new() -> Self { ListSet { items: Vec::new() } }
    fn add(&mut self, key: i32) {
        if !self.contains(key) {
            self.items.push(key);
        }
    }
    fn remove(&mut self, key: i32) {
        if let Some(i) = self.items.iter().position(|&v| v == key) {
            self.items.swap_remove(i); // swap with the last element, then drop the last, O(1)
        }
    }
    fn contains(&self, key: i32) -> bool { self.items.contains(&key) }
}

// Approach 2: direct addressing, 1 byte per cell.
struct BoolSet {
    seen: Vec<bool>,
}
impl BoolSet {
    fn new() -> Self { BoolSet { seen: vec![false; 1_000_001] } }
    fn add(&mut self, key: i32) { self.seen[key as usize] = true; }
    fn remove(&mut self, key: i32) { self.seen[key as usize] = false; }
    fn contains(&self, key: i32) -> bool { self.seen[key as usize] }
}

// Approach 2b: 1 bit per key, 15,626 u64 words.
struct BitSet {
    words: Vec<u64>,
}
impl BitSet {
    fn new() -> Self { BitSet { words: vec![0; (1_000_001 + 63) / 64] } }
    fn add(&mut self, key: i32) { self.words[key as usize >> 6] |= 1u64 << (key & 63); }
    fn remove(&mut self, key: i32) { self.words[key as usize >> 6] &= !(1u64 << (key & 63)); }
    fn contains(&self, key: i32) -> bool { self.words[key as usize >> 6] >> (key & 63) & 1 == 1 }
}

// Approach 3: separate chaining. Each bucket is a Vec of the keys with the same key % m. Start with m = 769
// (a prime); when the key count passes 0.75 · m, switch to 2m + 1 buckets and redistribute.
struct ChainSet {
    buckets: Vec<Vec<i32>>,
    size: usize,
}
impl ChainSet {
    fn new() -> Self { ChainSet { buckets: vec![Vec::new(); 769], size: 0 } }
    fn slot(&self, key: i32) -> usize { key as usize % self.buckets.len() }
    fn add(&mut self, key: i32) {
        let h = self.slot(key);
        if self.buckets[h].contains(&key) {
            return;
        }
        self.buckets[h].push(key);
        self.size += 1;
        if self.size * 4 > 3 * self.buckets.len() {
            self.grow();
        }
    }
    fn remove(&mut self, key: i32) {
        let h = self.slot(key);
        if let Some(i) = self.buckets[h].iter().position(|&v| v == key) {
            self.buckets[h].swap_remove(i);
            self.size -= 1;
        }
    }
    fn contains(&self, key: i32) -> bool { self.buckets[self.slot(key)].contains(&key) }
    fn grow(&mut self) {
        let m = 2 * self.buckets.len() + 1;
        let old = std::mem::replace(&mut self.buckets, vec![Vec::new(); m]);
        for key in old.into_iter().flatten() {
            self.buckets[key as usize % m].push(key);
        }
    }
}

// Approach 4: open addressing, linear probing, delete with the tombstone TOMB.
// Keep (keys + tombstones) ≤ half the array; past that, rebuild the array and drop every tombstone.
const EMPTY: i32 = -1;
const TOMB: i32 = -2;

struct ProbeSet {
    slots: Vec<i32>,
    size: usize,
    tombs: usize,
}
impl ProbeSet {
    fn new() -> Self { ProbeSet { slots: vec![EMPTY; 17], size: 0, tombs: 0 } }
    fn find(&self, key: i32) -> Option<usize> {
        let n = self.slots.len();
        let mut i = key as usize % n;
        while self.slots[i] != EMPTY { // a tombstone does not stop the probe
            if self.slots[i] == key {
                return Some(i);
            }
            i = (i + 1) % n;
        }
        None
    }
    fn add(&mut self, key: i32) {
        if self.find(key).is_some() {
            return;
        }
        let n = self.slots.len();
        if (self.size + self.tombs + 1) * 2 > n {
            self.rebuild(if self.size * 4 > n { 2 * n + 1 } else { n });
        }
        let n = self.slots.len();
        let mut i = key as usize % n;
        while self.slots[i] != EMPTY && self.slots[i] != TOMB {
            i = (i + 1) % n;
        }
        if self.slots[i] == TOMB {
            self.tombs -= 1; // reuse the first tombstone met
        }
        self.slots[i] = key;
        self.size += 1;
    }
    fn remove(&mut self, key: i32) {
        if let Some(i) = self.find(key) {
            self.slots[i] = TOMB;
            self.size -= 1;
            self.tombs += 1;
        }
    }
    fn contains(&self, key: i32) -> bool { self.find(key).is_some() }
    fn rebuild(&mut self, n: usize) {
        let old = std::mem::replace(&mut self.slots, vec![EMPTY; n]);
        self.size = 0;
        self.tombs = 0;
        for key in old {
            if key >= 0 {
                self.add(key);
            }
        }
    }
}
```

Every file prints `8/8 cases passed`. The TypeScript and JavaScript versions also print the broken version, the prime test and the measurement above. The Python version also prints the byte counts of three ways to store the marker array.

```text
broken version: removed 4, contains(21) = false
m=1024: keys spread over 1 slot(s), fullest slot holds 1000 key(s)
m=1031: keys spread over 1000 slot(s), fullest slot holds 1 key(s)
n=10000: list 76.3 ms; separate chaining 7.5 ms
n=100000: bool array 3.5 ms; bit array 3.7 ms; separate chaining 75.7 ms; linear probing 16.1 ms; built-in Set 8.4 ms
8/8 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

## Misconceptions and common traps

- **Deleting under open addressing by emptying the slot.** As in How it works: a key further along the same probe path can no longer be found. Write a tombstone, and remember to clear tombstones when they pile up.
- **Forgetting to redistribute when growing.** Copying the old array into the front of the new one is wrong: `key % m` changes with m, so every key's slot must be recomputed.
- **Choosing m as a power of 2 and taking `key % m`.** Keys with the same low bits pile into one slot: 1000 multiples of 1024 all land in a single slot with m = 1024.
- **The remainder of a negative number.** Keys in this problem are non-negative, but general hash codes can be negative. `-7 % 3` gives `-1` in JS, Java, Go, PHP and Rust, and `2` in Python. A negative index means the wrong slot or a crash. Use `((h % m) + m) % m`, `Math.floorMod` in Java, or `rem_euclid` in Rust.
- **Python `[[]] * 769`.** That is 769 names pointing at **the same** list; appending to slot 0 appends to every slot. Write `[[] for _ in range(769)]`.
- **Java `list.remove(key)` with `key` an `int`.** Java picks `remove(int index)`, which removes by position, not by value. I ran `remove(1000)` on a 3-element list: `IndexOutOfBoundsException`. And `remove(1)` silently removes the second element. Write `remove(Integer.valueOf(key))`.
- **Java comparing `Integer` with `==`.** `Integer` values from −128 to 127 are cached, so `127 == 127` is `true` but `1000 == 1000` is `false`, because they are two different objects. `contains` and `indexOf` use `equals` and are correct; a hand-written loop with `==` on `Integer` is not.
- **Go forgetting to assign the slice back.** `append` may return a new array, and cutting `b = b[:len(b)-1]` changes only the local variable `b`. Assign back `s.buckets[h] = …`, or the slot in the table keeps its old length.
- **PHP: arrays already are hash tables.** `$a[$key] = true` and `isset($a[$key])` are the whole solution, but the problem wants it written by hand. When you do: `array_search` returns `0` for the first element, so compare with `!== false`. `$b = $this->buckets[$h]` is a copy, so changing `$b` does not change the table. And `EMPTY` cannot be a constant name, because `empty` is a keyword.
- **Shifting by 31 bits or more.** In JS, `1 << 31` is negative and `1 << 32` equals `1`; that is why the JS bitset uses 32-bit words. Java needs `1L << x` for `long` words; with `1 << x`, x is taken mod 32.
- **Rust `swap_remove` changes the order.** It is O(1) because it moves the last element into the gap. For a set, order does not matter, but do not use it where order must be kept.

## Self-check questions

> [!question]- Why can linear probing not delete by leaving the slot empty again?
> Because `contains` stops at the first empty slot. A key that was pushed past the deleted slot can no longer be found. For example, with m = 17, add 4 and 21 (both map to slot 4), then delete 4 by emptying the slot: `contains(21)` stops at slot 4 and returns `false`.

> [!question]- A table has m = 1024 slots and every key is a multiple of 1024. What happens, and how should m change?
> Every key has remainder 0, so they all pile into slot 0; the table becomes one list and each operation is O(n). Switch m to a prime such as 1031, or mix the key's bits before taking the remainder.

> [!question]- When is a marker array better than a hash table?
> When keys are integers in a small range and the keys actually used cover most of that range. Then it is fastest and has no collisions. When the key range is large (up to 2³¹) or keys are strings, it cannot work.

> [!question]- What is the load factor, and why does growing the array not make `add` O(n)?
> The load factor α = keys / slots; the average chain length equals α. One growth costs O(n), but the array doubles after each growth, so between one growth and the next there are about n cheap `add` calls. Spread out, each `add` is still amortized O(1).

> [!question]- If you only add and remove over and over, so the key count stays small, what goes wrong with a linear probing table?
> Tombstones pile up even though there are few real keys. Probe paths grow longer, and if no truly empty slot is left, `contains` for an absent key loops forever. Count tombstones and rebuild the array (at the same size) when there are many.

## References

- [LeetCode 705: Design HashSet](https://leetcode.com/problems/design-hashset/)
- [Java SE 21: HashMap](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html). The part on the default load factor of 0.75 and rehashing.
- [Java SE 21: ArrayList.remove(int)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayList.html#remove(int))
- [Rust std: Vec::swap_remove](https://doc.rust-lang.org/std/vec/struct.Vec.html#method.swap_remove)
- [The Go Programming Language Specification: Appending to and copying slices](https://go.dev/ref/spec#Appending_and_copying_slices)
