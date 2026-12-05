---
title: "Word Break II"
description: "Liệt kê mọi cách đặt dấu cách vào một chuỗi viết liền sao cho từ nào cũng có trong từ điển, và cắt các nhánh cụt trước khi đi vào."
date: 2026-12-05
tags: [algorithms, neetcode, dynamic-programming, backtracking, string]
type: problem
level: advanced
draft: false
lc: 140
sources:
  - https://leetcode.com/problems/word-break-ii/
  - https://leetcode.com/problems/word-break/
  - https://jeffe.cs.illinois.edu/teaching/algorithms/book/Algorithms-JeffE.pdf
---

> [!tldr] Đọc nhanh
> - [[problems/word-break|Word Break]] hỏi có cách cắt hay không. Bài này đòi **tất cả** các câu, nên đáp án có thể dài theo cấp số mũ và không cách nào chạy nhanh hơn việc in đáp án.
> - [[concepts/backtracking|Quay lui]] thuần đặt một dấu cách sau mỗi từ khớp, đi tiếp, rồi gỡ ra. Nó đúng, nhưng có thể đi rất nhiều nhánh mà không nhánh nào tới được cuối: với 19 chữ `a` rồi một chữ `b`, nó gọi 521 984 lần để trả về danh sách rỗng.
> - Tính trước `canFinish[i]` (phần từ i tới cuối có cắt trọn được không), rồi chỉ bước vào các mốc còn đường. Khi đó mỗi nhánh được đi đều kết thúc bằng ít nhất một câu, nên công sức tỉ lệ với đáp án.
> - DFS có ghi nhớ lưu danh sách câu cho từng mốc và dùng lại khi nhiều đường gặp nhau. Cẩn thận phân biệt "chưa tính" với "đã tính ra danh sách rỗng".

> [!info] Bối cảnh
> Bài LeetCode 140 (Hard) thuộc [[posts/2026-11-27-neetcode-word-break-lis|ga DP-04: Cắt chuỗi và dãy con tăng]] trên **tuyến NeetCode: Quy hoạch động**. Ga đó dùng một cờ cho mỗi mốc để trả lời có hay không. Ở đây mình vẫn dùng cờ đó, nhưng làm người gác cổng cho một cuộc tìm kiếm liệt kê đáp án. Bạn chỉ cần biết chuỗi, tập hợp (set) và đệ quy.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Mốc i** là vị trí ngay trước ký tự thứ i; mốc 0 là đầu chuỗi, mốc n là cuối chuỗi.
> - `s[i:j]` là đoạn bắt đầu ở mốc i và dừng ngay trước mốc j.
> - [[concepts/backtracking|Quay lui]] (backtracking): chọn một bước, đi tiếp, rồi gỡ bước đó ra để thử bước khác.
> - [[concepts/prefix-reachability|Prefix Reachability]]: biết một mốc có tới được hay không. Ở bài này mình dùng bản chạy ngược, hỏi từ mốc i có tới được cuối không.
> - [[concepts/memoized-dfs|DFS có ghi nhớ]] (memoized DFS): đệ quy, nhưng lưu kết quả của từng mốc để lần sau đọc ngay.
> - **Độ phức tạp theo đầu ra** (output-sensitive): chi phí được tính theo cả kích thước đáp án, vì phải viết ra đáp án.

## Hình dung trước: đọc một dòng chữ viết liền

Mình có một tấm biển viết liền không dấu cách, ví dụ `icecream`, và một cuốn từ điển. Việc của mình là ghi ra mọi cách đọc tấm biển thành các từ có trong từ điển: `ice cream`, `icecream`, `i ce cream`. Mình cầm bút chì đặt thử một dấu cách, đọc tiếp, nếu kẹt thì tẩy đi và đặt chỗ khác. Một người cẩn thận sẽ đi từ cuối biển ngược lên trước, đánh dấu sẵn những chỗ nào "đọc được tới hết biển", để khỏi đặt bút ở chỗ vô vọng.

| Đời thường | Khái niệm |
|---|---|
| Tấm biển viết liền | chuỗi `s` |
| Cuốn từ điển | tập `words` |
| Đặt một dấu cách sau một từ có trong từ điển | chọn từ `s[start:end]`, đi tiếp từ mốc `end` |
| Tẩy dấu cách vừa đặt | quay lui: `picked.pop()` |
| Dấu chấm đánh trước ở chỗ đọc được tới hết biển | `canFinish[i]` |
| Ghi sẵn mọi cách đọc phần đuôi từ một chỗ | ghi nhớ danh sách câu theo mốc |

```mermaid
flowchart TB
  R["mốc 0: icecream"]
  A["i, còn cecream"]
  B["ice, còn cream"]
  C["icecream: xong"]
  A2["ce, còn cream"]
  A3["cream: xong"]
  B2["cream: xong"]
  R --> A
  R --> B
  R --> C
  A --> A2 --> A3
  B --> B2
```

Ba lá cuối là ba câu. Đoạn `cream` được đọc hai lần, từ hai đường khác nhau: đó là chỗ ghi nhớ có thể giúp.

## Vấn đề: không chỉ có hay không, mà là tất cả

Cho chuỗi `s` dài 1 đến 20 ký tự chữ thường và một từ điển 1 đến 1 000 từ khác nhau, mỗi từ dài 1 đến 10 ký tự. Trả về mọi câu tạo được bằng cách chèn dấu cách vào `s` sao cho mỗi từ đều có trong từ điển. Một từ được dùng lại nhiều lần, thứ tự các câu tùy ý. Đề bảo đảm tổng độ dài đáp án không quá 10⁵ ký tự. Đề gốc: [LeetCode 140](https://leetcode.com/problems/word-break-ii/).

Ví dụ của mình: `s = "sunrise"`, từ điển `[sun, sunr, rise, sunrise]` cho `["sun rise", "sunrise"]`. Nhánh `sunr` kẹt vì `ise` không có trong từ điển. Với `s = "bookx"` và `[book, boo, k]`, không câu nào tồn tại vì không từ nào kết thúc bằng `x`.

Mình từng nghĩ chỉ cần lấy bảng của Word Break rồi "truy vết". Hóa ra truy vết **mọi** đường chính là liệt kê, và số câu có thể rất lớn: chuỗi 20 chữ `a` với từ điển `a` tới `aaaaaaaaaa` có hơn nửa triệu cách cắt. Vì vậy đề phải giới hạn kích thước đáp án, và mọi lời giải đều tốn ít nhất bằng việc viết đáp án ra.

## Cơ chế

### Cách 1: quay lui thuần

Từ mốc `start`, thử mọi `end > start`. Nếu `s[start:end]` có trong từ điển, đẩy từ đó vào `picked`, gọi đệ quy từ `end`, rồi gỡ ra. Tới mốc n thì nối `picked` bằng dấu cách và ghi lại một câu.

Cách này đúng vì mỗi câu tương ứng với đúng một dãy lựa chọn. Điểm yếu là nó không biết trước nhánh nào cụt. Với `s = "aaaaaaaaaaaaaaaaaaab"` (19 chữ `a` rồi `b`) và từ điển `a` đến `aaaaaaaaaa`, mọi cách cắt 19 chữ `a` đều được thử, và nhánh nào cũng chết ở chữ `b`. Bản TypeScript đếm được 521 984 lời gọi để trả về `[]`. Trường hợp xấu nhất là O(2ⁿ · n) thời gian cho chuỗi dài n.

### Cách 2: tính trước mốc nào còn đường, rồi mới quay lui

Gọi `canFinish[i]` là "phần `s[i:]` có cắt trọn được không". Đặt `canFinish[n] = true`, rồi quét i từ n − 1 về 0: `canFinish[i]` đúng nếu có `end` với `s[i:end]` trong từ điển và `canFinish[end]` đúng. Đây là bảng của Word Break chạy ngược chiều, tốn O(n · L) lần tra từ điển với L là độ dài từ dài nhất (mỗi lần tra băm một chuỗi dài tối đa L).

Khi quay lui, mình chỉ bước vào `end` khi `canFinish[end]` đúng. Bất biến: **mọi lời gọi `go(start)` đều có `canFinish[start]` đúng**, nên từ đó luôn còn ít nhất một câu. Mỗi nút trên cây tìm kiếm vì thế nằm trên đường của ít nhất một câu thật. Nếu có K câu, cây có không quá K · n nút, mỗi nút thử tối đa L điểm cắt. Tổng chi phí là O(n · L²) cho bảng cộng O(K · n · L²) cho tìm kiếm, tức tỉ lệ với kích thước đáp án. Trên ví dụ 19 chữ `a` rồi `b`, `canFinish[0]` sai nên hàm trả `[]` ngay, không gọi đệ quy lần nào.

```mermaid
flowchart TB
  P["quét ngược: tính canFinish"]
  Q["canFinish[0] sai?<br/>trả danh sách rỗng"]
  D["quay lui từ mốc 0"]
  E["chỉ thử end có canFinish[end]<br/>và s[start:end] là từ"]
  F["tới mốc n: ghi một câu"]
  P --> Q
  Q -- "không" --> D --> E --> F
```

### Cách 3: DFS có ghi nhớ trả về danh sách câu

Định nghĩa `tail(start)` là danh sách mọi câu cho `s[start:]`. `tail(n) = [""]` (một câu rỗng, khác hẳn "không có câu nào"). Với mỗi từ `s[start:end]`, ghép từ đó trước mỗi câu trong `tail(end)`. Lưu kết quả vào `memo[start]`.

Khi nhiều đường cùng tới một mốc, như hai đường cùng tới `cream` ở trên, danh sách của mốc đó chỉ được dựng một lần. Nhánh cụt cũng chỉ bị phát hiện một lần: ở ví dụ 19 chữ `a` rồi `b`, mỗi mốc được tính một lần và đều ra `[]`. Đổi lại, cách này giữ trong bộ nhớ danh sách câu của mọi mốc đã thăm, và việc ghép chuỗi vẫn tốn theo kích thước đáp án.

| Cách | Nhánh cụt | Thời gian | Bộ nhớ ngoài đầu ra |
|---|---|---|---|
| Quay lui thuần | đi hết rồi mới biết | O(2ⁿ · n) xấu nhất | O(n) ngăn xếp |
| Kiểm tra trước rồi quay lui | không bao giờ bước vào | O(n · L² + K · n · L²) | O(n) |
| DFS có ghi nhớ | mỗi mốc tính một lần | theo kích thước các danh sách | danh sách câu của mọi mốc |

### Đo trên chuỗi không có câu nào

```text
quay lui thuần: 521984 lời gọi, 21.2 ms
quay lui có kiểm tra trước: 0 lời gọi, 0.0 ms
ghi nhớ: 0.0 ms
```

Đó là `node solution.ts --do` trên Node 24, với `s` là 19 chữ `a` rồi `b` và từ điển `a` đến `aaaaaaaaaa`. Năm lần chạy cho 21–29 ms với quay lui thuần. 21 ms nghe nhỏ, nhưng số lời gọi gần gấp đôi với mỗi chữ `a` thêm vào, còn hai cách kia gần như không đổi.

## Ví dụ chạy được

[TypeScript](../code/neetcode-word-break-ii/solution.ts) · [Python](../code/neetcode-word-break-ii/solution.py) · [Go](../code/neetcode-word-break-ii/solution.go) · [Java](../code/neetcode-word-break-ii/solution.java) · [JavaScript](../code/neetcode-word-break-ii/solution.js) · [PHP](../code/neetcode-word-break-ii/solution.php) · [Rust](../code/neetcode-word-break-ii/solution.rs)

Mỗi file chạy cả ba cách trên sáu ca tự viết (có câu, không câu, một ký tự, năm câu của `aaaa`, ca 19 chữ `a` rồi `b`) và một ca gộp 300 bộ ngẫu nhiên, nơi ba cách phải cho cùng tập câu. Các câu được sắp xếp trước khi so, vì đề cho phép thứ tự tùy ý. Bản TypeScript có thêm tham số `stats` để đếm lời gọi khi đo.

```ts
// Cách 1: quay lui thuần, thử mọi từ ở đầu phần còn lại.
function wordBreakBacktrack(s: string, wordDict: string[], stats = { calls: 0 }): string[] {
  const words = new Set(wordDict)
  const sentences: string[] = []
  const picked: string[] = []
  const go = (start: number): void => {
    stats.calls++
    if (start === s.length) {
      sentences.push(picked.join(" "))
      return
    }
    for (let end = start + 1; end <= s.length; end++) {
      const word = s.slice(start, end)
      if (!words.has(word)) continue
      picked.push(word)
      go(end)
      picked.pop() // gỡ lựa chọn trước khi thử từ khác
    }
  }
  go(0)
  return sentences
}

// Cách 2: tính trước mốc nào còn cắt trọn được tới cuối, rồi chỉ đi vào các mốc đó.
function wordBreakPruned(s: string, wordDict: string[], stats = { calls: 0 }): string[] {
  const words = new Set(wordDict)
  const maxLen = Math.max(...wordDict.map((w) => w.length))
  const n = s.length
  const canFinish: boolean[] = Array(n + 1).fill(false)
  canFinish[n] = true
  for (let i = n - 1; i >= 0; i--) {
    for (let end = i + 1; end <= Math.min(n, i + maxLen); end++) {
      if (canFinish[end] && words.has(s.slice(i, end))) {
        canFinish[i] = true
        break
      }
    }
  }
  const sentences: string[] = []
  const picked: string[] = []
  const go = (start: number): void => {
    stats.calls++
    if (start === n) {
      sentences.push(picked.join(" "))
      return
    }
    for (let end = start + 1; end <= Math.min(n, start + maxLen); end++) {
      if (!canFinish[end]) continue // nhánh này chắc chắn cụt
      const word = s.slice(start, end)
      if (!words.has(word)) continue
      picked.push(word)
      go(end)
      picked.pop()
    }
  }
  if (canFinish[0]) go(0)
  return sentences
}

// Cách 3: DFS có ghi nhớ, mỗi mốc trả về mọi câu cho phần còn lại.
function wordBreakMemo(s: string, wordDict: string[]): string[] {
  const words = new Set(wordDict)
  const memo = new Map<number, string[]>()
  const from = (start: number): string[] => {
    if (start === s.length) return [""]
    const saved = memo.get(start)
    if (saved !== undefined) return saved // [] cũng là một đáp án đã lưu
    const result: string[] = []
    for (let end = start + 1; end <= s.length; end++) {
      const word = s.slice(start, end)
      if (!words.has(word)) continue
      for (const rest of from(end)) result.push(rest === "" ? word : `${word} ${rest}`)
    }
    memo.set(start, result)
    return result
  }
  return from(0)
}
```

```python
# Cách 1: quay lui thuần, thử mọi từ ở đầu phần còn lại.
def word_break_backtrack(s: str, word_dict: list[str]) -> list[str]:
    words = set(word_dict)
    sentences: list[str] = []
    picked: list[str] = []

    def go(start: int) -> None:
        if start == len(s):
            sentences.append(" ".join(picked))
            return
        for end in range(start + 1, len(s) + 1):
            word = s[start:end]
            if word in words:
                picked.append(word)
                go(end)
                picked.pop()  # gỡ lựa chọn trước khi thử từ khác

    go(0)
    return sentences


# Cách 2: tính trước mốc nào còn cắt trọn được tới cuối, rồi chỉ đi vào các mốc đó.
def word_break_pruned(s: str, word_dict: list[str]) -> list[str]:
    words = set(word_dict)
    max_len = max(len(w) for w in word_dict)
    n = len(s)
    can_finish = [False] * (n + 1)
    can_finish[n] = True
    for i in range(n - 1, -1, -1):
        for end in range(i + 1, min(n, i + max_len) + 1):
            if can_finish[end] and s[i:end] in words:
                can_finish[i] = True
                break
    sentences: list[str] = []
    picked: list[str] = []

    def go(start: int) -> None:
        if start == n:
            sentences.append(" ".join(picked))
            return
        for end in range(start + 1, min(n, start + max_len) + 1):
            if not can_finish[end]:
                continue  # nhánh này chắc chắn cụt
            word = s[start:end]
            if word in words:
                picked.append(word)
                go(end)
                picked.pop()

    if can_finish[0]:
        go(0)
    return sentences


# Cách 3: DFS có ghi nhớ, mỗi mốc trả về mọi câu cho phần còn lại.
def word_break_memo(s: str, word_dict: list[str]) -> list[str]:
    words = set(word_dict)
    memo: dict[int, list[str]] = {}

    def tail(start: int) -> list[str]:
        if start == len(s):
            return [""]
        if start in memo:  # đừng viết `if memo.get(start)`: [] là falsy
            return memo[start]
        result: list[str] = []
        for end in range(start + 1, len(s) + 1):
            word = s[start:end]
            if word in words:
                for rest in tail(end):
                    result.append(word if rest == "" else f"{word} {rest}")
        memo[start] = result
        return result

    return tail(0)
```

```go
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
```

```java
// Cách 1: quay lui thuần, thử mọi từ ở đầu phần còn lại.
static List<String> wordBreakBacktrack(String s, List<String> wordDict) {
    Set<String> words = new HashSet<>(wordDict);
    List<String> sentences = new ArrayList<>();
    backtrack(s, 0, words, new ArrayDeque<>(), sentences);
    return sentences;
}

static void backtrack(String s, int start, Set<String> words, Deque<String> picked, List<String> out) {
    if (start == s.length()) {
        out.add(String.join(" ", picked));
        return;
    }
    for (int end = start + 1; end <= s.length(); end++) {
        String word = s.substring(start, end);
        if (!words.contains(word)) continue;
        picked.addLast(word);
        backtrack(s, end, words, picked, out);
        picked.removeLast(); // gỡ lựa chọn trước khi thử từ khác
    }
}

// Cách 2: tính trước mốc nào còn cắt trọn được tới cuối, rồi chỉ đi vào các mốc đó.
static List<String> wordBreakPruned(String s, List<String> wordDict) {
    Set<String> words = new HashSet<>(wordDict);
    int maxLen = 0;
    for (String w : wordDict) maxLen = Math.max(maxLen, w.length());
    int n = s.length();
    boolean[] canFinish = new boolean[n + 1];
    canFinish[n] = true;
    for (int i = n - 1; i >= 0; i--) {
        for (int end = i + 1; end <= Math.min(n, i + maxLen); end++) {
            if (canFinish[end] && words.contains(s.substring(i, end))) {
                canFinish[i] = true;
                break;
            }
        }
    }
    List<String> sentences = new ArrayList<>();
    if (canFinish[0]) pruned(s, 0, maxLen, words, canFinish, new ArrayDeque<>(), sentences);
    return sentences;
}

static void pruned(String s, int start, int maxLen, Set<String> words, boolean[] canFinish,
                   Deque<String> picked, List<String> out) {
    if (start == s.length()) {
        out.add(String.join(" ", picked));
        return;
    }
    for (int end = start + 1; end <= Math.min(s.length(), start + maxLen); end++) {
        if (!canFinish[end]) continue; // nhánh này chắc chắn cụt
        String word = s.substring(start, end);
        if (!words.contains(word)) continue;
        picked.addLast(word);
        pruned(s, end, maxLen, words, canFinish, picked, out);
        picked.removeLast();
    }
}

// Cách 3: DFS có ghi nhớ, mỗi mốc trả về mọi câu cho phần còn lại.
static List<String> wordBreakMemo(String s, List<String> wordDict) {
    return tail(s, 0, new HashSet<>(wordDict), new HashMap<>());
}

static List<String> tail(String s, int start, Set<String> words, Map<Integer, List<String>> memo) {
    if (start == s.length()) return List.of("");
    List<String> saved = memo.get(start);
    if (saved != null) return saved; // danh sách rỗng vẫn khác null
    List<String> result = new ArrayList<>();
    for (int end = start + 1; end <= s.length(); end++) {
        String word = s.substring(start, end);
        if (!words.contains(word)) continue;
        for (String rest : tail(s, end, words, memo)) {
            result.add(rest.isEmpty() ? word : word + " " + rest);
        }
    }
    memo.put(start, result);
    return result;
}
```

```javascript
// Cách 1: quay lui thuần, thử mọi từ ở đầu phần còn lại.
function wordBreakBacktrack(s, wordDict) {
  const words = new Set(wordDict)
  const sentences = []
  const picked = []
  const go = (start) => {
    if (start === s.length) {
      sentences.push(picked.join(" "))
      return
    }
    for (let end = start + 1; end <= s.length; end++) {
      const word = s.slice(start, end)
      if (!words.has(word)) continue
      picked.push(word)
      go(end)
      picked.pop() // gỡ lựa chọn trước khi thử từ khác
    }
  }
  go(0)
  return sentences
}

// Cách 2: tính trước mốc nào còn cắt trọn được tới cuối, rồi chỉ đi vào các mốc đó.
function wordBreakPruned(s, wordDict) {
  const words = new Set(wordDict)
  const maxLen = Math.max(...wordDict.map((w) => w.length))
  const n = s.length
  const canFinish = Array(n + 1).fill(false)
  canFinish[n] = true
  for (let i = n - 1; i >= 0; i--) {
    for (let end = i + 1; end <= Math.min(n, i + maxLen); end++) {
      if (canFinish[end] && words.has(s.slice(i, end))) {
        canFinish[i] = true
        break
      }
    }
  }
  const sentences = []
  const picked = []
  const go = (start) => {
    if (start === n) {
      sentences.push(picked.join(" "))
      return
    }
    for (let end = start + 1; end <= Math.min(n, start + maxLen); end++) {
      if (!canFinish[end]) continue // nhánh này chắc chắn cụt
      const word = s.slice(start, end)
      if (!words.has(word)) continue
      picked.push(word)
      go(end)
      picked.pop()
    }
  }
  if (canFinish[0]) go(0)
  return sentences
}

// Cách 3: DFS có ghi nhớ, mỗi mốc trả về mọi câu cho phần còn lại.
function wordBreakMemo(s, wordDict) {
  const words = new Set(wordDict)
  const memo = new Map()
  const from = (start) => {
    if (start === s.length) return [""]
    if (memo.has(start)) return memo.get(start) // [] cũng là một đáp án đã lưu
    const result = []
    for (let end = start + 1; end <= s.length; end++) {
      const word = s.slice(start, end)
      if (!words.has(word)) continue
      for (const rest of from(end)) result.push(rest === "" ? word : `${word} ${rest}`)
    }
    memo.set(start, result)
    return result
  }
  return from(0)
}
```

```php
// Cách 1: quay lui thuần, thử mọi từ ở đầu phần còn lại.
function wordBreakBacktrack(string $s, array $wordDict): array
{
    $words = array_fill_keys($wordDict, true);
    $sentences = [];
    $picked = [];
    $go = function (int $start) use (&$go, $s, $words, &$sentences, &$picked): void {
        if ($start === strlen($s)) {
            $sentences[] = implode(' ', $picked);
            return;
        }
        for ($end = $start + 1; $end <= strlen($s); $end++) {
            $word = substr($s, $start, $end - $start);
            if (!isset($words[$word])) continue;
            $picked[] = $word;
            $go($end);
            array_pop($picked); // gỡ lựa chọn trước khi thử từ khác
        }
    };
    $go(0);
    return $sentences;
}

// Cách 2: tính trước mốc nào còn cắt trọn được tới cuối, rồi chỉ đi vào các mốc đó.
function wordBreakPruned(string $s, array $wordDict): array
{
    $words = array_fill_keys($wordDict, true);
    $maxLen = max(array_map('strlen', $wordDict));
    $n = strlen($s);
    $canFinish = array_fill(0, $n + 1, false);
    $canFinish[$n] = true;
    for ($i = $n - 1; $i >= 0; $i--) {
        for ($end = $i + 1; $end <= min($n, $i + $maxLen); $end++) {
            if ($canFinish[$end] && isset($words[substr($s, $i, $end - $i)])) {
                $canFinish[$i] = true;
                break;
            }
        }
    }
    $sentences = [];
    $picked = [];
    $go = function (int $start) use (&$go, $s, $n, $maxLen, $words, $canFinish, &$sentences, &$picked): void {
        if ($start === $n) {
            $sentences[] = implode(' ', $picked);
            return;
        }
        for ($end = $start + 1; $end <= min($n, $start + $maxLen); $end++) {
            if (!$canFinish[$end]) continue; // nhánh này chắc chắn cụt
            $word = substr($s, $start, $end - $start);
            if (!isset($words[$word])) continue;
            $picked[] = $word;
            $go($end);
            array_pop($picked);
        }
    };
    if ($canFinish[0]) $go(0);
    return $sentences;
}

// Cách 3: DFS có ghi nhớ, mỗi mốc trả về mọi câu cho phần còn lại.
function wordBreakMemo(string $s, array $wordDict): array
{
    $words = array_fill_keys($wordDict, true);
    $memo = [];
    $from = function (int $start) use (&$from, $s, $words, &$memo): array {
        if ($start === strlen($s)) return [''];
        if (array_key_exists($start, $memo)) return $memo[$start]; // [] cũng là một đáp án đã lưu
        $result = [];
        for ($end = $start + 1; $end <= strlen($s); $end++) {
            $word = substr($s, $start, $end - $start);
            if (!isset($words[$word])) continue;
            foreach ($from($end) as $rest) {
                $result[] = $rest === '' ? $word : "$word $rest";
            }
        }
        $memo[$start] = $result;
        return $result;
    };
    return $from(0);
}
```

```rust
// Cách 1: quay lui thuần, thử mọi từ ở đầu phần còn lại.
fn word_break_backtrack(s: &str, word_dict: &[&str]) -> Vec<String> {
    fn go<'a>(s: &'a str, start: usize, words: &HashSet<&str>, picked: &mut Vec<&'a str>, out: &mut Vec<String>) {
        if start == s.len() {
            out.push(picked.join(" "));
            return;
        }
        for end in start + 1..=s.len() {
            let word = &s[start..end];
            if !words.contains(word) {
                continue;
            }
            picked.push(word);
            go(s, end, words, picked, out);
            picked.pop(); // gỡ lựa chọn trước khi thử từ khác
        }
    }
    let words: HashSet<&str> = word_dict.iter().copied().collect();
    let mut out = Vec::new();
    go(s, 0, &words, &mut Vec::new(), &mut out);
    out
}

// Cách 2: tính trước mốc nào còn cắt trọn được tới cuối, rồi chỉ đi vào các mốc đó.
fn word_break_pruned(s: &str, word_dict: &[&str]) -> Vec<String> {
    let words: HashSet<&str> = word_dict.iter().copied().collect();
    let max_len = word_dict.iter().map(|w| w.len()).max().unwrap_or(0);
    let n = s.len();
    let mut can_finish = vec![false; n + 1];
    can_finish[n] = true;
    for i in (0..n).rev() {
        for end in i + 1..=n.min(i + max_len) {
            if can_finish[end] && words.contains(&s[i..end]) {
                can_finish[i] = true;
                break;
            }
        }
    }
    fn go<'a>(
        s: &'a str, start: usize, max_len: usize, words: &HashSet<&str>, can_finish: &[bool],
        picked: &mut Vec<&'a str>, out: &mut Vec<String>,
    ) {
        if start == s.len() {
            out.push(picked.join(" "));
            return;
        }
        for end in start + 1..=s.len().min(start + max_len) {
            if !can_finish[end] || !words.contains(&s[start..end]) {
                continue; // nhánh này chắc chắn cụt
            }
            picked.push(&s[start..end]);
            go(s, end, max_len, words, can_finish, picked, out);
            picked.pop();
        }
    }
    let mut out = Vec::new();
    if can_finish[0] {
        go(s, 0, max_len, &words, &can_finish, &mut Vec::new(), &mut out);
    }
    out
}

// Cách 3: DFS có ghi nhớ, mỗi mốc trả về mọi câu cho phần còn lại.
fn word_break_memo(s: &str, word_dict: &[&str]) -> Vec<String> {
    fn tail(s: &str, start: usize, words: &HashSet<&str>, memo: &mut HashMap<usize, Vec<String>>) -> Vec<String> {
        if start == s.len() {
            return vec![String::new()];
        }
        if let Some(saved) = memo.get(&start) {
            return saved.clone(); // Vec rỗng vẫn là một đáp án đã lưu
        }
        let mut result = Vec::new();
        for end in start + 1..=s.len() {
            let word = &s[start..end];
            if !words.contains(word) {
                continue;
            }
            for rest in tail(s, end, words, memo) {
                result.push(if rest.is_empty() { word.to_string() } else { format!("{word} {rest}") });
            }
        }
        memo.insert(start, result.clone());
        result
    }
    let words: HashSet<&str> = word_dict.iter().copied().collect();
    tail(s, 0, &words, &mut HashMap::new())
}
```

```text
7/7 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- **"Lấy bảng Word Break rồi truy vết một đường là đủ."** Một đường chỉ cho một câu. Bài cần mọi câu, nên phải liệt kê, và chi phí không thể nhỏ hơn kích thước đáp án.
- **"Ghi nhớ làm bài này thành đa thức."** Ghi nhớ tránh tính lại một mốc, nhưng danh sách câu ở mỗi mốc vẫn có thể dài theo cấp số mũ. Thứ được bảo đảm là chi phí tỉ lệ với đáp án, không phải đa thức theo n.
- **Lẫn "chưa tính" với "tính ra rỗng".** Trong Python, `if memo.get(start):` coi `[]` là chưa có, nên mốc cụt bị tính lại mãi. Dùng `if start in memo`. Go cần dạng `saved, seen := memo[start]`; Java so với `null`. Trong PHP, `empty($memo[$start])` lặp lại đúng lỗi của Python; `array_key_exists` thì an toàn.
- **`tail(n)` trả `[]` thay vì `[""]`.** Khi đó mọi câu biến mất, vì không có gì để ghép từ cuối vào. Danh sách chứa một câu rỗng nghĩa là "đã tới cuối, có đúng một cách".
- **Quên gỡ lựa chọn.** Thiếu `picked.pop()` thì các từ của nhánh trước dính sang nhánh sau.
- **Thử mọi `end` tới hết chuỗi.** Đúng nhưng phí: từ dài nhất là 10 ký tự, nên chỉ cần `end ≤ start + L`.
- **Go và Rust với chuỗi:** `s[start:end]` cắt theo byte. Đề chỉ có chữ thường ASCII nên an toàn; với chữ có dấu thì phải cắt theo ký tự.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao kiểm tra trước `canFinish` làm chi phí tỉ lệ với đáp án?
> Mọi lời gọi chỉ xảy ra ở mốc có `canFinish` đúng, nên từ đó luôn còn ít nhất một câu. Mỗi nút trên cây tìm kiếm nằm trên đường của một câu thật, nên số nút không vượt quá số câu nhân độ dài chuỗi.

> [!question]- Ở ca 19 chữ `a` rồi `b`, vì sao ghi nhớ cũng nhanh dù không có bảng `canFinish`?
> Mỗi mốc chỉ được tính một lần và đều ra `[]`. Có khoảng 20 mốc, mỗi mốc thử tối đa 10 từ, nên chỉ vài trăm bước thay vì nửa triệu lời gọi.

> [!question]- `tail(n)` nên trả gì, và vì sao?
> `[""]`: một câu rỗng. Nó cho biết đã tới cuối bằng đúng một cách, để từ cuối cùng được ghép vào. Trả `[]` sẽ xóa mọi câu.

> [!question]- Nếu chỉ cần đếm số câu thì sao?
> Lưu một con số thay vì danh sách: `count[i] = Σ count[end]` qua mọi từ `s[i:end]`. Khi đó chi phí là O(n · L) lần tra từ điển, không phụ thuộc số câu.

## Tham khảo

- [Word Break II (LeetCode 140)](https://leetcode.com/problems/word-break-ii/)
- [Word Break (LeetCode 139)](https://leetcode.com/problems/word-break/)
- [Jeff Erickson, *Algorithms*, chương 2 (quay lui) và 3 (quy hoạch động)](https://jeffe.cs.illinois.edu/teaching/algorithms/book/Algorithms-JeffE.pdf)
