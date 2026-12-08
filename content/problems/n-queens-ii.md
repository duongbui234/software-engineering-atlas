---
title: "N-Queens II"
description: "Đếm số cách đặt n quân hậu không ăn nhau, bằng quay lui chỉ trả về con số, bitmask truyền theo giá trị, và đối xứng gương ở hàng đầu để cắt nửa số nút."
date: 2026-12-08
tags: [algorithms, neetcode, backtracking, bit-manipulation]
type: problem
lc: 52
level: advanced
draft: false
sources:
  - https://leetcode.com/problems/n-queens-ii/
  - https://jeffe.cs.illinois.edu/teaching/algorithms/book/02-backtracking.pdf
  - https://oeis.org/A000170
  - https://oeis.org/A002562
  - https://doc.rust-lang.org/std/primitive.u32.html#method.wrapping_neg
  - https://www.php.net/manual/en/migration81.deprecated.php
---

> [!tldr] Đọc nhanh
> - Luật giống hệt [[problems/n-queens|N-Queens]], nhưng đề chỉ hỏi **có bao nhiêu** cách. Hàm đệ quy trả về số cách hoàn thành từ hàng r, không dựng bàn chuỗi nào.
> - Vì chỉ đếm, cách gọn nhất là [[concepts/bitmask|bitmask]]: ba số nguyên cho cột và hai hướng chéo, truyền theo giá trị nên không có bước gỡ dấu.
> - Bàn cờ đối xứng qua trục dọc. Lời giải có hậu hàng 0 ở cột c ứng với đúng một lời giải có hậu ở cột n − 1 − c. Chỉ thử nửa trái hàng 0, nhân đôi, rồi cộng riêng cột giữa khi n lẻ. Số lần gọi giảm một nửa: 2.057 còn 1.028 ở n = 8.
> - Đo ở n = 13 (ngoài giới hạn đề, 73.712 cách): ba mảng boolean 406 ms, bitmask 46 ms, bitmask có đối xứng 25 ms.

> [!info] Bối cảnh
> Bài LeetCode 52, thuộc [[posts/2026-11-28-neetcode-permutations-search|ga MISC-02: Quay lui: hoán vị và tìm kiếm]] trên **tuyến NeetCode: Kỹ thuật tổng hợp**. Bài anh em [[problems/n-queens|N-Queens]] (LeetCode 51) đã dựng khuôn đặt từng hàng với ba [[concepts/conflict-sets|tập xung đột]]. Trang này dùng lại khuôn đó và chỉ nói phần mới: bỏ bàn chuỗi, gói tập thành bit, và dùng đối xứng. Bạn cần biết hàm đệ quy và các phép AND, OR, dịch bit.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - Quân hậu ăn được mọi quân cùng hàng, cùng cột hoặc cùng một đường chéo.
> - [[concepts/backtracking|Quay lui]] đặt một lựa chọn, đi sâu, rồi gỡ nó ra để thử cái khác.
> - [[concepts/conflict-sets|Conflict Sets]] là các tập ghi cột và đường chéo đã có hậu. Hai ô cùng chéo chính khi `r − c` bằng nhau, cùng chéo phụ khi `r + c` bằng nhau.
> - [[concepts/bitmask|Bitmask]] dùng mỗi bit của một số nguyên làm một ô đúng/sai: bit c bằng 1 nghĩa là cột c đã bị chiếm.
> - **`x & −x`** giữ lại đúng bit 1 thấp nhất của x, nhờ cách máy viết số âm (bù hai). Ví dụ `0b0110 & −0b0110 = 0b0010`.
> - [[concepts/symmetry-pruning|Symmetry Pruning]] là chỉ duyệt một nửa (hay một phần) không gian khi phép soi gương hay phép xoay biến lời giải thành lời giải, rồi suy ra phần còn lại.

## Hình dung trước: báo cáo số cách xếp phòng thi

Ở trang [[problems/n-queens|N-Queens]], giám thị xếp n thí sinh vào phòng thi n × n và vẽ ra từng sơ đồ. Lần này nhà trường chỉ hỏi **có bao nhiêu** sơ đồ. Giám thị bỏ bút vẽ, chỉ giữ một bảng đèn: mỗi bóng là một cột, sáng khi cột đó đã có người. Phòng thi lại đối xứng qua lối đi giữa, nên giám thị chỉ cần thử người đầu tiên ngồi ở nửa trái, đếm, rồi nhân đôi.

| Đời thường | Khái niệm |
|---|---|
| Chỉ báo số sơ đồ, không vẽ | Hàm trả về số, không dựng bàn chuỗi |
| Dãy bóng đèn, mỗi bóng một cột | Một số nguyên, mỗi bit một cột |
| Ba bảng đèn: cột, chéo lệch phải, chéo lệch trái | `cols`, `left`, `right` |
| Xuống dãy sau, vệt chéo lệch sang một chỗ | `left << 1`, `right >> 1` |
| Ghế còn trống ở dãy này | `free = full & ~(cols \| left \| right)` |
| Soi sơ đồ qua gương ở lối đi giữa | Cột c đổi thành cột n − 1 − c |
| Người đầu tiên chỉ ngồi nửa trái, rồi nhân đôi | Hàng 0 thử c < n / 2, nhân 2 |
| Ghế ngay giữa khi n lẻ: soi gương vẫn là chính nó | Cột giữa đếm riêng một lần |

```mermaid
flowchart TB
  A["Hàng 0: thử từng cột c<br/>ở nửa trái (c < n/2)"]
  B["Đếm các bàn<br/>có hậu đầu ở cột c"]
  C["Nhân đôi tổng:<br/>ảnh gương ở nửa phải"]
  D["n lẻ?"]
  E["có: cộng số bàn<br/>có hậu đầu ở cột giữa"]
  F["Trả tổng"]
  A --> B --> C --> D
  D -- "có" --> E --> F
  D -- "không" --> F
```

## Vấn đề: đếm số cách đặt n quân hậu

Cho số nguyên n từ 1 đến 9. Đếm số cách đặt n quân hậu lên bàn n × n sao cho không có hai quân nào cùng hàng, cùng cột hay cùng đường chéo. Chẳng hạn n = 6 có 4 cách, còn n = 2 và n = 3 không có cách nào. [Đề gốc LeetCode 52](https://leetcode.com/problems/n-queens-ii/)

Mình từng nghĩ bài này chỉ là gọi lời giải N-Queens rồi lấy độ dài danh sách. Cách đó đúng. Nhưng nó dựng n chuỗi dài n cho mỗi lời giải chỉ để đếm, và vẫn phải giữ ba mảng rồi gỡ dấu. Khi chỉ cần một con số, cả trạng thái lẫn kết quả đều gọn được hơn.

## Cơ chế

### Cách 1: vét hoán vị cột rồi lọc

Mỗi hàng một quân, mỗi cột một quân, nên một lời giải là một hoán vị của các cột. Sinh mọi hoán vị bằng [[concepts/used-marker|mảng `used`]], rồi ở lá kiểm hai quân ở hàng a, b có `|cols[a] − cols[b]| = b − a` không. Với n = 8 cây có 109.601 nút và 40.320 lá. Thời gian O(n! · n²), bộ nhớ phụ O(n). Cách này dùng làm trọng tài cho các cách sau.

### Cách 2: đặt từng hàng, chỉ trả về số cách

Giữ đúng khuôn của N-Queens: ba mảng boolean cho cột, `r − c + n − 1` và `r + c`. Khác ở chỗ hàm `place(r)` trả về **số cách đặt nốt từ hàng r**:
- `r == n`: đã đặt đủ, trả 1.
- Ngược lại: cộng `place(r + 1)` qua mọi cột c còn trống, nhớ bật ba dấu trước và tắt sau.

Không còn bàn chuỗi, không còn danh sách kết quả. Cây có 2.057 nút ở n = 8. Thời gian vẫn bị chặn trên bởi O(n!), vì hàng r có tối đa n − r cột trống. Bộ nhớ phụ O(n).

### Cách 3: bitmask

Gói ba mảng vào ba số nguyên. `full = 2ⁿ − 1` có n bit 1. Ở mỗi hàng:
- `free = full & ~(cols | left | right)` là các cột còn đặt được.
- `bit = free & −free` tách cột trống thấp nhất, `free ^= bit` xóa nó khỏi danh sách chờ.
- Gọi tiếp với `cols | bit`, `((left | bit) << 1) & full` và `(right | bit) >> 1`. Một đường chéo đi xuống một hàng thì lệch một cột, nên hai mặt nạ chéo dịch một bit.

Ba số được truyền theo giá trị: lời giải con nhận bản mới, biến của lời gọi cha không đổi, nên không có bước gỡ dấu. Số nút vẫn là 2.057, vì cách này cắt đúng những nhánh như cách 2. Cái lợi nằm ở mỗi nút: vài phép toán bit, và vòng lặp chỉ đi qua các cột thật sự trống thay vì cả n cột.

Một lần đi trọn ở n = 4, viết bit cao bên trái (cột 0 là chữ số cuối):

| Hàng | Đặt ở cột | `cols` | `left` | `right` | `free` cho hàng sau |
|---|---|---|---|---|---|
| 0 | 1 | `0010` | `0100` | `0001` | `1000` (chỉ cột 3) |
| 1 | 3 | `1010` | `1000` | `0100` | `0001` (chỉ cột 0) |
| 2 | 0 | `1011` | `0010` | `0010` | `0100` (chỉ cột 2) |
| 3 | 2 | `1111` | | | đủ n hàng: đếm 1 |

Lời giải tìm được là cột `[1, 3, 0, 2]`.

### Cách 4: thêm đối xứng gương

Soi một lời giải qua trục dọc giữa bàn: quân ở (r, c) chuyển sang (r, n − 1 − c). Các cột vẫn khác nhau. Chéo chính và chéo phụ đổi vai cho nhau: hai quân cùng `r − c` sau khi soi sẽ cùng `r + c`, và ngược lại. Vì vậy ảnh gương của một lời giải cũng là lời giải.

Phép soi ghép cặp mỗi lời giải có hậu hàng 0 ở cột c với đúng một lời giải có hậu hàng 0 ở cột n − 1 − c. Nên:
- Với n chẵn: đếm các lời giải có hậu đầu ở cột 0 … n/2 − 1, rồi nhân 2.
- Với n lẻ: làm như trên, rồi cộng **một lần** số lời giải có hậu đầu ở cột giữa. Cột giữa soi gương vẫn là chính nó, nên không được nhân đôi.

Hàng 0 chỉ thử nửa số cột, nên số nút giảm gần một nửa: 2.057 còn 1.028 ở n = 8, 856.189 còn 428.094 ở n = 12. Ý tưởng này là một ví dụ của [[concepts/symmetry-pruning|Symmetry Pruning]].

Bàn cờ còn đối xứng xoay và lật chéo, tổng cộng 8 phép. Nhưng không thể chia đơn giản cho 8. Một số lời giải trùng với ảnh xoay của chính nó, nên các nhóm không đều 8 phần tử. Với n = 8 có 92 lời giải, chỉ thuộc 12 nhóm, và 92 không chia hết cho 8. Muốn dùng hết 8 phép thì phải đếm từng nhóm cẩn thận. Đối xứng gương ở hàng đầu thì an toàn, vì nó chia lời giải theo cột của hậu đầu.

| Cách | Thời gian | Bộ nhớ phụ |
|---|---|---|
| Vét hoán vị rồi lọc | O(n! · n²) | O(n) |
| Ba mảng, chỉ đếm | O(n!) chặn trên, cắt nhánh mạnh | O(n) |
| Bitmask | như trên, mỗi nút rẻ hơn | O(n) ngăn xếp |
| Bitmask + đối xứng gương | khoảng một nửa số nút | O(n) ngăn xếp |

### Đo

Bản TypeScript trên Node 24 đếm số lần gọi và đo thời gian:

| Thử | Kết quả |
|---|---|
| n = 8, bitmask | 2.057 lần gọi |
| n = 8, bitmask + đối xứng | 1.028 lần gọi |
| n = 12, bitmask | 856.189 lần gọi |
| n = 12, bitmask + đối xứng | 428.094 lần gọi |
| n = 10, vét hoán vị | 234 ms |
| n = 10, ba mảng | 2,7 ms |
| n = 13, ba mảng | 406 ms |
| n = 13, bitmask | 46 ms |
| n = 13, bitmask + đối xứng | 25 ms |

Ở n = 10, cắt nhánh ngay khi đặt nhanh hơn vét hoán vị gần 90 lần. Ở n = 13, bitmask nhanh hơn ba mảng khoảng 9 lần dù đi qua cùng số nút, và đối xứng cắt thêm gần nửa. Trong giới hạn đề (n ≤ 9), mọi cách nhanh đều xong dưới 1 ms.

## Ví dụ chạy được

[TypeScript](../code/neetcode-n-queens-ii/solution.ts) · [Python](../code/neetcode-n-queens-ii/solution.py) · [Go](../code/neetcode-n-queens-ii/solution.go) · [Java](../code/neetcode-n-queens-ii/solution.java) · [JavaScript](../code/neetcode-n-queens-ii/solution.js) · [PHP](../code/neetcode-n-queens-ii/solution.php) · [Rust](../code/neetcode-n-queens-ii/solution.rs)

```ts
// Cách 1: vét cạn. Mỗi hàng một hậu ở một cột khác nhau là một hoán vị cột;
// sinh hết rồi mới kiểm tra đường chéo ở lá.
function totalNQueensBrute(n: number): number {
    const cols: number[] = []
    const used = new Array<boolean>(n).fill(false)
    let count = 0
    function walk(): void {
        if (cols.length === n) {
            if (diagonalsOk(cols)) count++
            return
        }
        for (let c = 0; c < n; c++) {
            if (used[c]) continue
            used[c] = true
            cols.push(c)
            walk()
            cols.pop()
            used[c] = false
        }
    }
    walk()
    return count
}
function diagonalsOk(cols: number[]): boolean {
    for (let a = 0; a < cols.length; a++) {
        for (let b = a + 1; b < cols.length; b++) {
            if (Math.abs(cols[a] - cols[b]) === b - a) return false
        }
    }
    return true
}

// Cách 2: đặt từng hàng, ba mảng đánh dấu cột, chéo r-c và chéo r+c. Chỉ đếm, không dựng bàn.
function totalNQueensSets(n: number): number {
    const col = new Array<boolean>(n).fill(false)
    const diag = new Array<boolean>(2 * n - 1).fill(false) // r - c + n - 1
    const anti = new Array<boolean>(2 * n - 1).fill(false) // r + c
    function place(r: number): number {
        if (r === n) return 1 // đặt đủ n hàng: một cách
        let total = 0
        for (let c = 0; c < n; c++) {
            const d = r - c + n - 1
            if (col[c] || diag[d] || anti[r + c]) continue
            col[c] = diag[d] = anti[r + c] = true
            total += place(r + 1)
            col[c] = diag[d] = anti[r + c] = false
        }
        return total
    }
    return place(0)
}

// Cách 3: bitmask. Ba tập là ba số nguyên, truyền theo giá trị nên không cần gỡ dấu.
function totalNQueens(n: number): number {
    const full = (1 << n) - 1
    function place(cols: number, left: number, right: number): number {
        if (cols === full) return 1
        let total = 0
        let free = full & ~(cols | left | right)
        while (free !== 0) {
            const bit = free & -free // cột trống thấp nhất
            free ^= bit
            total += place(cols | bit, ((left | bit) << 1) & full, (right | bit) >> 1)
        }
        return total
    }
    return place(0, 0, 0)
}

// Cách 4: bitmask + đối xứng gương. Hàng 0 chỉ thử nửa trái rồi nhân đôi;
// n lẻ thì cộng riêng cột giữa.
function totalNQueensMirror(n: number): number {
    const full = (1 << n) - 1
    function place(cols: number, left: number, right: number): number {
        if (cols === full) return 1
        let total = 0
        let free = full & ~(cols | left | right)
        while (free !== 0) {
            const bit = free & -free
            free ^= bit
            total += place(cols | bit, ((left | bit) << 1) & full, (right | bit) >> 1)
        }
        return total
    }
    let total = 0
    const half = n >> 1
    for (let c = 0; c < half; c++) {
        const bit = 1 << c
        total += place(bit, (bit << 1) & full, bit >> 1)
    }
    total *= 2
    if (n % 2 === 1) {
        const bit = 1 << half
        total += place(bit, (bit << 1) & full, bit >> 1)
    }
    return total
}
```

```python
# Cách 1: vét cạn. Mỗi hàng một hậu ở một cột khác nhau là một hoán vị cột;
# sinh hết rồi mới kiểm tra đường chéo ở lá.
def total_n_queens_brute(n: int) -> int:
    cols: list[int] = []
    used = [False] * n
    count = 0

    def walk() -> None:
        nonlocal count  # thiếu dòng này thì count += 1 báo UnboundLocalError
        if len(cols) == n:
            if diagonals_ok(cols):
                count += 1
            return
        for c in range(n):
            if used[c]:
                continue
            used[c] = True
            cols.append(c)
            walk()
            cols.pop()
            used[c] = False

    walk()
    return count


def diagonals_ok(cols: list[int]) -> bool:
    for a in range(len(cols)):
        for b in range(a + 1, len(cols)):
            if abs(cols[a] - cols[b]) == b - a:
                return False
    return True


# Cách 2: đặt từng hàng, ba mảng đánh dấu cột, chéo r-c và chéo r+c. Chỉ đếm, không dựng bàn.
def total_n_queens_sets(n: int) -> int:
    col = [False] * n
    diag = [False] * (2 * n - 1)  # r - c + n - 1
    anti = [False] * (2 * n - 1)  # r + c

    def place(r: int) -> int:
        if r == n:
            return 1  # đặt đủ n hàng: một cách
        total = 0
        for c in range(n):
            d = r - c + n - 1
            if col[c] or diag[d] or anti[r + c]:
                continue
            col[c] = diag[d] = anti[r + c] = True
            total += place(r + 1)
            col[c] = diag[d] = anti[r + c] = False
        return total

    return place(0)


# Cách 3: bitmask. Ba tập là ba số nguyên, truyền theo giá trị nên không cần gỡ dấu.
def total_n_queens(n: int) -> int:
    full = (1 << n) - 1

    def place(cols: int, left: int, right: int) -> int:
        if cols == full:
            return 1
        total = 0
        free = full & ~(cols | left | right)
        while free:
            bit = free & -free  # cột trống thấp nhất
            free ^= bit
            total += place(cols | bit, ((left | bit) << 1) & full, (right | bit) >> 1)
        return total

    return place(0, 0, 0)


# Cách 4: bitmask + đối xứng gương. Hàng 0 chỉ thử nửa trái rồi nhân đôi;
# n lẻ thì cộng riêng cột giữa.
def total_n_queens_mirror(n: int) -> int:
    full = (1 << n) - 1

    def place(cols: int, left: int, right: int) -> int:
        if cols == full:
            return 1
        total = 0
        free = full & ~(cols | left | right)
        while free:
            bit = free & -free
            free ^= bit
            total += place(cols | bit, ((left | bit) << 1) & full, (right | bit) >> 1)
        return total

    half = n >> 1
    total = 0
    for c in range(half):
        bit = 1 << c
        total += place(bit, (bit << 1) & full, bit >> 1)
    total *= 2
    if n % 2 == 1:
        bit = 1 << half
        total += place(bit, (bit << 1) & full, bit >> 1)
    return total
```

```go
// Cách 1: vét cạn. Mỗi hàng một hậu ở một cột khác nhau là một hoán vị cột;
// sinh hết rồi mới kiểm tra đường chéo ở lá.
func totalNQueensBrute(n int) int {
	cols := []int{}
	used := make([]bool, n)
	count := 0
	var walk func()
	walk = func() {
		if len(cols) == n {
			if diagonalsOk(cols) {
				count++
			}
			return
		}
		for c := 0; c < n; c++ {
			if used[c] {
				continue
			}
			used[c] = true
			cols = append(cols, c)
			walk()
			cols = cols[:len(cols)-1]
			used[c] = false
		}
	}
	walk()
	return count
}

func diagonalsOk(cols []int) bool {
	for a := 0; a < len(cols); a++ {
		for b := a + 1; b < len(cols); b++ {
			d := cols[a] - cols[b]
			if d < 0 {
				d = -d // Go không có abs cho int
			}
			if d == b-a {
				return false
			}
		}
	}
	return true
}

// Cách 2: đặt từng hàng, ba mảng đánh dấu cột, chéo r-c và chéo r+c. Chỉ đếm, không dựng bàn.
func totalNQueensSets(n int) int {
	col := make([]bool, n)
	diag := make([]bool, 2*n-1) // r - c + n - 1
	anti := make([]bool, 2*n-1) // r + c
	var place func(r int) int
	place = func(r int) int {
		if r == n {
			return 1 // đặt đủ n hàng: một cách
		}
		total := 0
		for c := 0; c < n; c++ {
			d := r - c + n - 1
			if col[c] || diag[d] || anti[r+c] {
				continue
			}
			col[c], diag[d], anti[r+c] = true, true, true
			total += place(r + 1)
			col[c], diag[d], anti[r+c] = false, false, false
		}
		return total
	}
	return place(0)
}

// Cách 3: bitmask. Ba tập là ba số nguyên, truyền theo giá trị nên không cần gỡ dấu.
func totalNQueens(n int) int {
	full := 1<<n - 1
	var place func(cols, left, right int) int
	place = func(cols, left, right int) int {
		if cols == full {
			return 1
		}
		total := 0
		free := full &^ (cols | left | right) // &^ là AND NOT
		for free != 0 {
			bit := free & -free // cột trống thấp nhất
			free ^= bit
			total += place(cols|bit, ((left|bit)<<1)&full, (right|bit)>>1)
		}
		return total
	}
	return place(0, 0, 0)
}

// Cách 4: bitmask + đối xứng gương. Hàng 0 chỉ thử nửa trái rồi nhân đôi;
// n lẻ thì cộng riêng cột giữa.
func totalNQueensMirror(n int) int {
	full := 1<<n - 1
	var place func(cols, left, right int) int
	place = func(cols, left, right int) int {
		if cols == full {
			return 1
		}
		total := 0
		free := full &^ (cols | left | right)
		for free != 0 {
			bit := free & -free
			free ^= bit
			total += place(cols|bit, ((left|bit)<<1)&full, (right|bit)>>1)
		}
		return total
	}
	half := n / 2
	total := 0
	for c := 0; c < half; c++ {
		bit := 1 << c
		total += place(bit, (bit<<1)&full, bit>>1)
	}
	total *= 2
	if n%2 == 1 {
		bit := 1 << half
		total += place(bit, (bit<<1)&full, bit>>1)
	}
	return total
}
```

```java
// Cách 1: vét cạn. Mỗi hàng một hậu ở một cột khác nhau là một hoán vị cột;
// sinh hết rồi mới kiểm tra đường chéo ở lá.
static int totalNQueensBrute(int n) {
    return walk(n, new int[n], 0, new boolean[n]);
}
static int walk(int n, int[] cols, int r, boolean[] used) {
    if (r == n) return diagonalsOk(cols) ? 1 : 0;
    int count = 0;
    for (int c = 0; c < n; c++) {
        if (used[c]) continue;
        used[c] = true;
        cols[r] = c; // ghi đè theo hàng, không cần xóa khi quay lui
        count += walk(n, cols, r + 1, used);
        used[c] = false;
    }
    return count;
}
static boolean diagonalsOk(int[] cols) {
    for (int a = 0; a < cols.length; a++)
        for (int b = a + 1; b < cols.length; b++)
            if (Math.abs(cols[a] - cols[b]) == b - a) return false;
    return true;
}

// Cách 2: đặt từng hàng, ba mảng đánh dấu cột, chéo r-c và chéo r+c. Chỉ đếm, không dựng bàn.
static int totalNQueensSets(int n) {
    return place(n, 0, new boolean[n], new boolean[2 * n - 1], new boolean[2 * n - 1]);
}
static int place(int n, int r, boolean[] col, boolean[] diag, boolean[] anti) {
    if (r == n) return 1; // đặt đủ n hàng: một cách
    int total = 0;
    for (int c = 0; c < n; c++) {
        int d = r - c + n - 1; // dời r - c về 0..2n-2
        if (col[c] || diag[d] || anti[r + c]) continue;
        col[c] = diag[d] = anti[r + c] = true;
        total += place(n, r + 1, col, diag, anti);
        col[c] = diag[d] = anti[r + c] = false;
    }
    return total;
}

// Cách 3: bitmask. Ba tập là ba số nguyên, truyền theo giá trị nên không cần gỡ dấu.
static int totalNQueens(int n) {
    return bits((1 << n) - 1, 0, 0, 0);
}
static int bits(int full, int cols, int left, int right) {
    if (cols == full) return 1;
    int total = 0;
    int free = full & ~(cols | left | right);
    while (free != 0) {
        int bit = free & -free; // cột trống thấp nhất
        free ^= bit;
        total += bits(full, cols | bit, ((left | bit) << 1) & full, (right | bit) >> 1);
    }
    return total;
}

// Cách 4: bitmask + đối xứng gương. Hàng 0 chỉ thử nửa trái rồi nhân đôi;
// n lẻ thì cộng riêng cột giữa.
static int totalNQueensMirror(int n) {
    int full = (1 << n) - 1;
    int half = n / 2;
    int total = 0;
    for (int c = 0; c < half; c++) {
        int bit = 1 << c;
        total += bits(full, bit, (bit << 1) & full, bit >> 1);
    }
    total *= 2;
    if (n % 2 == 1) {
        int bit = 1 << half;
        total += bits(full, bit, (bit << 1) & full, bit >> 1);
    }
    return total;
}
```

```js
// Cách 1: vét cạn. Mỗi hàng một hậu ở một cột khác nhau là một hoán vị cột;
// sinh hết rồi mới kiểm tra đường chéo ở lá.
function totalNQueensBrute(n) {
    const cols = []
    const used = new Array(n).fill(false)
    let count = 0
    function walk() {
        if (cols.length === n) {
            if (diagonalsOk(cols)) count++
            return
        }
        for (let c = 0; c < n; c++) {
            if (used[c]) continue
            used[c] = true
            cols.push(c)
            walk()
            cols.pop()
            used[c] = false
        }
    }
    walk()
    return count
}
function diagonalsOk(cols) {
    for (let a = 0; a < cols.length; a++) {
        for (let b = a + 1; b < cols.length; b++) {
            if (Math.abs(cols[a] - cols[b]) === b - a) return false
        }
    }
    return true
}

// Cách 2: đặt từng hàng, ba mảng đánh dấu cột, chéo r-c và chéo r+c. Chỉ đếm, không dựng bàn.
function totalNQueensSets(n) {
    const col = new Array(n).fill(false)
    const diag = new Array(2 * n - 1).fill(false) // r - c + n - 1
    const anti = new Array(2 * n - 1).fill(false) // r + c
    function place(r) {
        if (r === n) return 1 // đặt đủ n hàng: một cách
        let total = 0
        for (let c = 0; c < n; c++) {
            const d = r - c + n - 1
            if (col[c] || diag[d] || anti[r + c]) continue
            col[c] = diag[d] = anti[r + c] = true
            total += place(r + 1)
            col[c] = diag[d] = anti[r + c] = false
        }
        return total
    }
    return place(0)
}

// Cách 3: bitmask. Ba tập là ba số nguyên, truyền theo giá trị nên không cần gỡ dấu.
function totalNQueens(n) {
    const full = (1 << n) - 1
    function place(cols, left, right) {
        if (cols === full) return 1
        let total = 0
        let free = full & ~(cols | left | right)
        while (free !== 0) {
            const bit = free & -free // cột trống thấp nhất
            free ^= bit
            total += place(cols | bit, ((left | bit) << 1) & full, (right | bit) >> 1)
        }
        return total
    }
    return place(0, 0, 0)
}

// Cách 4: bitmask + đối xứng gương. Hàng 0 chỉ thử nửa trái rồi nhân đôi;
// n lẻ thì cộng riêng cột giữa.
function totalNQueensMirror(n) {
    const full = (1 << n) - 1
    function place(cols, left, right) {
        if (cols === full) return 1
        let total = 0
        let free = full & ~(cols | left | right)
        while (free !== 0) {
            const bit = free & -free
            free ^= bit
            total += place(cols | bit, ((left | bit) << 1) & full, (right | bit) >> 1)
        }
        return total
    }
    let total = 0
    const half = n >> 1
    for (let c = 0; c < half; c++) {
        const bit = 1 << c
        total += place(bit, (bit << 1) & full, bit >> 1)
    }
    total *= 2
    if (n % 2 === 1) {
        const bit = 1 << half
        total += place(bit, (bit << 1) & full, bit >> 1)
    }
    return total
}
```

```php
<?php
// Cách 1: vét cạn. Mỗi hàng một hậu ở một cột khác nhau là một hoán vị cột;
// sinh hết rồi mới kiểm tra đường chéo ở lá.
function totalNQueensBrute(int $n): int {
    $cols = [];
    $used = array_fill(0, $n, false);
    $count = 0;
    $walk = function () use (&$walk, &$cols, &$used, &$count, $n): void {
        if (count($cols) === $n) {
            if (diagonalsOk($cols)) $count++;
            return;
        }
        for ($c = 0; $c < $n; $c++) {
            if ($used[$c]) continue;
            $used[$c] = true;
            $cols[] = $c;
            $walk();
            array_pop($cols);
            $used[$c] = false;
        }
    };
    $walk();
    return $count;
}

function diagonalsOk(array $cols): bool {
    $n = count($cols);
    for ($a = 0; $a < $n; $a++) {
        for ($b = $a + 1; $b < $n; $b++) {
            if (abs($cols[$a] - $cols[$b]) === $b - $a) return false;
        }
    }
    return true;
}

// Cách 2: đặt từng hàng, ba mảng đánh dấu cột, chéo r-c và chéo r+c. Chỉ đếm, không dựng bàn.
function totalNQueensSets(int $n): int {
    $col = array_fill(0, $n, false);
    $diag = array_fill(0, 2 * $n - 1, false); // r - c + n - 1
    $anti = array_fill(0, 2 * $n - 1, false); // r + c
    $place = function (int $r) use (&$place, &$col, &$diag, &$anti, $n): int {
        if ($r === $n) return 1; // đặt đủ n hàng: một cách
        $total = 0;
        for ($c = 0; $c < $n; $c++) {
            $d = $r - $c + $n - 1;
            if ($col[$c] || $diag[$d] || $anti[$r + $c]) continue;
            $col[$c] = $diag[$d] = $anti[$r + $c] = true;
            $total += $place($r + 1);
            $col[$c] = $diag[$d] = $anti[$r + $c] = false;
        }
        return $total;
    };
    return $place(0);
}

// Cách 3: bitmask. Ba tập là ba số nguyên, truyền theo giá trị nên không cần gỡ dấu.
function queenBits(int $full, int $cols, int $left, int $right): int {
    if ($cols === $full) return 1;
    $total = 0;
    $free = $full & ~($cols | $left | $right);
    while ($free !== 0) {
        $bit = $free & -$free; // cột trống thấp nhất
        $free ^= $bit;
        $total += queenBits($full, $cols | $bit, (($left | $bit) << 1) & $full, ($right | $bit) >> 1);
    }
    return $total;
}

function totalNQueens(int $n): int {
    return queenBits((1 << $n) - 1, 0, 0, 0);
}

// Cách 4: bitmask + đối xứng gương. Hàng 0 chỉ thử nửa trái rồi nhân đôi;
// n lẻ thì cộng riêng cột giữa.
function totalNQueensMirror(int $n): int {
    $full = (1 << $n) - 1;
    $half = intdiv($n, 2); // $n / 2 ra số thực khi n lẻ
    $total = 0;
    for ($c = 0; $c < $half; $c++) {
        $bit = 1 << $c;
        $total += queenBits($full, $bit, ($bit << 1) & $full, $bit >> 1);
    }
    $total *= 2;
    if ($n % 2 === 1) {
        $bit = 1 << $half;
        $total += queenBits($full, $bit, ($bit << 1) & $full, $bit >> 1);
    }
    return $total;
}
```

```rust
// Cách 1: vét cạn. Mỗi hàng một hậu ở một cột khác nhau là một hoán vị cột;
// sinh hết rồi mới kiểm tra đường chéo ở lá.
fn total_n_queens_brute(n: usize) -> i32 {
    fn walk(n: usize, cols: &mut Vec<usize>, used: &mut Vec<bool>) -> i32 {
        if cols.len() == n {
            return if diagonals_ok(cols) { 1 } else { 0 };
        }
        let mut count = 0;
        for c in 0..n {
            if used[c] { continue; }
            used[c] = true;
            cols.push(c);
            count += walk(n, cols, used);
            cols.pop();
            used[c] = false;
        }
        count
    }
    walk(n, &mut Vec::new(), &mut vec![false; n])
}

fn diagonals_ok(cols: &[usize]) -> bool {
    for a in 0..cols.len() {
        for b in a + 1..cols.len() {
            // abs_diff tránh trừ usize ra số âm (panic ở bản debug)
            if cols[a].abs_diff(cols[b]) == b - a { return false; }
        }
    }
    true
}

// Cách 2: đặt từng hàng, ba mảng đánh dấu cột, chéo r-c và chéo r+c. Chỉ đếm, không dựng bàn.
fn total_n_queens_sets(n: usize) -> i32 {
    fn place(n: usize, r: usize, col: &mut [bool], diag: &mut [bool], anti: &mut [bool]) -> i32 {
        if r == n { return 1; } // đặt đủ n hàng: một cách
        let mut total = 0;
        for c in 0..n {
            let d = r + n - 1 - c; // cộng trước rồi mới trừ để không âm
            if col[c] || diag[d] || anti[r + c] { continue; }
            col[c] = true; diag[d] = true; anti[r + c] = true;
            total += place(n, r + 1, col, diag, anti);
            col[c] = false; diag[d] = false; anti[r + c] = false;
        }
        total
    }
    place(n, 0, &mut vec![false; n], &mut vec![false; 2 * n - 1], &mut vec![false; 2 * n - 1])
}

// Cách 3: bitmask. Ba tập là ba số nguyên, truyền theo giá trị nên không cần gỡ dấu.
fn queen_bits(full: u32, cols: u32, left: u32, right: u32) -> i32 {
    if cols == full { return 1; }
    let mut total = 0;
    let mut free = full & !(cols | left | right); // ! là NOT bit trong Rust
    while free != 0 {
        let bit = free & free.wrapping_neg(); // cột trống thấp nhất; u32 không có số âm
        free ^= bit;
        total += queen_bits(full, cols | bit, ((left | bit) << 1) & full, (right | bit) >> 1);
    }
    total
}

fn total_n_queens(n: i32) -> i32 {
    queen_bits((1u32 << n) - 1, 0, 0, 0)
}

// Cách 4: bitmask + đối xứng gương. Hàng 0 chỉ thử nửa trái rồi nhân đôi;
// n lẻ thì cộng riêng cột giữa.
fn total_n_queens_mirror(n: i32) -> i32 {
    let full = (1u32 << n) - 1;
    let half = n / 2;
    let mut total = 0;
    for c in 0..half {
        let bit = 1u32 << c;
        total += queen_bits(full, bit, (bit << 1) & full, bit >> 1);
    }
    total *= 2;
    if n % 2 == 1 {
        let bit = 1u32 << half;
        total += queen_bits(full, bit, (bit << 1) & full, bit >> 1);
    }
    total
}
```

Mỗi file kiểm 10 ca. Chín ca là n = 1 … 9: cả ba cách nhanh phải trả 1, 0, 0, 2, 10, 4, 40, 92, 352 (dãy A000170 trên OEIS), và vét hoán vị phải khớp tới n = 8. Ca thứ mười đi ra ngoài giới hạn đề: n = 10 và 11 phải cho 724 và 2.680 ở cả ba cách nhanh. Kết quả của cả bảy ngôn ngữ:

```text
10/10 ca đúng
```

Bản TypeScript in thêm số đo ở mục trên:

```text
n=8: bitmask 2057 lần gọi, có đối xứng 1028 lần gọi
n=12: bitmask 856189 lần gọi, có đối xứng 428094 lần gọi
n=10 vét hoán vị: 724 cách, 234.2 ms
n=10 ba mảng: 724 cách, 2.7 ms
n=13 ba mảng: 73712 cách, 406.2 ms
n=13 bitmask: 73712 cách, 46.0 ms
n=13 bitmask + đối xứng: 73712 cách, 24.6 ms
```

## Hiểu lầm và bẫy hay gặp

- **Gọi lời giải N-Queens rồi lấy độ dài.** Đúng, nhưng mỗi lời giải tốn thêm O(n²) để dựng n chuỗi chỉ để bị đếm rồi bỏ.
- **Quên cột giữa khi n lẻ.** Chỉ nhân đôi nửa trái thì n = 5 ra 8 thay vì 10, n = 7 ra 34 thay vì 40, n = 9 ra 298 thay vì 352.
- **Nhân đôi luôn cả cột giữa.** Lỗi ngược lại: n = 5 ra 12, n = 7 ra 46, n = 9 ra 406.
- **Chia cho 8 vì bàn có 8 phép đối xứng.** 92 không chia hết cho 8. Một số lời giải trùng với ảnh xoay của chính nó.
- **Rust: `free & -free` với `u32` không biên dịch.** Rust báo `error[E0600]: cannot apply unary operator '-' to type 'u32'`. Dùng `free & free.wrapping_neg()`. Bit NOT trong Rust là `!`, không phải `~`.
- **PHP `$n / 2` ra số thực khi n lẻ.** `$n / 2` với n = 5 là `2.5`. `1 << 2.5` vẫn chạy ra 4, nhưng PHP 8.1 trở lên báo `Deprecated: Implicit conversion from float 2.5 to int loses precision`. File PHP dùng `intdiv($n, 2)`.
- **Python `~x` ra số âm.** Số nguyên Python không giới hạn bit, nên `~0b0101` là `-6`. Vẫn đúng nhờ luôn AND với `full` trước khi dùng. Bỏ `full &` thì `free` có vô số bit 1, hàm đặt hậu ra ngoài bàn và đi sâu mãi: mình thử với n = 4 và nhận `RecursionError: maximum recursion depth exceeded`.
- **Python quên `nonlocal`.** Trong hàm lồng, `count += 1` mà thiếu `nonlocal count` báo `UnboundLocalError`. Cách 2 tránh hẳn chuyện này bằng cách trả về số thay vì cộng vào biến ngoài.
- **JavaScript chỉ có phép bit 32 bit.** Đủ cho n ≤ 30. Với n = 31, `1 << 31` đã là số âm.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao ảnh gương của một lời giải cũng là lời giải?
> Soi qua trục dọc đổi (r, c) thành (r, n − 1 − c). Cột vẫn khác nhau. Hai quân cùng `r − c` sau khi soi có cùng `r + c` và ngược lại, nên chúng vẫn không chung chéo nào nếu trước đó không chung.

> [!question]- n = 6 có 4 lời giải. Bao nhiêu lời giải có hậu hàng 0 ở cột 0, 1 hoặc 2?
> Đúng 2. n chẵn nên không có cột giữa, và phép soi ghép cặp mỗi lời giải nửa trái với một lời giải nửa phải.

> [!question]- `free = 0b0110`. Vòng `while` lấy ra những bit nào, theo thứ tự nào?
> `free & −free = 0b0010` (cột 1). Sau `free ^= 0b0010` còn `0b0100`, lần sau lấy ra cột 2. Rồi `free = 0` và vòng dừng.

> [!question]- Vì sao bản bitmask không có bước gỡ dấu mà vẫn đúng?
> `cols`, `left` và `right` là tham số truyền theo giá trị. Lời gọi con nhận bản đã thêm `bit`; khi quay về, lời gọi cha vẫn giữ bản cũ của nó.

## Tham khảo

- [LeetCode 52, N-Queens II](https://leetcode.com/problems/n-queens-ii/)
- [Jeff Erickson, Algorithms, chương 2: Backtracking, mục n quân hậu](https://jeffe.cs.illinois.edu/teaching/algorithms/book/02-backtracking.pdf)
- [OEIS A000170, số lời giải bài n quân hậu](https://oeis.org/A000170) · [OEIS A002562, số lời giải khác nhau sau khi bỏ đối xứng](https://oeis.org/A002562)
- [Rust: u32::wrapping_neg](https://doc.rust-lang.org/std/primitive.u32.html#method.wrapping_neg) · [PHP 8.1: các tính năng bị đánh dấu deprecated](https://www.php.net/manual/en/migration81.deprecated.php)
