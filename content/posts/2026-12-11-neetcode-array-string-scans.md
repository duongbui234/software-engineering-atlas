---
title: "Quét mảng và chuỗi: Longest Common Prefix và Concatenation of Array"
description: "Ga 11 của tuyến NeetCode Mảng và chuỗi: tính trước mỗi ô kết quả lấy từ ô nào của input, và đọc chuỗi theo từng cột để dừng ngay ở vị trí khác nhau đầu tiên."
date: 2026-12-11T18:00:00+07:00
tags: [algorithms, neetcode, arrays, strings]
type: learn
level: beginner
series: neetcode-arr
part: 11
draft: false
sources:
  - https://leetcode.com/problems/longest-common-prefix/
  - https://leetcode.com/problems/concatenation-of-array/
  - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#charAt(int)
  - https://go.dev/ref/spec#String_types
  - https://docs.python.org/3/tutorial/datastructures.html#comparing-sequences-and-other-types
---

> [!tldr] Đọc nhanh
> - Pattern: quét theo chỉ số. Trước khi viết vòng lặp, mình trả lời hai câu: mỗi ô kết quả lấy giá trị từ ô nào của input, và đọc tới đâu thì đã đủ để dừng.
> - Bài neo Longest Common Prefix: [[concepts/vertical-scanning|quét dọc]]. Xếp các chuỗi thành hàng, đọc từng cột từ trái sang, và dừng ở cột đầu tiên có một chuỗi đã hết ký tự hoặc mang ký tự khác chuỗi đầu.
> - Cách đọc quyết định số lần so. Với 1000 chuỗi dài 1000 mà chỉ chuỗi cuối khác ngay ký tự đầu, quét dọc so 999 lần; [[concepts/horizontal-scanning|quét ngang]] (thu hẹp tiền tố qua từng chuỗi) so 998 001 lần.
> - Concatenation of Array: [[concepts/index-mapping|ánh xạ chỉ số]]. Ô i và ô i + n của kết quả đều là `nums[i]`, nên [[concepts/preallocation|cấp phát trước]] 2n ô rồi ghi một lượt.
> - Cả hai bài đều O(tổng kích thước input). Phần đáng học là viết sao cho không đọc thừa, không chép thừa.

> [!info] Bối cảnh
> Ga 11, ga cuối của [[series/neetcode-arr|tuyến NeetCode: Mảng và chuỗi]]. Các ga trước dùng hash, hai con trỏ, ngăn xếp và tự dựng cấu trúc dữ liệu; ga này quay về thao tác nền nhất: đi qua mảng và chuỗi bằng chỉ số. Bạn chỉ cần biết vòng lặp `for` và cách lấy ký tự thứ i của một chuỗi; các thuật ngữ còn lại có trong từ điển ngay dưới.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Chỉ số (index)**: số thứ tự của một ô trong mảng hay một ký tự trong chuỗi, bắt đầu từ 0.
> - **Tiền tố (prefix)**: một đoạn ở đầu chuỗi. `"inter"` là tiền tố của `"internet"`; chuỗi rỗng là tiền tố của mọi chuỗi.
> - **Tiền tố chung dài nhất**: tiền tố dài nhất mà mọi chuỗi trong danh sách cùng bắt đầu bằng nó.
> - **S, tổng số ký tự**: cộng độ dài mọi chuỗi lại. Một thuật toán phải đọc ký tự thì tệ nhất cũng tốn khoảng S bước.
> - **Cấp phát (allocate)**: xin bộ nhớ cho một mảng. Mảng động như `list` của Python hay mảng của JavaScript tự **cấp phát lại** (xin vùng lớn hơn rồi chép sang) khi hết chỗ.
> - **Thứ tự từ điển**: cách so hai chuỗi như sắp từ trong từ điển: so từng ký tự từ trái sang, ký tự khác nhau đầu tiên quyết định. Xem [[concepts/sort-then-scan|Sort Then Scan]].

## Hình dung trước: cô giáo và danh sách lớp

Cô giáo có danh sách n học sinh và cần chép nó hai lần lên một tờ giấy, cho buổi sáng và buổi chiều. Cách vụng là chép lên tờ nhỏ, hết chỗ thì lấy tờ to hơn chép lại từ đầu. Cách gọn là lấy sẵn tờ kẻ 2n dòng: học sinh thứ i ghi ở dòng i và dòng i + n, xong trong một lượt. Cô cũng muốn biết mã số của cả lớp có chung phần đầu nào không. Cô viết các mã thẳng hàng, mỗi mã một dòng, rồi đọc từng cột từ trái sang. Cột nào mọi người cùng chữ thì đi tiếp; gặp cột đầu tiên có người khác chữ, hay có mã đã hết, thì dừng.

| Đời thường | Khái niệm |
|---|---|
| Danh sách n học sinh | mảng `nums` |
| Tờ giấy kẻ sẵn 2n dòng | [[concepts/preallocation\|cấp phát trước]] mảng kết quả |
| Học sinh i ghi ở dòng i và dòng i + n | [[concepts/index-mapping\|ánh xạ chỉ số]]: `ans[i] = ans[i + n] = nums[i]` |
| Hết chỗ, chép sang tờ to hơn | cấp phát lại của mảng động |
| Mã số viết thẳng hàng, mỗi mã một dòng | các chuỗi xếp thành hàng, ký tự cùng chỉ số thẳng cột |
| Đọc từng cột từ trái sang | [[concepts/vertical-scanning\|quét dọc]] |
| Dừng ở cột đầu tiên có người khác chữ hoặc mã đã hết | dừng sớm ở vị trí khác nhau đầu tiên |
| Lấy mã đầu làm mẫu, so lần lượt với từng bạn rồi gạch bớt đuôi | [[concepts/horizontal-scanning\|quét ngang]] |

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 12, "rankSpacing": 30, "padding": 6}}}%%
flowchart TB
  A["c = 0"] --> B["chuỗi đầu còn<br/>ký tự thứ c?"]
  B -->|"hết"| R1["trả cả chuỗi đầu"]
  B -->|"còn"| C["mọi chuỗi khác còn<br/>ký tự c và bằng nó?"]
  C -->|"có chuỗi hết<br/>hoặc khác"| R2["trả c ký tự đầu"]
  C -->|"đều bằng"| D["c = c + 1"]
  D --> B
```

Phép so sánh dừng ở đây: cô giáo nhìn một cột bằng một cái liếc, còn máy phải so từng cặp ký tự. Vì thế phần sau đếm số lần so, không đếm số cột.

## Vấn đề: hai bài "dễ" mà vẫn có chỗ đọc thừa

Longest Common Prefix cho một danh sách từ 1 tới 200 chuỗi, mỗi chuỗi dài 0 tới 200 ký tự và chỉ gồm chữ thường tiếng Anh; cần trả tiền tố chung dài nhất, hoặc chuỗi rỗng nếu không có. Concatenation of Array cho mảng `nums` dài n (1 tới 1000, giá trị 1 tới 1000) và cần trả mảng dài 2n là `nums` nối với chính nó.

Mình từng nghĩ hai bài này không có gì để nghĩ: viết vòng lặp nào cũng ra. Đúng là kết quả nào cũng đúng, nhưng thứ tự đọc thì không như nhau. Lấy chuỗi đầu làm mẫu rồi so với từng chuỗi khác cho tới hết thì có thể đọc gần như toàn bộ input, chỉ để phát hiện ở chuỗi cuối cùng rằng mọi thứ đã sai từ ký tự đầu. Đọc theo cột thì gặp chỗ sai ngay ở cột 0.

## Cơ chế

### Bài neo Longest Common Prefix: quét dọc

Gọi chuỗi đầu là **chuỗi mốc**. Tiền tố chung không thể dài hơn nó, nên mình chỉ cần đi qua các cột c = 0, 1, 2… của chuỗi mốc:

| Bước | Làm gì | Khi nào dừng |
|---|---|---|
| 1 | lấy ký tự thứ c của chuỗi mốc | chuỗi mốc hết ký tự: trả nguyên chuỗi mốc |
| 2 | với từng chuỗi còn lại: chuỗi đó còn ký tự thứ c không? | có chuỗi đã hết: trả c ký tự đầu |
| 3 | ký tự thứ c của nó có bằng ký tự của chuỗi mốc không? | khác: trả c ký tự đầu |
| 4 | mọi chuỗi đều bằng: sang cột c + 1 | |

Bước 2 là chỗ hay quên. Chuỗi ngắn nhất kết thúc thì tiền tố chung cũng kết thúc, dù các chuỗi còn lại vẫn khớp. Với `["ab", "a"]`, cột 1 của `"a"` không tồn tại, nên kết quả là `"a"`.

<figure class="figure-map" style="--ar: 3 / 4">
<div class="frame"><iframe data-archify="../diagrams/neetcode-array-string-scans/column-scan.html" title="Quét dọc ba chuỗi interview, internet, interval qua sáu cột" loading="lazy"></iframe></div>
<figcaption><span><b>Hình 1.</b> Ba chuỗi interview, internet, interval: năm cột đầu khớp, cột 5 gặp v và n nên dừng ngay, tổng cộng 11 lần so, và cột 5 của interval không bao giờ được đọc.</span><a href="../diagrams/neetcode-array-string-scans/column-scan.html" target="_blank" rel="noopener">Mở toàn màn hình</a></figcaption>
</figure>

### Đếm chi phí bằng S

Gọi n là số chuỗi, m là độ dài chuỗi ngắn nhất, S là tổng số ký tự. Quét dọc dừng muộn nhất ở cột m, mỗi cột so tối đa n − 1 lần, nên nó so không quá n · m lần, mà n · m ≤ S. Tốn O(S) thời gian là tệ nhất, khi mọi chuỗi giống hệt nhau; bộ nhớ phụ là O(1) ngoài chuỗi kết quả.

[[concepts/horizontal-scanning|Quét ngang]] cũng là O(S) trong trường hợp tệ nhất: giữ một tiền tố ứng viên, bắt đầu bằng chuỗi đầu, rồi thu hẹp nó với chuỗi thứ hai, thứ ba… Khác biệt nằm ở **lúc nào** nó phát hiện ra chỗ sai. File code dựng 1000 chuỗi dài 1000: 999 chuỗi đầu giống hệt nhau, chuỗi cuối khác ngay ký tự đầu, rồi đếm số lần so hai ký tự:

| Cách đọc | Số lần so ký tự | Vì sao |
|---|---|---|
| quét dọc | 999 | cột 0 so chuỗi mốc với 999 chuỗi kia, chuỗi cuối khác, dừng |
| quét ngang | 998 001 | 998 chuỗi giống hệt tiền tố ứng viên, mỗi chuỗi tốn 1000 lần so, rồi chuỗi cuối thêm 1 lần |

998 001 = 998 × 1000 + 1. Con số giống nhau ở cả bảy ngôn ngữ vì nó đếm thao tác chứ không đo thời gian. Đảo ngược input (chuỗi khác biệt đứng thứ hai) thì quét ngang cũng dừng nhanh: không cách nào thắng ở mọi input, nhưng quét dọc không bao giờ đọc quá cột cần đọc.

### Những cách khác, và khi nào đáng dùng

| Cách | Ý chính | Chi phí |
|---|---|---|
| quét dọc (bài neo) | đọc theo cột, dừng ở chỗ khác đầu tiên | O(S) thời gian, O(1) bộ nhớ phụ |
| quét ngang | thu hẹp tiền tố qua từng chuỗi | O(S) thời gian, O(1) bộ nhớ phụ |
| [[concepts/sort-then-scan\|sắp xếp rồi so hai đầu]] | sau khi sắp theo thứ tự từ điển, tiền tố chung của cả danh sách chính là tiền tố chung của chuỗi nhỏ nhất và chuỗi lớn nhất | O(n log n) phép so chuỗi, mỗi phép tới O(m) |
| chia để trị | tiền tố chung của nửa trái, của nửa phải, rồi của hai kết quả | O(S) thời gian, O(m log n) bộ nhớ cho đệ quy |
| tìm nhị phân trên độ dài | đoán độ dài L, kiểm mọi chuỗi có chung L ký tự đầu | O(S log m) |
| [[concepts/trie\|trie]] | chèn mọi chuỗi vào cây, đi từ gốc khi nút chỉ có một con | O(S) để dựng, nhiều bộ nhớ hơn; đáng khi cùng tập chuỗi được hỏi nhiều lần |

Vì sao chỉ cần so chuỗi nhỏ nhất với chuỗi lớn nhất? Mọi chuỗi nằm giữa hai chuỗi đó theo thứ tự từ điển, nên nếu hai đầu cùng bắt đầu bằng một tiền tố p thì mọi chuỗi ở giữa cũng bắt đầu bằng p. Cách này gọn, nhưng tốn bước sắp xếp mà quét dọc không cần.

### Concatenation of Array: ánh xạ chỉ số và cấp phát trước

Thay vì nghĩ "nối mảng", mình hỏi ngược lại: ô thứ j của kết quả lấy giá trị từ đâu? Câu trả lời là `nums[j % n]`, hay viết theo chiều input: `nums[i]` đi vào ô i và ô i + n. Đó là [[concepts/index-mapping|ánh xạ chỉ số]]. Khi đã biết trước kết quả dài đúng 2n, mình [[concepts/preallocation|cấp phát trước]] 2n ô rồi ghi một lượt: n bước, mỗi bước ghi hai ô, O(n) thời gian và bộ nhớ đúng bằng kết quả.

Cách "đẩy dần vào cuối mảng" (`push`, `append`) cũng là O(n) tổng cộng, vì mảng động gấp đôi sức chứa mỗi khi đầy và [[concepts/amortized-o1|chi phí chia đều mỗi lần thêm vẫn là O(1)]]. Cấp phát trước chỉ bỏ được mấy lần cấp phát lại và chép lại đó, và nói rõ trong code rằng kích thước đã biết. Các cách có sẵn như `nums + nums` của Python cũng biết trước kích thước cần, nên cấp phát kết quả một lần rồi chép. `append(nums, nums...)` của Go cũng chỉ cấp phát một lần khi thiếu chỗ, nhưng nếu `nums` còn đủ sức chứa thì nó ghi thẳng vào mảng nền của `nums`; trang [[problems/concatenation-of-array|Concatenation of Array]] chạy thử đúng bẫy này.

### Khuôn chung

```text
1. Viết ra: ô kết quả j lấy từ ô nào của input?
   (ans[j] = nums[j % n]; ký tự thứ c của mọi chuỗi)
2. Biết trước kích thước kết quả thì cấp phát một lần.
3. Chọn thứ tự đọc để chỗ có thể sai được đọc sớm nhất:
   theo cột, không theo từng chuỗi.
4. Dừng ngay khi câu trả lời đã chắc chắn:
   chỗ khác nhau đầu tiên, hoặc một chuỗi hết ký tự.
```

### Hai bài, hai câu hỏi về chỉ số

| Bài | Điểm khác |
|---|---|
| [[problems/longest-common-prefix\|Longest Common Prefix]] | Bài neo. Đọc ký tự thứ c của mọi chuỗi trước khi sang cột c + 1; dừng khi một chuỗi hết ký tự hoặc khác chuỗi mốc. O(S), không cần bộ nhớ phụ. |
| [[problems/concatenation-of-array\|Concatenation of Array]] | Không có gì để dừng sớm: phải ghi đủ 2n ô. Bài học là ánh xạ chỉ số `ans[i] = ans[i + n] = nums[i]` và cấp phát trước đúng 2n ô. |

## Ví dụ chạy được

Mỗi file giải cả hai bài, rồi tự chạy 26 ca. Mười ca viết tay gồm ba chuỗi chung `"inter"`, một chuỗi duy nhất, chuỗi rỗng, chuỗi ngắn nhất hết trước, hai chuỗi khác ngay ký tự đầu, và ba mảng cho bài 1929. Mỗi ca bài 14 chạy cả quét dọc, quét ngang, sắp xếp rồi so hai đầu, và một bản vét cạn (thử từng độ dài L) làm đáp án mẫu; bốn cách phải cùng kết quả. Mười lăm ca chạy dữ liệu ngẫu nhiên: 10 lượt × 200 bộ chuỗi trên bảng chữ {a, b} cho bài 14, và 5 lượt × 200 mảng so với hàm nối mảng có sẵn cho bài 1929. Ca cuối kiểm phép đếm số lần so ở trên.

Tải [TypeScript](../code/neetcode-array-string-scans/station.ts), [Python](../code/neetcode-array-string-scans/station.py), [Go](../code/neetcode-array-string-scans/station.go), [Java](../code/neetcode-array-string-scans/station.java), [JavaScript](../code/neetcode-array-string-scans/station.js), [PHP](../code/neetcode-array-string-scans/station.php) hoặc [Rust](../code/neetcode-array-string-scans/station.rs). Các tab chỉ hiện bài neo; biến đếm `compares` chỉ để đo, bỏ đi thì lời giải không đổi.

```ts
// 14. Longest Common Prefix (bài neo): quét dọc, đọc từng cột của mọi chuỗi.
// Dừng ở cột đầu tiên có một chuỗi đã hết ký tự hoặc mang ký tự khác chuỗi đầu.
function longestCommonPrefix(strs: string[]): string {
  const first = strs[0];
  for (let c = 0; c < first.length; c++) {
    const ch = first[c];
    for (let i = 1; i < strs.length; i++) {
      if (c === strs[i].length) return first.slice(0, c); // chuỗi i đã hết
      compares++;
      if (strs[i][c] !== ch) return first.slice(0, c); // vị trí khác nhau đầu tiên
    }
  }
  return first; // chuỗi đầu là tiền tố của mọi chuỗi
}
```

```py
# 14. Longest Common Prefix (bài neo): quét dọc, đọc từng cột của mọi chuỗi.
# Dừng ở cột đầu tiên có một chuỗi đã hết ký tự hoặc mang ký tự khác chuỗi đầu.
def longest_common_prefix(strs: list[str]) -> str:
    global compares
    first = strs[0]
    for c, ch in enumerate(first):
        for s in strs[1:]:
            if c == len(s):
                return first[:c]  # chuỗi này đã hết
```

```go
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
```

```java
// 14. Longest Common Prefix (bài neo): quét dọc, đọc từng cột của mọi chuỗi.
// Dừng ở cột đầu tiên có một chuỗi đã hết ký tự hoặc mang ký tự khác chuỗi đầu.
static String longestCommonPrefix(String[] strs) {
    String first = strs[0];
    for (int c = 0; c < first.length(); c++) {
        char ch = first.charAt(c);
        for (int i = 1; i < strs.length; i++) {
            if (c == strs[i].length()) return first.substring(0, c); // chuỗi i đã hết
            compares++;
            if (strs[i].charAt(c) != ch) return first.substring(0, c); // vị trí khác nhau đầu tiên
        }
    }
    return first; // chuỗi đầu là tiền tố của mọi chuỗi
}
```

```js
// 14. Longest Common Prefix (bài neo): quét dọc, đọc từng cột của mọi chuỗi.
// Dừng ở cột đầu tiên có một chuỗi đã hết ký tự hoặc mang ký tự khác chuỗi đầu.
function longestCommonPrefix(strs) {
  const first = strs[0];
  for (let c = 0; c < first.length; c++) {
    const ch = first[c];
    for (let i = 1; i < strs.length; i++) {
      if (c === strs[i].length) return first.slice(0, c); // chuỗi i đã hết
      compares++;
      if (strs[i][c] !== ch) return first.slice(0, c); // vị trí khác nhau đầu tiên
    }
  }
  return first; // chuỗi đầu là tiền tố của mọi chuỗi
}
```

```php
// 14. Longest Common Prefix (bài neo): quét dọc, đọc từng cột của mọi chuỗi.
// Dừng ở cột đầu tiên có một chuỗi đã hết ký tự hoặc mang ký tự khác chuỗi đầu.
// Chuỗi PHP là dãy byte; đề chỉ có chữ thường tiếng Anh nên mỗi byte là một ký tự.
function longestCommonPrefix(array $strs): string
{
    global $compares;
    $first = $strs[0];
    $len = strlen($first);
    $n = count($strs);
    for ($c = 0; $c < $len; $c++) {
        for ($i = 1; $i < $n; $i++) {
            if ($c === strlen($strs[$i])) return substr($first, 0, $c); // chuỗi i đã hết
            $compares++;
            if ($strs[$i][$c] !== $first[$c]) return substr($first, 0, $c); // vị trí khác nhau đầu tiên
        }
    }
    return $first; // chuỗi đầu là tiền tố của mọi chuỗi
}
```

```rs
// 14. Longest Common Prefix (bài neo): quét dọc, đọc từng cột của mọi chuỗi.
// Dừng ở cột đầu tiên có một chuỗi đã hết ký tự hoặc mang ký tự khác chuỗi đầu.
// So theo byte: đề chỉ có chữ thường tiếng Anh nên mỗi byte là một ký tự.
fn longest_common_prefix(strs: &[String]) -> String {
    let first = strs[0].as_bytes();
    for c in 0..first.len() {
        for s in &strs[1..] {
            let s = s.as_bytes();
            if c == s.len() {
                return strs[0][..c].to_string(); // chuỗi này đã hết
            }
            count_compare();
            if s[c] != first[c] {
                return strs[0][..c].to_string(); // vị trí khác nhau đầu tiên
            }
        }
    }
    strs[0].clone() // chuỗi đầu là tiền tố của mọi chuỗi
}
```

```text
$ node station.ts
1000 chuỗi dài 1000, chỉ chuỗi cuối khác ở ký tự đầu:
quét dọc: 999 lần so ký tự
quét ngang: 998001 lần so ký tự
26/26 ca đúng
```

Python, Go, Java, JavaScript, PHP và Rust in đúng bốn dòng này.

## Hiểu lầm và bẫy hay gặp

- **Quên chuỗi ngắn hơn chuỗi mốc.** Chỉ chạy theo độ dài chuỗi đầu rồi đọc `s[c]` của chuỗi ngắn hơn: Python và Java ném lỗi chỉ số, Go và Rust panic, còn JavaScript trả `undefined` và tình cờ vẫn ra đúng. Kiểm `c == len(s)` trước khi đọc.
- **"Phải sắp xếp mới tìm được tiền tố chung."** Sắp xếp là một cách đúng, nhưng tốn O(n log n) phép so chuỗi; quét dọc đọc mỗi cột một lần và không cần sắp. Nhớ thêm: `sort()` của JavaScript so theo đơn vị mã UTF-16, còn `sort()` của PHP mặc định có thể so hai chuỗi trông như số theo giá trị số; bản PHP dùng `SORT_STRING`.
- **"Ký tự thứ i" không giống nhau giữa các ngôn ngữ.** JavaScript và Java đánh chỉ số theo đơn vị mã UTF-16, Go, Rust và PHP theo byte, Python theo code point. Đề chỉ có chữ thường tiếng Anh nên mọi cách đều ra một ký tự mỗi ô; với tiếng Việt có dấu hay emoji, tiền tố cắt theo byte có thể cắt đôi một chữ.
- **Cắt chuỗi trong vòng lặp.** Quét ngang mà mỗi lần so lại tạo chuỗi con mới thì tốn thêm bộ nhớ và thời gian chép. Giữ độ dài tiền tố bằng một số nguyên, chỉ cắt một lần ở cuối, như bản Rust làm.
- **Nối mảng bằng cách đẩy từng phần tử mà nghĩ nó O(n²).** Mảng động gấp đôi khi đầy nên tổng vẫn là O(n). Cấp phát trước nhanh hơn một hằng số chứ không đổi bậc độ phức tạp.
- **Java: so chuỗi bằng `==`.** `==` so hai tham chiếu, không so nội dung; dùng `equals`. Bản Java so ký tự bằng `charAt`, kiểu `char`, nên `!=` ở đó là đúng.

## Câu hỏi tự kiểm tra

> [!question]- Quét dọc trên `["carpet", "car", "cart"]`: trả gì, và so bao nhiêu lần?
> Cột 0, 1, 2 đều khớp, mỗi cột 2 lần so. Ở cột 3, `"car"` đã hết ký tự nên dừng mà không so thêm. Kết quả `"car"`, 6 lần so.

> [!question]- Vì sao tiền tố chung không bao giờ dài hơn chuỗi ngắn nhất?
> Tiền tố chung phải là tiền tố của mọi chuỗi, kể cả chuỗi ngắn nhất, và một tiền tố không dài hơn chuỗi chứa nó. Vì thế quét dọc dừng muộn nhất ở cột bằng độ dài chuỗi ngắn nhất.

> [!question]- Concatenation of Array với n = 3: `nums[2]` được ghi vào những ô nào của kết quả?
> Ô 2 và ô 2 + 3 = 5. Ngược lại, ô j của kết quả lấy `nums[j % 3]`.

> [!question]- Input nào làm quét ngang đọc nhiều hơn hẳn quét dọc?
> Khi gần như mọi chuỗi giống hệt nhau và dài, còn chuỗi khác biệt nằm cuối danh sách. Quét ngang phải so trọn từng chuỗi giống nhau trước khi gặp nó; quét dọc gặp chỗ khác ngay ở cột đầu tiên mà chuỗi đó lệch.

> [!question]- Khi nào mình chọn trie thay vì quét dọc?
> Khi cùng một tập chuỗi được hỏi tiền tố chung nhiều lần, hay tập chuỗi được thêm bớt dần. Dựng trie tốn O(S) một lần và thêm bộ nhớ; với một câu hỏi duy nhất, quét dọc rẻ hơn.

## Tham khảo

- LeetCode: [14. Longest Common Prefix](https://leetcode.com/problems/longest-common-prefix/), [1929. Concatenation of Array](https://leetcode.com/problems/concatenation-of-array/)
- [NeetCode 250](https://neetcode.io/practice/practice/neetcode250) (danh sách và nhóm bài)
- Tài liệu Java, [`String.charAt`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#charAt(int)): chỉ số theo đơn vị mã UTF-16
- Đặc tả Go, [String types](https://go.dev/ref/spec#String_types): chuỗi là dãy byte, `s[i]` là byte thứ i
- Tài liệu Python, [Comparing sequences](https://docs.python.org/3/tutorial/datastructures.html#comparing-sequences-and-other-types): so chuỗi theo thứ tự từ điển, từng phần tử từ trái sang
- Tài liệu PHP, [`sort`](https://www.php.net/manual/en/function.sort.php): cờ `SORT_STRING`
