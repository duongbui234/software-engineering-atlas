---
title: "Verifying an Alien Dictionary"
description: "Kiểm tra một danh sách từ có đúng thứ tự theo một bảng chữ lạ: bảng hạng 26 ô và so từng cặp từ kề nhau tới chữ khác nhau đầu tiên."
date: 2026-12-05
tags: [algorithms, neetcode, graph, topological-sort, string]
type: problem
level: beginner
draft: false
lc: 953
sources:
  - https://leetcode.com/problems/verifying-an-alien-dictionary/
  - https://en.wikipedia.org/wiki/Lexicographic_order
  - https://www.php.net/manual/en/language.operators.comparison.php
---

> [!tldr] Đọc nhanh
> - Có sẵn bảng chữ `order` (26 chữ, mỗi chữ một lần). Hỏi danh sách `words` có xếp đúng theo [[concepts/lexicographic-order|thứ tự từ điển]] dựng trên bảng chữ đó không.
> - Chỉ cần so **từng cặp từ kề nhau**. Thứ tự từ điển có tính bắc cầu, nên mọi cặp kề đúng thì cả danh sách đúng.
> - Mỗi cặp so tới **chữ khác nhau đầu tiên**, tra hạng của hai chữ đó trong một mảng 26 ô. Không có chữ khác nhau thì từ ngắn hơn phải đứng trước: `app` trước `apple` là đúng, `apple` trước `app` là sai.
> - Tổng chi phí O(C) với C là tổng số chữ, bộ nhớ phụ O(1) (mảng 26 ô).

> [!info] Bối cảnh
> Bài LeetCode 953 (Easy) thuộc [[posts/2026-11-26-neetcode-topological-sort|ga GRPH-03: Sắp xếp topo]] trên **tuyến NeetCode: Đồ thị**. Nó là chiều ngược của [[problems/alien-dictionary|Alien Dictionary]]: ở đó mình phải tự rút bảng chữ từ danh sách đã xếp, còn ở đây bảng chữ đã có và mình chỉ kiểm tra danh sách. Bạn chỉ cần biết mảng và vòng lặp.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Bảng chữ** (`order`) là một hoán vị của 26 chữ thường. Chữ đứng trước trong `order` được coi là nhỏ hơn.
> - **Hạng** của một chữ là vị trí của nó trong `order`, từ 0 tới 25.
> - **Tiền tố**: `app` là tiền tố của `apple` vì `apple` bắt đầu bằng đúng `app`.
> - [[concepts/lexicographic-order|Thứ tự từ điển]] là cách so hai từ: tìm vị trí đầu tiên hai từ khác nhau, chữ nào nhỏ hơn thì từ đó nhỏ hơn; nếu một từ hết trước thì từ đó nhỏ hơn.
> - **Bắc cầu**: nếu a ≤ b và b ≤ c thì a ≤ c.

## Hình dung trước: kiểm tra kệ hồ sơ theo bảng mã lạ

Một văn phòng xếp hồ sơ theo bảng chữ riêng của họ, dán trên tường. Mình được nhờ đi dọc kệ xem có tập nào đặt sai chỗ không. Mình không cần so mỗi tập với mọi tập khác: chỉ cần nhìn hai tập đứng cạnh nhau, đối chiếu chữ đầu tiên khác nhau với bảng trên tường.

| Đời thường | Khái niệm |
|---|---|
| Bảng chữ dán trên tường | `order` |
| Số thứ tự của một chữ trên bảng | hạng, mảng `rank` 26 ô |
| Hai tập đứng cạnh nhau trên kệ | cặp từ kề nhau `words[i]`, `words[i + 1]` |
| Chữ đầu tiên khác nhau trên hai nhãn | vị trí `j` đầu tiên mà `a[j] ≠ b[j]` |
| Nhãn "Hợp đồng" đứng trước "Hợp đồng 2" | từ là tiền tố đứng trước, đúng thứ tự |
| Kệ đúng nếu mọi cặp kề nhau đều đúng | tính bắc cầu của [[concepts/lexicographic-order\|thứ tự từ điển]] |

## Vấn đề: danh sách có đúng thứ tự không

Cho từ 1 đến 100 từ, mỗi từ dài 1 đến 20 chữ, chỉ gồm chữ thường tiếng Anh. Chuỗi `order` dài đúng 26 và là một hoán vị của bảng chữ. Trả `true` nếu `words` không giảm theo thứ tự từ điển dựng trên `order`, ngược lại trả `false`. Hai từ bằng nhau đứng cạnh nhau vẫn hợp lệ.

Ví dụ của mình: với bảng chữ đảo ngược `zyx…cba`, danh sách `zoo`, `yak`, `apple` là đúng (z trước y, y trước a). Đổi thành `yak`, `zoo` thì sai. Đề gốc ở [LeetCode 953](https://leetcode.com/problems/verifying-an-alien-dictionary/).

## Cơ chế

### Vì sao chỉ cần cặp kề nhau

Thứ tự từ điển là một thứ tự toàn phần: hai từ bất kỳ so được với nhau, và nó bắc cầu. Nếu `w0 ≤ w1`, `w1 ≤ w2`, …, `w(k−1) ≤ wk` thì nối dây được `w0 ≤ wk`, và mọi cặp `i < j` cũng đúng. Ngược lại, nếu có một cặp kề sai thì danh sách đã sai. Vậy n − 1 phép so là đủ, không cần n² phép so.

Đây cũng là lý do [[problems/alien-dictionary|Alien Dictionary]] chỉ rút luật từ cặp kề: các luật từ cặp xa đã suy được từ cặp gần.

### So một cặp từ

```mermaid
flowchart TB
  A["bỏ qua phần đầu<br/>giống nhau của a, b"]
  B["a hết chữ?<br/>(a là tiền tố của b)"]
  C["cặp này đúng"]
  D["b hết chữ?<br/>(b là tiền tố thật của a)"]
  E["danh sách sai"]
  F["so hạng hai chữ<br/>ở vị trí j"]
  A --> B
  B -- "có" --> C
  B -- "không" --> D
  D -- "có" --> E
  D -- "không" --> F
```

Ở bước cuối, hạng của `a[j]` lớn hơn hạng của `b[j]` thì danh sách sai, nhỏ hơn thì cặp này đúng. Các chữ sau vị trí `j` không còn ảnh hưởng: `ba` và `bc` đã phân thắng thua ở chữ thứ hai, bất kể phần sau dài bao nhiêu.

### Cách 1: dịch sang bảng chữ thường

Đổi mỗi chữ thành chữ thường có cùng hạng: chữ ở vị trí 0 của `order` thành `a`, vị trí 1 thành `b`, và cứ thế. Sau khi dịch, phép so chuỗi có sẵn của ngôn ngữ cho đúng thứ tự lạ, kể cả luật tiền tố. Cách này ngắn và dễ đúng, nhưng tạo một bản sao của mọi từ: O(C) thời gian và O(C) bộ nhớ phụ.

### Cách 2: bảng hạng và so tại chỗ

Dựng `rank[c]` một lần (26 ô), rồi so từng cặp kề theo sơ đồ trên. Mỗi chữ được đọc tối đa hai lần (một lần là chữ của từ trước, một lần là chữ của từ sau), nên thời gian O(C) và bộ nhớ phụ O(1). Với giới hạn của đề, C ≤ 2 000, hai cách đều chạy trong chớp mắt. Không có khác biệt đáng đo; mình chọn cách 2 vì nó nói rõ luật tiền tố thay vì giấu trong thư viện.

### Nối với ga sắp xếp topo

Bảng `order` chính là một [[concepts/topological-sort|thứ tự topo]] đã cho sẵn của 26 chữ. Mỗi cặp từ kề nhau cho ra một [[concepts/precedence-constraint|ràng buộc thứ tự]] "chữ x trước chữ y", và bài này chỉ kiểm từng ràng buộc với bảng có sẵn. Alien Dictionary làm việc ngược lại: gom các ràng buộc đó thành đồ thị rồi chạy Kahn để tìm ra một bảng.

## Ví dụ chạy được

[TypeScript](../code/neetcode-verifying-an-alien-dictionary/solution.ts) · [Python](../code/neetcode-verifying-an-alien-dictionary/solution.py) · [Go](../code/neetcode-verifying-an-alien-dictionary/solution.go) · [Java](../code/neetcode-verifying-an-alien-dictionary/solution.java) · [JavaScript](../code/neetcode-verifying-an-alien-dictionary/solution.js) · [PHP](../code/neetcode-verifying-an-alien-dictionary/solution.php) · [Rust](../code/neetcode-verifying-an-alien-dictionary/solution.rs)

Mỗi file chạy cả hai cách trên tám ca: bảng chữ đảo ngược (một danh sách đúng, một danh sách sai), hai ca tiền tố (`apple` trước `app` và ngược lại), một cặp chỉ khác ở chữ thứ tư so với hai bảng chữ khác nhau, hai từ bằng nhau, và 300 danh sách ngẫu nhiên. Mỗi danh sách ngẫu nhiên được xếp theo một bảng chữ ngẫu nhiên, nên phải được nhận; đảo ngược nó thì phải bị loại, trừ khi mọi từ bằng nhau.

```ts
// Cách 1: đổi mỗi từ sang bảng chữ thường rồi so bằng phép so chuỗi có sẵn.
function isAlienSortedTranslate(words: string[], order: string): boolean {
  const toLatin = new Map<string, string>()
  for (let i = 0; i < 26; i++) toLatin.set(order[i], String.fromCharCode(97 + i))
  const translated = words.map((w) => [...w].map((c) => toLatin.get(c)!).join(""))
  for (let i = 0; i + 1 < translated.length; i++) {
    if (translated[i] > translated[i + 1]) return false
  }
  return true
}

// Cách 2: bảng hạng 26 ô, so từng cặp kề nhau tới chữ khác nhau đầu tiên.
function isAlienSorted(words: string[], order: string): boolean {
  const rank = new Array<number>(26)
  for (let i = 0; i < 26; i++) rank[order.charCodeAt(i) - 97] = i
  for (let i = 0; i + 1 < words.length; i++) {
    const a = words[i]
    const b = words[i + 1]
    let j = 0
    while (j < a.length && j < b.length && a[j] === b[j]) j++
    if (j === a.length) continue // a là tiền tố của b (hoặc bằng b): đúng thứ tự
    if (j === b.length) return false // b là tiền tố thật của a: sai thứ tự
    if (rank[a.charCodeAt(j) - 97] > rank[b.charCodeAt(j) - 97]) return false
  }
  return true
}
```

```python
# Cách 1: đổi mỗi từ sang bảng chữ thường rồi so bằng phép so chuỗi có sẵn.
def is_alien_sorted_translate(words, order):
    table = str.maketrans(order, "abcdefghijklmnopqrstuvwxyz")
    translated = [w.translate(table) for w in words]
    return all(translated[i] <= translated[i + 1] for i in range(len(translated) - 1))


# Cách 2: bảng hạng 26 ô, so từng cặp kề nhau tới chữ khác nhau đầu tiên.
def is_alien_sorted(words, order):
    rank = {c: i for i, c in enumerate(order)}
    for a, b in zip(words, words[1:]):
        j = 0
        while j < len(a) and j < len(b) and a[j] == b[j]:
            j += 1
        if j == len(a):
            continue  # a là tiền tố của b (hoặc bằng b): đúng thứ tự
        if j == len(b):
            return False  # b là tiền tố thật của a: sai thứ tự
        if rank[a[j]] > rank[b[j]]:
            return False
    return True
```

```go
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
```

```java
// Cách 1: đổi mỗi từ sang bảng chữ thường rồi so bằng compareTo có sẵn.
static boolean isAlienSortedTranslate(String[] words, String order) {
    char[] toLatin = new char[26];
    for (int i = 0; i < 26; i++) toLatin[order.charAt(i) - 'a'] = (char) ('a' + i);
    String prev = null;
    for (String w : words) {
        char[] b = w.toCharArray();
        for (int k = 0; k < b.length; k++) b[k] = toLatin[b[k] - 'a'];
        String cur = new String(b);
        if (prev != null && prev.compareTo(cur) > 0) return false;
        prev = cur;
    }
    return true;
}

// Cách 2: bảng hạng 26 ô, so từng cặp kề nhau tới chữ khác nhau đầu tiên.
static boolean isAlienSorted(String[] words, String order) {
    int[] rank = new int[26];
    for (int i = 0; i < 26; i++) rank[order.charAt(i) - 'a'] = i;
    for (int i = 0; i + 1 < words.length; i++) {
        String a = words[i], b = words[i + 1];
        int j = 0;
        while (j < a.length() && j < b.length() && a.charAt(j) == b.charAt(j)) j++;
        if (j == a.length()) continue; // a là tiền tố của b (hoặc bằng b): đúng thứ tự
        if (j == b.length()) return false; // b là tiền tố thật của a: sai thứ tự
        if (rank[a.charAt(j) - 'a'] > rank[b.charAt(j) - 'a']) return false;
    }
    return true;
}
```

```js
// Cách 1: đổi mỗi từ sang bảng chữ thường rồi so bằng phép so chuỗi có sẵn.
function isAlienSortedTranslate(words, order) {
  const toLatin = new Map()
  for (let i = 0; i < 26; i++) toLatin.set(order[i], String.fromCharCode(97 + i))
  const translated = words.map((w) => [...w].map((c) => toLatin.get(c)).join(""))
  for (let i = 0; i + 1 < translated.length; i++) {
    if (translated[i] > translated[i + 1]) return false
  }
  return true
}

// Cách 2: bảng hạng 26 ô, so từng cặp kề nhau tới chữ khác nhau đầu tiên.
function isAlienSorted(words, order) {
  const rank = new Array(26)
  for (let i = 0; i < 26; i++) rank[order.charCodeAt(i) - 97] = i
  for (let i = 0; i + 1 < words.length; i++) {
    const a = words[i]
    const b = words[i + 1]
    let j = 0
    while (j < a.length && j < b.length && a[j] === b[j]) j++
    if (j === a.length) continue // a là tiền tố của b (hoặc bằng b): đúng thứ tự
    if (j === b.length) return false // b là tiền tố thật của a: sai thứ tự
    if (rank[a.charCodeAt(j) - 97] > rank[b.charCodeAt(j) - 97]) return false
  }
  return true
}
```

```php
<?php
// Cách 1: đổi mỗi từ sang bảng chữ thường rồi so bằng strcmp.
function isAlienSortedTranslate(array $words, string $order): bool
{
    $latin = 'abcdefghijklmnopqrstuvwxyz';
    $translated = array_map(fn($w) => strtr($w, $order, $latin), $words);
    for ($i = 0; $i + 1 < count($translated); $i++) {
        // strcmp so từng byte; tránh $a > $b vì PHP so chuỗi số theo giá trị số.
        if (strcmp($translated[$i], $translated[$i + 1]) > 0) return false;
    }
    return true;
}

// Cách 2: bảng hạng 26 ô, so từng cặp kề nhau tới chữ khác nhau đầu tiên.
function isAlienSorted(array $words, string $order): bool
{
    $rank = [];
    for ($i = 0; $i < 26; $i++) $rank[$order[$i]] = $i;
    for ($i = 0; $i + 1 < count($words); $i++) {
        $a = $words[$i];
        $b = $words[$i + 1];
        $la = strlen($a);
        $lb = strlen($b);
        $j = 0;
        while ($j < $la && $j < $lb && $a[$j] === $b[$j]) $j++;
        if ($j === $la) continue; // a là tiền tố của b (hoặc bằng b): đúng thứ tự
        if ($j === $lb) return false; // b là tiền tố thật của a: sai thứ tự
        if ($rank[$a[$j]] > $rank[$b[$j]]) return false;
    }
    return true;
}
```

```rust
// Cách 1: đổi mỗi từ sang bảng chữ thường rồi so Vec<u8> bằng phép so có sẵn.
fn is_alien_sorted_translate(words: &[String], order: &str) -> bool {
    let mut to_latin = [0u8; 26];
    for (i, c) in order.bytes().enumerate() {
        to_latin[(c - b'a') as usize] = b'a' + i as u8;
    }
    let translated: Vec<Vec<u8>> = words
        .iter()
        .map(|w| w.bytes().map(|c| to_latin[(c - b'a') as usize]).collect())
        .collect();
    translated.windows(2).all(|p| p[0] <= p[1])
}

// Cách 2: bảng hạng 26 ô, so từng cặp kề nhau tới chữ khác nhau đầu tiên.
fn is_alien_sorted(words: &[String], order: &str) -> bool {
    let mut rank = [0usize; 26];
    for (i, c) in order.bytes().enumerate() {
        rank[(c - b'a') as usize] = i;
    }
    for pair in words.windows(2) {
        let (a, b) = (pair[0].as_bytes(), pair[1].as_bytes());
        let mut j = 0;
        while j < a.len() && j < b.len() && a[j] == b[j] {
            j += 1;
        }
        if j == a.len() {
            continue; // a là tiền tố của b (hoặc bằng b): đúng thứ tự
        }
        if j == b.len() {
            return false; // b là tiền tố thật của a: sai thứ tự
        }
        if rank[(a[j] - b'a') as usize] > rank[(b[j] - b'a') as usize] {
            return false;
        }
    }
    true
}
```

Cả bảy file in cùng một dòng:

```text
8/8 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- **Chỉ so chữ đầu tiên.** `abcz` và `abcy` giống nhau ba chữ đầu. Phải đi tới chữ khác nhau đầu tiên, không dừng ở vị trí 0.
- **Quên luật tiền tố.** Khi một từ hết chữ trước mà chưa thấy chữ khác nhau, kết quả do độ dài quyết định. Vòng lặp chỉ so chữ sẽ coi `apple`, `app` là đúng, trong khi nó sai.
- **So mọi cặp.** Hai vòng lồng nhau vẫn đúng nhưng tốn O(n²) phép so từ. Bắc cầu cho phép chỉ so cặp kề.
- **Tra `order.indexOf` trong vòng so.** Kết quả vẫn đúng và với 26 chữ chỉ chậm hơn một hằng số, nhưng bảng hạng dựng một lần rõ ý hơn.
- **PHP so chuỗi bằng `<`, `>`.** Khi cả hai chuỗi trông như số, PHP so theo giá trị số: `"10" > "9"` là `true`. Nếu ai đó dịch từ sang chuỗi chữ số rồi so bằng `>`, kết quả sẽ sai. Bản PHP dùng `strcmp`, so từng byte.
- **Phép so chuỗi có sẵn khác nhau giữa các ngôn ngữ.** JavaScript và TypeScript so theo mã UTF-16, Go và Rust so theo byte, Java `compareTo` so theo `char`, Python so theo code point. Với chữ thường tiếng Anh, mọi cách cho cùng kết quả, và cả bốn đều coi tiền tố là nhỏ hơn. Với chữ có dấu hoặc chữ hoa thì không còn như vậy.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao kiểm `n − 1` cặp kề là đủ?
> Thứ tự từ điển bắc cầu. Nếu mọi cặp kề không giảm thì nối chúng lại được `words[i] ≤ words[j]` với mọi `i < j`.

> [!question]- `["hello", "hell"]` với bảng chữ thường cho kết quả gì, và nhánh nào của sơ đồ quyết định?
> `false`. Bốn chữ đầu giống nhau, rồi `hell` hết chữ trong khi `hello` vẫn còn: từ sau là tiền tố thật của từ trước.

> [!question]- Bài này khác Alien Dictionary ở chỗ nào?
> Ở đây bảng chữ cho sẵn, chỉ cần kiểm các ràng buộc từ cặp kề, O(C). Alien Dictionary phải tự dựng đồ thị từ các ràng buộc đó và chạy sắp xếp topo, có thể gặp vòng.

## Tham khảo

- [Verifying an Alien Dictionary (LeetCode 953)](https://leetcode.com/problems/verifying-an-alien-dictionary/)
- [Lexicographic order (Wikipedia)](https://en.wikipedia.org/wiki/Lexicographic_order)
- [PHP: Comparison Operators](https://www.php.net/manual/en/language.operators.comparison.php)
