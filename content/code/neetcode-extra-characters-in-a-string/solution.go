// LeetCode 2707: Extra Characters in a String.
// dp[i] = số ký tự thừa ít nhất của hậu tố s[i:].
package main

import (
	"fmt"
	"strings"
)

func minExtraSet(s string, dictionary []string) int {
	words := make(map[string]bool, len(dictionary))
	for _, w := range dictionary {
		words[w] = true
	}
	n := len(s)
	dp := make([]int, n+1)
	for i := n - 1; i >= 0; i-- {
		dp[i] = 1 + dp[i+1] // bỏ s[i], tính là thừa
		for j := i + 1; j <= n; j++ {
			if words[s[i:j]] {
				dp[i] = min(dp[i], dp[j])
			}
		}
	}
	return dp[0]
}

type trieNode struct {
	children [26]*trieNode
	end      bool
}

func minExtraTrie(s string, dictionary []string) int {
	root := &trieNode{}
	for _, w := range dictionary {
		node := root
		for i := 0; i < len(w); i++ {
			c := w[i] - 'a'
			if node.children[c] == nil {
				node.children[c] = &trieNode{}
			}
			node = node.children[c]
		}
		node.end = true
	}
	n := len(s)
	dp := make([]int, n+1)
	for i := n - 1; i >= 0; i-- {
		dp[i] = 1 + dp[i+1]
		node := root
		for j := i; j < n; j++ {
			node = node.children[s[j]-'a']
			if node == nil {
				break // không từ nào bắt đầu bằng s[i..j]
			}
			if node.end {
				dp[i] = min(dp[i], dp[j+1])
			}
		}
	}
	return dp[0]
}

func main() {
	cases := []struct {
		s    string
		dict []string
		want int
	}{
		{"catsanddog", []string{"cat", "cats", "and", "dog"}, 0},
		{"xcatyz", []string{"cat"}, 3},
		{"abc", []string{"zzz"}, 3},
		{"abcde", []string{"ab", "bcde"}, 1},
		{"carts", []string{"cart", "car", "ts"}, 0},
		{"aaaa", []string{"a", "aa"}, 0},
		{strings.Repeat("b", 50), []string{"bb", "bbb", "a"}, 0},
	}
	ok := 0
	for _, c := range cases {
		a, b := minExtraSet(c.s, c.dict), minExtraTrie(c.s, c.dict)
		if a == c.want && b == c.want {
			ok++
		} else {
			fmt.Println("sai:", c.s, a, b, "mong đợi", c.want)
		}
	}
	fmt.Printf("%d/%d ca đúng\n", ok, len(cases))
}
