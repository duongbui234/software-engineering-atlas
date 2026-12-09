---
title: "Vì sao pgvector có thể trả thiếu hàng sau lọc"
description: "Dùng PostgreSQL để thấy ANN có thể trả thiếu hàng sau lọc ngay khi quyền đọc và câu SQL đều đúng."
date: 2026-12-09
tags: ["vector-database", "pgvector", "postgresql"]
type: learn
level: intermediate
series: vector-database
part: 4
draft: false
sources:
  - https://github.com/pgvector/pgvector/blob/v0.8.2/README.md
  - https://www.postgresql.org/docs/17/using-explain.html
  - https://github.com/pgvector/pgvector/blob/v1.0.0/README.md
  - https://www.postgresql.org/docs/17/ddl-rowsecurity.html
---

> [!tldr] Đọc nhanh
> - Đọc [[concepts/vector-query-plan|query plan]] để biết PostgreSQL quét exact hay dùng index ANN.
> - Trong plan HNSW của lab, [[concepts/metadata-filtering|bộ lọc]] loại ứng viên sau khi index đọc chúng. [[concepts/iterative-index-scan|Iterative scan]] có thể đọc tiếp khi còn thiếu hàng.
> - [[concepts/row-level-security|Row-level security]] giới hạn hàng mà vai trò đang truy vấn được đọc, độc lập với ngân sách tìm kiếm.

> [!info] Bối cảnh
> Nhóm A và B dùng chung kho. Query yêu cầu ba runbook của A, nhưng các vector gần nhất trong toàn kho đều thuộc B. Lab dùng PostgreSQL 17 và pgvector 0.8.2 để tách lỗi thiếu kết quả khỏi lỗi phân quyền.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Planner** chọn cách chạy SQL. **Executor** thực thi các bước trong plan.
> - **Operator class** cho PostgreSQL biết index dùng họ toán tử nào, chẳng hạn `vector_l2_ops` cho `<->`.
> - **Tenant** là một tổ chức hoặc nhóm dữ liệu có phạm vi đọc riêng.

## Hình dung trước: Thẻ gần nhất có thể thuộc ngăn khác

| Đời thường | Khái niệm |
|---|---|
| Chọn cách lục tủ trước khi tìm | Query plan |
| Đọc thẻ gần trước, rồi bỏ thẻ sai loại | Metadata filtering sau ANN trong plan của lab |
| Tìm thêm thẻ khi chưa đủ số lượng | Iterative scan |
| Chỉ đưa thẻ mà thẻ ra vào của người đọc cho phép | Row-level security |

```mermaid
flowchart TB
  A["Xin ba thẻ nhóm A"] --> B["Lấy thẻ gần từ index"]
  B --> C["Giữ thẻ qua kiểm quyền"]
  C --> D["Trả tối đa ba thẻ"]
```

Trong PostgreSQL, cách phát sinh ứng viên và chính sách xác định hàng nào được nhìn thấy là hai việc riêng. Một policy có thể giữ phạm vi đọc đúng dù index bỏ sót mọi kết quả hợp lệ.

## Vấn đề: LIMIT 3 mà không thấy hàng nào

Nếu dùng đúng toán tử, thứ tự và operator class, planner có thể chọn HNSW cho `ORDER BY embedding <-> query LIMIT 3`. Trong plan index của pgvector 0.8.2, index cho ứng viên theo khoảng cách và PostgreSQL loại hàng không qua điều kiện. Với ngân sách ban đầu nhỏ, các ứng viên có thể toàn là B. Lượt exact có thể tìm được kết quả do nó xét mọi hàng thuộc A. [pgvector 0.8.2, Filtering và FAQ](https://github.com/pgvector/pgvector/blob/v0.8.2/README.md#filtering), [PostgreSQL 17, Using EXPLAIN](https://www.postgresql.org/docs/17/using-explain.html)

## Cơ chế

Một cây plan đọc từ dưới lên. `Index Scan` là nguồn ứng viên, `Order By` là khoảng cách index phục vụ, `Filter` bỏ hàng và `Limit` nhận tối đa ba hàng đã qua lọc. Tùy thống kê, planner cũng có thể chọn lọc bằng index metadata và sắp xếp tập còn lại theo khoảng cách. Điều này đặc biệt đáng đo nếu số hàng hợp lệ nhỏ. Đổi biểu thức ORDER BY sang điểm tính từ khoảng cách có thể làm plan không dùng được index vector. [pgvector 0.8.2, Filtering và Why isn't a query using an index?](https://github.com/pgvector/pgvector/blob/v0.8.2/README.md#why-isnt-a-query-using-an-index)

<figure class="figure-map" style="--ar: 3 / 4">
<div class="frame"><iframe data-archify="../diagrams/vector-pgvector-filters/flow.html" title="Truy vấn pgvector có lọc và phân quyền" loading="lazy"></iframe></div>
<figcaption><span><b>Hình 1.</b> Trong plan HNSW của lab, executor chỉ chuyển lên LIMIT những ứng viên vượt qua policy và bộ lọc.</span><a href="../diagrams/vector-pgvector-filters/flow.html" target="_blank" rel="noopener">Mở toàn màn hình</a></figcaption>
</figure>

Trong bản 0.8.2, mình bật `hnsw.iterative_scan = strict_order` để index quét thêm ứng viên khi bộ lọc làm thiếu hàng. *Strict order* giữ thứ tự khoảng cách của những hàng trả về, trong giới hạn scan và bộ nhớ. Quét tiếp vẫn có thể dừng khi hết ngân sách. Lab ghim bản 0.8.2 và đặt rõ cả hai chế độ. Từ 1.0.0, iterative scan của HNSW bật mặc định. [pgvector 0.8.2, Iterative Index Scans](https://github.com/pgvector/pgvector/blob/v0.8.2/README.md#iterative-index-scans), [pgvector 1.0.0, Upgrade Notes](https://github.com/pgvector/pgvector/blob/v1.0.0/README.md#upgrade-notes)

RLS đặt quyền ở nơi đọc hàng. Lab gắn role SQL thường với policy chỉ đọc A. Trong ứng dụng, danh tính phải đến từ phiên đã xác thực và đường truy vấn phải chạy dưới role bị policy ràng buộc. PostgreSQL thường miễn policy cho chủ bảng, còn superuser và role `BYPASSRLS` có thể bỏ qua RLS. Mình cũng áp dụng cùng quyền khi fetch nội dung, tìm theo từ khóa và trả từ cache. [PostgreSQL 17, Row Security Policies](https://www.postgresql.org/docs/17/ddl-rowsecurity.html)

## Ví dụ chạy được

Trong terminal ở repo, dùng container cục bộ riêng và dừng sau khi chạy. Lab tự rollback bảng và role. Ví dụ dùng chế độ trust trong container không mạng phục vụ riêng cho dữ liệu tổng hợp.

```sh
docker run -d --rm --network none --name atlas-vector-lab \
  -e POSTGRES_HOST_AUTH_METHOD=trust pgvector/pgvector:0.8.2-pg17
until docker exec atlas-vector-lab pg_isready -h 127.0.0.1 >/dev/null; do sleep 1; done
docker exec -i atlas-vector-lab psql -X -q -U postgres \
  < content/code/vector-pgvector-filters/filtered.sql
docker stop atlas-vector-lab
```

[Tải script SQL](../code/vector-pgvector-filters/filtered.sql). Fixture ép planner đi qua HNSW để quan sát cơ chế trên bảng nhỏ. Dòng phiên bản PostgreSQL thực chạy ở đây là 17.10. Đoạn dưới là phần truy vấn có trong lab.

```sql
EXPLAIN (COSTS OFF)
SELECT id FROM runbooks WHERE team = 'A' ORDER BY embedding <-> '[0,0]' LIMIT 3;
```

```text
PostgreSQL 17.10 (Debian 17.10-1.pgdg12+1) | pgvector 0.8.2
Exact: 81, 82, 83
Limit
  ->  Index Scan using runbooks_hnsw on runbooks
        Order By: (embedding <-> '[0,0]'::vector)
        Filter: (team = 'A'::text)
ANN một lượt: 0
ANN quét tiếp: 81, 82, 83
```

Script kiểm tra index thật sự được dùng, quét tiếp trả đúng ba ID, lượt đầu không có hàng và role A không đọc được B.

## Hiểu lầm và bẫy hay gặp

- **“WHERE có nghĩa ANN chỉ chạm đúng subset.”** Xem `EXPLAIN` để biết vị trí lọc. Thứ tự xử lý ứng viên khác với semantics của kết quả SQL.
- **“Bật strict order thì đã exact.”** Thứ tự đúng giữa các hàng trả về vẫn cho phép sót ID ở ngoài tập ứng viên.
- **“Lọc đúng trong một câu SQL là đủ cho quyền.”** Chuẩn hóa ranh giới truy cập cho mọi truy vấn và kiểm với role của ứng dụng. Đừng kiểm policy bằng role chủ bảng rồi suy ra hành vi cho role khác.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao exact trả ba mà HNSW một lượt trả 0?
> Index lấy vùng gần query gồm các hàng B. Executor lọc chúng, và ngân sách hiện tại chưa đi tới vùng A.

> [!question]- Dòng nào xác nhận lab dùng index ANN?
> `Index Scan using runbooks_hnsw on runbooks` trong output EXPLAIN.

> [!question]- Bật iterative scan có thay quyền đọc không?
> Không. Nó đổi cách lấy thêm ứng viên. RLS và điều kiện SQL vẫn quyết định hàng nào được trả.

> [!question]- Điều kiện lọc chỉ để lại vài hàng thì thử plan nào?
> Đo phương án lấy các hàng theo metadata, sau đó chấm exact. So latency và kết quả với phương án ANN theo đúng bộ lọc.

Tiếp theo mình [[posts/2026-12-09-vector-hybrid-search|ghép tín hiệu từ khóa với tín hiệu ngữ nghĩa]].

## Tham khảo

- [pgvector 0.8.2 — README](https://github.com/pgvector/pgvector/blob/v0.8.2/README.md)
- [PostgreSQL 17 — Using EXPLAIN](https://www.postgresql.org/docs/17/using-explain.html)
- [pgvector 1.0.0 — README](https://github.com/pgvector/pgvector/blob/v1.0.0/README.md)
- [PostgreSQL 17 — Row Security Policies](https://www.postgresql.org/docs/17/ddl-rowsecurity.html)
