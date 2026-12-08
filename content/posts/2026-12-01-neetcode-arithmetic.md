---
title: "Số học"
description: "Tám bài NeetCode cho thấy cách tách một phép tính thành từng chữ số hoặc bit để kiểm soát số nhớ, chu trình và tràn số."
date: 2026-12-01T21:00:00+07:00
tags: [algorithms, neetcode, arithmetic]
type: learn
level: intermediate
series: neetcode-misc
part: 7
draft: false
sources:
  - https://leetcode.com/problems/happy-number/
  - https://leetcode.com/problems/plus-one/
  - https://leetcode.com/problems/powx-n/
  - https://leetcode.com/problems/multiply-strings/
  - https://leetcode.com/problems/reverse-integer/
  - https://leetcode.com/problems/excel-sheet-column-title/
  - https://leetcode.com/problems/greatest-common-divisor-of-strings/
  - https://leetcode.com/problems/roman-to-integer/
  - https://xlinux.nist.gov/dads/HTML/repeatedSquaring.html
---

> [!tldr] Đọc nhanh
> - Happy Number lấy từng chữ số bằng chia lấy dư rồi tính tổng bình phương. Một giá trị lặp lại báo ta đã rơi vào chu trình.
> - Plus One đi từ phải sang trái, truyền số nhớ qua dãy chữ số 9. Multiply Strings gom tích từng cặp vào đúng cột rồi mang số nhớ từ phải sang trái.
> - Pow(x, n) dùng tính chẵn lẻ của số mũ rồi chia đôi mỗi lượt. Mở rộng kiểu số mũ trước khi đổi dấu nếu kiểu ban đầu là số nguyên 32-bit có dấu.
> - Reverse Integer lấy chữ số từ bên phải, kiểm tra trước khi nhân kết quả với 10 rồi gắn chữ số vào.
> - Ba bài thêm dùng lại cùng các thao tác: Excel Sheet Column Title tách số theo cơ số 26 không có chữ số 0, Greatest Common Divisor of Strings chạy Euclid trên độ dài chuỗi, Roman to Integer cộng hoặc trừ từng ký hiệu tùy ký hiệu đứng sau.

> [!info] Bối cảnh
> Đây là ga thứ bảy của [[series/neetcode-misc|tuyến NeetCode: Kỹ thuật tổng hợp]], sau [[posts/2026-11-28-neetcode-matrices|ga MISC-06: Ma trận]]. Ví dụ đều là bài tập số học, bắt đầu từ phép nhân đặt tính quen thuộc. Bạn chỉ cần biết vòng lặp, mảng và phép chia lấy dư.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - [[concepts/digit-decomposition|Digit Decomposition]] là tách một số thành từng chữ số bằng thương và phần dư.
> - [[concepts/carry-propagation|Carry Propagation]] là chuyển phần vượt quá một chữ số sang cột kế bên.
> - [[concepts/happy-number-cycle|Digit-Square Cycle]] là vòng lặp tạo bởi phép thay số bằng tổng bình phương các chữ số.
> - [[concepts/binary-exponentiation|Binary Exponentiation]] là tính lũy thừa bằng cách bình phương và xử lý từng bit của số mũ.
> - [[concepts/overflow-guard|Overflow Guard]] là so với giới hạn trước khi thực hiện phép toán có thể tràn số.
> - **Bất biến** là điều đúng trước và sau mỗi vòng lặp, dùng để kiểm tra vòng lặp đang giữ đúng ý nghĩa của phép tính.

## Hình dung trước: một tờ giấy ô ly

Mình chỉ được viết một chữ số vào mỗi ô trên tờ giấy. Một cột có 21 thì mình ghi 1 và chuyển 2 sang bên trái. Khi một thao tác cần làm nhiều lần, mình gộp hai lượt thành một khối, hai khối thành bốn lượt, rồi chỉ lấy những khối cần dùng. Tờ giấy có số cột giới hạn, nên trước khi dời phần đã viết sang trái để gắn chữ số mới, mình kiểm tra xem nó còn vừa hay không.

| Đời thường | Khái niệm |
|---|---|
| Nhấc chữ số ngoài cùng bên phải rồi dịch phần còn lại | [[concepts/digit-decomposition\|Digit Decomposition]] |
| Ghi 1 vào ô có 21 và chuyển 2 sang bên trái | [[concepts/carry-propagation\|Carry Propagation]] |
| Đổi số theo cùng một luật, thấy lại số cũ thì biết đường đi lặp | [[concepts/happy-number-cycle\|Digit-Square Cycle]] |
| Ghép số lượt từ các khối có kích thước 1, 2, 4, 8 | [[concepts/binary-exponentiation\|Binary Exponentiation]] |
| So phần sắp viết với giới hạn của tờ giấy | [[concepts/overflow-guard\|Overflow Guard]] |

```mermaid
flowchart TB
  A["Đọc một chữ số<br/>hoặc bit cuối"]
  B["Tính số nhớ hoặc<br/>kiểm biên nếu cần"]
  C["Cập nhật phần<br/>đã xử lý"]
  D["Bỏ phần vừa đọc"]
  A --> B --> C --> D
```

## Vấn đề: số còn vừa kiểu dữ liệu đến đâu?

Mình từng nghĩ cứ đổi đầu vào thành số rồi tính, cuối cùng mới đổi lại kiểu đầu ra. Thử cộng 1 vào chuỗi gồm 100 chữ số 9 là thấy ngay vấn đề. Kiểu `Number` của JavaScript chỉ bảo đảm biểu diễn chính xác mọi số nguyên trong khoảng từ `-(2^53 - 1)` tới `2^53 - 1`. Multiply Strings còn yêu cầu xử lý trực tiếp chuỗi chữ số. Reverse Integer thì giới hạn từng phép tính trong miền số nguyên 32-bit có dấu. Bài Pow(x, n) có một ràng buộc khác: nhân đúng `|n|` lần có thể tốn hàng tỉ lượt dù đáp án nhỏ.

## Cơ chế

Mình bắt đầu bằng việc chọn đơn vị xử lý nhỏ nhất còn có ý nghĩa. Với số thập phân, đó là một chữ số và vị trí của nó. Với lũy thừa, đó là tính chẵn lẻ của số mũ. Sau mỗi lượt, cần biết phần đã làm đại diện cho giá trị nào và phần còn lại nhỏ đi ra sao.

### Bài neo Multiply Strings: gom theo cột trước khi mang số nhớ

Nếu đánh chỉ số từ trái qua phải và dùng `m+n` ô cho hai chuỗi dài `m` và `n`, tích của chữ số ở `i` và `j` vào ô `i+j+1`. Ô đó đại diện cho trọng số `10^(m+n-2-i-j)`. Ví dụ `23 × 47` cho `8` ở cột trăm, `26` ở cột chục từ `2×7 + 3×4`, và `21` ở hàng đơn vị.

| Bước | Mảng cột từ trái sang phải |
|---|---|
| Cộng từng tích, chừa một ô đầu | `[0, 8, 26, 21]` |
| Mang 2 từ hàng đơn vị sang hàng chục | `[0, 8, 28, 1]` |
| Mang 2 từ hàng chục sang hàng trăm | `[0, 10, 8, 1]` |
| Mang 1 từ hàng trăm sang hàng nghìn | `[1, 0, 8, 1]` |

Chuyển 10 đơn vị ở cột phải thành 1 đơn vị ở cột trái giữ nguyên giá trị. Quét từ phải sang trái để mỗi cột nhận xong số nhớ rồi mới chốt. Gom tích tốn O(m·n) thời gian, lượt mang số nhớ tốn O(m+n), và mảng cột dùng O(m+n) bộ nhớ. Với tối đa 200 chữ số mỗi đầu vào, mỗi tổng thô có nhiều nhất 200 tích, mỗi tích tối đa 81.

<figure class="figure-map" style="--ar: 3 / 4">
<div class="frame"><iframe data-archify="../diagrams/neetcode-arithmetic/digit-columns.html" title="Các bước gom tích và mang số nhớ của 23 nhân 47" loading="lazy"></iframe></div>
<figcaption><span><b>Hình 1.</b> Các cột được chốt từ phải sang trái để số nhớ luôn đi vào cột chưa chốt.</span><a href="../diagrams/neetcode-arithmetic/digit-columns.html" target="_blank" rel="noopener">Mở toàn màn hình</a></figcaption>
</figure>

### Cùng cách chia nhỏ, khác trạng thái cần giữ

| Bài | Điểm khác |
|---|---|
| [[problems/happy-number\|Happy Number]] | Một lượt đọc hết chữ số tạo ra một số mới. Giữ hai giá trị đi với tốc độ khác nhau để phát hiện chu trình. |
| [[problems/plus-one\|Plus One]] | Chỉ cần truyền số nhớ qua đoạn 9 ở cuối rồi dừng tại chữ số đầu tiên nhỏ hơn 9. Có thể phải thêm một ô ở đầu. |
| [[problems/powx-n\|Pow(x, n)]] | Giữ `result × base^exponent` bằng giá trị cần tính. Với số mũ lẻ, nhân thêm một `base` vào kết quả rồi chia đôi số mũ còn lại và bình phương cơ số. |
| [[problems/multiply-strings\|Multiply Strings]] | Giữ tổng theo trọng số cột. Chuẩn hóa mỗi cột về một chữ số sau khi đã gom các tích. |
| [[problems/reverse-integer\|Reverse Integer]] | Giữ phần số đã đảo, rồi gắn chữ số mới bằng `result × 10 + digit`. Chặn trước nếu bước đó vượt biên. |
| [[problems/excel-sheet-column-title\|Excel Sheet Column Title]] | Tách số theo cơ số 26, nhưng chữ số chạy từ 1 tới 26. Trừ 1 trước mỗi lần lấy dư và chia: chữ cuối là `'A' + (n − 1) % 26`. |
| [[problems/greatest-common-divisor-of-strings\|Greatest Common Divisor of Strings]] | Có ước chung khi và chỉ khi `str1 + str2 == str2 + str1`. Khi đó đáp án là tiền tố dài `gcd(m, n)`, tính bằng Euclid trên hai độ dài. |
| [[problems/roman-to-integer\|Roman to Integer]] | Đọc từ trái sang. Ký hiệu nhỏ hơn ký hiệu ngay sau nó thì trừ, còn lại thì cộng. |

Với Happy Number, một số dương 32-bit có nhiều nhất 10 chữ số, nên sau lượt đầu giá trị mới tối đa là `10×81 = 810`. Từ đó các trạng thái tiếp tục nằm trong miền hữu hạn. Mỗi giá trị quyết định duy nhất giá trị tiếp theo, nên dãy sẽ gặp 1 hoặc lặp. Hai bước nhanh và một bước chậm mỗi lượt bảo đảm hai giá trị gặp nhau trong chu trình. Điểm cố định 1 là chu trình thành công.

Với Plus One, `[2,9,9]` biến thành `[3,0,0]`, và `[9,9]` cần một chữ số mới thành `[1,0,0]`. Số cột chạm tới bằng số chữ số 9 ở cuối cộng thêm nhiều nhất một cột. Ca xấu nhất tốn O(n) thời gian.

Với Pow(x, n), `13 = 8 + 4 + 1`, nên cần các khối `x^8`, `x^4` và `x`. Mỗi lượt giảm một nửa số mũ còn lại, cho O(log |n|) bước khi `|n| ≥ 2` và O(1) bộ nhớ. Với số mũ âm, mình dùng cơ số nghịch đảo và số mũ dương. Giới hạn kiểu phải cho phép biểu diễn `-(-2147483648)`.

Với Reverse Integer, miền đích là `[-2147483648, 2147483647]`. Nếu phần đã đảo đúng bằng `214748364` thì chỉ gắn được tối đa 7. Nếu nó bằng `-214748364` thì chữ số cuối phải từ −8 trở lên. So hai cận trước giúp giữ mọi kết quả trung gian trong miền đích. Mỗi lượt bỏ một chữ số nên mất O(d) thời gian với `d` chữ số và O(1) bộ nhớ.

Ba bài thêm dùng lại các thao tác trên với một chỗ lệch nhỏ. Excel Sheet Column Title vẫn là [[concepts/digit-decomposition|Digit Decomposition]], nhưng hệ đếm không có chữ số 0 nên phải trừ 1 trước khi tách. Greatest Common Divisor of Strings đưa bài toán chuỗi về ước chung lớn nhất của hai độ dài, sau một phép kiểm tra ghép hai chiều. Roman to Integer đọc ký hiệu từ trái sang và chỉ cần nhìn trước một ký hiệu để biết cộng hay trừ. Ba trang bài có các bộ mã riêng.

## Ví dụ chạy được

Bảy bản kiểm năm bài đầu trong bảng trên cùng 11 ca, gồm chu trình thất bại, dãy toàn 9, số mũ nhỏ nhất, tích với 0, số âm có đuôi 0 và kết quả đảo vượt biên. Tải bản [TypeScript](../code/neetcode-arithmetic/station.ts), [Python](../code/neetcode-arithmetic/station.py), [Go](../code/neetcode-arithmetic/station.go), [Java](../code/neetcode-arithmetic/station.java), [JavaScript](../code/neetcode-arithmetic/station.js), [PHP](../code/neetcode-arithmetic/station.php) hoặc [Rust](../code/neetcode-arithmetic/station.rs).

```ts
import { deepStrictEqual, strictEqual } from "node:assert";

function digitSquareSum(n: number): number {
  let sum = 0;
  while (n > 0) {
    const digit = n % 10;
    sum += digit * digit;
    n = Math.trunc(n / 10);
  }
  return sum;
}

function isHappy(n: number): boolean {
  let slow = n;
  let fast = n;
  do {
    slow = digitSquareSum(slow);
    fast = digitSquareSum(digitSquareSum(fast));
  } while (slow !== fast);
  return slow === 1;
}

function plusOne(digits: number[]): number[] {
  for (let i = digits.length - 1; i >= 0; i--) {
    if (digits[i] < 9) {
      digits[i]++;
      return digits;
    }
    digits[i] = 0;
  }
  return [1, ...digits];
}

function pow(base: number, exponent: number): number {
  if (exponent < 0) {
    base = 1 / base;
    exponent = -exponent;
  }
  let result = 1;
  while (exponent > 0) {
    if (exponent % 2 === 1) result *= base;
    exponent = Math.trunc(exponent / 2);
    if (exponent > 0) base *= base;
  }
  return result;
}

function multiply(a: string, b: string): string {
  const columns = new Array<number>(a.length + b.length).fill(0);
  for (let i = 0; i < a.length; i++) {
    for (let j = 0; j < b.length; j++) {
      columns[i + j + 1] += Number(a[i]) * Number(b[j]);
    }
  }
  for (let i = columns.length - 1; i > 0; i--) {
    columns[i - 1] += Math.trunc(columns[i] / 10);
    columns[i] %= 10;
  }
  return columns.join("").replace(/^0+/, "") || "0";
}

function reverse(n: number): number {
  let result = 0;
  while (n !== 0) {
    const digit = n % 10;
    n = Math.trunc(n / 10);
    if (result > 214748364 || (result === 214748364 && digit > 7) ||
        result < -214748364 || (result === -214748364 && digit < -8)) return 0;
    result = result * 10 + digit;
  }
  return result;
}

strictEqual(isHappy(7), true);
strictEqual(isHappy(2), false);
deepStrictEqual(plusOne([2, 9, 9]), [3, 0, 0]);
deepStrictEqual(plusOne([9, 9]), [1, 0, 0]);
strictEqual(pow(2, -3), 0.125);
strictEqual(pow(-1, -2147483648), 1);
strictEqual(multiply("23", "47"), "1081");
strictEqual(multiply("0", "88"), "0");
strictEqual(reverse(-1200), -21);
strictEqual(reverse(1534236469), 0);
strictEqual(reverse(-2147483412), -2143847412);
console.log("11/11 ca đúng");
```
```py
def digit_square_sum(n):
    total = 0
    while n:
        n, digit = divmod(n, 10)
        total += digit * digit
    return total


def is_happy(n):
    slow = fast = n
    while True:
        slow = digit_square_sum(slow)
        fast = digit_square_sum(digit_square_sum(fast))
        if slow == fast:
            return slow == 1


def plus_one(digits):
    for i in range(len(digits) - 1, -1, -1):
        if digits[i] < 9:
            digits[i] += 1
            return digits
        digits[i] = 0
    return [1, *digits]


def power(base, exponent):
    if exponent < 0:
        base = 1 / base
        exponent = -exponent
    result = 1.0
    while exponent:
        if exponent % 2:
            result *= base
        exponent //= 2
        if exponent:
            base *= base
    return result


def multiply(a, b):
    columns = [0] * (len(a) + len(b))
    for i, left in enumerate(a):
        for j, right in enumerate(b):
            columns[i + j + 1] += int(left) * int(right)
    for i in range(len(columns) - 1, 0, -1):
        carry, columns[i] = divmod(columns[i], 10)
        columns[i - 1] += carry
    return "".join(map(str, columns)).lstrip("0") or "0"


def reverse(n):
    result = 0
    while n:
        digit = n % (-10 if n < 0 else 10)
        n = (n - digit) // 10
        if (
            result > 214748364 or (result == 214748364 and digit > 7)
            or result < -214748364 or (result == -214748364 and digit < -8)
        ):
            return 0
        result = result * 10 + digit
    return result


assert is_happy(7)
assert not is_happy(2)
assert plus_one([2, 9, 9]) == [3, 0, 0]
assert plus_one([9, 9]) == [1, 0, 0]
assert power(2, -3) == 0.125
assert power(-1, -2147483648) == 1
assert multiply("23", "47") == "1081"
assert multiply("0", "88") == "0"
assert reverse(-1200) == -21
assert reverse(1534236469) == 0
assert reverse(-2147483412) == -2143847412
print("11/11 ca đúng")
```
```go
package main

import (
	"fmt"
	"slices"
	"strings"
)

func digitSquareSum(n int) int {
	sum := 0
	for n > 0 {
		digit := n % 10
		sum += digit * digit
		n /= 10
	}
	return sum
}

func isHappy(n int) bool {
	slow, fast := n, n
	for {
		slow = digitSquareSum(slow)
		fast = digitSquareSum(digitSquareSum(fast))
		if slow == fast {
			return slow == 1
		}
	}
}

func plusOne(digits []int) []int {
	for i := len(digits) - 1; i >= 0; i-- {
		if digits[i] < 9 {
			digits[i]++
			return digits
		}
		digits[i] = 0
	}
	return append([]int{1}, digits...)
}

func power(base float64, n int32) float64 {
	exponent := int64(n)
	if exponent < 0 {
		base = 1 / base
		exponent = -exponent
	}
	result := 1.0
	for exponent > 0 {
		if exponent%2 == 1 {
			result *= base
		}
		exponent /= 2
		if exponent > 0 {
			base *= base
		}
	}
	return result
}

func multiply(a, b string) string {
	columns := make([]int, len(a)+len(b))
	for i := range a {
		for j := range b {
			columns[i+j+1] += int(a[i]-'0') * int(b[j]-'0')
		}
	}
	for i := len(columns) - 1; i > 0; i-- {
		columns[i-1] += columns[i] / 10
		columns[i] %= 10
	}
	var result strings.Builder
	for _, digit := range columns {
		if digit != 0 || result.Len() > 0 {
			result.WriteByte(byte(digit) + '0')
		}
	}
	if result.Len() == 0 {
		return "0"
	}
	return result.String()
}

func reverse(n int32) int32 {
	var result int32
	for n != 0 {
		digit := n % 10
		n /= 10
		if result > 214748364 || (result == 214748364 && digit > 7) ||
			result < -214748364 || (result == -214748364 && digit < -8) {
			return 0
		}
		result = result*10 + digit
	}
	return result
}

func main() {
	cases := []bool{
		isHappy(7),
		!isHappy(2),
		slices.Equal(plusOne([]int{2, 9, 9}), []int{3, 0, 0}),
		slices.Equal(plusOne([]int{9, 9}), []int{1, 0, 0}),
		power(2, -3) == 0.125,
		power(-1, -2147483648) == 1,
		multiply("23", "47") == "1081",
		multiply("0", "88") == "0",
		reverse(-1200) == -21,
		reverse(1534236469) == 0,
		reverse(-2147483412) == -2143847412,
	}
	for i, passed := range cases {
		if !passed {
			panic(fmt.Sprintf("case %d", i+1))
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
```
```java
import java.util.Arrays;

class Station {
    static int digitSquareSum(int n) {
        int sum = 0;
        while (n > 0) {
            int digit = n % 10;
            sum += digit * digit;
            n /= 10;
        }
        return sum;
    }

    static boolean isHappy(int n) {
        int slow = n, fast = n;
        do {
            slow = digitSquareSum(slow);
            fast = digitSquareSum(digitSquareSum(fast));
        } while (slow != fast);
        return slow == 1;
    }

    static int[] plusOne(int[] digits) {
        for (int i = digits.length - 1; i >= 0; i--) {
            if (digits[i] < 9) {
                digits[i]++;
                return digits;
            }
            digits[i] = 0;
        }
        int[] longer = new int[digits.length + 1];
        longer[0] = 1;
        return longer;
    }

    static double power(double base, int n) {
        long exponent = n;
        if (exponent < 0) {
            base = 1 / base;
            exponent = -exponent;
        }
        double result = 1;
        while (exponent > 0) {
            if (exponent % 2 == 1) result *= base;
            exponent /= 2;
            if (exponent > 0) base *= base;
        }
        return result;
    }

    static String multiply(String a, String b) {
        int[] columns = new int[a.length() + b.length()];
        for (int i = 0; i < a.length(); i++) {
            for (int j = 0; j < b.length(); j++) {
                columns[i + j + 1] += (a.charAt(i) - '0') * (b.charAt(j) - '0');
            }
        }
        for (int i = columns.length - 1; i > 0; i--) {
            columns[i - 1] += columns[i] / 10;
            columns[i] %= 10;
        }
        StringBuilder result = new StringBuilder();
        for (int digit : columns) {
            if (digit != 0 || result.length() > 0) result.append(digit);
        }
        return result.length() == 0 ? "0" : result.toString();
    }

    static int reverse(int n) {
        int result = 0;
        while (n != 0) {
            int digit = n % 10;
            n /= 10;
            if (result > 214748364 || (result == 214748364 && digit > 7) ||
                result < -214748364 || (result == -214748364 && digit < -8)) return 0;
            result = result * 10 + digit;
        }
        return result;
    }

    public static void main(String[] args) {
        boolean[] cases = {
            isHappy(7),
            !isHappy(2),
            Arrays.equals(plusOne(new int[]{2, 9, 9}), new int[]{3, 0, 0}),
            Arrays.equals(plusOne(new int[]{9, 9}), new int[]{1, 0, 0}),
            power(2, -3) == 0.125,
            power(-1, Integer.MIN_VALUE) == 1,
            multiply("23", "47").equals("1081"),
            multiply("0", "88").equals("0"),
            reverse(-1200) == -21,
            reverse(1534236469) == 0,
            reverse(-2147483412) == -2143847412
        };
        for (int i = 0; i < cases.length; i++) {
            if (!cases[i]) throw new AssertionError("case " + (i + 1));
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }
}
```
```js
import { deepStrictEqual, strictEqual } from "node:assert";

function digitSquareSum(n) {
  let sum = 0;
  while (n > 0) {
    const digit = n % 10;
    sum += digit * digit;
    n = Math.trunc(n / 10);
  }
  return sum;
}

function isHappy(n) {
  let slow = n;
  let fast = n;
  do {
    slow = digitSquareSum(slow);
    fast = digitSquareSum(digitSquareSum(fast));
  } while (slow !== fast);
  return slow === 1;
}

function plusOne(digits) {
  for (let i = digits.length - 1; i >= 0; i--) {
    if (digits[i] < 9) {
      digits[i]++;
      return digits;
    }
    digits[i] = 0;
  }
  return [1, ...digits];
}

function pow(base, exponent) {
  if (exponent < 0) {
    base = 1 / base;
    exponent = -exponent;
  }
  let result = 1;
  while (exponent > 0) {
    if (exponent % 2 === 1) result *= base;
    exponent = Math.trunc(exponent / 2);
    if (exponent > 0) base *= base;
  }
  return result;
}

function multiply(a, b) {
  const columns = new Array(a.length + b.length).fill(0);
  for (let i = 0; i < a.length; i++) {
    for (let j = 0; j < b.length; j++) {
      columns[i + j + 1] += Number(a[i]) * Number(b[j]);
    }
  }
  for (let i = columns.length - 1; i > 0; i--) {
    columns[i - 1] += Math.trunc(columns[i] / 10);
    columns[i] %= 10;
  }
  return columns.join("").replace(/^0+/, "") || "0";
}

function reverse(n) {
  let result = 0;
  while (n !== 0) {
    const digit = n % 10;
    n = Math.trunc(n / 10);
    if (result > 214748364 || (result === 214748364 && digit > 7) ||
        result < -214748364 || (result === -214748364 && digit < -8)) return 0;
    result = result * 10 + digit;
  }
  return result;
}

strictEqual(isHappy(7), true);
strictEqual(isHappy(2), false);
deepStrictEqual(plusOne([2, 9, 9]), [3, 0, 0]);
deepStrictEqual(plusOne([9, 9]), [1, 0, 0]);
strictEqual(pow(2, -3), 0.125);
strictEqual(pow(-1, -2147483648), 1);
strictEqual(multiply("23", "47"), "1081");
strictEqual(multiply("0", "88"), "0");
strictEqual(reverse(-1200), -21);
strictEqual(reverse(1534236469), 0);
strictEqual(reverse(-2147483412), -2143847412);
console.log("11/11 ca đúng");
```
```php
<?php

function digitSquareSum(int $n): int {
    $sum = 0;
    while ($n > 0) {
        $digit = $n % 10;
        $sum += $digit * $digit;
        $n = intdiv($n, 10);
    }
    return $sum;
}

function isHappy(int $n): bool {
    $slow = $fast = $n;
    do {
        $slow = digitSquareSum($slow);
        $fast = digitSquareSum(digitSquareSum($fast));
    } while ($slow !== $fast);
    return $slow === 1;
}

function plusOne(array $digits): array {
    for ($i = count($digits) - 1; $i >= 0; $i--) {
        if ($digits[$i] < 9) {
            $digits[$i]++;
            return $digits;
        }
        $digits[$i] = 0;
    }
    return [1, ...$digits];
}

function power(float $base, int $exponent): float {
    if ($exponent < 0) {
        $base = 1 / $base;
        $exponent = -$exponent;
    }
    $result = 1.0;
    while ($exponent > 0) {
        if ($exponent % 2 === 1) $result *= $base;
        $exponent = intdiv($exponent, 2);
        if ($exponent > 0) $base *= $base;
    }
    return $result;
}

function multiply(string $a, string $b): string {
    $columns = array_fill(0, strlen($a) + strlen($b), 0);
    for ($i = 0; $i < strlen($a); $i++) {
        for ($j = 0; $j < strlen($b); $j++) {
            $columns[$i + $j + 1] += (int) $a[$i] * (int) $b[$j];
        }
    }
    for ($i = count($columns) - 1; $i > 0; $i--) {
        $columns[$i - 1] += intdiv($columns[$i], 10);
        $columns[$i] %= 10;
    }
    return ltrim(implode('', $columns), '0') ?: '0';
}

function reverseDigits(int $n): int {
    $result = 0;
    while ($n !== 0) {
        $digit = $n % 10;
        $n = intdiv($n, 10);
        if ($result > 214748364 || ($result === 214748364 && $digit > 7) ||
            $result < -214748364 || ($result === -214748364 && $digit < -8)) return 0;
        $result = $result * 10 + $digit;
    }
    return $result;
}

$cases = [
    isHappy(7),
    !isHappy(2),
    plusOne([2, 9, 9]) === [3, 0, 0],
    plusOne([9, 9]) === [1, 0, 0],
    power(2, -3) === 0.125,
    power(-1, -2147483648) === 1.0,
    multiply('23', '47') === '1081',
    multiply('0', '88') === '0',
    reverseDigits(-1200) === -21,
    reverseDigits(1534236469) === 0,
    reverseDigits(-2147483412) === -2143847412,
];
foreach ($cases as $i => $passed) {
    if (!$passed) throw new RuntimeException('case ' . ($i + 1));
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
```
```rs
fn digit_square_sum(mut n: i32) -> i32 {
    let mut sum = 0;
    while n > 0 {
        let digit = n % 10;
        sum += digit * digit;
        n /= 10;
    }
    sum
}

fn is_happy(n: i32) -> bool {
    let (mut slow, mut fast) = (n, n);
    loop {
        slow = digit_square_sum(slow);
        fast = digit_square_sum(digit_square_sum(fast));
        if slow == fast {
            return slow == 1;
        }
    }
}

fn plus_one(mut digits: Vec<u8>) -> Vec<u8> {
    for digit in digits.iter_mut().rev() {
        if *digit < 9 {
            *digit += 1;
            return digits;
        }
        *digit = 0;
    }
    digits.insert(0, 1);
    digits
}

fn power(mut base: f64, n: i32) -> f64 {
    let mut exponent = i64::from(n);
    if exponent < 0 {
        base = 1.0 / base;
        exponent = -exponent;
    }
    let mut result = 1.0;
    while exponent > 0 {
        if exponent % 2 == 1 {
            result *= base;
        }
        exponent /= 2;
        if exponent > 0 {
            base *= base;
        }
    }
    result
}

fn multiply(a: &str, b: &str) -> String {
    let mut columns = vec![0_u32; a.len() + b.len()];
    for (i, left) in a.bytes().enumerate() {
        for (j, right) in b.bytes().enumerate() {
            columns[i + j + 1] += u32::from(left - b'0') * u32::from(right - b'0');
        }
    }
    for i in (1..columns.len()).rev() {
        columns[i - 1] += columns[i] / 10;
        columns[i] %= 10;
    }
    let first = columns
        .iter()
        .position(|&digit| digit != 0)
        .unwrap_or(columns.len() - 1);
    columns[first..]
        .iter()
        .map(|&digit| char::from(b'0' + digit as u8))
        .collect()
}

fn reverse(mut n: i32) -> i32 {
    let mut result = 0;
    while n != 0 {
        let digit = n % 10;
        n /= 10;
        if result > 214748364
            || (result == 214748364 && digit > 7)
            || result < -214748364
            || (result == -214748364 && digit < -8)
        {
            return 0;
        }
        result = result * 10 + digit;
    }
    result
}

fn main() {
    assert!(is_happy(7));
    assert!(!is_happy(2));
    assert_eq!(plus_one(vec![2, 9, 9]), vec![3, 0, 0]);
    assert_eq!(plus_one(vec![9, 9]), vec![1, 0, 0]);
    assert_eq!(power(2.0, -3), 0.125);
    assert_eq!(power(-1.0, i32::MIN), 1.0);
    assert_eq!(multiply("23", "47"), "1081");
    assert_eq!(multiply("0", "88"), "0");
    assert_eq!(reverse(-1200), -21);
    assert_eq!(reverse(1534236469), 0);
    assert_eq!(reverse(-2147483412), -2143847412);
    println!("11/11 ca đúng");
}
```

```text
11/11 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- Ép cả chuỗi Multiply Strings vào `Number` có thể làm mất chữ số trước cả khi nhân. Cộng đúng từng tích nhỏ vẫn cần đúng vị trí cột.
- Chốt hàng chục trước hàng đơn vị sẽ bỏ lỡ số nhớ đến sau. Toàn bộ phép nhân ra 0 vẫn phải trả về một chữ số `"0"`.
- Dùng `>>` trong JavaScript để chia đôi số mũ có thể đổi `2147483648` thành số âm vì phép bit ép sang 32-bit có dấu. Dùng `Math.trunc(exponent / 2)`.
- Cùng là chia nguyên nhưng Python dùng `//` làm tròn xuống, ví dụ `-12 // 10 = -2`. Khi đảo số âm, giữ phần dư cùng dấu bằng `n % -10`, rồi chia thương từ `n - digit`, vốn đã chia hết cho 10.
- Kiểm tra tràn sau khi tính `result × 10 + digit` là quá muộn trong kiểu cố định. Riêng giá trị 0 cũng là đáp án hợp lệ khi đầu vào 0.

## Câu hỏi tự kiểm tra

> [!question]- Trong 23 × 47, vì sao 2 × 7 và 3 × 4 vào cùng cột?
> Một thừa số ở hàng chục và một ở hàng đơn vị trong cả hai tích, nên cả hai cùng có trọng số 10.

> [!question]- Lần gặp nhau của hai bước đi trong Happy Number cho biết gì?
> Chúng đã vào một chu trình. Với phép biến đổi này, chu trình thành công chỉ có điểm 1, nên trả về đúng khi gặp tại 1.

> [!question]- Tại sao phép tính lũy thừa dùng cơ số nghịch đảo trước khi bắt đầu?
> Với cơ số khác 0, `x^(-k) = (1/x)^k`. Từ đó số mũ dương có thể giảm dần bằng phép chia đôi.

> [!question]- Với `result = -214748364`, gắn −8 và −9 khác nhau thế nào?
> Gắn −8 cho đúng cận dưới `-2147483648`. Gắn −9 vượt biên, nên phải trả 0 trước phép nhân-cộng.

## Tham khảo

- Đề gốc và ràng buộc của [Happy Number](https://leetcode.com/problems/happy-number/), [Plus One](https://leetcode.com/problems/plus-one/), [Pow(x, n)](https://leetcode.com/problems/powx-n/), [Multiply Strings](https://leetcode.com/problems/multiply-strings/) và [Reverse Integer](https://leetcode.com/problems/reverse-integer/).
- Mô tả thuật toán bình phương liên tiếp. [NIST DADS](https://xlinux.nist.gov/dads/HTML/repeatedSquaring.html).
- Miền số nguyên an toàn và quy tắc ép kiểu cho toán tử dịch bit. [ECMAScript Number.MAX_SAFE_INTEGER](https://tc39.es/ecma262/multipage/numbers-and-dates.html#sec-number.max_safe_integer), [ECMAScript Number::signedRightShift](https://tc39.es/ecma262/multipage/ecmascript-data-types-and-values.html#sec-numeric-types-number-signedRightShift).
- Quy tắc chia lấy phần nguyên và phần dư. [Python Language Reference](https://docs.python.org/3/reference/expressions.html#binary-arithmetic-operations).
