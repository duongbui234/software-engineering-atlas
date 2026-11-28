// Merge Intervals (LeetCode 56): vét cạn gộp từng cặp, sắp theo đầu trái rồi quét, đếm theo đầu trái
// Chạy: go run merge.go
package main

import (
	"fmt"
	"slices"
	"sort"
	"time"
)

// Khoảng đóng [a, b] và [c, d] chồng nhau khi a <= d và c <= b (chạm nhau ở một đầu cũng tính)
func overlap(x, y []int) bool { return x[0] <= y[1] && y[0] <= x[1] }

func byStart(list [][]int) {
	sort.Slice(list, func(i, j int) bool {
		if list[i][0] != list[j][0] {
			return list[i][0] < list[j][0]
		}
		return list[i][1] < list[j][1]
	})
}

func copyAll(intervals [][]int) [][]int {
	out := make([][]int, len(intervals))
	for i, iv := range intervals {
		out[i] = []int{iv[0], iv[1]}
	}
	return out
}

// Vét cạn: còn cặp nào chồng nhau thì gộp cặp đó rồi quét lại từ đầu, O(n³) trường hợp xấu
func mergeBrute(intervals [][]int, steps *int64) [][]int {
	list := copyAll(intervals)
	changed := true
	for changed {
		changed = false
	outer:
		for i := 0; i < len(list); i++ {
			for j := i + 1; j < len(list); j++ {
				*steps++
				if overlap(list[i], list[j]) {
					list[i] = []int{min(list[i][0], list[j][0]), max(list[i][1], list[j][1])}
					list = append(list[:j], list[j+1:]...)
					changed = true
					break outer
				}
			}
		}
	}
	byStart(list)
	return list
}

// Cách chính: sắp theo đầu trái, mỗi khoảng chỉ cần so với khoảng vừa gộp cuối cùng
func merge(intervals [][]int) [][]int {
	sorted := copyAll(intervals) // sort.Slice sắp tại chỗ: chép ra để không đảo đầu vào
	sort.Slice(sorted, func(i, j int) bool { return sorted[i][0] < sorted[j][0] })
	out := [][]int{sorted[0]}
	for _, iv := range sorted[1:] {
		last := out[len(out)-1]
		if iv[0] <= last[1] {
			last[1] = max(last[1], iv[1]) // khoảng sau có thể nằm gọn trong khoảng trước
		} else {
			out = append(out, iv) // có khe hở: khoảng đang gộp đã xong
		}
	}
	return out
}

// Đếm theo đầu trái: far[v] = đầu phải xa nhất của các khoảng bắt đầu ở v, O(n + V)
func mergeBucket(intervals [][]int) [][]int {
	maxV := 0
	for _, iv := range intervals {
		maxV = max(maxV, iv[1])
	}
	far := make([]int, maxV+1)
	for i := range far {
		far[i] = -1
	}
	for _, iv := range intervals {
		far[iv[0]] = max(far[iv[0]], iv[1])
	}
	out := [][]int{}
	for v := 0; v <= maxV; v++ {
		if far[v] < 0 {
			continue
		}
		if len(out) > 0 && v <= out[len(out)-1][1] {
			out[len(out)-1][1] = max(out[len(out)-1][1], far[v])
		} else {
			out = append(out, []int{v, far[v]})
		}
	}
	return out
}

// Bản sai 1: không sắp xếp, vẫn chỉ so với khoảng cuối
func mergeNoSort(intervals [][]int) [][]int {
	list := copyAll(intervals)
	out := [][]int{list[0]}
	for _, iv := range list[1:] {
		last := out[len(out)-1]
		if iv[0] <= last[1] && last[0] <= iv[1] {
			last[0] = min(last[0], iv[0])
			last[1] = max(last[1], iv[1])
		} else {
			out = append(out, iv)
		}
	}
	byStart(out)
	return out
}

// Bản sai 2: bỏ max, gán thẳng end của khoảng sau
func mergeNoMax(intervals [][]int) [][]int {
	sorted := copyAll(intervals)
	sort.Slice(sorted, func(i, j int) bool { return sorted[i][0] < sorted[j][0] })
	out := [][]int{sorted[0]}
	for _, iv := range sorted[1:] {
		if iv[0] <= out[len(out)-1][1] {
			out[len(out)-1][1] = iv[1]
		} else {
			out = append(out, iv)
		}
	}
	return out
}

// Bản sai 3: so bằng <, hai khoảng chỉ chạm nhau ở một đầu không được gộp
func mergeStrict(intervals [][]int) [][]int {
	sorted := copyAll(intervals)
	sort.Slice(sorted, func(i, j int) bool { return sorted[i][0] < sorted[j][0] })
	out := [][]int{sorted[0]}
	for _, iv := range sorted[1:] {
		if iv[0] < out[len(out)-1][1] {
			out[len(out)-1][1] = max(out[len(out)-1][1], iv[1])
		} else {
			out = append(out, iv)
		}
	}
	return out
}

func same(a, b [][]int) bool {
	return slices.EqualFunc(a, b, func(x, y []int) bool { return x[0] == y[0] && x[1] == y[1] })
}

func main() {
	cases := []struct{ in, want [][]int }{
		{[][]int{{5, 5}}, [][]int{{5, 5}}},
		{[][]int{{1, 2}, {3, 4}}, [][]int{{1, 2}, {3, 4}}},
		{[][]int{{2, 5}, {5, 9}}, [][]int{{2, 9}}},
		{[][]int{{1, 10}, {2, 3}, {4, 5}}, [][]int{{1, 10}}},
		{[][]int{{6, 8}, {1, 3}, {2, 4}}, [][]int{{1, 4}, {6, 8}}},
		{[][]int{{3, 3}, {3, 3}}, [][]int{{3, 3}}},
		{[][]int{{0, 0}, {1, 1}}, [][]int{{0, 0}, {1, 1}}},
		{[][]int{{1, 3}, {7, 9}, {2, 8}}, [][]int{{1, 9}}},
		{[][]int{{0, 10000}, {5000, 5000}}, [][]int{{0, 10000}}},
		{[][]int{{4, 6}, {1, 2}, {9, 12}, {5, 7}, {11, 11}}, [][]int{{1, 2}, {4, 7}, {9, 12}}},
	}
	ok := 0
	var dummy int64
	for _, c := range cases {
		b, m, k := mergeBrute(c.in, &dummy), merge(c.in), mergeBucket(c.in)
		if same(b, c.want) && same(m, c.want) && same(k, c.want) {
			ok++
		} else {
			fmt.Println("sai ở", c.in, b, m, k)
		}
	}
	fmt.Printf("%d/%d ca đúng\n", ok, len(cases))

	// Đối chiếu: mọi danh sách 1–4 khoảng [s, e] với 0 <= s <= e <= 3
	pool := [][]int{}
	for s := 0; s <= 3; s++ {
		for e := s; e <= 3; e++ {
			pool = append(pool, []int{s, e})
		}
	}
	total, good := 0, 0
	wrong := [3]int{}
	wrongs := []func([][]int) [][]int{mergeNoSort, mergeNoMax, mergeStrict}
	var walk func(list [][]int)
	walk = func(list [][]int) {
		if len(list) > 0 {
			total++
			b := mergeBrute(list, &dummy)
			if same(b, merge(list)) && same(b, mergeBucket(list)) {
				good++
			}
			for k, f := range wrongs {
				if !same(b, f(list)) {
					wrong[k]++
				}
			}
		}
		if len(list) == 4 {
			return
		}
		for _, iv := range pool {
			walk(append(slices.Clone(list), iv))
		}
	}
	walk([][]int{})
	fmt.Printf("%d/%d ca đúng (đối chiếu vét cạn)\n", good, total)
	fmt.Printf("Không sắp xếp: sai %d/%d ca\n", wrong[0], total)
	fmt.Printf("Bỏ max (gán end của khoảng sau): sai %d/%d ca\n", wrong[1], total)
	fmt.Printf("So bằng < (khoảng chạm nhau không gộp): sai %d/%d ca\n", wrong[2], total)

	// Đo: n = 5000 khoảng rời [2k, 2k + 1], xáo theo k = i * 2003 mod 5000
	n := 5000
	big := make([][]int, n)
	for i := 0; i < n; i++ {
		k := (i * 2003) % n
		big[i] = []int{2 * k, 2*k + 1}
	}
	var steps int64
	t0 := time.Now()
	b := mergeBrute(big, &steps)
	bruteMs := float64(time.Since(t0).Nanoseconds()) / 1e6
	t0 = time.Now()
	m := merge(big)
	sortMs := float64(time.Since(t0).Nanoseconds()) / 1e6
	t0 = time.Now()
	k := mergeBucket(big)
	bucketMs := float64(time.Since(t0).Nanoseconds()) / 1e6
	match := "lệch"
	if same(b, m) && same(b, k) {
		match = "khớp"
	}
	fmt.Printf("n = %d, %d khoảng (%s): vét cạn %d lần so cặp (%.1f ms), sắp + quét %.2f ms, đếm theo đầu trái %.2f ms\n",
		n, len(m), match, steps, bruteMs, sortMs, bucketMs)
}
