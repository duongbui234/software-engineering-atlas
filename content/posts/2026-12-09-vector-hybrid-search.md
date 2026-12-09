---
title: "Ghép tìm kiếm theo từ và vector"
description: "Gộp ứng viên tìm theo từ và vector với RRF rồi chấm lại một danh sách ngắn theo truy vấn."
date: 2026-12-09
tags: ["vector-database", "hybrid-search", "information-retrieval"]
type: learn
level: intermediate
series: vector-database
part: 5
draft: false
sources:
  - https://www.postgresql.org/docs/17/textsearch-controls.html
  - https://sbert.net/examples/sentence_transformer/applications/retrieve_rerank/README.html
  - https://cormack.uwaterloo.ca/cormacksigir09-rrf.pdf
---

> [!tldr] Đọc nhanh
> - [[concepts/lexical-search|Lexical search]] bắt từ và mã lỗi. Nhánh dense dùng embedding để tìm các cách diễn đạt gần nghĩa.
> - [[concepts/hybrid-search|Hybrid search]] kết hợp hai tập ứng viên. [[concepts/reciprocal-rank-fusion|RRF]] gộp theo thứ hạng thay vì cộng hai điểm thô khác thang.
> - [[concepts/search-reranking|Reranker]] chấm kỹ lại từng cặp query và đoạn văn trong một tập ứng viên đã giới hạn.

> [!info] Bối cảnh
> Mình tìm “E42 sau khi đổi mật khẩu” trong kho runbook. Một tài liệu có đúng mã E42, một tài liệu khác mô tả lại luồng đăng nhập và bài thứ ba nhắc cả lỗi lẫn cách đặt lại mật khẩu. Hai cách truy hồi có thể ưu tiên những bài khác nhau.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Lexeme** là dạng từ mà hệ thống full-text lập chỉ mục sau khi xử lý theo cấu hình ngôn ngữ.
> - **Dense retrieval** là cách tìm bằng vector nhiều tọa độ đã mã hóa.
> - **Cross-encoder** là model nhận cả query và đoạn văn trong một lần chấm.

## Hình dung trước: Hai cách tìm cùng một tài liệu

| Đời thường | Khái niệm |
|---|---|
| Tra sổ mã lỗi hoặc mục từ | Lexical search |
| Đọc hai danh sách từ hai cách tra | Hybrid search |
| Cho điểm theo vị trí trong mỗi danh sách | Reciprocal Rank Fusion |
| Đọc kỹ đoạn đầu của các phiếu được chọn | Reranking |

```mermaid
flowchart TB
  A["Tra mã và tra theo ý"] --> B["Gom phiếu theo ID"]
  B --> C["Lấy một nhóm để đọc kỹ"]
  C --> D["Xếp lại kết quả"]
```

Phiếu giấy gợi ý cách lấy và chấm ứng viên. Trong hệ thống, mỗi nhánh có thể cắt danh sách ở độ sâu khác nhau, và một phiếu bị cắt ở cả hai nhánh sẽ không đến bước đọc kỹ.

## Vấn đề: Query vừa có mã, vừa có ý

Một mã như E42 có thể cần bắt đúng ký tự bằng cột mã hoặc cấu hình analyzer đã được kiểm thử. Tìm kiếm full-text tách và chuẩn hóa văn bản theo cấu hình, nên mình kiểm tra hành vi trên mã sản phẩm và ngôn ngữ mình phục vụ. Dense retrieval lại giúp tìm bài viết diễn đạt cùng vấn đề bằng từ khác. Cả hai nhánh phải dùng cùng phạm vi quyền và cùng đơn vị ID trước khi gộp, ví dụ ID của từng đoạn. [PostgreSQL 17, Text Search Controls](https://www.postgresql.org/docs/17/textsearch-controls.html), [Sentence Transformers, Retrieve & Re-Rank](https://sbert.net/examples/sentence_transformer/applications/retrieve_rerank/README.html)

## Cơ chế

Với mỗi ID, mình cộng `1 / (c + rank)` cho từng danh sách có ID đó. `rank` bắt đầu từ 1, `c` điều chỉnh mức chênh giữa các hạng. Danh sách đã cắt chỉ đóng góp cho ID có mặt. Số `c` trong lab là 2 để tính tay, còn paper gốc dùng 60 trong thí nghiệm của họ. RRF dựa trên thứ hạng nên dùng được hai nhánh có điểm cosine và full-text khác thang. Nó bỏ thông tin về độ lớn của chênh lệch điểm trong từng nhánh. [Cormack và cộng sự, RRF `1](https://cormack.uwaterloo.ca/cormacksigir09-rrf.pdf)

<figure class="figure-map" style="--ar: 3 / 4">
<div class="frame"><iframe data-archify="../diagrams/vector-hybrid-search/flow.html" title="Hybrid search và reranking" loading="lazy"></iframe></div>
<figcaption><span><b>Hình 1.</b> Hai nhánh cùng phạm vi đọc hội tụ thành một bảng hạng để reranker đọc kỹ từng ứng viên.</span><a href="../diagrams/vector-hybrid-search/flow.html" target="_blank" rel="noopener">Mở toàn màn hình</a></figcaption>
</figure>

Từ danh sách gộp, mình chọn một số ứng viên rồi chấm chi tiết từng cặp query và đoạn văn. Cross-encoder là một cách làm vì model nhìn đồng thời hai đầu vào, đổi lại phải chạy cho từng cặp. Giới hạn độ sâu lấy từ từng nhánh, độ sâu chấm lại và độ dài đoạn theo ngân sách latency. Nếu một nhánh vượt thời gian, có thể chạy chế độ giảm chất lượng bằng nhánh còn lại khi sản phẩm cho phép, vẫn kiểm quyền như thường và ghi nhận lần fallback để đo tác động. [Sentence Transformers, Cross-Encoder](https://sbert.net/examples/sentence_transformer/applications/retrieve_rerank/README.html)

## Ví dụ chạy được

Chạy `node content/code/vector-hybrid-search/fusion.ts` với Node 24. Lexical trả `E42, RESET` và dense trả `LOGIN, RESET`. RESET có hai điểm hạng 2, tổng `1/4 + 1/4`, trong khi E42 và LOGIN được `1/3` mỗi mục. Lab lấy hai ID đầu và dùng điểm cặp giả lập để đưa E42 lên trước. [Tải script](../code/vector-hybrid-search/fusion.ts)

```ts
function fuse(rankings: string[][], offset: number): string[] {
  const scores = new Map<string, number>()
  for (const ranking of rankings) {
    ranking.forEach((id, index) => {
      scores.set(id, (scores.get(id) ?? 0) + 1 / (offset + index + 1))
    })
  }
  return [...scores.keys()].sort((a, b) => scores.get(b)! - scores.get(a)! || a.localeCompare(b, 'en'))
}
```

```text
RRF: RESET, E42, LOGIN | Rerank: E42, RESET
```

Script còn kiểm nhánh rỗng và trường hợp MISSING có điểm giả lập cao nhất nhưng không xuất hiện trong danh sách ứng viên.

## Hiểu lầm và bẫy hay gặp

- **“Cứ cộng cosine với điểm full-text.”** Hai điểm có đơn vị và phân bố khác. Muốn cộng trực tiếp, mình cần chuẩn hóa hoặc hiệu chỉnh theo dữ liệu đánh giá. RRF là một lựa chọn dựa trên hạng.
- **“Reranker tốt sẽ tìm lại mọi tài liệu.”** Nó chỉ chấm những cặp nhận được. Nếu kết quả tệ, kiểm tra tài liệu đã rơi khỏi nhánh truy hồi, sau hợp nhất hay ở bước chấm lại.
- **“Hybrid luôn có chất lượng tốt hơn.”** Mình đo theo từng nhóm truy vấn, chẳng hạn mã chính xác, diễn đạt lại và câu truy vấn cả hai loại. Chi phí hai nhánh có ý nghĩa khi một nhánh đã đạt chất lượng và độ trễ mong muốn.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao RESET đứng đầu sau khi gộp?
> Hai vị trí thứ hai đóng góp tổng 1/2, lớn hơn 1/3 của mục chỉ đứng đầu một nhánh.

> [!question]- MISSING có điểm reranker cao nhất. Tại sao nó vắng mặt?
> Không nhánh nào đưa ID đó vào danh sách đã gộp. Reranker không nhận được đoạn tương ứng.

> [!question]- Truy vấn phần lớn là mã chính xác. Phép thử nào hợp lý?
> Dùng cột mã hoặc lexical có cấu hình đã kiểm thử làm baseline. Chạy thử hybrid trên các query có nhãn, rồi so chất lượng và chi phí.

> [!question]- Khi nhánh dense hết thời gian, phạm vi đọc có thay đổi không?
> Không. Nhánh còn lại phải dùng cùng quyền, và đường lấy văn bản sau xếp hạng cũng bị giới hạn theo quyền đó.

Ga cuối theo dõi [[posts/2026-12-09-vector-production|chất lượng, độ mới và thay đổi model]] khi kho đã đi vào production.

## Tham khảo

- [PostgreSQL 17 — Text Search Controls](https://www.postgresql.org/docs/17/textsearch-controls.html)
- [Sentence Transformers — Retrieve & Re-Rank](https://sbert.net/examples/sentence_transformer/applications/retrieve_rerank/README.html)
- [Reciprocal Rank Fusion (Cormack, Clarke & Büttcher, 2009)](https://cormack.uwaterloo.ca/cormacksigir09-rrf.pdf)
