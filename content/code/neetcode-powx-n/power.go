package main

import (
	"fmt"
	"math"
)

func powerLinear(x float64, n int32) float64 {
	e := int64(n)
	if e < 0 {
		x, e = 1/x, -e
	}
	answer := 1.0
	for ; e > 0; e-- {
		answer *= x
	}
	return answer
}

func powerBinary(x float64, n int32) float64 {
	e := int64(n)
	if e < 0 {
		x, e = 1/x, -e
	}
	answer := 1.0
	for ; e > 0; e /= 2 {
		if e%2 == 1 {
			answer *= x
		}
		if e > 1 {
			x *= x
		}
	}
	return answer
}

func main() {
	cases := []struct {
		x    float64
		n    int32
		want float64
	}{
		{3, 5, 243}, {2, -5, 0.03125}, {-2, 3, -8},
		{0.5, -3, 8}, {0, 7, 0}, {4, 0, 1}, {1.1, 3, 1.331},
		{-1, -2147483648, 1}, {-1, 2147483647, -1},
	}
	for _, c := range cases {
		solvers := []func(float64, int32) float64{powerBinary}
		if c.n >= -10_000 && c.n <= 10_000 {
			solvers = append(solvers, powerLinear)
		}
		for _, solve := range solvers {
			if !(math.Abs(solve(c.x, c.n)-c.want) <= 1e-12*math.Abs(c.want)) {
				panic(c)
			}
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
