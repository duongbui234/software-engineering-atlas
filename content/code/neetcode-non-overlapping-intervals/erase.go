// Non-overlapping Intervals (LeetCode 435): vét cạn mọi tập con, DP chuỗi dài nhất, tham lam theo đầu phải
// Quy ước: khoảng đóng [đầu, cuối], hai khoảng chỉ chạm nhau ([1,2] và [2,3]) KHÔNG tính là chồng
// Chạy: go run erase.go
package main

import (
	"fmt"
	"math"
	"slices"
	"time"
)

// Chồng nhau khi mỗi khoảng bắt đầu trước khi khoảng kia kết thúc (dấu <, nên chạm nhau không tính)
func overlap(a, b []int) bool { return a[0] < b[1] && b[0] < a[1] }

// Sao chép rồi sắp, để không làm xáo dãy của người gọi
func sortedBy(iv [][]int, cmp func(x, y []int) int) [][]int {
	a := slices.Clone(iv)
	slices.SortFunc(a, cmp)
	return a
}

func byStart(x, y []int) int {
	if x[0] != y[0] {
		return x[0] - y[0]
	}
	return x[1] - y[1]
}

// Vét cạn: thử mọi tập con, giữ tập lớn nhất không có cặp nào chồng nhau
func eraseBrute(iv [][]int) int {
	n := len(iv)
	best := 0
	for mask := 0; mask < 1<<n; mask++ {
		var pick [][]int
		for i := 0; i < n; i++ {
			if mask>>i&1 == 1 {
				pick = append(pick, iv[i])
			}
		}
		fine := true
		for i := 0; i < len(pick) && fine; i++ {
			for j := i + 1; j < len(pick); j++ {
				if overlap(pick[i], pick[j]) {
					fine = false
				}
			}
		}
		if fine {
			best = max(best, len(pick))
		}
	}
	return n - best
}

// DP: sắp theo đầu trái, keep[i] = chuỗi dài nhất kết thúc ở khoảng i (giống LIS), O(n²)
func eraseDP(iv [][]int, steps *int64) int {
	a := sortedBy(iv, byStart)
	n := len(a)
	keep := make([]int, n)
	best := 0
	for i := 0; i < n; i++ {
		keep[i] = 1
		for j := 0; j < i; j++ {
			*steps++
			if a[j][1] <= a[i][0] { // j xong trước khi i bắt đầu
				keep[i] = max(keep[i], keep[j]+1)
			}
		}
		best = max(best, keep[i])
	}
	return n - best
}

// Cách chính: sắp theo đầu phải, giữ khoảng nào bắt đầu không sớm hơn đầu phải của khoảng vừa giữ
func eraseOverlapIntervals(iv [][]int, steps *int64) int {
	a := slices.Clone(iv) // SortFunc sắp tại chỗ: chép trước
	slices.SortFunc(a, func(x, y []int) int {
		if x[1] != y[1] {
			return x[1] - y[1]
		}
		return x[0] - y[0]
	})
	kept := 0
	lastEnd := math.MinInt // đầu phải của khoảng giữ gần nhất
	for _, x := range a {
		*steps++
		if x[0] >= lastEnd {
			kept++ // kết thúc sớm nhất trong số còn chọn được: giữ
			lastEnd = x[1]
		}
	}
	return len(a) - kept
}

// Biến thể tương đương: sắp theo đầu trái, gặp chồng thì bỏ khoảng có đầu phải lớn hơn
func eraseByStart(iv [][]int) int {
	a := sortedBy(iv, byStart)
	removed := 0
	prevEnd := a[0][1]
	for _, x := range a[1:] {
		if x[0] < prevEnd {
			removed++
			prevEnd = min(prevEnd, x[1]) // giữ khoảng kết thúc sớm hơn
		} else {
			prevEnd = x[1]
		}
	}
	return removed
}

// Bản sai 1: sắp theo đầu trái, gặp chồng thì luôn giữ khoảng đến trước
func eraseKeepFirst(iv [][]int) int {
	a := sortedBy(iv, byStart)
	removed := 0
	prevEnd := a[0][1]
	for _, x := range a[1:] {
		if x[0] < prevEnd {
			removed++
		} else {
			prevEnd = x[1]
		}
	}
	return removed
}

// Bản sai 2: giữ khoảng ngắn nhất trước, miễn không chồng khoảng nào đã giữ
func eraseShortest(iv [][]int) int {
	a := sortedBy(iv, func(x, y []int) int {
		if lx, ly := x[1]-x[0], y[1]-y[0]; lx != ly {
			return lx - ly
		}
		return x[0] - y[0]
	})
	var kept [][]int
	for _, x := range a {
		fine := true
		for _, k := range kept {
			if overlap(k, x) {
				fine = false
			}
		}
		if fine {
			kept = append(kept, x)
		}
	}
	return len(a) - len(kept)
}

var pool [][]int
var total, good, wrongFirst, wrongShort int

func walk(cur [][]int) {
	if len(cur) > 0 {
		total++
		var d int64
		b := eraseBrute(cur)
		if b == eraseDP(cur, &d) && b == eraseOverlapIntervals(cur, &d) && b == eraseByStart(cur) {
			good++
		}
		if b != eraseKeepFirst(cur) {
			wrongFirst++
		}
		if b != eraseShortest(cur) {
			wrongShort++
		}
	}
	if len(cur) == 4 {
		return
	}
	for _, p := range pool {
		walk(append(slices.Clone(cur), p))
	}
}

func main() {
	type tc struct {
		iv   [][]int
		want int
	}
	cases := []tc{
		{[][]int{{1, 2}}, 0},
		{[][]int{{1, 3}, {3, 5}}, 0},
		{[][]int{{5, 8}, {5, 8}, {5, 8}, {5, 8}}, 3},
		{[][]int{{1, 10}, {2, 3}, {4, 5}}, 1},
		{[][]int{{1, 5}, {4, 7}, {6, 10}}, 1},
		{[][]int{{0, 2}, {1, 3}, {2, 4}, {3, 5}}, 2},
		{[][]int{{-5, -1}, {-3, 2}, {0, 4}}, 1},
		{[][]int{{1, 100}, {10, 20}, {30, 40}, {50, 60}}, 1},
		{[][]int{{7, 9}, {1, 3}, {2, 8}, {3, 6}}, 1},
	}
	ok := 0
	for _, c := range cases {
		var d int64
		got := []int{eraseBrute(c.iv), eraseDP(c.iv, &d), eraseOverlapIntervals(c.iv, &d), eraseByStart(c.iv)}
		if got[0] == c.want && got[1] == c.want && got[2] == c.want && got[3] == c.want {
			ok++
		} else {
			fmt.Println("sai ở", c.iv, got)
		}
	}
	fmt.Printf("%d/%d ca đúng\n", ok, len(cases))

	// Đối chiếu: mọi dãy 1–4 khoảng có hai đầu trong 0..5 (15 khoảng khác nhau)
	for s := 0; s <= 5; s++ {
		for e := s + 1; e <= 5; e++ {
			pool = append(pool, []int{s, e})
		}
	}
	walk(nil)
	fmt.Printf("%d/%d ca đúng (đối chiếu vét cạn)\n", good, total)
	fmt.Printf("Sắp theo đầu trái, giữ khoảng đến trước: sai %d/%d ca\n", wrongFirst, total)
	fmt.Printf("Giữ khoảng ngắn nhất trước: sai %d/%d ca\n", wrongShort, total)

	// Đo: n = 10000 khoảng dựng theo công thức cố định
	n := 10000
	big := make([][]int, n)
	for i := 0; i < n; i++ {
		s := (i * 37) % 10007
		big[i] = []int{s, s + 1 + (i*13)%50}
	}
	var ds, gs int64
	t0 := time.Now()
	d := eraseDP(big, &ds)
	dpMs := float64(time.Since(t0).Microseconds()) / 1000
	t0 = time.Now()
	g := eraseOverlapIntervals(big, &gs)
	greedyMs := float64(time.Since(t0).Microseconds()) / 1000
	match := "lệch"
	if d == g {
		match = "khớp"
	}
	fmt.Printf("n = %d, bỏ %d khoảng (%s): DP %d bước (%.1f ms), tham lam %d bước (%.2f ms)\n", n, g, match, ds, dpMs, gs, greedyMs)
}
