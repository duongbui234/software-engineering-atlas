// Khoảng (NeetCode MISC-05): chọn khóa sắp, rồi quét một lượt và chỉ so với một giá trị đang nhớ.
package main

import (
	"cmp"
	"fmt"
	"math"
	"slices"
)

// Merge Intervals: sắp theo điểm đầu, giữ khoảng đang gộp, kéo điểm cuối bằng max khi giao.
func merge(intervals [][]int) [][]int {
	sorted := slices.Clone(intervals)
	slices.SortFunc(sorted, func(a, b []int) int { return cmp.Compare(a[0], b[0]) })
	out := [][]int{}
	for _, iv := range sorted {
		if n := len(out); n > 0 && iv[0] <= out[n-1][1] {
			out[n-1][1] = max(out[n-1][1], iv[1]) // giao (chạm cũng tính): kéo dài, max vì có thể nằm gọn bên trong
		} else {
			out = append(out, []int{iv[0], iv[1]}) // chỗ hở: khoảng mới, chép ra để không sửa input
		}
	}
	return out
}

// Insert Interval: danh sách đã sắp và rời nhau, nên đi ba đoạn: trước, giao, sau.
func insert(intervals [][]int, newInterval []int) [][]int {
	out := [][]int{}
	s, e := newInterval[0], newInterval[1]
	i, n := 0, len(intervals)
	for ; i < n && intervals[i][1] < s; i++ { // kết thúc trước khi khoảng mới bắt đầu
		out = append(out, []int{intervals[i][0], intervals[i][1]})
	}
	for ; i < n && intervals[i][0] <= e; i++ { // giao với khoảng mới: nuốt vào
		s = min(s, intervals[i][0])
		e = max(e, intervals[i][1])
	}
	out = append(out, []int{s, e})
	for ; i < n; i++ { // phần còn lại nằm hẳn bên phải
		out = append(out, []int{intervals[i][0], intervals[i][1]})
	}
	return out
}

// Non-overlapping Intervals: sắp theo điểm cuối, giữ khoảng nào bắt đầu từ điểm cuối vừa giữ trở đi.
func eraseOverlapIntervals(intervals [][]int) int {
	sorted := slices.Clone(intervals)
	slices.SortFunc(sorted, func(a, b []int) int { return cmp.Compare(a[1], b[1]) })
	kept := 0
	lastEnd := math.MinInt // điểm cuối của khoảng vừa giữ
	for _, iv := range sorted {
		if iv[0] >= lastEnd { // chỉ chạm nhau thì không tính là chồng
			kept++
			lastEnd = iv[1]
		}
	}
	return len(intervals) - kept
}

// Meeting Rooms II: sự kiện +1 lúc bắt đầu, −1 lúc kết thúc; ở cùng giờ thì trừ trước cộng sau.
func minMeetingRooms(intervals [][]int) int {
	events := make([][2]int, 0, 2*len(intervals))
	for _, iv := range intervals {
		events = append(events, [2]int{iv[0], 1}, [2]int{iv[1], -1})
	}
	slices.SortFunc(events, func(a, b [2]int) int {
		return cmp.Or(cmp.Compare(a[0], b[0]), cmp.Compare(a[1], b[1])) // cùng giờ: −1 đứng trước +1 (họp nửa mở)
	})
	open, best := 0, 0
	for _, ev := range events {
		open += ev[1]
		best = max(best, open)
	}
	return best
}

type tc struct {
	name string
	run  func() any
	want any
}

func main() {
	show := func(x [][]int) any { return fmt.Sprint(x) }
	// Đáp án mong đợi tính trước bằng vét cạn độc lập (tô lưới điểm, thử mọi tập con, tô màu đồ thị xung đột).
	cases := []tc{
		{"merge lồng và chạm", func() any { return show(merge([][]int{{8, 10}, {1, 3}, {15, 18}, {4, 5}, {10, 12}, {2, 6}})) }, "[[1 6] [8 12] [15 18]]"},
		{"merge một khoảng", func() any { return show(merge([][]int{{5, 7}})) }, "[[5 7]]"},
		{"merge nằm gọn", func() any { return show(merge([][]int{{1, 10}, {2, 3}, {4, 5}})) }, "[[1 10]]"},
		{"merge rời nhau", func() any { return show(merge([][]int{{5, 6}, {1, 2}, {3, 4}})) }, "[[1 2] [3 4] [5 6]]"},
		{"merge khoảng một điểm", func() any { return show(merge([][]int{{2, 2}, {2, 2}, {0, 0}})) }, "[[0 0] [2 2]]"},
		{"merge chạm nối tiếp", func() any { return show(merge([][]int{{1, 4}, {4, 5}, {5, 5}})) }, "[[1 5]]"},
		{"insert nuốt hai", func() any { return show(insert([][]int{{1, 2}, {5, 7}, {9, 12}}, []int{6, 10})) }, "[[1 2] [5 12]]"},
		{"insert vào rỗng", func() any { return show(insert([][]int{}, []int{4, 6})) }, "[[4 6]]"},
		{"insert đứng đầu", func() any { return show(insert([][]int{{3, 4}, {6, 8}}, []int{0, 1})) }, "[[0 1] [3 4] [6 8]]"},
		{"insert đứng cuối", func() any { return show(insert([][]int{{1, 2}}, []int{5, 6})) }, "[[1 2] [5 6]]"},
		{"insert chạm hai bên", func() any { return show(insert([][]int{{1, 3}, {6, 8}}, []int{3, 6})) }, "[[1 8]]"},
		{"insert bao hết", func() any { return show(insert([][]int{{2, 3}, {4, 5}, {6, 7}}, []int{1, 10})) }, "[[1 10]]"},
		{"insert vào khe", func() any { return show(insert([][]int{{1, 2}, {8, 9}}, []int{4, 5})) }, "[[1 2] [4 5] [8 9]]"},
		{"erase khoảng dài chặn", func() any { return eraseOverlapIntervals([][]int{{1, 10}, {2, 3}, {4, 5}}) }, 1},
		{"erase chỉ chạm", func() any { return eraseOverlapIntervals([][]int{{1, 2}, {2, 3}, {3, 4}}) }, 0},
		{"erase trùng hết", func() any { return eraseOverlapIntervals([][]int{{3, 5}, {3, 5}, {3, 5}, {3, 5}}) }, 3},
		{"erase năm khoảng", func() any { return eraseOverlapIntervals([][]int{{1, 4}, {2, 3}, {3, 6}, {5, 7}, {6, 8}}) }, 2},
		{"erase số âm", func() any { return eraseOverlapIntervals([][]int{{-5, -1}, {-3, 2}, {0, 4}}) }, 1},
		{"erase một khoảng", func() any { return eraseOverlapIntervals([][]int{{0, 1}}) }, 0},
		{"rooms nối đuôi", func() any { return minMeetingRooms([][]int{{9, 12}, {10, 11}, {11, 13}, {12, 14}}) }, 2},
		{"rooms 5 trả phòng cho 5", func() any { return minMeetingRooms([][]int{{1, 5}, {5, 10}}) }, 1},
		{"rooms trùng giờ", func() any { return minMeetingRooms([][]int{{2, 4}, {2, 4}, {2, 4}}) }, 3},
		{"rooms lồng nhau", func() any { return minMeetingRooms([][]int{{1, 10}, {2, 9}, {3, 8}, {11, 12}}) }, 3},
		{"rooms không họp", func() any { return minMeetingRooms([][]int{}) }, 0},
		{"rooms một cuộc", func() any { return minMeetingRooms([][]int{{7, 8}}) }, 1},
	}
	ok := 0
	for _, c := range cases {
		got := c.run()
		if got == c.want {
			ok++
		} else {
			fmt.Printf("SAI %s: được %v, cần %v\n", c.name, got, c.want)
		}
	}
	fmt.Printf("%d/%d ca đúng\n", ok, len(cases))
}
