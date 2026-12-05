// LeetCode 2709: Greatest Common Divisor Traversal.
// Chạy: go run solution.go
package main

import "fmt"

func gcd(a, b int) int {
	for b != 0 {
		a, b = b, a%b
	}
	return a
}

type DisjointSet struct {
	parent, size []int
	groups       int
}

func newDisjointSet(n int) *DisjointSet {
	d := &DisjointSet{parent: make([]int, n), size: make([]int, n), groups: n}
	for i := range d.parent {
		d.parent[i] = i
		d.size[i] = 1
	}
	return d
}

func (d *DisjointSet) find(x int) int {
	root := x
	for d.parent[root] != root {
		root = d.parent[root]
	}
	for d.parent[x] != root {
		next := d.parent[x]
		d.parent[x] = root
		x = next
	}
	return root
}

func (d *DisjointSet) union(a, b int) {
	ra, rb := d.find(a), d.find(b)
	if ra == rb {
		return
	}
	if d.size[ra] < d.size[rb] {
		ra, rb = rb, ra
	}
	d.parent[rb] = ra
	d.size[ra] += d.size[rb]
	d.groups--
}

// Cách 1: thử mọi cặp chỉ số, nối khi GCD > 1. O(n² log V).
func canTraverseByPairs(nums []int) bool {
	n := len(nums)
	d := newDisjointSet(n)
	for i := 0; i < n; i++ {
		for j := i + 1; j < n; j++ {
			if gcd(nums[i], nums[j]) > 1 {
				d.union(i, j)
			}
		}
	}
	return d.groups == 1
}

// Cách 2: sàng ước nguyên tố nhỏ nhất, nối chỉ số với chỉ số đầu tiên
// đã mang cùng thừa số nguyên tố.
func canTraverseAllPairs(nums []int) bool {
	n := len(nums)
	if n == 1 {
		return true
	}
	maxV := 0
	for _, v := range nums {
		maxV = max(maxV, v)
	}
	spf := make([]int, maxV+1)
	for i := 2; i <= maxV; i++ {
		if spf[i] != 0 {
			continue
		}
		for j := i; j <= maxV; j += i {
			if spf[j] == 0 {
				spf[j] = i
			}
		}
	}
	owner := make([]int, maxV+1)
	for i := range owner {
		owner[i] = -1
	}
	d := newDisjointSet(n)
	for i, v := range nums {
		if v == 1 {
			return false
		}
		for v > 1 {
			p := spf[v]
			if owner[p] == -1 {
				owner[p] = i
			} else {
				d.union(owner[p], i)
			}
			for v%p == 0 {
				v /= p
			}
		}
	}
	return d.groups == 1
}

func main() {
	type fixedCase struct {
		nums []int
		want bool
	}
	fixed := []fixedCase{
		{[]int{15, 7, 21, 25}, true},
		{[]int{10, 7, 21}, false},
		{[]int{9}, true},
		{[]int{1, 1}, false},
		{[]int{4, 1, 8}, false},
		{[]int{6, 35}, false},
		{[]int{5, 10, 7, 14}, true},
	}
	type namedCase struct {
		name string
		run  func() bool
	}
	cases := []namedCase{}
	for _, c := range fixed {
		c := c
		cases = append(cases, namedCase{fmt.Sprint(c.nums), func() bool {
			return canTraverseAllPairs(c.nums) == c.want && canTraverseByPairs(c.nums) == c.want
		}})
	}
	cases = append(cases, namedCase{"300 mảng ngẫu nhiên, hai cách khớp nhau", func() bool {
		x := 2709
		next := func() int { x = x * 48271 % 2147483647; return x }
		for t := 0; t < 300; t++ {
			n := 1 + next()%60
			nums := make([]int, n)
			for i := range nums {
				nums[i] = 1 + next()%60
			}
			if canTraverseAllPairs(nums) != canTraverseByPairs(nums) {
				return false
			}
		}
		return true
	}})
	evens := make([]int, 100000)
	for i := range evens {
		evens[i] = 2 + (i%49999)*2
	}
	cases = append(cases, namedCase{"10⁵ số chẵn → true", func() bool { return canTraverseAllPairs(evens) }})
	cases = append(cases, namedCase{"10⁵ số chẵn và 99991 → false", func() bool {
		nums := append(append([]int{}, evens[1:]...), 99991)
		return !canTraverseAllPairs(nums)
	}})

	ok := 0
	for _, c := range cases {
		if c.run() {
			ok++
		} else {
			fmt.Println("sai:", c.name)
		}
	}
	fmt.Printf("%d/%d ca đúng\n", ok, len(cases))
}
