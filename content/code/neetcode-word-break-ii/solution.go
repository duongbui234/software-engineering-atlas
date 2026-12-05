// LeetCode 140: Word Break II. Chạy: go run solution.go
package main

import (
	"fmt"
	"slices"
	"strings"
)

// BEGIN SOLUTION
// Cách 1: quay lui thuần, thử mọi từ ở đầu phần còn lại.
func wordBreakBacktrack(s string, wordDict []string) []string {
	words := map[string]bool{}
	for _, w := range wordDict {
		words[w] = true
	}
	sentences := []string{}
	picked := []string{}
	var goFrom func(start int)
	goFrom = func(start int) {
		if start == len(s) {
			sentences = append(sentences, strings.Join(picked, " "))
			return
		}
		for end := start + 1; end <= len(s); end++ {
			word := s[start:end]
			if !words[word] {
				continue
			}
			picked = append(picked, word)
			goFrom(end)
			picked = picked[:len(picked)-1] // gỡ lựa chọn trước khi thử từ khác
		}
	}
	goFrom(0)
	return sentences
}

// Cách 2: tính trước mốc nào còn cắt trọn được tới cuối, rồi chỉ đi vào các mốc đó.
func wordBreakPruned(s string, wordDict []string) []string {
	words := map[string]bool{}
	maxLen := 0
	for _, w := range wordDict {
		words[w] = true
		maxLen = max(maxLen, len(w))
	}
	n := len(s)
	canFinish := make([]bool, n+1)
	canFinish[n] = true
	for i := n - 1; i >= 0; i-- {
		for end := i + 1; end <= min(n, i+maxLen); end++ {
			if canFinish[end] && words[s[i:end]] {
				canFinish[i] = true
				break
			}
		}
	}
	sentences := []string{}
	picked := []string{}
	var goFrom func(start int)
	goFrom = func(start int) {
		if start == n {
			sentences = append(sentences, strings.Join(picked, " "))
			return
		}
		for end := start + 1; end <= min(n, start+maxLen); end++ {
			if !canFinish[end] || !words[s[start:end]] {
				continue // nhánh này chắc chắn cụt
			}
			picked = append(picked, s[start:end])
			goFrom(end)
			picked = picked[:len(picked)-1]
		}
	}
	if canFinish[0] {
		goFrom(0)
	}
	return sentences
}

// Cách 3: DFS có ghi nhớ, mỗi mốc trả về mọi câu cho phần còn lại.
func wordBreakMemo(s string, wordDict []string) []string {
	words := map[string]bool{}
	for _, w := range wordDict {
		words[w] = true
	}
	memo := map[int][]string{}
	var from func(start int) []string
	from = func(start int) []string {
		if start == len(s) {
			return []string{""}
		}
		if saved, seen := memo[start]; seen { // phân biệt "chưa tính" với "tính ra rỗng"
			return saved
		}
		result := []string{}
		for end := start + 1; end <= len(s); end++ {
			word := s[start:end]
			if !words[word] {
				continue
			}
			for _, rest := range from(end) {
				if rest == "" {
					result = append(result, word)
				} else {
					result = append(result, word+" "+rest)
				}
			}
		}
		memo[start] = result
		return result
	}
	return from(0)
}

// END SOLUTION

// ---- kiểm tra
func same(a, b []string) bool {
	x, y := slices.Clone(a), slices.Clone(b)
	slices.Sort(x)
	slices.Sort(y)
	return slices.Equal(x, y)
}

var seed int64 = 2026

func rand(k int) int {
	seed = seed * 48271 % 2147483647
	return int(seed % int64(k))
}

func main() {
	runs := []func(string, []string) []string{wordBreakBacktrack, wordBreakPruned, wordBreakMemo}
	aWords := []string{}
	for k := 1; k <= 10; k++ {
		aWords = append(aWords, strings.Repeat("a", k))
	}
	type tc struct {
		s        string
		dict     []string
		expected []string
	}
	cases := []tc{
		{"sunrise", []string{"sun", "sunr", "rise", "sunrise"}, []string{"sun rise", "sunrise"}},
		{"icecream", []string{"i", "ice", "ce", "cream", "icecream"}, []string{"ice cream", "icecream", "i ce cream"}},
		{"bookx", []string{"book", "boo", "k"}, []string{}},
		{"a", []string{"a"}, []string{"a"}},
		{"aaaa", []string{"a", "aa"}, []string{"a a a a", "a a aa", "a aa a", "aa a a", "aa aa"}},
		{strings.Repeat("a", 19) + "b", aWords, []string{}},
	}
	ok := 0
	for _, c := range cases {
		good := true
		for _, run := range runs {
			if !same(run(c.s, c.dict), c.expected) {
				good = false
			}
		}
		if good {
			ok++
		} else {
			fmt.Println("sai:", c.s)
		}
	}
	// Đối chiếu ba cách trên 300 bộ ngẫu nhiên (Park–Miller).
	agree := true
	for t := 0; t < 300; t++ {
		var sb strings.Builder
		length := 1 + rand(14)
		for i := 0; i < length; i++ {
			sb.WriteByte("ab"[rand(2)])
		}
		s := sb.String()
		size := 1 + rand(6)
		dict := []string{}
		for len(dict) < size {
			var wb strings.Builder
			wordLen := 1 + rand(4)
			for i := 0; i < wordLen; i++ {
				wb.WriteByte("ab"[rand(2)])
			}
			if !slices.Contains(dict, wb.String()) {
				dict = append(dict, wb.String())
			}
		}
		want := wordBreakBacktrack(s, dict)
		if !same(wordBreakPruned(s, dict), want) || !same(wordBreakMemo(s, dict), want) {
			agree = false
		}
	}
	if agree {
		ok++
	} else {
		fmt.Println("sai: ngẫu nhiên")
	}
	fmt.Printf("%d/%d ca đúng\n", ok, len(cases)+1)
}
