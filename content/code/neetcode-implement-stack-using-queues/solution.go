// LeetCode 225: Implement Stack using Queues. Chạy: go run solution.go
package main

import (
	"fmt"
	"reflect"
)

// BEGIN SOLUTION
// Đề chỉ cho dùng năm thao tác của hàng đợi: thêm vào cuối, xem đầu, lấy đầu, đếm, hỏi rỗng.
// Go không có kiểu hàng đợi sẵn. Cắt slice kiểu q = q[1:] thì phần đã lấy vẫn nằm trong mảng
// bên dưới, nên Queue giữ chỉ số đầu và chép phần còn lại sang slice mới khi đã lấy quá nửa.
type Queue struct {
	items []int
	head  int
}

func (q *Queue) PushBack(x int) { q.items = append(q.items, x) }
func (q *Queue) PeekFront() int { return q.items[q.head] }
func (q *Queue) PopFront() int {
	x := q.items[q.head]
	q.head++
	if q.head*2 >= len(q.items) {
		q.items = append([]int(nil), q.items[q.head:]...)
		q.head = 0
	}
	return x
}
func (q *Queue) Size() int     { return len(q.items) - q.head }
func (q *Queue) IsEmpty() bool { return q.Size() == 0 }

// Cách 1: hai hàng đợi, đẩy tốn O(n). q1 luôn xếp theo thứ tự ngăn xếp: đầu hàng là đỉnh.
type PushCostlyTwoQueues struct {
	q1, q2 *Queue
	moved  int // số lần lấy một phần tử ra rồi xếp lại vào hàng, để đo
}

func NewPushCostlyTwoQueues() *PushCostlyTwoQueues {
	return &PushCostlyTwoQueues{q1: &Queue{}, q2: &Queue{}}
}
func (s *PushCostlyTwoQueues) Push(x int) {
	s.q2.PushBack(x)      // phần tử mới đứng đầu q2
	for !s.q1.IsEmpty() { // xếp mọi phần tử cũ vào sau nó
		s.q2.PushBack(s.q1.PopFront())
		s.moved++
	}
	s.q1, s.q2 = s.q2, s.q1
}
func (s *PushCostlyTwoQueues) Pop() int    { return s.q1.PopFront() }
func (s *PushCostlyTwoQueues) Top() int    { return s.q1.PeekFront() }
func (s *PushCostlyTwoQueues) Empty() bool { return s.q1.IsEmpty() }

// Cách 2: hai hàng đợi, lấy tốn O(n). Push O(1); Pop dời n − 1 phần tử sang q2, phần tử còn lại là đỉnh.
type PopCostlyTwoQueues struct {
	q1, q2   *Queue
	topValue int // nhớ phần tử vào sau cùng để Top() là O(1)
	moved    int
}

func NewPopCostlyTwoQueues() *PopCostlyTwoQueues {
	return &PopCostlyTwoQueues{q1: &Queue{}, q2: &Queue{}}
}
func (s *PopCostlyTwoQueues) Push(x int) {
	s.q1.PushBack(x)
	s.topValue = x
}
func (s *PopCostlyTwoQueues) Pop() int {
	for s.q1.Size() > 1 {
		s.topValue = s.q1.PopFront() // phần tử dời sau cùng sẽ là đỉnh mới
		s.q2.PushBack(s.topValue)
		s.moved++
	}
	x := s.q1.PopFront()
	s.q1, s.q2 = s.q2, s.q1
	return x
}
func (s *PopCostlyTwoQueues) Top() int    { return s.topValue }
func (s *PopCostlyTwoQueues) Empty() bool { return s.q1.IsEmpty() }

// Cách 3: một hàng đợi, xoay khi đẩy. Thêm x vào cuối rồi xoay Size − 1 phần tử đứng trước nó ra sau.
type RotateOnPush struct {
	q     *Queue
	moved int
}

func NewRotateOnPush() *RotateOnPush { return &RotateOnPush{q: &Queue{}} }
func (s *RotateOnPush) Push(x int) {
	s.q.PushBack(x)
	for i := s.q.Size() - 1; i > 0; i-- {
		s.q.PushBack(s.q.PopFront())
		s.moved++
	}
}
func (s *RotateOnPush) Pop() int    { return s.q.PopFront() }
func (s *RotateOnPush) Top() int    { return s.q.PeekFront() }
func (s *RotateOnPush) Empty() bool { return s.q.IsEmpty() }

// Cách 4: một hàng đợi, xoay khi lấy. Push O(1); Pop xoay Size − 1 phần tử ra sau rồi lấy đầu hàng.
type RotateOnPop struct {
	q        *Queue
	topValue int
	moved    int
}

func NewRotateOnPop() *RotateOnPop { return &RotateOnPop{q: &Queue{}} }
func (s *RotateOnPop) Push(x int) {
	s.q.PushBack(x)
	s.topValue = x
}
func (s *RotateOnPop) Pop() int {
	for i := s.q.Size() - 1; i > 0; i-- {
		s.topValue = s.q.PopFront()
		s.q.PushBack(s.topValue)
		s.moved++
	}
	return s.q.PopFront()
}
func (s *RotateOnPop) Top() int    { return s.topValue }
func (s *RotateOnPop) Empty() bool { return s.q.IsEmpty() }

// END SOLUTION

type MyStack interface {
	Push(x int)
	Pop() int
	Top() int
	Empty() bool
}

type Op struct {
	name string
	x    int
}

// Chạy dãy thao tác trên ngăn xếp mẫu (slice) để lấy đáp án. -1 cho push, 0/1 cho empty.
func expected(ops []Op) []int {
	ref := []int{}
	out := []int{}
	for _, op := range ops {
		switch op.name {
		case "push":
			ref = append(ref, op.x)
			out = append(out, -1)
		case "pop":
			out = append(out, ref[len(ref)-1])
			ref = ref[:len(ref)-1]
		case "top":
			out = append(out, ref[len(ref)-1])
		default:
			out = append(out, b2i(len(ref) == 0))
		}
	}
	return out
}

func run(s MyStack, ops []Op) []int {
	out := []int{}
	for _, op := range ops {
		switch op.name {
		case "push":
			s.Push(op.x)
			out = append(out, -1)
		case "pop":
			out = append(out, s.Pop())
		case "top":
			out = append(out, s.Top())
		default:
			out = append(out, b2i(s.Empty()))
		}
	}
	return out
}

func b2i(b bool) int {
	if b {
		return 1
	}
	return 0
}

var seed int64 = 225

func rand(m int64) int {
	seed = seed * 48271 % 2147483647
	return int(seed % m)
}

// Dãy ngẫu nhiên hợp lệ: pop và top chỉ gọi khi ngăn xếp có phần tử, x trong [1, 9] như đề.
func randomOps(length int) []Op {
	ops := []Op{}
	size := 0
	for i := 0; i < length; i++ {
		r := rand(10)
		switch {
		case size == 0 || r < 4:
			ops = append(ops, Op{"push", 1 + rand(9)})
			size++
		case r < 7:
			ops = append(ops, Op{"pop", 0})
			size--
		case r < 9:
			ops = append(ops, Op{"top", 0})
		default:
			ops = append(ops, Op{"empty", 0})
		}
	}
	return ops
}

func main() {
	cases := [][]Op{
		{{"push", 1}, {"push", 2}, {"top", 0}, {"pop", 0}, {"empty", 0}, {"pop", 0}, {"empty", 0}},
		{{"push", 3}, {"push", 1}, {"push", 4}, {"push", 1}, {"push", 5}, {"top", 0}, {"pop", 0}, {"pop", 0},
			{"top", 0}, {"pop", 0}, {"pop", 0}, {"pop", 0}, {"empty", 0}},
		{{"push", 7}, {"pop", 0}, {"empty", 0}, {"push", 8}, {"push", 9}, {"pop", 0}, {"top", 0}, {"push", 6}, {"top", 0}},
	}
	for i := 0; i < 5; i++ {
		cases = append(cases, randomOps(2000))
	}
	makers := []func() MyStack{
		func() MyStack { return NewPushCostlyTwoQueues() },
		func() MyStack { return NewPopCostlyTwoQueues() },
		func() MyStack { return NewRotateOnPush() },
		func() MyStack { return NewRotateOnPop() },
	}
	ok := 0
	for _, ops := range cases {
		want := expected(ops)
		good := true
		for _, make := range makers {
			if !reflect.DeepEqual(run(make(), ops), want) {
				good = false
			}
		}
		if good {
			ok++
		}
	}
	fmt.Printf("%d/%d ca đúng\n", ok, len(cases))
}
