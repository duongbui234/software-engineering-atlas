package main

import (
	"fmt"
	"strings"
)

func mergeByIndex(a, b string) string {
	var out strings.Builder
	out.Grow(len(a) + len(b))
	for i := 0; i < max(len(a), len(b)); i++ {
		if i < len(a) {
			out.WriteByte(a[i])
		}
		if i < len(b) {
			out.WriteByte(b[i])
		}
	}
	return out.String()
}

func mergeAlternately(a, b string) string {
	var out strings.Builder
	out.Grow(len(a) + len(b))
	paired := min(len(a), len(b))
	for i := 0; i < paired; i++ {
		out.WriteByte(a[i])
		out.WriteByte(b[i])
	}
	out.WriteString(a[paired:])
	out.WriteString(b[paired:])
	return out.String()
}

func main() {
	cases := [][3]string{
		{"xy", "ab", "xayb"}, {"sun", "t", "stun"}, {"e", "fg", "efg"},
		{"q", "r", "qr"}, {"aaa", "bb", "ababa"},
		{strings.Repeat("a", 100), strings.Repeat("b", 100), strings.Repeat("ab", 100)},
	}
	for i, c := range cases {
		if mergeByIndex(c[0], c[1]) != c[2] || mergeAlternately(c[0], c[1]) != c[2] {
			panic(fmt.Sprintf("case %d", i+1))
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
