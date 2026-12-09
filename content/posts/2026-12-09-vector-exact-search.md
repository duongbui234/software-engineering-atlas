---
title: "Exact top-k làm mốc cho tìm kiếm vector"
description: "Chấm mọi hàng hợp lệ để dựng mốc exact rồi đo số hàng bị lượt tìm nhanh bỏ sót."
date: 2026-12-09
tags: ["vector-database", "nearest-neighbor", "evaluation"]
type: learn
level: beginner
series: vector-database
part: 2
draft: false
sources:
  - https://faiss.ai/cpp_api/struct/structfaiss_1_1IndexFlat.html
  - https://arxiv.org/html/1807.05614
  - https://github.com/pgvector/pgvector/blob/v0.8.2/README.md
---

> [!tldr] Đọc nhanh
> - [[concepts/exact-vector-search|Exact search]] chấm điểm mọi hàng đủ điều kiện và lấy [[concepts/top-k|top-k]] theo metric đã chọn.
> - [[concepts/approximate-nearest-neighbor|ANN]] giới hạn phần dữ liệu cần xem để giảm chi phí truy vấn. Có thể đủ k kết quả mà vẫn bỏ sót hàng gần hơn.
> - [[concepts/ann-recall-at-k|ANN Recall@k]] đo phần trùng ID với exact trên cùng snapshot và bộ lọc.

> [!info] Bối cảnh
> Kho runbook có tài liệu của nhóm A và B. Mình cần hai kết quả gần nhất trong nhóm A rồi đối chiếu một lượt tìm nhanh với kết quả chuẩn. Trong lab, mỗi vector chỉ có một chiều để có thể tính khoảng cách bằng tay.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Snapshot** là tập phiên bản dữ liệu truy vấn nhìn thấy tại thời điểm đo.
> - **Tie-break** là quy tắc chọn thứ tự khi hai khoảng cách bằng nhau.
> - [[concepts/vector-distance|Metric]] là quy tắc tính độ gần đã chọn ở ga trước.

## Hình dung trước: Tìm hai thẻ trong ngăn của mình

| Đời thường | Khái niệm |
|---|---|
| Xem hết mọi thẻ được phép | Exact search |
| Chọn hai thẻ đứng đầu theo độ gần | Top-k |
| Chỉ xem các ngăn có triển vọng | ANN |
| So số hiệu thẻ với danh sách chuẩn | ANN Recall@k |

```mermaid
flowchart TB
  A["Mở ngăn nhóm A"] --> B["Xem hết thẻ hợp lệ"]
  B --> C["Ghi hai thẻ gần nhất"]
  C --> D["So với lượt tìm nhanh"]
```

Các ngăn chỉ minh họa việc giới hạn ứng viên. Tùy index, một lần tìm có thể đi theo cạnh đồ thị hoặc chọn cụm dựa trên tâm.

## Vấn đề: Mình cần biết tìm nhanh đã bỏ sót gì

Để đánh giá việc thay đường đọc, mình giữ nguyên model, metric, snapshot, quyền và điều kiện lọc. Nếu một lượt dùng dữ liệu mới hơn hoặc được đọc thêm tài liệu, chênh lệch có thể đến từ tập dữ liệu. Exact trong bài này là mốc về độ gần, còn việc bài viết có giải quyết được vấn đề của người dùng cần nhãn relevance riêng. [Faiss IndexFlat](https://faiss.ai/cpp_api/struct/structfaiss_1_1IndexFlat.html), [ANN-Benchmarks](https://arxiv.org/html/1807.05614)

## Cơ chế

Với `N` hàng hợp lệ và `d` chiều, một lượt tính metric trực tiếp cần `O(Nd)` phép tính tọa độ. Bản lab sắp xếp đủ `N` điểm, thêm `O(N log N)`. Nếu chỉ cần top-k với `k` nhỏ, giữ một heap giới hạn `k` phần tử cho phép thay điểm tệ nhất mà không sắp xếp toàn bộ. Dù chọn cách giữ top-k nào, mọi hàng hợp lệ đều phải được xét trong lượt quét này. [Faiss IndexFlat](https://faiss.ai/cpp_api/struct/structfaiss_1_1IndexFlat.html)

Mình định nghĩa `E` là tối đa `k` ID exact và `A` là tối đa `k` ID ANN. Recall của một query bằng `|E ∩ A| / |E|`. Nếu `E` có hai hàng trong khi `k=5`, trả đủ hai hàng cho recall 1. Khi `E` rỗng, mình báo riêng thay vì lấy nó bù cho các query tìm thiếu. Nếu có điểm đồng hạng ở biên, lựa chọn tie-break theo ID phải nhất quán. Một phép đo chấp nhận mọi điểm cùng khoảng cách biên cũng hợp lệ nếu ghi rõ quy tắc và dùng xuyên suốt. [ANN-Benchmarks, định nghĩa dựa trên ngưỡng khoảng cách](https://arxiv.org/html/1807.05614)

<figure class="figure-map" style="--ar: 3 / 4">
<div class="frame"><iframe data-archify="../diagrams/vector-exact-search/flow.html" title="Exact top-k và Recall@k" loading="lazy"></iframe></div>
<figcaption><span><b>Hình 1.</b> Mốc exact có ý nghĩa so sánh khi hai lượt đo cùng nhìn một tập dữ liệu đủ điều kiện.</span><a href="../diagrams/vector-exact-search/flow.html" target="_blank" rel="noopener">Mở toàn màn hình</a></figcaption>
</figure>

## Ví dụ chạy được

Chạy `node content/code/vector-exact-search/recall.ts` với Node 24. Query là điểm 0. Hàng 3 cũng ở 0 nhưng thuộc nhóm B. Hai hàng 2 và 4 cùng cách 2, và ID nhỏ hơn đứng trước. Lab đặt sẵn kết quả ANN để kiểm phép đo. [Tải script](../code/vector-exact-search/recall.ts)

```ts
function recallAtK(exact: number[], returned: number[]): number | null {
  if (exact.length === 0) return null
  const returnedIds = new Set(returned)
  return exact.filter(id => returnedIds.has(id)).length / exact.length
}
```

```text
Exact: [2,4] | ANN: [2,1] | Recall@2: 0.5
```

Lượt mô phỏng trả đủ hai hàng nhưng chỉ trùng ID 2. Script còn thử tập nhỏ hơn k, kết quả trùng ID và bộ lọc không có hàng.

## Hiểu lầm và bẫy hay gặp

- **“Index ANN trả đúng k nghĩa là đúng top-k.”** Số lượng chỉ cho thấy đã có đủ ứng viên trả về. So ID với exact mới biết đã bỏ thứ hạng nào.
- **“Recall giảm thì cứ tăng ngân sách ANN.”** Trước hết mình đối chiếu metric, snapshot và quyền. Khác phạm vi làm phép đo mất ý nghĩa.
- **“Cần ANN ngay khi có vector.”** Nếu điều kiện tenant hoặc metadata chỉ để lại ít hàng, dùng index metadata để lấy tập nhỏ rồi chấm exact có thể đạt mục tiêu latency. Chọn theo phép đo với truy vấn thật. [pgvector 0.8.2, Filtering](https://github.com/pgvector/pgvector/blob/v0.8.2/README.md#filtering)

## Câu hỏi tự kiểm tra

> [!question]- Nếu k bằng 5 và exact chỉ có hai hàng, ANN trả đúng một hàng thì recall bằng bao nhiêu?
> 1/2. Mẫu số là số ID exact có thể trả.

> [!question]- Hàng nào phải bị loại khỏi cả hai lượt đo trong lab?
> Hàng 3 thuộc nhóm B. Nếu đưa hàng 3 vào mốc exact thì phép so khác phạm vi.

> [!question]- Cần làm gì nếu có đồng hạng ở ranh giới k?
> Chốt tie-break hoặc định nghĩa chấp nhận tất cả khoảng cách bằng ngưỡng. Ghi lại quy tắc trước khi so.

> [!question]- Một bộ lọc thu hẹp còn 20 hàng. Khi nào giữ exact?
> Khi lấy 20 hàng và chấm hết đã đáp ứng mục tiêu độ trễ và tài nguyên của workload, giữ exact cũng giữ mốc thứ hạng chính xác.

Ga tiếp theo mở hộp [[posts/2026-12-09-vector-ann-indexes|HNSW và IVFFlat]] để xem hai index chọn ứng viên ra sao.

## Tham khảo

- [Faiss — IndexFlat](https://faiss.ai/cpp_api/struct/structfaiss_1_1IndexFlat.html)
- [ANN-Benchmarks (Aumüller, Bernhardsson & Faithfull, 2018)](https://arxiv.org/html/1807.05614)
- [pgvector 0.8.2 — README](https://github.com/pgvector/pgvector/blob/v0.8.2/README.md)
