// LeetCode 52: N-Queens II. Chạy: go run solution.go
package main

import "fmt"

// BEGIN SOLUTION
// Cách 1: vét cạn. Mỗi hàng một hậu ở một cột khác nhau là một hoán vị cột;
// sinh hết rồi mới kiểm tra đường chéo ở lá.
func totalNQueensBrute(n int) int {
	cols := []int{}
	used := make([]bool, n)
	count := 0
	var walk func()
	walk = func() {
		if len(cols) == n {
			if diagonalsOk(cols) {
				count++
			}
			return
		}
		for c := 0; c < n; c++ {
			if used[c] {
				continue
			}
			used[c] = true
			cols = append(cols, c)
			walk()
			cols = cols[:len(cols)-1]
			used[c] = false
		}
	}
	walk()
	return count
}

func diagonalsOk(cols []int) bool {
	for a := 0; a < len(cols); a++ {
		for b := a + 1; b < len(cols); b++ {
			d := cols[a] - cols[b]
			if d < 0 {
				d = -d // Go không có abs cho int
			}
			if d == b-a {
				return false
			}
		}
	}
	return true
}

// Cách 2: đặt từng hàng, ba mảng đánh dấu cột, chéo r-c và chéo r+c. Chỉ đếm, không dựng bàn.
func totalNQueensSets(n int) int {
	col := make([]bool, n)
	diag := make([]bool, 2*n-1) // r - c + n - 1
	anti := make([]bool, 2*n-1) // r + c
	var place func(r int) int
	place = func(r int) int {
		if r == n {
			return 1 // đặt đủ n hàng: một cách
		}
		total := 0
		for c := 0; c < n; c++ {
			d := r - c + n - 1
			if col[c] || diag[d] || anti[r+c] {
				continue
			}
			col[c], diag[d], anti[r+c] = true, true, true
			total += place(r + 1)
			col[c], diag[d], anti[r+c] = false, false, false
		}
		return total
	}
	return place(0)
}

// Cách 3: bitmask. Ba tập là ba số nguyên, truyền theo giá trị nên không cần gỡ dấu.
func totalNQueens(n int) int {
	full := 1<<n - 1
	var place func(cols, left, right int) int
	place = func(cols, left, right int) int {
		if cols == full {
			return 1
		}
		total := 0
		free := full &^ (cols | left | right) // &^ là AND NOT
		for free != 0 {
			bit := free & -free // cột trống thấp nhất
			free ^= bit
			total += place(cols|bit, ((left|bit)<<1)&full, (right|bit)>>1)
		}
		return total
	}
	return place(0, 0, 0)
}

// Cách 4: bitmask + đối xứng gương. Hàng 0 chỉ thử nửa trái rồi nhân đôi;
// n lẻ thì cộng riêng cột giữa.
func totalNQueensMirror(n int) int {
	full := 1<<n - 1
	var place func(cols, left, right int) int
	place = func(cols, left, right int) int {
		if cols == full {
			return 1
		}
		total := 0
		free := full &^ (cols | left | right)
		for free != 0 {
			bit := free & -free
			free ^= bit
			total += place(cols|bit, ((left|bit)<<1)&full, (right|bit)>>1)
		}
		return total
	}
	half := n / 2
	total := 0
	for c := 0; c < half; c++ {
		bit := 1 << c
		total += place(bit, (bit<<1)&full, bit>>1)
	}
	total *= 2
	if n%2 == 1 {
		bit := 1 << half
		total += place(bit, (bit<<1)&full, bit>>1)
	}
	return total
}

// END SOLUTION

func main() {
	expected := []int{1, 0, 0, 2, 10, 4, 40, 92, 352} // n = 1..9, OEIS A000170
	ok := 0
	for n := 1; n <= 9; n++ {
		got := []int{totalNQueens(n), totalNQueensSets(n), totalNQueensMirror(n)}
		if n <= 8 {
			got = append(got, totalNQueensBrute(n))
		}
		good := true
		for _, v := range got {
			if v != expected[n-1] {
				good = false
			}
		}
		if good {
			ok++
		} else {
			fmt.Printf("sai ở n=%d: %v\n", n, got)
		}
	}
	// Ca 10: ngoài giới hạn đề, n = 10 và 11 vẫn khớp OEIS ở cả ba cách nhanh.
	agree := true
	for n, want := range map[int]int{10: 724, 11: 2680} {
		if totalNQueens(n) != want || totalNQueensSets(n) != want || totalNQueensMirror(n) != want {
			agree = false
		}
	}
	if agree {
		ok++
	}
	fmt.Printf("%d/10 ca đúng\n", ok)
}
