package main

import (
	"fmt"
	"strings"
)

func simplifyPath(path string) string {
	parts := []string{}
	for _, part := range strings.Split(path, "/") {
		switch part {
		case "", ".":
		case "..":
			if len(parts) > 0 {
				parts = parts[:len(parts)-1]
			}
		default:
			parts = append(parts, part)
		}
	}
	return "/" + strings.Join(parts, "/")
}

func main() {
	cases := []struct {
		input    string
		expected string
	}{
		{"/map//rooms/./north/../", "/map/rooms"},
		{"/../../", "/"},
		{"/", "/"},
		{"/.../x/../....", "/.../...."},
		{"/cup/..hidden/_7", "/cup/..hidden/_7"},
		{"/a//b/../../c/../", "/"},
		{"/alpha/beta", "/alpha/beta"},
	}
	for _, c := range cases {
		if simplifyPath(c.input) != c.expected {
			panic(c)
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
