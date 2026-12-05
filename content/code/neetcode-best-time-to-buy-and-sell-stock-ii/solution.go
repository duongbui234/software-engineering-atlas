// LeetCode 122: Best Time to Buy and Sell Stock II. Chạy: go run solution.go
package main

import "fmt"

// BEGIN SOLUTION
// Cách 1: vét cạn, mỗi ngày chọn làm (mua hoặc bán) hay bỏ qua.
func maxProfitBrute(prices []int) int {
	var goFrom func(day int, holding bool) int
	goFrom = func(day int, holding bool) int {
		if day == len(prices) {
			return 0
		}
		skip := goFrom(day+1, holding)
		var act int
		if holding {
			act = prices[day] + goFrom(day+1, false)
		} else {
			act = -prices[day] + goFrom(day+1, true)
		}
		return max(skip, act)
	}
	return goFrom(0, false)
}

// Cách 2: máy trạng thái hai nhãn, đang giữ cổ phiếu hoặc tay không.
func maxProfitStates(prices []int) int {
	hold := -prices[0] // lời tốt nhất nếu cuối ngày đang giữ một cổ phiếu
	cash := 0          // lời tốt nhất nếu cuối ngày tay không
	for _, price := range prices {
		hold, cash = max(hold, cash-price), max(cash, hold+price)
	}
	return cash
}

// Cách 3: tham lam, cộng mọi bước tăng giữa hai ngày liền nhau.
func maxProfitGreedy(prices []int) int {
	profit := 0
	for i := 1; i < len(prices); i++ {
		if prices[i] > prices[i-1] {
			profit += prices[i] - prices[i-1]
		}
	}
	return profit
}

// END SOLUTION

// ---- kiểm tra
var seed int64 = 2026

func rand(k int) int {
	seed = seed * 48271 % 2147483647
	return int(seed % int64(k))
}

func main() {
	runs := []func([]int) int{maxProfitBrute, maxProfitStates, maxProfitGreedy}
	type tc struct {
		prices   []int
		expected int
	}
	cases := []tc{
		{[]int{3, 8, 2, 6, 7, 1}, 10},
		{[]int{9, 7, 4, 1}, 0},
		{[]int{1, 2, 3, 4, 5, 6}, 5},
		{[]int{5}, 0},
		{[]int{0, 0, 0}, 0},
		{[]int{2, 1, 2, 0, 1}, 2},
	}
	ok := 0
	for _, c := range cases {
		good := true
		for _, run := range runs {
			if run(c.prices) != c.expected {
				good = false
			}
		}
		if good {
			ok++
		} else {
			fmt.Println("sai:", c.prices)
		}
	}
	// Đối chiếu ba cách trên 300 mảng ngẫu nhiên (Park–Miller).
	agree := true
	for t := 0; t < 300; t++ {
		length := 1 + rand(12)
		prices := make([]int, length)
		for i := range prices {
			prices[i] = rand(21)
		}
		want := maxProfitBrute(prices)
		if maxProfitStates(prices) != want || maxProfitGreedy(prices) != want {
			agree = false
		}
	}
	if agree {
		ok++
	} else {
		fmt.Println("sai: ngẫu nhiên")
	}
	// 30 000 ngày xen kẽ 0 và 10 000: lời lớn nhất 15 000 · 10 000.
	zigzag := make([]int, 30000)
	for i := range zigzag {
		if i%2 == 1 {
			zigzag[i] = 10000
		}
	}
	if maxProfitStates(zigzag) == 150000000 && maxProfitGreedy(zigzag) == 150000000 {
		ok++
	} else {
		fmt.Println("sai: 30 000 ngày")
	}
	fmt.Printf("%d/%d ca đúng\n", ok, len(cases)+2)
}
