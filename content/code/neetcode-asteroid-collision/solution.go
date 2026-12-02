package main

import (
	"fmt"
	"slices"
)

func collideByRescan(asteroids []int) []int {
	alive := slices.Clone(asteroids)
	for {
		i := 0
		for i+1 < len(alive) && !(alive[i] > 0 && alive[i+1] < 0) {
			i++
		}
		if i+1 >= len(alive) {
			return alive
		}
		left, right := alive[i], -alive[i+1]
		if left == right {
			alive = slices.Delete(alive, i, i+2)
		} else if left < right {
			alive = slices.Delete(alive, i, i+1)
		} else {
			alive = slices.Delete(alive, i+1, i+2)
		}
	}
}

func asteroidCollision(asteroids []int) []int {
	alive := make([]int, 0, len(asteroids))
	for _, asteroid := range asteroids {
		for asteroid < 0 && len(alive) > 0 && alive[len(alive)-1] > 0 && alive[len(alive)-1] < -asteroid {
			alive = alive[:len(alive)-1]
		}
		top := 0
		if len(alive) > 0 {
			top = alive[len(alive)-1]
		}
		if asteroid > 0 || top <= 0 {
			alive = append(alive, asteroid)
		} else if top == -asteroid {
			alive = alive[:len(alive)-1]
		}
	}
	return alive
}

func main() {
	cases := []struct {
		input    []int
		expected []int
	}{
		{[]int{4, 7, -7, -2}, []int{4}},
		{[]int{-8, 2, 3, -5}, []int{-8, -5}},
		{[]int{6, -4, 3}, []int{6, 3}},
		{[]int{-6, 5}, []int{-6, 5}},
		{[]int{90, 3, 5, -9}, []int{90}},
		{[]int{2, 4, -9}, []int{-9}},
		{[]int{12, -12}, []int{}},
		{[]int{-4, -2}, []int{-4, -2}},
		{[]int{1, 2, 3}, []int{1, 2, 3}},
	}
	for _, c := range cases {
		if !slices.Equal(asteroidCollision(c.input), c.expected) || !slices.Equal(collideByRescan(c.input), c.expected) {
			panic(c)
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
