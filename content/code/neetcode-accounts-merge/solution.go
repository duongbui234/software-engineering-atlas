// LeetCode 721. Accounts Merge: ba cách, kiểm trên cùng bộ ca.
// Chạy: go run solution.go
package main

import (
	"fmt"
	"sort"
	"strings"
)

// Cách 1: gộp từng cặp có chung email, lặp lại tới khi không còn gì để gộp.
func mergeByRescan(accounts [][]string) [][]string {
	type group struct {
		name   string
		emails map[string]bool
	}
	groups := []group{}
	for _, acc := range accounts {
		g := group{acc[0], map[string]bool{}}
		for _, e := range acc[1:] {
			g.emails[e] = true
		}
		groups = append(groups, g)
	}
	for changed := true; changed; {
		changed = false
		for i := 0; i < len(groups); i++ {
			for j := i + 1; j < len(groups); j++ {
				shared := false
				for e := range groups[j].emails {
					if groups[i].emails[e] {
						shared = true
						break
					}
				}
				if shared {
					for e := range groups[j].emails {
						groups[i].emails[e] = true
					}
					groups = append(groups[:j], groups[j+1:]...)
					j--
					changed = true
				}
			}
		}
	}
	out := [][]string{}
	for _, g := range groups {
		emails := []string{}
		for e := range g.emails {
			emails = append(emails, e)
		}
		sort.Strings(emails)
		out = append(out, append([]string{g.name}, emails...))
	}
	return out
}

// Cách 2: DSU trên chỉ số tài khoản; email gặp lại thì gộp hai tài khoản.
func mergeByDsu(accounts [][]string) [][]string {
	parent := make([]int, len(accounts))
	for i := range parent {
		parent[i] = i
	}
	find := func(x int) int {
		for x != parent[x] {
			parent[x] = parent[parent[x]]
			x = parent[x]
		}
		return x
	}
	owner := map[string]int{}
	for i, acc := range accounts {
		for _, e := range acc[1:] {
			if j, ok := owner[e]; ok {
				parent[find(i)] = find(j)
			} else {
				owner[e] = i
			}
		}
	}
	byRoot := map[int][]string{}
	for e, i := range owner {
		r := find(i)
		byRoot[r] = append(byRoot[r], e)
	}
	out := [][]string{}
	for r, emails := range byRoot {
		sort.Strings(emails)
		out = append(out, append([]string{accounts[r][0]}, emails...))
	}
	return out
}

// Cách 3: đồ thị email; nối email đầu của mỗi tài khoản với các email còn lại, rồi DFS.
func mergeByDfs(accounts [][]string) [][]string {
	adj := map[string][]string{}
	nameOf := map[string]string{}
	order := []string{}
	for _, acc := range accounts {
		for k := 1; k < len(acc); k++ {
			nameOf[acc[k]] = acc[0]
			if _, ok := adj[acc[k]]; !ok {
				adj[acc[k]] = []string{}
				order = append(order, acc[k])
			}
			if k > 1 {
				adj[acc[1]] = append(adj[acc[1]], acc[k])
				adj[acc[k]] = append(adj[acc[k]], acc[1])
			}
		}
	}
	seen := map[string]bool{}
	out := [][]string{}
	for _, start := range order {
		if seen[start] {
			continue
		}
		seen[start] = true
		stack := []string{start}
		group := []string{}
		for len(stack) > 0 {
			e := stack[len(stack)-1]
			stack = stack[:len(stack)-1]
			group = append(group, e)
			for _, nxt := range adj[e] {
				if !seen[nxt] {
					seen[nxt] = true
					stack = append(stack, nxt)
				}
			}
		}
		sort.Strings(group)
		out = append(out, append([]string{nameOf[start]}, group...))
	}
	return out
}

// ---- kiểm tra ----
func canon(accs [][]string) string {
	rows := []string{}
	for _, a := range accs {
		rows = append(rows, strings.Join(a, ","))
	}
	sort.Strings(rows)
	return strings.Join(rows, " | ")
}

func chained(n, groups int) [][]string {
	accs := [][]string{}
	for i := 0; i < n; i++ {
		accs = append(accs, []string{fmt.Sprintf("G%d", i%groups), fmt.Sprintf("m%d@g", i), fmt.Sprintf("m%d@g", i+groups)})
	}
	return accs
}

func copyAccounts(a [][]string) [][]string {
	out := make([][]string, len(a))
	for i := range a {
		out[i] = append([]string{}, a[i]...)
	}
	return out
}

func main() {
	type tc struct {
		in    [][]string
		want  [][]string
		count int
	}
	cases := []tc{
		{[][]string{{"Lan", "lan@a", "lan@b"}, {"Lan", "lan@c"}, {"Lan", "lan@b", "lan@d"}, {"Minh", "minh@a"}},
			[][]string{{"Lan", "lan@a", "lan@b", "lan@d"}, {"Lan", "lan@c"}, {"Minh", "minh@a"}}, 0},
		{[][]string{{"An", "x@1"}, {"An", "y@1"}}, [][]string{{"An", "x@1"}, {"An", "y@1"}}, 0},
		{[][]string{{"Ha", "a@h", "b@h"}, {"Ha", "c@h", "d@h"}, {"Ha", "b@h", "c@h"}},
			[][]string{{"Ha", "a@h", "b@h", "c@h", "d@h"}}, 0},
		{[][]string{{"Tu", "t@x", "t@x", "t@y"}}, [][]string{{"Tu", "t@x", "t@y"}}, 0},
		{[][]string{{"Vy", "vy@z"}}, [][]string{{"Vy", "vy@z"}}, 0},
		{[][]string{{"Kim", "z@k", "a_2@k", "a@k"}}, [][]string{{"Kim", "a@k", "a_2@k", "z@k"}}, 0},
		{chained(300, 7), nil, 7},
	}
	ok := 0
	for _, c := range cases {
		r1 := canon(mergeByRescan(copyAccounts(c.in)))
		r2 := canon(mergeByDsu(copyAccounts(c.in)))
		r3 := canon(mergeByDfs(copyAccounts(c.in)))
		right := false
		if c.want == nil {
			right = len(mergeByDsu(copyAccounts(c.in))) == c.count
		} else {
			right = r1 == canon(c.want)
		}
		if r1 == r2 && r2 == r3 && right {
			ok++
		} else {
			fmt.Println("sai:", c.in[0], r1, r2, r3)
		}
	}
	fmt.Printf("%d/%d ca đúng\n", ok, len(cases))
}
