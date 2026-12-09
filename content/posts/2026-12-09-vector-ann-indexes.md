---
title: "HNSW và IVFFlat chọn ứng viên như thế nào"
description: "Theo một truy vấn qua đồ thị và qua các cụm để thấy ngân sách tìm kiếm đổi chi phí và khả năng gặp hàng gần nhất."
date: 2026-12-09
tags: ["vector-database", "ann", "indexes"]
type: learn
level: intermediate
series: vector-database
part: 3
draft: false
sources:
  - https://arxiv.org/pdf/1603.09320v4
  - https://github.com/pgvector/pgvector/blob/v0.8.2/README.md
  - https://github.com/facebookresearch/faiss/wiki/Faiss-indexes
  - https://arxiv.org/html/1807.05614
---

> [!tldr] Đọc nhanh
> - [[concepts/hnsw|HNSW]] đi qua đồ thị nhiều tầng, rồi mở rộng nhiều ứng viên ở tầng đáy.
> - [[concepts/ivfflat|IVFFlat]] chọn các danh sách theo tâm cụm, rồi chấm điểm vector trong những danh sách đã chọn.
> - [[concepts/index-search-budget|Ngân sách tìm kiếm]] đổi số ứng viên và chi phí truy vấn. [[concepts/vector-quantization|Quantization]] giảm số bit của biểu diễn và có thể làm khác thứ hạng.

> [!info] Bối cảnh
> Kho runbook đã có mốc exact, nhưng đội vận hành muốn xem hai cách giảm số phép tính khoảng cách. Mình mô phỏng một đồ thị nhỏ và một danh sách cụm, rồi dùng tài liệu pgvector để nối các bước với index thật.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Nút** là một vector trong đồ thị. **Cạnh** chỉ chỗ có thể đi tiếp.
> - **Tâm cụm** (centroid) là điểm đại diện cho một nhóm vector.
> - **Ứng viên** là phần tử được xét để có thể vào kết quả cuối.
> - [[concepts/ann-recall-at-k|ANN Recall@k]] là độ trùng với mốc exact từ ga trước.

## Hình dung trước: Đường tắt và tủ hồ sơ

| Đời thường | Khái niệm |
|---|---|
| Theo đường lớn đến khu đúng rồi dò từng lối nhỏ | Đồ thị nhiều tầng HNSW |
| Chọn tủ có nhãn gần nhất rồi xem các thẻ bên trong | IVFFlat |
| Mở thêm tủ hoặc giữ thêm lối để thử | Ngân sách tìm kiếm |
| Tra bản thu nhỏ rồi kiểm lại bản gốc của thẻ đã lấy | Quantization và chấm lại |

```mermaid
flowchart TB
  A["Câu cần tìm"] --> B["Chọn lối hoặc tủ"]
  B --> C["Đọc các thẻ gặp được"]
  C --> D["Xếp hạng ứng viên"]
```

Trong ví dụ phòng tra cứu, mình nhìn được toàn cảnh. Index thực chỉ biết các cạnh hoặc tâm đã ghi và khoảng cách tính được từ query.

## Vấn đề: Tập ứng viên đến từ đâu?

Exact scan xem hết các hàng hợp lệ. Để bớt việc ở mỗi query, index chuẩn bị cấu trúc để ưu tiên vùng có triển vọng. HNSW và IVFFlat đều có thể tìm thiếu hàng gần, vì cơ chế điều hướng có thể dừng trước khi nhìn thấy hàng đó. [HNSW, thuật toán 1–4](https://arxiv.org/pdf/1603.09320v4), [pgvector 0.8.2, Indexing](https://github.com/pgvector/pgvector/blob/v0.8.2/README.md#indexing)

## Cơ chế

**HNSW** thêm vector vào đồ thị theo từng lần chèn. Mỗi vector có tầng cao nhất chọn ngẫu nhiên, tầng cao thưa hơn và tầng đáy chứa mọi điểm đã lập chỉ mục. Khi truy vấn, bắt đầu ở một entry point trên tầng cao nhất. Ở mỗi tầng trên, tiến tới láng giềng gần hơn cho tới khi không còn bước cải thiện, rồi mang điểm hiện tại xuống tầng kế. Ở tầng đáy, tìm rộng hơn bằng danh sách ứng viên cần thăm và tập các điểm tốt nhất đang giữ. Một điểm kém hơn có thể mở đường tới điểm tốt, nếu còn chỗ trong ngân sách. [HNSW, `4](https://arxiv.org/pdf/1603.09320v4)

<figure class="figure-map" style="--ar: 3 / 4">
<div class="frame"><iframe data-archify="../diagrams/vector-ann-indexes/flow.html" title="HNSW và IVFFlat" loading="lazy"></iframe></div>
<figcaption><span><b>Hình 1.</b> HNSW dùng các tầng thưa để chọn chỗ bắt đầu rồi mở rộng ứng viên ở tầng đáy.</span><a href="../diagrams/vector-ann-indexes/flow.html" target="_blank" rel="noopener">Mở toàn màn hình</a></figcaption>
</figure>

**IVFFlat** huấn luyện các tâm cụm từ dữ liệu khi dựng index, rồi gán vector vào danh sách ứng với tâm gần. Truy vấn xếp hạng các tâm, mở một số danh sách và tính khoảng cách trên các vector trong đó. Chữ *Flat* chỉ việc chấm các vector đã lưu trong danh sách. Ngay sát ranh giới giữa hai cụm, điểm gần nhất có thể nằm trong danh sách của tâm đứng thứ hai. [Faiss, IVF](https://github.com/facebookresearch/faiss/wiki/Faiss-indexes), [pgvector 0.8.2, IVFFlat](https://github.com/pgvector/pgvector/blob/v0.8.2/README.md#ivfflat)

| Việc cần đổi | HNSW trong pgvector 0.8.2 | IVFFlat trong pgvector 0.8.2 |
|---|---|---|
| Cấu trúc khi dựng | `m` giới hạn liên kết theo tầng, `ef_construction` đặt ngân sách ứng viên khi xây | `lists` đặt số danh sách, nên dựng khi đã có dữ liệu đại diện |
| Công việc lúc query | `hnsw.ef_search` điều chỉnh độ rộng tập ứng viên động | `ivfflat.probes` chọn số danh sách thăm ban đầu |
| Chi phí cần đo | Thời gian dựng, bộ nhớ, chi phí duyệt và ghi | Thời gian huấn luyện/dựng, độ lệch kích thước list và số điểm được chấm |

Mình có thể giảm số bit lưu trong index, ví dụ dùng số dấu phẩy động 16-bit hoặc mã nhị phân. Điểm từ biểu diễn đã giảm độ chính xác có thể đổi thứ hạng. Giữ vector gốc cho bước chấm lại có thể sửa thứ tự trong tập ứng viên, với chi phí đọc và tính thêm. Bước này chỉ có thể xếp lại những ID đã lấy. [pgvector 0.8.2, Half-Precision Indexing và Binary Quantization](https://github.com/pgvector/pgvector/blob/v0.8.2/README.md#half-precision-indexing)

## Ví dụ chạy được

Chạy `node content/code/vector-ann-indexes/candidates.ts` với Node 24. Mô hình một chiều lấy query 10. Đồ thị đã dựng sẵn và chỉ mô phỏng mở rộng ở tầng đáy. Từ 5, giữ một ứng viên khiến mình đi đến 7 và bỏ ngả 6 dẫn tới 9. Với danh sách cụm, tâm 6 gần query hơn tâm 15, nhưng điểm 11 nằm trong danh sách 15 và gần query hơn điểm 8. [Tải script](../code/vector-ann-indexes/candidates.ts)

```ts
function searchLists(probes: number): number {
  const nearestLists = [...lists].sort((a, b) => byDistance(a.center, b.center))
  return nearestLists.slice(0, probes).flatMap(list => list.points).sort(byDistance)[0]
}
```

```text
Đồ thị (ngân sách 1 → 2): 7 → 9
Danh sách (probes 1 → 2): 8 → 11
```

## Hiểu lầm và bẫy hay gặp

- **“Tầng cao tìm ra đáp án.”** Tầng cao cho điểm bắt đầu tốt hơn. Khi xuống tầng đáy, ngân sách quyết định còn xem được bao nhiêu đường có triển vọng.
- **“Một probe lấy được điểm gần nhất của mọi cụm.”** Một probe chỉ lấy từ cụm có tâm gần nhất. Cần đo theo phân bố truy vấn, nhất là gần ranh giới.
- **“HNSW luôn nên dùng.”** Dữ liệu, filter, mức recall và tốc độ ghi quyết định. Đo cùng target recall, gồm cả chi phí build và kích thước index. [ANN-Benchmarks](https://arxiv.org/html/1807.05614)

## Câu hỏi tự kiểm tra

> [!question]- Tại sao cần mang điểm đang đứng xuống tầng dưới?
> Tầng thưa giúp đi tới khu gần query. Điểm vừa tìm là entry point để tầng dày hơn tiếp tục dò.

> [!question]- Cần đổi gì để thử đọc thêm list mà giữ nguyên index IVFFlat?
> Tăng probes khi truy vấn. Đổi số lists sẽ thay cấu trúc khi dựng.

> [!question]- Tại sao rerank vector gốc vẫn có thể thiếu đáp án?
> Nếu bước lấy ứng viên đã bỏ ID đó thì bước chấm lại không có vector tương ứng.

> [!question]- Lượt mở rộng nào tới được điểm 9 trong lab?
> Ngân sách 2 giữ cả 7 và 6. Mở nhánh 6 sẽ gặp 9.

Tiếp theo mình xem [[posts/2026-12-09-vector-pgvector-filters|index ANN chạy cùng WHERE và chính sách đọc]].

## Tham khảo

- [HNSW (Malkov & Yashunin, arXiv v4, 2018)](https://arxiv.org/pdf/1603.09320v4)
- [pgvector 0.8.2 — README](https://github.com/pgvector/pgvector/blob/v0.8.2/README.md)
- [Faiss — Faiss indexes](https://github.com/facebookresearch/faiss/wiki/Faiss-indexes)
- [ANN-Benchmarks (Aumüller, Bernhardsson & Faithfull, 2018)](https://arxiv.org/html/1807.05614)
