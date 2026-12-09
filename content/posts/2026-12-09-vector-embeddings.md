---
title: "Vector Database bắt đầu từ độ gần"
description: "Dùng một kho runbook giả định để thấy embedding biểu diễn câu hỏi và cách L2, cosine hay dot product thay đổi kết quả."
date: 2026-12-09
tags: ["vector-database", "embeddings", "similarity"]
type: learn
level: beginner
series: vector-database
part: 1
draft: false
sources:
  - https://arxiv.org/abs/2004.04906
  - https://sbert.net/examples/sentence_transformer/applications/semantic-search/README.html
  - https://github.com/facebookresearch/faiss/wiki/MetricType-and-distances
---

> [!tldr] Đọc nhanh
> - [[concepts/vector-database|Vector database]] lưu vector cùng ID và metadata để tìm các tài liệu gần câu hỏi.
> - [[concepts/embedding|Embedding]] là dãy số do model tạo. Query và tài liệu cần nằm trong cùng một không gian biểu diễn.
> - [[concepts/vector-distance|L2, cosine và dot product]] có thể chọn ba kết quả khác nhau. [[concepts/vector-normalization|Chuẩn hóa]] về độ dài 1 làm ba cách xếp hạng tương đương trong điều kiện phù hợp.

> [!info] Bối cảnh
> Mình dùng một kho runbook giả định, tức kho hướng dẫn xử lý sự cố. Khi gõ “đăng nhập lại sau khi đổi mật khẩu”, mình muốn tìm được bài “phiên hết hạn sau khi cập nhật thông tin xác thực”. Ví dụ dùng vài dãy số tự đặt và chỉ cần biết mảng số.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Encoder** là bộ biến đầu vào thành dãy số có độ dài cố định.
> - **Metadata** là thông tin đi kèm tài liệu, chẳng hạn nhóm sở hữu hoặc phiên bản.
> - **Norm** là độ dài của vector. Trong bài này, mình dùng độ dài Euclid.

## Hình dung trước: Xếp thẻ trong phòng tra cứu

| Đời thường | Khái niệm |
|---|---|
| Kho giữ thẻ, nội dung gốc và thông tin phân loại | Vector database hoặc database có tính năng vector |
| Đặt thẻ lên bản đồ theo quy tắc thống nhất | Embedding |
| Đo đường thẳng hoặc so hướng từ gốc | L2 hoặc cosine |
| Co giãn mọi mũi tên về cùng độ dài | Chuẩn hóa L2 |

```mermaid
flowchart TB
  A["Câu cần tìm"] --> B["Đặt lên bản đồ"]
  B --> C["So với các thẻ"]
  C --> D["Lấy các thẻ gần"]
```

Bản đồ hai chiều giúp mình nhìn thấy góc và độ dài. Trong model thật, từng tọa độ thường chỉ có ích khi xét cùng các tọa độ khác, và độ gần phụ thuộc dữ liệu huấn luyện cùng mục tiêu của model.

## Vấn đề: Cùng một ý có thể dùng những từ khác nhau

Tìm chuỗi ký tự đòi hỏi có từ chung, trong khi hai cách diễn đạt ở trên có thể chỉ chia sẻ rất ít từ. Mình đưa cả câu hỏi lẫn từng đoạn tài liệu vào bộ mã hóa. Đầu ra là các vector được học để những cặp liên quan có điểm gần theo mục tiêu truy hồi. Ví dụ, trong Dense Passage Retrieval, bộ mã hóa câu hỏi và bộ mã hóa đoạn văn được huấn luyện cùng nhau để điểm tích vô hướng ưu tiên đoạn phù hợp. [Dense Passage Retrieval, `3](https://arxiv.org/abs/2004.04906)

## Cơ chế

Khi ghi, mình cắt tài liệu thành đoạn có thể truy hồi, mã hóa từng đoạn rồi lưu ID đoạn, vector, phiên bản model và metadata cần lọc. Hệ thống có thể giữ văn bản tại chỗ hoặc giữ tham chiếu về nguồn. Khi đọc, mình dùng cấu hình query tương thích với cấu hình đã lập chỉ mục rồi chấm điểm. Một phép so sánh cần đúng số chiều, đúng không gian và đúng quy ước tiền xử lý. Hai model cùng cho 768 số vẫn có thể đặt cùng một câu ở các hướng khác nhau. [Sentence Transformers, semantic search bất đối xứng](https://sbert.net/examples/sentence_transformer/applications/semantic-search/README.html)

| Cách tính | Xếp hạng | Tín hiệu giữ lại |
|---|---|---|
| L2, căn tổng bình phương chênh lệch từng tọa độ | Nhỏ trước | Khoảng cách giữa hai điểm |
| Dot product, tổng tích từng cặp tọa độ | Lớn trước | Độ cùng hướng có trọng số theo độ dài |
| Cosine, dot product chia cho hai norm | Lớn trước | Độ cùng hướng |

Khi cả hai vector có norm bằng 1, dot product bằng cosine và L2² bằng `2 - 2 × cosine`. Vì vậy, trên tập vector đơn vị, ba cách cho cùng thứ tự về mặt toán học, trừ cách xử lý đồng hạng và sai số tính toán. Cosine cần norm khác 0. Chuẩn hóa cũng loại tín hiệu độ dài nếu model dùng tín hiệu đó trong điểm số. [Faiss, MetricType and distances](https://github.com/facebookresearch/faiss/wiki/MetricType-and-distances)

<figure class="figure-map" style="--ar: 3 / 4">
<div class="frame"><iframe data-archify="../diagrams/vector-embeddings/flow.html" title="Embedding và độ gần" loading="lazy"></iframe></div>
<figcaption><span><b>Hình 1.</b> So vector câu hỏi với vector tài liệu cùng không gian bằng metric đã chọn.</span><a href="../diagrams/vector-embeddings/flow.html" target="_blank" rel="noopener">Mở toàn màn hình</a></figcaption>
</figure>

## Ví dụ chạy được

Chạy `node content/code/vector-embeddings/metrics.ts` với Node 24. Câu truy vấn là `[1, 0]`. A `[4, 0]` cùng hướng, B `[1, 1]` gần điểm truy vấn nhất và C `[8, 4]` có tích vô hướng lớn nhất. [Tải script](../code/vector-embeddings/metrics.ts)

```ts
const candidates = [
  { id: 'A', ...metrics([1, 0], [4, 0]) },
  { id: 'B', ...metrics([1, 0], [1, 1]) },
  { id: 'C', ...metrics([1, 0], [8, 4]) },
]
const byL2 = [...candidates].sort((a, b) => a.l2 - b.l2)[0].id
const byCosine = [...candidates].sort((a, b) => b.cosine - a.cosine)[0].id
const byDot = [...candidates].sort((a, b) => b.dot - a.dot)[0].id
```

```text
L2: B | cosine: A | dot product: C
```

Script còn kiểm tra vector 0, chiều lệch, tọa độ vô hạn và công thức cho hai vector đơn vị.

## Hiểu lầm và bẫy hay gặp

- **“Mọi model có cùng số chiều đều dùng chung index.”** Kích thước chỉ là điều kiện của phép tính. Mình lưu phiên bản encoder cùng vector để truy vấn đi tới đúng tập.
- **“Cosine 0,9 là 90% xác suất đúng.”** Cosine chỉ biểu thị góc. Muốn đặt ngưỡng cho một tác vụ, mình cần kiểm tra điểm trên truy vấn có nhãn phù hợp.
- **“Đổi metric chỉ đổi thang điểm.”** Fixture đổi kết quả đầu ngay khi đổi metric. Nếu dựa vào dot product của model đã huấn luyện, mình đánh giá trước khi bỏ norm.

## Câu hỏi tự kiểm tra

> [!question]- Bộ lưu trữ cần gì ngoài vector?
> ID định danh kết quả, metadata để lọc và một cách lấy nội dung hoặc nguồn gốc của đoạn.

> [!question]- Vì sao cosine chọn A còn L2 chọn B trong lab?
> A có cùng hướng với query. B cách query một đơn vị, trong khi A cách ba đơn vị.

> [!question]- Khi nào đổi giữa L2 và cosine mà giữ thứ hạng?
> Khi query và các vector tài liệu đều được chuẩn hóa về norm 1, dùng cùng cách phân xử đồng hạng.

> [!question]- Hệ thống từ chối vector 0 ở bước nào?
> Ở biên ghi hoặc biên query khi cấu hình dùng cosine. Norm 0 làm phép chia không xác định.

Tiếp theo mình dùng metric đã chọn để dựng [[posts/2026-12-09-vector-exact-search|mốc exact và đo Recall@k]].

## Tham khảo

- [Dense Passage Retrieval (Karpukhin et al., 2020)](https://arxiv.org/abs/2004.04906)
- [Sentence Transformers — Semantic Search](https://sbert.net/examples/sentence_transformer/applications/semantic-search/README.html)
- [Faiss — MetricType and distances](https://github.com/facebookresearch/faiss/wiki/MetricType-and-distances)
