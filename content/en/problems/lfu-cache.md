---
title: "LFU Cache"
description: "A cache that evicts the least frequently used key, breaking ties by least recent use, with O(1) get and put thanks to one doubly linked list per frequency."
date: 2026-12-05
tags: [algorithms, neetcode, linked-list, caching]
type: problem
level: advanced
draft: false
lc: 460
lang: en
sources:
  - https://leetcode.com/problems/lfu-cache/
  - https://arxiv.org/abs/2110.11602
  - https://redis.io/docs/latest/develop/reference/eviction/
---

> [!tldr] Quick read
> - The cache has a fixed capacity. When full, it evicts the key with the **fewest uses**. If several keys tie for fewest, the **least recently used** of them goes.
> - The direct way: each key remembers its use count and last use, and a full cache scans for the weakest key. A `put` into a full cache costs O(capacity). At capacity 10⁴ and 2·10⁵ calls, the JavaScript version takes 12.5 seconds.
> - The O(1) way: each frequency has a [[en/concepts/frequency-buckets|frequency bucket]], a [[en/concepts/doubly-linked-list|doubly linked list]] ordered newest to oldest, plus a `minFreq` variable. The same calls take 34 ms.
> - `minFreq` never needs recomputing after an eviction: a new key with frequency 1 always follows.

> [!info] Context
> LeetCode 460 belongs to [[en/posts/2026-11-24-neetcode-advanced-linked-list|station LINK-02: Advanced Linked Lists]] on the **NeetCode Linked Structures line**. [[en/problems/lru-cache|LRU Cache]] on the same station needs only one list. This problem adds a second criterion, the use count, so I need many lists, one per frequency.

> [!abstract]- Quick glossary for this post (click to open)
> - A **cache** is a small store that keeps frequently used things so they need not be fetched again from somewhere slow. See [[en/concepts/lru-va-lfu|LRU and LFU]].
> - The **frequency** of a key is how many times it was hit by `get` or written by `put`. A newly added key has frequency 1.
> - A **dummy node** sits at the start of a list so the list is never truly empty. See [[en/concepts/dummy-node|Dummy Node]].
> - A **hash map** looks up data by key in O(1) on average. See [[en/concepts/hash-map|Hash Map]].
> - An **arena** is one array that holds every node. Nodes refer to each other by index in that array instead of by pointer; the Rust version works this way.

## Picture it first: shelves sorted by loan count

A small library has room for only a few books. Each shelf level stands for one loan count. A book just returned goes to the far left of its level. To make room for a new book, the librarian finds the lowest level that has books and takes the one at the far right, the book nobody has touched for longest on that level.

| Everyday life | Concept |
|---|---|
| The shelf holds only so many books | `capacity` |
| Each shelf level stands for one loan count | [[en/concepts/frequency-buckets\|frequency bucket]], a doubly linked list |
| A book just returned goes to the far left of its level | the head of the list is the most recently used key |
| The board saying "lowest level that has books" | `minFreq` |
| The index "book X is on level so-and-so, at this spot" | hash map key → node |
| Someone borrows book X: pull it out, put it one level up | `touch`: unlink the node, raise its frequency, attach it to the new bucket |

Each `put` follows a three-step ladder:

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 8, "rankSpacing": 28, "padding": 6}}}%%
flowchart TB
  Q1["put(key, value)<br/>key in the cache?"]
  A1["update value,<br/>then touch<br/>(freq + 1)"]
  Q2["is the cache full?"]
  A2["evict the oldest<br/>node of bucket<br/>minFreq and its key"]
  A3["add the new node<br/>to the front of bucket 1,<br/>set minFreq = 1"]
  Q1 -->|yes| A1
  Q1 -->|no| Q2
  Q2 -->|yes| A2
  Q2 -->|no| A3
  A2 --> A3
```

## The problem: two criteria at once

Implement a cache with capacity from 1 to 10⁴. `get(key)` returns the value if the key is in the cache, otherwise −1. `put(key, value)` updates the value if the key exists, otherwise adds the key. If adding to a full cache, first evict one key by this rule: lowest frequency, and on a tie the oldest last use. Every successful `get` and every `put` raises the key's frequency by 1. Keys lie in [0, 10⁵], values in [0, 10⁹], and there are at most 2·10⁵ calls in total. Both operations must run in O(1) on average. The original problem is [LeetCode 460](https://leetcode.com/problems/lfu-cache/).

An example with capacity 3: add 1, 2, 3, then read 1 and 2. Keys 1 and 2 have frequency 2; key 3 is still at 1. Adding key 4 evicts key 3. Next, `put(2, 25)` lifts key 2 to frequency 3. Adding key 5 then weighs 1 (frequency 2), 2 (frequency 3) and 4 (frequency 1), so key 4 is evicted.

I used to think adding a counter to the LRU solution would be enough. But LRU needs only one order: old or new. LFU must order by the pair (frequency, recency), and a key's frequency changes on every use. A single list cannot keep that order in O(1).

## How it works

### Approach 1: scan when you must evict

A map from key to `{value, freq, tick}`, where `tick` is the sequence number of the most recent use (an ever-increasing counter). `get` and `put` on an existing key only update three fields, O(1). When adding a new key to a full cache, I walk the whole map for the key with the smallest `(freq, tick)` in lexicographic order, delete it, then add the new key. That call costs O(capacity).

This is correct and very easy to check. I use it as the reference solution in every file. You could replace the scan with a heap ordered by `(freq, tick)` for O(log n), but a heap cannot update an element in the middle, so you push a new record and skip stale ones when popping ("lazy deletion"). This problem has a neater O(1) way.

### Approach 2: one list per frequency

Keep three things:

- `nodes`: a map from key to node. A node carries `key`, `value`, `freq`, `prev`, `next`.
- `buckets`: a map from frequency f to a doubly linked list of every node with frequency f, most recently used at the front and oldest at the back. Each list has a dummy node as its head, so `head.next` is the newest node and `head.prev` the oldest.
- `minFreq`: the lowest frequency present in the cache.

Within one bucket all nodes share a frequency, so the order inside the bucket is exactly the recency order. The key to evict is always the last node of bucket `minFreq`.

```mermaid
flowchart TB
  MF["minFreq = 1"]
  subgraph N1["frequency bucket 1"]
    direction LR
    a4["key 4<br/>newer"] --> a6["key 6<br/>older"]
  end
  subgraph N2["frequency bucket 2"]
    direction LR
    a1["key 1"] --> a7["key 7"]
  end
  OUT["cache full: unlink key 6<br/>(back of bucket minFreq)"]
  MF --> N1
  N1 ~~~ N2
  a6 --> OUT
```

**`touch(node)`** runs whenever an existing key is used:

| Step | What happens | Why O(1) |
|---|---|---|
| 1 | unlink the node from bucket `freq` | doubly linked list: the node knows both neighbours |
| 2 | if that bucket is empty and `freq == minFreq`, then `minFreq++` | the unlinked node is about to enter bucket `freq + 1`, so that bucket is certainly non-empty |
| 3 | `freq++` | |
| 4 | attach the node at the front of the new bucket, creating it if needed | insert at the head of a list |

**`put` of a new key** into a full cache unlinks `buckets[minFreq].head.prev`, deletes its key from `nodes`, then adds the new node to bucket 1 and sets `minFreq = 1`.

The crux is `minFreq`. I was afraid I would have to search for the lowest frequency again after every eviction. There is no need: `minFreq` changes in only two places. Adding a new key resets it to 1. When `touch` empties the lowest bucket, it rises by exactly 1, because the node that left already sits in the next bucket. An eviction always comes with adding a new key, so a briefly wrong `minFreq` does no harm: the next line resets it to 1.

Each operation touches a few pointers and a few map lookups: O(1) on average. Memory is O(capacity) for the nodes, plus at most one dummy node per frequency that has nodes.

### Measured at the problem's limits

I ran 2·10⁵ calls, half `put` and half `get`, with random keys in [0, 4 × capacity), using the JavaScript version on Node 24:

| Capacity | Scan on eviction | Frequency buckets |
|---|---|---|
| 100 | 106.2 ms | 45.4 ms |
| 1,000 | 699.7 ms | 41.3 ms |
| 10,000 | 12,536.1 ms | 34.3 ms |

The scan slows down with capacity because most `put` calls of a new key walk the whole cache. At the problem's limit it is about 365 times slower.

## Runnable example

[TypeScript](../code/neetcode-lfu-cache/solution.ts) · [Python](../code/neetcode-lfu-cache/solution.py) · [Go](../code/neetcode-lfu-cache/solution.go) · [Java](../code/neetcode-lfu-cache/solution.java) · [JavaScript](../code/neetcode-lfu-cache/solution.js) · [PHP](../code/neetcode-lfu-cache/solution.php) · [Rust](../code/neetcode-lfu-cache/solution.rs)

Each file contains both approaches and runs six cases. Five hand-written cases check: eviction by frequency, capacity 1, recency deciding a frequency tie, updating an existing key without evicting anyone, and `minFreq` returning to 1 when a new key is added. The sixth case generates 2,000 random calls (MINSTD, seed 42) at capacities 1 to 4 and requires both approaches to return the same result for every `get`. Below is approach 2. Approach 1 and the test harness are in the files. The output `6/6 ca đúng` means "6/6 cases correct".

```ts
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
  head = new Node(0, 0) // sentinel: head.next is the newest, head.prev the oldest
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
```

```python
class Node:
    __slots__ = ("key", "value", "freq", "prev", "next")

    def __init__(self, key, value):
        self.key, self.value, self.freq = key, value, 1
        self.prev = self.next = self


class Bucket:
    def __init__(self):
        self.head = Node(0, 0)  # sentinel: head.next is the newest, head.prev the oldest
        self.size = 0

    def push_front(self, node):
        node.next, node.prev = self.head.next, self.head
        self.head.next.prev = node
        self.head.next = node
        self.size += 1

    def remove(self, node):
        node.prev.next = node.next
        node.next.prev = node.prev
        self.size -= 1


class LFUCache:
    def __init__(self, capacity):
        self.capacity = capacity
        self.nodes = {}
        self.buckets = {}
        self.min_freq = 0

    def _touch(self, node):
        source = self.buckets[node.freq]
        source.remove(node)
        if source.size == 0:
            del self.buckets[node.freq]
            if self.min_freq == node.freq:
                self.min_freq += 1
        node.freq += 1
        self.buckets.setdefault(node.freq, Bucket()).push_front(node)

    def get(self, key):
        node = self.nodes.get(key)
        if node is None:
            return -1
        self._touch(node)
        return node.value

    def put(self, key, value):
        node = self.nodes.get(key)
        if node is not None:
            node.value = value
            self._touch(node)
            return
        if len(self.nodes) == self.capacity:
            bucket = self.buckets[self.min_freq]
            victim = bucket.head.prev
            bucket.remove(victim)
            if bucket.size == 0:
                del self.buckets[self.min_freq]
            del self.nodes[victim.key]
        fresh = Node(key, value)
        self.nodes[key] = fresh
        self.buckets.setdefault(1, Bucket()).push_front(fresh)
        self.min_freq = 1
```

```go
type Node struct {
	key, value, freq int
	prev, next       *Node
}

type Bucket struct {
	head *Node // sentinel: head.next is the newest, head.prev the oldest
	size int
}

func newBucket() *Bucket {
	h := &Node{}
	h.prev, h.next = h, h
	return &Bucket{head: h}
}

func (b *Bucket) pushFront(n *Node) {
	n.next, n.prev = b.head.next, b.head
	b.head.next.prev = n
	b.head.next = n
	b.size++
}

func (b *Bucket) remove(n *Node) {
	n.prev.next = n.next
	n.next.prev = n.prev
	b.size--
}

type LFUCache struct {
	capacity, minFreq int
	nodes             map[int]*Node
	buckets           map[int]*Bucket
}

func Constructor(capacity int) LFUCache {
	return LFUCache{capacity: capacity, nodes: map[int]*Node{}, buckets: map[int]*Bucket{}}
}

func (c *LFUCache) bucket(freq int) *Bucket {
	b, ok := c.buckets[freq]
	if !ok {
		b = newBucket()
		c.buckets[freq] = b
	}
	return b
}

func (c *LFUCache) touch(n *Node) {
	from := c.buckets[n.freq]
	from.remove(n)
	if from.size == 0 {
		delete(c.buckets, n.freq)
		if c.minFreq == n.freq {
			c.minFreq++
		}
	}
	n.freq++
	c.bucket(n.freq).pushFront(n)
}

func (c *LFUCache) Get(key int) int {
	n, ok := c.nodes[key]
	if !ok {
		return -1
	}
	c.touch(n)
	return n.value
}

func (c *LFUCache) Put(key, value int) {
	if n, ok := c.nodes[key]; ok {
		n.value = value
		c.touch(n)
		return
	}
	if len(c.nodes) == c.capacity {
		b := c.buckets[c.minFreq]
		victim := b.head.prev
		b.remove(victim)
		if b.size == 0 {
			delete(c.buckets, c.minFreq)
		}
		delete(c.nodes, victim.key)
	}
	n := &Node{key: key, value: value, freq: 1}
	c.nodes[key] = n
	c.bucket(1).pushFront(n)
	c.minFreq = 1
}
```

```java
static class Node {
    int key, value, freq = 1;
    Node prev = this, next = this;
    Node(int key, int value) { this.key = key; this.value = value; }
}

static class Bucket {
    final Node head = new Node(0, 0); // sentinel: head.next is the newest, head.prev the oldest
    int size = 0;

    void pushFront(Node n) {
        n.next = head.next;
        n.prev = head;
        head.next.prev = n;
        head.next = n;
        size++;
    }

    void remove(Node n) {
        n.prev.next = n.next;
        n.next.prev = n.prev;
        size--;
    }
}

static class LFUCache {
    final int capacity;
    int minFreq = 0;
    final Map<Integer, Node> nodes = new HashMap<>();
    final Map<Integer, Bucket> buckets = new HashMap<>();

    LFUCache(int capacity) { this.capacity = capacity; }

    private void touch(Node n) {
        Bucket from = buckets.get(n.freq);
        from.remove(n);
        if (from.size == 0) {
            buckets.remove(n.freq);
            if (minFreq == n.freq) minFreq++;
        }
        n.freq++;
        buckets.computeIfAbsent(n.freq, f -> new Bucket()).pushFront(n);
    }

    int get(int key) {
        Node n = nodes.get(key);
        if (n == null) return -1;
        touch(n);
        return n.value;
    }

    void put(int key, int value) {
        Node n = nodes.get(key);
        if (n != null) {
            n.value = value;
            touch(n);
            return;
        }
        if (nodes.size() == capacity) {
            Bucket b = buckets.get(minFreq);
            Node victim = b.head.prev;
            b.remove(victim);
            if (b.size == 0) buckets.remove(minFreq);
            nodes.remove(victim.key);
        }
        Node fresh = new Node(key, value);
        nodes.put(key, fresh);
        buckets.computeIfAbsent(1, f -> new Bucket()).pushFront(fresh);
        minFreq = 1;
    }
}
```

```javascript
class Node {
  constructor(key, value) {
    this.key = key
    this.value = value
    this.freq = 1
    this.prev = this
    this.next = this
  }
}

class Bucket {
  constructor() {
    this.head = new Node(0, 0) // sentinel: head.next is the newest, head.prev the oldest
    this.size = 0
  }
  pushFront(node) {
    node.next = this.head.next
    node.prev = this.head
    this.head.next.prev = node
    this.head.next = node
    this.size++
  }
  remove(node) {
    node.prev.next = node.next
    node.next.prev = node.prev
    this.size--
  }
  oldest() {
    return this.head.prev
  }
}

class LFUCache {
  constructor(capacity) {
    this.capacity = capacity
    this.nodes = new Map()
    this.buckets = new Map()
    this.minFreq = 0
  }

  bucket(freq) {
    let b = this.buckets.get(freq)
    if (!b) this.buckets.set(freq, (b = new Bucket()))
    return b
  }

  touch(node) {
    const from = this.buckets.get(node.freq)
    from.remove(node)
    if (from.size === 0) {
      this.buckets.delete(node.freq)
      if (this.minFreq === node.freq) this.minFreq++
    }
    node.freq++
    this.bucket(node.freq).pushFront(node)
  }

  get(key) {
    const node = this.nodes.get(key)
    if (!node) return -1
    this.touch(node)
    return node.value
  }

  put(key, value) {
    const node = this.nodes.get(key)
    if (node) {
      node.value = value
      this.touch(node)
      return
    }
    if (this.nodes.size === this.capacity) {
      const b = this.buckets.get(this.minFreq)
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
```

```php
class Node {
    public int $freq = 1;
    public Node $prev;
    public Node $next;
    function __construct(public int $key, public int $value) {
        $this->prev = $this;
        $this->next = $this;
    }
}

class Bucket {
    public Node $head; // sentinel: head->next is the newest, head->prev the oldest
    public int $size = 0;
    function __construct() { $this->head = new Node(0, 0); }

    function pushFront(Node $n): void {
        $n->next = $this->head->next;
        $n->prev = $this->head;
        $this->head->next->prev = $n;
        $this->head->next = $n;
        $this->size++;
    }

    function remove(Node $n): void {
        $n->prev->next = $n->next;
        $n->next->prev = $n->prev;
        $this->size--;
    }
}

class LFUCache {
    private array $nodes = [];
    private array $buckets = [];
    private int $minFreq = 0;

    function __construct(private int $capacity) {}

    private function touch(Node $n): void {
        $from = $this->buckets[$n->freq];
        $from->remove($n);
        if ($from->size === 0) {
            unset($this->buckets[$n->freq]);
            if ($this->minFreq === $n->freq) $this->minFreq++;
        }
        $n->freq++;
        ($this->buckets[$n->freq] ??= new Bucket())->pushFront($n);
    }

    function get(int $key): int {
        $n = $this->nodes[$key] ?? null;
        if ($n === null) return -1;
        $this->touch($n);
        return $n->value;
    }

    function put(int $key, int $value): void {
        $n = $this->nodes[$key] ?? null;
        if ($n !== null) {
            $n->value = $value;
            $this->touch($n);
            return;
        }
        if (count($this->nodes) === $this->capacity) {
            $b = $this->buckets[$this->minFreq];
            $victim = $b->head->prev;
            $b->remove($victim);
            if ($b->size === 0) unset($this->buckets[$this->minFreq]);
            unset($this->nodes[$victim->key]);
        }
        $fresh = new Node($key, $value);
        $this->nodes[$key] = $fresh;
        ($this->buckets[1] ??= new Bucket())->pushFront($fresh);
        $this->minFreq = 1;
    }
}
```

```rust
// Rust dislikes two-way pointers, so the nodes live in a Vec and point to each other by index.
struct Node {
    key: i32,
    value: i32,
    freq: u32,
    prev: usize,
    next: usize,
}

struct LFUCache {
    capacity: usize,
    min_freq: u32,
    arena: Vec<Node>,
    free: Vec<usize>,               // free slots to reuse
    nodes: HashMap<i32, usize>,     // key -> node index
    buckets: HashMap<u32, (usize, usize)>, // freq -> (sentinel, node count)
}

impl LFUCache {
    fn new(capacity: i32) -> Self {
        LFUCache {
            capacity: capacity as usize,
            min_freq: 0,
            arena: Vec::new(),
            free: Vec::new(),
            nodes: HashMap::new(),
            buckets: HashMap::new(),
        }
    }

    fn alloc(&mut self, key: i32, value: i32, freq: u32) -> usize {
        let node = Node { key, value, freq, prev: 0, next: 0 };
        let i = match self.free.pop() {
            Some(i) => {
                self.arena[i] = node;
                i
            }
            None => {
                self.arena.push(node);
                self.arena.len() - 1
            }
        };
        self.arena[i].prev = i;
        self.arena[i].next = i;
        i
    }

    fn unlink(&mut self, i: usize) {
        let (p, n) = (self.arena[i].prev, self.arena[i].next);
        self.arena[p].next = n;
        self.arena[n].prev = p;
        let freq = self.arena[i].freq;
        let bucket = self.buckets.get_mut(&freq).unwrap();
        bucket.1 -= 1;
        if bucket.1 == 0 {
            let head = bucket.0;
            self.buckets.remove(&freq);
            self.free.push(head);
            if self.min_freq == freq {
                self.min_freq += 1;
            }
        }
    }

    fn push_front(&mut self, i: usize) {
        let freq = self.arena[i].freq;
        let head = match self.buckets.get(&freq) {
            Some(&(h, _)) => h,
            None => {
                let h = self.alloc(0, 0, 0); // sentinel: head.next is the newest, head.prev the oldest
                self.buckets.insert(freq, (h, 0));
                h
            }
        };
        let first = self.arena[head].next;
        self.arena[i].prev = head;
        self.arena[i].next = first;
        self.arena[first].prev = i;
        self.arena[head].next = i;
        self.buckets.get_mut(&freq).unwrap().1 += 1;
    }

    fn touch(&mut self, i: usize) {
        self.unlink(i);
        self.arena[i].freq += 1;
        self.push_front(i);
    }

    fn get(&mut self, key: i32) -> i32 {
        match self.nodes.get(&key) {
            None => -1,
            Some(&i) => {
                self.touch(i);
                self.arena[i].value
            }
        }
    }

    fn put(&mut self, key: i32, value: i32) {
        if let Some(&i) = self.nodes.get(&key) {
            self.arena[i].value = value;
            self.touch(i);
            return;
        }
        if self.nodes.len() == self.capacity {
            let head = self.buckets[&self.min_freq].0;
            let victim = self.arena[head].prev;
            self.unlink(victim);
            self.nodes.remove(&self.arena[victim].key);
            self.free.push(victim);
        }
        let i = self.alloc(key, value, 1);
        self.nodes.insert(key, i);
        self.push_front(i);
        self.min_freq = 1;
    }
}
```

```text
6/6 ca đúng
```

All seven files (TypeScript, Python, Go, Java, JavaScript, PHP, Rust) print `6/6 ca đúng`.

## Misconceptions and common traps

- **"Add a counter to LRU and you're done."** A single list only keeps recency order. A key used many times but long ago still drifts to the back and gets evicted. This problem needs order by the pair (frequency, recency), so each frequency gets its own list.
- **Ignoring recency on a frequency tie.** Of two keys both at frequency 2, the one used longer ago must go. The third case in the files checks exactly this. Evicting from the front of the bucket instead of the back breaks it.
- **Recomputing `minFreq` by scanning.** Not needed. `minFreq` returns to 1 when a new key is added and rises by 1 when `touch` empties the lowest bucket.
- **Forgetting that `put` on an existing key is also a use.** It must raise the frequency and move the node to the front of its new bucket, just like `get`. The fourth case checks that updating an existing key evicts nobody.
- **Evicting before checking whether the key exists.** A `put` of an existing key into a full cache must not evict anyone. Check "does the key exist?" before "is the cache full?".
- **Leaving empty buckets behind.** An empty bucket left in the map does not break results if `minFreq` is right, but the map grows with every frequency ever seen. The versions here delete a bucket as soon as it empties.
- **TypeScript:** Node 24's strip-only mode cannot run `constructor(private capacity: number)`, so the files declare fields and assign them in the constructor body. You could also replace the hand-written list with one `Map` per frequency, since a `Map` remembers insertion order. The [[en/problems/lru-cache|LRU Cache]] page measured a `Map` used that way slowing down sharply at large capacities.
- **Python:** `__slots__` drops each node's `__dict__`, saving memory with 10⁴ nodes. A version with one `OrderedDict` per bucket also reaches O(1) with `popitem(last=False)`.
- **Go:** LeetCode's `Constructor` returns an `LFUCache` value, while the methods take `*LFUCache`. The maps inside are references, so a copied struct still shares them, but `minFreq` gets copied. Always call the methods on the same variable.
- **Java:** `HashMap<Integer, Node>` boxes every key. Comparing two `Integer` objects with `==` only works between −128 and 127; this code compares only `int` values, so it avoids that trap.
- **PHP:** arrays are copied on assignment. In the scanning version, `$e = $this->entries[$key]` followed by changes to `$e` changes nothing in the cache. You need a reference, `$e = &$this->entries[$key]`. Objects are handles, so the nodes are not affected.
- **Rust:** a doubly linked list built from `Rc<RefCell<…>>` is very verbose. The version here keeps nodes in a `Vec` (an arena), links them by index, and reuses freed slots through `free`.

## Self-check questions

> [!question]- After evicting the last node of bucket `minFreq`, do you need to find the new `minFreq`?
> No. An eviction only happens when a new key is added. The new key has frequency 1, so the next line sets `minFreq = 1`, which is correct in every state.

> [!question]- In `touch`, why is raising `minFreq` by 1 enough when bucket `minFreq` becomes empty?
> The node that just left that bucket is attached to bucket `freq + 1`. So bucket `minFreq + 1` certainly has at least one node, and no lower bucket has any.

> [!question]- Capacity 2: put(1), put(2), get(1), get(2), put(3). Which key is evicted?
> Key 1. Both keys have frequency 2, and key 1 was last used before key 2.

> [!question]- What is the complexity of the scanning approach, and why is it still worth writing?
> `get` is O(1); `put` of a new key into a full cache is O(capacity). It is short and obviously correct, which makes it a good reference for random testing against the O(1) approach.

## References

- [LFU Cache (LeetCode 460)](https://leetcode.com/problems/lfu-cache/)
- [Matani, Shah, Mitra: An O(1) algorithm for implementing the LFU cache eviction scheme](https://arxiv.org/abs/2110.11602)
- [Redis: Key eviction (approximate LRU and LFU)](https://redis.io/docs/latest/develop/reference/eviction/)
