// LeetCode 622: Design Circular Queue. Chạy: go run solution.go
package main

import (
	"fmt"
	"slices"
)

// BEGIN SOLUTION
// Mỗi kiểu có EnQueue, DeQueue, Front, Rear, IsEmpty, IsFull như đề; sức chứa k cố định.
// Front và Rear trả -1 khi hàng đợi rỗng.

// Cách 1: slice thường, DeQueue dời mọi phần tử lên một ô. O(k) mỗi DeQueue.
type ShiftQueue struct {
	items []int
	k     int
}

func NewShiftQueue(k int) *ShiftQueue { return &ShiftQueue{k: k} }

func (q *ShiftQueue) EnQueue(value int) bool {
	if len(q.items) == q.k {
		return false
	}
	q.items = append(q.items, value)
	return true
}

func (q *ShiftQueue) DeQueue() bool {
	if len(q.items) == 0 {
		return false
	}
	// copy dời mọi phần tử lên một ô: O(n). Viết q.items = q.items[1:] thì không dời gì,
	// nhưng các ô đầu mảng bị bỏ phí cho tới khi append hết chỗ và cấp mảng mới.
	copy(q.items, q.items[1:])
	q.items = q.items[:len(q.items)-1]
	return true
}

func (q *ShiftQueue) Front() int {
	if len(q.items) == 0 {
		return -1
	}
	return q.items[0]
}

func (q *ShiftQueue) Rear() int {
	if len(q.items) == 0 {
		return -1
	}
	return q.items[len(q.items)-1]
}

func (q *ShiftQueue) IsEmpty() bool { return len(q.items) == 0 }
func (q *ShiftQueue) IsFull() bool  { return len(q.items) == q.k }

// Cách 2: danh sách liên kết đơn có con trỏ đầu và đuôi. O(1), nhưng mỗi EnQueue cấp một nút.
type node struct {
	value int
	next  *node
}

type LinkedQueue struct {
	head, tail *node
	size, k    int
}

func NewLinkedQueue(k int) *LinkedQueue { return &LinkedQueue{k: k} }

func (q *LinkedQueue) EnQueue(value int) bool {
	if q.size == q.k {
		return false
	}
	n := &node{value: value}
	if q.tail == nil {
		q.head = n
	} else {
		q.tail.next = n
	}
	q.tail = n
	q.size++
	return true
}

func (q *LinkedQueue) DeQueue() bool {
	if q.head == nil {
		return false
	}
	q.head = q.head.next
	if q.head == nil { // vừa lấy phần tử cuối cùng
		q.tail = nil
	}
	q.size--
	return true
}

func (q *LinkedQueue) Front() int {
	if q.head == nil {
		return -1
	}
	return q.head.value
}

func (q *LinkedQueue) Rear() int {
	if q.tail == nil {
		return -1
	}
	return q.tail.value
}

func (q *LinkedQueue) IsEmpty() bool { return q.size == 0 }
func (q *LinkedQueue) IsFull() bool  { return q.size == q.k }

// Cách 3: bộ đệm vòng, giữ chỉ số đầu và số phần tử. O(1), một mảng k ô cấp một lần.
type MyCircularQueue struct {
	buf   []int
	head  int // ô của phần tử đầu
	count int // số phần tử đang có
}

func Constructor(k int) MyCircularQueue { return MyCircularQueue{buf: make([]int, k)} }

func (q *MyCircularQueue) EnQueue(value int) bool {
	if q.count == len(q.buf) {
		return false
	}
	q.buf[(q.head+q.count)%len(q.buf)] = value // ô ngay sau phần tử cuối, quấn về 0
	q.count++
	return true
}

func (q *MyCircularQueue) DeQueue() bool {
	if q.count == 0 {
		return false
	}
	q.head = (q.head + 1) % len(q.buf)
	q.count--
	return true
}

func (q *MyCircularQueue) Front() int {
	if q.count == 0 {
		return -1
	}
	return q.buf[q.head]
}

func (q *MyCircularQueue) Rear() int {
	if q.count == 0 {
		return -1
	}
	return q.buf[(q.head+q.count-1)%len(q.buf)]
}

func (q *MyCircularQueue) IsEmpty() bool { return q.count == 0 }
func (q *MyCircularQueue) IsFull() bool  { return q.count == len(q.buf) }

// Cách 3b: chỉ giữ head và tail, mảng k + 1 ô, luôn bỏ trống một ô.
// head == tail nghĩa là rỗng; tail đứng ngay trước head nghĩa là đầy.
type SlackQueue struct {
	buf        []int
	head, tail int // tail: ô sẽ ghi phần tử kế tiếp
}

func NewSlackQueue(k int) *SlackQueue { return &SlackQueue{buf: make([]int, k+1)} }

func (q *SlackQueue) EnQueue(value int) bool {
	if q.IsFull() {
		return false
	}
	q.buf[q.tail] = value
	q.tail = (q.tail + 1) % len(q.buf)
	return true
}

func (q *SlackQueue) DeQueue() bool {
	if q.IsEmpty() {
		return false
	}
	q.head = (q.head + 1) % len(q.buf)
	return true
}

func (q *SlackQueue) Front() int {
	if q.IsEmpty() {
		return -1
	}
	return q.buf[q.head]
}

func (q *SlackQueue) Rear() int {
	if q.IsEmpty() {
		return -1
	}
	n := len(q.buf)
	return q.buf[(q.tail-1+n)%n] // Go: -1 % n là -1, nên phải cộng n
}

func (q *SlackQueue) IsEmpty() bool { return q.head == q.tail }
func (q *SlackQueue) IsFull() bool  { return (q.tail+1)%len(q.buf) == q.head }

// END SOLUTION

type cq interface {
	EnQueue(int) bool
	DeQueue() bool
	Front() int
	Rear() int
	IsEmpty() bool
	IsFull() bool
}

var makers = []func(int) cq{
	func(k int) cq { return NewShiftQueue(k) },
	func(k int) cq { return NewLinkedQueue(k) },
	func(k int) cq { q := Constructor(k); return &q },
	func(k int) cq { return NewSlackQueue(k) },
}

type op struct {
	name string
	arg  int
}

// Kết quả mỗi thao tác viết thành số: true = 1, false = 0, còn Front/Rear giữ nguyên.
func b(x bool) int {
	if x {
		return 1
	}
	return 0
}

func run(q cq, ops []op) []int {
	out := []int{}
	for _, o := range ops {
		switch o.name {
		case "en":
			out = append(out, b(q.EnQueue(o.arg)))
		case "de":
			out = append(out, b(q.DeQueue()))
		case "front":
			out = append(out, q.Front())
		case "rear":
			out = append(out, q.Rear())
		case "empty":
			out = append(out, b(q.IsEmpty()))
		default:
			out = append(out, b(q.IsFull()))
		}
	}
	return out
}

// Đáp án mẫu: slice chỉ thêm vào cuối, cộng một chỉ số "đầu" chỉ tăng, không quấn vòng.
func reference(k int, ops []op) []int {
	var all []int
	start := 0
	out := []int{}
	for _, o := range ops {
		n := len(all) - start
		switch o.name {
		case "en":
			if n == k {
				out = append(out, 0)
			} else {
				all = append(all, o.arg)
				out = append(out, 1)
			}
		case "de":
			if n == 0 {
				out = append(out, 0)
			} else {
				start++
				out = append(out, 1)
			}
		case "front":
			if n == 0 {
				out = append(out, -1)
			} else {
				out = append(out, all[start])
			}
		case "rear":
			if n == 0 {
				out = append(out, -1)
			} else {
				out = append(out, all[len(all)-1])
			}
		case "empty":
			out = append(out, b(n == 0))
		default:
			out = append(out, b(n == k))
		}
	}
	return out
}

var seed uint32 = 622

func rnd(n int) int {
	seed = seed*1103515245 + 12345
	return int(seed>>8) % n
}

func main() {
	T, F := 1, 0
	hand := []struct {
		k    int
		ops  []op
		want []int
	}{
		{2, []op{{"front", 0}, {"rear", 0}, {"empty", 0}, {"de", 0}, {"en", 7}, {"en", 8}, {"full", 0},
			{"en", 9}, {"de", 0}, {"en", 9}, {"front", 0}, {"rear", 0}, {"de", 0}, {"de", 0}, {"empty", 0}, {"front", 0}},
			[]int{-1, -1, T, F, T, T, T, F, T, T, 8, 9, T, T, T, -1}},
		{1, []op{{"en", 0}, {"full", 0}, {"rear", 0}, {"front", 0}, {"en", 1}, {"de", 0}, {"empty", 0}, {"rear", 0}},
			[]int{T, T, 0, 0, F, T, T, -1}},
	}
	ok, total := 0, 0
	check := func(k int, ops []op, want []int) bool {
		for _, mk := range makers {
			if !slices.Equal(run(mk(k), ops), want) {
				return false
			}
		}
		return true
	}
	for _, c := range hand {
		total++
		if check(c.k, c.ops, c.want) {
			ok++
		} else {
			fmt.Println("sai ở ca viết tay", total)
		}
	}
	names := []string{"en", "en", "de", "front", "rear", "empty", "full"}
	for t := 0; t < 12; t++ {
		k := 1 + rnd(8)
		ops := []op{}
		for i := 0; i < 300; i++ {
			name := names[rnd(len(names))]
			if name == "en" {
				ops = append(ops, op{name, rnd(1001)})
			} else {
				ops = append(ops, op{name, 0})
			}
		}
		total++
		if check(k, ops, reference(k, ops)) {
			ok++
		} else {
			fmt.Println("sai ở ca ngẫu nhiên", t)
		}
	}
	fmt.Printf("%d/%d ca đúng\n", ok, total)
}
