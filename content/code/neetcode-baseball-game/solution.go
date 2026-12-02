package main

import (
	"fmt"
	"strconv"
)

func calPoints(operations []string) int {
	scores := make([]int, 0, len(operations))
	for _, op := range operations {
		n := len(scores)
		switch op {
		case "C":
			scores = scores[:n-1]
		case "D":
			scores = append(scores, 2*scores[n-1])
		case "+":
			scores = append(scores, scores[n-2]+scores[n-1])
		default:
			score, err := strconv.Atoi(op)
			if err != nil {
				panic(err)
			}
			scores = append(scores, score)
		}
	}
	sum := 0
	for _, score := range scores {
		sum += score
	}
	return sum
}

func main() {
	cases := []struct {
		input    []string
		expected int
	}{
		{[]string{"-4", "6", "+", "D", "C", "+"}, 12},
		{[]string{"7", "C"}, 0},
		{[]string{"-3", "D", "+"}, -18},
		{[]string{"1", "2", "+", "+"}, 11},
		{[]string{"3", "C", "-8", "D"}, -24},
		{[]string{"0", "D", "C", "0", "+"}, 0},
		{[]string{"30000", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D"}, 983010000},
	}
	for _, c := range cases {
		if calPoints(c.input) != c.expected {
			panic(c)
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
