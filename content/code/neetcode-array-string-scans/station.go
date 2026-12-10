// Ga ARR-11: quét mảng và chuỗi. Hai bài, một cách nghĩ: biết trước mỗi ô kết quả lấy từ đâu, và dừng đọc ngay khi đã đủ.
package main

import (
	"fmt"
	"math/rand"
	"slices"
	"sort"
	"strings"
)

var compares = 0 // số lần so hai ký tự

// 14. Longest Common Prefix (bài neo): quét dọc, đọc từng cột của mọi chuỗi.
// Dừng ở cột đầu tiên có một chuỗi đã hết ký tự hoặc mang ký tự khác chuỗi đầu.
// Chuỗi Go là dãy byte; đề chỉ có chữ thường tiếng Anh nên mỗi byte là một ký tự.
func longestCommonPrefix(strs []string) string {
	first := strs[0]
	for c := 0; c < len(first); c++ {
		for _, s := range strs[1:] {
			if c == len(s) {
				return first[:c] // chuỗi này đã hết
			}
			compares++
			if s[c] != first[c] {
				return first[:c] // vị trí khác nhau đầu tiên
			}
		}
	}
	return first // chuỗi đầu là tiền tố của mọi chuỗi
}

// Quét ngang: giữ một tiền tố ứng viên, thu hẹp nó với từng chuỗi lần lượt.
func lcpHorizontal(strs []string) string {
	prefix := strs[0]
	for _, s := range strs[1:] {
		if prefix == "" {
			break
		}
		j := 0
		for j < len(prefix) && j < len(s) {
			compares++
			if prefix[j] != s[j] {
				break
			}
			j++
		}
		prefix = prefix[:j]
	}
	return prefix
}

// Sắp xếp rồi chỉ so chuỗi nhỏ nhất với chuỗi lớn nhất theo thứ tự từ điển.
func lcpSorted(strs []string) string {
	sorted := slices.Clone(strs)
	sort.Strings(sorted)
	a, b := sorted[0], sorted[len(sorted)-1]
	j := 0
	for j < len(a) && j < len(b) && a[j] == b[j] {
		j++
	}
	return a[:j]
}

// 1929. Concatenation of Array: ánh xạ chỉ số. Cấp phát trước 2n ô, ô i và ô i + n đều lấy nums[i].
func getConcatenation(nums []int) []int {
	n := len(nums)
	ans := make([]int, 2*n)
	for i, x := range nums {
		ans[i] = x
		ans[i+n] = x
	}
	return ans
}

// Đáp án mẫu: thử từng độ dài L, kiểm mọi chuỗi có bắt đầu bằng L ký tự đầu của chuỗi đầu không.
func lcpBrute(strs []string) string {
	best := ""
	for L := 0; L <= len(strs[0]); L++ {
		p := strs[0][:L]
		all := true
		for _, s := range strs {
			if !strings.HasPrefix(s, p) {
				all = false
			}
		}
		if !all {
			break
		}
		best = p
	}
	return best
}

var ok, total int

func check(cond bool, name string) {
	total++
	if cond {
		ok++
	} else {
		fmt.Println("SAI:", name)
	}
}

func lcpAll(strs []string, want string) bool {
	for _, f := range []func([]string) string{longestCommonPrefix, lcpHorizontal, lcpSorted, lcpBrute} {
		if f(strs) != want {
			return false
		}
	}
	return true
}

func main() {
	// Ca viết tay cho bài 14.
	check(lcpAll([]string{"interview", "internet", "interval"}, "inter"), "inter")
	check(lcpAll([]string{"mango", "melon", "mint"}, "m"), "m")
	check(lcpAll([]string{"solo"}, "solo"), "một chuỗi")
	check(lcpAll([]string{"", "abc"}, ""), "chuỗi rỗng")
	check(lcpAll([]string{"abc", "abc"}, "abc"), "hai chuỗi giống nhau")
	check(lcpAll([]string{"ab", "a"}, "a"), "chuỗi ngắn nhất hết trước")
	check(lcpAll([]string{"xyz", "abc"}, ""), "khác ngay ký tự đầu")

	// Ca viết tay cho bài 1929.
	check(slices.Equal(getConcatenation([]int{4, 9}), []int{4, 9, 4, 9}), "[4, 9]")
	check(slices.Equal(getConcatenation([]int{7}), []int{7, 7}), "một phần tử")
	check(slices.Equal(getConcatenation([]int{3, 3, 1000, 1}), []int{3, 3, 1000, 1, 3, 3, 1000, 1}), "có số trùng")

	// 10 lượt ngẫu nhiên cho bài 14: mỗi lượt 200 bộ chuỗi trên bảng chữ {a, b}, so với đáp án mẫu.
	for t := 0; t < 10; t++ {
		good := true
		for r := 0; r < 200; r++ {
			strs := make([]string, 1+rand.Intn(5))
			for i := range strs {
				var sb strings.Builder
				for k := rand.Intn(7); k > 0; k-- {
					sb.WriteByte("ab"[rand.Intn(2)])
				}
				strs[i] = sb.String()
			}
			if !lcpAll(strs, lcpBrute(strs)) {
				good = false
			}
		}
		check(good, fmt.Sprintf("ngẫu nhiên bài 14, lượt %d", t+1))
	}
	// 5 lượt ngẫu nhiên cho bài 1929, so với append(nums, nums...).
	for t := 0; t < 5; t++ {
		good := true
		for r := 0; r < 200; r++ {
			nums := make([]int, 1+rand.Intn(50))
			for i := range nums {
				nums[i] = 1 + rand.Intn(1000)
			}
			want := append(slices.Clone(nums), nums...)
			if !slices.Equal(getConcatenation(nums), want) {
				good = false
			}
		}
		check(good, fmt.Sprintf("ngẫu nhiên bài 1929, lượt %d", t+1))
	}

	// Đếm số lần so ký tự: 1000 chuỗi dài 1000, 999 chuỗi đầu giống hệt nhau, chuỗi cuối khác ngay ký tự đầu.
	long := strings.Repeat("a", 1000)
	strs := make([]string, 0, 1000)
	for i := 0; i < 999; i++ {
		strs = append(strs, long)
	}
	strs = append(strs, "b"+strings.Repeat("a", 999))
	compares = 0
	longestCommonPrefix(strs)
	vertical := compares
	compares = 0
	lcpHorizontal(strs)
	horizontal := compares
	fmt.Println("1000 chuỗi dài 1000, chỉ chuỗi cuối khác ở ký tự đầu:")
	fmt.Printf("quét dọc: %d lần so ký tự\n", vertical)
	fmt.Printf("quét ngang: %d lần so ký tự\n", horizontal)
	check(vertical == 999 && horizontal == 998001, "đếm số lần so")

	fmt.Printf("%d/%d ca đúng\n", ok, total)
}
