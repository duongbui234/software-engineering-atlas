// Ga ARR-10: thiết kế stack và queue. Bốn cấu trúc dựng trên mảng hoặc trên cấu trúc còn lại.
package main

import "fmt"

// 232. Implement Queue using Stacks (bài neo): hai ngăn xếp, dời lười.
// inbox nhận phần tử mới; outbox giữ phần tử theo thứ tự ra. Chỉ dời khi outbox rỗng.
type MyQueue struct {
	inbox, outbox []int
	moves         int // số lần một phần tử bị dời từ inbox sang outbox
}

func (q *MyQueue) Push(x int) {
	q.inbox = append(q.inbox, x)
}

func (q *MyQueue) Pop() int {
	q.refill()
	x := q.outbox[len(q.outbox)-1]
	q.outbox = q.outbox[:len(q.outbox)-1]
	return x
}

func (q *MyQueue) Peek() int {
	q.refill()
	return q.outbox[len(q.outbox)-1]
}

func (q *MyQueue) Empty() bool {
	return len(q.inbox) == 0 && len(q.outbox) == 0
}

// Đổ inbox sang outbox làm đảo ngược thứ tự: phần tử vào sớm nhất lên đỉnh outbox.
func (q *MyQueue) refill() {
	if len(q.outbox) > 0 { // còn hàng thì chưa dời, nếu không sẽ trộn thứ tự
		return
	}
	for len(q.inbox) > 0 {
		last := len(q.inbox) - 1
		q.outbox = append(q.outbox, q.inbox[last])
		q.inbox = q.inbox[:last]
		q.moves++
	}
}

// Bản ngây thơ để so: mỗi lần push đổ hết sang ngăn phụ rồi đổ ngược về, để đỉnh luôn là đầu hàng.
type EagerQueue struct {
	main, spare []int
	moves       int
}

func (q *EagerQueue) Push(x int) {
	for len(q.main) > 0 {
		q.spare = append(q.spare, q.main[len(q.main)-1])
		q.main = q.main[:len(q.main)-1]
		q.moves++
	}
	q.main = append(q.main, x)
	for len(q.spare) > 0 {
		q.main = append(q.main, q.spare[len(q.spare)-1])
		q.spare = q.spare[:len(q.spare)-1]
		q.moves++
	}
}

func (q *EagerQueue) Pop() int {
	x := q.main[len(q.main)-1]
	q.main = q.main[:len(q.main)-1]
	return x
}

// Hàng đợi đơn giản cho bài 225: chỉ dùng thao tác của queue (thêm cuối, lấy đầu, xem đầu, đếm).
type simpleQueue struct {
	items []int
	head  int
}

func (q *simpleQueue) push(x int) { q.items = append(q.items, x) }
func (q *simpleQueue) pop() int {
	x := q.items[q.head]
	q.head++
	if q.head*2 > len(q.items) {
		q.items = append([]int(nil), q.items[q.head:]...)
		q.head = 0
	}
	return x
}
func (q *simpleQueue) peek() int { return q.items[q.head] }
func (q *simpleQueue) size() int { return len(q.items) - q.head }

// 225. Implement Stack using Queues: một queue, xoay sau mỗi lần push để phần tử mới lên đầu.
type MyStack struct{ q simpleQueue }

func (s *MyStack) Push(x int) {
	s.q.push(x)
	for i := s.q.size() - 1; i > 0; i-- { // O(n)
		s.q.push(s.q.pop())
	}
}
func (s *MyStack) Pop() int    { return s.q.pop() }
func (s *MyStack) Top() int    { return s.q.peek() }
func (s *MyStack) Empty() bool { return s.q.size() == 0 }

// 895. Maximum Frequency Stack: mỗi tần suất một ngăn xếp; bản sao ở tần suất thấp được giữ nguyên.
type FreqStack struct {
	freq   map[int]int
	groups [][]int // groups[f-1]: các phần tử theo thứ tự đạt tần suất f
}

func NewFreqStack() *FreqStack { return &FreqStack{freq: map[int]int{}} }

func (fs *FreqStack) Push(val int) {
	fs.freq[val]++
	f := fs.freq[val]
	if f > len(fs.groups) {
		fs.groups = append(fs.groups, nil)
	}
	fs.groups[f-1] = append(fs.groups[f-1], val)
}

func (fs *FreqStack) Pop() int {
	t := len(fs.groups) - 1 // ngăn của tần suất lớn nhất
	top := fs.groups[t]
	val := top[len(top)-1]
	fs.groups[t] = top[:len(top)-1]
	fs.freq[val]--
	if len(fs.groups[t]) == 0 { // tần suất lớn nhất giảm đúng 1
		fs.groups = fs.groups[:t]
	}
	return val
}

// 622. Design Circular Queue: mảng cố định k ô, nhớ đầu hàng và số phần tử.
type MyCircularQueue struct {
	a           []int
	head, count int
}

func NewMyCircularQueue(k int) MyCircularQueue { return MyCircularQueue{a: make([]int, k)} }

func (q *MyCircularQueue) EnQueue(value int) bool {
	if q.count == len(q.a) {
		return false
	}
	q.a[(q.head+q.count)%len(q.a)] = value
	q.count++
	return true
}

func (q *MyCircularQueue) DeQueue() bool {
	if q.count == 0 {
		return false
	}
	q.head = (q.head + 1) % len(q.a)
	q.count--
	return true
}

func (q *MyCircularQueue) Front() int {
	if q.count == 0 {
		return -1
	}
	return q.a[q.head]
}

func (q *MyCircularQueue) Rear() int {
	if q.count == 0 {
		return -1
	}
	return q.a[(q.head+q.count-1)%len(q.a)]
}

func (q *MyCircularQueue) IsEmpty() bool { return q.count == 0 }
func (q *MyCircularQueue) IsFull() bool  { return q.count == len(q.a) }

// ---------- Kiểm tra ----------
func rng(seed uint32) func() uint32 {
	x := seed
	return func() uint32 {
		x = x*1103515245 + 12345
		return x >> 1
	}
}

func eq[T comparable](got, want T) {
	if got != want {
		panic(fmt.Sprint(got, " != ", want))
	}
}

func randomQueueRun(seed uint32) {
	r := rng(seed)
	var mine MyQueue
	var model []int
	for step := 0; step < 20_000; step++ {
		op := r() % 4
		if op <= 1 || len(model) == 0 {
			x := int(r() % 1000)
			mine.Push(x)
			model = append(model, x)
		} else if op == 2 {
			eq(mine.Pop(), model[0])
			model = model[1:]
		} else {
			eq(mine.Peek(), model[0])
		}
		eq(mine.Empty(), len(model) == 0)
	}
}

func randomStackRun(seed uint32) {
	r := rng(seed)
	var mine MyStack
	var model []int
	for step := 0; step < 5_000; step++ {
		op := r() % 4
		if op <= 1 || len(model) == 0 {
			x := int(r() % 1000)
			mine.Push(x)
			model = append(model, x)
		} else if op == 2 {
			eq(mine.Pop(), model[len(model)-1])
			model = model[:len(model)-1]
		} else {
			eq(mine.Top(), model[len(model)-1])
		}
		eq(mine.Empty(), len(model) == 0)
	}
}

// Mô hình chậm cho 895: giữ cả dãy đã push, mỗi lần pop đếm lại tần suất.
func slowFreqPop(items *[]int) int {
	count := map[int]int{}
	best := 0
	for _, x := range *items {
		count[x]++
		best = max(best, count[x])
	}
	s := *items
	for i := len(s) - 1; i >= 0; i-- {
		if count[s[i]] == best { // gần đỉnh nhất trong số hòa
			v := s[i]
			*items = append(s[:i], s[i+1:]...)
			return v
		}
	}
	panic("rỗng")
}

func randomFreqRun(seed uint32) {
	r := rng(seed)
	mine := NewFreqStack()
	var items []int
	for step := 0; step < 3_000; step++ {
		if r()%3 != 0 || len(items) == 0 {
			x := int(r() % 10)
			mine.Push(x)
			items = append(items, x)
		} else {
			eq(mine.Pop(), slowFreqPop(&items))
		}
	}
}

func randomCircularRun(seed uint32) {
	r := rng(seed)
	k := 1 + int(r()%8)
	mine := NewMyCircularQueue(k)
	var model []int
	for step := 0; step < 20_000; step++ {
		op := r() % 3
		if op == 0 {
			x := int(r() % 1001)
			fits := len(model) < k
			eq(mine.EnQueue(x), fits)
			if fits {
				model = append(model, x)
			}
		} else if op == 1 {
			eq(mine.DeQueue(), len(model) > 0)
			if len(model) > 0 {
				model = model[1:]
			}
		}
		front, rear := -1, -1
		if len(model) > 0 {
			front, rear = model[0], model[len(model)-1]
		}
		eq(mine.Front(), front)
		eq(mine.Rear(), rear)
		eq(mine.IsEmpty(), len(model) == 0)
		eq(mine.IsFull(), len(model) == k)
	}
}

type testCase struct {
	name string
	run  func()
}

func main() {
	cases := []testCase{
		{"232 push, peek, pop", func() {
			var q MyQueue
			q.Push(1)
			q.Push(2)
			eq(q.Peek(), 1)
			eq(q.Pop(), 1)
			eq(q.Empty(), false)
		}},
		{"232 push xen giữa các lần pop", func() {
			var q MyQueue
			q.Push(1)
			q.Push(2)
			q.Push(3)
			eq(q.Pop(), 1) // dời 3 phần tử sang outbox
			q.Push(4)      // nằm ở inbox, sau 2 và 3
			eq(q.Pop(), 2)
			eq(q.Pop(), 3)
			eq(q.Pop(), 4)
			eq(q.Empty(), true)
		}},
		{"232 mỗi phần tử bị dời đúng một lần", func() {
			var q MyQueue
			for i := 0; i < 1000; i++ {
				q.Push(i)
				if i%3 == 0 {
					q.Pop()
				}
			}
			for !q.Empty() {
				q.Pop()
			}
			eq(q.moves, 1000)
		}},
		{"225 push, top, pop", func() {
			var s MyStack
			s.Push(1)
			s.Push(2)
			eq(s.Top(), 2)
			eq(s.Pop(), 2)
			eq(s.Empty(), false)
		}},
		{"225 rỗng rồi dùng lại", func() {
			var s MyStack
			s.Push(1)
			eq(s.Pop(), 1)
			eq(s.Empty(), true)
			s.Push(3)
			s.Push(4)
			s.Push(5)
			eq(s.Pop(), 5)
			eq(s.Top(), 4)
		}},
		{"895 tần suất rồi tới gần đỉnh", func() {
			f := NewFreqStack()
			for _, x := range []int{2, 9, 2, 9, 3, 2} {
				f.Push(x)
			}
			eq(f.Pop(), 2) // 2 xuất hiện 3 lần
			eq(f.Pop(), 9) // 2 và 9 cùng 2 lần, 9 gần đỉnh hơn
			eq(f.Pop(), 2)
			eq(f.Pop(), 3) // mọi số còn 1 lần, 3 vào sau cùng
		}},
		{"895 toàn số khác nhau thì như stack thường", func() {
			f := NewFreqStack()
			for _, x := range []int{1, 2, 3} {
				f.Push(x)
			}
			eq(f.Pop(), 3)
			eq(f.Pop(), 2)
			eq(f.Pop(), 1)
		}},
		{"622 đầy, từ chối, xoay vòng", func() {
			q := NewMyCircularQueue(3)
			eq(q.EnQueue(1), true)
			eq(q.EnQueue(2), true)
			eq(q.EnQueue(3), true)
			eq(q.EnQueue(4), false)
			eq(q.Rear(), 3)
			eq(q.IsFull(), true)
			eq(q.DeQueue(), true)
			eq(q.EnQueue(4), true) // ghi vào ô 0, quay vòng
			eq(q.Rear(), 4)
			eq(q.Front(), 2)
		}},
		{"622 hàng rỗng", func() {
			q := NewMyCircularQueue(2)
			eq(q.Front(), -1)
			eq(q.Rear(), -1)
			eq(q.DeQueue(), false)
			eq(q.IsEmpty(), true)
		}},
		{"622 k = 1", func() {
			q := NewMyCircularQueue(1)
			eq(q.EnQueue(7), true)
			eq(q.IsFull(), true)
			eq(q.EnQueue(8), false)
			eq(q.DeQueue(), true)
			eq(q.IsEmpty(), true)
			eq(q.EnQueue(8), true)
			eq(q.Front(), 8)
			eq(q.Rear(), 8)
		}},
	}
	for seed := uint32(1); seed <= 3; seed++ {
		s := seed
		cases = append(cases, testCase{fmt.Sprintf("232 ngẫu nhiên, hạt %d", s), func() { randomQueueRun(s) }})
	}
	for seed := uint32(1); seed <= 3; seed++ {
		s := seed
		cases = append(cases, testCase{fmt.Sprintf("225 ngẫu nhiên, hạt %d", s), func() { randomStackRun(s) }})
	}
	for seed := uint32(1); seed <= 3; seed++ {
		s := seed
		cases = append(cases, testCase{fmt.Sprintf("895 ngẫu nhiên, hạt %d", s), func() { randomFreqRun(s) }})
	}
	for seed := uint32(1); seed <= 3; seed++ {
		s := seed
		cases = append(cases, testCase{fmt.Sprintf("622 ngẫu nhiên, hạt %d", s), func() { randomCircularRun(s) }})
	}

	ok := 0
	for _, c := range cases {
		func() {
			defer func() {
				if recover() != nil {
					fmt.Println("sai:", c.name)
				}
			}()
			c.run()
			ok++
		}()
	}

	// Đo: 2000 lần push rồi 2000 lần pop. Đếm số lần dời phần tử giữa hai ngăn xếp.
	const n = 2000
	var eager EagerQueue
	var lazy MyQueue
	for i := 0; i < n; i++ {
		eager.Push(i)
		lazy.Push(i)
	}
	for i := 0; i < n; i++ {
		eq(eager.Pop(), i)
		eq(lazy.Pop(), i)
	}
	fmt.Printf("%d push rồi %d pop, dời ngay mỗi lần push: %d lần dời\n", n, n, eager.moves)
	fmt.Printf("%d push rồi %d pop, dời lười khi outbox rỗng: %d lần dời\n", n, n, lazy.moves)
	fmt.Printf("%d/%d ca đúng\n", ok, len(cases))
}
