---
title: "500 triệu username: làm sao báo tên còn trống ngay khi đang gõ?"
date: 2026-12-02
description: "Theo chân hai lượt thử username để thấy Bloom filter giảm lượt đọc database ra sao và vì sao đổi tên liên tục làm thay đổi cách vận hành."
tags: [caching, data-structures, system-design]
draft: false
type: learn
level: intermediate
code: NOTE-001
---

> [!tldr] Đọc nhanh
> - Form có thể [[concepts/debounce|debounce]], tức đợi bạn ngừng gõ một nhịp rồi mới gửi tên hiện tại. Hàng nghìn người cùng dừng gõ vẫn có thể tạo ra hàng nghìn lượt kiểm tra mỗi giây.
> - [[concepts/bloom-filter|Bloom filter]] cho phép bỏ qua DB với `alan` nếu thấy một bit bằng 0. Với `mike`, toàn bit 1 chỉ báo “có thể đã lấy”, nên DB vẫn phải kiểm tra.
> - 5 tỷ bit tốn **625 MB**. Với 500 triệu tên và 7 vị trí băm, bộ lọc loại được khoảng **99,18% lượt hỏi tên chưa từng được thêm**. Mức giảm trên toàn API phụ thuộc vào số lượt hỏi tên đã có chủ.
> - Khi tên cũ tích tụ, mình có thể [[concepts/bloom-filter-rebuild|rebuild bộ lọc]] hoặc dùng [[concepts/counting-bloom-filter|Counting Bloom filter]] để giảm bộ đếm khi xóa. Lúc đăng ký thật, DB dùng [[concepts/unique-constraint|ràng buộc UNIQUE]] để cấp tên cho đúng một người.

> [!info] Bối cảnh
> Mình hình dung một app có 500 triệu username đang được giữ. John gõ tên vào form đăng ký và chờ dòng “Còn trống” hiện ngay dưới ô nhập. Cùng lúc đó, hàng nghìn người khác cũng đang thử tên. Bạn chỉ cần hình dung form, một máy chủ nhận lượt kiểm tra và một database lưu tên.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **API kiểm tra tên** là chỗ form gửi tên đang gõ để hỏi tên có dùng được không.
> - **Hash (băm)** biến chuỗi thành số theo một quy tắc lặp lại được. Cùng một tên cho cùng các vị trí trên mảng.
> - **Snapshot** là bản chụp dữ liệu ở một mốc nhất quán. **Log thay đổi** là sổ ghi những lần thêm, xóa và đổi tên theo thứ tự.
> - **Tên đang được giữ** gồm tên đã cấp và, nếu app có chính sách giữ chỗ, cả những tên chưa được phép tái sử dụng.

## Hình dung trước: quầy đăng ký thẻ thư viện

Quầy có một sổ chính ghi người đứng tên và một bảng ô đánh dấu đặt ngay trên bàn. Mỗi tên tương ứng với vài ô theo một quy tắc cố định. Thấy một ô chưa đánh dấu là đủ để biết bảng chưa ghi nhận tên. Khi tất cả ô đều có dấu, nhân viên mở sổ chính để xem ai đang đứng tên.

| Đời thường | Khái niệm |
|---|---|
| Đợi bạn đọc xong tên rồi mới tra | Debounce |
| Tên chỉ ra vài ô trên bảng | Hash và Bloom filter |
| Ô đều có dấu vì trùng với tên của người khác | [[concepts/bloom-filter-false-positive\|False positive]] |
| Làm bảng mới từ sổ khi quá nhiều dấu cũ | Rebuild |
| Ghi số người dùng chung từng ô để bớt một khi có người rời đi | Counting Bloom filter |
| Sổ chính chỉ cấp một người cho mỗi tên | Ràng buộc UNIQUE |

```mermaid
flowchart TB
  A["Bạn đọc xong tên"] --> B["Nhìn các ô trên bảng"]
  B -->|Có ô trống| C["Báo còn trống"]
  B -->|Đủ dấu| D["Tra sổ chính"]
  D --> E["Báo kết quả từ sổ"]
```

## Vấn đề: hàng nghìn người mới đang gõ thử

Mình mở form và gõ `a` → `al` → `ala` → `alan`. Nếu gõ liền tay, một form có debounce có thể chỉ gửi `alan`. Nếu mình dừng đủ lâu ở `al`, form có thể kiểm tra cả `al`. Ví dụ, mã nguồn form đăng ký GitLab đợi một giây và chỉ gửi khi tên có ít nhất hai ký tự và hợp lệ. Debounce giảm lượt gửi của từng người. Khi hàng nghìn người thử tên, backend vẫn phải xử lý số lượt kiểm tra thực sự được gửi lên. [Mã nguồn form đăng ký GitLab](https://github.com/gitlabhq/gitlabhq/blob/master/app/assets/javascripts/pages/sessions/new/username_validator.js#L9-L41)

Mình lấy **10.000 lượt kiểm tra/giây sau debounce** để tính. Nếu mỗi lượt chạy một câu tra theo chỉ mục username, DB nhận 10.000 lượt đọc/giây. Đây là mốc để so sánh. Chi phí thực tế phụ thuộc vào chỉ mục, dữ liệu trong cache, độ trễ và năng lực DB. Giữ một bản sao chính xác trong RAM cũng là một lựa chọn, nhưng chỉ riêng 500 triệu tên dài trung bình 20 byte đã chiếm 10 GB cho chuỗi, trước bộ nhớ của cấu trúc tra cứu. Mình thử một bảng nhỏ hơn, đủ để bỏ qua một phần lượt đọc.

## Cơ chế

### Một bit bằng 0 giúp `alan` đi đường ngắn

Bloom filter bắt đầu bằng một mảng toàn số 0. Khi tên `john` được thêm, ba vị trí băm trong ví dụ là `4`, `19` và `42`. Cả ba được bật thành 1. Mảng chỉ giữ dấu tại các vị trí đó.

| Tên đang thử | Vị trí băm | Bit đọc được | Quyết định |
|---|---|---|---|
| `alan` | 8, 19, 42 | 0, 1, 1 | Nếu `alan` đã được thêm thì ô 8 phải bật. Nếu bộ lọc đã có đủ tên đang được giữ, API báo tên còn trống. |
| `mike` | 4, 27, 61 | 1, 1, 1 | John, Ross và Sarah đã bật các ô này khi đăng ký tên của họ. API tra DB và thấy `mike` vẫn còn trống. |

Trường hợp `mike` là **false positive**, tức bộ lọc nói “có thể đã có” dù tên đang trống. Đường kiểm tra vẫn cho kết quả đúng vì nó tra lại DB. Mỗi lượt hỏi cần tối đa `k` lần đọc ô và có thể dừng ngay ở ô 0 đầu tiên.

<figure class="figure-map" style="--ar: 1 / 1">
<div class="frame"><iframe data-archify="../diagrams/bloom-filter-username/availability.html" title="Hai lượt tra username, alan và mike" loading="lazy"></iframe></div>
<figcaption><span><b>Hình 1.</b> Cùng báo còn trống. Chỉ lượt thử mike phải mở sổ chính.</span><a href="../diagrams/bloom-filter-username/availability.html" target="_blank" rel="noopener">Mở toàn màn hình</a></figcaption>
</figure>

### Từ ba ô minh họa tới 625 MB

Với 500 triệu tên và 10 bit mỗi tên, mảng có **5 tỷ bit**. Chia cho 8 thì ra **625 triệu byte**, tức **625 MB** hay khoảng **596 MiB**. Bộ đếm 4 bit trên cùng số vị trí chiếm **2,50 GB** nếu đóng gói hai ô mỗi byte. Nếu ngân sách là đúng **600 MB**, mảng còn 4,8 tỷ vị trí và bản đếm tương ứng tốn **2,40 GB**. Các con số chỉ tính mảng, theo đơn vị của một bản bộ lọc.

Khi băm rải đều, xác suất một ô vẫn là 0 sau `k × n` lượt đặt bit xấp xỉ `e^(−k × n / m)`. Để một tên chưa từng được thêm vẫn đi DB, cả `k` ô nó trỏ đến phải là 1. Đây là cách tính gần đúng cho tỷ lệ dương tính giả.

```text
p ≈ (1 − e^(−k × n / m))^k

m = 5.000.000.000 vị trí
n =   500.000.000 tên
k = 7 vị trí mỗi tên
p ≈ 0,82%
```

Bản 600 MB cho khoảng **0,997%** với cùng 7 vị trí băm. Mình dùng bản 625 MB cho các phép tính tiếp theo. [Phân tích trong *Network Applications of Bloom Filters*, §2.1](https://graphics.stanford.edu/courses/cs321/Private/Readings/bloomfilters.pdf#page=3)

### Tên người dùng thử quyết định DB được giảm bao nhiêu tải

Với bộ lọc vừa build, tên đã có chủ luôn đi DB. Với tên chưa từng được thêm, chỉ khoảng 0,82% đi DB theo mô hình. Gọi `h` là tỷ lệ lượt hỏi tên đã có chủ. Khi mỗi nhánh đi DB đọc một lần, số lượt đọc mỗi giây ước tính bằng `10.000 × (h + (1 − h) × p)`.

| Lượt hỏi tên đã có chủ | Lượt đọc DB/giây | Giảm so với tra DB mọi lượt |
|---:|---:|---:|
| 0% | ~82 | 99,18% |
| 10% | ~1.074 | 89,26% |
| 50% | ~5.041 | 49,59% |
| 90% | ~9.008 | 9,92% |

Nhìn hàng 10%. **1.000** lượt hỏi tên đã có chủ đi DB, cộng khoảng **74** lượt dương tính giả trong 9.000 lượt còn lại. Người dùng hay thử các tên phổ biến thì con số có thể gần hàng 90% hơn. Backend vẫn nhận và trả lời đủ 10.000 lượt mỗi giây trong cả hai trường hợp.

### Đổi tên làm bảng cũ ngày càng nhiều dấu

John đổi `john` sang `john2026`. Với Bloom filter thường, mình bật ô của tên mới và giữ dấu tên cũ. Nếu tắt ô 19, một tên khác cũng dùng ô đó có thể bị bộ lọc bỏ sót. Khi ai đó thử lại đúng `john` sau khi tên này được nhả, bộ lọc cũ **luôn đẩy lượt hỏi xuống DB** vì tất cả dấu cũ vẫn còn. DB có thể báo tên trống ngay ở lượt đó.

| Cách làm | Thay đổi khi tên được nhả | Chi phí phải tính |
|---|---|---|
| Bloom filter thường + rebuild | Giữ dấu cũ. Dựng lại bảng từ những tên còn được giữ. | 625 MB cho một bản, khoảng 1,25 GB cho hai mảng khi dựng song song, cộng công quét dữ liệu và phát lại thay đổi. |
| Counting Bloom filter | Mỗi tên thêm làm tăng các bộ đếm và khi nhả tên thì giảm chúng. Nếu một ô từ 2 về 1, tên còn lại vẫn có dấu. | 2,50 GB nếu đóng gói 4 bit mỗi ô. Cần xử lý sự kiện bị gửi lại và bộ đếm đạt trần 15. |

Nếu từ lúc build đã thêm **50 triệu tên mới khác nhau**, trong khi vẫn giữ 500 triệu tên đang hoạt động, mảng cũ đã nhận dấu của 550 triệu tên. Tỷ lệ dương tính giả cho **tên chưa từng được thêm** tăng lên khoảng **1,29%**. Ở hàng 10% trong bảng, ước tính DB lên khoảng **1.116 lượt đọc/giây**, ngay cả khi chưa tính lượt hỏi lại tên vừa nhả. Với ngân sách giả định **1.100 lượt đọc/giây**, mốc 50 triệu lần thêm mới đã vượt ngân sách. Mình sẽ chọn lịch rebuild dựa trên tải đo được trước giờ thay bản. Nếu phải quét quá thường xuyên, mình mới cân nhắc trả thêm RAM cho counting. [Fan và cộng sự, *Summary Cache*, §V](https://www.cs.princeton.edu/courses/archive/spr05/cos598E/bib/p254-fan.pdf#page=6)

Một cách rebuild khi app vẫn phục vụ là chụp snapshot ở mốc xác định, dựng bảng mới và phát lại các lần thêm tên từ sau mốc đó. Chỉ chuyển bảng sau khi phối hợp với đường ghi để tên mới nào được DB cấp cũng có mặt trong bảng mà API đọc. Với bản thường, đặt một bit về 1 lần nữa cho cùng kết quả. Với bản counting, phát lại một lần giảm có thể làm ô từ 1 xuống 0 dù vẫn còn tên khác cần ô đó. Khi dùng bộ đếm 4 bit, cũng cần xử lý phần đếm vượt 15 để các lần giảm sau vẫn cho kết quả đúng. [PostgreSQL về snapshot và phát lại thay đổi](https://www.postgresql.org/docs/18/logicaldecoding-explanation.html) · [Phân tích tràn bộ đếm trong *Summary Cache*](https://www.cs.princeton.edu/courses/archive/spr05/cos598E/bib/p254-fan.pdf#page=6)

## Ví dụ chạy được

[Mở file TypeScript](../code/bloom-filter-username/username-demo.ts). Chạy bằng Node 24 từ thư mục repo.

```bash
node content/code/bloom-filter-username/username-demo.ts
```

Đoạn dưới là phần quyết định. `positionsByName` cho vị trí băm cố định để mình lần theo `alan` và `mike`. `bits` giữ 64 bit trong 8 byte. Biến `reads` đếm lần phải hỏi tập `taken`, đóng vai sổ chính.

```ts
function isAvailable(name: string) {
  const maybeTaken = positionsByName[name].every(
    (slot) => (bits[Math.floor(slot / 8)] & (1 << (slot % 8))) !== 0,
  )
  if (!maybeTaken) return true
  reads++
  return !taken.has(name)
}
```

Nửa sau của file dùng 20.000 tên, 10 vị trí mỗi tên và 7 vị trí băm mỗi lần tra. Mình đổi 2.000 tên rồi hỏi thử 100.000 tên chưa từng xuất hiện. Phần mô phỏng này dùng một byte mỗi ô để dễ đọc và chỉ đo **số lượt tra**, còn dung lượng ở trên tính theo mảng đã đóng gói.

```text
alan: còn trống, 0 lượt đọc DB
mike: còn trống, 1 lượt đọc DB
Ban đầu: 850/100000 lượt hỏi tên mới đi DB
Giữ bit cũ: 1300/100000 lượt hỏi tên mới đi DB
Counting sau đổi tên: 815/100000 lượt hỏi tên mới đi DB
Hỏi lại tên đã nhả: giữ bit cũ 2000/2000, counting 17/2000
```

Dòng cuối là phần mình dễ bỏ qua nếu chỉ nhìn tỷ lệ trung bình. Mảng giữ bit cũ vẫn cho cả 2.000 tên đã nhả đi DB. Trong bản counting, 17 tên vẫn đụng các bộ đếm dương của tên khác. Cả hai đường đều có thể trả kết quả chính xác nhờ bước tra lại.

## Hiểu lầm và bẫy hay gặp

- **“0 query DB” là chuyện của từng lượt kiểm tra.** `alan` đi đường tắt. `mike` cần DB. Tốc độ kiểm tra trong RAM chỉ là một phần độ trễ mà người dùng thấy, cùng với thời gian debounce, mạng và tải API.
- **Thiếu một lần thêm tên có thể làm API báo trống nhầm.** Nếu DB vừa cấp `alan` mà bộ lọc chưa nhận được thay đổi, bit 8 có thể vẫn bằng 0. Chuẩn hóa tên giống nhau ở cả hai nơi, áp dụng cùng chính sách tên bị giữ, và tra DB khi chưa bảo đảm bộ lọc có đủ tên.
- **Tên còn trống lúc kiểm tra vẫn có thể bị người khác lấy trước.** Khi bấm Đăng ký, hãy để ràng buộc `UNIQUE` trên username đã chuẩn hóa quyết định. Nếu hai người cùng ghi `alan`, chỉ một người lấy được tên. [PostgreSQL về kiểm tra tính duy nhất khi ghi đồng thời](https://www.postgresql.org/docs/18/index-unique-checks.html)

## Câu hỏi tự kiểm tra

> [!question]- Mình gõ al rồi dừng, sau đó gõ tiếp alan. Debounce có thể gửi mấy lượt?
> Hai lượt nếu cả hai lần mình đều dừng đủ lâu và giá trị qua kiểm tra định dạng.

> [!question]- Vì sao alan và mike đều thấy “Còn trống”, nhưng số lượt đọc DB khác nhau?
> Một bit 0 đủ loại khả năng alan đã được thêm. Các bit của mike đã được tên khác bật, nên cần hỏi sổ chính.

> [!question]- 10.000 lượt kiểm tra mỗi giây, 50% hỏi tên đã có chủ. Với p khoảng 0,82%, DB nhận bao nhiêu lượt?
> Khoảng 5.041. Trong đó 5.000 là tên đã có chủ và khoảng 41 là dương tính giả.

> [!question]- John vừa nhả tên cũ. Có phải người khác đợi đến đêm mới thấy tên trống?
> Họ vẫn thấy tên trống nếu DB đã nhả tên. Dấu cũ chỉ buộc lượt kiểm tra đi DB. Rebuild cập nhật lại bảng để bớt những lượt đọc này.

> [!question]- Đang dựng bản mới thì tài khoản khác lấy alan. Làm sao tránh để bảng mới bỏ sót alan?
> Lấy snapshot có mốc phát lại, rồi đưa các thay đổi vào bản mới và phối hợp lúc chuyển bản với đường ghi. Nếu chưa xác nhận được độ đầy đủ, tra DB cho lượt kiểm tra.

> [!question]- Hai tên cùng trỏ vào ô có đếm bằng 2. Chuyện gì xảy ra nếu sự kiện xóa một tên được xử lý hai lần?
> Lần đầu giảm về 1. Lần lặp giảm về 0, khiến bộ lọc có thể bỏ sót tên còn lại. Cần bảo đảm mỗi lần nhả tên chỉ giảm đúng một lần.

> [!question]- Cả hai người vừa thấy “Còn trống”. Điều gì ngăn họ tạo cùng một tên?
> Ràng buộc UNIQUE được áp dụng khi ghi, ngay cả khi họ chạy bước kiểm tra cùng lúc.

## Tham khảo

- [Burton Bloom (1970), *Space/Time Trade-offs in Hash Coding with Allowable Errors*](https://doi.org/10.1145/362686.362692)
- [Broder và Mitzenmacher, *Network Applications of Bloom Filters: A Survey*](https://graphics.stanford.edu/courses/cs321/Private/Readings/bloomfilters.pdf)
- [Fan, Cao, Almeida và Broder, *Summary Cache*, §V](https://www.cs.princeton.edu/courses/archive/spr05/cos598E/bib/p254-fan.pdf#page=6)
- [Mã nguồn GitLab: kiểm tra username trên form](https://github.com/gitlabhq/gitlabhq/blob/master/app/assets/javascripts/pages/sessions/new/username_validator.js#L9-L64)
- [PostgreSQL: logical decoding](https://www.postgresql.org/docs/18/logicaldecoding-explanation.html) và [kiểm tra tính duy nhất](https://www.postgresql.org/docs/18/index-unique-checks.html)
- [[posts/2026-11-22-caching-under-load|Cache dưới tải cao trong Atlas]]
