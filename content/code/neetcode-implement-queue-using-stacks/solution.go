// LeetCode 232: Implement Queue using Stacks. Chạy: go run solution.go
package main

import (
	"fmt"
	"reflect"
)

// BEGIN SOLUTION
// Đề chỉ cho dùng năm thao tác của ngăn xếp: đẩy lên đỉnh, xem đỉnh, lấy đỉnh, đếm, hỏi rỗng.
// Go không có kiểu ngăn xếp sẵn; một slice chỉ thêm và bớt ở cuối là đủ, Stack bọc nó lại.
type Stack struct{ items []int }

func (s *Stack) Push(x int) { s.items = append(s.items, x) }
func (s *Stack) Peek() int  { return s.items[len(s.items)-1] }
func (s *Stack) Pop() int {
	x := s.items[len(s.items)-1]
	s.items = s.items[:len(s.items)-1]
	return x
}
func (s *Stack) Size() int     { return len(s.items) }
func (s *Stack) IsEmpty() bool { return len(s.items) == 0 }

// Đổ hết from sang to: thứ tự bị lật ngược. Trả về số phần tử đã dời.
func pour(from, to *Stack) int {
	k := 0
	for !from.IsEmpty() {
		to.Push(from.Pop())
		k++
	}
	return k
}

// Cách 1: đổ qua rồi đổ về ở mỗi lần lấy. Push O(1), Pop và Peek O(n).
type PourBackEveryTime struct {
	s1, s2 Stack // s1: phần tử mới nhất ở đỉnh
	moved  int   // số lần lấy một phần tử khỏi ngăn này rồi đẩy sang ngăn kia, để đo
}

func (q *PourBackEveryTime) Push(x int) { q.s1.Push(x) }
func (q *PourBackEveryTime) Pop() int {
	q.moved += pour(&q.s1, &q.s2) // giờ phần tử cũ nhất ở đỉnh s2
	x := q.s2.Pop()
	q.moved += pour(&q.s2, &q.s1) // đổ về như cũ
	return x
}
func (q *PourBackEveryTime) Peek() int {
	q.moved += pour(&q.s1, &q.s2)
	x := q.s2.Peek()
	q.moved += pour(&q.s2, &q.s1)
	return x
}
func (q *PourBackEveryTime) Empty() bool { return q.s1.IsEmpty() }

// Cách 2: luôn giữ s1 theo thứ tự hàng đợi (đỉnh là phần tử cũ nhất). Push O(n), Pop và Peek O(1).
type PushCostly struct {
	s1, s2 Stack
	moved  int
}

func (q *PushCostly) Push(x int) {
	q.moved += pour(&q.s1, &q.s2)
	q.s1.Push(x) // phần tử mới nằm đáy
	q.moved += pour(&q.s2, &q.s1)
}
func (q *PushCostly) Pop() int    { return q.s1.Pop() }
func (q *PushCostly) Peek() int   { return q.s1.Peek() }
func (q *PushCostly) Empty() bool { return q.s1.IsEmpty() }

// Cách 3: hai ngăn lười. Mọi Push vào inbox; chỉ khi outbox rỗng mới đổ cả inbox sang.
// Mỗi phần tử vào và ra mỗi ngăn đúng một lần, nên n thao tác tốn O(n): O(1) khấu hao.
type LazyTwoStacks struct {
	inbox, outbox Stack
	moved         int
}

func (q *LazyTwoStacks) Push(x int) { q.inbox.Push(x) }
func (q *LazyTwoStacks) refill() {
	if q.outbox.IsEmpty() { // outbox còn hàng thì không được đổ thêm, sẽ sai thứ tự
		q.moved += pour(&q.inbox, &q.outbox)
	}
}
func (q *LazyTwoStacks) Pop() int    { q.refill(); return q.outbox.Pop() }
func (q *LazyTwoStacks) Peek() int   { q.refill(); return q.outbox.Peek() }
func (q *LazyTwoStacks) Empty() bool { return q.inbox.IsEmpty() && q.outbox.IsEmpty() }

// END SOLUTION

type MyQueue interface {
	Push(x int)
	Pop() int
	Peek() int
	Empty() bool
}

type Op struct {
	name string
	x    int
}

// Chạy dãy thao tác trên hàng đợi mẫu (slice cộng chỉ số đầu) để lấy đáp án. -1 cho push, 0/1 cho empty.
func expected(ops []Op) []int {
	ref := []int{}
	head := 0
	out := []int{}
	for _, op := range ops {
		switch op.name {
		case "push":
			ref = append(ref, op.x)
			out = append(out, -1)
		case "pop":
			out = append(out, ref[head])
			head++
		case "peek":
			out = append(out, ref[head])
		default:
			out = append(out, b2i(head == len(ref)))
		}
	}
	return out
}

func run(q MyQueue, ops []Op) []int {
	out := []int{}
	for _, op := range ops {
		switch op.name {
		case "push":
			q.Push(op.x)
			out = append(out, -1)
		case "pop":
			out = append(out, q.Pop())
		case "peek":
			out = append(out, q.Peek())
		default:
			out = append(out, b2i(q.Empty()))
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

var seed int64 = 232

func rand(m int64) int {
	seed = seed * 48271 % 2147483647
	return int(seed % m)
}

// Dãy ngẫu nhiên hợp lệ: pop và peek chỉ gọi khi hàng có phần tử, x trong [1, 9] như đề.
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
			ops = append(ops, Op{"peek", 0})
		default:
			ops = append(ops, Op{"empty", 0})
		}
	}
	return ops
}

func main() {
	cases := [][]Op{
		{{"push", 1}, {"push", 2}, {"peek", 0}, {"pop", 0}, {"empty", 0}, {"pop", 0}, {"empty", 0}},
		// đổ sang outbox giữa chừng, rồi đẩy thêm: phần tử mới phải chờ sau các phần tử đã ở outbox
		{{"push", 3}, {"push", 1}, {"pop", 0}, {"push", 4}, {"push", 1}, {"peek", 0}, {"pop", 0},
			{"pop", 0}, {"push", 5}, {"pop", 0}, {"pop", 0}, {"empty", 0}},
		{{"push", 7}, {"pop", 0}, {"empty", 0}, {"push", 8}, {"push", 9}, {"pop", 0}, {"peek", 0}, {"push", 6}, {"peek", 0}},
	}
	for i := 0; i < 5; i++ {
		cases = append(cases, randomOps(2000))
	}
	makers := []func() MyQueue{
		func() MyQueue { return &PourBackEveryTime{} },
		func() MyQueue { return &PushCostly{} },
		func() MyQueue { return &LazyTwoStacks{} },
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
