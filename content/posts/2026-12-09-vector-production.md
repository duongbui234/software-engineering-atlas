---
title: "Vận hành vector search khi dữ liệu và model thay đổi"
description: "Đánh giá truy hồi, giữ embedding đúng phiên bản và đổi model với đường rollback đã sẵn sàng."
date: 2026-12-09
tags: ["vector-database", "operations", "migrations"]
type: learn
level: advanced
series: vector-database
part: 6
draft: false
sources:
  - https://arxiv.org/html/1807.05614
  - https://arxiv.org/abs/2104.08663
  - https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html
  - https://www.postgresql.org/docs/17/sql-insert.html
  - https://github.com/pgvector/pgvector/blob/v0.8.2/README.md
---

> [!tldr] Đọc nhanh
> - [[concepts/retrieval-evaluation|Đánh giá truy hồi]] tách độ trùng với exact khỏi độ hữu ích có nhãn, rồi đọc các số đó cùng độ trễ.
> - [[concepts/embedding-freshness|Độ mới của embedding]] cần revision và xử lý xóa để sự kiện đến muộn không làm dữ liệu cũ sống lại.
> - [[concepts/embedding-model-migration|Đổi model]] chuyển cả encoder lẫn index theo một cấu hình. [[concepts/vector-store-selection|Chọn kho vector]] dựa trên workload và khả năng vận hành.

> [!info] Bối cảnh
> Kho runbook đang nhận bản sửa mỗi ngày. Mình muốn thay model nhưng vẫn cần giữ quyền đọc, thấy bản cập nhật đúng hạn và quay lại được khi kết quả tụt chất lượng. Lab tái hiện worker nhận sự kiện cũ sau khi tài liệu đã xóa.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Revision** là số phiên bản tăng dần theo từng ID nguồn.
> - **Tombstone** là bản ghi đã xóa, giữ mốc revision đủ lâu để chặn bản cũ.
> - **Backfill** đi qua dữ liệu đã có để dựng bản mới. **Shadow query** chạy bản mới song song để so trước khi trả kết quả đó cho người dùng.
> - **p95** là ngưỡng mà khoảng 95% số phép đo nằm tại hoặc dưới ngưỡng trong cửa sổ đã chọn.

## Hình dung trước: Thay sổ tra cứu khi thư viện vẫn mở

| Đời thường | Khái niệm |
|---|---|
| Nhờ người trực đánh dấu phiếu hữu ích và đo thời gian tìm | Retrieval evaluation |
| Đánh số lần sửa và để dấu khi rút một phiếu | Embedding freshness |
| So sổ cũ với sổ mới trước khi chuyển quầy | Embedding model migration |
| Chọn dùng chung quầy hay mở phòng riêng | Vector store selection |

```mermaid
flowchart TB
  A["Dựng sổ mới"]
  A --> B["Cập nhật hai sổ"]
  B --> C["So trên cùng câu hỏi"]
  C --> D["Chuyển quầy khi đạt"]
```

Một sổ giấy có người phụ trách duy nhất. Pipeline thật có nhiều worker và có thể nhận cùng một sự kiện nhiều lần, hoặc nhận sai thứ tự.

## Vấn đề: Tìm gần theo metric vẫn có thể trả bản cũ

Đầu tiên mình đo ba việc khác nhau. **Recall ANN** so với exact cùng scope, metric, model và snapshot. **Relevance** cần nhãn từ người dùng hoặc người đánh giá, ví dụ tài liệu xử lý đúng lỗi có nằm trong nhóm đầu hay không. **Độ mới** đo thời gian từ lúc sửa hoặc xóa ở nguồn đến lúc thay đổi có hiệu lực khi truy hồi. Ghi p95, số query trả dưới k trong nhóm có đủ hàng hợp lệ, lỗi và độ trễ của từng bước encode/index/rerank, theo nhóm tenant, độ hẹp của filter và loại query. Thử cả lúc ghi đều và lúc backfill. [ANN-Benchmarks](https://arxiv.org/html/1807.05614), [BEIR](https://arxiv.org/abs/2104.08663)

## Cơ chế

Mình coi văn bản và revision nguồn là dữ liệu chuẩn, còn embedding là kết quả dẫn xuất. Khi nguồn và hàng cần gửi cho worker được ghi ở hai nơi, một lần ghi có thể thành công còn lần kia lỗi. Transactional outbox ghi thay đổi nguồn và sự kiện trong cùng transaction, rồi worker xử lý lại nếu cần. Vì sự kiện có thể lặp hoặc đến trễ, thao tác cập nhật theo `(chunk_id, model_version)` chỉ chấp nhận revision mới hơn đang lưu. Kiểm tra revision và ghi cần là một thao tác nguyên tử, như điều kiện trong `ON CONFLICT DO UPDATE ... WHERE`. [AWS, Transactional Outbox](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html), [PostgreSQL 17, INSERT](https://www.postgresql.org/docs/17/sql-insert.html)

Worker ghi tombstone khi xóa và giữ nó theo cửa sổ có thể replay, hoặc đối chiếu với revision nguồn trước khi ghi. Một lần xóa cần được phản ánh trong cả hai index đang chạy. Nếu quyền bị thu hồi mà index phụ chưa bắt kịp, phục vụ kết quả phải dựa trên quyền hiện hành trước khi tài liệu tới người dùng. Mình theo dõi backlog, tuổi sự kiện cũ nhất, tỷ lệ lỗi và đối soát revision theo ID để phát hiện mục bỏ sót.

<figure class="figure-map" style="--ar: 3 / 4">
<div class="frame"><iframe data-archify="../diagrams/vector-production/flow.html" title="Đo và vận hành ở production" loading="lazy"></iframe></div>
<figcaption><span><b>Hình 1.</b> Phép đo shadow và đối soát revision đi trước chuyển đổi encoder và index theo phiên bản.</span><a href="../diagrams/vector-production/flow.html" target="_blank" rel="noopener">Mở toàn màn hình</a></figcaption>
</figure>

| Bước | Điều kiện để đi tiếp |
|---|---|
| Dựng index mới | Ghi rõ model, cách cắt đoạn, số chiều và metric, bắt đầu bắt kịp cập nhật cùng xóa |
| Chạy shadow | So cùng tập truy vấn và quyền. Đo chất lượng gắn nhãn, p95 và độ mới ở cả hai đường |
| Chuyển theo đợt | Đổi encoder và tập vector tương thích trong cùng cấu hình, theo dõi ngưỡng đã chốt |
| Hết cửa sổ rollback | Xác nhận bản cũ từng được giữ đồng bộ cho rollback, rồi dọn dữ liệu theo chính sách lưu giữ |

Nếu nguồn và truy hồi đã ở PostgreSQL, mình thử exact theo filter hoặc pgvector để giữ một nơi vận hành. Khi chi phí index, tải ghi hoặc tài nguyên truy vấn cạnh tranh với giao dịch, mình đo phương án cô lập tài nguyên hay tách kho chuyên dụng. Khi tách, đánh giá thêm ranh giới phân quyền, replication lag, thời gian dựng lại, backup/restore và đối soát dữ liệu. Với mã định danh hoặc corpus nhỏ, tra cứu chính xác hoặc lexical vẫn là baseline cần giữ trong phép đo. [pgvector 0.8.2, Why use pgvector? và Monitoring](https://github.com/pgvector/pgvector/blob/v0.8.2/README.md#monitoring)

## Ví dụ chạy được

Chạy `node content/code/vector-production/revisions.ts` với Node 24. Bản mới đang có revision 2, trong khi nguồn đã xóa ở revision 3. Worker nhận sự kiện xóa, rồi nhận lại bản ghi cũ. Lab dùng hai `Map` để kiểm tra invariant trong một tiến trình. [Tải script](../code/vector-production/revisions.ts)

```ts
function apply(store: Map<string, Revision>, id: string, event: Revision): void {
  const previous = store.get(id)
  if (!previous || event.revision > previous.revision) {
    store.set(id, event)
  }
}
```

```text
Chờ đồng bộ: runbook → 0 | Đã xóa ở revision 3
```

Script cũng kiểm tra sự kiện xóa bị gửi lại và một ID mới chưa tới đích. Đối soát chỉ kiểm revision và trạng thái xóa trong fixture, nên khi triển khai vẫn cần kiểm chất lượng và độ phủ của pipeline thật.

## Hiểu lầm và bẫy hay gặp

- **“Recall ANN cao nghĩa là người dùng đã tìm đúng.”** Exact có thể xếp một đoạn kém hữu ích lên đầu. Dùng bộ nhãn relevance riêng để biết lỗi đến từ model, filter hay ANN.
- **“Đếm đủ vector là sẵn sàng chuyển.”** Có thể đếm đủ sau khi một số ID bị stale hoặc xóa nhầm. Kiểm revision và tombstone, rồi đo truy vấn thực tế.
- **“Rollback chỉ cần đổi endpoint.”** Query encoder phải đi cùng không gian của index cũ và dữ liệu cũ phải được duy trì cập nhật trong lúc khả năng rollback còn hiệu lực.

## Câu hỏi tự kiểm tra

> [!question]- Recall cao nhưng câu tìm theo E42 tụt chất lượng. Xem gì trước?
> So relevance theo nhóm query mã, kiểm độ phủ của nhánh lexical và tập ứng viên trước rerank. Exact theo vector là một mốc khác.

> [!question]- Vì sao revision 2 đến sau không hồi sinh tài liệu?
> Bản ghi revision 3 đánh dấu xóa. Điều kiện ghi chỉ nhận revision lớn hơn mốc đã có.

> [!question]- Hai model cho cùng số chiều. Chuyển query encoder trước có ổn không?
> Chuyển cặp query encoder và index trong một cấu hình. Cùng số chiều chưa đảm bảo cùng không gian.

> [!question]- Điều gì có thể làm lựa chọn kho vector thay đổi?
> Ví dụ ANN đạt chất lượng nhưng index build chiếm tài nguyên giao dịch. Đo việc cô lập tài nguyên cùng chi phí giữ quyền và đồng bộ trước khi quyết định tách kho.

Xem lại thứ tự học ở [[series/vector-database|tuyến Vector Database]].

## Tham khảo

- [ANN-Benchmarks (Aumüller, Bernhardsson & Faithfull, 2018)](https://arxiv.org/html/1807.05614)
- [BEIR (Thakur et al., 2021)](https://arxiv.org/abs/2104.08663)
- [AWS Prescriptive Guidance — Transactional Outbox](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html)
- [PostgreSQL 17 — INSERT](https://www.postgresql.org/docs/17/sql-insert.html)
- [pgvector 0.8.2 — README](https://github.com/pgvector/pgvector/blob/v0.8.2/README.md)
