---
title: "Ma trận"
description: "Bốn bài trên lưới hai chiều cùng một mẹo: dùng chính ma trận (hoặc vài biến chỉ số) làm bộ nhớ phụ, thay vì cấp phát một lưới hay một tập thứ hai."
date: 2026-11-28T21:00:00+07:00
tags: [algorithms, neetcode, matrices]
type: learn
level: intermediate
series: neetcode-misc
part: 6
draft: false
sources:
  - https://leetcode.com/problems/rotate-image/
  - https://leetcode.com/problems/spiral-matrix/
  - https://leetcode.com/problems/set-matrix-zeroes/
  - https://leetcode.com/problems/detect-squares/
---

> [!tldr] Đọc nhanh
> - Cả bốn bài của ga hỏi cùng một câu: **thông tin cần nhớ có cất được ngay trong lưới, hoặc trong vài biến chỉ số, không?** Trả lời được thì bộ nhớ phụ từ O(m·n) xuống O(1).
> - Rotate Image: xoay 90° theo chiều kim đồng hồ = transpose (tráo `a[i][j]` với `a[j][i]`, chỉ nửa trên) rồi đảo từng hàng. Không cần ma trận thứ hai.
> - Spiral Matrix: bốn biên `top, bottom, left, right` thay cho ma trận `visited`. Đi hết một cạnh thì co biên đó vào; hai phép kiểm giữa vòng giữ cho ma trận một hàng hay một cột không bị đi lại.
> - Set Matrix Zeroes (bài neo): hàng 0 và cột 0 của chính ma trận làm sổ ghi hàng nào, cột nào phải hoá 0. Ô `(0, 0)` bị hai việc dùng chung, nên lưu riêng hai cờ trước khi ghi đè.
> - Detect Squares: hình vuông song song trục chỉ cần hai điểm cùng cột là biết cạnh, hai góc còn lại bị ép vị trí; tra bộ đếm điểm rồi **nhân** số lần xuất hiện, vì điểm trùng tọa độ là những hình vuông khác nhau.

> [!info] Bối cảnh
> Đây là ga thứ sáu của [[series/neetcode-misc|tuyến NeetCode: Kỹ thuật tổng hợp]], ngay sau [[posts/2026-11-28-neetcode-intervals|ga MISC-05: Khoảng]]. Bài không gắn với dự án riêng nào của mình. Bạn chỉ cần biết mảng hai chiều, vòng lặp lồng nhau và một bảng băm; không cần đọc ga trước.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Ma trận** (matrix) là mảng hai chiều `m` hàng, `n` cột; `a[i][j]` là ô ở hàng `i`, cột `j`, đếm từ 0. **Ma trận vuông** có `m = n`.
> - **Tại chỗ** (in-place) là sửa thẳng trên mảng đầu vào, chỉ dùng thêm O(1) biến, không cấp phát mảng mới cùng cỡ.
> - **Đường chéo chính** là các ô `a[i][i]`, từ góc trên trái xuống góc dưới phải.
> - [[concepts/in-place-transpose|In-Place Transpose]] (chuyển vị tại chỗ) là lật ma trận vuông qua đường chéo chính bằng cách tráo `a[i][j]` với `a[j][i]` cho mọi `i < j`.
> - [[concepts/boundary-shrinking|Boundary Shrinking]] (co biên) là giữ bốn biên trên, dưới, trái, phải và co một biên vào sau mỗi cạnh đã đi, thay cho việc đánh dấu ô đã thăm.
> - [[concepts/marker-row-and-column|Marker Row And Column]] (hàng và cột làm dấu) là dùng hàng 0 và cột 0 của chính ma trận làm hai mảng cờ.
> - [[concepts/axis-aligned-square-counting|Axis-Aligned Square Counting]] (đếm hình vuông song song trục) là suy ra cạnh từ hai điểm cùng cột rồi tra hai góc còn lại trong bộ đếm.
> - [[concepts/hash-map|Hash Map]] (bảng băm) là cấu trúc tra khóa ra giá trị trong O(1) trung bình; ở đây khóa là tọa độ, giá trị là số lần điểm đó xuất hiện.

## Hình dung trước: tấm bảng ghim ở phòng trực

Mình trực ở một phòng điều phối có một tấm bảng ghim chia ô, và quy định là **không được mang tấm bảng thứ hai vào phòng**. Sáng, sếp bảo xoay cả bảng 90° cho khớp với bản đồ treo tường; mình không gỡ hết ra chép sang bảng khác, mà lật các tấm thẻ qua đường chéo rồi đảo từng hàng. Trưa, mình đọc thông báo theo vòng xoắn ốc từ mép ngoài vào giữa; thay vì đánh dấu từng thẻ đã đọc, mình chỉ dời bốn thanh nam châm ở bốn mép vào trong sau mỗi cạnh. Chiều, có thẻ báo "hỏng"; quy định là thẻ hỏng thì gạch bỏ cả hàng lẫn cả cột của nó. Mình không có sổ riêng, nên ghi chú ngay ở hàng trên cùng và cột ngoài cùng của bảng, chỉ có ô góc là phải nhớ riêng trong đầu vì nó thuộc cả hai. Tối, sếp hỏi với một chiếc ghim mới cắm xuống thì có bao nhiêu hình vuông lấy ghim đó làm góc; mình nhìn dọc cột của nó, mỗi ghim cùng cột cho biết cạnh, và hai góc kia chỉ còn đúng một chỗ để tìm.

| Đời thường | Khái niệm |
|---|---|
| Không được mang bảng thứ hai vào phòng | Làm tại chỗ, bộ nhớ phụ O(1) |
| Lật thẻ qua đường chéo rồi đảo từng hàng | [[concepts/in-place-transpose\|In-Place Transpose]], Rotate Image |
| Bốn thanh nam châm dời vào sau mỗi cạnh | [[concepts/boundary-shrinking\|Boundary Shrinking]], Spiral Matrix |
| Ghi chú ở hàng trên cùng và cột ngoài cùng | [[concepts/marker-row-and-column\|Marker Row And Column]], Set Matrix Zeroes |
| Ô góc thuộc cả hai, phải nhớ riêng | Hai cờ `firstRowZero`, `firstColZero` |
| Ghim cùng cột cho biết cạnh, hai góc kia bị ép chỗ | [[concepts/axis-aligned-square-counting\|Axis-Aligned Square Counting]], Detect Squares |
| Ba ghim chồng một chỗ là ba hình vuông | Nhân số lần xuất hiện, không cộng |

```mermaid
flowchart TB
  A["Bài trên lưới<br/>cần nhớ gì?"]
  B["Vị trí mới<br/>của mỗi ô?"]
  C["Transpose<br/>rồi đảo hàng"]
  D["Ô nào<br/>đã đi qua?"]
  E["Bốn biên<br/>co dần"]
  F["Hàng, cột nào<br/>phải hoá 0?"]
  G["Hàng 0, cột 0<br/>làm dấu + 2 cờ"]
  H["Điểm nào<br/>đã thêm?"]
  I["Bộ đếm tọa độ<br/>nhân số lần"]
  A --> B
  B -- "có" --> C
  B -- "không" --> D
  D -- "có" --> E
  D -- "không" --> F
  F -- "có" --> G
  F -- "không" --> H
  H --> I
```

Bốn hộp kết quả là bốn bài của ga. Ba bài đầu cất thông tin ngay trong lưới hoặc trong vài biến chỉ số; bài cuối không có lưới để mượn, nên bộ đếm tọa độ chính là "lưới thưa" của nó.

## Vấn đề: lưới thứ hai thì dễ, nhưng tốn gấp đôi

Mình từng nghĩ bài ma trận nào cũng giải được bằng cách dựng thêm một lưới: xoay thì chép sang `new[j][n-1-i]`, xoắn ốc thì giữ `visited[m][n]`, hoá 0 thì gom mọi `(i, j)` chứa 0 vào một tập rồi quét lại. Cả ba đều đúng, và đều tốn O(m·n) bộ nhớ thêm. Rotate Image cấm hẳn việc đó (đề đòi sửa tại chỗ). Set Matrix Zeroes thì cho qua, nhưng phần follow-up hỏi thẳng: O(m·n) là tệ, O(m + n) tốt hơn, có làm được bằng bộ nhớ hằng số không?

Câu hỏi của ga là: **thông tin cần nhớ có chỗ nào để cất ngay trong dữ liệu đã có không?** Với xoay, thứ tự hai phép lật làm thay việc nhớ vị trí mới. Với xoắn ốc, bốn biên tóm gọn cả vùng đã đi. Với hoá 0, chính hàng đầu và cột đầu sắp bị ghi đè cũng là chỗ ghi chú. Detect Squares là bài thiết kế (lớp có `add` và `count`), không có lưới cho sẵn; ở đó câu hỏi đổi thành: cần tra gì để khỏi thử mọi bộ ba điểm?

## Cơ chế

<figure class="figure-map" style="--ar: 3 / 4">
<div class="frame"><iframe data-archify="../diagrams/neetcode-matrices/zeroes.html" title="Set Matrix Zeroes trên &#91;&#91;0,1,2,0],[3,4,5,2],[1,3,1,5&#93;&#93;" loading="lazy"></iframe></div>
<figcaption><span><b>Hình 1.</b> Set Matrix Zeroes trên <code>&#91;&#91;0,1,2,0],[3,4,5,2],[1,3,1,5&#93;&#93;</code>: lưu hai cờ trước, quét và ghi dấu vào hàng 0 / cột 0, hoá 0 phần bên trong theo dấu, rồi mới xử lý cột 0 và hàng 0 bằng cờ đã lưu. Kết quả là <code>&#91;&#91;0,0,0,0],[0,4,5,0],[0,3,1,0&#93;&#93;</code>, không cấp phát mảng phụ nào.</span><a href="../diagrams/neetcode-matrices/zeroes.html" target="_blank" rel="noopener">Mở toàn màn hình</a></figcaption>
</figure>

### Khuôn chung: tìm chỗ cất ngay trong dữ liệu

Cả bốn lời giải đi theo cùng một hình dạng:

1. Viết ra cách dễ nhất, dùng một lưới hay một tập thứ hai, và ghi rõ lưới đó nhớ **thông tin gì**.
2. Hỏi xem thông tin đó có cấu trúc gọn hơn không: một thứ tự thao tác, vài biến biên, một hàng và một cột.
3. Tìm chỗ cất nó trong dữ liệu sẵn có, và chỉ ra ô nào bị **dùng chung cho hai việc**.
4. Lưu riêng phần dùng chung đó vào một hai biến **trước khi** ghi đè.

Bước 4 là chỗ cả ga hay sai nhất: ô `(0, 0)` ở Set Matrix Zeroes, hàng cuối cùng còn lại ở Spiral Matrix, nửa tam giác dưới ở Rotate Image.

### Rotate Image: hai phép lật thay cho một phép xoay

Đề cho ma trận vuông `n × n`, `1 ≤ n ≤ 20`, và đòi xoay 90° theo chiều kim đồng hồ **tại chỗ**. Ô `(i, j)` sau khi xoay nằm ở `(j, n − 1 − i)`. Mình tách phép đó làm hai phép lật, mỗi phép chỉ là tráo cặp ô:

| Bước | Ô `(i, j)` đi tới | Cách làm |
|---|---|---|
| Transpose | `(j, i)` | tráo `a[i][j]` với `a[j][i]`, chỉ khi `i < j` |
| Đảo từng hàng | `(j, n − 1 − i)` | đảo ngược mỗi hàng |

Đó là [[concepts/in-place-transpose|In-Place Transpose]]. Vì sao chỉ nửa trên? Nếu vòng `j` chạy từ 0, mỗi cặp bị tráo hai lần và trở lại chỗ cũ: transpose thành phép đồng nhất, và kết quả chỉ còn là phép đảo hàng (`[[3,2,1],[6,5,4],[9,8,7]]` thay vì `[[7,4,1],[8,5,2],[9,6,3]]`). Đảo nhầm thứ tự các hàng (`reverse` cả ma trận) sau transpose thì ra xoay ngược chiều kim đồng hồ: `[[3,6,9],[2,5,8],[1,4,7]]`. O(n²) thời gian, O(1) bộ nhớ thêm.

### Spiral Matrix: bốn biên thay cho ma trận visited

Đề cho ma trận `m × n` (`1 ≤ m, n ≤ 10`, không nhất thiết vuông) và hỏi các phần tử theo thứ tự xoắn ốc chiều kim đồng hồ. Thay cho `visited`, mình giữ bốn biên. Đó là [[concepts/boundary-shrinking|Boundary Shrinking]]: mỗi vòng đi bốn cạnh, và xong cạnh nào thì co biên của cạnh đó.

| Cạnh | Đi | Co biên |
|---|---|---|
| trên | `left → right` trên hàng `top` | `top++` |
| phải | `top → bottom` trên cột `right` | `right--` |
| dưới | `right → left` trên hàng `bottom`, **nếu** `top ≤ bottom` | `bottom--` |
| trái | `bottom → top` trên cột `left`, **nếu** `left ≤ right` | `left++` |

Hai chữ "nếu" là phần dùng chung của bài này. Sau hai cạnh đầu, biên có thể đã vượt nhau ngay giữa vòng: ma trận chỉ còn một hàng thì cạnh trên đã đọc hết nó, và cạnh dưới mà đi tiếp sẽ đọc lại hàng đó theo chiều ngược. Bỏ hai phép kiểm thì `[[1,2,3,4]]` ra `[1,2,3,4,3,2,1]`, và ma trận 3 × 4 có thêm một số 6 thừa ở cuối. Vòng ngoài dừng khi `top > bottom` hoặc `left > right`. O(m·n) thời gian, O(1) bộ nhớ ngoài mảng kết quả.

### Set Matrix Zeroes: hàng 0 và cột 0 làm sổ ghi chú

Đây là bài neo. Đề cho ma trận `m × n` (`1 ≤ m, n ≤ 200`, giá trị từ `−2³¹` tới `2³¹ − 1`): ô nào bằng 0 thì hoá 0 cả hàng và cả cột của nó, tại chỗ. Cách ngây thơ, hoá 0 ngay khi gặp, làm hỏng việc vì các số 0 mới đẻ ra lại bị coi là số 0 gốc: `[[0,1],[1,1]]` thành toàn 0 thay vì `[[0,0],[0,1]]`. Vì vậy phải **ghi lại trước, hoá 0 sau**, và câu hỏi chỉ còn là ghi vào đâu.

Một tập các tọa độ tốn O(m·n); hai mảng cờ `rowZero[m]`, `colZero[n]` tốn O(m + n). [[concepts/marker-row-and-column|Marker Row And Column]] cất hai mảng cờ đó ngay trong hàng 0 (cờ của các cột) và cột 0 (cờ của các hàng). Những ô đó đằng nào cũng sẽ bị hoá 0 nếu cờ bật, nên ghi đè lên chúng không mất gì, **trừ** việc hàng 0 và cột 0 có chứa số 0 gốc hay không. Hai điều đó phải lưu vào hai biến trước khi quét. Hình 1 chạy đủ năm bước:

| Bước | Làm gì | Vì sao ở đây |
|---|---|---|
| 1 | `firstRowZero`, `firstColZero` = hàng 0, cột 0 có 0 gốc không | bước 2 sẽ ghi đè lên chúng |
| 2 | gặp `a[i][j] = 0` thì ghi `a[i][0] = 0`, `a[0][j] = 0` | sổ ghi chú là hàng 0, cột 0 |
| 3 | với `i, j ≥ 1`: hoá 0 nếu `a[i][0]` hoặc `a[0][j]` là 0 | đọc sổ, chưa đụng vào sổ |
| 4 | `firstColZero` thì hoá 0 cả cột 0 | cờ đã lưu, không đọc `a[0][0]` |
| 5 | `firstRowZero` thì hoá 0 cả hàng 0 | như trên |

Ô `(0, 0)` vừa là cờ của hàng 0 vừa là cờ của cột 0, nên bản tiết kiệm nhất chỉ giữ một biến phụ và để `a[0][0]` gánh một trong hai việc. Code ở dưới giữ hai cờ cho dễ đọc; cả hai cách đều O(1). Lỗi kinh điển là đọc `a[0][0]` để quyết định cột 0: với `[[1,0],[1,1]]`, số 0 ở `(0, 1)` ghi dấu vào `a[0][0]`, và cột 0 bị hoá 0 oan, ra `[[0,0],[0,0]]` thay vì `[[0,0],[1,0]]`. Bước 3 mà quét cả hàng 0 và cột 0 thì cũng sai theo kiểu đó: `[[1,0,3],[4,5,6],[7,8,9]]` thành toàn 0 thay vì `[[0,0,0],[4,0,6],[7,0,9]]`. O(m·n) thời gian, O(1) bộ nhớ thêm.

### Detect Squares: hai điểm cùng cột là đủ biết cạnh

Đề là một lớp có `add(point)` và `count(point)`, tọa độ từ 0 tới 1000, tổng cộng tối đa 3000 lần gọi. `count` hỏi có bao nhiêu cách chọn ba điểm đã thêm để cùng điểm truy vấn tạo một hình vuông **có diện tích dương**, cạnh song song trục. Điểm có thể được thêm nhiều lần, và mỗi bản là một điểm riêng.

Thử mọi bộ ba điểm là O(k³). [[concepts/axis-aligned-square-counting|Axis-Aligned Square Counting]] bỏ được hai tầng vòng lặp: với truy vấn `(x, y)`, mỗi điểm `(x, py)` cùng cột và khác hàng cho ngay cạnh có dấu `d = py − y`. Hai góc còn lại bị ép vào `(x + d, y), (x + d, py)` hoặc, nếu hình vuông mở sang trái, `(x − d, y), (x − d, py)`. Mình giữ một [[concepts/hash-map|bảng băm]] từ tọa độ ra số lần thêm, và mỗi phía góp `đếm(x, py) × đếm(x2, y) × đếm(x2, py)`:

```mermaid
flowchart TB
  Q["Truy vấn (x, y)"]
  P["Lấy một điểm<br/>cùng cột (x, py)"]
  K["Khác hàng?<br/>py ≠ y"]
  D["d = py − y"]
  R["Phía phải<br/>x2 = x + d"]
  L["Phía trái<br/>x2 = x − d"]
  M["Cộng c · đếm(x2, y)<br/>· đếm(x2, py)"]
  Q --> P --> K --> D --> R --> L --> M
```

Ba bẫy nằm trong chính công thức đó. Không loại `py = y` thì `d = 0`, và điểm truy vấn tự ghép với chính nó: thêm `(5, 5)` rồi hỏi `(5, 5)` ra 2 thay vì 0. Chỉ thử một phía thì sót hình vuông nằm bên trái: thêm `(11, 10), (11, 2), (3, 2)` rồi hỏi `(3, 10)`, đúng là 1, chỉ thử phía phải ra 0. Cộng thay vì nhân thì đếm sai khi có điểm trùng: ví dụ của đề thêm `(11, 2)` hai lần, đúng là 2, cộng ra 4. Bản trong ga quét cả bộ đếm và lọc điểm cùng cột, O(k) mỗi lần `count` với k điểm khác nhau; trang bài [[problems/detect-squares|Detect Squares]] giữ thêm chỉ mục theo cột để chỉ đi qua đúng các điểm cùng cột. `add` là O(1).

### Năm bài trên cùng một ga

| Bài | Điểm khác |
|---|---|
| [[problems/set-matrix-zeroes\|Set Matrix Zeroes]] | Bài neo. Hàng 0, cột 0 làm sổ ghi chú; lưu hai cờ trước khi quét; xử lý hàng 0, cột 0 sau cùng. |
| [[problems/rotate-image\|Rotate Image]] | Transpose nửa trên rồi đảo từng hàng; đảo cột thay vì hàng là xoay ngược chiều. |
| [[problems/spiral-matrix\|Spiral Matrix]] | Bốn biên co dần; kiểm `top ≤ bottom` và `left ≤ right` giữa vòng cho ma trận không vuông. |
| [[problems/detect-squares\|Detect Squares]] | Bài thiết kế: bộ đếm tọa độ, điểm cùng cột cho cạnh, thử hai phía, nhân số lần xuất hiện. |
| [[problems/transpose-matrix\|Transpose Matrix]] | Ma trận chữ nhật đổi hình `m × n` thành `n × m`, nên không tráo tại chỗ được: cấp mảng mới, gán `res[j][i] = a[i][j]`. |

Transpose Matrix là trường hợp ngược của cả ga. Mẹo tráo nửa trên đường chéo của Rotate Image chỉ đúng khi ma trận vuông, còn ma trận chữ nhật thì kết quả có hình dạng khác, nên lời giải gọn nhất là cấp mảng mới. Trang bài có thêm cách tại chỗ trên mảng phẳng bằng vòng hoán vị.

## Ví dụ chạy được

[TypeScript](../code/neetcode-matrices/matrices.ts) · [Python](../code/neetcode-matrices/matrices.py) · [Go](../code/neetcode-matrices/matrices.go) · [Java](../code/neetcode-matrices/matrices.java) · [JavaScript](../code/neetcode-matrices/matrices.js) · [PHP](../code/neetcode-matrices/matrices.php) · [Rust](../code/neetcode-matrices/matrices.rs)

```ts
// Rotate Image: transpose (tráo a[i][j] với a[j][i], nửa tam giác trên) rồi đảo từng hàng để xoay 90° theo kim đồng hồ.
function rotate(matrix: number[][]): void {
    const n = matrix.length
    for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
            [matrix[i][j], matrix[j][i]] = [matrix[j][i], matrix[i][j]] // chỉ nửa trên, nửa dưới tự khớp
        }
    }
    for (const row of matrix) row.reverse() // đảo hàng: xoay thuận; đảo cột (trước transpose) sẽ ra xoay ngược
}

// Spiral Matrix: bốn biên top/bottom/left/right thay cho ma trận visited; đi hết một cạnh thì co biên đó vào.
function spiralOrder(matrix: number[][]): number[] {
    const res: number[] = []
    let top = 0, bottom = matrix.length - 1
    let left = 0, right = matrix[0].length - 1
    while (top <= bottom && left <= right) {
        for (let j = left; j <= right; j++) res.push(matrix[top][j])
        top++
        for (let i = top; i <= bottom; i++) res.push(matrix[i][right])
        right--
        if (top <= bottom) { // hàng dưới còn chưa đi (ma trận không chỉ còn một hàng)
            for (let j = right; j >= left; j--) res.push(matrix[bottom][j])
            bottom--
        }
        if (left <= right) { // cột trái còn chưa đi (ma trận không chỉ còn một cột)
            for (let i = bottom; i >= top; i--) res.push(matrix[i][left])
            left++
        }
    }
    return res
}

// Set Matrix Zeroes: dùng hàng 0 và cột 0 của chính ma trận làm "sổ ghi chú" hàng/cột cần hoá 0.
function setZeroes(matrix: number[][]): void {
    const m = matrix.length, n = matrix[0].length
    const firstRowZero = matrix[0].some((v) => v === 0) // lưu trước khi bước đánh dấu ghi đè lên (0, *)
    const firstColZero = matrix.some((row) => row[0] === 0) // lưu trước khi bước đánh dấu ghi đè lên (*, 0)
    for (let i = 0; i < m; i++) {
        for (let j = 0; j < n; j++) {
            if (matrix[i][j] === 0) {
                matrix[i][0] = 0 // đánh dấu hàng i cần hoá 0
                matrix[0][j] = 0 // đánh dấu cột j cần hoá 0
            }
        }
    }
    for (let i = 1; i < m; i++) { // bỏ qua hàng 0 và cột 0: chúng chính là dấu, xử lý riêng ở dưới
        for (let j = 1; j < n; j++) {
            if (matrix[i][0] === 0 || matrix[0][j] === 0) matrix[i][j] = 0
        }
    }
    if (firstColZero) for (let i = 0; i < m; i++) matrix[i][0] = 0 // (0,0) dùng chung nên xử lý cột 0 bằng cờ đã lưu
    if (firstRowZero) for (let j = 0; j < n; j++) matrix[0][j] = 0 // rồi mới xử lý hàng 0, cũng bằng cờ đã lưu
}

// Detect Squares: bài thiết kế (add/count theo luồng điểm), không phải hàm thuần trên một mảng cho sẵn.
class DetectSquares {
    private countMap = new Map<string, number>() // "x,y" -> số lần điểm đó được add (trùng toạ độ vẫn tính riêng)

    add(point: [number, number]): void {
        const key = `${point[0]},${point[1]}`
        this.countMap.set(key, (this.countMap.get(key) ?? 0) + 1)
    }

    count(point: [number, number]): number {
        const [x, y] = point
        let total = 0
        for (const [key, c] of this.countMap) {
            const [px, py] = key.split(',').map(Number)
            if (px !== x || py === y) continue // cần cùng cột x, khác hàng y (cạnh > 0)
            const d = py - y // cạnh hình vuông, có dấu
            for (const x2 of [x + d, x - d]) { // hình vuông có thể mở sang bên nào cũng được, nên thử cả hai phía
                const corner1 = this.countMap.get(`${x2},${y}`) ?? 0
                const corner2 = this.countMap.get(`${x2},${py}`) ?? 0
                total += c * corner1 * corner2 // nhân, không cộng: điểm trùng toạ độ là các hình vuông khác nhau
            }
        }
        return total
    }
}
```
```python
def rotate(matrix):
    """Transpose (tráo a[i][j] với a[j][i], nửa tam giác trên) rồi đảo từng hàng để xoay 90° theo kim đồng hồ."""
    n = len(matrix)
    for i in range(n):
        for j in range(i + 1, n):
            matrix[i][j], matrix[j][i] = matrix[j][i], matrix[i][j]  # chỉ nửa trên, nửa dưới tự khớp
    for row in matrix:
        row.reverse()  # đảo hàng: xoay thuận; đảo cột (trước transpose) sẽ ra xoay ngược


def spiral_order(matrix):
    """Bốn biên top/bottom/left/right thay cho ma trận visited; đi hết một cạnh thì co biên đó vào."""
    res = []
    top, bottom = 0, len(matrix) - 1
    left, right = 0, len(matrix[0]) - 1
    while top <= bottom and left <= right:
        for j in range(left, right + 1):
            res.append(matrix[top][j])
        top += 1
        for i in range(top, bottom + 1):
            res.append(matrix[i][right])
        right -= 1
        if top <= bottom:  # hàng dưới còn chưa đi (ma trận không chỉ còn một hàng)
            for j in range(right, left - 1, -1):
                res.append(matrix[bottom][j])
            bottom -= 1
        if left <= right:  # cột trái còn chưa đi (ma trận không chỉ còn một cột)
            for i in range(bottom, top - 1, -1):
                res.append(matrix[i][left])
            left += 1
    return res


def set_zeroes(matrix):
    """Dùng hàng 0 và cột 0 của chính ma trận làm "sổ ghi chú" hàng/cột cần hoá 0."""
    m, n = len(matrix), len(matrix[0])
    first_row_zero = any(v == 0 for v in matrix[0])  # lưu trước khi bước đánh dấu ghi đè lên (0, *)
    first_col_zero = any(row[0] == 0 for row in matrix)  # lưu trước khi bước đánh dấu ghi đè lên (*, 0)
    for i in range(m):
        for j in range(n):
            if matrix[i][j] == 0:
                matrix[i][0] = 0  # đánh dấu hàng i cần hoá 0
                matrix[0][j] = 0  # đánh dấu cột j cần hoá 0
    for i in range(1, m):  # bỏ qua hàng 0 và cột 0: chúng chính là dấu, xử lý riêng ở dưới
        for j in range(1, n):
            if matrix[i][0] == 0 or matrix[0][j] == 0:
                matrix[i][j] = 0
    if first_col_zero:  # (0,0) dùng chung nên xử lý cột 0 bằng cờ đã lưu
        for i in range(m):
            matrix[i][0] = 0
    if first_row_zero:  # rồi mới xử lý hàng 0, cũng bằng cờ đã lưu
        for j in range(n):
            matrix[0][j] = 0


class DetectSquares:
    """Bài thiết kế (add/count theo luồng điểm), không phải hàm thuần trên một mảng cho sẵn."""

    def __init__(self):
        self.count_map = {}  # (x, y) -> số lần điểm đó được add (trùng toạ độ vẫn tính riêng)

    def add(self, point):
        key = (point[0], point[1])
        self.count_map[key] = self.count_map.get(key, 0) + 1

    def count(self, point):
        x, y = point
        total = 0
        for (px, py), c in self.count_map.items():
            if px != x or py == y:  # cần cùng cột x, khác hàng y (cạnh > 0)
                continue
            d = py - y  # cạnh hình vuông, có dấu
            for x2 in (x + d, x - d):  # hình vuông có thể mở sang bên nào cũng được, nên thử cả hai phía
                corner1 = self.count_map.get((x2, y), 0)
                corner2 = self.count_map.get((x2, py), 0)
                total += c * corner1 * corner2  # nhân, không cộng: điểm trùng toạ độ là các hình vuông khác nhau
        return total
```
```go
// Rotate Image: transpose (tráo a[i][j] với a[j][i], nửa tam giác trên) rồi đảo từng hàng để xoay 90° theo kim đồng hồ.
func rotate(matrix [][]int) {
	n := len(matrix)
	for i := 0; i < n; i++ {
		for j := i + 1; j < n; j++ {
			matrix[i][j], matrix[j][i] = matrix[j][i], matrix[i][j] // chỉ nửa trên, nửa dưới tự khớp
		}
	}
	for _, row := range matrix { // đảo hàng: xoay thuận; đảo cột (trước transpose) sẽ ra xoay ngược
		for l, r := 0, len(row)-1; l < r; l, r = l+1, r-1 {
			row[l], row[r] = row[r], row[l]
		}
	}
}

// Spiral Matrix: bốn biên top/bottom/left/right thay cho ma trận visited; đi hết một cạnh thì co biên đó vào.
func spiralOrder(matrix [][]int) []int {
	res := []int{}
	top, bottom := 0, len(matrix)-1
	left, right := 0, len(matrix[0])-1
	for top <= bottom && left <= right {
		for j := left; j <= right; j++ {
			res = append(res, matrix[top][j])
		}
		top++
		for i := top; i <= bottom; i++ {
			res = append(res, matrix[i][right])
		}
		right--
		if top <= bottom { // hàng dưới còn chưa đi (ma trận không chỉ còn một hàng)
			for j := right; j >= left; j-- {
				res = append(res, matrix[bottom][j])
			}
			bottom--
		}
		if left <= right { // cột trái còn chưa đi (ma trận không chỉ còn một cột)
			for i := bottom; i >= top; i-- {
				res = append(res, matrix[i][left])
			}
			left++
		}
	}
	return res
}

// Set Matrix Zeroes: dùng hàng 0 và cột 0 của chính ma trận làm "sổ ghi chú" hàng/cột cần hoá 0.
func setZeroes(matrix [][]int) {
	m, n := len(matrix), len(matrix[0])
	firstRowZero := false
	for _, v := range matrix[0] { // lưu trước khi bước đánh dấu ghi đè lên (0, *)
		if v == 0 {
			firstRowZero = true
		}
	}
	firstColZero := false
	for _, row := range matrix { // lưu trước khi bước đánh dấu ghi đè lên (*, 0)
		if row[0] == 0 {
			firstColZero = true
		}
	}
	for i := 0; i < m; i++ {
		for j := 0; j < n; j++ {
			if matrix[i][j] == 0 {
				matrix[i][0] = 0 // đánh dấu hàng i cần hoá 0
				matrix[0][j] = 0 // đánh dấu cột j cần hoá 0
			}
		}
	}
	for i := 1; i < m; i++ { // bỏ qua hàng 0 và cột 0: chúng chính là dấu, xử lý riêng ở dưới
		for j := 1; j < n; j++ {
			if matrix[i][0] == 0 || matrix[0][j] == 0 {
				matrix[i][j] = 0
			}
		}
	}
	if firstColZero { // (0,0) dùng chung nên xử lý cột 0 bằng cờ đã lưu
		for i := 0; i < m; i++ {
			matrix[i][0] = 0
		}
	}
	if firstRowZero { // rồi mới xử lý hàng 0, cũng bằng cờ đã lưu
		for j := 0; j < n; j++ {
			matrix[0][j] = 0
		}
	}
}

// DetectSquares: bài thiết kế (add/count theo luồng điểm), không phải hàm thuần trên một mảng cho sẵn.
type point struct{ x, y int }

type DetectSquares struct {
	countMap map[point]int // số lần điểm đó được add (trùng toạ độ vẫn tính riêng)
}

func NewDetectSquares() *DetectSquares {
	return &DetectSquares{countMap: map[point]int{}}
}

func (ds *DetectSquares) Add(p point) {
	ds.countMap[p]++
}

func (ds *DetectSquares) Count(q point) int {
	total := 0
	for p, c := range ds.countMap {
		if p.x != q.x || p.y == q.y { // cần cùng cột x, khác hàng y (cạnh > 0)
			continue
		}
		d := p.y - q.y // cạnh hình vuông, có dấu
		for _, x2 := range [2]int{q.x + d, q.x - d} { // hình vuông có thể mở sang bên nào cũng được, nên thử cả hai phía
			corner1 := ds.countMap[point{x2, q.y}]
			corner2 := ds.countMap[point{x2, p.y}]
			total += c * corner1 * corner2 // nhân, không cộng: điểm trùng toạ độ là các hình vuông khác nhau
		}
	}
	return total
}
```
```java
// Rotate Image: transpose (tráo a[i][j] với a[j][i], nửa tam giác trên) rồi đảo từng hàng để xoay 90° theo kim đồng hồ.
static void rotate(int[][] matrix) {
    int n = matrix.length;
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            int tmp = matrix[i][j]; // chỉ nửa trên, nửa dưới tự khớp
            matrix[i][j] = matrix[j][i];
            matrix[j][i] = tmp;
        }
    }
    for (int[] row : matrix) { // đảo hàng: xoay thuận; đảo cột (trước transpose) sẽ ra xoay ngược
        for (int l = 0, r = row.length - 1; l < r; l++, r--) {
            int tmp = row[l];
            row[l] = row[r];
            row[r] = tmp;
        }
    }
}

// Spiral Matrix: bốn biên top/bottom/left/right thay cho ma trận visited; đi hết một cạnh thì co biên đó vào.
static List<Integer> spiralOrder(int[][] matrix) {
    List<Integer> res = new ArrayList<>();
    int top = 0, bottom = matrix.length - 1;
    int left = 0, right = matrix[0].length - 1;
    while (top <= bottom && left <= right) {
        for (int j = left; j <= right; j++) res.add(matrix[top][j]);
        top++;
        for (int i = top; i <= bottom; i++) res.add(matrix[i][right]);
        right--;
        if (top <= bottom) { // hàng dưới còn chưa đi (ma trận không chỉ còn một hàng)
            for (int j = right; j >= left; j--) res.add(matrix[bottom][j]);
            bottom--;
        }
        if (left <= right) { // cột trái còn chưa đi (ma trận không chỉ còn một cột)
            for (int i = bottom; i >= top; i--) res.add(matrix[i][left]);
            left++;
        }
    }
    return res;
}

// Set Matrix Zeroes: dùng hàng 0 và cột 0 của chính ma trận làm "sổ ghi chú" hàng/cột cần hoá 0.
static void setZeroes(int[][] matrix) {
    int m = matrix.length, n = matrix[0].length;
    boolean firstRowZero = false;
    for (int v : matrix[0]) if (v == 0) firstRowZero = true; // lưu trước khi bước đánh dấu ghi đè lên (0, *)
    boolean firstColZero = false;
    for (int[] row : matrix) if (row[0] == 0) firstColZero = true; // lưu trước khi bước đánh dấu ghi đè lên (*, 0)
    for (int i = 0; i < m; i++) {
        for (int j = 0; j < n; j++) {
            if (matrix[i][j] == 0) {
                matrix[i][0] = 0; // đánh dấu hàng i cần hoá 0
                matrix[0][j] = 0; // đánh dấu cột j cần hoá 0
            }
        }
    }
    for (int i = 1; i < m; i++) { // bỏ qua hàng 0 và cột 0: chúng chính là dấu, xử lý riêng ở dưới
        for (int j = 1; j < n; j++) {
            if (matrix[i][0] == 0 || matrix[0][j] == 0) matrix[i][j] = 0;
        }
    }
    if (firstColZero) for (int i = 0; i < m; i++) matrix[i][0] = 0; // (0,0) dùng chung nên xử lý cột 0 bằng cờ đã lưu
    if (firstRowZero) for (int j = 0; j < n; j++) matrix[0][j] = 0; // rồi mới xử lý hàng 0, cũng bằng cờ đã lưu
}

// DetectSquares: bài thiết kế (add/count theo luồng điểm), không phải hàm thuần trên một mảng cho sẵn.
static class DetectSquares {
    private final Map<Long, Integer> countMap = new HashMap<>(); // khoá (x,y) đóng gói, số lần add (trùng toạ độ vẫn tính riêng)

    private static long key(int x, int y) {
        return ((long) (x + 2000) << 20) | (long) (y + 2000);
    }

    void add(int[] point) {
        long k = key(point[0], point[1]);
        countMap.merge(k, 1, Integer::sum);
    }

    int count(int[] point) {
        int x = point[0], y = point[1];
        int total = 0;
        for (Map.Entry<Long, Integer> e : countMap.entrySet()) {
            long k = e.getKey();
            int px = (int) (k >> 20) - 2000;
            int py = (int) (k & 0xFFFFF) - 2000;
            if (px != x || py == y) continue; // cần cùng cột x, khác hàng y (cạnh > 0)
            int d = py - y; // cạnh hình vuông, có dấu
            for (int x2 : new int[]{x + d, x - d}) { // hình vuông có thể mở sang bên nào cũng được, nên thử cả hai phía
                int corner1 = countMap.getOrDefault(key(x2, y), 0);
                int corner2 = countMap.getOrDefault(key(x2, py), 0);
                total += e.getValue() * corner1 * corner2; // nhân, không cộng: điểm trùng toạ độ là các hình vuông khác nhau
            }
        }
        return total;
    }
}
```
```js
// Rotate Image: transpose (tráo a[i][j] với a[j][i], nửa tam giác trên) rồi đảo từng hàng để xoay 90° theo kim đồng hồ.
function rotate(matrix) {
    const n = matrix.length
    for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
            [matrix[i][j], matrix[j][i]] = [matrix[j][i], matrix[i][j]] // chỉ nửa trên, nửa dưới tự khớp
        }
    }
    for (const row of matrix) row.reverse() // đảo hàng: xoay thuận; đảo cột (trước transpose) sẽ ra xoay ngược
}

// Spiral Matrix: bốn biên top/bottom/left/right thay cho ma trận visited; đi hết một cạnh thì co biên đó vào.
function spiralOrder(matrix) {
    const res = []
    let top = 0, bottom = matrix.length - 1
    let left = 0, right = matrix[0].length - 1
    while (top <= bottom && left <= right) {
        for (let j = left; j <= right; j++) res.push(matrix[top][j])
        top++
        for (let i = top; i <= bottom; i++) res.push(matrix[i][right])
        right--
        if (top <= bottom) { // hàng dưới còn chưa đi (ma trận không chỉ còn một hàng)
            for (let j = right; j >= left; j--) res.push(matrix[bottom][j])
            bottom--
        }
        if (left <= right) { // cột trái còn chưa đi (ma trận không chỉ còn một cột)
            for (let i = bottom; i >= top; i--) res.push(matrix[i][left])
            left++
        }
    }
    return res
}

// Set Matrix Zeroes: dùng hàng 0 và cột 0 của chính ma trận làm "sổ ghi chú" hàng/cột cần hoá 0.
function setZeroes(matrix) {
    const m = matrix.length, n = matrix[0].length
    const firstRowZero = matrix[0].some((v) => v === 0) // lưu trước khi bước đánh dấu ghi đè lên (0, *)
    const firstColZero = matrix.some((row) => row[0] === 0) // lưu trước khi bước đánh dấu ghi đè lên (*, 0)
    for (let i = 0; i < m; i++) {
        for (let j = 0; j < n; j++) {
            if (matrix[i][j] === 0) {
                matrix[i][0] = 0 // đánh dấu hàng i cần hoá 0
                matrix[0][j] = 0 // đánh dấu cột j cần hoá 0
            }
        }
    }
    for (let i = 1; i < m; i++) { // bỏ qua hàng 0 và cột 0: chúng chính là dấu, xử lý riêng ở dưới
        for (let j = 1; j < n; j++) {
            if (matrix[i][0] === 0 || matrix[0][j] === 0) matrix[i][j] = 0
        }
    }
    if (firstColZero) for (let i = 0; i < m; i++) matrix[i][0] = 0 // (0,0) dùng chung nên xử lý cột 0 bằng cờ đã lưu
    if (firstRowZero) for (let j = 0; j < n; j++) matrix[0][j] = 0 // rồi mới xử lý hàng 0, cũng bằng cờ đã lưu
}

// Detect Squares: bài thiết kế (add/count theo luồng điểm), không phải hàm thuần trên một mảng cho sẵn.
class DetectSquares {
    constructor() {
        this.countMap = new Map() // "x,y" -> số lần điểm đó được add (trùng toạ độ vẫn tính riêng)
    }

    add(point) {
        const key = `${point[0]},${point[1]}`
        this.countMap.set(key, (this.countMap.get(key) ?? 0) + 1)
    }

    count(point) {
        const [x, y] = point
        let total = 0
        for (const [key, c] of this.countMap) {
            const [px, py] = key.split(',').map(Number)
            if (px !== x || py === y) continue // cần cùng cột x, khác hàng y (cạnh > 0)
            const d = py - y // cạnh hình vuông, có dấu
            for (const x2 of [x + d, x - d]) { // hình vuông có thể mở sang bên nào cũng được, nên thử cả hai phía
                const corner1 = this.countMap.get(`${x2},${y}`) ?? 0
                const corner2 = this.countMap.get(`${x2},${py}`) ?? 0
                total += c * corner1 * corner2 // nhân, không cộng: điểm trùng toạ độ là các hình vuông khác nhau
            }
        }
        return total
    }
}
```
```php
// Rotate Image: transpose (tráo a[i][j] với a[j][i], nửa tam giác trên) rồi đảo từng hàng để xoay 90° theo kim đồng hồ.
function rotate(array &$matrix): void {
    $n = count($matrix);
    for ($i = 0; $i < $n; $i++) {
        for ($j = $i + 1; $j < $n; $j++) {
            [$matrix[$i][$j], $matrix[$j][$i]] = [$matrix[$j][$i], $matrix[$i][$j]]; // chỉ nửa trên, nửa dưới tự khớp
        }
    }
    for ($i = 0; $i < $n; $i++) $matrix[$i] = array_reverse($matrix[$i]); // đảo hàng: xoay thuận; đảo cột (trước transpose) sẽ ra xoay ngược
}

// Spiral Matrix: bốn biên top/bottom/left/right thay cho ma trận visited; đi hết một cạnh thì co biên đó vào.
function spiralOrder(array $matrix): array {
    $res = [];
    $top = 0; $bottom = count($matrix) - 1;
    $left = 0; $right = count($matrix[0]) - 1;
    while ($top <= $bottom && $left <= $right) {
        for ($j = $left; $j <= $right; $j++) $res[] = $matrix[$top][$j];
        $top++;
        for ($i = $top; $i <= $bottom; $i++) $res[] = $matrix[$i][$right];
        $right--;
        if ($top <= $bottom) { // hàng dưới còn chưa đi (ma trận không chỉ còn một hàng)
            for ($j = $right; $j >= $left; $j--) $res[] = $matrix[$bottom][$j];
            $bottom--;
        }
        if ($left <= $right) { // cột trái còn chưa đi (ma trận không chỉ còn một cột)
            for ($i = $bottom; $i >= $top; $i--) $res[] = $matrix[$i][$left];
            $left++;
        }
    }
    return $res;
}

// Set Matrix Zeroes: dùng hàng 0 và cột 0 của chính ma trận làm "sổ ghi chú" hàng/cột cần hoá 0.
function setZeroes(array &$matrix): void {
    $m = count($matrix); $n = count($matrix[0]);
    $firstRowZero = in_array(0, $matrix[0], true); // lưu trước khi bước đánh dấu ghi đè lên (0, *)
    $firstColZero = false;
    for ($i = 0; $i < $m; $i++) if ($matrix[$i][0] === 0) $firstColZero = true; // lưu trước khi bước đánh dấu ghi đè lên (*, 0)
    for ($i = 0; $i < $m; $i++) {
        for ($j = 0; $j < $n; $j++) {
            if ($matrix[$i][$j] === 0) {
                $matrix[$i][0] = 0; // đánh dấu hàng i cần hoá 0
                $matrix[0][$j] = 0; // đánh dấu cột j cần hoá 0
            }
        }
    }
    for ($i = 1; $i < $m; $i++) { // bỏ qua hàng 0 và cột 0: chúng chính là dấu, xử lý riêng ở dưới
        for ($j = 1; $j < $n; $j++) {
            if ($matrix[$i][0] === 0 || $matrix[0][$j] === 0) $matrix[$i][$j] = 0;
        }
    }
    if ($firstColZero) for ($i = 0; $i < $m; $i++) $matrix[$i][0] = 0; // (0,0) dùng chung nên xử lý cột 0 bằng cờ đã lưu
    if ($firstRowZero) for ($j = 0; $j < $n; $j++) $matrix[0][$j] = 0; // rồi mới xử lý hàng 0, cũng bằng cờ đã lưu
}

// DetectSquares: bài thiết kế (add/count theo luồng điểm), không phải hàm thuần trên một mảng cho sẵn.
class DetectSquares {
    private array $countMap = []; // "x,y" -> số lần điểm đó được add (trùng toạ độ vẫn tính riêng)

    public function add(array $point): void {
        $key = $point[0] . ',' . $point[1];
        $this->countMap[$key] = ($this->countMap[$key] ?? 0) + 1;
    }

    public function count(array $point): int {
        [$x, $y] = $point;
        $total = 0;
        foreach ($this->countMap as $key => $c) {
            [$px, $py] = array_map('intval', explode(',', $key));
            if ($px !== $x || $py === $y) continue; // cần cùng cột x, khác hàng y (cạnh > 0)
            $d = $py - $y; // cạnh hình vuông, có dấu
            foreach ([$x + $d, $x - $d] as $x2) { // hình vuông có thể mở sang bên nào cũng được, nên thử cả hai phía
                $corner1 = $this->countMap[$x2 . ',' . $y] ?? 0;
                $corner2 = $this->countMap[$x2 . ',' . $py] ?? 0;
                $total += $c * $corner1 * $corner2; // nhân, không cộng: điểm trùng toạ độ là các hình vuông khác nhau
            }
        }
        return $total;
    }
}
```
```rust
// Rotate Image: transpose (tráo a[i][j] với a[j][i], nửa tam giác trên) rồi đảo từng hàng để xoay 90° theo kim đồng hồ.
fn rotate(matrix: &mut Vec<Vec<i32>>) {
    let n = matrix.len();
    for i in 0..n {
        for j in (i + 1)..n {
            let tmp = matrix[i][j]; // chỉ nửa trên, nửa dưới tự khớp
            matrix[i][j] = matrix[j][i];
            matrix[j][i] = tmp;
        }
    }
    for row in matrix.iter_mut() {
        row.reverse(); // đảo hàng: xoay thuận; đảo cột (trước transpose) sẽ ra xoay ngược
    }
}

// Spiral Matrix: bốn biên top/bottom/left/right thay cho ma trận visited; đi hết một cạnh thì co biên đó vào.
fn spiral_order(matrix: &[Vec<i32>]) -> Vec<i32> {
    let mut res = Vec::new();
    let (mut top, mut bottom) = (0i32, matrix.len() as i32 - 1);
    let (mut left, mut right) = (0i32, matrix[0].len() as i32 - 1);
    while top <= bottom && left <= right {
        for j in left..=right {
            res.push(matrix[top as usize][j as usize]);
        }
        top += 1;
        for i in top..=bottom {
            res.push(matrix[i as usize][right as usize]);
        }
        right -= 1;
        if top <= bottom {
            // hàng dưới còn chưa đi (ma trận không chỉ còn một hàng)
            for j in (left..=right).rev() {
                res.push(matrix[bottom as usize][j as usize]);
            }
            bottom -= 1;
        }
        if left <= right {
            // cột trái còn chưa đi (ma trận không chỉ còn một cột)
            for i in (top..=bottom).rev() {
                res.push(matrix[i as usize][left as usize]);
            }
            left += 1;
        }
    }
    res
}

// Set Matrix Zeroes: dùng hàng 0 và cột 0 của chính ma trận làm "sổ ghi chú" hàng/cột cần hoá 0.
fn set_zeroes(matrix: &mut Vec<Vec<i32>>) {
    let m = matrix.len();
    let n = matrix[0].len();
    let first_row_zero = matrix[0].iter().any(|&v| v == 0); // lưu trước khi bước đánh dấu ghi đè lên (0, *)
    let first_col_zero = (0..m).any(|i| matrix[i][0] == 0); // lưu trước khi bước đánh dấu ghi đè lên (*, 0)
    for i in 0..m {
        for j in 0..n {
            if matrix[i][j] == 0 {
                matrix[i][0] = 0; // đánh dấu hàng i cần hoá 0
                matrix[0][j] = 0; // đánh dấu cột j cần hoá 0
            }
        }
    }
    for i in 1..m {
        // bỏ qua hàng 0 và cột 0: chúng chính là dấu, xử lý riêng ở dưới
        for j in 1..n {
            if matrix[i][0] == 0 || matrix[0][j] == 0 {
                matrix[i][j] = 0;
            }
        }
    }
    if first_col_zero {
        // (0,0) dùng chung nên xử lý cột 0 bằng cờ đã lưu
        for i in 0..m {
            matrix[i][0] = 0;
        }
    }
    if first_row_zero {
        // rồi mới xử lý hàng 0, cũng bằng cờ đã lưu
        for j in 0..n {
            matrix[0][j] = 0;
        }
    }
}

// DetectSquares: bài thiết kế (add/count theo luồng điểm), không phải hàm thuần trên một mảng cho sẵn.
struct DetectSquares {
    count_map: HashMap<(i32, i32), i32>, // (x, y) -> số lần điểm đó được add (trùng toạ độ vẫn tính riêng)
}

impl DetectSquares {
    fn new() -> Self {
        DetectSquares { count_map: HashMap::new() }
    }

    fn add(&mut self, point: [i32; 2]) {
        *self.count_map.entry((point[0], point[1])).or_insert(0) += 1;
    }

    fn count(&self, point: [i32; 2]) -> i32 {
        let (x, y) = (point[0], point[1]);
        let mut total = 0;
        for (&(px, py), &c) in self.count_map.iter() {
            if px != x || py == y {
                continue; // cần cùng cột x, khác hàng y (cạnh > 0)
            }
            let d = py - y; // cạnh hình vuông, có dấu
            for x2 in [x + d, x - d] {
                // hình vuông có thể mở sang bên nào cũng được, nên thử cả hai phía
                let corner1 = *self.count_map.get(&(x2, y)).unwrap_or(&0);
                let corner2 = *self.count_map.get(&(x2, py)).unwrap_or(&0);
                total += c * corner1 * corner2; // nhân, không cộng: điểm trùng toạ độ là các hình vuông khác nhau
            }
        }
        total
    }
}
```

Các tab trích cả bốn lời giải của file; phần chạy thử nằm phía dưới trong file. Mỗi file chạy 25 ca: sáu cho Rotate Image (có 1 × 1, số âm và ca bắt lỗi xoay nhầm hướng), sáu cho Spiral Matrix (có ma trận rộng hơn cao, cao hơn rộng, một hàng, một cột), sáu cho Set Matrix Zeroes (có số 0 ở `(0, 0)`, số 0 chỉ ở cột 0, toàn 0 và một hàng) và bảy cho Detect Squares (có ví dụ của đề, điểm trùng nhân chồng, chỉ có điểm truy vấn và thiếu góc). Đáp án mong đợi được tính trước bằng vét cạn độc lập: xoay bằng mảng mới, mô phỏng xoắn ốc, tìm số 0 bằng một tập, và thử mọi bộ ba điểm.

```text
25/25 ca đúng
```

Chạy bằng `node matrices.ts`, `python3 matrices.py`, `go run matrices.go`, `java matrices.java`, `node matrices.js`, `php matrices.php` hoặc `rustc --edition 2021 -O matrices.rs -o /tmp/matrices && /tmp/matrices`. Cả bảy bản in cùng một dòng trên.

## Hiểu lầm và bẫy hay gặp

- Hoá 0 ngay khi gặp số 0 ở Set Matrix Zeroes. Số 0 mới lại kéo thêm hàng và cột khác: `[[0,1],[1,1]]` thành toàn 0 thay vì `[[0,0],[0,1]]`.
- Đọc `a[0][0]` làm cờ của cột 0. Ô đó cũng nhận dấu của hàng 0, nên `[[1,0],[1,1]]` ra `[[0,0],[0,0]]` thay vì `[[0,0],[1,0]]`. Lưu cờ riêng trước khi quét.
- Để bước hoá 0 phần trong quét cả hàng 0 và cột 0. Sổ ghi chú bị sửa giữa chừng khi đang đọc: `[[1,0,3],[4,5,6],[7,8,9]]` thành toàn 0.
- Transpose với `j` chạy từ 0 thay vì từ `i + 1`. Mỗi cặp bị tráo hai lần, transpose thành không làm gì, và Rotate Image chỉ còn đảo hàng.
- Đảo nhầm chiều ở Rotate Image. Sau transpose, đảo **từng hàng** là xoay thuận chiều kim đồng hồ; đảo thứ tự các hàng (hay đảo từng cột) là xoay ngược.
- Bỏ hai phép kiểm giữa vòng ở Spiral Matrix. Ma trận vuông có thể vẫn chạy đúng, nhưng `[[1,2,3,4]]` ra `[1,2,3,4,3,2,1]`. Thử luôn ma trận một hàng, một cột và không vuông.
- Ở Detect Squares, dùng một tập thay cho bộ đếm, hoặc cộng thay vì nhân. Điểm trùng tọa độ là những hình vuông khác nhau: ví dụ của đề ra 2, tập ra 1, cộng ra 4.
- Quên loại `py = y` hoặc chỉ thử một phía ở Detect Squares. Cạnh 0 không phải hình vuông, và hình vuông có thể mở sang trái lẫn phải.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao Rotate Image chỉ tráo khi `i < j`?
> Tráo `a[i][j]` với `a[j][i]` đã xử lý cả hai ô của cặp. Nếu vòng lặp cũng đi qua `(j, i)` thì cặp bị tráo lần nữa và trở về chỗ cũ. Ô trên đường chéo `(i, i)` thì tráo với chính nó, bỏ qua cũng được.

> [!question]- Xoay `[[1,2],[3,4]]` 90° theo chiều kim đồng hồ bằng hai phép lật ra gì?
> Transpose: `[[1,3],[2,4]]`. Đảo từng hàng: `[[3,1],[4,2]]`. Kiểm bằng công thức: ô `(0, 0)` (số 1) đi tới `(0, n − 1 − 0) = (0, 1)`, đúng là số 1 ở hàng 0, cột 1.

> [!question]- Spiral Matrix trên `[[1],[2],[3]]` cần phép kiểm nào?
> Cạnh trên đọc 1, `top` thành 1. Cạnh phải đọc 2, 3, `right` thành −1. Giờ `left = 0 > right = −1`, nên phép kiểm `left ≤ right` chặn cạnh trái, không đọc lại 3 và 2. Kết quả `[1, 2, 3]`.

> [!question]- Ở Set Matrix Zeroes, vì sao hàng 0 và cột 0 được xử lý sau cùng?
> Chúng là sổ ghi chú. Bước hoá 0 phần trong phải đọc sổ còn nguyên. Nếu hàng 0 có số 0 gốc mà mình hoá 0 nó trước, mọi cột trông như đều có dấu, và cả phần bên trong thành 0.

> [!question]- Đã thêm `(1, 1), (1, 3), (3, 1), (3, 3), (3, 3)`. `count((1, 1))` ra bao nhiêu?
> Điểm cùng cột với `(1, 1)` là `(1, 3)`, cạnh `d = 2`. Phía phải cần `(3, 1)` (1 lần) và `(3, 3)` (2 lần): góp `1 × 1 × 2 = 2`. Phía trái cần `(−1, 1)`, không có. Đáp án 2.

## Tham khảo

- [Rotate Image](https://leetcode.com/problems/rotate-image/) · [Spiral Matrix](https://leetcode.com/problems/spiral-matrix/) · [Set Matrix Zeroes](https://leetcode.com/problems/set-matrix-zeroes/) · [Detect Squares](https://leetcode.com/problems/detect-squares/), đề gốc, giới hạn đầu vào và câu hỏi follow-up về bộ nhớ hằng số của Set Matrix Zeroes
