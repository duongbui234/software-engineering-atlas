// LeetCode 14: Longest Common Prefix. Chạy: go run solution.go
package main

import (
	"fmt"
	"sort"
	"strings"
)

// BEGIN SOLUTION
// Cách 1, quét ngang: giữ độ dài k của tiền tố chung, đi qua từng chuỗi và thu hẹp k.
func horizontal(strs []string) string {
	first := strs[0]
	k := len(first)
	for _, s := range strs[1:] {
		i := 0
		for i < k && i < len(s) && s[i] == first[i] { // s[i] là một byte
			i++
		}
		k = i
	}
	return first[:k]
}

// Cách 2, quét dọc: đi từng cột i, so ký tự cột i của mọi chuỗi, dừng ở chỗ khác đầu tiên.
func vertical(strs []string) string {
	first := strs[0]
	for i := 0; i < len(first); i++ {
		for _, s := range strs[1:] {
			// i == len(s): chuỗi s đã hết, không đọc ra ngoài chuỗi.
			if i == len(s) || s[i] != first[i] {
				return first[:i]
			}
		}
	}
	return first
}

func commonOfTwo(a, b string) string {
	i := 0
	for i < len(a) && i < len(b) && a[i] == b[i] {
		i++
	}
	return a[:i]
}

// Cách 3, sắp xếp: sau khi sắp theo thứ tự từ điển, chuỗi đầu và chuỗi cuối khác nhau nhiều nhất.
func bySorting(strs []string) string {
	sorted := append([]string(nil), strs...) // sắp bản sao, không đụng vào đầu vào
	sort.Strings(sorted)
	return commonOfTwo(sorted[0], sorted[len(sorted)-1])
}

// Cách 4, chia để trị: tiền tố chung của cả đoạn = tiền tố chung của hai nửa.
func divideConquer(strs []string, lo, hi int) string {
	if lo == hi {
		return strs[lo]
	}
	mid := (lo + hi) / 2
	return commonOfTwo(divideConquer(strs, lo, mid), divideConquer(strs, mid+1, hi))
}

// Cách 5, tìm nhị phân trên độ dài L: "mọi chuỗi có chung L ký tự đầu" đúng tới một điểm rồi sai mãi.
func binarySearch(strs []string) string {
	hi := len(strs[0])
	for _, s := range strs {
		hi = min(hi, len(s)) // độ dài chuỗi ngắn nhất
	}
	lo := 0 // đáp án luôn nằm trong [lo, hi]
	for lo < hi {
		mid := (lo + hi + 1) / 2
		p := strs[0][:mid] // cắt chuỗi trong Go không chép dữ liệu
		all := true
		for _, s := range strs {
			if !strings.HasPrefix(s, p) {
				all = false
				break
			}
		}
		if all {
			lo = mid
		} else {
			hi = mid - 1
		}
	}
	return strs[0][:lo]
}

// Cách 6, trie: chèn mọi chuỗi, rồi đi từ gốc khi nút chỉ có một con và chưa là cuối chuỗi nào.
type trieNode struct {
	next  [26]*trieNode
	count int // số con khác nil
	end   bool
}

func byTrie(strs []string) string {
	root := &trieNode{}
	for _, s := range strs {
		node := root
		for i := 0; i < len(s); i++ {
			c := s[i] - 'a'
			if node.next[c] == nil {
				node.next[c] = &trieNode{}
				node.count++
			}
			node = node.next[c]
		}
		node.end = true
	}
	var out []byte
	node := root
	for !node.end && node.count == 1 {
		for c, child := range node.next {
			if child != nil {
				out = append(out, byte('a'+c))
				node = child
				break
			}
		}
	}
	return string(out)
}

// END SOLUTION

// Đáp án mẫu: thử mọi độ dài từ chuỗi ngắn nhất trở xuống.
func reference(strs []string) string {
	shortest := len(strs[0])
	for _, s := range strs {
		shortest = min(shortest, len(s))
	}
	for length := shortest; length > 0; length-- {
		p := strs[0][:length]
		all := true
		for _, s := range strs {
			if !strings.HasPrefix(s, p) {
				all = false
			}
		}
		if all {
			return p
		}
	}
	return ""
}

var seed int64 = 14

func rand(n int) int {
	seed = (seed*1103515245 + 12345) % 2147483648
	return int(seed % int64(n))
}

func word(alphabet string, length int) string {
	b := make([]byte, length)
	for i := range b {
		b[i] = alphabet[rand(len(alphabet))]
	}
	return string(b)
}

func main() {
	methods := []struct {
		name string
		f    func([]string) string
	}{
		{"quét ngang", horizontal},
		{"quét dọc", vertical},
		{"sắp xếp", bySorting},
		{"chia để trị", func(s []string) string { return divideConquer(s, 0, len(s)-1) }},
		{"tìm nhị phân", binarySearch},
		{"trie", byTrie},
	}
	type tc struct {
		strs []string
		want string
	}
	cases := []tc{
		{[]string{"interview", "internet", "interval"}, "inter"},
		{[]string{"apple", "banana", "cherry"}, ""},
		{[]string{"solo"}, "solo"},
		{[]string{"", "abc"}, ""},
		{[]string{"prefix", "pre", "prepare"}, "pre"}, // chuỗi đầu dài hơn đáp án và dài hơn "pre"
		{[]string{"same", "same", "same"}, "same"},
		{[]string{"a", "b"}, ""},
		{[]string{"", ""}, ""},
	}
	for t := 0; t < 12; t++ {
		prefix := word("ab", rand(7))
		n := 1 + rand(8)
		strs := make([]string, n)
		for j := range strs {
			strs[j] = prefix + word("abc", rand(6))
		}
		cases = append(cases, tc{strs, reference(strs)})
	}
	ok := 0
	for _, c := range cases {
		var bad []string
		for _, m := range methods {
			if m.f(c.strs) != c.want {
				bad = append(bad, m.name)
			}
		}
		if len(bad) == 0 && reference(c.strs) == c.want {
			ok++
		} else {
			fmt.Println("sai:", c.strs, strings.Join(bad, ", "))
		}
	}
	fmt.Printf("%d/%d ca đúng\n", ok, len(cases))
}
