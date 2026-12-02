package main

import (
	"fmt"
	"slices"
)

func scanSpans(prices []int) []int {
	spans := make([]int, len(prices))
	for day, price := range prices {
		start := day
		for start > 0 && prices[start-1] <= price {
			start--
		}
		spans[day] = day - start + 1
	}
	return spans
}

type block struct{ price, span int }
type StockSpanner struct{ stack []block }

func (s *StockSpanner) Next(price int) int {
	span := 1
	for len(s.stack) > 0 && s.stack[len(s.stack)-1].price <= price {
		last := len(s.stack) - 1
		span += s.stack[last].span
		s.stack = s.stack[:last]
	}
	s.stack = append(s.stack, block{price, span})
	return span
}

func main() {
	cases := []struct{ prices, expected []int }{
		{[]int{43}, []int{1}}, {[]int{15, 12, 9, 5}, []int{1, 1, 1, 1}}, {[]int{5, 9, 12, 15}, []int{1, 2, 3, 4}},
		{[]int{25, 25, 25}, []int{1, 2, 3}}, {[]int{40, 32, 30, 34, 33, 38}, []int{1, 1, 1, 3, 1, 5}},
		{[]int{100000, 1, 100000}, []int{1, 1, 3}},
	}
	descending, ones := make([]int, 10000), make([]int, 10000)
	for i := range descending {
		descending[i], ones[i] = 10000-i, 1
	}
	cases = append(cases, struct{ prices, expected []int }{descending, ones})
	for i, c := range cases {
		if !slices.Equal(scanSpans(c.prices), c.expected) {
			panic(fmt.Sprint(i))
		}
		var s StockSpanner
		for j, price := range c.prices {
			if s.Next(price) != c.expected[j] {
				panic(fmt.Sprint(i, j))
			}
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
