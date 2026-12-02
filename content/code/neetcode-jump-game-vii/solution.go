package main

import "fmt"

func scan(s string, low, high int) bool {
	reachable := make([]bool, len(s))
	reachable[0] = true
	for i := 1; i < len(s); i++ {
		if s[i] == '1' {
			continue
		}
		for j := max(0, i-high); j <= i-low; j++ {
			if reachable[j] {
				reachable[i] = true
				break
			}
		}
	}
	return reachable[len(s)-1]
}

func frontier(s string, low, high int) bool {
	queue := []int{0}
	scanned := 0
	for head := 0; head < len(queue); head++ {
		i := queue[head]
		if i == len(s)-1 {
			return true
		}
		end := min(len(s)-1, i+high)
		for j := max(i+low, scanned+1); j <= end; j++ {
			if s[j] == '0' {
				queue = append(queue, j)
			}
		}
		scanned = end
	}
	return false
}

func window(s string, low, high int) bool {
	reachable := make([]bool, len(s))
	reachable[0] = true
	count := 0
	for i := 1; i < len(s); i++ {
		enter, leave := i-low, i-high-1
		if enter >= 0 && reachable[enter] {
			count++
		}
		if leave >= 0 && reachable[leave] {
			count--
		}
		reachable[i] = s[i] == '0' && count > 0
	}
	return reachable[len(s)-1]
}

func main() {
	cases := []struct {
		s         string
		low, high int
		expected  bool
	}{
		{"0010010", 2, 3, true},
		{"0011110", 2, 3, false},
		{"00", 1, 1, true},
		{"01", 1, 1, false},
		{"000100", 2, 2, false},
		{"00100", 1, 2, true},
		{"0101000", 2, 3, true},
		{"0000001", 1, 5, false},
		{"0000000", 4, 4, false},
	}
	for i, c := range cases {
		for _, solve := range []func(string, int, int) bool{scan, frontier, window} {
			if got := solve(c.s, c.low, c.high); got != c.expected {
				panic(fmt.Sprintf("ca %d: got %v, want %v", i+1, got, c.expected))
			}
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
