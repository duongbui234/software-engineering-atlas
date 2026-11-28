// Insert Interval (LeetCode 57): thêm rồi sắp lại, quét một lượt ba pha, tìm nhị phân cửa sổ chồng
// Chạy: go run insert.go
// Quy ước: khoảng đóng [start, end]; hai khoảng chồng nhau khi có chung ít nhất một điểm
package main

import (
	"fmt"
	"slices"
	"time"
)

type counter struct{ cmp, copy int }

// Cách 1: thêm khoảng mới vào cuối, sắp lại theo đầu trái, rồi gộp như Merge Intervals
func insertResort(intervals [][]int, nw []int, c *counter) [][]int {
	all := make([][]int, 0, len(intervals)+1)
	all = append(all, intervals...)
	all = append(all, nw)
	slices.SortFunc(all, func(a, b []int) int {
		c.cmp++
		return a[0] - b[0]
	})
	out := [][]int{}
	for _, iv := range all {
		if len(out) > 0 && iv[0] <= out[len(out)-1][1] {
			out[len(out)-1][1] = max(out[len(out)-1][1], iv[1]) // chạm một điểm cũng là chồng
		} else {
			out = append(out, []int{iv[0], iv[1]}) // chép: không sửa slice của người gọi
		}
	}
	return out
}

// Cách chính: một lượt, ba pha (trước, chồng, sau)
func insert(intervals [][]int, nw []int, c *counter) [][]int {
	out := [][]int{}
	n := len(intervals)
	i := 0
	s, e := nw[0], nw[1]
	// Pha 1: kết thúc trước khi khoảng mới bắt đầu, không chạm: chép nguyên
	for i < n && intervals[i][1] < s {
		out = append(out, intervals[i])
		i++
		c.cmp++
	}
	// Pha 2: bắt đầu không muộn hơn e, tức có chung điểm: nuốt vào bằng min/max
	for i < n && intervals[i][0] <= e {
		s = min(s, intervals[i][0])
		e = max(e, intervals[i][1])
		i++
		c.cmp++
	}
	out = append(out, []int{s, e})
	// Pha 3: bắt đầu sau e, nằm hẳn bên phải: chép nguyên
	for i < n {
		out = append(out, intervals[i])
		i++
		c.cmp++
	}
	return out
}

// Cách 3: tìm nhị phân hai mép cửa sổ chồng; vẫn O(n) vì phải chép phần còn lại ra mảng mới
func insertBinary(intervals [][]int, nw []int, c *counter) [][]int {
	n := len(intervals)
	// left: khoảng đầu tiên có end >= start mới (end tăng dần vì các khoảng rời nhau và đã sắp)
	lo, hi := 0, n
	for lo < hi {
		mid := (lo + hi) / 2
		c.cmp++
		if intervals[mid][1] < nw[0] {
			lo = mid + 1
		} else {
			hi = mid
		}
	}
	left := lo
	// right: khoảng đầu tiên có start > end mới
	hi = n
	for lo < hi {
		mid := (lo + hi) / 2
		c.cmp++
		if intervals[mid][0] <= nw[1] {
			lo = mid + 1
		} else {
			hi = mid
		}
	}
	right := lo
	s, e := nw[0], nw[1]
	if left < right {
		s = min(s, intervals[left][0])
		e = max(e, intervals[right-1][1])
	}
	out := make([][]int, 0, n-(right-left)+1)
	out = append(out, intervals[:left]...)
	out = append(out, []int{s, e})
	out = append(out, intervals[right:]...)
	c.copy += n - (right - left)
	return out
}

// Bản sai: so sánh chặt ở cả hai pha, nên hai khoảng chỉ chạm nhau một điểm không được gộp
func insertStrict(intervals [][]int, nw []int) [][]int {
	out := [][]int{}
	n := len(intervals)
	i := 0
	s, e := nw[0], nw[1]
	for i < n && intervals[i][1] <= s {
		out = append(out, intervals[i])
		i++
	}
	for i < n && intervals[i][0] < e {
		s = min(s, intervals[i][0])
		e = max(e, intervals[i][1])
		i++
	}
	out = append(out, []int{s, e})
	out = append(out, intervals[i:]...)
	return out
}

// Trọng tài: tô từng điểm trên trục số nhân đôi (ô 2x là điểm x, ô 2x+1 là đoạn giữa x và x+1)
func referee(intervals [][]int, nw []int) [][]int {
	all := append(append([][]int{}, intervals...), nw)
	mx := 0
	for _, iv := range all {
		mx = max(mx, iv[1])
	}
	cov := make([]bool, 2*mx+2)
	for _, iv := range all {
		for x := 2 * iv[0]; x <= 2*iv[1]; x++ {
			cov[x] = true
		}
	}
	out := [][]int{}
	for x := 0; x < len(cov); x++ {
		if cov[x] && (x == 0 || !cov[x-1]) {
			y := x
			for cov[y+1] {
				y++
			}
			out = append(out, []int{x / 2, y / 2})
		}
	}
	return out
}

func same(a, b [][]int) bool {
	return slices.EqualFunc(a, b, func(x, y []int) bool { return slices.Equal(x, y) })
}

var seed int64 = 1

func rnd(m int64) int {
	seed = seed * 48271 % 2147483647
	return int(seed % m)
}

func gen() ([][]int, []int) {
	k := rnd(6)
	ivs := [][]int{}
	pos := rnd(3)
	for j := 0; j < k; j++ {
		s := pos
		e := s + rnd(3)
		ivs = append(ivs, []int{s, e})
		pos = e + 1 + rnd(3)
	}
	s := rnd(18)
	return ivs, []int{s, s + rnd(6)}
}

func main() {
	type tc struct {
		ivs  [][]int
		nw   []int
		want [][]int
	}
	cases := []tc{
		{[][]int{}, []int{4, 7}, [][]int{{4, 7}}},                                  // danh sách rỗng
		{[][]int{{5, 6}}, []int{1, 2}, [][]int{{1, 2}, {5, 6}}},                    // trước tất cả
		{[][]int{{1, 2}}, []int{5, 6}, [][]int{{1, 2}, {5, 6}}},                    // sau tất cả
		{[][]int{{2, 3}, {5, 6}, {8, 9}}, []int{1, 10}, [][]int{{1, 10}}},          // phủ tất cả
		{[][]int{{1, 3}, {6, 8}}, []int{3, 6}, [][]int{{1, 8}}},                    // chạm đầu mút ở cả hai bên
		{[][]int{{1, 2}, {7, 9}}, []int{4, 5}, [][]int{{1, 2}, {4, 5}, {7, 9}}},    // lọt vào khe
		{[][]int{{1, 4}, {6, 7}, {9, 12}}, []int{5, 10}, [][]int{{1, 4}, {5, 12}}}, // nuốt hai khoảng
		{[][]int{{2, 5}}, []int{3, 4}, [][]int{{2, 5}}},                            // nằm gọn bên trong
		{[][]int{{1, 1}, {3, 3}}, []int{2, 2}, [][]int{{1, 1}, {2, 2}, {3, 3}}},    // số nguyên kề nhau vẫn không chồng
	}
	ok := 0
	for _, t := range cases {
		c := &counter{}
		got := [][][]int{insertResort(t.ivs, t.nw, c), insert(t.ivs, t.nw, c), insertBinary(t.ivs, t.nw, c), referee(t.ivs, t.nw)}
		all := true
		for _, g := range got {
			all = all && same(g, t.want)
		}
		if all {
			ok++
		} else {
			fmt.Println("sai ở", t.ivs, t.nw, got)
		}
	}
	fmt.Printf("%d/%d ca đúng\n", ok, len(cases))

	// Đối chiếu: 20000 bộ ngẫu nhiên (MINSTD, hạt giống 1, giống hệt ở cả bảy ngôn ngữ)
	trials, good, wrong := 20000, 0, 0
	for t := 0; t < trials; t++ {
		ivs, nw := gen()
		want := referee(ivs, nw)
		c := &counter{}
		if same(insertResort(ivs, nw, c), want) && same(insert(ivs, nw, c), want) && same(insertBinary(ivs, nw, c), want) {
			good++
		}
		if !same(insertStrict(ivs, nw), want) {
			wrong++
		}
	}
	fmt.Printf("%d/%d ca đúng (đối chiếu trọng tài)\n", good, trials)
	fmt.Printf("So sánh chặt (chạm một điểm không gộp): sai %d/%d ca\n", wrong, trials)

	// Đo: n = 200000 khoảng [3i, 3i+1], khoảng mới phủ 40000 khoảng ở giữa
	n := 200000
	big := make([][]int, n)
	for i := range big {
		big[i] = []int{3 * i, 3*i + 1}
	}
	nw := []int{3*80000 + 2, 3 * 120000}
	ms := func(d time.Duration) float64 { return float64(d.Nanoseconds()) / 1e6 }
	c1 := &counter{}
	t0 := time.Now()
	r1 := insertResort(big, nw, c1)
	ms1 := ms(time.Since(t0))
	c2 := &counter{}
	t0 = time.Now()
	r2 := insert(big, nw, c2)
	ms2 := ms(time.Since(t0))
	c3 := &counter{}
	t0 = time.Now()
	r3 := insertBinary(big, nw, c3)
	ms3 := ms(time.Since(t0))
	match := "lệch"
	if same(r1, r2) && same(r2, r3) {
		match = "khớp"
	}
	fmt.Printf("n = %d, %d khoảng (%s): sắp lại %d lần so sánh (%.1f ms), một lượt %d bước (%.1f ms), nhị phân %d lần dò + %d lần chép (%.1f ms)\n",
		n, len(r2), match, c1.cmp, ms1, c2.cmp, ms2, c3.cmp, c3.copy, ms3)
}
