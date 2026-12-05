---
title: "LFU Cache"
description: "Cache đẩy ra key ít được dùng nhất, hòa thì key lâu chưa dùng nhất, với get và put O(1) nhờ một danh sách hai chiều cho mỗi tần suất."
date: 2026-12-05
tags: [algorithms, neetcode, linked-list, caching]
type: problem
level: advanced
draft: false
lc: 460
sources:
  - https://leetcode.com/problems/lfu-cache/
  - https://arxiv.org/abs/2110.11602
  - https://redis.io/docs/latest/develop/reference/eviction/
---

> [!tldr] Đọc nhanh
> - Cache có sức chứa cố định. Khi đầy, nó đẩy ra key có **số lần dùng ít nhất**. Nếu nhiều key cùng ít nhất, key **lâu chưa dùng nhất** trong số đó bị đẩy ra.
> - Cách thẳng: mỗi key nhớ số lần dùng và lần dùng cuối, đầy thì quét tìm key yếu nhất. `put` khi đầy tốn O(sức chứa). Ở sức chứa 10⁴ và 2·10⁵ lệnh, bản JavaScript mất 12,5 giây.
> - Cách O(1): mỗi tần suất có một [[concepts/frequency-buckets|ngăn tần suất]], tức một [[concepts/doubly-linked-list|danh sách hai chiều]] xếp từ mới tới cũ, cộng một biến `minFreq`. Cùng bộ lệnh đó chỉ mất 34 ms.
> - `minFreq` không cần tính lại khi đẩy ra: ngay sau đó luôn có key mới với tần suất 1.

> [!info] Bối cảnh
> Bài LeetCode 460 thuộc [[posts/2026-11-24-neetcode-advanced-linked-list|ga LINK-02: Danh sách liên kết nâng cao]] trên **tuyến NeetCode: Cấu trúc liên kết**. Bài [[problems/lru-cache|LRU Cache]] của cùng ga chỉ cần một danh sách. Bài này thêm một tiêu chí nữa là số lần dùng, nên mình cần nhiều danh sách, mỗi tần suất một danh sách.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Cache** là bộ nhớ nhỏ giữ những thứ hay dùng để khỏi phải lấy lại từ chỗ chậm. Xem [[concepts/lru-va-lfu|LRU và LFU]].
> - **Tần suất** của một key là số lần nó được `get` thành công hoặc `put`. Key vừa thêm có tần suất 1.
> - **Nút giả** là nút đứng sẵn ở đầu danh sách để danh sách không bao giờ rỗng thật. Xem [[concepts/dummy-node|Dummy Node]].
> - **Hash map** tra từ key ra dữ liệu trong O(1) trung bình. Xem [[concepts/hash-map|Hash Map]].
> - **Arena** là một mảng chứa mọi nút. Các nút trỏ nhau bằng chỉ số trong mảng thay vì con trỏ; bản Rust dùng cách này.

## Hình dung trước: kệ sách xếp theo lượt mượn

Một thư viện nhỏ chỉ để được vài cuốn trên kệ. Mỗi tầng kệ ứng với một số lượt mượn. Cuốn vừa được trả xếp sát bên trái tầng của nó. Khi phải dọn chỗ cho sách mới, thủ thư tìm tầng thấp nhất đang có sách và lấy cuốn nằm ngoài cùng bên phải, tức cuốn lâu nhất chưa ai đụng tới trong tầng đó.

| Đời thường | Khái niệm |
|---|---|
| Kệ chỉ chứa được một số cuốn | `capacity` |
| Mỗi tầng kệ ứng với một số lượt mượn | [[concepts/frequency-buckets\|ngăn tần suất]], một danh sách hai chiều |
| Cuốn vừa trả xếp sát bên trái tầng | đầu danh sách là key mới dùng nhất |
| Tấm bảng ghi "tầng thấp nhất đang có sách" | `minFreq` |
| Sổ tra "cuốn X đang ở tầng nào, chỗ nào" | hash map key → nút |
| Có người mượn cuốn X: rút ra, đặt lên tầng trên | `touch`: gỡ nút, tăng tần suất, gắn vào ngăn mới |

Mỗi lệnh `put` đi theo một chiếc thang ba bậc:

```mermaid
flowchart TB
  Q1["put(key, value)<br/>key đã có trong cache?"]
  A1["sửa value, rồi touch<br/>(tần suất tăng 1)"]
  Q2["cache đã đầy?"]
  A2["gỡ nút cuối của ngăn minFreq<br/>và xóa key đó khỏi map"]
  A3["thêm nút mới vào đầu ngăn 1<br/>đặt minFreq = 1"]
  Q1 -->|có| A1
  Q1 -->|không| Q2
  Q2 -->|có| A2
  Q2 -->|không| A3
  A2 --> A3
```

## Vấn đề: hai tiêu chí cùng lúc

Hiện thực một cache với sức chứa từ 1 đến 10⁴. `get(key)` trả giá trị nếu key có trong cache, không thì trả −1. `put(key, value)` sửa giá trị nếu key đã có, không thì thêm key mới. Nếu thêm vào khi cache đã đầy, trước hết phải đẩy ra một key theo luật: tần suất nhỏ nhất, hòa thì lần dùng cuối cũ nhất. Mỗi `get` trúng và mỗi `put` đều tăng tần suất của key thêm 1. Key nằm trong [0, 10⁵], giá trị trong [0, 10⁹], tổng số lệnh tối đa 2·10⁵. Đề yêu cầu cả hai thao tác chạy trong O(1) trung bình. Đề gốc ở [LeetCode 460](https://leetcode.com/problems/lfu-cache/).

Ví dụ với sức chứa 3: thêm 1, 2, 3, rồi đọc 1 và 2. Key 1 và 2 có tần suất 2, key 3 vẫn là 1. Thêm key 4 thì key 3 bị đẩy ra. Tiếp theo `put(2, 25)` đưa key 2 lên tần suất 3. Thêm key 5 thì ứng viên là 1 (tần suất 2), 2 (tần suất 3) và 4 (tần suất 1), nên key 4 bị đẩy ra.

Mình từng nghĩ chỉ cần thêm bộ đếm vào lời giải LRU. Nhưng LRU chỉ cần một thứ tự: cũ hay mới. LFU cần sắp theo cặp (tần suất, độ mới), và tần suất của một key thay đổi sau mỗi lần dùng. Một danh sách duy nhất không giữ được thứ tự đó trong O(1).

## Cơ chế

### Cách 1: quét khi cần đẩy ra

Map key → `{value, freq, tick}`, trong đó `tick` là số thứ tự của lần dùng gần nhất (một bộ đếm tăng mãi). `get` và `put` key cũ chỉ sửa ba trường, O(1). Khi thêm key mới vào cache đầy, mình duyệt cả map để tìm key có `(freq, tick)` nhỏ nhất theo thứ tự từ điển, xóa nó, rồi thêm key mới. Lệnh đó tốn O(capacity).

Cách này đúng và rất dễ kiểm. Mình dùng nó làm lời giải đối chiếu trong mọi file. Có thể thay lượt quét bằng một heap theo `(freq, tick)` để được O(log n), nhưng heap không sửa được một phần tử ở giữa, nên phải đẩy bản ghi mới vào và bỏ qua bản ghi cũ khi lấy ra ("xóa lười"). Bài này vẫn có cách O(1) gọn hơn.

### Cách 2: một danh sách cho mỗi tần suất

Giữ ba thứ:

- `nodes`: map key → nút. Nút mang `key`, `value`, `freq`, `prev`, `next`.
- `buckets`: map tần suất f → một danh sách hai chiều chứa mọi nút có tần suất f, nút mới dùng nhất ở đầu, cũ nhất ở cuối. Mỗi danh sách có một nút giả làm đầu, nên `head.next` là nút mới nhất và `head.prev` là nút cũ nhất.
- `minFreq`: tần suất nhỏ nhất đang có trong cache.

Trong một ngăn, mọi nút cùng tần suất, nên thứ tự trong ngăn chính là thứ tự theo độ mới. Key cần đẩy ra luôn là nút cuối của ngăn `minFreq`.

```mermaid
flowchart TB
  MF["minFreq = 1"]
  subgraph N1["ngăn tần suất 1"]
    direction LR
    a4["key 4<br/>mới hơn"] --> a6["key 6<br/>cũ hơn"]
  end
  subgraph N2["ngăn tần suất 2"]
    direction LR
    a1["key 1"] --> a7["key 7"]
  end
  OUT["cache đầy: gỡ key 6<br/>(cuối ngăn minFreq)"]
  MF --> N1
  N1 ~~~ N2
  a6 --> OUT
```

**`touch(node)`** chạy mỗi khi một key có sẵn được dùng:

| Bước | Việc làm | Vì sao O(1) |
|---|---|---|
| 1 | gỡ nút khỏi ngăn `freq` | danh sách hai chiều: nút tự biết hai hàng xóm |
| 2 | ngăn đó rỗng và `freq == minFreq` thì `minFreq++` | nút vừa gỡ sắp vào ngăn `freq + 1`, nên ngăn đó chắc chắn có nút |
| 3 | `freq++` | |
| 4 | gắn nút vào đầu ngăn mới, tạo ngăn nếu chưa có | thêm vào đầu danh sách |

**`put` key mới** khi đầy gỡ `buckets[minFreq].head.prev`, xóa key của nó khỏi `nodes`, rồi thêm nút mới vào ngăn 1 và đặt `minFreq = 1`.

Mấu chốt nằm ở `minFreq`. Mình từng sợ phải tìm lại tần suất nhỏ nhất sau mỗi lần đẩy ra. Thật ra không cần: `minFreq` chỉ đổi ở hai chỗ. Khi thêm key mới, nó về 1. Khi `touch` làm rỗng ngăn nhỏ nhất, nó tăng đúng 1, vì nút vừa rời đi đã nằm ở ngăn kế tiếp. Lệnh đẩy ra luôn đi kèm việc thêm key mới, nên `minFreq` sai trong chốc lát cũng không sao: dòng tiếp theo đặt lại nó bằng 1.

Mỗi thao tác chỉ đụng vài con trỏ và vài lần tra map: O(1) trung bình. Bộ nhớ là O(capacity) cho các nút, cộng tối đa một nút giả cho mỗi tần suất đang có nút.

### Đo trên đúng giới hạn của đề

Mình chạy 2·10⁵ lệnh, một nửa `put` một nửa `get`, với key ngẫu nhiên trong [0, 4 × sức chứa), bằng bản JavaScript trên Node 24:

| Sức chứa | Quét khi đẩy ra | Ngăn theo tần suất |
|---|---|---|
| 100 | 106,2 ms | 45,4 ms |
| 1 000 | 699,7 ms | 41,3 ms |
| 10 000 | 12 536,1 ms | 34,3 ms |

Cách quét chậm dần theo sức chứa vì hầu hết các `put` key mới đều phải duyệt cả cache. Ở giới hạn của đề, nó chậm hơn khoảng 365 lần.

## Ví dụ chạy được

[TypeScript](../code/neetcode-lfu-cache/solution.ts) · [Python](../code/neetcode-lfu-cache/solution.py) · [Go](../code/neetcode-lfu-cache/solution.go) · [Java](../code/neetcode-lfu-cache/solution.java) · [JavaScript](../code/neetcode-lfu-cache/solution.js) · [PHP](../code/neetcode-lfu-cache/solution.php) · [Rust](../code/neetcode-lfu-cache/solution.rs)

Mỗi file có cả hai cách và chạy sáu ca. Năm ca viết tay kiểm: đẩy ra theo tần suất, sức chứa 1, hòa tần suất thì xét độ mới, sửa key cũ không đẩy ra ai, và `minFreq` về 1 khi thêm key mới. Ca thứ sáu sinh 2 000 lệnh ngẫu nhiên (MINSTD, seed 42) trên sức chứa 1 đến 4 và đòi hai cách trả cùng kết quả cho mọi `get`. Bên dưới là cách 2. Cách 1 và khung kiểm thử nằm trong file.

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
  head = new Node(0, 0) // nút canh: head.next mới nhất, head.prev cũ nhất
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
        self.head = Node(0, 0)  # nút canh: head.next mới nhất, head.prev cũ nhất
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
	head *Node // nút canh: head.next mới nhất, head.prev cũ nhất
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
    final Node head = new Node(0, 0); // nút canh: head.next mới nhất, head.prev cũ nhất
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
    this.head = new Node(0, 0) // nút canh: head.next mới nhất, head.prev cũ nhất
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
    public Node $head; // nút canh: head->next mới nhất, head->prev cũ nhất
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
// Rust không thích con trỏ hai chiều, nên các nút nằm trong một Vec và trỏ nhau bằng chỉ số.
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
    free: Vec<usize>,               // ô trống để dùng lại
    nodes: HashMap<i32, usize>,     // key -> chỉ số nút
    buckets: HashMap<u32, (usize, usize)>, // freq -> (nút canh, số nút)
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
                let h = self.alloc(0, 0, 0); // nút canh: head.next mới nhất, head.prev cũ nhất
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

Cả bảy file (TypeScript, Python, Go, Java, JavaScript, PHP, Rust) đều in `6/6 ca đúng`.

## Hiểu lầm và bẫy hay gặp

- **"Thêm bộ đếm vào LRU là xong."** Một danh sách duy nhất chỉ giữ được thứ tự theo độ mới. Key được dùng nhiều nhưng lâu rồi vẫn trôi về cuối và bị đẩy ra. Bài này cần thứ tự theo cặp (tần suất, độ mới), nên mỗi tần suất có danh sách riêng.
- **Hòa tần suất thì bỏ qua độ mới.** Hai key cùng tần suất 2 thì key dùng lâu hơn phải đi. Ca thứ ba trong các file kiểm đúng chỗ này. Đẩy ra đầu ngăn thay vì cuối ngăn là hỏng ca đó.
- **Tính lại `minFreq` bằng cách quét.** Không cần. `minFreq` chỉ về 1 khi thêm key mới và tăng 1 khi `touch` làm rỗng ngăn nhỏ nhất.
- **Quên rằng `put` key cũ cũng là một lần dùng.** Nó phải tăng tần suất và đưa nút lên đầu ngăn mới, giống `get`. Ca thứ tư kiểm rằng sửa key cũ không đẩy ra key nào.
- **Đẩy ra trước khi biết key đã có hay chưa.** `put` một key có sẵn vào cache đầy không được đẩy ra ai. Phải xét "key đã có?" trước "cache đầy?".
- **Để lại ngăn rỗng.** Ngăn rỗng còn nằm trong map không làm sai kết quả nếu `minFreq` đúng, nhưng map phình theo số tần suất từng xuất hiện. Các bản ở đây xóa ngăn ngay khi nó rỗng.
- **TypeScript:** chế độ chỉ bỏ kiểu của Node 24 không chạy được `constructor(private capacity: number)`, nên các file khai báo trường rồi gán trong thân hàm. Cũng có thể thay danh sách tự viết bằng một `Map` cho mỗi tần suất, vì `Map` nhớ thứ tự thêm vào. Trang [[problems/lru-cache|LRU Cache]] đo thấy `Map` dùng theo cách đó chậm hẳn ở sức chứa lớn.
- **Python:** `__slots__` bỏ `__dict__` của mỗi nút, đỡ bộ nhớ khi có 10⁴ nút. Bản dùng `OrderedDict` cho mỗi ngăn cũng làm được O(1) với `popitem(last=False)`.
- **Go:** LeetCode cho `Constructor` trả giá trị `LFUCache`, còn các phương thức nhận `*LFUCache`. Map bên trong là tham chiếu nên chép struct vẫn dùng chung map, nhưng `minFreq` thì bị chép. Luôn gọi phương thức trên cùng một biến.
- **Java:** `HashMap<Integer, Node>` đóng hộp mọi key. So hai `Integer` bằng `==` chỉ đúng trong khoảng −128 đến 127; ở đây chỉ so `int` nên tránh được bẫy này.
- **PHP:** mảng được chép khi gán. Trong bản quét, `$e = $this->entries[$key]` rồi sửa `$e` sẽ không đổi gì trong cache. Phải lấy tham chiếu `$e = &$this->entries[$key]`. Object thì là handle nên các nút không gặp chuyện này.
- **Rust:** danh sách hai chiều bằng `Rc<RefCell<…>>` rất dài dòng. Bản ở đây cất nút trong một `Vec` (arena), trỏ nhau bằng chỉ số và dùng lại ô đã giải phóng qua `free`.

## Câu hỏi tự kiểm tra

> [!question]- Sau khi đẩy ra nút cuối của ngăn `minFreq`, có cần tìm `minFreq` mới không?
> Không. Lệnh đẩy ra chỉ xảy ra khi thêm key mới. Key mới có tần suất 1 nên dòng tiếp theo đặt `minFreq = 1`, đúng với mọi trạng thái.

> [!question]- Vì sao trong `touch`, khi ngăn `minFreq` rỗng thì chỉ cần tăng `minFreq` thêm 1?
> Nút vừa rời ngăn đó được gắn vào ngăn `freq + 1`. Vậy ngăn `minFreq + 1` chắc chắn có ít nhất một nút, và không có ngăn nào nhỏ hơn còn nút.

> [!question]- Sức chứa 2, chạy put(1), put(2), get(1), get(2), put(3). Key nào bị đẩy ra?
> Key 1. Cả hai key cùng tần suất 2, và key 1 được dùng lần cuối trước key 2.

> [!question]- Cách quét có độ phức tạp thế nào, và vì sao vẫn đáng viết?
> `get` O(1), `put` key mới vào cache đầy O(capacity). Nó ngắn và hiển nhiên đúng, nên là lời giải đối chiếu tốt cho phép thử ngẫu nhiên với cách O(1).

## Tham khảo

- [LFU Cache (LeetCode 460)](https://leetcode.com/problems/lfu-cache/)
- [Matani, Shah, Mitra: An O(1) algorithm for implementing the LFU cache eviction scheme](https://arxiv.org/abs/2110.11602)
- [Redis: Key eviction (LRU và LFU xấp xỉ)](https://redis.io/docs/latest/develop/reference/eviction/)
