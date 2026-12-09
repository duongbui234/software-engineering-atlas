---
title: "Design HashSet"
description: "Tự viết một tập số nguyên không dùng thư viện băm: từ danh sách quét O(n), mảng đánh dấu theo chỉ số, tới bảng băm xâu chuỗi và dò tuyến tính có bia mộ, kèm phép đo và các bẫy khi xóa."
date: 2026-12-09
tags: [algorithms, neetcode, hashing, design]
type: problem
lc: 705
level: intermediate
draft: false
sources:
  - https://leetcode.com/problems/design-hashset/
  - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html
  - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayList.html#remove(int)
  - https://doc.rust-lang.org/std/vec/struct.Vec.html#method.swap_remove
  - https://go.dev/ref/spec#Appending_and_copying_slices
---

> [!tldr] Đọc nhanh
> - Đề cho khóa trong [0, 10⁶] và tối đa 10⁴ lần gọi. Một mảng đánh dấu 10⁶ + 1 ô đã đủ, O(1) mỗi thao tác. Nhưng bài muốn mình tự dựng **bảng băm**: một mảng nhỏ hơn nhiều, khóa được đưa về ô `key % m`.
> - Hai khóa cùng ô là [[concepts/hash-collision|va chạm]]. Có hai cách chịu va chạm: [[concepts/separate-chaining|xâu chuỗi]] (mỗi ô giữ một danh sách nhỏ) và [[concepts/open-addressing|địa chỉ mở]] (ô đầy thì thử ô kế tiếp).
> - Số khóa chia cho số ô là [[concepts/load-factor|hệ số tải]]. Để nó quá lớn thì mỗi lần tra phải đi xa; khi vượt ngưỡng thì giãn mảng và rải lại mọi khóa.
> - Ở địa chỉ mở, xóa không được để ô trống lại. Ô trống làm vòng dò dừng sớm và khóa đứng sau "biến mất". Phải đặt một [[concepts/tombstone-deletion|bia mộ]] thay vào.

> [!info] Bối cảnh
> Đây là bài LeetCode 705, thuộc [[posts/2026-12-09-neetcode-hash-table-design|ga 09: Thiết kế bảng băm]] trên **tuyến NeetCode: Mảng và chuỗi**. Các ga trước dùng `Set` và `Map` có sẵn như một hộp đen. Ga này mở hộp ra: tự viết phần băm, phần chịu va chạm và phần giãn mảng. Bạn chỉ cần biết mảng, phép chia lấy dư và cách viết một lớp có vài phương thức.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - [[concepts/hash-set|Hash set]] (tập băm) là cấu trúc trả lời "khóa này có chưa?" trong O(1) trung bình.
> - **Hàm băm** đưa một khóa về một chỉ số ô. Ở bài này nó chỉ là `key % m`, với m là số ô.
> - **Ô** (bucket, slot) là một vị trí trong mảng chính của bảng băm.
> - [[concepts/hash-collision|Va chạm]] là khi hai khóa khác nhau rơi vào cùng một ô.
> - [[concepts/separate-chaining|Separate chaining]] (xâu chuỗi): mỗi ô giữ một danh sách các khóa rơi vào nó.
> - [[concepts/open-addressing|Open addressing]] (địa chỉ mở): mọi khóa nằm thẳng trong mảng; ô bận thì dò sang ô khác. Bài này dò tuyến tính: thử ô kế tiếp.
> - [[concepts/load-factor|Load factor]] (hệ số tải) là số khóa chia số ô.
> - [[concepts/tombstone-deletion|Tombstone]] (bia mộ) là dấu "ô này từng có khóa, đã xóa, cứ dò tiếp".
> - [[concepts/bitmask|Bitmask]] (dãy bit): mỗi bit của một số nguyên ghi một câu có hay không.
> - [[concepts/amortized-o1|Amortized O(1)]]: thỉnh thoảng có một lần tốn kém (giãn mảng), nhưng chia đều ra mỗi thao tác vẫn là O(1).

## Hình dung trước: dãy tủ gửi đồ ở siêu thị

Siêu thị có một dãy tủ gửi đồ đánh số 0 tới m − 1. Mỗi khách cầm một vé có số (khóa). Nhân viên không có sổ ghi khách nào ở tủ nào, chỉ có một quy tắc: khách số `key` dùng tủ số `key % m`. Muốn biết khách đã gửi đồ chưa, nhân viên mở đúng một tủ đó, không phải lục cả dãy.

Rắc rối đến khi hai khách cùng ra một số tủ. Siêu thị A gắn móc trong mỗi tủ, treo được nhiều túi: đó là xâu chuỗi. Siêu thị B thì mỗi tủ một túi; tủ của mình đã có người thì sang tủ kế bên: đó là dò tuyến tính. Ở siêu thị B, khi một khách lấy đồ về, nhân viên không để tủ trống trơn mà treo tấm biển "đã lấy, tìm tiếp tủ sau". Thiếu tấm biển đó, người tìm khách đứng sau sẽ thấy tủ trống, tưởng hết dãy và bỏ cuộc.

| Đời thường | Khái niệm |
|---|---|
| Số trên vé | khóa `key` |
| Quy tắc "vé số k dùng tủ k % m" | hàm băm `key % m` |
| Một triệu tủ, mỗi số vé một tủ | mảng đánh dấu theo chỉ số |
| Hai khách cùng số tủ | [[concepts/hash-collision\|va chạm]] |
| Móc treo nhiều túi trong một tủ | [[concepts/separate-chaining\|xâu chuỗi]] |
| Tủ có người thì sang tủ kế | [[concepts/open-addressing\|dò tuyến tính]] |
| Tấm biển "đã lấy, tìm tiếp" | [[concepts/tombstone-deletion\|bia mộ]] |
| Tủ đầy quá nửa thì xây dãy tủ mới gấp đôi | [[concepts/load-factor\|hệ số tải]] và giãn mảng |

```mermaid
flowchart TB
  A["contains(key)"]
  B["i = key % m"]
  C["ô i trống hẳn?"]
  D["không có<br/>trả về false"]
  E["ô i chứa key?"]
  F["có<br/>trả về true"]
  G["ô có khóa khác<br/>hoặc bia mộ:<br/>i = i + 1"]
  A --> B --> C
  C -- "có" --> D
  C -- "không" --> E
  E -- "có" --> F
  E -- "không" --> G --> C
```

## Vấn đề: một tập số nguyên không có thư viện

Viết lớp `MyHashSet` với ba phương thức. `add(key)` thêm khóa vào tập, `remove(key)` bỏ khóa ra (không có thì thôi), `contains(key)` trả về khóa có trong tập không. Khóa nằm trong [0, 10⁶], tổng số lần gọi không quá 10⁴. Không được dùng thư viện bảng băm có sẵn. [Đề gốc LeetCode 705](https://leetcode.com/problems/design-hashset/)

Ví dụ: thêm 1, thêm 2, tra 1 được `true`, tra 3 được `false`, thêm 2 lần nữa (không đổi gì), xóa 2, tra 2 được `false`.

Mình từng nghĩ bảng băm là thứ gì đó phức tạp nằm sâu trong runtime. Hóa ra phần lõi chỉ có ba ý: một mảng, một phép chia lấy dư, và một quy tắc khi hai khóa đụng nhau. Phần khó nằm ở hai chỗ ít ai nghĩ tới lúc đầu: xóa thế nào cho không làm hỏng đường tìm của khóa khác, và giãn mảng lúc nào.

## Cơ chế

### Cách 1: danh sách, quét từng phần tử

Giữ mọi khóa trong một mảng. `add` quét xem đã có chưa rồi mới thêm, `contains` quét cả mảng, `remove` tìm vị trí rồi đổi với phần tử cuối và bỏ phần tử cuối. Thứ tự trong tập không quan trọng nên đổi với cuối là hợp lệ, và tránh phải dời cả mảng.

Mỗi thao tác O(n) với n là số khóa đang có. Với 10⁴ lần gọi vẫn qua, nhưng đây là cái mốc để thấy bảng băm nhanh hơn bao nhiêu.

### Cách 2: địa chỉ trực tiếp

Khóa không vượt quá 10⁶, nên dùng luôn khóa làm chỉ số: một mảng 10⁶ + 1 ô, ô `key` ghi có hay không. Ba thao tác đều O(1), không có va chạm nào.

Cái giá là bộ nhớ, và nó phụ thuộc ngôn ngữ nhiều hơn mình tưởng. Mình đo trong Python và PHP:

| Cách lưu 10⁶ + 1 ô | Bộ nhớ |
|---|---|
| Python `[False] * 1000001` | 8 000 064 byte (mỗi ô là một con trỏ 8 byte) |
| Python `bytearray(1000001)` | 1 000 058 byte |
| Python `bytearray(125001)`, mỗi khóa 1 bit | 125 058 byte |
| PHP `array_fill(0, 1000001, false)` | khoảng 16,8 MB |
| PHP `str_repeat("0", 1000001)` | khoảng 1 MB |

Bản 1 bit gọi là bitset: khóa `key` nằm ở từ thứ `key >> 5` (từ 32 bit) hoặc `key >> 6` (từ 64 bit), bit thứ `key & 31` hoặc `key & 63`. Bật bit bằng `|=`, tắt bằng `&= ~`, đọc bằng dịch phải rồi `& 1`.

Cách này chỉ dùng được khi khóa là số nguyên nhỏ và dày. Khóa là chuỗi, hoặc số nguyên tới 2³¹, thì không thể có một ô cho mỗi khóa.

### Cách 3: xâu chuỗi

Dùng m ô, m nhỏ hơn nhiều so với khoảng khóa. Mỗi ô giữ một danh sách nhỏ các khóa có cùng `key % m`. Ba thao tác đều chỉ quét danh sách của đúng một ô.

```mermaid
flowchart TB
  K["add(1541)"]
  H["1541 % 769 = 3"]
  subgraph B3["ô số 3"]
    direction LR
    X["3"] --> Y["772"] --> Z["1541"]
  end
  K --> H --> B3
```

Nếu các khóa rải đều, mỗi danh sách dài trung bình bằng hệ số tải α = n / m, nên mỗi thao tác tốn O(1 + α). Bản trong code bắt đầu với m = 769. Khi n vượt 0,75 · m, nó dựng mảng mới 2m + 1 ô và rải lại từng khóa, vì `key % m` đổi khi m đổi. Lần giãn đó tốn O(n), nhưng mỗi lần giãn mảng gấp đôi nên chia đều ra mỗi `add` vẫn là [[concepts/amortized-o1|O(1) khấu hao]]. Ngưỡng 0,75 cũng là hệ số tải mặc định của `HashMap` trong Java.

**Vì sao số ô nên là số nguyên tố.** `key % m` chỉ nhìn phần dư. Nếu m = 1024 thì phần dư chỉ phụ thuộc 10 bit thấp nhất của khóa, và mọi khóa có 10 bit thấp giống nhau đều dồn một ô. Mình cho 1000 khóa là bội của 1024 vào hai bảng:

| Số ô m | Số ô có khóa | Ô đông nhất |
|---|---|---|
| 1024 | 1 | 1000 khóa |
| 1031 (số nguyên tố) | 1000 | 1 khóa |

Với m = 1024, bảng băm thành một danh sách dài 1000. Số nguyên tố không có ước chung với bước nhảy của dữ liệu, nên các khóa cách đều nhau vẫn rải ra. Thư viện thật thường dùng m là lũy thừa của 2 cho phép `&` nhanh, nhưng trộn bit của hash trước khi lấy phần dư để bù lại.

### Cách 4: địa chỉ mở, dò tuyến tính

Không có danh sách nào: mọi khóa nằm thẳng trong một mảng phẳng. Khóa `key` thử ô `key % m`; ô đã có khóa khác thì thử ô kế tiếp, quấn về 0 khi tới cuối. `contains` dò cùng con đường đó và dừng khi gặp đúng khóa (có) hoặc gặp một ô **trống hẳn** (không có).

Chính quy tắc dừng đó làm cho việc xóa khó. Giả sử m = 17, thêm 4 rồi thêm 21. Ô 4 đã có 4 nên 21 (cũng có 21 % 17 = 4) nằm ở ô 5. Nếu xóa 4 bằng cách để ô 4 trống lại, thì `contains(21)` bắt đầu ở ô 4, thấy trống, và trả về `false`. Mình chạy thử bản sai này: nó in đúng `contains(21) = false`.

```mermaid
flowchart TB
  S1["thêm 4, thêm 21<br/>ô 4 = 4, ô 5 = 21"]
  S2["xóa 4"]
  W["ô 4 để trống"]
  WR["contains(21):<br/>ô 4 trống, dừng<br/>trả về false (sai)"]
  T["ô 4 = bia mộ"]
  TR["contains(21):<br/>ô 4 bia mộ, dò tiếp<br/>ô 5 = 21, trả về true"]
  S1 --> S2
  S2 -- "bản sai" --> W --> WR
  S2 -- "bản đúng" --> T --> TR
```

Bản đúng đặt một giá trị đặc biệt TOMB vào ô vừa xóa. Khi tra, bia mộ được coi như ô có người: dò tiếp. Khi thêm, bia mộ được coi như ô trống: tái dùng được.

Bia mộ có cái giá riêng: chúng không chứa khóa nhưng vẫn kéo dài đường dò. Bản trong code đếm cả khóa lẫn bia mộ. Khi tổng này vượt nửa mảng, nó dựng lại mảng và bỏ hết bia mộ. Mảng mới gấp đôi nếu khóa thật chiếm quá một phần tư, còn không thì giữ cỡ cũ, chỉ dọn bia mộ. Giữ hệ số tải dưới 0,5 vì dò tuyến tính hay tạo những cụm ô liền nhau: một khóa rơi vào giữa cụm phải đi tới cuối cụm.

| Cách | add / remove / contains | Bộ nhớ | Ghi chú |
|---|---|---|---|
| Danh sách | O(n) | O(n) | mốc so sánh |
| Mảng đánh dấu | O(1) | O(U), U = 10⁶ + 1 | chỉ khi khóa nhỏ và dày |
| Bitset | O(1) | O(U / 8) byte | như trên, nhỏ hơn 8 lần |
| Xâu chuỗi | O(1) trung bình | O(n + m) | giãn khi α > 0,75 |
| Dò tuyến tính | O(1) trung bình | O(m) | xóa bằng bia mộ, giữ α < 0,5 |

### Đo: năm cách

Bản TypeScript thêm n khóa ngẫu nhiên trong [0, 10⁶] rồi tra n lần. Một lần chạy trên máy mình:

| n | Cách | Thời gian |
|---|---|---|
| 10⁴ | Danh sách | khoảng 75 ms |
| 10⁴ | Xâu chuỗi | khoảng 8 ms |
| 10⁵ | Mảng bool | khoảng 4 ms |
| 10⁵ | Bitset | khoảng 4 ms |
| 10⁵ | Xâu chuỗi | khoảng 80 ms |
| 10⁵ | Dò tuyến tính | khoảng 16 ms |
| 10⁵ | `Set` có sẵn | khoảng 9 ms |

Danh sách chậm hơn xâu chuỗi khoảng 10 lần ngay ở 10⁴. Mảng đánh dấu nhanh nhất, vì nó không băm và không dò gì cả. Xâu chuỗi ở 10⁵ chậm hơn dò tuyến tính khoảng 5 lần. Mình đoán là do nó tạo một mảng JS nhỏ riêng cho mỗi ô, lại tạo lại tất cả ở mỗi lần giãn; mình chưa đo riêng phần này. Các số ms dao động vài chục phần trăm giữa các lần chạy, nên chỉ nên đọc tỉ lệ.

## Ví dụ chạy được

Mỗi file chạy năm cách trên 6 dãy thao tác viết tay (gồm biên 0 và 10⁶, khóa va chạm có chủ đích, bẫy bia mộ, 1000 khóa ép mảng giãn nhiều lần). Thêm 2 dãy 20 000 thao tác ngẫu nhiên, so từng câu trả lời với tập có sẵn của ngôn ngữ. Dãy thứ nhất dồn khóa vào [0, 300) để va chạm và bia mộ dày đặc.

[TypeScript](../code/neetcode-design-hashset/solution.ts) · [Python](../code/neetcode-design-hashset/solution.py) · [Go](../code/neetcode-design-hashset/solution.go) · [Java](../code/neetcode-design-hashset/solution.java) · [JavaScript](../code/neetcode-design-hashset/solution.js) · [PHP](../code/neetcode-design-hashset/solution.php) · [Rust](../code/neetcode-design-hashset/solution.rs)

```ts
// Khóa nằm trong [0, 10^6]. Mỗi lớp có add, remove, contains như đề.

// Cách 1: một danh sách, quét từng phần tử. O(n) mỗi thao tác.
class ListSet {
    private items: number[] = []
    add(key: number): void {
        if (!this.contains(key)) this.items.push(key)
    }
    remove(key: number): void {
        const i = this.items.indexOf(key)
        if (i >= 0) {
            this.items[i] = this.items[this.items.length - 1] // đổi với phần tử cuối rồi bỏ cuối
            this.items.pop()
        }
    }
    contains(key: number): boolean {
        return this.items.indexOf(key) >= 0
    }
}

// Cách 2: địa chỉ trực tiếp. Ô thứ key ghi có hay không. O(1), tốn 10^6 + 1 byte.
class BoolSet {
    private seen = new Uint8Array(1_000_001)
    add(key: number): void { this.seen[key] = 1 }
    remove(key: number): void { this.seen[key] = 0 }
    contains(key: number): boolean { return this.seen[key] === 1 }
}

// Cách 2b: như trên nhưng mỗi khóa chỉ tốn 1 bit: 31 251 từ 32 bit, khoảng 125 KB.
class BitSet {
    private words = new Uint32Array((1_000_001 + 31) >>> 5)
    add(key: number): void { this.words[key >>> 5] |= 1 << (key & 31) }
    remove(key: number): void { this.words[key >>> 5] &= ~(1 << (key & 31)) }
    contains(key: number): boolean { return ((this.words[key >>> 5] >>> (key & 31)) & 1) === 1 }
}

// Cách 3: xâu chuỗi (separate chaining). Mỗi ô giữ một danh sách nhỏ các khóa có cùng
// key % m. Bắt đầu với m = 769 (số nguyên tố); khi số khóa vượt 0,75 · m thì nhân đôi
// số ô (2m + 1) và rải lại. O(1) trung bình.
class ChainSet {
    private buckets: number[][] = Array.from({ length: 769 }, () => [])
    private size = 0
    private slot(key: number): number[] {
        return this.buckets[key % this.buckets.length]
    }
    add(key: number): void {
        const b = this.slot(key)
        if (b.includes(key)) return
        b.push(key)
        this.size++
        if (this.size > 0.75 * this.buckets.length) this.grow()
    }
    remove(key: number): void {
        const b = this.slot(key)
        const i = b.indexOf(key)
        if (i < 0) return
        b[i] = b[b.length - 1]
        b.pop()
        this.size--
    }
    contains(key: number): boolean {
        return this.slot(key).includes(key)
    }
    private grow(): void {
        const old = this.buckets
        this.buckets = Array.from({ length: 2 * old.length + 1 }, () => [])
        for (const b of old) for (const key of b) this.slot(key).push(key)
    }
}

// Cách 4: địa chỉ mở, dò tuyến tính. Một mảng phẳng; va chạm thì thử ô kế tiếp.
// Xóa không được để ô trống lại (sẽ cắt đứt chuỗi dò), mà đặt bia mộ TOMB.
// Giữ (khóa + bia mộ) ≤ nửa mảng; khi vượt thì dựng lại mảng và bỏ hết bia mộ.
const EMPTY = -1
const TOMB = -2
class ProbeSet {
    private slots = new Int32Array(17).fill(EMPTY)
    private size = 0
    private tombs = 0
    private find(key: number): number {
        const cap = this.slots.length
        let i = key % cap
        while (this.slots[i] !== EMPTY) { // bia mộ không dừng vòng dò
            if (this.slots[i] === key) return i
            i = (i + 1) % cap
        }
        return -1
    }
    add(key: number): void {
        if (this.find(key) >= 0) return
        if ((this.size + this.tombs + 1) * 2 > this.slots.length) {
            this.rebuild(this.size * 4 > this.slots.length ? 2 * this.slots.length + 1 : this.slots.length)
        }
        const cap = this.slots.length
        let i = key % cap
        while (this.slots[i] !== EMPTY && this.slots[i] !== TOMB) i = (i + 1) % cap
        if (this.slots[i] === TOMB) this.tombs-- // tái dùng bia mộ đầu tiên gặp
        this.slots[i] = key
        this.size++
    }
    remove(key: number): void {
        const i = this.find(key)
        if (i < 0) return
        this.slots[i] = TOMB
        this.size--
        this.tombs++
    }
    contains(key: number): boolean {
        return this.find(key) >= 0
    }
    private rebuild(cap: number): void {
        const old = this.slots
        this.slots = new Int32Array(cap).fill(EMPTY)
        this.size = 0
        this.tombs = 0
        for (const key of old) if (key >= 0) this.add(key)
    }
}
```

```python
# Khóa nằm trong [0, 10^6]. Mỗi lớp có add, remove, contains như đề.


# Cách 1: một danh sách, quét từng phần tử. O(n) mỗi thao tác.
class ListSet:
    def __init__(self):
        self.items = []

    def add(self, key: int) -> None:
        if key not in self.items:
            self.items.append(key)

    def remove(self, key: int) -> None:
        if key in self.items:
            i = self.items.index(key)
            self.items[i] = self.items[-1]  # đổi với phần tử cuối rồi bỏ cuối
            self.items.pop()

    def contains(self, key: int) -> bool:
        return key in self.items


# Cách 2: địa chỉ trực tiếp. bytearray tốn đúng 1 byte mỗi ô;
# [False] * (10**6 + 1) thì tốn 8 byte mỗi ô (mỗi ô là một con trỏ).
class BoolSet:
    def __init__(self):
        self.seen = bytearray(1_000_001)

    def add(self, key: int) -> None:
        self.seen[key] = 1

    def remove(self, key: int) -> None:
        self.seen[key] = 0

    def contains(self, key: int) -> bool:
        return self.seen[key] == 1


# Cách 2b: mỗi khóa 1 bit, 125 001 byte.
class BitSet:
    def __init__(self):
        self.bits = bytearray((1_000_001 + 7) // 8)

    def add(self, key: int) -> None:
        self.bits[key >> 3] |= 1 << (key & 7)

    def remove(self, key: int) -> None:
        self.bits[key >> 3] &= ~(1 << (key & 7)) & 0xFF  # ~ trong Python cho số âm

    def contains(self, key: int) -> bool:
        return (self.bits[key >> 3] >> (key & 7)) & 1 == 1


# Cách 3: xâu chuỗi. Mỗi ô giữ một list các khóa có cùng key % m. Bắt đầu với m = 769
# (số nguyên tố); khi số khóa vượt 0,75 · m thì đổi sang 2m + 1 ô và rải lại.
class ChainSet:
    def __init__(self):
        self.buckets = [[] for _ in range(769)]  # [[]] * 769 sẽ là 769 tên của CÙNG một list
        self.size = 0

    def _slot(self, key: int) -> list:
        return self.buckets[key % len(self.buckets)]

    def add(self, key: int) -> None:
        b = self._slot(key)
        if key in b:
            return
        b.append(key)
        self.size += 1
        if self.size > 0.75 * len(self.buckets):
            self._grow()

    def remove(self, key: int) -> None:
        b = self._slot(key)
        if key in b:
            i = b.index(key)
            b[i] = b[-1]
            b.pop()
            self.size -= 1

    def contains(self, key: int) -> bool:
        return key in self._slot(key)

    def _grow(self) -> None:
        old = self.buckets
        self.buckets = [[] for _ in range(2 * len(old) + 1)]
        for b in old:
            for key in b:
                self._slot(key).append(key)


# Cách 4: địa chỉ mở, dò tuyến tính, xóa bằng bia mộ TOMB.
# Giữ (khóa + bia mộ) ≤ nửa mảng; khi vượt thì dựng lại mảng và bỏ hết bia mộ.
EMPTY, TOMB = -1, -2


class ProbeSet:
    def __init__(self, cap: int = 17):
        self.slots = [EMPTY] * cap
        self.size = 0
        self.tombs = 0

    def _find(self, key: int) -> int:
        cap = len(self.slots)
        i = key % cap
        while self.slots[i] != EMPTY:  # bia mộ không dừng vòng dò
            if self.slots[i] == key:
                return i
            i = (i + 1) % cap
        return -1

    def add(self, key: int) -> None:
        if self._find(key) >= 0:
            return
        cap = len(self.slots)
        if (self.size + self.tombs + 1) * 2 > cap:
            self._rebuild(2 * cap + 1 if self.size * 4 > cap else cap)
            cap = len(self.slots)
        i = key % cap
        while self.slots[i] != EMPTY and self.slots[i] != TOMB:
            i = (i + 1) % cap
        if self.slots[i] == TOMB:
            self.tombs -= 1  # tái dùng bia mộ đầu tiên gặp
        self.slots[i] = key
        self.size += 1

    def remove(self, key: int) -> None:
        i = self._find(key)
        if i >= 0:
            self.slots[i] = TOMB
            self.size -= 1
            self.tombs += 1

    def contains(self, key: int) -> bool:
        return self._find(key) >= 0

    def _rebuild(self, cap: int) -> None:
        old = self.slots
        self.slots = [EMPTY] * cap
        self.size = self.tombs = 0
        for key in old:
            if key >= 0:
                self.add(key)
```

```go
// Khóa nằm trong [0, 10^6]. Mỗi kiểu có Add, Remove, Contains như đề.

// Cách 1: một slice, quét từng phần tử. O(n) mỗi thao tác.
type ListSet struct{ items []int }

func (s *ListSet) index(key int) int {
	for i, v := range s.items {
		if v == key {
			return i
		}
	}
	return -1
}
func (s *ListSet) Add(key int) {
	if s.index(key) < 0 {
		s.items = append(s.items, key)
	}
}
func (s *ListSet) Remove(key int) {
	if i := s.index(key); i >= 0 {
		last := len(s.items) - 1
		s.items[i] = s.items[last] // đổi với phần tử cuối rồi cắt bỏ cuối
		s.items = s.items[:last]
	}
}
func (s *ListSet) Contains(key int) bool { return s.index(key) >= 0 }

// Cách 2: địa chỉ trực tiếp, 1 byte mỗi ô (bool trong Go chiếm 1 byte).
type BoolSet struct{ seen [1_000_001]bool }

func (s *BoolSet) Add(key int)           { s.seen[key] = true }
func (s *BoolSet) Remove(key int)        { s.seen[key] = false }
func (s *BoolSet) Contains(key int) bool { return s.seen[key] }

// Cách 2b: mỗi khóa 1 bit, 15 626 từ 64 bit.
type BitSet struct{ words [(1_000_001 + 63) / 64]uint64 }

func (s *BitSet) Add(key int)           { s.words[key>>6] |= 1 << (key & 63) }
func (s *BitSet) Remove(key int)        { s.words[key>>6] &^= 1 << (key & 63) }
func (s *BitSet) Contains(key int) bool { return s.words[key>>6]>>(key&63)&1 == 1 }

// Cách 3: xâu chuỗi. Mỗi ô là một slice các khóa có cùng key % m. Bắt đầu m = 769
// (số nguyên tố); khi số khóa vượt 0,75 · m thì đổi sang 2m + 1 ô và rải lại.
type ChainSet struct {
	buckets [][]int
	size    int
}

func NewChainSet() *ChainSet { return &ChainSet{buckets: make([][]int, 769)} }

func (s *ChainSet) Add(key int) {
	h := key % len(s.buckets)
	for _, v := range s.buckets[h] {
		if v == key {
			return
		}
	}
	s.buckets[h] = append(s.buckets[h], key) // phải gán lại: append có thể trả về mảng mới
	s.size++
	if s.size*4 > 3*len(s.buckets) {
		s.grow()
	}
}
func (s *ChainSet) Remove(key int) {
	h := key % len(s.buckets)
	b := s.buckets[h]
	for i, v := range b {
		if v == key {
			b[i] = b[len(b)-1]
			s.buckets[h] = b[:len(b)-1] // cắt b cục bộ thôi thì ô h vẫn dài như cũ
			s.size--
			return
		}
	}
}
func (s *ChainSet) Contains(key int) bool {
	for _, v := range s.buckets[key%len(s.buckets)] {
		if v == key {
			return true
		}
	}
	return false
}
func (s *ChainSet) grow() {
	old := s.buckets
	s.buckets = make([][]int, 2*len(old)+1)
	for _, b := range old {
		for _, key := range b {
			h := key % len(s.buckets)
			s.buckets[h] = append(s.buckets[h], key)
		}
	}
}

// Cách 4: địa chỉ mở, dò tuyến tính, xóa bằng bia mộ tomb.
// Giữ (khóa + bia mộ) ≤ nửa mảng; khi vượt thì dựng lại mảng và bỏ hết bia mộ.
const (
	empty = -1
	tomb  = -2
)

type ProbeSet struct {
	slots       []int
	size, tombs int
}

func NewProbeSet() *ProbeSet { return &ProbeSet{slots: filled(17)} }

func filled(n int) []int {
	a := make([]int, n)
	for i := range a {
		a[i] = empty
	}
	return a
}
func (s *ProbeSet) find(key int) int {
	n := len(s.slots)
	for i := key % n; s.slots[i] != empty; i = (i + 1) % n { // bia mộ không dừng vòng dò
		if s.slots[i] == key {
			return i
		}
	}
	return -1
}
func (s *ProbeSet) Add(key int) {
	if s.find(key) >= 0 {
		return
	}
	if (s.size+s.tombs+1)*2 > len(s.slots) {
		n := len(s.slots)
		if s.size*4 > n {
			n = 2*n + 1
		}
		s.rebuild(n)
	}
	n := len(s.slots)
	i := key % n
	for s.slots[i] != empty && s.slots[i] != tomb {
		i = (i + 1) % n
	}
	if s.slots[i] == tomb {
		s.tombs-- // tái dùng bia mộ đầu tiên gặp
	}
	s.slots[i] = key
	s.size++
}
func (s *ProbeSet) Remove(key int) {
	if i := s.find(key); i >= 0 {
		s.slots[i] = tomb
		s.size--
		s.tombs++
	}
}
func (s *ProbeSet) Contains(key int) bool { return s.find(key) >= 0 }
func (s *ProbeSet) rebuild(n int) {
	old := s.slots
	s.slots, s.size, s.tombs = filled(n), 0, 0
	for _, key := range old {
		if key >= 0 {
			s.Add(key)
		}
	}
}
```

```java
// Khóa nằm trong [0, 10^6]. Mỗi lớp có add, remove, contains như đề.
interface IntSet {
    void add(int key);
    void remove(int key);
    boolean contains(int key);
}

// Cách 1: một danh sách, quét từng phần tử. O(n) mỗi thao tác.
static class ListSet implements IntSet {
    private final ArrayList<Integer> items = new ArrayList<>();
    public void add(int key) { if (!contains(key)) items.add(key); }
    public void remove(int key) {
        int i = items.indexOf(key); // indexOf so bằng equals, không phải ==
        if (i >= 0) {
            items.set(i, items.get(items.size() - 1)); // đổi với phần tử cuối rồi bỏ cuối
            items.remove(items.size() - 1);
        }
    }
    public boolean contains(int key) { return items.indexOf(key) >= 0; }
}

// Cách 2: địa chỉ trực tiếp, 1 byte mỗi ô (boolean[] dùng 1 byte mỗi phần tử trên HotSpot).
static class BoolSet implements IntSet {
    private final boolean[] seen = new boolean[1_000_001];
    public void add(int key) { seen[key] = true; }
    public void remove(int key) { seen[key] = false; }
    public boolean contains(int key) { return seen[key]; }
}

// Cách 2b: mỗi khóa 1 bit, 15 626 từ long.
static class BitSet implements IntSet {
    private final long[] words = new long[(1_000_001 + 63) / 64];
    public void add(int key) { words[key >>> 6] |= 1L << (key & 63); } // 1L, không phải 1
    public void remove(int key) { words[key >>> 6] &= ~(1L << (key & 63)); }
    public boolean contains(int key) { return (words[key >>> 6] >>> (key & 63) & 1L) == 1L; }
}

// Cách 3: xâu chuỗi. Mỗi ô là một danh sách các khóa có cùng key % m. Bắt đầu m = 769
// (số nguyên tố); khi số khóa vượt 0,75 · m thì đổi sang 2m + 1 ô và rải lại.
static class ChainSet implements IntSet {
    private ArrayList<Integer>[] buckets = newBuckets(769);
    private int size = 0;

    @SuppressWarnings("unchecked")
    private static ArrayList<Integer>[] newBuckets(int m) {
        ArrayList<Integer>[] b = new ArrayList[m];
        for (int i = 0; i < m; i++) b[i] = new ArrayList<>();
        return b;
    }
    private ArrayList<Integer> slot(int key) { return buckets[key % buckets.length]; }
    public void add(int key) {
        ArrayList<Integer> b = slot(key);
        if (b.contains(key)) return;
        b.add(key);
        if (++size * 4 > 3 * buckets.length) grow();
    }
    public void remove(int key) {
        // b.remove(key) với int là xóa theo VỊ TRÍ key; phải bọc thành Integer.
        if (slot(key).remove(Integer.valueOf(key))) size--;
    }
    public boolean contains(int key) { return slot(key).contains(key); }
    private void grow() {
        ArrayList<Integer>[] old = buckets;
        buckets = newBuckets(2 * old.length + 1);
        for (ArrayList<Integer> b : old) for (int key : b) slot(key).add(key);
    }
}

// Cách 4: địa chỉ mở, dò tuyến tính, xóa bằng bia mộ TOMB.
// Giữ (khóa + bia mộ) ≤ nửa mảng; khi vượt thì dựng lại mảng và bỏ hết bia mộ.
static final int EMPTY = -1, TOMB = -2;

static class ProbeSet implements IntSet {
    private int[] slots = filled(17);
    private int size = 0, tombs = 0;

    private static int[] filled(int n) {
        int[] a = new int[n];
        Arrays.fill(a, EMPTY);
        return a;
    }
    private int find(int key) {
        int n = slots.length;
        for (int i = key % n; slots[i] != EMPTY; i = (i + 1) % n) { // bia mộ không dừng vòng dò
            if (slots[i] == key) return i;
        }
        return -1;
    }
    public void add(int key) {
        if (find(key) >= 0) return;
        if ((size + tombs + 1) * 2 > slots.length) {
            rebuild(size * 4 > slots.length ? 2 * slots.length + 1 : slots.length);
        }
        int n = slots.length, i = key % n;
        while (slots[i] != EMPTY && slots[i] != TOMB) i = (i + 1) % n;
        if (slots[i] == TOMB) tombs--; // tái dùng bia mộ đầu tiên gặp
        slots[i] = key;
        size++;
    }
    public void remove(int key) {
        int i = find(key);
        if (i >= 0) { slots[i] = TOMB; size--; tombs++; }
    }
    public boolean contains(int key) { return find(key) >= 0; }
    private void rebuild(int n) {
        int[] old = slots;
        slots = filled(n);
        size = 0;
        tombs = 0;
        for (int key : old) if (key >= 0) add(key);
    }
}
```

```js
// Khóa nằm trong [0, 10^6]. Mỗi lớp có add, remove, contains như đề.

// Cách 1: một danh sách, quét từng phần tử. O(n) mỗi thao tác.
class ListSet {
    items = []
    add(key) {
        if (!this.contains(key)) this.items.push(key)
    }
    remove(key) {
        const i = this.items.indexOf(key)
        if (i >= 0) {
            this.items[i] = this.items[this.items.length - 1] // đổi với phần tử cuối rồi bỏ cuối
            this.items.pop()
        }
    }
    contains(key) {
        return this.items.indexOf(key) >= 0
    }
}

// Cách 2: địa chỉ trực tiếp. Ô thứ key ghi có hay không. O(1), tốn 10^6 + 1 byte.
class BoolSet {
    seen = new Uint8Array(1_000_001)
    add(key) { this.seen[key] = 1 }
    remove(key) { this.seen[key] = 0 }
    contains(key) { return this.seen[key] === 1 }
}

// Cách 2b: như trên nhưng mỗi khóa chỉ tốn 1 bit: 31 251 từ 32 bit, khoảng 125 KB.
class BitSet {
    words = new Uint32Array((1_000_001 + 31) >>> 5)
    add(key) { this.words[key >>> 5] |= 1 << (key & 31) }
    remove(key) { this.words[key >>> 5] &= ~(1 << (key & 31)) }
    contains(key) { return ((this.words[key >>> 5] >>> (key & 31)) & 1) === 1 }
}

// Cách 3: xâu chuỗi (separate chaining). Mỗi ô giữ một danh sách nhỏ các khóa có cùng
// key % m. Bắt đầu với m = 769 (số nguyên tố); khi số khóa vượt 0,75 · m thì nhân đôi
// số ô (2m + 1) và rải lại. O(1) trung bình.
class ChainSet {
    buckets = Array.from({ length: 769 }, () => [])
    size = 0
    slot(key) {
        return this.buckets[key % this.buckets.length]
    }
    add(key) {
        const b = this.slot(key)
        if (b.includes(key)) return
        b.push(key)
        this.size++
        if (this.size > 0.75 * this.buckets.length) this.grow()
    }
    remove(key) {
        const b = this.slot(key)
        const i = b.indexOf(key)
        if (i < 0) return
        b[i] = b[b.length - 1]
        b.pop()
        this.size--
    }
    contains(key) {
        return this.slot(key).includes(key)
    }
    grow() {
        const old = this.buckets
        this.buckets = Array.from({ length: 2 * old.length + 1 }, () => [])
        for (const b of old) for (const key of b) this.slot(key).push(key)
    }
}

// Cách 4: địa chỉ mở, dò tuyến tính. Một mảng phẳng; va chạm thì thử ô kế tiếp.
// Xóa không được để ô trống lại (sẽ cắt đứt chuỗi dò), mà đặt bia mộ TOMB.
// Giữ (khóa + bia mộ) ≤ nửa mảng; khi vượt thì dựng lại mảng và bỏ hết bia mộ.
const EMPTY = -1
const TOMB = -2
class ProbeSet {
    slots = new Int32Array(17).fill(EMPTY)
    size = 0
    tombs = 0
    find(key) {
        const cap = this.slots.length
        let i = key % cap
        while (this.slots[i] !== EMPTY) { // bia mộ không dừng vòng dò
            if (this.slots[i] === key) return i
            i = (i + 1) % cap
        }
        return -1
    }
    add(key) {
        if (this.find(key) >= 0) return
        if ((this.size + this.tombs + 1) * 2 > this.slots.length) {
            this.rebuild(this.size * 4 > this.slots.length ? 2 * this.slots.length + 1 : this.slots.length)
        }
        const cap = this.slots.length
        let i = key % cap
        while (this.slots[i] !== EMPTY && this.slots[i] !== TOMB) i = (i + 1) % cap
        if (this.slots[i] === TOMB) this.tombs-- // tái dùng bia mộ đầu tiên gặp
        this.slots[i] = key
        this.size++
    }
    remove(key) {
        const i = this.find(key)
        if (i < 0) return
        this.slots[i] = TOMB
        this.size--
        this.tombs++
    }
    contains(key) {
        return this.find(key) >= 0
    }
    rebuild(cap) {
        const old = this.slots
        this.slots = new Int32Array(cap).fill(EMPTY)
        this.size = 0
        this.tombs = 0
        for (const key of old) if (key >= 0) this.add(key)
    }
}
```

```php
<?php
// Khóa nằm trong [0, 10^6]. Mảng PHP vốn đã là bảng băm có thứ tự, nên bốn lớp dưới
// chỉ dùng mảng như một dãy chỉ số 0..n−1, để tự làm phần băm.

// Cách 1: một danh sách, quét từng phần tử. O(n) mỗi thao tác.
class ListSet {
    private array $items = [];
    public function add(int $key): void {
        if (!$this->contains($key)) $this->items[] = $key;
    }
    public function remove(int $key): void {
        $i = array_search($key, $this->items, true); // true: so sánh chặt ===
        if ($i !== false) {                          // !== false: vị trí 0 cũng là "có"
            $this->items[$i] = $this->items[count($this->items) - 1];
            array_pop($this->items);
        }
    }
    public function contains(int $key): bool {
        return in_array($key, $this->items, true);
    }
}

// Cách 2: địa chỉ trực tiếp. Một chuỗi 10^6 + 1 byte, mỗi byte là "0" hoặc "1".
// (array_fill(0, 10**6 + 1, false) tốn khoảng 16 MB vì mỗi ô là một zval.)
class BoolSet {
    private string $seen;
    public function __construct() { $this->seen = str_repeat("0", 1_000_001); }
    public function add(int $key): void { $this->seen[$key] = "1"; }
    public function remove(int $key): void { $this->seen[$key] = "0"; }
    public function contains(int $key): bool { return $this->seen[$key] === "1"; }
}

// Cách 2b: mỗi khóa 1 bit, 15 626 số nguyên 64 bit.
class BitSet {
    private array $words;
    public function __construct() { $this->words = array_fill(0, intdiv(1_000_001 + 63, 64), 0); }
    public function add(int $key): void { $this->words[$key >> 6] |= 1 << ($key & 63); }
    public function remove(int $key): void { $this->words[$key >> 6] &= ~(1 << ($key & 63)); }
    public function contains(int $key): bool { return (($this->words[$key >> 6] >> ($key & 63)) & 1) === 1; }
}

// Cách 3: xâu chuỗi. Mỗi ô là một mảng các khóa có cùng key % m. Bắt đầu m = 769
// (số nguyên tố); khi số khóa vượt 0,75 · m thì đổi sang 2m + 1 ô và rải lại.
class ChainSet {
    private array $buckets;
    private int $size = 0;
    public function __construct() { $this->buckets = array_fill(0, 769, []); }
    public function add(int $key): void {
        $h = $key % count($this->buckets);
        if (in_array($key, $this->buckets[$h], true)) return;
        $this->buckets[$h][] = $key; // ghi thẳng vào $this->buckets[$h]; $b = $this->buckets[$h] là bản sao
        if (++$this->size * 4 > 3 * count($this->buckets)) $this->grow();
    }
    public function remove(int $key): void {
        $h = $key % count($this->buckets);
        $i = array_search($key, $this->buckets[$h], true);
        if ($i === false) return;
        $b = &$this->buckets[$h]; // tham chiếu, để sửa đúng ô gốc
        $b[$i] = $b[count($b) - 1];
        array_pop($b);
        unset($b);
        $this->size--;
    }
    public function contains(int $key): bool {
        return in_array($key, $this->buckets[$key % count($this->buckets)], true);
    }
    private function grow(): void {
        $old = $this->buckets;
        $m = 2 * count($old) + 1;
        $this->buckets = array_fill(0, $m, []);
        foreach ($old as $b) foreach ($b as $key) $this->buckets[$key % $m][] = $key;
    }
}

// Cách 4: địa chỉ mở, dò tuyến tính, xóa bằng bia mộ TOMBSTONE.
// Giữ (khóa + bia mộ) ≤ nửa mảng; khi vượt thì dựng lại mảng và bỏ hết bia mộ.
const FREE = -1;  // không đặt tên EMPTY: empty là từ khóa của PHP
const TOMBSTONE = -2;

class ProbeSet {
    private array $slots;
    private int $size = 0;
    private int $tombs = 0;
    public function __construct() { $this->slots = array_fill(0, 17, FREE); }
    private function find(int $key): int {
        $n = count($this->slots);
        for ($i = $key % $n; $this->slots[$i] !== FREE; $i = ($i + 1) % $n) { // bia mộ không dừng vòng dò
            if ($this->slots[$i] === $key) return $i;
        }
        return -1;
    }
    public function add(int $key): void {
        if ($this->find($key) >= 0) return;
        $n = count($this->slots);
        if (($this->size + $this->tombs + 1) * 2 > $n) {
            $this->rebuild($this->size * 4 > $n ? 2 * $n + 1 : $n);
            $n = count($this->slots);
        }
        $i = $key % $n;
        while ($this->slots[$i] !== FREE && $this->slots[$i] !== TOMBSTONE) $i = ($i + 1) % $n;
        if ($this->slots[$i] === TOMBSTONE) $this->tombs--; // tái dùng bia mộ đầu tiên gặp
        $this->slots[$i] = $key;
        $this->size++;
    }
    public function remove(int $key): void {
        $i = $this->find($key);
        if ($i >= 0) {
            $this->slots[$i] = TOMBSTONE;
            $this->size--;
            $this->tombs++;
        }
    }
    public function contains(int $key): bool { return $this->find($key) >= 0; }
    private function rebuild(int $n): void {
        $old = $this->slots;
        $this->slots = array_fill(0, $n, FREE);
        $this->size = $this->tombs = 0;
        foreach ($old as $key) if ($key >= 0) $this->add($key);
    }
}
```

```rust
// Khóa nằm trong [0, 10^6]. Mỗi kiểu có add, remove, contains như đề.

// Cách 1: một Vec, quét từng phần tử. O(n) mỗi thao tác.
struct ListSet {
    items: Vec<i32>,
}
impl ListSet {
    fn new() -> Self { ListSet { items: Vec::new() } }
    fn add(&mut self, key: i32) {
        if !self.contains(key) {
            self.items.push(key);
        }
    }
    fn remove(&mut self, key: i32) {
        if let Some(i) = self.items.iter().position(|&v| v == key) {
            self.items.swap_remove(i); // đổi với phần tử cuối rồi bỏ cuối, O(1)
        }
    }
    fn contains(&self, key: i32) -> bool { self.items.contains(&key) }
}

// Cách 2: địa chỉ trực tiếp, 1 byte mỗi ô.
struct BoolSet {
    seen: Vec<bool>,
}
impl BoolSet {
    fn new() -> Self { BoolSet { seen: vec![false; 1_000_001] } }
    fn add(&mut self, key: i32) { self.seen[key as usize] = true; }
    fn remove(&mut self, key: i32) { self.seen[key as usize] = false; }
    fn contains(&self, key: i32) -> bool { self.seen[key as usize] }
}

// Cách 2b: mỗi khóa 1 bit, 15 626 từ u64.
struct BitSet {
    words: Vec<u64>,
}
impl BitSet {
    fn new() -> Self { BitSet { words: vec![0; (1_000_001 + 63) / 64] } }
    fn add(&mut self, key: i32) { self.words[key as usize >> 6] |= 1u64 << (key & 63); }
    fn remove(&mut self, key: i32) { self.words[key as usize >> 6] &= !(1u64 << (key & 63)); }
    fn contains(&self, key: i32) -> bool { self.words[key as usize >> 6] >> (key & 63) & 1 == 1 }
}

// Cách 3: xâu chuỗi. Mỗi ô là một Vec các khóa có cùng key % m. Bắt đầu m = 769
// (số nguyên tố); khi số khóa vượt 0,75 · m thì đổi sang 2m + 1 ô và rải lại.
struct ChainSet {
    buckets: Vec<Vec<i32>>,
    size: usize,
}
impl ChainSet {
    fn new() -> Self { ChainSet { buckets: vec![Vec::new(); 769], size: 0 } }
    fn slot(&self, key: i32) -> usize { key as usize % self.buckets.len() }
    fn add(&mut self, key: i32) {
        let h = self.slot(key);
        if self.buckets[h].contains(&key) {
            return;
        }
        self.buckets[h].push(key);
        self.size += 1;
        if self.size * 4 > 3 * self.buckets.len() {
            self.grow();
        }
    }
    fn remove(&mut self, key: i32) {
        let h = self.slot(key);
        if let Some(i) = self.buckets[h].iter().position(|&v| v == key) {
            self.buckets[h].swap_remove(i);
            self.size -= 1;
        }
    }
    fn contains(&self, key: i32) -> bool { self.buckets[self.slot(key)].contains(&key) }
    fn grow(&mut self) {
        let m = 2 * self.buckets.len() + 1;
        let old = std::mem::replace(&mut self.buckets, vec![Vec::new(); m]);
        for key in old.into_iter().flatten() {
            self.buckets[key as usize % m].push(key);
        }
    }
}

// Cách 4: địa chỉ mở, dò tuyến tính, xóa bằng bia mộ TOMB.
// Giữ (khóa + bia mộ) ≤ nửa mảng; khi vượt thì dựng lại mảng và bỏ hết bia mộ.
const EMPTY: i32 = -1;
const TOMB: i32 = -2;

struct ProbeSet {
    slots: Vec<i32>,
    size: usize,
    tombs: usize,
}
impl ProbeSet {
    fn new() -> Self { ProbeSet { slots: vec![EMPTY; 17], size: 0, tombs: 0 } }
    fn find(&self, key: i32) -> Option<usize> {
        let n = self.slots.len();
        let mut i = key as usize % n;
        while self.slots[i] != EMPTY { // bia mộ không dừng vòng dò
            if self.slots[i] == key {
                return Some(i);
            }
            i = (i + 1) % n;
        }
        None
    }
    fn add(&mut self, key: i32) {
        if self.find(key).is_some() {
            return;
        }
        let n = self.slots.len();
        if (self.size + self.tombs + 1) * 2 > n {
            self.rebuild(if self.size * 4 > n { 2 * n + 1 } else { n });
        }
        let n = self.slots.len();
        let mut i = key as usize % n;
        while self.slots[i] != EMPTY && self.slots[i] != TOMB {
            i = (i + 1) % n;
        }
        if self.slots[i] == TOMB {
            self.tombs -= 1; // tái dùng bia mộ đầu tiên gặp
        }
        self.slots[i] = key;
        self.size += 1;
    }
    fn remove(&mut self, key: i32) {
        if let Some(i) = self.find(key) {
            self.slots[i] = TOMB;
            self.size -= 1;
            self.tombs += 1;
        }
    }
    fn contains(&self, key: i32) -> bool { self.find(key).is_some() }
    fn rebuild(&mut self, n: usize) {
        let old = std::mem::replace(&mut self.slots, vec![EMPTY; n]);
        self.size = 0;
        self.tombs = 0;
        for key in old {
            if key >= 0 {
                self.add(key);
            }
        }
    }
}
```

Mọi file in `8/8 ca đúng`. Bản TypeScript và JavaScript in thêm bản sai, phép thử số nguyên tố và phép đo ở trên. Bản Python in thêm số byte của ba cách lưu mảng đánh dấu.

```text
bản sai: xóa 4 xong, contains(21) = false
m=1024: khóa rơi vào 1 ô, ô đông nhất có 1000 khóa
m=1031: khóa rơi vào 1000 ô, ô đông nhất có 1 khóa
n=10000: danh sách 76.3 ms; xâu chuỗi 7.5 ms
n=100000: mảng bool 3.5 ms; mảng bit 3.7 ms; xâu chuỗi 75.7 ms; dò tuyến tính 16.1 ms; Set có sẵn 8.4 ms
8/8 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- **Xóa ở địa chỉ mở bằng cách để ô trống.** Như phần Cơ chế: khóa đứng sau trong cùng đường dò không tìm thấy nữa. Đặt bia mộ, và nhớ dọn bia mộ khi chúng nhiều lên.
- **Quên rải lại khi giãn mảng.** Chép mảng cũ sang đầu mảng mới là sai: `key % m` đổi theo m, nên mỗi khóa phải được tính lại ô.
- **Chọn m là lũy thừa của 2 rồi lấy `key % m`.** Khóa có cùng bit thấp dồn một ô: 1000 bội của 1024 vào đúng một ô với m = 1024.
- **Phần dư của số âm.** Khóa ở bài này không âm, nhưng hash code tổng quát thì có thể âm. `-7 % 3` cho `-1` trong JS, Java, Go, PHP, Rust và cho `2` trong Python. Chỉ số âm thì sai ô hoặc văng lỗi. Dùng `((h % m) + m) % m`, `Math.floorMod` trong Java, hay `rem_euclid` trong Rust.
- **Python `[[]] * 769`.** Đó là 769 tên trỏ vào **cùng một** list; thêm vào ô 0 là thêm vào mọi ô. Phải viết `[[] for _ in range(769)]`.
- **Java `list.remove(key)` với `key` kiểu `int`.** Java chọn `remove(int index)`, xóa theo vị trí chứ không theo giá trị. Mình chạy thử `remove(1000)` trên danh sách 3 phần tử: `IndexOutOfBoundsException`. Còn `remove(1)` lặng lẽ xóa phần tử thứ hai. Phải viết `remove(Integer.valueOf(key))`.
- **Java so `Integer` bằng `==`.** `Integer` từ −128 tới 127 được cache, nên `127 == 127` là `true` nhưng `1000 == 1000` là `false`, vì đó là hai đối tượng khác nhau. `contains` và `indexOf` dùng `equals` nên đúng; vòng lặp tự viết với `==` trên `Integer` thì sai.
- **Go quên gán lại slice.** `append` có thể trả về một mảng mới, và cắt `b = b[:len(b)-1]` chỉ đổi biến cục bộ `b`. Phải gán lại `s.buckets[h] = …`, nếu không ô trong bảng vẫn dài như cũ.
- **PHP: mảng đã là bảng băm.** `$a[$key] = true` và `isset($a[$key])` là cả lời giải, nhưng đề muốn mình tự viết. Khi tự viết: `array_search` trả về `0` cho phần tử đầu, nên phải so `!== false`. `$b = $this->buckets[$h]` là một bản sao, sửa `$b` không sửa bảng. Và `EMPTY` không đặt làm tên hằng được, vì `empty` là từ khóa.
- **Dịch bit quá 31 bit.** Trong JS, `1 << 31` là số âm và `1 << 32` bằng `1`; vì vậy bitset JS dùng từ 32 bit. Java cần `1L << x` cho từ `long`; viết `1 << x` thì x được lấy theo mod 32.
- **Rust `swap_remove` đổi thứ tự.** Nó O(1) vì đưa phần tử cuối vào chỗ trống. Với một tập thì thứ tự không quan trọng, nhưng đừng dùng nó khi cần giữ thứ tự.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao dò tuyến tính không được xóa bằng cách để ô trống lại?
> Vì `contains` dừng ở ô trống đầu tiên. Một khóa bị đẩy qua ô vừa xóa sẽ không còn tìm thấy. Ví dụ m = 17, thêm 4 và 21 (cả hai về ô 4), xóa 4 bằng ô trống: `contains(21)` dừng ở ô 4 và trả về `false`.

> [!question]- Bảng có m = 1024 ô, mọi khóa là bội của 1024. Chuyện gì xảy ra, và đổi m thế nào?
> Mọi khóa có phần dư 0 nên dồn vào ô 0; bảng thành một danh sách và mỗi thao tác O(n). Đổi m sang một số nguyên tố như 1031, hoặc trộn bit của khóa trước khi lấy phần dư.

> [!question]- Khi nào mảng đánh dấu tốt hơn bảng băm?
> Khi khóa là số nguyên trong một khoảng nhỏ và số khóa thật sự dùng chiếm phần lớn khoảng đó. Lúc đó nó nhanh nhất và không có va chạm. Khi khoảng khóa lớn (tới 2³¹) hoặc khóa là chuỗi, nó không làm được.

> [!question]- Hệ số tải là gì, và vì sao giãn mảng không làm `add` thành O(n)?
> Hệ số tải α = số khóa / số ô; độ dài trung bình một chuỗi bằng α. Một lần giãn tốn O(n), nhưng mảng gấp đôi sau mỗi lần giãn, nên từ lần giãn này tới lần sau có khoảng n lần `add` rẻ. Chia đều ra, mỗi `add` vẫn là O(1) khấu hao.

> [!question]- Nếu chỉ thêm rồi xóa liên tục, số khóa luôn nhỏ, bảng dò tuyến tính có vấn đề gì?
> Bia mộ chồng chất dù khóa thật ít. Đường dò ngày càng dài, và nếu không có ô trống hẳn nào thì `contains` của khóa không có sẽ quay vòng mãi. Phải đếm bia mộ và dựng lại mảng (cùng cỡ) khi chúng nhiều.

## Tham khảo

- [LeetCode 705: Design HashSet](https://leetcode.com/problems/design-hashset/)
- [Java SE 21: HashMap](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html). Phần nói về hệ số tải mặc định 0,75 và rehash.
- [Java SE 21: ArrayList.remove(int)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayList.html#remove(int))
- [Rust std: Vec::swap_remove](https://doc.rust-lang.org/std/vec/struct.Vec.html#method.swap_remove)
- [The Go Programming Language Specification: Appending to and copying slices](https://go.dev/ref/spec#Appending_and_copying_slices)
