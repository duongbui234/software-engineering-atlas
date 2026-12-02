package main

import (
	"fmt"
)

func decodeString(s string) string {
	type frame struct {
		prefix []byte
		count  int
	}
	frames := []frame{}
	var text []byte
	count := 0
	for i := 0; i < len(s); i++ {
		ch := s[i]
		switch {
		case '0' <= ch && ch <= '9':
			count = count*10 + int(ch-'0')
		case ch == '[':
			frames = append(frames, frame{text, count})
			text, count = nil, 0
		case ch == ']':
			inner := text
			current := frames[len(frames)-1]
			frames = frames[:len(frames)-1]
			text = current.prefix
			for j := 0; j < current.count; j++ {
				text = append(text, inner...)
			}
		default:
			text = append(text, ch)
		}
	}
	return string(text)
}

func main() {
	cases := []struct {
		input    string
		expected string
	}{
		{"2[x3[y]]z", "xyyyxyyyz"},
		{"a12[b]c", "abbbbbbbbbbbbc"},
		{"3[ab]2[z]m", "abababzzm"},
		{"leaf", "leaf"},
		{"1[1[x]]", "x"},
		{"2[a2[b]c]", "abbcabbc"},
		{"10[10[z]]", "zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzz"},
	}
	for _, c := range cases {
		if decodeString(c.input) != c.expected {
			panic(c)
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
