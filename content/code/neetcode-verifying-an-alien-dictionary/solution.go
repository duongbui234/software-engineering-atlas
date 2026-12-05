// LC 953 Verifying an Alien Dictionary: hai cách, cùng chạy trên một bộ ca.
package main

import (
	"fmt"
	"sort"
	"strings"
)

// BEGIN SOLUTION
// Cách 1: đổi mỗi từ sang bảng chữ thường rồi so bằng phép so chuỗi có sẵn.
func isAlienSortedTranslate(words []string, order string) bool {
	var toLatin [26]byte
	for i := 0; i < 26; i++ {
		toLatin[order[i]-'a'] = byte('a' + i)
	}
	translated := make([]string, len(words))
	for i, w := range words {
		b := []byte(w)
		for k := range b {
			b[k] = toLatin[b[k]-'a']
		}
		translated[i] = string(b)
	}
	for i := 0; i+1 < len(translated); i++ {
		if translated[i] > translated[i+1] {
			return false
		}
	}
	return true
}

// Cách 2: bảng hạng 26 ô, so từng cặp kề nhau tới chữ khác nhau đầu tiên.
func isAlienSorted(words []string, order string) bool {
	var rank [26]int
	for i := 0; i < 26; i++ {
		rank[order[i]-'a'] = i
	}
	for i := 0; i+1 < len(words); i++ {
		a, b := words[i], words[i+1]
		j := 0
		for j < len(a) && j < len(b) && a[j] == b[j] {
			j++
		}
		if j == len(a) {
			continue // a là tiền tố của b (hoặc bằng b): đúng thứ tự
		}
		if j == len(b) {
			return false // b là tiền tố thật của a: sai thứ tự
		}
		if rank[a[j]-'a'] > rank[b[j]-'a'] {
			return false
		}
	}
	return true
}

// END SOLUTION

var seed int64 = 20261205

func rand(n int) int {
	seed = seed * 48271 % 2147483647
	return int(seed % int64(n))
}

func main() {
	latin := "abcdefghijklmnopqrstuvwxyz"
	reversed := []byte(latin)
	for i, j := 0, 25; i < j; i, j = i+1, j-1 {
		reversed[i], reversed[j] = reversed[j], reversed[i]
	}
	swapYZ := "abcdefghijklmnopqrstuvwxzy"
	type tc struct {
		words    []string
		order    string
		expected bool
	}
	cases := []tc{
		{[]string{"zoo", "yak", "apple"}, string(reversed), true},
		{[]string{"yak", "zoo"}, string(reversed), false},
		{[]string{"apple", "app"}, latin, false},
		{[]string{"app", "apple"}, latin, true},
		{[]string{"abcz", "abcy"}, latin, false},
		{[]string{"abcz", "abcy"}, swapYZ, true},
		{[]string{"same", "same"}, latin, true},
	}
	ok := 0
	for _, c := range cases {
		if isAlienSortedTranslate(c.words, c.order) == c.expected && isAlienSorted(c.words, c.order) == c.expected {
			ok++
		}
	}

	// Ca 8: 300 danh sách ngẫu nhiên, xếp theo một bảng chữ ngẫu nhiên.
	randomOk := true
	for t := 0; t < 300; t++ {
		letters := []byte(latin)
		for i := 25; i > 0; i-- {
			j := rand(i + 1)
			letters[i], letters[j] = letters[j], letters[i]
		}
		order := string(letters)
		words := make([]string, 1+rand(8))
		for w := range words {
			b := make([]byte, 1+rand(4))
			for k := range b {
				b[k] = order[rand(3)]
			}
			words[w] = string(b)
		}
		sort.Slice(words, func(x, y int) bool {
			a, b := words[x], words[y]
			for k := 0; k < len(a) && k < len(b); k++ {
				if a[k] != b[k] {
					return strings.IndexByte(order, a[k]) < strings.IndexByte(order, b[k])
				}
			}
			return len(a) < len(b)
		})
		rev := make([]string, len(words))
		allEqual := true
		for i, w := range words {
			rev[len(words)-1-i] = w
			if w != words[0] {
				allEqual = false
			}
		}
		for _, solve := range []func([]string, string) bool{isAlienSortedTranslate, isAlienSorted} {
			if !solve(words, order) || solve(rev, order) != allEqual {
				randomOk = false
			}
		}
	}
	if randomOk {
		ok++
	}
	fmt.Printf("%d/%d ca đúng\n", ok, len(cases)+1)
}
