// LeetCode 752. Open the Lock: BFS trên đồ thị ẩn 10 000 trạng thái.
// Chạy: go run solution.go
package main

import (
	"fmt"
	"strconv"
)

// Trạng thái "0429" được mã hóa thành số 429; vòng thứ p ứng với lũy thừa 10^p.
var pow = [4]int{1, 10, 100, 1000}

// Tám hàng xóm: mỗi vòng xoay lên hoặc xuống một nấc, 9 lên thành 0, 0 xuống thành 9.
func neighbors(state int) [8]int {
	var out [8]int
	for i, pw := range pow {
		d := state / pw % 10
		base := state - d*pw
		out[2*i] = base + (d+1)%10*pw
		out[2*i+1] = base + (d+9)%10*pw
	}
	return out
}

func parse(deadends []string, target string) ([]bool, int) {
	blocked := make([]bool, 10000)
	for _, d := range deadends {
		n, _ := strconv.Atoi(d) // Atoi đọc "0042" thành 42
		blocked[n] = true
	}
	goal, _ := strconv.Atoi(target)
	return blocked, goal
}

// Cách 1: BFS một chiều từ "0000"; đánh dấu khi đưa vào hàng.
func openLockBfs(deadends []string, target string) int {
	blocked, goal := parse(deadends, target)
	if blocked[0] {
		return -1
	}
	if goal == 0 {
		return 0
	}
	dist := make([]int, 10000)
	for i := range dist {
		dist[i] = -1
	}
	dist[0] = 0
	queue := []int{0}
	for head := 0; head < len(queue); head++ {
		state := queue[head]
		for _, next := range neighbors(state) {
			if blocked[next] || dist[next] != -1 {
				continue
			}
			dist[next] = dist[state] + 1
			if next == goal {
				return dist[next]
			}
			queue = append(queue, next)
		}
	}
	return -1
}

// Cách 2: BFS hai đầu. Mỗi vòng mở rộng trọn một tầng của phía đang nhỏ hơn.
func openLockBidirectional(deadends []string, target string) int {
	blocked, goal := parse(deadends, target)
	if blocked[0] {
		return -1
	}
	if goal == 0 {
		return 0
	}
	side := make([]byte, 10000) // 1: phía 0000 đã gặp, 2: phía đích đã gặp
	side[0], side[goal] = 1, 2
	front, back := []int{0}, []int{goal}
	var frontSide byte = 1
	steps := 0
	for len(front) > 0 && len(back) > 0 {
		if len(front) > len(back) {
			front, back = back, front
			frontSide = 3 - frontSide
		}
		steps++
		var layer []int
		for _, state := range front {
			for _, next := range neighbors(state) {
				if blocked[next] {
					continue
				}
				if side[next] == 3-frontSide { // hai phía chạm nhau
					return steps
				}
				if side[next] == 0 {
					side[next] = frontSide
					layer = append(layer, next)
				}
			}
		}
		front = layer
	}
	return -1
}

func ring(s string) []string {
	n, _ := strconv.Atoi(s)
	var out []string
	for _, x := range neighbors(n) {
		out = append(out, fmt.Sprintf("%04d", x))
	}
	return out
}

var seed int64 = 752

func nextRand() int64 {
	seed = seed * 48271 % 2147483647
	return seed
}

func main() {
	type tc struct {
		name     string
		deadends []string
		target   string
		want     int
	}
	cases := []tc{
		{"đích là 0000", nil, "0000", 0},
		{"9 nằm cạnh 0", nil, "0009", 1},
		{"xa nhất có thể", nil, "5555", 20},
		{"0000 bị chặn", []string{"0000"}, "8888", -1},
		{"đích bị vây kín", ring("3456"), "3456", -1},
		{"chỉ còn một lối ra", []string{"1000", "9000", "0100", "0900", "0010", "0090", "0001"}, "0011", 6},
	}
	ok, total := 0, len(cases)+1
	for _, t := range cases {
		a, b := openLockBfs(t.deadends, t.target), openLockBidirectional(t.deadends, t.target)
		if a == t.want && b == t.want {
			ok++
		} else {
			fmt.Printf("SAI %s: muốn %d, được %d, %d\n", t.name, t.want, a, b)
		}
	}
	randomOk := true
	for t := 0; t < 300; t++ {
		deadends := make([]string, 0, 300)
		dead := map[string]bool{}
		for i := 0; i < 300; i++ {
			s := fmt.Sprintf("%04d", nextRand()%10000)
			deadends = append(deadends, s)
			dead[s] = true
		}
		target := fmt.Sprintf("%04d", nextRand()%10000)
		for dead[target] {
			target = fmt.Sprintf("%04d", nextRand()%10000)
		}
		if openLockBfs(deadends, target) != openLockBidirectional(deadends, target) {
			randomOk = false
		}
	}
	if randomOk {
		ok++
	} else {
		fmt.Println("SAI: 300 bộ ngẫu nhiên")
	}
	fmt.Printf("%d/%d ca đúng\n", ok, total)
}
