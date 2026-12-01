package main

// Ma trận (NeetCode MISC-06): dùng chính lưới 2D làm bộ nhớ phụ, thay vì cấp phát mảng/tập thứ hai.

import (
	"encoding/json"
	"fmt"
)

// Rotate Image: transpose (tráo a[i][j] với a[j][i], nửa tam giác trên) rồi đảo từng hàng để xoay 90° theo kim đồng hồ.
func rotate(matrix [][]int) {
	n := len(matrix)
	for i := 0; i < n; i++ {
		for j := i + 1; j < n; j++ {
			matrix[i][j], matrix[j][i] = matrix[j][i], matrix[i][j] // chỉ nửa trên, nửa dưới tự khớp
		}
	}
	for _, row := range matrix { // đảo hàng: xoay thuận; đảo cột (trước transpose) sẽ ra xoay ngược
		for l, r := 0, len(row)-1; l < r; l, r = l+1, r-1 {
			row[l], row[r] = row[r], row[l]
		}
	}
}

// Spiral Matrix: bốn biên top/bottom/left/right thay cho ma trận visited; đi hết một cạnh thì co biên đó vào.
func spiralOrder(matrix [][]int) []int {
	res := []int{}
	top, bottom := 0, len(matrix)-1
	left, right := 0, len(matrix[0])-1
	for top <= bottom && left <= right {
		for j := left; j <= right; j++ {
			res = append(res, matrix[top][j])
		}
		top++
		for i := top; i <= bottom; i++ {
			res = append(res, matrix[i][right])
		}
		right--
		if top <= bottom { // hàng dưới còn chưa đi (ma trận không chỉ còn một hàng)
			for j := right; j >= left; j-- {
				res = append(res, matrix[bottom][j])
			}
			bottom--
		}
		if left <= right { // cột trái còn chưa đi (ma trận không chỉ còn một cột)
			for i := bottom; i >= top; i-- {
				res = append(res, matrix[i][left])
			}
			left++
		}
	}
	return res
}

// Set Matrix Zeroes: dùng hàng 0 và cột 0 của chính ma trận làm "sổ ghi chú" hàng/cột cần hoá 0.
func setZeroes(matrix [][]int) {
	m, n := len(matrix), len(matrix[0])
	firstRowZero := false
	for _, v := range matrix[0] { // lưu trước khi bước đánh dấu ghi đè lên (0, *)
		if v == 0 {
			firstRowZero = true
		}
	}
	firstColZero := false
	for _, row := range matrix { // lưu trước khi bước đánh dấu ghi đè lên (*, 0)
		if row[0] == 0 {
			firstColZero = true
		}
	}
	for i := 0; i < m; i++ {
		for j := 0; j < n; j++ {
			if matrix[i][j] == 0 {
				matrix[i][0] = 0 // đánh dấu hàng i cần hoá 0
				matrix[0][j] = 0 // đánh dấu cột j cần hoá 0
			}
		}
	}
	for i := 1; i < m; i++ { // bỏ qua hàng 0 và cột 0: chúng chính là dấu, xử lý riêng ở dưới
		for j := 1; j < n; j++ {
			if matrix[i][0] == 0 || matrix[0][j] == 0 {
				matrix[i][j] = 0
			}
		}
	}
	if firstColZero { // (0,0) dùng chung nên xử lý cột 0 bằng cờ đã lưu
		for i := 0; i < m; i++ {
			matrix[i][0] = 0
		}
	}
	if firstRowZero { // rồi mới xử lý hàng 0, cũng bằng cờ đã lưu
		for j := 0; j < n; j++ {
			matrix[0][j] = 0
		}
	}
}

// DetectSquares: bài thiết kế (add/count theo luồng điểm), không phải hàm thuần trên một mảng cho sẵn.
type point struct{ x, y int }

type DetectSquares struct {
	countMap map[point]int // số lần điểm đó được add (trùng toạ độ vẫn tính riêng)
}

func NewDetectSquares() *DetectSquares {
	return &DetectSquares{countMap: map[point]int{}}
}

func (ds *DetectSquares) Add(p point) {
	ds.countMap[p]++
}

func (ds *DetectSquares) Count(q point) int {
	total := 0
	for p, c := range ds.countMap {
		if p.x != q.x || p.y == q.y { // cần cùng cột x, khác hàng y (cạnh > 0)
			continue
		}
		d := p.y - q.y // cạnh hình vuông, có dấu
		for _, x2 := range [2]int{q.x + d, q.x - d} { // hình vuông có thể mở sang bên nào cũng được, nên thử cả hai phía
			corner1 := ds.countMap[point{x2, q.y}]
			corner2 := ds.countMap[point{x2, p.y}]
			total += c * corner1 * corner2 // nhân, không cộng: điểm trùng toạ độ là các hình vuông khác nhau
		}
	}
	return total
}

// Đáp án mong đợi tính trước bằng vét cạn độc lập (xoay bằng mảng mới, mô phỏng xoắn ốc, tìm 0 bằng Set, thử mọi bộ ba điểm).
func show(x [][]int) string {
	b, _ := json.Marshal(x)
	return string(b)
}

func showInts(x []int) string {
	b, _ := json.Marshal(x)
	return string(b)
}

func runRotate(m [][]int) string {
	rotate(m)
	return show(m)
}

func runSetZeroes(m [][]int) string {
	setZeroes(m)
	return show(m)
}

type op struct {
	kind string
	pt   point
}

func runDetect(ops []op) int {
	ds := NewDetectSquares()
	last := -1
	for _, o := range ops {
		if o.kind == "add" {
			ds.Add(o.pt)
		} else {
			last = ds.Count(o.pt)
		}
	}
	return last
}

func main() {
	type tc struct {
		name string
		run  func() interface{}
		want interface{}
	}
	cases := []tc{
		{"rotate 1x1", func() interface{} { return runRotate([][]int{{5}}) }, "[[5]]"},
		{"rotate 2x2", func() interface{} { return runRotate([][]int{{1, 2}, {3, 4}}) }, "[[3,1],[4,2]]"},
		{"rotate 3x3 đề gốc", func() interface{} { return runRotate([][]int{{1, 2, 3}, {4, 5, 6}, {7, 8, 9}}) }, "[[7,4,1],[8,5,2],[9,6,3]]"},
		{"rotate 4x4 đề gốc", func() interface{} {
			return runRotate([][]int{{5, 1, 9, 11}, {2, 4, 8, 10}, {13, 3, 6, 7}, {15, 14, 12, 16}})
		}, "[[15,13,2,5],[14,3,4,1],[12,6,8,9],[16,7,10,11]]"},
		{"rotate số âm", func() interface{} { return runRotate([][]int{{-1, -2}, {-3, -4}}) }, "[[-3,-1],[-4,-2]]"},
		{"rotate không nhầm hướng", func() interface{} {
			return runRotate([][]int{{1, 1, 1}, {2, 2, 2}, {3, 3, 3}})
		}, "[[3,2,1],[3,2,1],[3,2,1]]"},
		{"spiral 3x3", func() interface{} { return showInts(spiralOrder([][]int{{1, 2, 3}, {4, 5, 6}, {7, 8, 9}})) }, "[1,2,3,6,9,8,7,4,5]"},
		{"spiral 3x4 rộng hơn cao", func() interface{} {
			return showInts(spiralOrder([][]int{{1, 2, 3, 4}, {5, 6, 7, 8}, {9, 10, 11, 12}}))
		}, "[1,2,3,4,8,12,11,10,9,5,6,7]"},
		{"spiral 4x3 cao hơn rộng", func() interface{} {
			return showInts(spiralOrder([][]int{{1, 2, 3}, {4, 5, 6}, {7, 8, 9}, {10, 11, 12}}))
		}, "[1,2,3,6,9,12,11,10,7,4,5,8]"},
		{"spiral một hàng", func() interface{} { return showInts(spiralOrder([][]int{{1, 2, 3, 4}})) }, "[1,2,3,4]"},
		{"spiral một cột", func() interface{} { return showInts(spiralOrder([][]int{{1}, {2}, {3}})) }, "[1,2,3]"},
		{"spiral 1x1", func() interface{} { return showInts(spiralOrder([][]int{{7}})) }, "[7]"},
		{"zeroes không có 0", func() interface{} { return runSetZeroes([][]int{{1, 2}, {3, 4}}) }, "[[1,2],[3,4]]"},
		{"zeroes 0 giữa đề gốc", func() interface{} {
			return runSetZeroes([][]int{{1, 1, 1}, {1, 0, 1}, {1, 1, 1}})
		}, "[[1,0,1],[0,0,0],[1,0,1]]"},
		{"zeroes 0 ở (0,0) đề gốc", func() interface{} {
			return runSetZeroes([][]int{{0, 1, 2, 0}, {3, 4, 5, 2}, {1, 3, 1, 5}})
		}, "[[0,0,0,0],[0,4,5,0],[0,3,1,0]]"},
		{"zeroes 0 chỉ ở cột, không ở hàng 0", func() interface{} {
			return runSetZeroes([][]int{{1, 2, 3}, {0, 5, 6}, {7, 8, 9}})
		}, "[[0,2,3],[0,0,0],[0,8,9]]"},
		{"zeroes toàn 0", func() interface{} { return runSetZeroes([][]int{{0, 0}, {0, 0}}) }, "[[0,0],[0,0]]"},
		{"zeroes một hàng", func() interface{} { return runSetZeroes([][]int{{1, 0, 3}}) }, "[[0,0,0]]"},
		{"detect ví dụ LeetCode: count đầu", func() interface{} {
			return runDetect([]op{{"add", point{3, 10}}, {"add", point{11, 2}}, {"add", point{3, 2}}, {"count", point{11, 10}}})
		}, 1},
		{"detect ví dụ LeetCode: không khớp", func() interface{} {
			return runDetect([]op{{"add", point{3, 10}}, {"add", point{11, 2}}, {"add", point{3, 2}}, {"count", point{14, 8}}})
		}, 0},
		{"detect ví dụ LeetCode: thêm trùng nhân đôi", func() interface{} {
			return runDetect([]op{{"add", point{3, 10}}, {"add", point{11, 2}}, {"add", point{3, 2}}, {"add", point{11, 2}}, {"count", point{11, 10}}})
		}, 2},
		{"detect chưa có điểm nào", func() interface{} { return runDetect([]op{{"count", point{1, 1}}}) }, 0},
		{"detect chỉ điểm truy vấn", func() interface{} {
			return runDetect([]op{{"add", point{5, 5}}, {"count", point{5, 5}}})
		}, 0},
		{"detect bốn góc trùng nhân chồng", func() interface{} {
			return runDetect([]op{
				{"add", point{0, 0}}, {"add", point{0, 0}}, {"add", point{0, 2}}, {"add", point{0, 2}},
				{"add", point{2, 0}}, {"add", point{2, 0}}, {"add", point{2, 2}}, {"add", point{2, 2}},
				{"count", point{0, 0}},
			})
		}, 8},
		{"detect thiếu góc", func() interface{} {
			return runDetect([]op{{"add", point{1, 1}}, {"add", point{1, 5}}, {"count", point{1, 1}}})
		}, 0},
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
