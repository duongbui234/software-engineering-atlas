---
title: "Design HashMap"
description: "Tự viết một hash map cho khóa và giá trị trong [0, 10⁶]: mảng địa chỉ trực tiếp, separate chaining có nút giả và giãn bảng khi tải vượt 0,75, rồi dò tuyến tính với bia mộ. Mỗi thao tác O(1) trung bình."
date: 2026-12-09
tags: [algorithms, neetcode, hash-map, design]
type: problem
lc: 706
level: intermediate
draft: false
sources:
  - https://leetcode.com/problems/design-hashmap/
  - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html
  - https://github.com/openjdk/jdk/blob/master/src/java.base/share/classes/java/util/HashMap.java
  - https://en.wikipedia.org/wiki/Linear_probing
  - https://www.php.net/manual/en/reserved.keywords.php
---

> [!tldr] Đọc nhanh
> - Khóa chỉ nằm trong [0, 10⁶], nên cách thẳng nhất là một mảng 10⁶ + 1 ô, ô thứ `key` giữ giá trị, `-1` nghĩa là chưa có. Nhanh nhất, nhưng tốn khoảng 4 MB dù chỉ cất vài khóa.
> - Cách tổng quát là [[concepts/separate-chaining|separate chaining]]: `key % capacity` chọn ô, mỗi ô là một chuỗi các cặp (khóa, giá trị). Một [[concepts/dummy-node|nút giả]] ở đầu chuỗi làm xóa nút đầu giống hệt xóa nút giữa.
> - Lỗi kinh điển: `put` một khóa đã có mà lại nối thêm nút mới. Bản cũ vẫn nằm trong chuỗi và "sống lại" sau khi xóa bản mới.
> - Số ô cố định thì chuỗi dài dần theo n. Giãn gấp đôi khi [[concepts/load-factor|hệ số tải]] vượt 0,75 giữ chuỗi ngắn, và tính trung bình mỗi khóa bị chuyển chưa tới 2 lần trong cả đời bảng.
> - [[concepts/open-addressing|Open addressing]] cất khóa ngay trong mảng và dò sang ô kế khi đụng. Khi xóa phải để lại [[concepts/tombstone-deletion|bia mộ]], vì đặt ô về trống sẽ cắt đứt đường dò của khóa phía sau.

> [!info] Bối cảnh
> Đây là bài LeetCode 706, bài neo của [[posts/2026-12-09-neetcode-hash-table-design|ga 09: Thiết kế bảng băm]] trên **tuyến NeetCode: Mảng và chuỗi**. Các ga trước dùng hash map có sẵn như một hộp đen để tra cứu trong O(1). Bài này mở hộp đó ra: tự viết `put`, `get`, `remove` mà không dùng thư viện bảng băm nào. Bạn chỉ cần biết mảng, phép chia lấy dư và [[concepts/linked-list|danh sách liên kết]].

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - [[concepts/hash-map|Hash map]] lưu cặp (khóa, giá trị) và tra theo khóa trong O(1) trung bình.
> - **Hàm băm** biến khóa thành số ô. Ở đây là `key % capacity`, với capacity là số ô.
> - [[concepts/hash-collision|Va chạm]] (collision) là khi hai khóa khác nhau rơi vào cùng một ô.
> - [[concepts/separate-chaining|Separate chaining]] cho mỗi ô một chuỗi chứa mọi khóa rơi vào ô đó.
> - [[concepts/open-addressing|Open addressing]] cất khóa ngay trong mảng ô; ô đã có người thì dò sang ô khác.
> - [[concepts/load-factor|Hệ số tải]] (load factor) là số khóa chia cho số ô.
> - **Rehash** là dựng bảng mới lớn hơn rồi đưa từng khóa vào ô mới của nó.
> - [[concepts/tombstone-deletion|Bia mộ]] (tombstone) là dấu "ô này từng có khóa, đã xóa, cứ dò tiếp".
> - [[concepts/amortized-o1|O(1) khấu hao]]: thỉnh thoảng có một thao tác đắt, nhưng chia đều cho mọi thao tác thì mỗi cái vẫn là O(1).

## Hình dung trước: quầy giữ đồ ở siêu thị

Một siêu thị có quầy giữ đồ. Khách đưa túi kèm số thẻ, lúc về đưa số thẻ để lấy túi. Nếu số thẻ chỉ từ 0 tới 10⁶, siêu thị có thể đóng đúng 10⁶ + 1 ngăn tủ, ngăn nào ứng với số thẻ nấy. Tìm túi tức thì, nhưng gần hết tủ bỏ trống.

Siêu thị tiết kiệm hơn thì chỉ đóng 16 ngăn và chọn ngăn bằng phép "số thẻ chia 16 lấy dư". Khách 5 và khách 21 rơi vào cùng ngăn 5. Mỗi ngăn có một cây móc, túi treo nối đuôi nhau trên móc, và nhân viên tìm túi bằng cách lần dọc cây móc. Khi trung bình mỗi ngăn đã treo quá ba phần tư túi, nhân viên mở thêm một dãy tủ gấp đôi và chuyển hết túi sang. Một kiểu quầy khác không có móc: ngăn đã có túi thì nhét sang ngăn kế bên. Khi lấy túi ra, nhân viên treo biển "đã lấy, xem tiếp ngăn sau", để người tìm túi nhét xa hơn không dừng lại giữa đường.

| Đời thường | Khái niệm |
|---|---|
| Số thẻ của khách | khóa (key) |
| Túi gửi | giá trị (value) |
| Mỗi số thẻ một ngăn riêng | mảng địa chỉ trực tiếp |
| "Số thẻ chia 16 lấy dư" | hàm băm `key % capacity` |
| Hai khách rơi vào cùng ngăn | [[concepts/hash-collision\|va chạm]] |
| Cây móc treo túi nối đuôi | [[concepts/separate-chaining\|separate chaining]] |
| Đầu móc luôn để trống | [[concepts/dummy-node\|nút giả]] |
| Quá ba phần tư túi mỗi ngăn thì mở dãy tủ gấp đôi | [[concepts/load-factor\|hệ số tải]] 0,75, rehash |
| Ngăn có túi thì nhét sang ngăn kế | [[concepts/open-addressing\|dò tuyến tính]] |
| Biển "đã lấy, xem tiếp ngăn sau" | [[concepts/tombstone-deletion\|bia mộ]] |

```mermaid
flowchart TB
  A["khóa 37"] --> B["37 % 16 = 5"]
  B --> C["ngăn 5"]
  C --> D["lần dọc chuỗi<br/>ở ngăn 5"]
  D --> E["gặp khóa 37?"]
  E -- "có" --> F["trả giá trị"]
  E -- "không" --> G["trả -1"]
```

## Vấn đề: tự viết put, get, remove

Viết lớp `MyHashMap` không dùng thư viện bảng băm có sẵn, với ba thao tác:

- `put(key, value)`: gán giá trị cho khóa. Khóa đã có thì thay giá trị cũ.
- `get(key)`: trả về giá trị của khóa, hoặc `-1` nếu khóa không có.
- `remove(key)`: xóa khóa nếu có.

Khóa và giá trị là số nguyên trong [0, 10⁶], và có tối đa 10⁴ lời gọi. [Đề gốc LeetCode 706](https://leetcode.com/problems/design-hashmap/)

Ví dụ: `put(5, 50)`, `put(7, 70)`, `get(5)` trả 50, `get(9)` trả -1, `put(7, 71)` thay giá trị nên `get(7)` trả 71, rồi `remove(7)` và `get(7)` trả -1.

Mình từng nghĩ "tự viết hash map" nghĩa là phải nghĩ ra một hàm băm khéo. Hóa ra với khóa là số nguyên nhỏ, `key % capacity` là đủ. Cái khó thật nằm ở ba chỗ khác: xử lý va chạm, giữ chuỗi ngắn khi số khóa tăng, và xóa mà không làm hỏng các khóa còn lại.

## Cơ chế

### Cách 1: mảng địa chỉ trực tiếp

Khóa nằm trong [0, 10⁶], nên dùng luôn khóa làm chỉ số. Mảng có 10⁶ + 1 ô, khởi tạo toàn `-1`. `put` ghi `slots[key] = value`, `get` đọc `slots[key]`, `remove` ghi lại `-1`.

`-1` dùng được làm dấu "chưa có" vì đề hứa giá trị không âm, nên không giá trị thật nào bằng -1. Nếu giá trị được phép âm, bạn cần thêm một mảng cờ riêng.

Mọi thao tác O(1), không có va chạm. Đổi lại, bộ nhớ là O(U) với U = 10⁶ + 1 là số khóa có thể có, không phải số khóa thật. `Int32Array` tốn khoảng 4 MB. Cách này chỉ dùng được vì miền khóa nhỏ. Khóa là chuỗi hay số 64 bit thì không thể làm mảng cỡ đó.

### Cách 2: separate chaining với số ô cố định

Chọn m ô, chẳng hạn m = 1009 (một số nguyên tố). Khóa `key` vào ô `key % m`. Mỗi ô là một [[concepts/linked-list|danh sách liên kết]] chứa mọi cặp (khóa, giá trị) rơi vào ô đó.

Mỗi chuỗi bắt đầu bằng một [[concepts/dummy-node|nút giả]] không chứa khóa thật. Cả ba thao tác dùng chung một hàm `findPrev(key)`: đi dọc chuỗi, trả về nút đứng **ngay trước** nút có khóa đó, hoặc nút cuối chuỗi nếu không tìm thấy.

| Thao tác | Gọi `prev = findPrev(key)` rồi |
|---|---|
| `get` | `prev.next` có thì trả giá trị của nó, không thì trả -1 |
| `put` | `prev.next` có thì **sửa giá trị tại chỗ**; không thì nối nút mới vào `prev.next` |
| `remove` | `prev.next` có thì bỏ qua nó: `prev.next = prev.next.next` |

Nhờ nút giả, nút thật đầu tiên cũng có một `prev`. Xóa nút đầu chuỗi không cần nhánh riêng để sửa con trỏ đầu ô.

```mermaid
flowchart TB
  subgraph B0["ô 0"]
    direction LR
    h0["giả"] --> n0["0 : 1"] --> n16["16 : 2"]
  end
  subgraph B1["ô 1"]
    direction LR
    h1["giả"] --> n1["1 : 9"]
  end
  subgraph B2["ô 2"]
    direction LR
    h2["giả"]
  end
  B0 ~~~ B1 ~~~ B2
```

Với n khóa và m ô, mỗi chuỗi trung bình dài n / m, nên mỗi thao tác tốn O(1 + n/m) trung bình. Với m cố định, n tăng thì chuỗi dài theo. Đo với 10⁵ khóa ngẫu nhiên vào 1009 ô, chuỗi dài nhất có 130 nút.

### Cách 3: giãn bảng khi hệ số tải vượt 0,75

[[concepts/load-factor|Hệ số tải]] α = n / m là độ dài chuỗi trung bình. Muốn chuỗi luôn ngắn thì giữ α dưới một ngưỡng: sau mỗi lần thêm khóa mới, nếu n > 0,75 · m thì gấp đôi m và chuyển từng nút sang ô `key % m_mới` của nó. Java `HashMap` dùng đúng ngưỡng mặc định 0,75 và 16 ô ban đầu.

```mermaid
flowchart TB
  A["put(key, value)"] --> B["prev = findPrev(key)"]
  B --> C["prev.next có khóa này?"]
  C -- "có" --> D["sửa giá trị, xong"]
  C -- "không" --> E["nối nút mới<br/>size + 1"]
  E --> F["size > 0,75 · m?"]
  F -- "không" --> G["xong"]
  F -- "có" --> H["m gấp đôi<br/>chuyển mọi nút"]
```

Một lần giãn tốn O(n) vì phải chuyển mọi nút. Nhưng nó hiếm. Bảng giãn khi số khóa vượt 12, 24, 48, …, nên khi bảng đã giãn tới m ô, tổng số nút từng bị chuyển chỉ khoảng 0,75 · (16 + 32 + … + m/2) < 0,75 · m. Lúc đó n > 0,375 · m, nên tổng ấy nhỏ hơn 2n. Theo [[concepts/aggregate-analysis|phân tích gộp]], mỗi `put` gánh O(1) [[concepts/amortized-o1|khấu hao]]. Đo với 10⁵ lần `put` khóa ngẫu nhiên: tổng cộng 98 305 lần chuyển nút, khoảng 0,98 lần cho mỗi khóa.

Giãn bảng chỉ giúp khi hàm băm rải khóa đều. Code này dùng `key % m` với m là lũy thừa của 2, nên chỉ vài bit thấp của khóa quyết định ô. 1000 khóa là bội của 1024 có 10 bit thấp đều bằng 0. Sau khi bảng giãn tới 2048 ô, chúng chỉ nằm ở ô 0 và ô 1024: chuỗi dài nhất có 500 nút, như thể chưa giãn. Java `HashMap` trộn 16 bit cao vào 16 bit thấp (`h ^ (h >>> 16)`) trước khi lấy ô để giảm kiểu va chạm này. Chọn số ô là số nguyên tố cũng giúp.

### Cách 4: open addressing, dò tuyến tính và bia mộ

[[concepts/open-addressing|Open addressing]] không có chuỗi. Khóa nằm thẳng trong mảng `keys`, giá trị trong mảng `vals` song song. Khóa rơi vào ô `key & (m − 1)`. Ô đã có khóa khác thì dò ô kế tiếp, quấn vòng về đầu mảng. `get` dò cho tới khi gặp đúng khóa, hoặc gặp một ô trống (`EMPTY`): khóa không có, vì nếu có thì nó đã được đặt vào ô trống đó.

Chính quy tắc "gặp ô trống thì dừng" làm việc xóa khó. Giả sử khóa 1, 17, 33 đều băm vào ô 1 trong bảng 16 ô, nên nằm ở ô 1, 2, 3. Xóa 17 bằng cách đặt ô 2 về `EMPTY` thì `get(33)` dò ô 1, gặp ô 2 trống và dừng, trả -1 dù 33 vẫn ở ô 3. Mình chạy thử đúng ca này và nhận -1. Vì vậy `remove` đặt ô về một dấu riêng là [[concepts/tombstone-deletion|bia mộ]] `TOMB`: `get` đi qua nó, còn `put` khóa mới được phép dùng lại nó.

```mermaid
flowchart TB
  subgraph X["EMPTY: sai"]
    direction LR
    x1["1"] --> x2["trống"] -. "dừng" .-> x3["33"]
  end
  subgraph Y["bia mộ: đúng"]
    direction LR
    y1["1"] --> y2["bia mộ"] --> y3["33"]
  end
  X ~~~ Y
```

Bia mộ không bao giờ tự mất, nên nó vẫn chiếm chỗ trên đường dò. Code đếm `used` gồm cả khóa sống lẫn bia mộ. Khi `used` vượt nửa số ô thì dựng lại bảng chỉ với khóa sống, gấp đôi số ô nếu khóa sống đã nhiều. Giữ ít nhất một nửa số ô trống còn bảo đảm mọi vòng dò đều gặp một ô `EMPTY` mà dừng. Với hệ số tải α, phân tích kinh điển của Knuth cho số ô dò trung bình khoảng ½(1 + 1/(1 − α)) khi tìm thấy và ½(1 + 1/(1 − α)²) khi không tìm thấy. Ở α = 0,5, hai con số đó là 1,5 và 2,5 ô.

| Cách | `put` / `get` / `remove` | Bộ nhớ |
|---|---|---|
| Mảng địa chỉ trực tiếp | O(1) | O(U), U = 10⁶ + 1 ô |
| Chaining, m ô cố định | O(1 + n/m) trung bình | O(m + n) |
| Chaining tự giãn ở α > 0,75 | O(1) trung bình, khấu hao | O(n) |
| Dò tuyến tính + bia mộ, α ≤ 0,5 | O(1) trung bình, khấu hao | O(n) |

Mọi "O(1) trung bình" ở đây giả định khóa rải đều trên các ô. Khóa xấu như các bội của 1024 ở trên có thể đẩy một thao tác lên O(n).

### Đo: bốn cách và Map có sẵn

Đoạn đo cuối `solution.ts`, Node 24: 10⁵ lần `put` rồi 10⁵ lần `get`, khóa ngẫu nhiên trong [0, 10⁶], tính cả thời gian dựng bảng.

| Cách | Thời gian | Chuỗi dài nhất |
|---|---|---|
| Mảng địa chỉ trực tiếp | khoảng 5 ms | không có chuỗi |
| Chaining, 1009 ô cố định | khoảng 140 ms | 130 |
| Chaining tự giãn | khoảng 40 ms | 6 |
| Dò tuyến tính + bia mộ | khoảng 11 ms | không có chuỗi |
| `Map` có sẵn | khoảng 11 ms | |

Số ô cố định chậm hơn bản tự giãn khoảng 3,5 lần, vì mỗi lần tra phải lần qua trung bình khoảng 100 nút. Dò tuyến tính nhanh gần bằng `Map` có sẵn: nó chỉ đọc hai mảng số liền nhau, không phải nhảy theo con trỏ từ nút này sang nút khác như chaining. Bản Python cùng file cho thứ tự giống vậy (khoảng 29, 470, 250 và 120 ms).

## Ví dụ chạy được

[TypeScript](../code/neetcode-design-hashmap/solution.ts) · [Python](../code/neetcode-design-hashmap/solution.py) · [Go](../code/neetcode-design-hashmap/solution.go) · [Java](../code/neetcode-design-hashmap/solution.java) · [JavaScript](../code/neetcode-design-hashmap/solution.js) · [PHP](../code/neetcode-design-hashmap/solution.php) · [Rust](../code/neetcode-design-hashmap/solution.rs)

```ts
// Cách 1: mảng địa chỉ trực tiếp. Khóa và giá trị nằm trong [0, 10⁶], nên ô thứ key
// giữ luôn giá trị, và -1 (không bao giờ là giá trị thật) nghĩa là "chưa có".
class DirectMap {
    private slots = new Int32Array(1_000_001).fill(-1)
    put(key: number, value: number): void { this.slots[key] = value }
    get(key: number): number { return this.slots[key] }
    remove(key: number): void { this.slots[key] = -1 }
}

// Cách 2 và 3: separate chaining. Mỗi ô là một danh sách liên kết có nút giả ở đầu,
// nên xóa nút đầu chuỗi cũng giống xóa nút giữa: luôn sửa prev.next.
class ChainNode {
    key: number
    value: number
    next: ChainNode | null
    constructor(key: number, value: number, next: ChainNode | null) {
        this.key = key
        this.value = value
        this.next = next
    }
}

class ChainMap {
    private capacity: number
    private resize: boolean
    private buckets: ChainNode[]
    private size = 0
    moved = 0 // số nút đã chuyển khi rehash, để đo chi phí khấu hao

    // resize = false giữ nguyên số ô (cách 2); true thì gấp đôi khi tải vượt 0,75 (cách 3).
    constructor(capacity = 16, resize = true) {
        this.capacity = capacity
        this.resize = resize
        this.buckets = ChainMap.heads(capacity)
    }

    private static heads(n: number): ChainNode[] {
        return Array.from({ length: n }, () => new ChainNode(-1, -1, null))
    }

    // Trả về nút đứng ngay trước nút có key, hoặc nút cuối chuỗi nếu không có key.
    private findPrev(key: number): ChainNode {
        let prev = this.buckets[key % this.capacity]
        while (prev.next !== null && prev.next.key !== key) prev = prev.next
        return prev
    }

    put(key: number, value: number): void {
        const prev = this.findPrev(key)
        if (prev.next !== null) {
            prev.next.value = value // khóa đã có: sửa giá trị, không nối thêm nút trùng
            return
        }
        prev.next = new ChainNode(key, value, null)
        this.size++
        if (this.resize && this.size > 0.75 * this.capacity) this.grow()
    }

    get(key: number): number {
        const node = this.findPrev(key).next
        return node === null ? -1 : node.value
    }

    remove(key: number): void {
        const prev = this.findPrev(key)
        if (prev.next !== null) {
            prev.next = prev.next.next
            this.size--
        }
    }

    // Gấp đôi số ô rồi chuyển từng nút sang ô mới của nó (key % capacity mới).
    private grow(): void {
        const old = this.buckets
        this.capacity *= 2
        this.buckets = ChainMap.heads(this.capacity)
        for (const head of old) {
            let node = head.next
            while (node !== null) {
                const next = node.next
                const dst = this.buckets[node.key % this.capacity]
                node.next = dst.next
                dst.next = node
                this.moved++
                node = next
            }
        }
    }

    longestChain(): number {
        let best = 0
        for (const head of this.buckets) {
            let len = 0
            for (let n = head.next; n !== null; n = n.next) len++
            best = Math.max(best, len)
        }
        return best
    }
}

// Cách 4: open addressing, dò tuyến tính. Ô bị xóa được đánh dấu bia mộ (TOMB)
// để chuỗi dò đi qua nó không bị đứt; lần ghi sau có thể dùng lại ô đó.
const EMPTY = -1
const TOMB = -2

class ProbeMap {
    private capacity: number // luôn là lũy thừa của 2
    private keys: Int32Array
    private vals: Int32Array
    private size = 0 // số khóa đang sống
    private used = 0 // khóa sống + bia mộ, tức số ô không còn EMPTY

    constructor(capacity = 16) {
        this.capacity = capacity
        this.keys = new Int32Array(capacity).fill(EMPTY)
        this.vals = new Int32Array(capacity)
    }

    private find(key: number): number {
        const mask = this.capacity - 1
        let i = key & mask
        while (this.keys[i] !== EMPTY) {
            if (this.keys[i] === key) return i
            i = (i + 1) & mask
        }
        return -1
    }

    put(key: number, value: number): void {
        const mask = this.capacity - 1
        let i = key & mask
        let tomb = -1
        while (this.keys[i] !== EMPTY) {
            if (this.keys[i] === key) {
                this.vals[i] = value
                return
            }
            if (this.keys[i] === TOMB && tomb < 0) tomb = i
            i = (i + 1) & mask
        }
        if (tomb >= 0) i = tomb // dùng lại bia mộ đầu tiên trên đường dò
        else this.used++
        this.keys[i] = key
        this.vals[i] = value
        this.size++
        // Giữ ít nhất một nửa số ô EMPTY để mọi vòng dò đều dừng.
        if (this.used * 2 > this.capacity) {
            this.rehash(this.size * 4 > this.capacity ? this.capacity * 2 : this.capacity)
        }
    }

    get(key: number): number {
        const i = this.find(key)
        return i < 0 ? -1 : this.vals[i]
    }

    remove(key: number): void {
        const i = this.find(key)
        if (i >= 0) {
            this.keys[i] = TOMB // không đặt EMPTY: sẽ cắt đứt chuỗi dò của khóa phía sau
            this.size--
        }
    }

    // Xây lại bảng chỉ với khóa sống; bia mộ biến mất.
    private rehash(newCap: number): void {
        const oldKeys = this.keys
        const oldVals = this.vals
        this.capacity = newCap
        this.keys = new Int32Array(newCap).fill(EMPTY)
        this.vals = new Int32Array(newCap)
        this.size = 0
        this.used = 0
        for (let i = 0; i < oldKeys.length; i++) {
            if (oldKeys[i] >= 0) this.put(oldKeys[i], oldVals[i])
        }
    }
}
```

```python
# Cách 1: mảng địa chỉ trực tiếp. Khóa và giá trị nằm trong [0, 10⁶], nên ô thứ key
# giữ luôn giá trị, và -1 (không bao giờ là giá trị thật) nghĩa là "chưa có".
class DirectMap:
    def __init__(self) -> None:
        self.slots = [-1] * 1_000_001

    def put(self, key: int, value: int) -> None:
        self.slots[key] = value

    def get(self, key: int) -> int:
        return self.slots[key]

    def remove(self, key: int) -> None:
        self.slots[key] = -1


# Cách 2 và 3: separate chaining. Mỗi ô là một danh sách liên kết có nút giả ở đầu,
# nên xóa nút đầu chuỗi cũng giống xóa nút giữa: luôn sửa prev.next.
class ChainNode:
    __slots__ = ("key", "value", "next")

    def __init__(self, key: int, value: int, nxt: "ChainNode | None") -> None:
        self.key = key
        self.value = value
        self.next = nxt


class ChainMap:
    # resize=False giữ nguyên số ô (cách 2); True thì gấp đôi khi tải vượt 0,75 (cách 3).
    def __init__(self, capacity: int = 16, resize: bool = True) -> None:
        self.capacity = capacity
        self.resize = resize
        self.buckets = [ChainNode(-1, -1, None) for _ in range(capacity)]
        self.size = 0
        self.moved = 0  # số nút đã chuyển khi rehash, để đo chi phí khấu hao

    # Trả về nút đứng ngay trước nút có key, hoặc nút cuối chuỗi nếu không có key.
    def _find_prev(self, key: int) -> ChainNode:
        prev = self.buckets[key % self.capacity]
        while prev.next is not None and prev.next.key != key:
            prev = prev.next
        return prev

    def put(self, key: int, value: int) -> None:
        prev = self._find_prev(key)
        if prev.next is not None:
            prev.next.value = value  # khóa đã có: sửa giá trị, không nối thêm nút trùng
            return
        prev.next = ChainNode(key, value, None)
        self.size += 1
        if self.resize and self.size > 0.75 * self.capacity:
            self._grow()

    def get(self, key: int) -> int:
        node = self._find_prev(key).next
        return -1 if node is None else node.value

    def remove(self, key: int) -> None:
        prev = self._find_prev(key)
        if prev.next is not None:
            prev.next = prev.next.next
            self.size -= 1

    # Gấp đôi số ô rồi chuyển từng nút sang ô mới của nó (key % capacity mới).
    def _grow(self) -> None:
        old = self.buckets
        self.capacity *= 2
        self.buckets = [ChainNode(-1, -1, None) for _ in range(self.capacity)]
        for head in old:
            node = head.next
            while node is not None:
                nxt = node.next
                dst = self.buckets[node.key % self.capacity]
                node.next = dst.next
                dst.next = node
                self.moved += 1
                node = nxt

    def longest_chain(self) -> int:
        best = 0
        for head in self.buckets:
            length, node = 0, head.next
            while node is not None:
                length += 1
                node = node.next
            best = max(best, length)
        return best


# Cách 4: open addressing, dò tuyến tính. Ô bị xóa được đánh dấu bia mộ (TOMB)
# để chuỗi dò đi qua nó không bị đứt; lần ghi sau có thể dùng lại ô đó.
EMPTY, TOMB = -1, -2


class ProbeMap:
    def __init__(self, capacity: int = 16) -> None:  # capacity luôn là lũy thừa của 2
        self.capacity = capacity
        self.keys = [EMPTY] * capacity
        self.vals = [0] * capacity
        self.size = 0  # số khóa đang sống
        self.used = 0  # khóa sống + bia mộ, tức số ô không còn EMPTY

    def _find(self, key: int) -> int:
        mask = self.capacity - 1
        i = key & mask
        while self.keys[i] != EMPTY:
            if self.keys[i] == key:
                return i
            i = (i + 1) & mask
        return -1

    def put(self, key: int, value: int) -> None:
        mask = self.capacity - 1
        i, tomb = key & mask, -1
        while self.keys[i] != EMPTY:
            if self.keys[i] == key:
                self.vals[i] = value
                return
            if self.keys[i] == TOMB and tomb < 0:
                tomb = i
            i = (i + 1) & mask
        if tomb >= 0:
            i = tomb  # dùng lại bia mộ đầu tiên trên đường dò
        else:
            self.used += 1
        self.keys[i], self.vals[i] = key, value
        self.size += 1
        # Giữ ít nhất một nửa số ô EMPTY để mọi vòng dò đều dừng.
        if self.used * 2 > self.capacity:
            self._rehash(self.capacity * 2 if self.size * 4 > self.capacity else self.capacity)

    def get(self, key: int) -> int:
        i = self._find(key)
        return -1 if i < 0 else self.vals[i]

    def remove(self, key: int) -> None:
        i = self._find(key)
        if i >= 0:
            self.keys[i] = TOMB  # không đặt EMPTY: sẽ cắt đứt chuỗi dò của khóa phía sau
            self.size -= 1

    # Xây lại bảng chỉ với khóa sống; bia mộ biến mất.
    def _rehash(self, new_cap: int) -> None:
        old = list(zip(self.keys, self.vals))
        self.capacity = new_cap
        self.keys = [EMPTY] * new_cap
        self.vals = [0] * new_cap
        self.size = self.used = 0
        for k, v in old:
            if k >= 0:
                self.put(k, v)
```

```go
// Cách 1: mảng địa chỉ trực tiếp. Khóa và giá trị nằm trong [0, 10⁶], nên ô thứ key
// giữ luôn giá trị, và -1 (không bao giờ là giá trị thật) nghĩa là "chưa có".
type DirectMap struct{ slots []int32 }

func NewDirectMap() *DirectMap {
	s := make([]int32, 1_000_001)
	for i := range s {
		s[i] = -1 // make cho toàn số 0, mà 0 là một giá trị hợp lệ
	}
	return &DirectMap{s}
}

func (m *DirectMap) Put(key, value int) { m.slots[key] = int32(value) }
func (m *DirectMap) Get(key int) int    { return int(m.slots[key]) }
func (m *DirectMap) Remove(key int)     { m.slots[key] = -1 }

// Cách 2 và 3: separate chaining. Mỗi ô là một danh sách liên kết có nút giả ở đầu,
// nên xóa nút đầu chuỗi cũng giống xóa nút giữa: luôn sửa prev.next.
type chainNode struct {
	key, value int
	next       *chainNode
}

type ChainMap struct {
	buckets  []chainNode // mỗi phần tử là nút giả đầu chuỗi
	capacity int
	size     int
	resize   bool // false giữ nguyên số ô (cách 2); true gấp đôi khi tải vượt 0,75 (cách 3)
	moved    int  // số nút đã chuyển khi rehash, để đo chi phí khấu hao
}

func NewChainMap(capacity int, resize bool) *ChainMap {
	return &ChainMap{buckets: make([]chainNode, capacity), capacity: capacity, resize: resize}
}

// Trả về nút đứng ngay trước nút có key, hoặc nút cuối chuỗi nếu không có key.
func (m *ChainMap) findPrev(key int) *chainNode {
	prev := &m.buckets[key%m.capacity]
	for prev.next != nil && prev.next.key != key {
		prev = prev.next
	}
	return prev
}

func (m *ChainMap) Put(key, value int) {
	prev := m.findPrev(key)
	if prev.next != nil {
		prev.next.value = value // khóa đã có: sửa giá trị, không nối thêm nút trùng
		return
	}
	prev.next = &chainNode{key, value, nil}
	m.size++
	if m.resize && 4*m.size > 3*m.capacity {
		m.grow()
	}
}

func (m *ChainMap) Get(key int) int {
	if node := m.findPrev(key).next; node != nil {
		return node.value
	}
	return -1
}

func (m *ChainMap) Remove(key int) {
	prev := m.findPrev(key)
	if prev.next != nil {
		prev.next = prev.next.next
		m.size--
	}
}

// Gấp đôi số ô rồi chuyển từng nút sang ô mới của nó (key % capacity mới).
func (m *ChainMap) grow() {
	old := m.buckets
	m.capacity *= 2
	m.buckets = make([]chainNode, m.capacity)
	for i := range old {
		for node := old[i].next; node != nil; {
			next := node.next
			dst := &m.buckets[node.key%m.capacity]
			node.next = dst.next
			dst.next = node
			m.moved++
			node = next
		}
	}
}

func (m *ChainMap) longestChain() int {
	best := 0
	for i := range m.buckets {
		n := 0
		for node := m.buckets[i].next; node != nil; node = node.next {
			n++
		}
		best = max(best, n)
	}
	return best
}

// Cách 4: open addressing, dò tuyến tính. Ô bị xóa được đánh dấu bia mộ (tomb)
// để chuỗi dò đi qua nó không bị đứt; lần ghi sau có thể dùng lại ô đó.
const (
	empty = -1
	tomb  = -2
)

type ProbeMap struct {
	keys, vals []int
	capacity   int // luôn là lũy thừa của 2
	size       int // số khóa đang sống
	used       int // khóa sống + bia mộ, tức số ô không còn empty
}

func NewProbeMap(capacity int) *ProbeMap {
	m := &ProbeMap{keys: make([]int, capacity), vals: make([]int, capacity), capacity: capacity}
	for i := range m.keys {
		m.keys[i] = empty
	}
	return m
}

func (m *ProbeMap) find(key int) int {
	mask := m.capacity - 1
	for i := key & mask; m.keys[i] != empty; i = (i + 1) & mask {
		if m.keys[i] == key {
			return i
		}
	}
	return -1
}

func (m *ProbeMap) Put(key, value int) {
	mask := m.capacity - 1
	i, firstTomb := key&mask, -1
	for ; m.keys[i] != empty; i = (i + 1) & mask {
		if m.keys[i] == key {
			m.vals[i] = value
			return
		}
		if m.keys[i] == tomb && firstTomb < 0 {
			firstTomb = i
		}
	}
	if firstTomb >= 0 {
		i = firstTomb // dùng lại bia mộ đầu tiên trên đường dò
	} else {
		m.used++
	}
	m.keys[i], m.vals[i] = key, value
	m.size++
	// Giữ ít nhất một nửa số ô empty để mọi vòng dò đều dừng.
	if m.used*2 > m.capacity {
		newCap := m.capacity
		if m.size*4 > m.capacity {
			newCap *= 2
		}
		m.rehash(newCap)
	}
}

func (m *ProbeMap) Get(key int) int {
	if i := m.find(key); i >= 0 {
		return m.vals[i]
	}
	return -1
}

func (m *ProbeMap) Remove(key int) {
	if i := m.find(key); i >= 0 {
		m.keys[i] = tomb // không đặt empty: sẽ cắt đứt chuỗi dò của khóa phía sau
		m.size--
	}
}

// Xây lại bảng chỉ với khóa sống; bia mộ biến mất.
func (m *ProbeMap) rehash(newCap int) {
	oldKeys, oldVals := m.keys, m.vals
	*m = *NewProbeMap(newCap)
	for i, k := range oldKeys {
		if k >= 0 {
			m.Put(k, oldVals[i])
		}
	}
}
```

```java
// Cách 1: mảng địa chỉ trực tiếp. Khóa và giá trị nằm trong [0, 10⁶], nên ô thứ key
// giữ luôn giá trị, và -1 (không bao giờ là giá trị thật) nghĩa là "chưa có".
static class DirectMap implements IntMap {
    private final int[] slots = new int[1_000_001];

    DirectMap() { Arrays.fill(slots, -1); } // new int[] cho toàn số 0, mà 0 là giá trị hợp lệ

    public void put(int key, int value) { slots[key] = value; }
    public int get(int key) { return slots[key]; }
    public void remove(int key) { slots[key] = -1; }
}

// Cách 2 và 3: separate chaining. Mỗi ô là một danh sách liên kết có nút giả ở đầu,
// nên xóa nút đầu chuỗi cũng giống xóa nút giữa: luôn sửa prev.next.
static class Node {
    int key, value;
    Node next;
    Node(int key, int value, Node next) { this.key = key; this.value = value; this.next = next; }
}

static class ChainMap implements IntMap {
    private Node[] buckets;
    private int capacity, size;
    private final boolean resize; // false giữ nguyên số ô (cách 2); true gấp đôi khi tải vượt 0,75 (cách 3)
    long moved = 0; // số nút đã chuyển khi rehash, để đo chi phí khấu hao

    ChainMap(int capacity, boolean resize) {
        this.capacity = capacity;
        this.resize = resize;
        this.buckets = heads(capacity);
    }

    private static Node[] heads(int n) {
        Node[] b = new Node[n];
        for (int i = 0; i < n; i++) b[i] = new Node(-1, -1, null);
        return b;
    }

    // Trả về nút đứng ngay trước nút có key, hoặc nút cuối chuỗi nếu không có key.
    private Node findPrev(int key) {
        Node prev = buckets[key % capacity];
        while (prev.next != null && prev.next.key != key) prev = prev.next;
        return prev;
    }

    public void put(int key, int value) {
        Node prev = findPrev(key);
        if (prev.next != null) {
            prev.next.value = value; // khóa đã có: sửa giá trị, không nối thêm nút trùng
            return;
        }
        prev.next = new Node(key, value, null);
        size++;
        if (resize && size > 0.75 * capacity) grow();
    }

    public int get(int key) {
        Node node = findPrev(key).next;
        return node == null ? -1 : node.value;
    }

    public void remove(int key) {
        Node prev = findPrev(key);
        if (prev.next != null) {
            prev.next = prev.next.next;
            size--;
        }
    }

    // Gấp đôi số ô rồi chuyển từng nút sang ô mới của nó (key % capacity mới).
    private void grow() {
        Node[] old = buckets;
        capacity *= 2;
        buckets = heads(capacity);
        for (Node head : old) {
            Node node = head.next;
            while (node != null) {
                Node next = node.next;
                Node dst = buckets[node.key % capacity];
                node.next = dst.next;
                dst.next = node;
                moved++;
                node = next;
            }
        }
    }
}

// Cách 4: open addressing, dò tuyến tính. Ô bị xóa được đánh dấu bia mộ (TOMB)
// để chuỗi dò đi qua nó không bị đứt; lần ghi sau có thể dùng lại ô đó.
static final int EMPTY = -1, TOMB = -2;

static class ProbeMap implements IntMap {
    private int[] keys, vals;
    private int capacity; // luôn là lũy thừa của 2
    private int size = 0; // số khóa đang sống
    private int used = 0; // khóa sống + bia mộ, tức số ô không còn EMPTY

    ProbeMap(int capacity) {
        this.capacity = capacity;
        keys = new int[capacity];
        vals = new int[capacity];
        Arrays.fill(keys, EMPTY);
    }

    private int find(int key) {
        int mask = capacity - 1;
        for (int i = key & mask; keys[i] != EMPTY; i = (i + 1) & mask) {
            if (keys[i] == key) return i;
        }
        return -1;
    }

    public void put(int key, int value) {
        int mask = capacity - 1, i = key & mask, tomb = -1;
        for (; keys[i] != EMPTY; i = (i + 1) & mask) {
            if (keys[i] == key) {
                vals[i] = value;
                return;
            }
            if (keys[i] == TOMB && tomb < 0) tomb = i;
        }
        if (tomb >= 0) i = tomb; // dùng lại bia mộ đầu tiên trên đường dò
        else used++;
        keys[i] = key;
        vals[i] = value;
        size++;
        // Giữ ít nhất một nửa số ô EMPTY để mọi vòng dò đều dừng.
        if (used * 2 > capacity) rehash(size * 4 > capacity ? capacity * 2 : capacity);
    }

    public int get(int key) {
        int i = find(key);
        return i < 0 ? -1 : vals[i];
    }

    public void remove(int key) {
        int i = find(key);
        if (i >= 0) {
            keys[i] = TOMB; // không đặt EMPTY: sẽ cắt đứt chuỗi dò của khóa phía sau
            size--;
        }
    }

    // Xây lại bảng chỉ với khóa sống; bia mộ biến mất.
    private void rehash(int newCap) {
        int[] oldKeys = keys, oldVals = vals;
        capacity = newCap;
        keys = new int[newCap];
        vals = new int[newCap];
        Arrays.fill(keys, EMPTY);
        size = used = 0;
        for (int i = 0; i < oldKeys.length; i++) {
            if (oldKeys[i] >= 0) put(oldKeys[i], oldVals[i]);
        }
    }
}
```

```js
// Cách 1: mảng địa chỉ trực tiếp. Khóa và giá trị nằm trong [0, 10⁶], nên ô thứ key
// giữ luôn giá trị, và -1 (không bao giờ là giá trị thật) nghĩa là "chưa có".
class DirectMap {
    slots = new Int32Array(1_000_001).fill(-1)
    put(key, value) { this.slots[key] = value }
    get(key) { return this.slots[key] }
    remove(key) { this.slots[key] = -1 }
}

// Cách 2 và 3: separate chaining. Mỗi ô là một danh sách liên kết có nút giả ở đầu,
// nên xóa nút đầu chuỗi cũng giống xóa nút giữa: luôn sửa prev.next.
class ChainNode {
    constructor(key, value, next) {
        this.key = key
        this.value = value
        this.next = next
    }
}

class ChainMap {
    size = 0
    moved = 0 // số nút đã chuyển khi rehash, để đo chi phí khấu hao

    // resize = false giữ nguyên số ô (cách 2); true thì gấp đôi khi tải vượt 0,75 (cách 3).
    constructor(capacity = 16, resize = true) {
        this.capacity = capacity
        this.resize = resize
        this.buckets = ChainMap.heads(capacity)
    }

    static heads(n) {
        return Array.from({ length: n }, () => new ChainNode(-1, -1, null))
    }

    // Trả về nút đứng ngay trước nút có key, hoặc nút cuối chuỗi nếu không có key.
    findPrev(key) {
        let prev = this.buckets[key % this.capacity]
        while (prev.next !== null && prev.next.key !== key) prev = prev.next
        return prev
    }

    put(key, value) {
        const prev = this.findPrev(key)
        if (prev.next !== null) {
            prev.next.value = value // khóa đã có: sửa giá trị, không nối thêm nút trùng
            return
        }
        prev.next = new ChainNode(key, value, null)
        this.size++
        if (this.resize && this.size > 0.75 * this.capacity) this.grow()
    }

    get(key) {
        const node = this.findPrev(key).next
        return node === null ? -1 : node.value
    }

    remove(key) {
        const prev = this.findPrev(key)
        if (prev.next !== null) {
            prev.next = prev.next.next
            this.size--
        }
    }

    // Gấp đôi số ô rồi chuyển từng nút sang ô mới của nó (key % capacity mới).
    grow() {
        const old = this.buckets
        this.capacity *= 2
        this.buckets = ChainMap.heads(this.capacity)
        for (const head of old) {
            let node = head.next
            while (node !== null) {
                const next = node.next
                const dst = this.buckets[node.key % this.capacity]
                node.next = dst.next
                dst.next = node
                this.moved++
                node = next
            }
        }
    }

    longestChain() {
        let best = 0
        for (const head of this.buckets) {
            let len = 0
            for (let n = head.next; n !== null; n = n.next) len++
            best = Math.max(best, len)
        }
        return best
    }
}

// Cách 4: open addressing, dò tuyến tính. Ô bị xóa được đánh dấu bia mộ (TOMB)
// để chuỗi dò đi qua nó không bị đứt; lần ghi sau có thể dùng lại ô đó.
const EMPTY = -1
const TOMB = -2

class ProbeMap {
    size = 0 // số khóa đang sống
    used = 0 // khóa sống + bia mộ, tức số ô không còn EMPTY

    constructor(capacity = 16) { // capacity luôn là lũy thừa của 2
        this.capacity = capacity
        this.keys = new Int32Array(capacity).fill(EMPTY)
        this.vals = new Int32Array(capacity)
    }

    find(key) {
        const mask = this.capacity - 1
        let i = key & mask
        while (this.keys[i] !== EMPTY) {
            if (this.keys[i] === key) return i
            i = (i + 1) & mask
        }
        return -1
    }

    put(key, value) {
        const mask = this.capacity - 1
        let i = key & mask
        let tomb = -1
        while (this.keys[i] !== EMPTY) {
            if (this.keys[i] === key) {
                this.vals[i] = value
                return
            }
            if (this.keys[i] === TOMB && tomb < 0) tomb = i
            i = (i + 1) & mask
        }
        if (tomb >= 0) i = tomb // dùng lại bia mộ đầu tiên trên đường dò
        else this.used++
        this.keys[i] = key
        this.vals[i] = value
        this.size++
        // Giữ ít nhất một nửa số ô EMPTY để mọi vòng dò đều dừng.
        if (this.used * 2 > this.capacity) {
            this.rehash(this.size * 4 > this.capacity ? this.capacity * 2 : this.capacity)
        }
    }

    get(key) {
        const i = this.find(key)
        return i < 0 ? -1 : this.vals[i]
    }

    remove(key) {
        const i = this.find(key)
        if (i >= 0) {
            this.keys[i] = TOMB // không đặt EMPTY: sẽ cắt đứt chuỗi dò của khóa phía sau
            this.size--
        }
    }

    // Xây lại bảng chỉ với khóa sống; bia mộ biến mất.
    rehash(newCap) {
        const oldKeys = this.keys
        const oldVals = this.vals
        this.capacity = newCap
        this.keys = new Int32Array(newCap).fill(EMPTY)
        this.vals = new Int32Array(newCap)
        this.size = 0
        this.used = 0
        for (let i = 0; i < oldKeys.length; i++) {
            if (oldKeys[i] >= 0) this.put(oldKeys[i], oldVals[i])
        }
    }
}
```

```php
<?php
// Cách 1: mảng địa chỉ trực tiếp. Khóa và giá trị nằm trong [0, 10⁶], nên ô thứ key
// giữ luôn giá trị, và -1 (không bao giờ là giá trị thật) nghĩa là "chưa có".
// SplFixedArray là mảng có chỉ số liền, không phải bảng băm như array của PHP.
class DirectMap {
    private SplFixedArray $slots;

    function __construct() {
        $this->slots = new SplFixedArray(1000001);
        for ($i = 0; $i <= 1000000; $i++) $this->slots[$i] = -1;
    }

    function put(int $key, int $value): void { $this->slots[$key] = $value; }
    function get(int $key): int { return $this->slots[$key]; }
    function remove(int $key): void { $this->slots[$key] = -1; }
}

// Cách 2 và 3: separate chaining. Mỗi ô là một danh sách liên kết có nút giả ở đầu,
// nên xóa nút đầu chuỗi cũng giống xóa nút giữa: luôn sửa $prev->next.
class ChainNode {
    function __construct(public int $key, public int $value, public ?ChainNode $next) {}
}

class ChainMap {
    private array $buckets;
    private int $size = 0;
    public int $moved = 0; // số nút đã chuyển khi rehash, để đo chi phí khấu hao

    // $resize = false giữ nguyên số ô (cách 2); true thì gấp đôi khi tải vượt 0,75 (cách 3).
    function __construct(private int $capacity = 16, private bool $resize = true) {
        $this->buckets = self::heads($capacity);
    }

    private static function heads(int $n): array {
        $b = [];
        for ($i = 0; $i < $n; $i++) $b[] = new ChainNode(-1, -1, null);
        return $b;
    }

    // Trả về nút đứng ngay trước nút có key, hoặc nút cuối chuỗi nếu không có key.
    private function findPrev(int $key): ChainNode {
        $prev = $this->buckets[$key % $this->capacity];
        while ($prev->next !== null && $prev->next->key !== $key) $prev = $prev->next;
        return $prev;
    }

    function put(int $key, int $value): void {
        $prev = $this->findPrev($key);
        if ($prev->next !== null) {
            $prev->next->value = $value; // khóa đã có: sửa giá trị, không nối thêm nút trùng
            return;
        }
        $prev->next = new ChainNode($key, $value, null);
        $this->size++;
        if ($this->resize && $this->size > 0.75 * $this->capacity) $this->grow();
    }

    function get(int $key): int {
        $node = $this->findPrev($key)->next;
        return $node === null ? -1 : $node->value;
    }

    function remove(int $key): void {
        $prev = $this->findPrev($key);
        if ($prev->next !== null) {
            $prev->next = $prev->next->next;
            $this->size--;
        }
    }

    // Gấp đôi số ô rồi chuyển từng nút sang ô mới của nó (key % capacity mới).
    private function grow(): void {
        $old = $this->buckets;
        $this->capacity *= 2;
        $this->buckets = self::heads($this->capacity);
        foreach ($old as $head) {
            $node = $head->next;
            while ($node !== null) {
                $next = $node->next;
                $dst = $this->buckets[$node->key % $this->capacity];
                $node->next = $dst->next;
                $dst->next = $node;
                $this->moved++;
                $node = $next;
            }
        }
    }
}

// Cách 4: open addressing, dò tuyến tính. Ô bị xóa được đánh dấu bia mộ (TOMB)
// để chuỗi dò đi qua nó không bị đứt; lần ghi sau có thể dùng lại ô đó.
// Ô chưa từng dùng là FREE: PHP không cho đặt hằng tên EMPTY vì trùng từ khóa empty.
const FREE = -1;
const TOMB = -2;

class ProbeMap {
    private array $keys;
    private array $vals;
    private int $size = 0; // số khóa đang sống
    private int $used = 0; // khóa sống + bia mộ, tức số ô không còn FREE

    function __construct(private int $capacity = 16) { // capacity luôn là lũy thừa của 2
        $this->keys = array_fill(0, $capacity, FREE);
        $this->vals = array_fill(0, $capacity, 0);
    }

    private function find(int $key): int {
        $mask = $this->capacity - 1;
        for ($i = $key & $mask; $this->keys[$i] !== FREE; $i = ($i + 1) & $mask) {
            if ($this->keys[$i] === $key) return $i;
        }
        return -1;
    }

    function put(int $key, int $value): void {
        $mask = $this->capacity - 1;
        $i = $key & $mask;
        $tomb = -1;
        for (; $this->keys[$i] !== FREE; $i = ($i + 1) & $mask) {
            if ($this->keys[$i] === $key) {
                $this->vals[$i] = $value;
                return;
            }
            if ($this->keys[$i] === TOMB && $tomb < 0) $tomb = $i;
        }
        if ($tomb >= 0) $i = $tomb; // dùng lại bia mộ đầu tiên trên đường dò
        else $this->used++;
        $this->keys[$i] = $key;
        $this->vals[$i] = $value;
        $this->size++;
        // Giữ ít nhất một nửa số ô FREE để mọi vòng dò đều dừng.
        if ($this->used * 2 > $this->capacity) {
            $this->rehash($this->size * 4 > $this->capacity ? $this->capacity * 2 : $this->capacity);
        }
    }

    function get(int $key): int {
        $i = $this->find($key);
        return $i < 0 ? -1 : $this->vals[$i];
    }

    function remove(int $key): void {
        $i = $this->find($key);
        if ($i >= 0) {
            $this->keys[$i] = TOMB; // không đặt FREE: sẽ cắt đứt chuỗi dò của khóa phía sau
            $this->size--;
        }
    }

    // Xây lại bảng chỉ với khóa sống; bia mộ biến mất.
    private function rehash(int $newCap): void {
        $oldKeys = $this->keys;
        $oldVals = $this->vals;
        $this->capacity = $newCap;
        $this->keys = array_fill(0, $newCap, FREE);
        $this->vals = array_fill(0, $newCap, 0);
        $this->size = $this->used = 0;
        foreach ($oldKeys as $i => $k) {
            if ($k >= 0) $this->put($k, $oldVals[$i]);
        }
    }
}
```

```rust
// Cách 1: mảng địa chỉ trực tiếp. Khóa và giá trị nằm trong [0, 10⁶], nên ô thứ key
// giữ luôn giá trị, và -1 (không bao giờ là giá trị thật) nghĩa là "chưa có".
struct DirectMap {
    slots: Vec<i32>,
}

impl DirectMap {
    fn new() -> Self {
        DirectMap { slots: vec![-1; 1_000_001] }
    }
    fn put(&mut self, key: i32, value: i32) {
        self.slots[key as usize] = value;
    }
    fn get(&self, key: i32) -> i32 {
        self.slots[key as usize]
    }
    fn remove(&mut self, key: i32) {
        self.slots[key as usize] = -1;
    }
}

// Cách 2 và 3: separate chaining. Trong Rust, danh sách liên kết Option<Box<Node>>
// phải mượn từng mắt xích rất vất vả, nên mỗi ô ở đây là một Vec các cặp (khóa, giá trị).
// Ý tưởng giống hệt: các khóa cùng ô nằm chung một "chuỗi" và được dò tuần tự.
struct ChainMap {
    buckets: Vec<Vec<(i32, i32)>>,
    size: usize,
    resize: bool, // false giữ nguyên số ô (cách 2); true gấp đôi khi tải vượt 0,75 (cách 3)
}

impl ChainMap {
    fn new(capacity: usize, resize: bool) -> Self {
        ChainMap { buckets: vec![Vec::new(); capacity], size: 0, resize }
    }

    fn slot(&self, key: i32) -> usize {
        key as usize % self.buckets.len()
    }

    fn put(&mut self, key: i32, value: i32) {
        let b = self.slot(key);
        if let Some(entry) = self.buckets[b].iter_mut().find(|e| e.0 == key) {
            entry.1 = value; // khóa đã có: sửa giá trị, không thêm cặp trùng
            return;
        }
        self.buckets[b].push((key, value));
        self.size += 1;
        if self.resize && 4 * self.size > 3 * self.buckets.len() {
            self.grow();
        }
    }

    fn get(&self, key: i32) -> i32 {
        self.buckets[self.slot(key)].iter().find(|e| e.0 == key).map_or(-1, |e| e.1)
    }

    fn remove(&mut self, key: i32) {
        let b = self.slot(key);
        if let Some(pos) = self.buckets[b].iter().position(|e| e.0 == key) {
            self.buckets[b].swap_remove(pos); // thứ tự trong một ô không quan trọng
            self.size -= 1;
        }
    }

    // Gấp đôi số ô rồi chuyển từng cặp sang ô mới của nó (key % số ô mới).
    fn grow(&mut self) {
        let cap = self.buckets.len() * 2;
        let old = std::mem::replace(&mut self.buckets, vec![Vec::new(); cap]);
        for (key, value) in old.into_iter().flatten() {
            self.buckets[key as usize % cap].push((key, value));
        }
    }
}

// Cách 4: open addressing, dò tuyến tính. Ô bị xóa được đánh dấu bia mộ (TOMB)
// để chuỗi dò đi qua nó không bị đứt; lần ghi sau có thể dùng lại ô đó.
const EMPTY: i32 = -1;
const TOMB: i32 = -2;

struct ProbeMap {
    keys: Vec<i32>,
    vals: Vec<i32>,
    size: usize, // số khóa đang sống
    used: usize, // khóa sống + bia mộ, tức số ô không còn EMPTY
}

impl ProbeMap {
    fn new(capacity: usize) -> Self {
        // capacity luôn là lũy thừa của 2
        ProbeMap { keys: vec![EMPTY; capacity], vals: vec![0; capacity], size: 0, used: 0 }
    }

    fn find(&self, key: i32) -> Option<usize> {
        let mask = self.keys.len() - 1;
        let mut i = key as usize & mask;
        while self.keys[i] != EMPTY {
            if self.keys[i] == key {
                return Some(i);
            }
            i = (i + 1) & mask;
        }
        None
    }

    fn put(&mut self, key: i32, value: i32) {
        let cap = self.keys.len();
        let mask = cap - 1;
        let mut i = key as usize & mask;
        let mut tomb = None;
        while self.keys[i] != EMPTY {
            if self.keys[i] == key {
                self.vals[i] = value;
                return;
            }
            if self.keys[i] == TOMB && tomb.is_none() {
                tomb = Some(i);
            }
            i = (i + 1) & mask;
        }
        match tomb {
            Some(t) => i = t, // dùng lại bia mộ đầu tiên trên đường dò
            None => self.used += 1,
        }
        self.keys[i] = key;
        self.vals[i] = value;
        self.size += 1;
        // Giữ ít nhất một nửa số ô EMPTY để mọi vòng dò đều dừng.
        if self.used * 2 > cap {
            self.rehash(if self.size * 4 > cap { cap * 2 } else { cap });
        }
    }

    fn get(&self, key: i32) -> i32 {
        self.find(key).map_or(-1, |i| self.vals[i])
    }

    fn remove(&mut self, key: i32) {
        if let Some(i) = self.find(key) {
            self.keys[i] = TOMB; // không đặt EMPTY: sẽ cắt đứt chuỗi dò của khóa phía sau
            self.size -= 1;
        }
    }

    // Xây lại bảng chỉ với khóa sống; bia mộ biến mất.
    fn rehash(&mut self, new_cap: usize) {
        let old = std::mem::replace(self, ProbeMap::new(new_cap));
        for (k, v) in old.keys.into_iter().zip(old.vals) {
            if k >= 0 {
                self.put(k, v);
            }
        }
    }
}
```

Mỗi file chạy cả bốn cách trên 8 ca. 7 ca là chuỗi thao tác viết tay: thêm, sửa, xóa, khóa cùng ô, xóa khóa không có, biên 0 và 10⁶, bia mộ giữa đường dò, và 1000 khóa đủ để giãn nhiều lần. Ca thứ 8 là 20 000 thao tác ngẫu nhiên trên 2000 khóa, so từng `get` với map có sẵn của ngôn ngữ đó. Bản Rust dùng một `Vec` các cặp cho mỗi ô thay vì danh sách liên kết (xem phần bẫy).

```text
8/8 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- **`put` nối thêm nút cho khóa đã có.** Mình chạy thử bản lỗi: `put(3, 1)` rồi `put(3, 2)` để lại hai nút khóa 3. `get(3)` trả 1 vì gặp nút cũ trước. Sau `remove(3)` chỉ một nút mất, và `get(3)` trả 2 thay vì -1. Phải tìm khóa trước, có thì sửa giá trị tại chỗ.
- **Xóa trong open addressing bằng cách đặt ô về trống.** Đường dò của các khóa phía sau bị cắt. Với 1, 17, 33 cùng ô, xóa 17 bằng `EMPTY` làm `get(33)` trả -1. Dùng [[concepts/tombstone-deletion|bia mộ]].
- **Quên khởi tạo `-1`.** `make([]int32, n)` trong Go, `new int[n]` trong Java hay `vec![0; n]` cho toàn số 0, mà 0 là một giá trị hợp lệ. Không điền `-1` thì `get` của khóa chưa có trả 0.
- **`%` với số âm.** Đề này hứa khóa không âm. Với khóa âm, `-7 % 16` là -7 trong JS, Java, Go, Rust và PHP, tức một chỉ số mảng âm. Python cho 9. Dùng `((k % m) + m) % m`, hoặc `k & (m − 1)` khi m là lũy thừa của 2.
- **Giãn bảng không cứu được hàm băm tồi.** 1000 khóa là bội của 1024 cho chuỗi dài 500 dù bảng đã giãn. Java `Integer.hashCode()` trả chính giá trị, và chính `HashMap` trộn thêm bit cao để chữa chuyện này.
- **Java: unboxing `null`.** Với `HashMap<Integer, Integer>`, `int v = map.get(key)` ném `NullPointerException` khi khóa không có. Dùng `getOrDefault(key, -1)`.
- **PHP: hằng `EMPTY` không hợp lệ.** `const EMPTY = -1;` là lỗi cú pháp, vì `empty` là từ khóa và PHP không phân biệt hoa thường với từ khóa. Bản PHP đặt tên `FREE`. Thêm nữa, `array` của PHP vốn đã là một bảng băm có thứ tự, nên dùng `array` làm "mảng trực tiếp" là dùng lén một hash map. Bản PHP dùng `SplFixedArray` cho cách 1.
- **JavaScript: object thường không phải map số.** Khóa của `{}` luôn bị đổi thành chuỗi, `obj[1]` và `obj["1"]` là một. `Map` giữ nguyên kiểu khóa. Đề này cấm cả hai, nên bản JS dùng `Int32Array` và các lớp tự viết.
- **Rust: danh sách liên kết khó viết.** Sửa `Option<Box<Node>>` tại chỗ đụng ngay luật mượn (borrow checker). Mỗi ô là `Vec<(i32, i32)>` vẫn là separate chaining: dò tuần tự trong ô, xóa bằng `swap_remove` vì thứ tự trong một ô không quan trọng.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao `-1` dùng được làm dấu "chưa có" trong cách mảng trực tiếp?
> Vì đề hứa giá trị nằm trong [0, 10⁶], không giá trị thật nào là -1. Nếu giá trị được phép âm, cần một mảng cờ riêng, hoặc một giá trị dấu nằm ngoài miền giá trị.

> [!question]- Nút giả ở đầu mỗi chuỗi giúp gì cho `remove`?
> Nó cho nút thật đầu tiên một nút đứng trước. Mọi lần xóa đều là `prev.next = prev.next.next`, không cần nhánh riêng để sửa con trỏ đầu ô khi xóa nút đầu.

> [!question]- Bảng giãn gấp đôi ở α > 0,75, bắt đầu từ 16 ô. Sau 10⁵ lần `put` khóa khác nhau, tổng số lần chuyển nút cỡ bao nhiêu?
> Bảng giãn khi số khóa vượt 12, 24, 48, … và mỗi lần chuyển hết số khóa đang có. Tổng là 12 + 24 + … + 98 304 ≈ 2 · 98 304, cỡ 2 · 10⁵ nếu mọi khóa khác nhau, tức dưới 2 lần mỗi khóa. Phép đo ở trên ra 98 305 vì 10⁵ khóa ngẫu nhiên có trùng (khoảng 95 000 khóa khác nhau), nên lần giãn cuối ở 98 304 khóa không xảy ra.

> [!question]- Trong open addressing, vì sao `get` được dừng khi gặp ô `EMPTY`, nhưng không được dừng khi gặp bia mộ?
> Ô `EMPTY` chưa từng có khóa. Nếu khóa cần tìm có trong bảng, lúc thêm nó đã được đặt vào ô trống đầu tiên trên đường dò, tức trước ô `EMPTY` này. Bia mộ thì từng có khóa, và lúc khóa cần tìm được thêm, ô đó có thể đang bận, nên khóa có thể nằm xa hơn.

## Tham khảo

- [LeetCode 706: Design HashMap](https://leetcode.com/problems/design-hashmap/)
- [Java SE 21: HashMap](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html). Hệ số tải mặc định 0,75, 16 ô ban đầu, và lý do chọn 0,75.
- [OpenJDK: HashMap.java](https://github.com/openjdk/jdk/blob/master/src/java.base/share/classes/java/util/HashMap.java). Hàm `hash()` trộn 16 bit cao vào 16 bit thấp trước khi chọn ô.
- [Wikipedia: Linear probing](https://en.wikipedia.org/wiki/Linear_probing). Số ô dò trung bình theo hệ số tải (phân tích của Knuth) và cách xóa.
- [PHP manual: List of reserved words](https://www.php.net/manual/en/reserved.keywords.php)
