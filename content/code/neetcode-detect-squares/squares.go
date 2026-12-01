package main

import (
	"fmt"
	"time"
)

type pt struct{ x, y int }

// Cách chính (axis-aligned-square-counting): bảng tần suất freq theo tọa độ, cộng một chỉ mục
// cols theo cột x -> (y -> số lần). Một điểm cùng cột x với điểm truy vấn đã cố định cạnh
// d = |y2 - y|; hai góc còn lại là (x±d, y) và (x±d, y2), tra tần suất rồi NHÂN ba số lại
// (không cộng), vì trùng tọa độ là những cách chọn khác nhau.
type DetectSquares struct {
	freq map[pt]int
	cols map[int]map[int]int // x -> (y -> số lần)
}

func NewDetectSquares() *DetectSquares {
	return &DetectSquares{freq: map[pt]int{}, cols: map[int]map[int]int{}}
}

func (s *DetectSquares) Add(p pt) {
	s.freq[p]++
	if s.cols[p.x] == nil {
		s.cols[p.x] = map[int]int{}
	}
	s.cols[p.x][p.y]++
}

func (s *DetectSquares) Count(q pt, steps *int64) int {
	col := s.cols[q.x]
	if col == nil {
		return 0
	}
	total := 0
	for y2, c2 := range col {
		if steps != nil {
			*steps++
		}
		if y2 == q.y {
			continue // chính cột của điểm truy vấn: không có cạnh
		}
		d := y2 - q.y
		for _, cx := range [2]int{q.x + d, q.x - d} {
			total += c2 * s.freq[pt{cx, q.y}] * s.freq[pt{cx, y2}]
		}
	}
	return total
}

// So sánh: cùng công thức, nhưng KHÔNG có chỉ mục theo cột. Mỗi lần count phải quét toàn bộ các
// tọa độ khác nhau đã thêm để tìm những điểm cùng cột — bản năng đầu tiên khi chỉ có một bảng
// tần suất phẳng. Đúng như cách chính, nhưng mỗi lần count tốn O(số tọa độ khác nhau) thay vì
// O(số điểm trong đúng cột đó).
type FullScanSquares struct {
	freq     map[pt]int
	distinct []pt // mọi tọa độ khác nhau đã gặp, theo thứ tự thêm lần đầu
}

func NewFullScanSquares() *FullScanSquares {
	return &FullScanSquares{freq: map[pt]int{}}
}

func (s *FullScanSquares) Add(p pt) {
	if s.freq[p] == 0 {
		s.distinct = append(s.distinct, p)
	}
	s.freq[p]++
}

func (s *FullScanSquares) Count(q pt, steps *int64) int {
	total := 0
	for _, p := range s.distinct {
		if steps != nil {
			*steps++
		}
		if p.x != q.x || p.y == q.y {
			continue // phải lọc từng điểm, không có cột để tra sẵn
		}
		d := p.y - q.y
		c2 := s.freq[pt{q.x, p.y}]
		for _, cx := range [2]int{q.x + d, q.x - d} {
			total += c2 * s.freq[pt{cx, q.y}] * s.freq[pt{cx, p.y}]
		}
	}
	return total
}

type squares interface {
	Add(pt)
	Count(pt, *int64) int
}

// Một lệnh: "add" + điểm | "count" + điểm + kỳ vọng
type op struct {
	kind     string
	p        pt
	expected int
}

var cases = []struct {
	label string
	ops   []op
}{
	{"ví dụ của đề", []op{
		{"add", pt{3, 10}, 0}, {"add", pt{11, 2}, 0}, {"add", pt{3, 2}, 0},
		{"count", pt{11, 10}, 1}, {"count", pt{14, 8}, 0},
		{"add", pt{11, 2}, 0}, {"count", pt{11, 10}, 2},
	}},
	{"chưa thêm điểm nào", []op{{"count", pt{5, 5}, 0}}},
	{"mới có hai điểm, chưa đủ ba góc", []op{{"add", pt{0, 0}, 0}, {"add", pt{0, 5}, 0}, {"count", pt{0, 2}, 0}}},
	{"điểm trùng tọa độ nhân tần suất", []op{
		{"add", pt{0, 0}, 0}, {"add", pt{0, 0}, 0},
		{"add", pt{0, 4}, 0}, {"add", pt{0, 4}, 0}, {"add", pt{0, 4}, 0},
		{"add", pt{4, 0}, 0}, {"add", pt{4, 0}, 0}, {"add", pt{4, 0}, 0}, {"add", pt{4, 0}, 0}, {"add", pt{4, 0}, 0},
		{"add", pt{4, 4}, 0},
		{"count", pt{0, 0}, 15},
	}},
	{"hình chữ nhật không phải hình vuông", []op{
		{"add", pt{0, 0}, 0}, {"add", pt{0, 5}, 0}, {"add", pt{3, 0}, 0}, {"add", pt{3, 5}, 0}, {"count", pt{0, 0}, 0},
	}},
	{"hai hình vuông khác cỡ chung một góc", []op{
		{"add", pt{5, 7}, 0}, {"add", pt{7, 5}, 0}, {"add", pt{7, 7}, 0},
		{"add", pt{5, 9}, 0}, {"add", pt{9, 5}, 0}, {"add", pt{9, 9}, 0},
		{"count", pt{5, 5}, 2},
	}},
	{"góc tại biên 0 và 1000", []op{
		{"add", pt{0, 1000}, 0}, {"add", pt{1000, 0}, 0}, {"add", pt{1000, 1000}, 0}, {"count", pt{0, 0}, 1},
	}},
	{"thiếu một góc thì không tính", []op{
		{"add", pt{2, 2}, 0}, {"add", pt{2, 6}, 0}, {"add", pt{6, 2}, 0}, {"count", pt{2, 2}, 0},
	}},
	{"điểm truy vấn cũng được thêm trùng, không tự nhân với chính nó", []op{
		{"add", pt{1, 1}, 0}, {"add", pt{1, 1}, 0}, {"add", pt{1, 4}, 0}, {"add", pt{4, 1}, 0}, {"add", pt{4, 4}, 0},
		{"count", pt{1, 1}, 1},
	}},
}

func check(name string, make func() squares) {
	bad := []string{}
	for _, c := range cases {
		sq := make()
		got := []int{}
		ok := true
		for _, o := range c.ops {
			if o.kind == "add" {
				sq.Add(o.p)
			} else {
				r := sq.Count(o.p, nil)
				got = append(got, r)
				if r != o.expected {
					ok = false
				}
			}
		}
		if !ok {
			bad = append(bad, fmt.Sprintf("%s → %v", c.label, got))
		}
	}
	msg := ""
	if len(bad) > 0 {
		msg = "; sai ở: " + fmt.Sprint(bad)
	}
	fmt.Printf("%-16s %d/%d ca đúng%s\n", name, len(cases)-len(bad), len(cases), msg)
}

func main() {
	check("DetectSquares", func() squares { return NewDetectSquares() })
	check("FullScanSquares", func() squares { return NewFullScanSquares() })

	// Đo: 3 000 điểm theo công thức cố định, rồi 3 000 lần count. So bản chính (chỉ mục theo
	// cột) với quét toàn bộ. x chỉ nhận 50 giá trị, y chỉ nhận 60 giá trị: các cột dùng lại đúng
	// những y giống nhau nên nhiều hình vuông thật sự khớp nhau (một công thức rải đều cả x, y
	// làm mỗi cột chỉ có một điểm và không hình vuông nào khớp).
	const n = 3000
	pts := make([]pt, n)
	for i := 0; i < n; i++ {
		pts[i] = pt{i % 50, i % 60}
	}
	m := NewDetectSquares()
	s := NewFullScanSquares()
	for _, p := range pts {
		m.Add(p)
		s.Add(p)
	}

	var mainSteps, scanSteps int64
	mainTotal := 0
	t0 := time.Now()
	for _, p := range pts {
		mainTotal += m.Count(p, &mainSteps)
	}
	tMain := time.Since(t0)

	scanTotal := 0
	t0 = time.Now()
	for _, p := range pts {
		scanTotal += s.Count(p, &scanSteps)
	}
	tScan := time.Since(t0)

	match := " (khớp)"
	if mainTotal != scanTotal {
		match = " (LỆCH!)"
	}
	fmt.Printf("\nn = %d điểm, %d lần count: chỉ mục theo cột %d bước (%.2f ms), quét toàn bộ %d bước (%.2f ms), cùng ra %d hình vuông%s\n",
		n, n, mainSteps, float64(tMain.Microseconds())/1000, scanSteps, float64(tScan.Microseconds())/1000, mainTotal, match)
}
