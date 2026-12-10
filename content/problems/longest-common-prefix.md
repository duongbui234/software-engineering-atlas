---
title: "Longest Common Prefix"
description: "Tìm tiền tố chung dài nhất của một danh sách chuỗi: quét ngang, quét dọc theo cột, sắp xếp, chia để trị, tìm nhị phân trên độ dài và trie, kèm phép đo cho thấy chỗ khác nhau đầu tiên nằm ở đâu quyết định cách nào đọc ít ký tự nhất."
date: 2026-12-11
tags: [algorithms, neetcode, strings]
type: problem
lc: 14
level: beginner
draft: false
sources:
  - https://leetcode.com/problems/longest-common-prefix/
  - https://github.com/python/cpython/blob/main/Lib/genericpath.py
  - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#regionMatches(int,java.lang.String,int,int)
  - https://go.dev/ref/spec#String_types
  - https://doc.rust-lang.org/std/primitive.slice.html#method.get
---

> [!tldr] Đọc nhanh
> - Tiền tố chung dài nhất là đoạn đầu mà **mọi** chuỗi trong danh sách đều có. Nó không thể dài hơn chuỗi ngắn nhất, và nó dừng ở vị trí khác nhau đầu tiên giữa bất kỳ hai chuỗi nào.
> - [[concepts/vertical-scanning|Quét dọc]]: xếp các chuỗi thẳng mép trái, đi từng cột, so ký tự của mọi chuỗi ở cột đó, gặp chỗ khác là dừng ngay. Nó chỉ đọc (L + 1) cột, với L là độ dài đáp án.
> - [[concepts/horizontal-scanning|Quét ngang]] lấy chuỗi đầu làm tiền tố rồi thu hẹp dần qua từng chuỗi. Cùng O(S) ở trường hợp xấu nhất, nhưng nếu chuỗi khác biệt nằm cuối danh sách thì nó đọc gần hết mọi ký tự trước khi biết đáp án rỗng.
> - Ngoài ra còn sắp xếp rồi so chuỗi đầu với chuỗi cuối, chia để trị, tìm nhị phân trên độ dài và trie. Ở giới hạn của đề (200 chuỗi, mỗi chuỗi 200 ký tự) cách nào cũng xong trong vài micro giây; khác biệt chỉ lộ ra khi dữ liệu lớn.
> - Bẫy chính: chuỗi đầu dài hơn một chuỗi khác. Quên kiểm tra "chuỗi này đã hết chưa" thì Java, Python, Go, Rust văng lỗi, còn JavaScript và PHP lặng lẽ trả đúng nhờ may mắn.

> [!info] Bối cảnh
> Bài LeetCode 14, thuộc [[posts/2026-12-11-neetcode-array-string-scans|ga 11: Quét mảng và chuỗi]] trên **tuyến NeetCode: Mảng và chuỗi**. Bài không cần cấu trúc dữ liệu nào ngoài chuỗi và vòng lặp; cái cần học là đọc dữ liệu theo thứ tự nào để dừng sớm nhất. Bạn chỉ cần biết lấy ký tự thứ i của một chuỗi và cắt một đoạn đầu.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Tiền tố** (prefix): một đoạn đầu của chuỗi. `"inter"` là tiền tố của `"internet"`; chuỗi rỗng là tiền tố của mọi chuỗi.
> - **Tiền tố chung dài nhất** (longest common prefix, LCP): tiền tố dài nhất mà mọi chuỗi trong danh sách cùng có.
> - **Vị trí khác nhau đầu tiên** (first mismatch): chỉ số nhỏ nhất mà hai chuỗi có ký tự khác nhau, hoặc một chuỗi đã hết.
> - **Dừng sớm** (early exit): thoát vòng lặp ngay khi đã biết đáp án, không đọc phần còn lại.
> - **S, tổng số ký tự**: cộng độ dài mọi chuỗi. Trường hợp xấu nhất của hầu hết các cách là phải đọc cả S ký tự.
> - **Thứ tự từ điển**: so hai chuỗi từ trái sang, ký tự đầu tiên khác nhau quyết định chuỗi nào đứng trước; chuỗi là tiền tố của chuỗi kia thì đứng trước.
> - [[concepts/trie|Trie]] (cây tiền tố): cây mà mỗi cạnh là một ký tự, các chuỗi có chung đoạn đầu thì đi chung một nhánh.
> - [[concepts/binary-search|Tìm nhị phân]]: chia đôi khoảng tìm kiếm mỗi bước, dùng được khi câu hỏi "đúng hay sai" đổi đúng một lần dọc theo khoảng.

## Hình dung trước: chồng thẻ chữ xếp thẳng mép

Bạn có một chồng thẻ, mỗi thẻ in một từ. Muốn biết mọi thẻ cùng bắt đầu bằng mấy chữ, bạn xếp chúng chồng lệch nhau, thẳng mép trái, rồi đặt một cây thước dọc ở cột đầu tiên và nhìn từ trên xuống. Cột nào mọi thẻ cùng một chữ thì dời thước sang phải một cột. Gặp một thẻ có chữ khác, hoặc một thẻ ngắn đã hết chữ, là xong: phần bên trái thước là đáp án.

Có người làm kiểu khác: lấy thẻ trên cùng, so với thẻ thứ hai và cắt bỏ phần đuôi không khớp, rồi đem phần còn lại so tiếp với thẻ thứ ba. Kiểu đó cũng đúng, nhưng nếu thẻ khác biệt nằm tận dưới đáy thì người đó phải đọc gần hết mọi chữ trên mọi thẻ mới biết.

| Đời thường | Khái niệm |
|---|---|
| Một tấm thẻ in một từ | một chuỗi `strs[j]` |
| Cột thứ i khi xếp thẳng mép trái | chỉ số i của mọi chuỗi |
| Dời thước dọc từng cột, nhìn từ trên xuống | [[concepts/vertical-scanning\|quét dọc]] |
| Cắt đuôi thẻ trên cùng sau mỗi lần so | [[concepts/horizontal-scanning\|quét ngang]] |
| Thẻ ngắn đã hết chữ | `i == len(strs[j])`, phải dừng |
| Xếp thẻ theo ABC rồi chỉ so thẻ đầu với thẻ cuối | [[concepts/sort-then-scan\|sắp xếp rồi quét]] |
| Chia chồng làm đôi, mỗi nửa tự tìm đoạn chung rồi so hai kết quả | chia để trị |
| Cây thư mục, mỗi chữ rẽ một nhánh | [[concepts/trie\|trie]] |

```mermaid
flowchart TB
  A["i = 0"]
  B["i = độ dài<br/>chuỗi đầu?"]
  C["đáp án là<br/>cả chuỗi đầu"]
  D["xét chuỗi kế tiếp s"]
  E["s đã hết<br/>(i = độ dài s)?"]
  F["s[i] khác<br/>chuỗi đầu[i]?"]
  G["đáp án là<br/>i ký tự đầu"]
  H["còn chuỗi<br/>chưa xét ở cột i?"]
  I["i = i + 1"]
  A --> B
  B -- "có" --> C
  B -- "không" --> D --> E
  E -- "có" --> G
  E -- "không" --> F
  F -- "có" --> G
  F -- "không" --> H
  H -- "có" --> D
  H -- "không" --> I --> B
```

## Vấn đề: đoạn đầu mà mọi chuỗi cùng có

Cho một danh sách chuỗi, trả về đoạn đầu dài nhất mà chuỗi nào cũng bắt đầu bằng nó; không có thì trả về chuỗi rỗng. Danh sách có từ 1 tới 200 chuỗi, mỗi chuỗi dài từ 0 tới 200 ký tự, chỉ gồm chữ cái tiếng Anh thường. [Đề gốc LeetCode 14](https://leetcode.com/problems/longest-common-prefix/)

Ví dụ của mình: `["interview", "internet", "interval"]` cho `"inter"`. `["apple", "banana", "cherry"]` cho `""` vì ngay chữ đầu đã khác. `["prefix", "pre", "prepare"]` cho `"pre"`: đáp án bị chặn bởi chuỗi ngắn nhất, dù chuỗi đầu dài hơn.

Mình từng nghĩ bài này chỉ có một cách: lấy chuỗi đầu, so với từng chuỗi còn lại. Hóa ra có tới sáu cách hợp lý, và câu hỏi thú vị là chúng đọc bao nhiêu ký tự. Cách nào cũng phải đọc ít nhất L ký tự của mỗi chuỗi để chắc chắn đáp án dài L; cách tốt là cách không đọc thêm bao nhiêu sau chỗ khác nhau đầu tiên.

Trong cả bài, n là số chuỗi, m là độ dài chuỗi ngắn nhất, L là độ dài đáp án và S là tổng số ký tự.

## Cơ chế

### Cách 1: quét ngang

Giữ một số k, ban đầu là độ dài chuỗi đầu: "tiền tố chung hiện có là k ký tự đầu của chuỗi đầu". Đi qua từng chuỗi còn lại, so từ trái sang tối đa k ký tự, và gán k bằng số ký tự khớp. k chỉ giảm. Khi k về 0 thì dừng luôn.

Thời gian O(S) trong trường hợp xấu nhất, bộ nhớ thêm O(1). Điểm yếu nằm ở thứ tự: nếu 19 999 chuỗi đầu giống hệt nhau và chỉ chuỗi cuối khác ngay chữ đầu, quét ngang vẫn so trọn từng chuỗi với chuỗi đầu trước khi tới chuỗi cuối.

Một biến thể hay gặp là "cắt tiền tố một ký tự rồi hỏi `startsWith` lại". Nó đúng, nhưng mỗi lần cắt lại so từ đầu, nên một chuỗi có thể tốn O(m²) thay vì O(m).

### Cách 2: quét dọc

Đổi thứ tự hai vòng lặp: vòng ngoài là cột i, vòng trong là các chuỗi. Ở cột i, nếu chuỗi nào đã hết (i bằng độ dài của nó) hoặc có ký tự khác chuỗi đầu, trả về i ký tự đầu. Đi hết chuỗi đầu mà không gặp gì thì đáp án là cả chuỗi đầu.

Nó đọc tối đa (L + 1) · n ký tự: L cột khớp, cộng cột cuối nơi phát hiện chỗ khác. Đó là ít nhất có thể theo nghĩa: muốn chắc đáp án dài L, bất kỳ cách nào cũng phải nhìn L ký tự đầu của mọi chuỗi. Bộ nhớ thêm O(1). Mình theo dõi `["interview", "internet", "interval"]`:

```mermaid
flowchart TB
  C0["cột 0 tới 4:<br/>i, n, t, e, r<br/>ba chuỗi khớp"]
  C5["cột 5: v, n, v<br/>internet khác"]
  R["dừng, trả về<br/>5 ký tự: inter"]
  C0 --> C5 --> R
```

Ở cột 5, "interview" có `v` nhưng "internet" có `n`, nên vòng lặp thoát ngay mà không cần nhìn tới "interval".

### Cách 3: sắp xếp rồi so chuỗi đầu với chuỗi cuối

Sắp danh sách theo thứ tự từ điển. Chuỗi đứng đầu và chuỗi đứng cuối là cặp khác nhau nhiều nhất: mọi chuỗi nằm giữa chúng cũng bắt đầu bằng tiền tố chung của cặp đó. Vậy chỉ cần so hai chuỗi này. Đó là ý của [[concepts/sort-then-scan|sắp xếp rồi quét]].

Sắp xếp tốn O(n log n) phép so, mỗi phép so tới m ký tự, nên tổng O(m · n log n), lâu hơn O(S) của hai cách trên. Thật ra không cần sắp cả danh sách: chỉ cần chuỗi nhỏ nhất và lớn nhất, mỗi cái tìm bằng n − 1 phép so. Hàm `os.path.commonprefix` của Python làm đúng như vậy: `min`, `max`, rồi so hai chuỗi đó. Bản Python của mình dùng `min` và `max`; sáu ngôn ngữ còn lại sắp một bản sao để giữ ý "sắp rồi so".

### Cách 4: chia để trị

Tiền tố chung của cả danh sách bằng tiền tố chung của (tiền tố chung nửa trái) và (tiền tố chung nửa phải). Đệ quy tới khi đoạn chỉ còn một chuỗi. Thời gian O(S) vì mỗi ký tự được đọc ở một số lần so có giới hạn, bộ nhớ O(m log n) cho các chuỗi trung gian trên ngăn xếp đệ quy. Cách này không nhanh hơn quét dọc trên một máy, nhưng hai nửa độc lập nên chia được cho nhiều luồng.

### Cách 5: tìm nhị phân trên độ dài

Câu "mọi chuỗi có chung L ký tự đầu" đúng với L = 0, đúng tới đáp án, rồi sai mãi với mọi L lớn hơn. Câu hỏi đúng/sai đổi đúng một lần như vậy là chỗ [[concepts/binary-search|tìm nhị phân]] dùng được: tìm L lớn nhất trong [0, m] làm câu đó đúng. Mỗi lần thử tốn O(n · L) so ký tự, có O(log m) lần thử, nên O(S log m) trong trường hợp xấu nhất. Nó tệ hơn quét dọc vì đọc lại phần đầu của mọi chuỗi ở mỗi lần thử; mình viết nó để thấy tìm nhị phân dùng được trên đáp án chứ không chỉ trên mảng.

### Cách 6: trie

Chèn mọi chuỗi vào một [[concepts/trie|trie]], đánh dấu nút nơi một chuỗi kết thúc. Tiền tố chung là con đường từ gốc đi xuống chừng nào nút hiện tại có đúng một con và chưa có chuỗi nào kết thúc ở đó. Thời gian O(S), nhưng bộ nhớ cũng O(S) nút. Chỉ đáng dùng khi cùng một tập chuỗi phải trả lời nhiều câu hỏi, ví dụ "tiền tố chung của tập này với một chuỗi mới".

### So sánh

| Cách | Thời gian | Bộ nhớ thêm | Đọc ít khi nào |
|---|---|---|---|
| quét ngang | O(S) | O(1) | chuỗi khác biệt nằm sớm trong danh sách |
| quét dọc | O(n · (L + 1)), tối đa O(S) | O(1) | luôn dừng ngay ở cột khác nhau đầu tiên |
| sắp xếp | O(m · n log n) | O(n) cho bản sao | các chuỗi khác nhau sớm nên mỗi phép so ngắn |
| chia để trị | O(S) | O(m log n) | không có lợi thế trên một luồng |
| tìm nhị phân trên L | O(S log m) | O(1) | không có lợi thế, chỉ là bài tập tư duy |
| trie | O(S) | O(S) nút | cần hỏi nhiều lần trên cùng tập chuỗi |

Phép đo trong file TypeScript dùng 20 000 chuỗi dài 1000 ký tự, mỗi cách chạy nháp một lần trước khi đo (trie không đo vì nó sẽ tạo 2 · 10⁷ nút):

| Dữ liệu | quét ngang | quét dọc | sắp xếp | chia để trị | tìm nhị phân |
|---|---|---|---|---|---|
| 19 999 chuỗi giống hệt, chuỗi cuối khác ở ký tự đầu | 47,2 ms | 0,2 ms | 1,6 ms | 46,0 ms | 46,9 ms |
| 20 000 chuỗi chung `"ab"`, phần sau ngẫu nhiên | 0,3 ms | 0,2 ms | 6,7 ms | 0,4 ms | 0,7 ms |

Dòng đầu là chỗ quét dọc thắng: nó thấy chỗ khác ở cột 0 sau 20 000 lần so, còn quét ngang, chia để trị và tìm nhị phân đều đọc khoảng 2 · 10⁷ ký tự. Sắp xếp nhanh bất ngờ ở dòng này vì hai lẽ: các chuỗi đã theo thứ tự nên TimSort của V8 chỉ so n − 1 lần, và phép so chuỗi chạy trong mã C++ của V8 chứ không phải vòng lặp JavaScript. Dòng hai thì mọi cách dừng sau 3 cột, trừ sắp xếp vẫn phải làm cỡ n log n phép so. Số ms dao động giữa các lần chạy; mình chỉ đọc tỉ lệ. Còn ở giới hạn của đề (tối đa 4 · 10⁴ ký tự), sáu cách đều xong gần như tức thì.

## Ví dụ chạy được

Mỗi file chạy sáu cách trên 8 ca viết tay và 12 ca sinh ngẫu nhiên, so từng kết quả với một đáp án mẫu viết thật ngây thơ (thử mọi độ dài từ chuỗi ngắn nhất trở xuống bằng `startsWith` có sẵn). Ca viết tay gồm danh sách một chuỗi, chuỗi rỗng ở đầu và ở giữa, chuỗi đầu dài hơn đáp án, ba chuỗi giống hệt. Ca ngẫu nhiên dùng bảng chữ nhỏ (`a`, `b`, `c`) để các chuỗi hay trùng nhau một đoạn dài.

[TypeScript](../code/neetcode-longest-common-prefix/solution.ts) · [Python](../code/neetcode-longest-common-prefix/solution.py) · [Go](../code/neetcode-longest-common-prefix/solution.go) · [Java](../code/neetcode-longest-common-prefix/solution.java) · [JavaScript](../code/neetcode-longest-common-prefix/solution.js) · [PHP](../code/neetcode-longest-common-prefix/solution.php) · [Rust](../code/neetcode-longest-common-prefix/solution.rs)

```ts
// Cách 1, quét ngang: giữ độ dài k của tiền tố chung, đi qua từng chuỗi và thu hẹp k.
function horizontal(strs: string[]): string {
  const first = strs[0];
  let k = first.length;
  for (let j = 1; j < strs.length && k > 0; j++) {
    const s = strs[j];
    let i = 0;
    while (i < k && i < s.length && s[i] === first[i]) i++;
    k = i;
  }
  return first.slice(0, k);
}

// Cách 2, quét dọc: đi từng cột i, so ký tự cột i của mọi chuỗi, dừng ở chỗ khác đầu tiên.
function vertical(strs: string[]): string {
  const first = strs[0];
  for (let i = 0; i < first.length; i++) {
    const c = first[i];
    for (let j = 1; j < strs.length; j++) {
      // i === độ dài: chuỗi j đã hết, không đọc ra ngoài chuỗi.
      if (i === strs[j].length || strs[j][i] !== c) return first.slice(0, i);
    }
  }
  return first;
}

function commonOfTwo(a: string, b: string): string {
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  return a.slice(0, i);
}

// Cách 3, sắp xếp: sau khi sắp theo thứ tự từ điển, chuỗi đầu và chuỗi cuối khác nhau nhiều nhất.
function bySorting(strs: string[]): string {
  const sorted = [...strs].sort(); // sort() mặc định so theo đơn vị mã UTF-16
  return commonOfTwo(sorted[0], sorted[sorted.length - 1]);
}

// Cách 4, chia để trị: tiền tố chung của cả đoạn = tiền tố chung của hai nửa.
function divideConquer(strs: string[], lo = 0, hi = strs.length - 1): string {
  if (lo === hi) return strs[lo];
  const mid = (lo + hi) >> 1;
  return commonOfTwo(divideConquer(strs, lo, mid), divideConquer(strs, mid + 1, hi));
}

// Cách 5, tìm nhị phân trên độ dài L: "mọi chuỗi có chung L ký tự đầu" đúng tới một điểm rồi sai mãi.
function allSharePrefix(strs: string[], len: number): boolean {
  const first = strs[0];
  for (const s of strs) {
    for (let i = 0; i < len; i++) if (s[i] !== first[i]) return false;
  }
  return true;
}

function binarySearch(strs: string[]): string {
  let hi = Infinity;
  for (const s of strs) hi = Math.min(hi, s.length); // độ dài chuỗi ngắn nhất
  let lo = 0; // đáp án luôn nằm trong [lo, hi]
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (allSharePrefix(strs, mid)) lo = mid;
    else hi = mid - 1;
  }
  return strs[0].slice(0, lo);
}

// Cách 6, trie: chèn mọi chuỗi, rồi đi từ gốc khi nút chỉ có một con và chưa là cuối chuỗi nào.
type TrieNode = { next: Map<string, TrieNode>; end: boolean };

function byTrie(strs: string[]): string {
  const root: TrieNode = { next: new Map(), end: false };
  for (const s of strs) {
    let node = root;
    for (const c of s) {
      let child = node.next.get(c);
      if (!child) {
        child = { next: new Map(), end: false };
        node.next.set(c, child);
      }
      node = child;
    }
    node.end = true;
  }
  let out = "";
  let node = root;
  while (!node.end && node.next.size === 1) {
    const [c, child] = node.next.entries().next().value!;
    out += c;
    node = child;
  }
  return out;
}
```

```python
# Cách 1, quét ngang: giữ độ dài k của tiền tố chung, đi qua từng chuỗi và thu hẹp k.
def horizontal(strs: list[str]) -> str:
    first = strs[0]
    k = len(first)
    for s in strs[1:]:
        if k == 0:
            break
        i = 0
        while i < k and i < len(s) and s[i] == first[i]:
            i += 1
        k = i
    return first[:k]


# Cách 2, quét dọc: đi từng cột i, so ký tự cột i của mọi chuỗi, dừng ở chỗ khác đầu tiên.
def vertical(strs: list[str]) -> str:
    first = strs[0]
    for i, c in enumerate(first):
        for s in strs[1:]:
            # i == len(s): chuỗi s đã hết, không đọc ra ngoài chuỗi.
            if i == len(s) or s[i] != c:
                return first[:i]
    return first


def common_of_two(a: str, b: str) -> str:
    i = 0
    while i < len(a) and i < len(b) and a[i] == b[i]:
        i += 1
    return a[:i]


# Cách 3, sắp xếp: sau khi sắp theo thứ tự từ điển, chuỗi đầu và chuỗi cuối khác nhau nhiều nhất.
def by_sorting(strs: list[str]) -> str:
    # min và max cho đúng hai chuỗi đó mà không cần sắp cả danh sách.
    return common_of_two(min(strs), max(strs))


# Cách 4, chia để trị: tiền tố chung của cả đoạn = tiền tố chung của hai nửa.
def divide_conquer(strs: list[str], lo: int = 0, hi: int | None = None) -> str:
    if hi is None:
        hi = len(strs) - 1
    if lo == hi:
        return strs[lo]
    mid = (lo + hi) // 2
    return common_of_two(divide_conquer(strs, lo, mid), divide_conquer(strs, mid + 1, hi))


# Cách 5, tìm nhị phân trên độ dài L: "mọi chuỗi có chung L ký tự đầu" đúng tới một điểm rồi sai mãi.
def all_share_prefix(strs: list[str], length: int) -> bool:
    p = strs[0][:length]
    return all(s.startswith(p) for s in strs)


def binary_search(strs: list[str]) -> str:
    lo, hi = 0, min(len(s) for s in strs)  # đáp án luôn nằm trong [lo, hi]
    while lo < hi:
        mid = (lo + hi + 1) // 2
        if all_share_prefix(strs, mid):
            lo = mid
        else:
            hi = mid - 1
    return strs[0][:lo]


# Cách 6, trie: chèn mọi chuỗi, rồi đi từ gốc khi nút chỉ có một con và chưa là cuối chuỗi nào.
def by_trie(strs: list[str]) -> str:
    END = "$"  # khóa đánh dấu "có chuỗi kết thúc ở đây"; chuỗi chỉ có chữ thường nên không trùng
    root: dict = {}
    for s in strs:
        node = root
        for c in s:
            node = node.setdefault(c, {})
        node[END] = True
    out = []
    node = root
    while len(node) == 1 and END not in node:
        (c, child), = node.items()
        out.append(c)
        node = child
    return "".join(out)
```

```go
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
```

```java
// Cách 1, quét ngang: giữ độ dài k của tiền tố chung, đi qua từng chuỗi và thu hẹp k.
static String horizontal(String[] strs) {
    String first = strs[0];
    int k = first.length();
    for (int j = 1; j < strs.length && k > 0; j++) {
        String s = strs[j];
        int i = 0;
        while (i < k && i < s.length() && s.charAt(i) == first.charAt(i)) i++;
        k = i;
    }
    return first.substring(0, k);
}

// Cách 2, quét dọc: đi từng cột i, so ký tự cột i của mọi chuỗi, dừng ở chỗ khác đầu tiên.
static String vertical(String[] strs) {
    String first = strs[0];
    for (int i = 0; i < first.length(); i++) {
        char c = first.charAt(i);
        for (int j = 1; j < strs.length; j++) {
            // i == length(): chuỗi j đã hết, gọi charAt(i) sẽ ném StringIndexOutOfBoundsException.
            if (i == strs[j].length() || strs[j].charAt(i) != c) return first.substring(0, i);
        }
    }
    return first;
}

static String commonOfTwo(String a, String b) {
    int i = 0;
    while (i < a.length() && i < b.length() && a.charAt(i) == b.charAt(i)) i++;
    return a.substring(0, i);
}

// Cách 3, sắp xếp: sau khi sắp theo thứ tự từ điển, chuỗi đầu và chuỗi cuối khác nhau nhiều nhất.
static String bySorting(String[] strs) {
    String[] sorted = strs.clone(); // sắp bản sao, không đụng vào đầu vào
    Arrays.sort(sorted);
    return commonOfTwo(sorted[0], sorted[sorted.length - 1]);
}

// Cách 4, chia để trị: tiền tố chung của cả đoạn = tiền tố chung của hai nửa.
static String divideConquer(String[] strs, int lo, int hi) {
    if (lo == hi) return strs[lo];
    int mid = (lo + hi) >>> 1;
    return commonOfTwo(divideConquer(strs, lo, mid), divideConquer(strs, mid + 1, hi));
}

// Cách 5, tìm nhị phân trên độ dài L: "mọi chuỗi có chung L ký tự đầu" đúng tới một điểm rồi sai mãi.
static String binarySearch(String[] strs) {
    int hi = Integer.MAX_VALUE;
    for (String s : strs) hi = Math.min(hi, s.length()); // độ dài chuỗi ngắn nhất
    int lo = 0; // đáp án luôn nằm trong [lo, hi]
    while (lo < hi) {
        int mid = (lo + hi + 1) >>> 1;
        boolean all = true;
        // regionMatches so tại chỗ, không tạo chuỗi con mới như substring.
        for (String s : strs) {
            if (!s.regionMatches(0, strs[0], 0, mid)) { all = false; break; }
        }
        if (all) lo = mid; else hi = mid - 1;
    }
    return strs[0].substring(0, lo);
}

// Cách 6, trie: chèn mọi chuỗi, rồi đi từ gốc khi nút chỉ có một con và chưa là cuối chuỗi nào.
static class TrieNode {
    TrieNode[] next = new TrieNode[26];
    int count; // số con khác null
    boolean end;
}

static String byTrie(String[] strs) {
    TrieNode root = new TrieNode();
    for (String s : strs) {
        TrieNode node = root;
        for (int i = 0; i < s.length(); i++) {
            int c = s.charAt(i) - 'a';
            if (node.next[c] == null) { node.next[c] = new TrieNode(); node.count++; }
            node = node.next[c];
        }
        node.end = true;
    }
    StringBuilder out = new StringBuilder();
    TrieNode node = root;
    while (!node.end && node.count == 1) {
        for (int c = 0; c < 26; c++) {
            if (node.next[c] != null) { out.append((char) ('a' + c)); node = node.next[c]; break; }
        }
    }
    return out.toString();
}
```

```js
// Cách 1, quét ngang: giữ độ dài k của tiền tố chung, đi qua từng chuỗi và thu hẹp k.
function horizontal(strs) {
  const first = strs[0];
  let k = first.length;
  for (let j = 1; j < strs.length && k > 0; j++) {
    const s = strs[j];
    let i = 0;
    while (i < k && i < s.length && s[i] === first[i]) i++;
    k = i;
  }
  return first.slice(0, k);
}

// Cách 2, quét dọc: đi từng cột i, so ký tự cột i của mọi chuỗi, dừng ở chỗ khác đầu tiên.
function vertical(strs) {
  const first = strs[0];
  for (let i = 0; i < first.length; i++) {
    const c = first[i];
    for (let j = 1; j < strs.length; j++) {
      // i === độ dài: chuỗi j đã hết, không đọc ra ngoài chuỗi.
      if (i === strs[j].length || strs[j][i] !== c) return first.slice(0, i);
    }
  }
  return first;
}

function commonOfTwo(a, b) {
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  return a.slice(0, i);
}

// Cách 3, sắp xếp: sau khi sắp theo thứ tự từ điển, chuỗi đầu và chuỗi cuối khác nhau nhiều nhất.
function bySorting(strs) {
  const sorted = [...strs].sort(); // sort() mặc định so theo đơn vị mã UTF-16
  return commonOfTwo(sorted[0], sorted[sorted.length - 1]);
}

// Cách 4, chia để trị: tiền tố chung của cả đoạn = tiền tố chung của hai nửa.
function divideConquer(strs, lo = 0, hi = strs.length - 1) {
  if (lo === hi) return strs[lo];
  const mid = (lo + hi) >> 1;
  return commonOfTwo(divideConquer(strs, lo, mid), divideConquer(strs, mid + 1, hi));
}

// Cách 5, tìm nhị phân trên độ dài L: "mọi chuỗi có chung L ký tự đầu" đúng tới một điểm rồi sai mãi.
function allSharePrefix(strs, len) {
  const first = strs[0];
  for (const s of strs) {
    for (let i = 0; i < len; i++) if (s[i] !== first[i]) return false;
  }
  return true;
}

function binarySearch(strs) {
  let hi = Infinity;
  for (const s of strs) hi = Math.min(hi, s.length); // độ dài chuỗi ngắn nhất
  let lo = 0; // đáp án luôn nằm trong [lo, hi]
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (allSharePrefix(strs, mid)) lo = mid;
    else hi = mid - 1;
  }
  return strs[0].slice(0, lo);
}

// Cách 6, trie: chèn mọi chuỗi, rồi đi từ gốc khi nút chỉ có một con và chưa là cuối chuỗi nào.
function byTrie(strs) {
  const root = { next: new Map(), end: false };
  for (const s of strs) {
    let node = root;
    for (const c of s) {
      let child = node.next.get(c);
      if (!child) {
        child = { next: new Map(), end: false };
        node.next.set(c, child);
      }
      node = child;
    }
    node.end = true;
  }
  let out = "";
  let node = root;
  while (!node.end && node.next.size === 1) {
    const [c, child] = node.next.entries().next().value;
    out += c;
    node = child;
  }
  return out;
}
```

```php
// Cách 1, quét ngang: giữ độ dài k của tiền tố chung, đi qua từng chuỗi và thu hẹp k.
function horizontal(array $strs): string {
    $first = $strs[0];
    $k = strlen($first);
    for ($j = 1; $j < count($strs) && $k > 0; $j++) {
        $s = $strs[$j];
        $i = 0;
        while ($i < $k && $i < strlen($s) && $s[$i] === $first[$i]) $i++;
        $k = $i;
    }
    return substr($first, 0, $k);
}

// Cách 2, quét dọc: đi từng cột i, so ký tự cột i của mọi chuỗi, dừng ở chỗ khác đầu tiên.
function vertical(array $strs): string {
    $first = $strs[0];
    $n = strlen($first);
    for ($i = 0; $i < $n; $i++) {
        for ($j = 1; $j < count($strs); $j++) {
            // $i === strlen: chuỗi j đã hết; đọc $s[$i] lúc đó chỉ cho cảnh báo và chuỗi rỗng.
            if ($i === strlen($strs[$j]) || $strs[$j][$i] !== $first[$i]) return substr($first, 0, $i);
        }
    }
    return $first;
}

function commonOfTwo(string $a, string $b): string {
    $i = 0;
    $n = min(strlen($a), strlen($b));
    while ($i < $n && $a[$i] === $b[$i]) $i++;
    return substr($a, 0, $i);
}

// Cách 3, sắp xếp: sau khi sắp theo thứ tự từ điển, chuỗi đầu và chuỗi cuối khác nhau nhiều nhất.
function bySorting(array $strs): string {
    sort($strs, SORT_STRING); // mảng PHP truyền theo giá trị: đây là bản sao. SORT_STRING để "10" không bị so như số
    return commonOfTwo($strs[0], $strs[count($strs) - 1]);
}

// Cách 4, chia để trị: tiền tố chung của cả đoạn = tiền tố chung của hai nửa.
function divideConquer(array $strs, int $lo, int $hi): string {
    if ($lo === $hi) return $strs[$lo];
    $mid = intdiv($lo + $hi, 2);
    return commonOfTwo(divideConquer($strs, $lo, $mid), divideConquer($strs, $mid + 1, $hi));
}

// Cách 5, tìm nhị phân trên độ dài L: "mọi chuỗi có chung L ký tự đầu" đúng tới một điểm rồi sai mãi.
function binarySearch(array $strs): string {
    $hi = min(array_map('strlen', $strs)); // độ dài chuỗi ngắn nhất
    $lo = 0; // đáp án luôn nằm trong [lo, hi]
    while ($lo < $hi) {
        $mid = intdiv($lo + $hi + 1, 2);
        $all = true;
        foreach ($strs as $s) {
            // strncmp so mid byte đầu, không tạo chuỗi con
            if (strncmp($s, $strs[0], $mid) !== 0) { $all = false; break; }
        }
        if ($all) $lo = $mid; else $hi = $mid - 1;
    }
    return substr($strs[0], 0, $lo);
}

// Cách 6, trie: chèn mọi chuỗi, rồi đi từ gốc khi nút chỉ có một con và chưa là cuối chuỗi nào.
// Nút là mảng [ký tự => chỉ số nút con]; $end[nút] = true nếu có chuỗi kết thúc ở đó.
function byTrie(array $strs): string {
    $next = [[]];
    $end = [false];
    foreach ($strs as $s) {
        $node = 0;
        for ($i = 0; $i < strlen($s); $i++) {
            $c = $s[$i];
            if (!isset($next[$node][$c])) {
                $next[] = [];
                $end[] = false;
                $next[$node][$c] = count($next) - 1;
            }
            $node = $next[$node][$c];
        }
        $end[$node] = true;
    }
    $out = '';
    $node = 0;
    while (!$end[$node] && count($next[$node]) === 1) {
        $c = array_key_first($next[$node]);
        $out .= $c;
        $node = $next[$node][$c];
    }
    return $out;
}
```

```rust
// Cách 1, quét ngang: giữ độ dài k của tiền tố chung, đi qua từng chuỗi và thu hẹp k.
fn horizontal(strs: &[String]) -> String {
    let first = strs[0].as_bytes();
    let mut k = first.len();
    for s in &strs[1..] {
        let s = s.as_bytes();
        let mut i = 0;
        while i < k && i < s.len() && s[i] == first[i] {
            i += 1;
        }
        k = i;
    }
    strs[0][..k].to_string() // cắt theo byte: an toàn vì đầu vào chỉ có chữ ASCII
}

// Cách 2, quét dọc: đi từng cột i, so ký tự cột i của mọi chuỗi, dừng ở chỗ khác đầu tiên.
fn vertical(strs: &[String]) -> String {
    let first = strs[0].as_bytes();
    for i in 0..first.len() {
        for s in &strs[1..] {
            // s.get(i) trả về None khi chuỗi đã hết, thay vì panic như s[i].
            if s.as_bytes().get(i) != Some(&first[i]) {
                return strs[0][..i].to_string();
            }
        }
    }
    strs[0].clone()
}

fn common_of_two(a: &str, b: &str) -> String {
    let n = a.bytes().zip(b.bytes()).take_while(|(x, y)| x == y).count();
    a[..n].to_string()
}

// Cách 3, sắp xếp: sau khi sắp theo thứ tự từ điển, chuỗi đầu và chuỗi cuối khác nhau nhiều nhất.
fn by_sorting(strs: &[String]) -> String {
    let mut sorted: Vec<&String> = strs.iter().collect(); // sắp các tham chiếu, không chép chuỗi
    sorted.sort();
    common_of_two(sorted[0], sorted[sorted.len() - 1])
}

// Cách 4, chia để trị: tiền tố chung của cả đoạn = tiền tố chung của hai nửa.
fn divide_conquer(strs: &[String]) -> String {
    if strs.len() == 1 {
        return strs[0].clone();
    }
    let (left, right) = strs.split_at(strs.len() / 2);
    common_of_two(&divide_conquer(left), &divide_conquer(right))
}

// Cách 5, tìm nhị phân trên độ dài L: "mọi chuỗi có chung L ký tự đầu" đúng tới một điểm rồi sai mãi.
fn binary_search(strs: &[String]) -> String {
    let mut hi = strs.iter().map(|s| s.len()).min().unwrap(); // độ dài chuỗi ngắn nhất
    let mut lo = 0; // đáp án luôn nằm trong [lo, hi]
    while lo < hi {
        let mid = (lo + hi + 1) / 2;
        let p = &strs[0].as_bytes()[..mid];
        if strs.iter().all(|s| s.as_bytes().starts_with(p)) {
            lo = mid;
        } else {
            hi = mid - 1;
        }
    }
    strs[0][..lo].to_string()
}

// Cách 6, trie: chèn mọi chuỗi, rồi đi từ gốc khi nút chỉ có một con và chưa là cuối chuỗi nào.
// Các nút nằm trong một Vec; con là chỉ số trong Vec, 0 nghĩa là chưa có (nút 0 là gốc).
struct Trie {
    next: Vec<[usize; 26]>,
    count: Vec<usize>,
    end: Vec<bool>,
}

fn by_trie(strs: &[String]) -> String {
    let mut t = Trie { next: vec![[0; 26]], count: vec![0], end: vec![false] };
    for s in strs {
        let mut node = 0;
        for b in s.bytes() {
            let c = (b - b'a') as usize;
            if t.next[node][c] == 0 {
                t.next.push([0; 26]);
                t.count.push(0);
                t.end.push(false);
                t.next[node][c] = t.next.len() - 1;
                t.count[node] += 1;
            }
            node = t.next[node][c];
        }
        t.end[node] = true;
    }
    let mut out = String::new();
    let mut node = 0;
    while !t.end[node] && t.count[node] == 1 {
        let c = t.next[node].iter().position(|&x| x != 0).unwrap();
        out.push((b'a' + c as u8) as char);
        node = t.next[node][c];
    }
    out
}
```

```text
$ node solution.ts
19 999 chuỗi giống hệt, chuỗi cuối khác ở ký tự đầu: quét ngang 47.2 ms; quét dọc 0.2 ms; sắp xếp 1.6 ms; chia để trị 46.0 ms; tìm nhị phân 46.9 ms
20 000 chuỗi chung "ab", phần sau ngẫu nhiên: quét ngang 0.3 ms; quét dọc 0.2 ms; sắp xếp 6.7 ms; chia để trị 0.4 ms; tìm nhị phân 0.7 ms
20/20 ca đúng
```

Bản JavaScript in cùng ba dòng (số ms đổi theo lần chạy). Python, Go, Java, PHP và Rust không đo, chỉ in `20/20 ca đúng`.

## Hiểu lầm và bẫy hay gặp

- **Đọc ra ngoài chuỗi ngắn hơn.** Với `["prefix", "pre", "prepare"]`, quét dọc bỏ điều kiện "chuỗi này đã hết" sẽ hỏi ký tự thứ 3 của `"pre"`. Mình thử bản thiếu kiểm tra đó: Java ném `StringIndexOutOfBoundsException`, Python ném `IndexError`, Go và Rust panic. JavaScript trả về `undefined`, khác `"f"`, nên vẫn ra `"pre"`; PHP in cảnh báo "Uninitialized string offset" rồi cũng ra `"pre"`. Hai ngôn ngữ đó đúng nhờ may mắn, đừng dựa vào nó.
- **Quên chuỗi rỗng.** `["", "abc"]` phải trả về `""`. Quét ngang và quét dọc tự xử lý vì vòng lặp không chạy lần nào; trie phải đánh dấu "có chuỗi kết thúc ở gốc", nếu không nó sẽ đi xuống nhánh của `"abc"`.
- **Danh sách chỉ có một chuỗi.** Đáp án là chính chuỗi đó. Bản sắp xếp vẫn đúng vì chuỗi đầu và chuỗi cuối là một; bản tìm nhị phân phải lấy hi = độ dài chuỗi ngắn nhất, không phải 0.
- **Nghĩ sắp xếp là cách nhanh nhất.** Nó tốn O(m · n log n) và phải chép danh sách. Chỉ cần `min` và `max`, hoặc tốt hơn là quét dọc.
- **"Ký tự thứ i" không giống nhau giữa các ngôn ngữ.** `s[i]` trong JavaScript và `charAt(i)` trong Java là một đơn vị mã UTF-16; `s[i]` trong Go và `as_bytes()[i]` trong Rust là một byte UTF-8; `s[i]` trong Python là một code point; PHP `$s[$i]` là một byte. Đề chỉ có chữ thường tiếng Anh nên mọi cách đều khớp. Với `"é"` hay emoji, cắt theo byte có thể cắt giữa một ký tự: Rust panic khi cắt `&s[..k]` không đúng biên ký tự.
- **Go: `strings.HasPrefix` trong vòng lặp thu hẹp.** Gọi `HasPrefix(s, prefix)` rồi cắt `prefix` một byte mỗi lần là O(m²) cho một chuỗi. Cắt chuỗi trong Go không chép dữ liệu, nên chi phí nằm ở các lần so lặp lại chứ không ở bộ nhớ.
- **Java: `substring` chép dữ liệu.** Từ Java 7u6, `substring` tạo mảng ký tự mới chứ không dùng chung với chuỗi gốc. Tạo `substring` ở mỗi lần thử của tìm nhị phân là chép thêm O(L) mỗi lần; bản của mình dùng `regionMatches` để so tại chỗ.
- **PHP: `sort` mặc định so chuỗi số như số.** Với các chuỗi trông như số, `"10"` và `"9"` bị so theo giá trị. Đề chỉ có chữ cái nên không sao, nhưng truyền `SORT_STRING` cho chắc. `strncmp($a, $b, $len)` so `$len` byte đầu mà không tạo chuỗi con.
- **Python: có sẵn `os.path.commonprefix`.** Nó so theo ký tự, không theo thành phần đường dẫn, nên `commonprefix(["/usr/lib", "/usr/local"])` ra `"/usr/l"`. Dùng được cho bài này, nhưng muốn tiền tố đường dẫn thì dùng `os.path.commonpath`.

## Câu hỏi tự kiểm tra

> [!question]- Danh sách `["carpet", "carton", "card"]`: quét dọc dừng ở cột nào và trả về gì?
> Cột 0 tới 2 đều là `c`, `a`, `r`. Ở cột 3, "carpet" có `p`, "carton" có `t`, nên dừng ngay và trả về `"car"`. Vòng lặp không cần nhìn tới "card".

> [!question]- Vì sao quét ngang chậm hẳn khi chuỗi khác biệt nằm cuối danh sách, còn quét dọc thì không?
> Quét ngang chỉ thu hẹp k khi gặp chuỗi khác biệt; trước đó, mỗi chuỗi giống hệt bị so trọn k ký tự. Quét dọc xét mọi chuỗi ở cột 0 trước, nên gặp chuỗi cuối ngay trong cột đầu tiên và dừng sau n lần so.

> [!question]- Vì sao sau khi sắp xếp chỉ cần so chuỗi đầu với chuỗi cuối?
> Gọi P là tiền tố chung của chuỗi đầu và chuỗi cuối. Mọi chuỗi đứng giữa hai chuỗi đó theo thứ tự từ điển cũng phải bắt đầu bằng P, vì nếu một chuỗi lệch khỏi P ở vị trí nào đó thì nó sẽ đứng trước chuỗi đầu hoặc sau chuỗi cuối. Ngược lại, tiền tố chung của cả danh sách không thể dài hơn P vì nó phải là tiền tố của cả hai chuỗi này.

> [!question]- Bạn bỏ dòng kiểm tra "chuỗi đã hết" trong quét dọc, chạy bằng JavaScript thì mọi ca đều đúng. Code đã an toàn chưa?
> Chưa. JavaScript trả `undefined` khi đọc ra ngoài chuỗi, và `undefined` khác mọi ký tự nên tình cờ ra đúng. Cùng thuật toán đó trong Java, Python, Go hay Rust sẽ văng lỗi. Ý đồ "chuỗi này đã hết" phải được viết ra.

> [!question]- Khi nào đáng dựng trie thay vì quét dọc?
> Khi cùng một tập chuỗi được hỏi nhiều lần, ví dụ thêm chuỗi mới rồi hỏi lại tiền tố chung, hay hỏi tiền tố chung của tập với từng chuỗi truy vấn. Cho một câu hỏi duy nhất, trie tốn O(S) bộ nhớ mà không đọc ít hơn quét dọc.

## Tham khảo

- [LeetCode 14: Longest Common Prefix](https://leetcode.com/problems/longest-common-prefix/)
- [CPython `Lib/genericpath.py`](https://github.com/python/cpython/blob/main/Lib/genericpath.py): `commonprefix` dùng `min` và `max` rồi so hai chuỗi đó.
- [Java SE 21: `String.regionMatches`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#regionMatches(int,java.lang.String,int,int))
- [The Go Programming Language Specification: String types](https://go.dev/ref/spec#String_types): chỉ số chuỗi trả về byte.
- [Rust std: `slice::get`](https://doc.rust-lang.org/std/primitive.slice.html#method.get)
- [PHP manual: `strncmp`](https://www.php.net/manual/en/function.strncmp.php) và [`sort`](https://www.php.net/manual/en/function.sort.php) (cờ `SORT_STRING`)
