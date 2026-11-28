// Meeting Rooms (LeetCode 252): vét cạn so mọi cặp, và cách chính sắp theo điểm đầu rồi so mỗi khoảng với khoảng liền trước
// Cuộc họp là khoảng nửa mở [start, end): chạm nhau ở một điểm không tính là chồng
// Chạy: go run rooms.go
package main

import (
	"fmt"
	"slices"
)

// Vét cạn: so mọi cặp khoảng, chồng khi a.start < b.end và b.start < a.end (nửa mở)
func canAttendBrute(meetings [][]int) bool {
	for i := 0; i < len(meetings); i++ {
		for j := i + 1; j < len(meetings); j++ {
			aS, aE := meetings[i][0], meetings[i][1]
			bS, bE := meetings[j][0], meetings[j][1]
			if aS < bE && bS < aE {
				return false // hai cuộc chồng nhau: một người không dự hết được
			}
		}
	}
	return true
}

// Cách chính: sắp theo điểm đầu, mỗi cuộc chỉ cần so với cuộc liền trước trong thứ tự đã sắp
func canAttendMeetings(meetings [][]int) bool {
	sorted := slices.Clone(meetings)
	slices.SortFunc(sorted, func(a, b []int) int { return a[0] - b[0] })
	for i := 1; i < len(sorted); i++ {
		if sorted[i][0] < sorted[i-1][1] {
			return false // bắt đầu trước khi cuộc liền trước kết thúc: chồng
		}
	}
	return true
}

// Bản sai: dùng <= thay vì < nên chạm nhau cũng bị tính là chồng
func canAttendTouchIsOverlap(meetings [][]int) bool {
	sorted := slices.Clone(meetings)
	slices.SortFunc(sorted, func(a, b []int) int { return a[0] - b[0] })
	for i := 1; i < len(sorted); i++ {
		if sorted[i][0] <= sorted[i-1][1] {
			return false // sai: chạm đúng lúc cuộc trước kết thúc vẫn coi là chồng
		}
	}
	return true
}

func main() {
	type tc struct {
		ms   [][]int
		want bool
	}
	cases := []tc{
		{[][]int{{3, 8}}, true},
		{[][]int{{1, 4}, {4, 6}}, true},
		{[][]int{{1, 5}, {2, 6}, {3, 7}}, false},
		{[][]int{{1, 3}, {5, 8}, {10, 12}}, true},
		{[][]int{{9, 12}, {1, 4}, {2, 10}, {5, 7}}, false},
		{[][]int{{0, 10}, {1, 2}, {3, 4}}, false},
		{[][]int{{2, 5}, {2, 5}, {2, 5}}, false},
		{[][]int{{1, 2}, {2, 3}, {3, 4}, {4, 5}}, true},
	}
	ok := 0
	for _, c := range cases {
		got := []bool{canAttendBrute(c.ms), canAttendMeetings(c.ms)}
		match := true
		for _, g := range got {
			if g != c.want {
				match = false
			}
		}
		if match {
			ok++
		} else {
			fmt.Println("sai ở", c.ms, got)
		}
	}
	fmt.Printf("%d/%d ca đúng\n", ok, len(cases))

	// Đối chiếu: mọi danh sách 1–4 cuộc họp lấy từ 10 khoảng [s, e) với 0 ≤ s < e ≤ 4
	var spans [][]int
	for s := 0; s <= 4; s++ {
		for e := s + 1; e <= 4; e++ {
			spans = append(spans, []int{s, e})
		}
	}
	total, good, wrong := 0, 0, 0
	var walk func(ms [][]int)
	walk = func(ms [][]int) {
		if len(ms) > 0 {
			total++
			b := canAttendBrute(ms)
			if b == canAttendMeetings(ms) {
				good++
			}
			if b != canAttendTouchIsOverlap(ms) {
				wrong++
			}
		}
		if len(ms) == 4 {
			return
		}
		for _, sp := range spans {
			walk(append(append([][]int{}, ms...), sp))
		}
	}
	walk(nil)
	fmt.Printf("%d/%d ca đúng (đối chiếu vét cạn)\n", good, total)
	fmt.Printf("Chạm nhau mà tính là chồng (dùng <= thay vì <): sai %d/%d ca\n", wrong, total)
}
