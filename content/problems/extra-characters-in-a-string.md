---
title: "Extra Characters in a String"
description: "Chia chuỗi thành các từ trong từ điển sao cho ít ký tự thừa nhất, bằng quy hoạch động trên hậu tố và một trie để liệt kê từ bắt đầu tại mỗi vị trí."
date: 2026-12-05
tags: [algorithms, neetcode, trie, dynamic-programming, string]
type: problem
level: intermediate
draft: false
lc: 2707
sources:
  - https://leetcode.com/problems/extra-characters-in-a-string/
  - https://github.com/kevin-wayne/algs4/blob/master/src/main/java/edu/princeton/cs/algs4/TrieST.java
---

> [!tldr] Đọc nhanh
> - Gọi `dp[i]` là số ký tự thừa ít nhất của hậu tố `s[i..]`. Tại mỗi vị trí chỉ có hai lựa chọn: bỏ `s[i]` (thừa thêm 1), hoặc khớp một từ `s[i..j]` rồi nhảy tới `j + 1`.
> - Thử tham lam (luôn lấy từ đầu tiên hoặc dài nhất) cho sai. Phải so mọi từ bắt đầu tại `i`, nên đây là bài [[concepts/dp-state|quy hoạch động]].
> - Tra từng chuỗi con trong một [[concepts/hash-set|tập hợp băm]] tốn O(n³) vì mỗi lần cắt chuỗi tốn O(n). Đi trên [[concepts/trie|trie]] từ `i` thì mỗi ký tự là một bước, và dừng ngay khi thiếu cạnh.
> - Gặp một từ chưa phải là dừng: `car` và `cart` có thể đều là từ, và từ ngắn hơn có khi cho kết quả tốt hơn.

> [!info] Bối cảnh
> Bài LeetCode 2707 thuộc [[posts/2026-11-26-neetcode-trie|ga LINK-07: Trie]] trên **tuyến NeetCode: Cấu trúc liên kết**. Ga đó dùng trie để tra từ và cắt tiền tố trên bảng chữ. Ở đây mình ghép trie với quy hoạch động: trie liệt kê nhanh các từ bắt đầu ở một vị trí, còn bảng `dp` nhớ đáp án của từng hậu tố. Bài này họ hàng gần với [[problems/word-break|Word Break]], chỉ đổi câu hỏi "cắt trọn được không" thành "thừa ít nhất bao nhiêu ký tự".

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Hậu tố** `s[i..]` là phần chuỗi từ vị trí `i` đến hết. Hậu tố rỗng ứng với `i = n`.
> - **Quy hoạch động** lưu đáp án của bài con nhỏ hơn để dùng lại thay vì tính lại. Xem [[concepts/dp-state|trạng thái DP]] và [[concepts/memoization|memoization]].
> - **Trie** là cây mà mỗi cạnh mang một ký tự; nút có [[concepts/terminal-marker|dấu hết từ]] nghĩa là đường từ gốc tới đó là một từ trong từ điển.
> - **Tham lam** là luôn chọn phương án trông tốt nhất ở bước hiện tại mà không xét hệ quả về sau.

## Hình dung trước: dán nhãn lên một băng chữ

Mình có một băng giấy in chữ liền nhau và một hộp nhãn, mỗi nhãn che vừa khít một từ. Nhãn không được chồng lên nhau. Chữ nào không bị nhãn che là chữ thừa. Mình muốn dán sao cho còn ít chữ lộ ra nhất.

| Đời thường | Khái niệm |
|---|---|
| Băng chữ in liền | Chuỗi `s` |
| Hộp nhãn, mỗi nhãn một từ | `dictionary` |
| Một chữ không được che | Ký tự thừa |
| Ghi chú "từ chỗ này tới cuối băng, ít nhất còn lộ k chữ" | `dp[i]` |
| Lục hộp nhãn theo từng chữ cái, bỏ ngay khi không nhãn nào khớp | Đi trên trie, [[concepts/trie-prefix-pruning\|cắt theo tiền tố]] |

```mermaid
flowchart TB
  A["Đứng ở chữ thứ i"]
  B["Cách 1: để lộ chữ này<br/>1 + dp[i+1]"]
  C["Cách 2: dán nhãn s[i..j]<br/>dp[j+1]"]
  D["dp[i] = nhỏ nhất<br/>trong các cách"]
  A --> B --> D
  A --> C --> D
```

## Vấn đề: dán nhãn sao cho ít chữ lộ nhất

Cho chuỗi `s` gồm chữ thường, dài từ 1 đến 50, và một từ điển gồm 1 đến 50 từ khác nhau, mỗi từ dài 1 đến 50 chữ thường. Chọn một số đoạn con không chồng nhau của `s`, mỗi đoạn phải là một từ trong từ điển. Trả về số ký tự ít nhất không thuộc đoạn nào. Ví dụ `s = "carts"` với từ điển `["cart", "car", "ts"]`: chia `car | ts` không thừa ký tự nào, còn `cart | s` thừa 1.

Mình từng nghĩ cứ đi từ trái sang, gặp từ nào thì dán từ đó. Với `"abcde"` và từ điển `["ab", "bcde"]`, dán `ab` trước thì `cde` lộ ra, thừa 3. Bỏ `a` rồi dán `bcde` chỉ thừa 1. Chọn ở vị trí này ảnh hưởng tới mọi thứ phía sau, nên phải so mọi khả năng.

## Cơ chế

### Đệ quy vét cạn: O(2ⁿ)

Viết `f(i)` = số ký tự thừa ít nhất của `s[i..]`. Ở vị trí `i`, hoặc bỏ `s[i]`: `1 + f(i + 1)`, hoặc với mỗi `j` mà `s[i..j]` là một từ: `f(j + 1)`. `f(n) = 0`. Gọi đệ quy thẳng thì cùng một `f(k)` được tính lại qua rất nhiều đường. Với `"aaaa…"` và từ điển `["a", "aa"]`, số lời gọi tăng theo hàm mũ của n. Hàm chỉ phụ thuộc vào `i`, nên chỉ có n + 1 đáp án khác nhau: lưu lại là đủ.

### Quy hoạch động với tập hợp băm: O(n³)

Điền `dp` từ phải sang trái, vì `dp[i]` chỉ cần các ô bên phải nó:

```text
dp[n] = 0
dp[i] = min(1 + dp[i+1],  dp[j+1] với mọi j mà s[i..j] thuộc từ điển)
```

Bỏ từ điển vào một tập hợp băm và thử mọi `j` từ `i` tới `n - 1`. Có khoảng n²/2 cặp `(i, j)`, và mỗi cặp phải cắt chuỗi con rồi băm nó, tốn O(j − i). Tổng thời gian O(n³) cộng O(S) để dựng tập, với S là tổng độ dài các từ. Bộ nhớ O(n + S). Với n ≤ 50, n³ chỉ cỡ 10⁵ thao tác, nên cách này qua dễ dàng.

Lấy `"carts"` và từ điển `["cart", "car", "ts"]`, điền từ phải sang:

```mermaid
flowchart TB
  A["dp[5] = 0<br/>hậu tố rỗng"]
  B["dp[4] = 1<br/>s: không có từ, bỏ s"]
  C["dp[3] = 0<br/>ts là từ: dp[5]"]
  D["dp[2] = 1<br/>rts: bỏ r, 1 + dp[3]"]
  E["dp[1] = 2<br/>arts: bỏ a, 1 + dp[2]"]
  F["dp[0] = 0<br/>car: dp[3] = 0<br/>cart: dp[4] = 1"]
  A --> B --> C --> D --> E --> F
```

Ở `dp[0]` có ba ứng viên: bỏ `c` (1 + 2 = 3), dán `car` (0) và dán `cart` (1). Nếu dừng ngay khi thấy `car` hoặc chỉ lấy từ dài nhất là `cart`, mình sẽ lỡ hoặc may mắn đúng. Chỉ có so cả ba mới chắc.

### Quy hoạch động với trie: O(n · L + S)

Cách tập hợp lãng phí ở chỗ: khi `s[i..j]` không còn là tiền tố của từ nào, mọi `j` lớn hơn cũng vô ích, nhưng nó vẫn cắt và băm tiếp. Trie biết điều này sau từng ký tự. Dựng trie cho từ điển, rồi với mỗi `i`, đi từ gốc theo `s[i]`, `s[i+1]`, … :

- thiếu cạnh cho ký tự tiếp theo: dừng vòng `j`, vì không từ nào bắt đầu bằng `s[i..j]` (đây là [[concepts/trie-prefix-pruning|cắt theo tiền tố]] của ga trie);
- tới nút có dấu hết từ: `s[i..j]` là một từ, cập nhật `dp[i]` bằng `dp[j + 1]`, rồi **đi tiếp** để tìm từ dài hơn.

Mỗi bước trên trie là một lần tra con, O(1) với mảng 26 ô. Vòng `j` chạy không quá L bước, với L là độ dài từ dài nhất, nên thời gian là O(n · min(n, L) + S) và bộ nhớ O(n + S) cho bảng `dp` và các nút trie. Trong giới hạn của đề, hai cách đều nhanh như nhau. Khác biệt chỉ lộ ra khi chuỗi dài: bản TypeScript đo trên chuỗi 2 000 ký tự ngẫu nhiên từ `abcd` với 200 từ dài 3–8:

| Cách | Thời gian | Kết quả |
|---|---|---|
| Tập hợp, thử mọi `j` | 1 588 ms | 339 |
| Trie, dừng khi thiếu cạnh | 1 ms | 339 |

Tập hợp tạo và băm khoảng hai triệu chuỗi con, phần lớn dài hàng trăm ký tự. Trie hầu như dừng sau vài ký tự, vì ít khi có từ nào khớp lâu.

## Ví dụ chạy được

[TypeScript](../code/neetcode-extra-characters-in-a-string/solution.ts) · [Python](../code/neetcode-extra-characters-in-a-string/solution.py) · [Go](../code/neetcode-extra-characters-in-a-string/solution.go) · [Java](../code/neetcode-extra-characters-in-a-string/solution.java) · [JavaScript](../code/neetcode-extra-characters-in-a-string/solution.js) · [PHP](../code/neetcode-extra-characters-in-a-string/solution.php) · [Rust](../code/neetcode-extra-characters-in-a-string/solution.rs)

Mỗi file chạy cả hai cách trên bảy ca: chia trọn được, từ nằm giữa rác, không từ nào khớp, ca bẫy tham lam `abcde`, ca `carts` mà từ ngắn thắng từ dài, từ lồng nhau `a`/`aa`, và chuỗi 50 ký tự. Bản TypeScript còn đo hai cách trên chuỗi 2 000 ký tự như bảng ở trên. Dưới đây là phần lời giải; file đầy đủ có thêm các ca kiểm tra.

```ts
function minExtraSet(s: string, dictionary: string[]): number {
  const words = new Set(dictionary)
  const n = s.length
  const dp = new Array<number>(n + 1).fill(0)
  for (let i = n - 1; i >= 0; i--) {
    dp[i] = 1 + dp[i + 1] // bỏ s[i], tính là thừa
    for (let j = i + 1; j <= n; j++) {
      if (words.has(s.slice(i, j))) dp[i] = Math.min(dp[i], dp[j])
    }
  }
  return dp[0]
}

type TrieNode = { children: Map<string, TrieNode>; end: boolean }
const makeNode = (): TrieNode => ({ children: new Map(), end: false })

function minExtraTrie(s: string, dictionary: string[]): number {
  const root = makeNode()
  for (const word of dictionary) {
    let node = root
    for (const ch of word) {
      let next = node.children.get(ch)
      if (!next) node.children.set(ch, (next = makeNode()))
      node = next
    }
    node.end = true
  }
  const n = s.length
  const dp = new Array<number>(n + 1).fill(0)
  for (let i = n - 1; i >= 0; i--) {
    dp[i] = 1 + dp[i + 1]
    let node: TrieNode | undefined = root
    for (let j = i; j < n; j++) {
      node = node.children.get(s[j])
      if (!node) break // không từ nào bắt đầu bằng s[i..j]
      if (node.end) dp[i] = Math.min(dp[i], dp[j + 1])
    }
  }
  return dp[0]
}
```

```python
def min_extra_set(s, dictionary):
    words = set(dictionary)
    n = len(s)
    dp = [0] * (n + 1)
    for i in range(n - 1, -1, -1):
        dp[i] = 1 + dp[i + 1]  # bỏ s[i], tính là thừa
        for j in range(i + 1, n + 1):
            if s[i:j] in words:
                dp[i] = min(dp[i], dp[j])
    return dp[0]


def min_extra_trie(s, dictionary):
    root = {}
    for word in dictionary:
        node = root
        for ch in word:
            node = node.setdefault(ch, {})
        node["$"] = True  # dấu hết từ; "$" không phải chữ thường
    n = len(s)
    dp = [0] * (n + 1)
    for i in range(n - 1, -1, -1):
        dp[i] = 1 + dp[i + 1]
        node = root
        for j in range(i, n):
            node = node.get(s[j])
            if node is None:
                break  # không từ nào bắt đầu bằng s[i..j]
            if "$" in node:
                dp[i] = min(dp[i], dp[j + 1])
    return dp[0]
```

```go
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
```

```java
static int minExtraSet(String s, String[] dictionary) {
    var words = new HashSet<>(Arrays.asList(dictionary));
    int n = s.length();
    int[] dp = new int[n + 1];
    for (int i = n - 1; i >= 0; i--) {
        dp[i] = 1 + dp[i + 1]; // bỏ s[i], tính là thừa
        for (int j = i + 1; j <= n; j++) {
            if (words.contains(s.substring(i, j))) dp[i] = Math.min(dp[i], dp[j]);
        }
    }
    return dp[0];
}

static final class TrieNode {
    final TrieNode[] children = new TrieNode[26];
    boolean end;
}

static int minExtraTrie(String s, String[] dictionary) {
    var root = new TrieNode();
    for (String w : dictionary) {
        var node = root;
        for (char ch : w.toCharArray()) {
            int c = ch - 'a';
            if (node.children[c] == null) node.children[c] = new TrieNode();
            node = node.children[c];
        }
        node.end = true;
    }
    int n = s.length();
    int[] dp = new int[n + 1];
    for (int i = n - 1; i >= 0; i--) {
        dp[i] = 1 + dp[i + 1];
        var node = root;
        for (int j = i; j < n; j++) {
            node = node.children[s.charAt(j) - 'a'];
            if (node == null) break; // không từ nào bắt đầu bằng s[i..j]
            if (node.end) dp[i] = Math.min(dp[i], dp[j + 1]);
        }
    }
    return dp[0];
}
```

```javascript
function minExtraSet(s, dictionary) {
  const words = new Set(dictionary)
  const n = s.length
  const dp = new Array(n + 1).fill(0)
  for (let i = n - 1; i >= 0; i--) {
    dp[i] = 1 + dp[i + 1] // bỏ s[i], tính là thừa
    for (let j = i + 1; j <= n; j++) {
      if (words.has(s.slice(i, j))) dp[i] = Math.min(dp[i], dp[j])
    }
  }
  return dp[0]
}

function minExtraTrie(s, dictionary) {
  const makeNode = () => ({ children: new Map(), end: false })
  const root = makeNode()
  for (const word of dictionary) {
    let node = root
    for (const ch of word) {
      if (!node.children.has(ch)) node.children.set(ch, makeNode())
      node = node.children.get(ch)
    }
    node.end = true
  }
  const n = s.length
  const dp = new Array(n + 1).fill(0)
  for (let i = n - 1; i >= 0; i--) {
    dp[i] = 1 + dp[i + 1]
    let node = root
    for (let j = i; j < n; j++) {
      node = node.children.get(s[j])
      if (!node) break // không từ nào bắt đầu bằng s[i..j]
      if (node.end) dp[i] = Math.min(dp[i], dp[j + 1])
    }
  }
  return dp[0]
}
```

```php
function minExtraSet(string $s, array $dictionary): int {
    $words = array_fill_keys($dictionary, true);
    $n = strlen($s);
    $dp = array_fill(0, $n + 1, 0);
    for ($i = $n - 1; $i >= 0; $i--) {
        $dp[$i] = 1 + $dp[$i + 1]; // bỏ s[i], tính là thừa
        for ($j = $i + 1; $j <= $n; $j++) {
            if (isset($words[substr($s, $i, $j - $i)])) $dp[$i] = min($dp[$i], $dp[$j]);
        }
    }
    return $dp[0];
}

function minExtraTrie(string $s, array $dictionary): int {
    // Mảng lồng nhau làm trie: khóa là ký tự, "$" là dấu hết từ.
    $root = [];
    foreach ($dictionary as $word) {
        $node = &$root;
        foreach (str_split($word) as $ch) {
            $node[$ch] ??= [];
            $node = &$node[$ch];
        }
        $node['$'] = true;
        unset($node); // cắt tham chiếu trước khi dùng lại biến
    }
    $n = strlen($s);
    $dp = array_fill(0, $n + 1, 0);
    for ($i = $n - 1; $i >= 0; $i--) {
        $dp[$i] = 1 + $dp[$i + 1];
        $node = $root;
        for ($j = $i; $j < $n; $j++) {
            if (!isset($node[$s[$j]])) break; // không từ nào bắt đầu bằng s[i..j]
            $node = $node[$s[$j]];
            if (isset($node['$'])) $dp[$i] = min($dp[$i], $dp[$j + 1]);
        }
    }
    return $dp[0];
}
```

```rust
fn min_extra_set(s: &str, dictionary: &[&str]) -> i32 {
    let words: HashSet<&str> = dictionary.iter().copied().collect();
    let n = s.len();
    let mut dp = vec![0; n + 1];
    for i in (0..n).rev() {
        dp[i] = 1 + dp[i + 1]; // bỏ s[i], tính là thừa
        for j in i + 1..=n {
            if words.contains(&s[i..j]) {
                dp[i] = dp[i].min(dp[j]);
            }
        }
    }
    dp[0]
}

// Trie trong một Vec: nút là chỉ số, 0 là gốc, 0 trong children nghĩa là chưa có cạnh.
struct Trie {
    children: Vec<[usize; 26]>,
    end: Vec<bool>,
}

fn min_extra_trie(s: &str, dictionary: &[&str]) -> i32 {
    let mut t = Trie { children: vec![[0; 26]], end: vec![false] };
    for w in dictionary {
        let mut node = 0;
        for b in w.bytes() {
            let c = (b - b'a') as usize;
            if t.children[node][c] == 0 {
                t.children.push([0; 26]);
                t.end.push(false);
                t.children[node][c] = t.children.len() - 1;
            }
            node = t.children[node][c];
        }
        t.end[node] = true;
    }
    let s = s.as_bytes();
    let n = s.len();
    let mut dp = vec![0; n + 1];
    for i in (0..n).rev() {
        dp[i] = 1 + dp[i + 1];
        let mut node = 0;
        for j in i..n {
            node = t.children[node][(s[j] - b'a') as usize];
            if node == 0 {
                break; // không từ nào bắt đầu bằng s[i..j]
            }
            if t.end[node] {
                dp[i] = dp[i].min(dp[j + 1]);
            }
        }
    }
    dp[0]
}
```

```text
7/7 ca đúng
tập hợp: kết quả 339, 1588 ms
trie: kết quả 339, 1 ms
```

Sáu file còn lại chỉ in dòng `7/7 ca đúng`; số đo thời gian chỉ có ở bản TypeScript.

## Hiểu lầm và bẫy hay gặp

- **Tham lam theo từ đầu tiên hoặc từ dài nhất.** `abcde` với `["ab", "bcde"]` phá cách lấy từ đầu tiên; `carts` với `["cart", "car", "ts"]` phá cách lấy từ dài nhất. Phải lấy min trên mọi từ bắt đầu tại `i`.
- **Dừng vòng `j` ngay khi gặp dấu hết từ.** Nút `car` có dấu hết từ nhưng vẫn có cạnh sang `cart`. Chỉ dừng khi **thiếu cạnh**, không phải khi gặp một từ.
- **Quên phương án bỏ ký tự.** Nếu chỉ xét các từ, vị trí không có từ nào sẽ không có giá trị. `dp[i] = 1 + dp[i + 1]` là giá trị khởi đầu luôn hợp lệ.
- **Lệch chỉ số giữa hai cách.** Với tập hợp, `s.slice(i, j)` dùng `j` là chỉ số sau cuối nên lấy `dp[j]`. Với trie, `j` là ký tự vừa đọc nên lấy `dp[j + 1]`.
- **Cắt chuỗi không miễn phí.** `slice`, `substring`, `s[i:j]` và `substr` đều sao chép rồi băm O(độ dài). Riêng Go và Rust lấy lát cắt không sao chép, nhưng băm vẫn đọc hết lát cắt. Giới hạn `j` không quá `i + L` giúp cách tập hợp, nhưng vẫn đọc mọi ứng viên dài tới L.
- **Tham chiếu treo trong PHP.** Bản PHP dựng trie bằng `$node = &$node[$ch]`. Nếu bỏ `unset($node)`, biến `$node` vẫn là tham chiếu tới nút lá của từ cuối. Lệnh `$node = $root` ở vòng quy hoạch động khi đó **ghi đè** nút lá ấy bằng một bản sao của gốc, làm hỏng trie (mình thử: `json_encode` của trie trả `false` vì cấu trúc thành đệ quy). Lúc đọc trie, `$node = $node[$s[$j]]` là gán giá trị, PHP sao chép theo kiểu copy-on-write nên không tốn thêm bộ nhớ.
- **Rust và chỉ số 0.** Bản Rust lưu trie trong `Vec`, dùng 0 vừa là gốc vừa là "chưa có cạnh". Điều này đúng vì không cạnh nào trỏ về gốc.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao điền `dp` từ phải sang trái?
> `dp[i]` dùng `dp[i + 1]` và `dp[j + 1]` với `j ≥ i`, tức chỉ các ô bên phải. Điền từ `n` về 0 thì khi tính `dp[i]` mọi ô cần đã có sẵn.

> [!question]- Nếu từ điển có `"a"` thì đáp án lớn nhất có thể là bao nhiêu với `s = "abab"`?
> Không quá 2: mỗi `a` được che bằng nhãn `a`, chỉ còn hai chữ `b`. Đáp án đúng còn tùy các từ khác trong từ điển.

> [!question]- Khi nào trie không nhanh hơn tập hợp?
> Khi từ điển chứa những từ cho phép đi rất sâu ở mọi vị trí, như `"a"`, `"aa"`, …, `"a"·50` trên chuỗi toàn `a`. Lúc đó trie cũng đi tới L bước ở mỗi `i`. Nó vẫn tránh việc sao chép và băm lại từng chuỗi con.

> [!question]- Bài này khác Word Break ở chỗ nào?
> Word Break hỏi có cắt trọn được không, nên `dp` là đúng/sai và không có lựa chọn bỏ ký tự. Ở đây mỗi ký tự được phép bỏ với giá 1, nên `dp` là số nhỏ nhất và luôn có giá trị.

## Tham khảo

- [Extra Characters in a String (LeetCode 2707)](https://leetcode.com/problems/extra-characters-in-a-string/)
- [Princeton Algorithms · TrieST](https://github.com/kevin-wayne/algs4/blob/master/src/main/java/edu/princeton/cs/algs4/TrieST.java): trie R nhánh với dấu hết từ, cùng cấu trúc mảng 26 ô dùng ở đây.
- [[posts/2026-11-27-neetcode-word-break-lis|Ga DP-04: Cắt chuỗi và dãy con tăng]] cho dạng quy hoạch động theo điểm cắt.
