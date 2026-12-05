package main

import "fmt"

// BEGIN SOLUTION
// Cách 1: mỗi key nhớ tần suất và lần dùng cuối; đầy thì quét tìm nạn nhân.
type entry struct{ value, freq, tick int }

type ScanLFU struct {
	capacity, clock int
	entries         map[int]*entry
}

func NewScanLFU(capacity int) *ScanLFU {
	return &ScanLFU{capacity: capacity, entries: map[int]*entry{}}
}

func (c *ScanLFU) Get(key int) int {
	e, ok := c.entries[key]
	if !ok {
		return -1
	}
	c.clock++
	e.freq++
	e.tick = c.clock
	return e.value
}

func (c *ScanLFU) Put(key, value int) {
	c.clock++
	if e, ok := c.entries[key]; ok {
		e.value = value
		e.freq++
		e.tick = c.clock
		return
	}
	if len(c.entries) == c.capacity {
		victim, best := -1, (*entry)(nil)
		for k, e := range c.entries {
			if best == nil || e.freq < best.freq || (e.freq == best.freq && e.tick < best.tick) {
				victim, best = k, e
			}
		}
		delete(c.entries, victim)
	}
	c.entries[key] = &entry{value, 1, c.clock}
}

// Cách 2: mỗi tần suất một danh sách hai chiều (mới dùng ở đầu), cộng minFreq.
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

// END SOLUTION

type cache interface {
	Get(int) int
	Put(int, int)
}

func main() {
	// Mỗi thao tác: {0, key, value} là put, {1, key, kỳ vọng} là get.
	type tc struct {
		cap int
		ops [][3]int
	}
	cases := []tc{
		{3, [][3]int{{0, 1, 10}, {0, 2, 20}, {0, 3, 30}, {1, 1, 10}, {1, 2, 20}, {0, 4, 40}, {1, 3, -1},
			{0, 2, 25}, {0, 5, 50}, {1, 4, -1}, {1, 2, 25}, {1, 5, 50}, {1, 1, 10}}},
		{1, [][3]int{{0, 1, 1}, {0, 2, 2}, {1, 1, -1}, {1, 2, 2}, {0, 3, 3}, {1, 2, -1}, {1, 3, 3}}},
		{2, [][3]int{{0, 1, 1}, {0, 2, 2}, {1, 2, 2}, {1, 1, 1}, {0, 3, 3}, {1, 2, -1}, {1, 1, 1}, {1, 3, 3}}},
		{2, [][3]int{{0, 1, 1}, {0, 2, 2}, {0, 1, 100}, {0, 2, 200}, {1, 1, 100}, {1, 2, 200}}},
		{2, [][3]int{{0, 1, 1}, {1, 1, 1}, {1, 1, 1}, {0, 2, 2}, {1, 2, 2}, {0, 3, 3}, {0, 4, 4},
			{1, 3, -1}, {1, 4, 4}, {1, 1, 1}, {1, 2, -1}}},
	}
	ok := 0
	for _, t := range cases {
		lfu := Constructor(t.cap)
		caches := []cache{NewScanLFU(t.cap), &lfu}
		good := true
		for _, op := range t.ops {
			for _, c := range caches {
				if op[0] == 0 {
					c.Put(op[1], op[2])
				} else if c.Get(op[1]) != op[2] {
					good = false
				}
			}
		}
		if good {
			ok++
		}
	}

	// Ca ngẫu nhiên: hai cách phải trả cùng kết quả (MINSTD, seed 42).
	seed := 42
	next := func() int { seed = seed * 48271 % 2147483647; return seed }
	same := true
	for cap := 1; cap <= 4; cap++ {
		a := NewScanLFU(cap)
		b := Constructor(cap)
		for i := 0; i < 500; i++ {
			key := next() % 8
			r := next()
			if r%2 == 0 {
				if a.Get(key) != b.Get(key) {
					same = false
				}
			} else {
				a.Put(key, r%1000)
				b.Put(key, r%1000)
			}
		}
	}
	if same {
		ok++
	}
	fmt.Printf("%d/%d ca đúng\n", ok, len(cases)+1)
}
