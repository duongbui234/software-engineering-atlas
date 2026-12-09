---
title: "Thiết kế bảng băm: Design HashMap và Design HashSet"
description: "Ga 9 của tuyến NeetCode Mảng và chuỗi: tự dựng bảng băm trên một mảng, từ hàm băm chọn ô, cách xử lý hai khóa đụng một ô, tới chuyện bảng tự lớn lên mà mỗi thao tác vẫn là O(1)."
date: 2026-12-09T12:00:00+07:00
tags: [algorithms, neetcode, hashing]
type: learn
level: intermediate
series: neetcode-arr
part: 9
draft: false
sources:
  - https://leetcode.com/problems/design-hashmap/
  - https://leetcode.com/problems/design-hashset/
  - https://github.com/openjdk/jdk/blob/master/src/java.base/share/classes/java/util/HashMap.java
  - https://github.com/python/cpython/blob/main/Objects/dictobject.c
---

> [!tldr] Đọc nhanh
> - Pattern: tự dựng một bảng băm trên một mảng. Hàm băm biến khóa thành chỉ số ô; phần còn lại của bài là xử lý chuyện hai khóa rơi vào cùng một ô.
> - Hai cách xử lý va chạm: [[concepts/separate-chaining|nối chuỗi]], mỗi ô giữ một danh sách (Design HashMap, bài neo), và [[concepts/open-addressing|địa chỉ mở]], ô có người thì dò sang ô kế (Design HashSet). Xóa trong địa chỉ mở phải dùng [[concepts/tombstone-deletion|bia mộ]].
> - Bảng phải tự lớn: khi [[concepts/load-factor|load factor]] vượt ngưỡng, gấp đôi số ô và băm lại mọi khóa. Một lần nới tốn O(n) nhưng chia đều thì mỗi thao tác vẫn là [[concepts/amortized-o1|O(1) khấu hao]].
> - Hàm băm phải dùng mọi bit của khóa. Lấy bit thấp làm chỉ số ô thì 20 000 khóa là bội của 1024 dồn thành chuỗi dài 625; băm Fibonacci lấy bit cao của một phép nhân thì chuỗi dài nhất là 2.
> - Khóa của hai bài chỉ tới 10⁶, nên một mảng 10⁶ + 1 ô cũng qua. Cách đó đổi bộ nhớ lấy sự đơn giản và không dùng được khi khóa là chuỗi hay số 64 bit.

> [!info] Bối cảnh
> Ga 9 của [[series/neetcode-arr|tuyến NeetCode: Mảng và chuỗi]]. Ở [[posts/2026-11-22-neetcode-hash-lookup|ga 1: Tra cứu bằng hash]], mình dùng [[concepts/hash-set|hash set]] và [[concepts/hash-map|hash map]] có sẵn như một hộp đen trả lời "đã gặp chưa" trong O(1). Ga này mở hộp đó ra: đề cấm dùng thư viện bảng băm, nên mình tự dựng nó. Bạn cần biết mảng, [[concepts/linked-list|danh sách liên kết]] và phép chia lấy dư.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Hàm băm (hash function)**: hàm biến một khóa thành một số nguyên; cùng khóa luôn ra cùng số.
> - **Ô (bucket, slot)**: một phần tử của mảng bên dưới bảng băm. Bảng có m ô, đánh số 0 tới m − 1.
> - **Va chạm (collision)**: hai khóa khác nhau được hàm băm đưa vào cùng một ô. Xem [[concepts/hash-collision|Hash Collision]].
> - **Danh sách liên kết**: chuỗi nút, mỗi nút giữ dữ liệu và con trỏ tới nút sau. Xem [[concepts/linked-list|Linked List]].
> - **Dịch phải không dấu (`>>>`)**: dời các bit sang phải và lấp bit 0 vào bên trái, kể cả với số âm. `>>` thường thì lấp bằng bit dấu.
> - **Khấu hao (amortized)**: chi phí trung bình mỗi thao tác khi chia đều một vài thao tác đắt cho cả dãy. Xem [[concepts/amortized-o1|Amortized O(1)]].

## Hình dung trước: tủ gửi đồ ở siêu thị

Siêu thị có một dãy tủ gửi đồ đánh số. Khách đưa vé, nhân viên tính ra số tủ từ số vé theo một quy tắc cố định, cất đồ vào đó; lúc lấy lại, cùng quy tắc chỉ thẳng tới đúng tủ, không phải mở từng tủ. Phiền là hai vé khác nhau đôi khi ra cùng một số tủ. Nhân viên có hai cách: treo thêm túi vào móc trong cùng tủ, hoặc thấy tủ có đồ thì cất sang tủ kế bên. Khi tủ đã kín ba phần tư, họ chuyển sang một phòng có số tủ gấp đôi và xếp lại từ đầu.

| Đời thường | Khái niệm |
|---|---|
| Dãy tủ đánh số 0 tới m − 1 | mảng ô của bảng băm |
| Quy tắc đổi số vé thành số tủ | hàm băm |
| Hai vé ra cùng một số tủ | [[concepts/hash-collision\|va chạm]] |
| Treo thêm túi vào móc trong cùng tủ | [[concepts/separate-chaining\|nối chuỗi]]: Design HashMap |
| Tủ có đồ thì cất sang tủ kế bên | [[concepts/open-addressing\|địa chỉ mở]], dò tuyến tính: Design HashSet |
| Biển "đã trả, cứ tìm tiếp" treo trên tủ vừa trống | [[concepts/tombstone-deletion\|bia mộ]] |
| Kín ba phần tư thì chuyển sang phòng gấp đôi | [[concepts/load-factor\|load factor]] và băm lại |
| Mỗi số vé có sẵn một tủ riêng | bảng địa chỉ trực tiếp |

```mermaid
flowchart TB
  A["put(khóa, giá trị)"] --> B["băm khóa<br/>ra chỉ số ô"]
  B --> C["đi dọc chuỗi<br/>của ô đó"]
  C --> D["gặp đúng khóa?"]
  D -->|"có"| E["ghi đè giá trị"]
  D -->|"không"| F["chèn nút mới<br/>vào đầu chuỗi"]
  F --> G["số khóa vượt<br/>3/4 số ô?"]
  G -->|"có"| H["gấp đôi số ô,<br/>băm lại mọi nút"]
  G -->|"không"| I["xong"]
```

## Vấn đề: đề cấm dùng bảng băm có sẵn

Design HashMap đòi ba thao tác `put`, `get`, `remove`; Design HashSet đòi `add`, `contains`, `remove`. Khóa và giá trị là số nguyên từ 0 tới 10⁶, có tối đa 10⁴ lời gọi, và đề cấm dùng thư viện bảng băm.

Mình từng nghĩ cách "đúng" duy nhất là một mảng 10⁶ + 1 ô, khóa nào ô nấy (bảng **địa chỉ trực tiếp**). Cách đó qua thật, và mỗi thao tác chỉ một lần đọc mảng. Nhưng nó cấp 10⁶ ô cho tối đa 10⁴ khóa, và hết dùng được ngay khi khóa là chuỗi hay số 64 bit: không có mảng nào dài 2⁶⁴. Bảng băm thật cần bộ nhớ tỉ lệ với **số khóa đang có**, không phải với miền giá trị của khóa. Muốn vậy phải trả lời hai câu: khóa nào vào ô nào, và làm gì khi hai khóa cùng vào một ô.

## Cơ chế

### Bước 1: từ khóa ra chỉ số ô

Bảng có m = 2<sup>bits</sup> ô. Cách dễ nhất là lấy `khóa % m`, hay `khóa & (m − 1)` vì m là lũy thừa của 2. Cả hai chỉ giữ `bits` bit **thấp** của khóa. Khóa có quy luật thì hỏng: mọi khóa là bội của 1024 có 10 bit thấp bằng 0, nên với bảng 32 768 ô chúng chỉ rơi vào 32 ô khác nhau.

Mình dùng **băm Fibonacci** (băm nhân của Knuth): nhân khóa với hằng số `0x9E3779B1` (số nguyên tố 2 654 435 761, rất gần 2³²/φ, với φ là tỉ lệ vàng), giữ 32 bit thấp của tích, rồi lấy `bits` bit **cao** của 32 bit đó. Bit cao của tích phụ thuộc vào mọi bit của khóa, nên khóa cách nhau đều đặn vẫn rải đều. File code đo đúng chuyện này với 20 000 khóa bội của 1024:

| Cách chọn ô | Chuỗi dài nhất | Thời gian 20 000 lần ghi + 20 000 lần đọc |
|---|---|---|
| bit thấp: `khóa & (m − 1)` | 625 | khoảng 34 tới 50 ms |
| băm Fibonacci: bit cao của `khóa × 0x9E3779B1` | 2 | khoảng 2 tới 3 ms |

625 = 20 000 / 32: đúng 32 ô được dùng. `HashMap` của Java gặp cùng vấn đề vì nó cũng chọn ô bằng bit thấp, nên trước khi chọn ô nó trộn mã băm bằng `h ^ (h >>> 16)` để bit cao góp phần vào bit thấp.

### Bài neo Design HashMap: nối chuỗi

Mỗi ô giữ đầu một danh sách liên kết các nút `(khóa, giá trị)`. Cả ba thao tác bắt đầu như nhau: băm khóa ra ô, rồi đi dọc **đúng một chuỗi**.

| Thao tác | Làm gì trong chuỗi của ô | Chi phí |
|---|---|---|
| `put(k, v)` | gặp nút có khóa k thì ghi đè v; đi hết chuỗi mà không gặp thì chèn nút mới vào **đầu** chuỗi | O(1 + độ dài chuỗi) |
| `get(k)` | gặp nút có khóa k thì trả giá trị; hết chuỗi thì trả −1 | O(1 + độ dài chuỗi) |
| `remove(k)` | nối nút **đứng trước** sang nút **đứng sau** nút có khóa k; nút đầu chuỗi thì ô trỏ thẳng sang nút sau | O(1 + độ dài chuỗi) |

Băm chỉ chọn ô; trong ô vẫn phải so từng khóa, nên mỗi nút giữ chính khóa chứ không chỉ giá trị. Độ dài trung bình của một chuỗi là load factor α = n / m, nên chỉ cần giữ α nhỏ là mỗi thao tác O(1).

<figure class="figure-map" style="--ar: 3 / 4">
<div class="frame"><iframe data-archify="../diagrams/neetcode-hash-table-design/chain-walk.html" title="Bảng băm nối chuỗi qua bảy bước ghi, đọc, nới bảng và xóa" loading="lazy"></iframe></div>
<figcaption><span><b>Hình 1.</b> Bảng 8 ô: khóa 5 và 13 đụng nhau ở ô 0, đọc phải đi dọc chuỗi, và khi bảng gấp đôi lên 16 ô thì chuỗi đó tách làm hai.</span><a href="../diagrams/neetcode-hash-table-design/chain-walk.html" target="_blank" rel="noopener">Mở toàn màn hình</a></figcaption>
</figure>

### Bước 2: bảng tự lớn lên

Mình không biết trước có bao nhiêu khóa, nên bắt đầu với 8 ô. Mỗi lần `put` thêm khóa mới, mình kiểm `size × 4 > m × 3`, tức α > 0,75 (viết bằng phép nhân số nguyên để khỏi so số thực). Vượt ngưỡng thì cấp mảng 2m ô và **băm lại** từng nút: chỉ số ô phụ thuộc vào `bits`, nên chép mảng cũ sang nguyên vị trí là sai. Hình 1 cho thấy chuỗi `13 → 5` ở ô 0 tách ra khi `bits` từ 3 lên 4: 13 ở lại ô 0, 5 sang ô 1.

Một lần nới chép mọi nút, O(n). Nhưng vì mỗi lần gấp đôi, khi bảng tới n khóa thì tổng số nút từng bị chép là 7 + 13 + 25 + … < 2n (lần nới cuối chép chưa tới n nút, mỗi lần trước đó chép khoảng một nửa lần sau), nên chia đều mỗi `put` vẫn là O(1) khấu hao.

### Khuôn chung

```text
1. Chọn m = 2^bits ô; hàm băm lấy bits bit cao của (khóa × hằng số lẻ) mod 2^32.
2. Mỗi thao tác: băm khóa ra ô i, rồi chỉ xét những gì "thuộc về" ô i
   (một chuỗi, hoặc một dãy dò bắt đầu từ i).
3. Thêm khóa mới thì tăng bộ đếm; vượt ngưỡng load factor thì gấp đôi m và băm lại.
4. So khóa thật, không chỉ so ô: hai khóa khác nhau có thể cùng ô.
```

### Hai bài, hai cách xử lý va chạm

| Bài | Điểm khác |
|---|---|
| [[problems/design-hashmap\|Design HashMap]] | Bài neo. Nối chuỗi: mỗi ô là một danh sách nút (khóa, giá trị). Xóa là nối nút trước sang nút sau, không để lại dấu. Nới bảng khi α > 0,75. |
| [[problems/design-hashset\|Design HashSet]] | Chỉ có khóa, không có giá trị. File chung làm bằng địa chỉ mở: mảng số nguyên, ô có người thì dò sang ô kế. Xóa phải để lại bia mộ, và ngưỡng nới bảng phải đếm cả bia mộ. |

**Design HashSet** dùng được đúng cấu trúc của bài neo, chỉ bỏ giá trị. File chung của ga cố ý làm khác để thấy cách thứ hai. Bảng là một mảng số nguyên, mỗi ô giữ tối đa một khóa. Thêm khóa: băm ra ô i, ô có khóa khác thì thử i + 1, i + 2, … (quay vòng về đầu), tới khi gặp ô **chưa từng dùng**. Tìm khóa đi theo đúng dãy đó và dừng ở ô chưa từng dùng.

Chỗ khó là xóa. Mình từng nghĩ xóa là ghi "trống" vào ô. Hóa ra làm vậy thì mọi khóa từng phải dò **vượt qua** ô đó lúc thêm vào sẽ biến mất: phép tìm dừng sớm ở ô vừa trống. Mình thử cài đúng lỗi này vào một bản sao của file TypeScript: cả năm lượt so ngẫu nhiên với `Set` có sẵn đều báo sai, cùng ca xóa giữa một cụm. Cách sửa là ghi một giá trị thứ ba, **bia mộ**: tìm kiếm gặp bia mộ thì dò tiếp, thêm khóa thì được ghi đè lên bia mộ đầu tiên gặp. Bia mộ không giải phóng ô, nên mình đếm riêng `used` (khóa sống cộng bia mộ) và dựng lại bảng khi `used` vượt nửa số ô; lần dựng lại bỏ hết bia mộ. Thiếu bước này, một bảng thêm rồi xóa liên tục sẽ không còn ô trống nào và vòng dò chạy mãi.

Dò tuyến tính giữ ngưỡng thấp hơn nối chuỗi (ở đây 1/2 thay vì 3/4) vì các khóa dồn thành cụm. Theo phân tích của Knuth, một lần tìm hụt tốn khoảng ½(1 + 1/(1 − α)²) lần dò: 2,5 lần ở α = 0,5 nhưng 50,5 lần ở α = 0,9.

## Ví dụ chạy được

Mỗi file dựng cả hai bảng (nối chuỗi cho HashMap, địa chỉ mở cho HashSet) mà không dùng bảng băm có sẵn cho chính bảng, rồi tự chạy 17 ca. Bảy ca viết tay gồm ghi đè, khóa 0 và 10⁶, xóa khóa không có, nới bảng tới 1000 khóa, xóa giữa một cụm sáu khóa cùng ô, và 50 lượt thêm rồi xóa để bảng đầy bia mộ. Mười ca còn lại chạy 20 000 thao tác ngẫu nhiên và so từng kết quả với `Map`, `dict`, `HashMap`… có sẵn của ngôn ngữ, dùng chúng làm "đáp án mẫu". Bản TypeScript, JavaScript, Go, Java và Rust còn đo hai cách chọn ô ở trên.

Tải [TypeScript](../code/neetcode-hash-table-design/station.ts), [Python](../code/neetcode-hash-table-design/station.py), [Go](../code/neetcode-hash-table-design/station.go), [Java](../code/neetcode-hash-table-design/station.java), [JavaScript](../code/neetcode-hash-table-design/station.js), [PHP](../code/neetcode-hash-table-design/station.php) hoặc [Rust](../code/neetcode-hash-table-design/station.rs). Các tab chỉ hiện bài neo.

```ts
// Băm Fibonacci: nhân với 0x9E3779B1 ≈ 2^32 / φ rồi lấy `bits` bit CAO của tích 32 bit.
// Lấy bit cao để mọi bit của khóa đều góp vào chỉ số ô, kể cả khi các khóa cách nhau 1024.
function fibSlot(key: number, bits: number): number {
  return Math.imul(key, 0x9e3779b1) >>> (32 - bits);
}

type ChainNode = { key: number; value: number; next: ChainNode | null };

// 706. Design HashMap (bài neo): mỗi ô giữ một chuỗi nút (separate chaining).
class MyHashMap {
  protected bits = 3; // 2^3 = 8 ô lúc đầu
  protected heads: (ChainNode | null)[] = new Array(8).fill(null);
  size = 0;

  protected slot(key: number): number {
    return fibSlot(key, this.bits);
  }

  put(key: number, value: number): void {
    const i = this.slot(key);
    for (let n = this.heads[i]; n !== null; n = n.next) {
      if (n.key === key) { n.value = value; return; } // khóa đã có: ghi đè
    }
    this.heads[i] = { key, value, next: this.heads[i] }; // thêm vào đầu chuỗi
    this.size++;
    if (this.size * 4 > this.heads.length * 3) this.grow(); // load factor > 0,75
  }

  get(key: number): number {
    for (let n = this.heads[this.slot(key)]; n !== null; n = n.next) {
      if (n.key === key) return n.value;
    }
    return -1;
  }

  remove(key: number): void {
    const i = this.slot(key);
    let prev: ChainNode | null = null;
    for (let n = this.heads[i]; n !== null; prev = n, n = n.next) {
      if (n.key !== key) continue;
      if (prev === null) this.heads[i] = n.next;
      else prev.next = n.next;
      this.size--;
      return;
    }
  }

  // Gấp đôi số ô rồi băm lại mọi nút: chỉ số ô phụ thuộc vào bits nên không giữ nguyên chỗ cũ được.
  protected grow(): void {
    const old = this.heads;
    this.bits++;
    this.heads = new Array(1 << this.bits).fill(null);
    for (let n of old) {
      while (n !== null) {
        const next = n.next;
        const j = this.slot(n.key);
        n.next = this.heads[j];
        this.heads[j] = n;
        n = next;
      }
    }
  }
}
```
```py
def fib_slot(key: int, bits: int) -> int:
    # Băm Fibonacci: nhân với 0x9E3779B1 ≈ 2^32 / φ, giữ 32 bit thấp của tích, rồi lấy `bits` bit cao của 32 bit đó.
    # Python không tràn số, nên phải tự cắt về 32 bit bằng & 0xFFFFFFFF.
    return ((key * 0x9E3779B1) & 0xFFFFFFFF) >> (32 - bits)


class ChainNode:
    __slots__ = ("key", "value", "next")

    def __init__(self, key: int, value: int, next: ChainNode | None) -> None:
        self.key = key
        self.value = value
        self.next = next


class MyHashMap:  # 706, bài neo: mỗi ô giữ một chuỗi nút (separate chaining)
    def __init__(self) -> None:
        self.bits = 3  # 2^3 = 8 ô lúc đầu
        self.heads: list[ChainNode | None] = [None] * 8
        self.size = 0

    def slot(self, key: int) -> int:
        return fib_slot(key, self.bits)

    def put(self, key: int, value: int) -> None:
        i = self.slot(key)
        n = self.heads[i]
        while n is not None:
            if n.key == key:
                n.value = value  # khóa đã có: ghi đè
                return
            n = n.next
        self.heads[i] = ChainNode(key, value, self.heads[i])  # thêm vào đầu chuỗi
        self.size += 1
        if self.size * 4 > len(self.heads) * 3:  # load factor > 0,75
            self.grow()

    def get(self, key: int) -> int:
        n = self.heads[self.slot(key)]
        while n is not None:
            if n.key == key:
                return n.value
            n = n.next
        return -1

    def remove(self, key: int) -> None:
        i = self.slot(key)
        prev, n = None, self.heads[i]
        while n is not None:
            if n.key == key:
                if prev is None:
                    self.heads[i] = n.next
                else:
                    prev.next = n.next
                self.size -= 1
                return
            prev, n = n, n.next

    def grow(self) -> None:
        # Gấp đôi số ô rồi băm lại mọi nút: chỉ số ô phụ thuộc vào bits nên không giữ nguyên chỗ cũ được.
        old = self.heads
        self.bits += 1
        self.heads = [None] * (1 << self.bits)
        for n in old:
            while n is not None:
                nxt = n.next
                j = self.slot(n.key)
                n.next = self.heads[j]
                self.heads[j] = n
                n = nxt
```
```go
// Băm Fibonacci: nhân với 0x9E3779B1 ≈ 2^32 / φ trên uint32 (tràn số là cố ý), rồi lấy `bits` bit cao.
func fibSlot(key int, bits uint) int {
	return int((uint32(key) * 0x9E3779B1) >> (32 - bits))
}

type chainNode struct {
	key, value int
	next       *chainNode
}

// 706. Design HashMap (bài neo): mỗi ô giữ một chuỗi nút (separate chaining).
type MyHashMap struct {
	bits  uint // 2^3 = 8 ô lúc đầu
	heads []*chainNode
	size  int
	slot  func(key int, bits uint) int // chọn ô; phép đo thay bằng maskSlot
}

func NewMyHashMap() *MyHashMap {
	return &MyHashMap{bits: 3, heads: make([]*chainNode, 8), slot: fibSlot}
}

func (m *MyHashMap) Put(key, value int) {
	i := m.slot(key, m.bits)
	for n := m.heads[i]; n != nil; n = n.next {
		if n.key == key {
			n.value = value // khóa đã có: ghi đè
			return
		}
	}
	m.heads[i] = &chainNode{key, value, m.heads[i]} // thêm vào đầu chuỗi
	m.size++
	if m.size*4 > len(m.heads)*3 { // load factor > 0,75
		m.grow()
	}
}

func (m *MyHashMap) Get(key int) int {
	for n := m.heads[m.slot(key, m.bits)]; n != nil; n = n.next {
		if n.key == key {
			return n.value
		}
	}
	return -1
}

func (m *MyHashMap) Remove(key int) {
	// Con trỏ tới chỗ đang giữ nút: xóa nút đầu chuỗi và nút giữa chuỗi bằng cùng một phép gán.
	for p := &m.heads[m.slot(key, m.bits)]; *p != nil; p = &(*p).next {
		if (*p).key == key {
			*p = (*p).next
			m.size--
			return
		}
	}
}

// Gấp đôi số ô rồi băm lại mọi nút: chỉ số ô phụ thuộc vào bits nên không giữ nguyên chỗ cũ được.
func (m *MyHashMap) grow() {
	old := m.heads
	m.bits++
	m.heads = make([]*chainNode, 1<<m.bits)
	for _, n := range old {
		for n != nil {
			next := n.next
			j := m.slot(n.key, m.bits)
			n.next = m.heads[j]
			m.heads[j] = n
			n = next
		}
	}
}
```
```java
// Băm Fibonacci: nhân với 0x9E3779B1 ≈ 2^32 / φ trên int (tràn số là cố ý), rồi lấy `bits` bit cao bằng >>>.
// Dùng >> thay vì >>> thì bit dấu bị kéo theo và chỉ số ô thành số âm.
static int fibSlot(int key, int bits) {
    return (key * 0x9E3779B1) >>> (32 - bits);
}

static final class ChainNode {
    final int key;
    int value;
    ChainNode next;

    ChainNode(int key, int value, ChainNode next) {
        this.key = key;
        this.value = value;
        this.next = next;
    }
}

// 706. Design HashMap (bài neo): mỗi ô giữ một chuỗi nút (separate chaining).
static class MyHashMap {
    int bits = 3; // 2^3 = 8 ô lúc đầu
    ChainNode[] heads = new ChainNode[8];
    int size = 0;

    int slot(int key) {
        return fibSlot(key, bits);
    }

    void put(int key, int value) {
        int i = slot(key);
        for (ChainNode n = heads[i]; n != null; n = n.next) {
            if (n.key == key) { // khóa đã có: ghi đè
                n.value = value;
                return;
            }
        }
        heads[i] = new ChainNode(key, value, heads[i]); // thêm vào đầu chuỗi
        size++;
        if (size * 4 > heads.length * 3) grow(); // load factor > 0,75
    }

    int get(int key) {
        for (ChainNode n = heads[slot(key)]; n != null; n = n.next) {
            if (n.key == key) return n.value;
        }
        return -1;
    }

    void remove(int key) {
        int i = slot(key);
        ChainNode prev = null;
        for (ChainNode n = heads[i]; n != null; prev = n, n = n.next) {
            if (n.key != key) continue;
            if (prev == null) heads[i] = n.next;
            else prev.next = n.next;
            size--;
            return;
        }
    }

    // Gấp đôi số ô rồi băm lại mọi nút: chỉ số ô phụ thuộc vào bits nên không giữ nguyên chỗ cũ được.
    void grow() {
        ChainNode[] old = heads;
        bits++;
        heads = new ChainNode[1 << bits];
        for (ChainNode n : old) {
            while (n != null) {
                ChainNode next = n.next;
                int j = slot(n.key);
                n.next = heads[j];
                heads[j] = n;
                n = next;
            }
        }
    }
}
```
```js
// Băm Fibonacci: nhân với 0x9E3779B1 ≈ 2^32 / φ rồi lấy `bits` bit CAO của tích 32 bit.
// Lấy bit cao để mọi bit của khóa đều góp vào chỉ số ô, kể cả khi các khóa cách nhau 1024.
function fibSlot(key, bits) {
  return Math.imul(key, 0x9e3779b1) >>> (32 - bits);
}

// 706. Design HashMap (bài neo): mỗi ô giữ một chuỗi nút (separate chaining).
class MyHashMap {
  bits = 3; // 2^3 = 8 ô lúc đầu
  heads = new Array(8).fill(null);
  size = 0;

  slot(key) {
    return fibSlot(key, this.bits);
  }

  put(key, value) {
    const i = this.slot(key);
    for (let n = this.heads[i]; n !== null; n = n.next) {
      if (n.key === key) { n.value = value; return; } // khóa đã có: ghi đè
    }
    this.heads[i] = { key, value, next: this.heads[i] }; // thêm vào đầu chuỗi
    this.size++;
    if (this.size * 4 > this.heads.length * 3) this.grow(); // load factor > 0,75
  }

  get(key) {
    for (let n = this.heads[this.slot(key)]; n !== null; n = n.next) {
      if (n.key === key) return n.value;
    }
    return -1;
  }

  remove(key) {
    const i = this.slot(key);
    let prev = null;
    for (let n = this.heads[i]; n !== null; prev = n, n = n.next) {
      if (n.key !== key) continue;
      if (prev === null) this.heads[i] = n.next;
      else prev.next = n.next;
      this.size--;
      return;
    }
  }

  // Gấp đôi số ô rồi băm lại mọi nút: chỉ số ô phụ thuộc vào bits nên không giữ nguyên chỗ cũ được.
  grow() {
    const old = this.heads;
    this.bits++;
    this.heads = new Array(1 << this.bits).fill(null);
    for (let n of old) {
      while (n !== null) {
        const next = n.next;
        const j = this.slot(n.key);
        n.next = this.heads[j];
        this.heads[j] = n;
        n = next;
      }
    }
  }
}
```
```php
// Băm Fibonacci: nhân với 0x9E3779B1 ≈ 2^32 / φ, giữ 32 bit thấp của tích, rồi lấy `bits` bit cao của 32 bit đó.
// Số nguyên PHP 64 bit: với khóa tới 10^6 tích chưa tràn, nhưng phải tự cắt về 32 bit.
function fibSlot(int $key, int $bits): int
{
    return (($key * 0x9E3779B1) & 0xFFFFFFFF) >> (32 - $bits);
}

final class ChainNode
{
    public function __construct(public int $key, public int $value, public ?ChainNode $next) {}
}

// 706. Design HashMap (bài neo): mỗi ô giữ một chuỗi nút (separate chaining).
class MyHashMap
{
    protected int $bits = 3; // 2^3 = 8 ô lúc đầu
    protected array $heads;
    public int $size = 0;

    public function __construct()
    {
        $this->heads = array_fill(0, 8, null);
    }

    protected function slot(int $key): int
    {
        return fibSlot($key, $this->bits);
    }

    public function put(int $key, int $value): void
    {
        $i = $this->slot($key);
        for ($n = $this->heads[$i]; $n !== null; $n = $n->next) {
            if ($n->key === $key) { // khóa đã có: ghi đè
                $n->value = $value;
                return;
            }
        }
        $this->heads[$i] = new ChainNode($key, $value, $this->heads[$i]); // thêm vào đầu chuỗi
        $this->size++;
        if ($this->size * 4 > count($this->heads) * 3) { // load factor > 0,75
            $this->grow();
        }
    }

    public function get(int $key): int
    {
        for ($n = $this->heads[$this->slot($key)]; $n !== null; $n = $n->next) {
            if ($n->key === $key) {
                return $n->value;
            }
        }
        return -1;
    }

    public function remove(int $key): void
    {
        $i = $this->slot($key);
        $prev = null;
        for ($n = $this->heads[$i]; $n !== null; $prev = $n, $n = $n->next) {
            if ($n->key !== $key) {
                continue;
            }
            if ($prev === null) {
                $this->heads[$i] = $n->next;
            } else {
                $prev->next = $n->next;
            }
            $this->size--;
            return;
        }
    }

    // Gấp đôi số ô rồi băm lại mọi nút: chỉ số ô phụ thuộc vào bits nên không giữ nguyên chỗ cũ được.
    protected function grow(): void
    {
        $old = $this->heads;
        $this->bits++;
        $this->heads = array_fill(0, 1 << $this->bits, null);
        foreach ($old as $n) {
            while ($n !== null) {
                $next = $n->next;
                $j = $this->slot($n->key);
                $n->next = $this->heads[$j];
                $this->heads[$j] = $n;
                $n = $next;
            }
        }
    }
}
```
```rs
// Băm Fibonacci: nhân với 0x9E3779B1 ≈ 2^32 / φ bằng wrapping_mul (tràn số là cố ý), rồi lấy `bits` bit cao.
// Phép * thường sẽ panic khi tràn ở bản debug.
fn fib_slot(key: i32, bits: u32) -> usize {
    ((key as u32).wrapping_mul(0x9E37_79B1) >> (32 - bits)) as usize
}

struct ChainNode {
    key: i32,
    value: i32,
    next: Option<Box<ChainNode>>,
}

// 706. Design HashMap (bài neo): mỗi ô giữ một chuỗi nút (separate chaining).
struct MyHashMap {
    bits: u32, // 2^3 = 8 ô lúc đầu
    heads: Vec<Option<Box<ChainNode>>>,
    size: usize,
    slot: fn(i32, u32) -> usize, // chọn ô; phép đo thay bằng mask_slot
}

impl MyHashMap {
    fn new() -> Self {
        MyHashMap { bits: 3, heads: (0..8).map(|_| None).collect(), size: 0, slot: fib_slot }
    }

    fn put(&mut self, key: i32, value: i32) {
        let i = (self.slot)(key, self.bits);
        let mut cur = self.heads[i].as_deref_mut();
        while let Some(node) = cur {
            if node.key == key {
                node.value = value; // khóa đã có: ghi đè
                return;
            }
            cur = node.next.as_deref_mut();
        }
        let next = self.heads[i].take();
        self.heads[i] = Some(Box::new(ChainNode { key, value, next })); // thêm vào đầu chuỗi
        self.size += 1;
        if self.size * 4 > self.heads.len() * 3 {
            self.grow(); // load factor > 0,75
        }
    }

    fn get(&self, key: i32) -> i32 {
        let mut cur = self.heads[(self.slot)(key, self.bits)].as_deref();
        while let Some(node) = cur {
            if node.key == key {
                return node.value;
            }
            cur = node.next.as_deref();
        }
        -1
    }

    fn remove(&mut self, key: i32) {
        let i = (self.slot)(key, self.bits);
        // cur trỏ vào chỗ đang giữ nút (đầu ô hoặc trường next): xóa đầu chuỗi và giữa chuỗi như nhau.
        let mut cur = &mut self.heads[i];
        while cur.as_ref().is_some_and(|n| n.key != key) {
            cur = &mut cur.as_mut().unwrap().next;
        }
        if let Some(node) = cur.take() {
            *cur = node.next;
            self.size -= 1;
        }
    }

    // Gấp đôi số ô rồi băm lại mọi nút: chỉ số ô phụ thuộc vào bits nên không giữ nguyên chỗ cũ được.
    fn grow(&mut self) {
        self.bits += 1;
        let old = std::mem::replace(&mut self.heads, (0..1usize << self.bits).map(|_| None).collect());
        for mut head in old {
            while let Some(mut node) = head {
                head = node.next.take();
                let j = (self.slot)(node.key, self.bits);
                node.next = self.heads[j].take();
                self.heads[j] = Some(node);
            }
        }
    }
}
```

```text
$ node station.ts
20000 khóa bội 1024, lấy bit thấp: 49.9 ms, chuỗi dài nhất 625
20000 khóa bội 1024, băm Fibonacci: 3.1 ms, chuỗi dài nhất 2
17/17 ca đúng
```

Python, Go, Java, JavaScript, PHP và Rust cũng in `17/17 ca đúng`. Số mili giây đổi theo máy và theo lần chạy (lần khác mình đo được 34 ms và 1,8 ms); độ dài chuỗi thì không đổi.

## Hiểu lầm và bẫy hay gặp

- **"Va chạm hiếm, bỏ qua cũng được."** Với 8 ô, hai khóa ngẫu nhiên đã có 1/8 cơ hội đụng nhau; với 365 ô, chỉ cần 23 khóa là khả năng có ít nhất một va chạm đã quá 50% (bài toán ngày sinh). Va chạm là chuyện thường ngày, không phải ngoại lệ.
- **Chọn ô bằng bit thấp của khóa.** Khóa có quy luật (bội của 1024, số chẵn, địa chỉ bộ nhớ căn lề) dồn vào vài ô; xem bảng đo ở trên. Trộn bit trước, hoặc lấy bit cao của một phép nhân.
- **Phần dư của số âm.** `-7 % 8` là −7 trong JavaScript, Java, Go, PHP và Rust, nhưng là 1 trong Python. Một chỉ số âm làm hỏng mảng. Dùng `& (m − 1)` trên số không dấu, `Math.floorMod`, hoặc đổi khóa sang không dấu trước.
- **Java: `>>` thay vì `>>>`.** Tích `key * 0x9E3779B1` tràn sang số âm là chuyện bình thường; `>>` kéo bit dấu theo nên chỉ số ô thành số âm. Phải dùng `>>>`.
- **Python và Rust với phép nhân tràn.** Số nguyên Python không tràn, nên tích lớn dần và phải tự cắt `& 0xFFFFFFFF`. Rust thì ngược lại: `*` tràn sẽ panic ở bản debug, nên dùng `wrapping_mul`.
- **Nới bảng mà không băm lại.** Chép mảng cũ sang nửa đầu mảng mới thì khóa nằm sai ô theo `bits` mới, và `get` trả −1 cho khóa đang có.
- **Địa chỉ mở: xóa bằng cách ghi "trống", hoặc quên đếm bia mộ.** Cái đầu làm mất khóa phía sau trong cùng cụm; cái sau làm bảng hết ô trống và vòng dò không dừng.
- **PHP: không đặt được hằng số tên `EMPTY`.** `empty` là một cấu trúc của ngôn ngữ và không phân biệt hoa thường, nên `const EMPTY = -1` báo lỗi cú pháp ngay ở dòng khai báo. Bản PHP đặt tên `SLOT_EMPTY`.

## Câu hỏi tự kiểm tra

> [!question]- Bảng 8 ô chọn ô bằng `khóa & 7`. Thêm các khóa 0, 8, 16, 24 thì chuỗi dài nhất là bao nhiêu?
> 4: cả bốn khóa có 3 bit thấp bằng 0, nên cùng vào ô 0. Băm Fibonacci đưa chúng vào các ô 0, 7, 7, 6, nên chuỗi dài nhất là 2.

> [!question]- Vì sao khi gấp đôi bảng, mình không chép mảng ô cũ sang mảng mới theo đúng vị trí?
> Chỉ số ô là `bits` bit cao của tích, nên khi `bits` tăng thì chỉ số của một khóa có thể đổi. Phải tính lại ô cho từng nút; trong Hình 1, khóa 5 chuyển từ ô 0 sang ô 1.

> [!question]- Bảng địa chỉ mở: A và B cùng băm ra ô 3, A ở ô 3, B dò sang ô 4. Xóa A bằng cách ghi "trống" vào ô 3, rồi tìm B. Chuyện gì xảy ra?
> Phép tìm B bắt đầu ở ô 3, thấy ô trống và dừng, báo B không có mặt dù B vẫn ở ô 4. Ghi bia mộ vào ô 3 thì phép tìm dò tiếp sang ô 4 và thấy B.

> [!question]- Bắt đầu từ 8 ô, gấp đôi mỗi khi α > 0,75. Vì sao tổng số nút bị chép khi nới bảng sau n lần `put` vẫn dưới 2n?
> Lần nới cuối chép chưa tới n nút, lần trước đó chép khoảng một nửa số đó, lần trước nữa một phần tư… Tổng một dãy giảm một nửa mỗi bước luôn nhỏ hơn hai lần số hạng lớn nhất.

## Tham khảo

- LeetCode: [706. Design HashMap](https://leetcode.com/problems/design-hashmap/), [705. Design HashSet](https://leetcode.com/problems/design-hashset/)
- [NeetCode 250](https://neetcode.io/practice/practice/neetcode250) (danh sách và nhóm bài)
- Donald E. Knuth, *The Art of Computer Programming*, tập 3, mục 6.4 (băm nhân, dò tuyến tính và số lần dò kỳ vọng, thuật toán R để xóa không cần bia mộ)
- Mã nguồn OpenJDK, [`java/util/HashMap.java`](https://github.com/openjdk/jdk/blob/master/src/java.base/share/classes/java/util/HashMap.java): nối chuỗi, ngưỡng 0,75, trộn bit `h ^ (h >>> 16)`, đổi chuỗi thành cây ở 8 nút
- Mã nguồn CPython, [`Objects/dictobject.c`](https://github.com/python/cpython/blob/main/Objects/dictobject.c): địa chỉ mở, ngưỡng khoảng 2/3, khóa đã xóa đánh dấu bằng bia mộ
- Cormen, Leiserson, Rivest, Stein, *Introduction to Algorithms*, chương 11 (bảng băm)
