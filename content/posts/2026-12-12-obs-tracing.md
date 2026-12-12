---
title: "Distributed tracing và trace context: ghép các mảnh của một lần thanh toán"
description: "Một lần thanh toán đi qua sáu chặng, từ gateway tới database, mất 1,8 giây trong khi service nào cũng thấy mình ổn: ghép các mảnh thành một trace qua traceparent rồi tìm critical path để biết đoạn nào thật sự bắt người dùng chờ."
date: 2026-12-12
tags: ["observability", "tracing", "opentelemetry"]
type: learn
level: intermediate
series: observability
part: 4
draft: false
sources:
  - https://www.w3.org/TR/trace-context/
  - https://opentelemetry.io/docs/concepts/signals/traces/
  - https://opentelemetry.io/docs/concepts/context-propagation/
  - https://opentelemetry.io/docs/languages/js/context/
  - https://research.google/pubs/dapper-a-large-scale-distributed-systems-tracing-infrastructure/
---

> [!tldr] Đọc nhanh
> - Một [[concepts/distributed-trace|distributed trace]] là cây các [[concepts/span|span]] chung một `trace_id`. Mỗi span là một đoạn việc có giờ bắt đầu, giờ kết thúc, span cha, attributes, status và kind.
> - [[concepts/trace-context-propagation|Trace context propagation]] chuyển `trace_id` và span vừa gọi sang service kế tiếp, chuẩn chung là header `traceparent` của W3C. Header hỏng thì bên nhận bỏ qua và mở trace mới.
> - [[concepts/critical-path|Critical path]] là chuỗi span quyết định tổng thời gian. Span chạy song song không cộng dồn, nên tối ưu một span nằm ngoài chuỗi đó không làm request nhanh hơn chút nào.
> - Trong lab, span lá chậm nhất (khuyến mãi, 590 ms) không nằm trên critical path. Thủ phạm là lần giữ kho phải thử lại.

> [!info] Bối cảnh
> Ví dụ xuyên suốt tuyến này là trang thanh toán của một shop flash-sale giả định: đúng 20:00 mở bán, hàng nghìn người giành vài trăm suất. Một lần bấm "Thanh toán" đi qua cổng API (gateway), dịch vụ thanh toán (checkout), giữ kho trên Redis, dịch vụ khuyến mãi, cổng thanh toán bên ngoài, rồi lưu đơn vào PostgreSQL. Bạn không cần biết framework hay repo nào; mọi số trong bài là dữ liệu giả lập của lab.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Service**: một chương trình chạy riêng, nói chuyện với chương trình khác qua mạng. **Pod** là một bản đang chạy của service đó.
> - **Gateway**: cửa vào chung, nhận request từ trình duyệt rồi chuyển cho service phía sau.
> - **Redis**: cơ sở dữ liệu trong RAM, ở đây giữ số suất còn lại. **PostgreSQL**: cơ sở dữ liệu lưu đơn.
> - **Header**: dòng thông tin đi kèm một request HTTP, kiểu `tên: giá trị`.
> - **Hex**: hệ cơ số 16, dùng chữ số 0–9 và a–f. 32 ký tự hex là 16 byte.
> - **OpenTelemetry (OTel)**: bộ chuẩn và thư viện mã nguồn mở để sinh log, metric, trace. Nhắc lại ba tín hiệu ở [[posts/2026-12-12-obs-signals|ga 1]].
> - **Correlation id**: mã gắn cho request ở cửa vào để tra log, xem [[concepts/correlation-id|ghi chú riêng]].
> - **Timeout, retry, backoff**: hạn chót cho một lời gọi, thử lại khi lỗi, và khoảng chờ trước lần thử lại. Xem [[posts/2026-11-18-api-reliability|bài độ tin cậy của API]].

## Hình dung trước: một bưu kiện qua nhiều bưu cục

Mình hình dung một lần thanh toán như một bưu kiện đi qua nhiều bưu cục. Kiện có **mã vận đơn**, và ở mỗi bưu cục nhân viên quét kiện lúc nhận và lúc gửi đi. Khi chuyển kiện, bưu cục dán một **phiếu chuyển tiếp** ghi mã vận đơn và tên bưu cục vừa gửi. Ở kho trung chuyển, kiểm hàng và dán tem làm cùng lúc; kiện chỉ đi tiếp khi cả hai xong.

| Đời thường | Khái niệm |
|---|---|
| Mã vận đơn, tra một lần thấy cả hành trình | Distributed trace (`trace_id`) |
| Một lần quét ở một bưu cục: giờ nhận, giờ gửi, ghi chú, sự cố | Span |
| Phiếu chuyển tiếp ghi mã vận đơn và bưu cục vừa gửi | Trace context propagation (`traceparent`) |
| Chuỗi chặng quyết định giờ giao: việc xong sau cùng ở mỗi chỗ chờ | Critical path |

```mermaid
flowchart TB
  A["Người gửi đưa kiện<br/>mã vận đơn VN123"]
  A --> B["Bưu cục quận quét<br/>nhận 08:00, gửi 08:20"]
  B --> C["Phiếu chuyển tiếp<br/>VN123, từ bưu cục quận"]
  C --> D["Kho trung chuyển<br/>kiểm hàng và dán tem<br/>làm cùng lúc"]
  D --> E["Chờ việc xong sau cùng<br/>rồi mới đi tiếp"]
  E --> F["Giao tới người nhận<br/>tra VN123 thấy cả đường"]
```

Phép so sánh hụt ở một chỗ: bưu kiện là một vật, còn một request có thể tách ra nhiều lời gọi chạy song song. Phần critical path ở dưới xử lý đúng chỗ đó.

## Vấn đề: 1,8 giây nằm ở đâu

Trong lab, một lần bấm "Thanh toán" mất 1800 ms. Mình hỏi từng service thì ai cũng thấy mình ổn. Gateway ghi 1800 ms nhưng nói "mình chỉ chuyển tiếp". Checkout ghi 1720 ms, phần lớn là chờ người khác. Kho ghi "lần 1 hết timeout, lần 2 thành công", không có gì báo động. Khuyến mãi trả trong 590 ms, dưới ngưỡng 1 giây của nó. Cổng thanh toán 550 ms, lưu đơn 430 ms.

Cộng các con số đó lại thì vượt xa 1800 ms, nghĩa là có đoạn chạy chồng lên nhau. Mình cần ba thứ: biết các mảnh thuộc cùng một lần bấm, biết mảnh nào gọi mảnh nào, và biết đoạn nào thật sự bắt người dùng chờ. [[concepts/correlation-id|Correlation id]] ở [[posts/2026-11-24-flash-sale-logging|PRJ-02]] chỉ lo được thứ nhất, và chỉ cho log: nó không mang quan hệ cha con hay thời gian bắt đầu, kết thúc của từng đoạn.

## Cơ chế

### Trace là cây span chung một trace_id

Ý tưởng này được mô tả rõ trong bài báo Dapper của Google (2010): một trace là cây các span. Mỗi span có span id và id của span cha; span không có cha là gốc; mọi span của một trace chung một trace id. OpenTelemetry giữ nguyên mô hình đó: span gốc đánh dấu lúc bắt đầu và kết thúc của cả thao tác, các span con nối vào nó qua `parent_id`.

Mình từng nghĩ "trace" là một dòng log dài hơn. Hóa ra nó là một **cấu trúc**: nhờ cây cha con, công cụ vẽ được dạng thác (waterfall), mỗi span một thanh ngang theo thời gian, và tính được đoạn nào chồng lên đoạn nào.

### Một span mang gì

| Trường | Ý nghĩa |
|---|---|
| Tên | việc span làm, ví dụ `POST /checkout`, `INSERT orders` |
| Bắt đầu, kết thúc | hai mốc thời gian, hiệu của chúng là thời lượng |
| Span context | `trace_id` chung và `span_id` riêng của span |
| Parent | `span_id` của span cha, rỗng nếu là gốc |
| Attributes | cặp khóa giá trị mô tả span, ví dụ `http.route` |
| Events | mốc có giờ bên trong span, ví dụ "bắt đầu thử lại" |
| Links | trỏ sang span khác có quan hệ nhân quả nhưng không phải cha con |
| Status | `Unset`, `Error` hoặc `Ok` |
| Kind | `Server`, `Client`, `Internal`, `Producer`, `Consumer` |

Hai trường dễ hiểu sai nhất là status và kind. **Unset** là mặc định và nghĩa là việc xong không lỗi. **Error** là có lỗi, ví dụ server trả 500. **Ok** là người viết code chốt tường minh "không lỗi" để không ai diễn giải khác; thường không cần, vì Unset đã đủ. Về kind: `Server` là nhận một lời gọi từ xa, `Client` là gọi ra ngoài và chờ kết quả (HTTP, database), `Internal` là việc trong một process. `Producer` tạo một việc sẽ được xử lý sau, như đẩy message vào hàng đợi, còn `Consumer` là bên xử lý việc đó, có thể bắt đầu rất lâu sau khi producer đã kết thúc.

### traceparent: phiếu chuyển tiếp đi theo request

Muốn service sau nối span của nó vào đúng cây, service trước phải gửi kèm `trace_id` và id của span vừa gọi. Đó là trace context propagation. Bên gửi "tiêm" ngữ cảnh vào header, bên nhận "rút" ra rồi tạo span con. Bộ propagator mặc định của OpenTelemetry dùng header của chuẩn W3C Trace Context:

```text
traceparent: 00-202e3f9ff4630225c1cb403f5e286bdc-68930cb84363c53e-01
             │  │                                │                └ flags (2 hex)
             │  │                                └ parent-id (16 hex)
             │  └ trace-id (32 hex)
             └ version (2 hex)
```

Những luật mình phải tự kiểm khi viết parser theo chuẩn:

- Mọi ký tự hex là chữ thường. Chữ hoa làm header không hợp lệ.
- `trace-id` toàn số 0 hoặc `parent-id` toàn số 0 là không hợp lệ. Version `ff` cũng không hợp lệ.
- Gặp version cao hơn `00` thì vẫn thử đọc bốn trường đầu theo bố cục của `00`, không đoán gì về các trường lạ.
- Trong `flags`, bit thấp nhất là **sampled**: bên gọi có thể đã ghi lại dữ liệu trace. Các bit khác đang để dành và phải là 0.
- Header thứ hai, `tracestate`, chở dữ liệu riêng của từng hãng, tối đa 32 thành viên. Nếu không đọc được `traceparent` thì không được đọc `tracestate`: bên nhận mở trace mới và xóa `tracestate`.

Tài liệu OpenTelemetry còn nhắc một điểm an toàn: ngữ cảnh từ nguồn không tin cậy (trình duyệt, đối tác) có thể bị giả để làm bẩn dữ liệu trace, và ngữ cảnh gửi ra ngoài có thể lộ id nội bộ. Vì vậy gateway là chỗ quyết định có tiếp nối `traceparent` từ bên ngoài hay luôn mở trace mới.

**Bên trong một process**, ngữ cảnh không đi bằng header mà đi theo luồng bất đồng bộ. Dapper gắn ngữ cảnh vào thread-local storage và bắt mọi callback giữ ngữ cảnh của nơi tạo ra nó. Trong Node.js, OpenTelemetry làm việc này qua context manager dựa trên `async_hooks` hoặc [[concepts/async-local-storage|AsyncLocalStorage]], chính là cơ chế PRJ-02 dùng để giữ correlation id.

**Qua hàng đợi**, bên gửi tạo span kind `Producer` và đặt ngữ cảnh vào metadata của message; bên xử lý rút ngữ cảnh ra và tạo span kind `Consumer`. Khi message được xử lý muộn rất lâu, hoặc consumer gộp nhiều message vào một lần xử lý, một span không thể có nhiều cha. Lúc đó dùng **span link**: span của consumer trỏ sang các span đã tạo ra message, thay vì nhận một span làm cha.

### Critical path: đoạn thật sự bắt người dùng chờ

Critical path là chuỗi span mà nếu một span trong đó nhanh lên thì tổng thời gian giảm theo. Cách tìm: đứng ở lúc span gốc kết thúc, đi lùi, ở mỗi bước chọn span con kết thúc muộn nhất nhưng vẫn trước "con trỏ", rồi dời con trỏ về lúc span đó bắt đầu. Khoảng không có span con nào thì tính cho chính span cha.

<figure class="figure-map" style="--ar: 3 / 4">
<div class="frame"><iframe data-archify="../diagrams/obs-tracing/trace.html" title="Một lần thanh toán thành một trace" loading="lazy"></iframe></div>
<figcaption><span><b>Hình 1.</b> Mỗi lời gọi chuyển tiếp traceparent với cùng trace_id; nhánh giữ kho về sau khuyến mãi nên nó, chứ không phải khuyến mãi, nằm trên critical path.</span><a href="../diagrams/obs-tracing/trace.html" target="_blank" rel="noopener">Mở toàn màn hình</a></figcaption>
</figure>

Bảng dưới là trace của lab, thời gian tính bằng ms từ lúc gateway nhận request. **Self time** là phần thời lượng không có span con nào đang chạy.

| Span | Kind, status | Chạy (ms) | Self time | Góp vào critical path |
|---|---|---|---|---|
| gateway `POST /checkout` | Server, Unset | 0–1800 | 80 | 80 |
| checkout `POST /checkout` | Server, Unset | 40–1760 | 120 | 160 |
| giữ kho #1 (Redis) | Client, Error | 60–360 | 300 | 300 |
| giữ kho #2 (Redis) | Client, Unset | 400–680 | 280 | 280 |
| khuyến mãi | Client, Unset | 60–650 | 590 | 0 |
| cổng thanh toán | Client, Unset | 700–1250 | 550 | 550 |
| lưu đơn (PostgreSQL) | Client, Unset | 1270–1700 | 430 | 430 |

Cột cuối cộng lại đúng 1800 ms. Cột self time cộng ra 2350 ms, vì khuyến mãi chạy chồng lên nhánh giữ kho. Có một chi tiết làm mình dừng lại: checkout chỉ có 120 ms self time nhưng góp 160 ms vào critical path. 40 ms chênh lệch là lúc checkout chờ backoff giữa hai lần giữ kho; khi tính self time, khoảng đó bị khuyến mãi "che", nhưng trên critical path thì người dùng vẫn đang chờ checkout.

## Ví dụ chạy được

Chạy `node content/code/obs-tracing/critical-path.ts` (Node 22 trở lên). Script sinh `traceparent` bằng PRNG có seed, cho bên nhận đọc một header hợp lệ và năm header hỏng, dựng trace ở bảng trên, tính self time và critical path, rồi thử hai phương án tối ưu. Hàm `parseTraceparent` trong file kiểm đúng các luật ở mục trên; đoạn dưới là phần tìm critical path. [Tải script](../code/obs-tracing/critical-path.ts)

```ts
// Đi lùi từ lúc span kết thúc: chọn con kết thúc muộn nhất mà vẫn trước "con trỏ".
function criticalPath(spans: Span[], span: Span, out = new Map<string, number>()): Map<string, number> {
  out.set(span.label, out.get(span.label) ?? 0)
  let cursor = span.end
  const kids = childrenOf(spans, span)
  for (;;) {
    const next = kids.filter((c) => c.end <= cursor && c.start >= span.start).sort((a, b) => b.end - a.end)[0]
    if (!next) break
    out.set(span.label, out.get(span.label)! + (cursor - next.end)) // khoảng span tự làm
    criticalPath(spans, next, out)
    cursor = next.start
  }
  out.set(span.label, out.get(span.label)! + (cursor - span.start))
  return out
}
```

```text
traceparent gateway gửi: 00-202e3f9ff4630225c1cb403f5e286bdc-68930cb84363c53e-01 (sampled: có)
checkout nhận: cùng trace_id, span cha = 68930cb84363c53e, tracestate giữ nguyên
Header xấu bị bỏ qua: 5/5, mỗi lần mở trace mới và xóa tracestate
Trace: 7 span, tổng 1800 ms; cộng self time từng span = 2350 ms
Critical path (ms): gateway 80 > checkout 160 > giữ kho #1 300 > giữ kho #2 280 > cổng thanh toán 550 > lưu đơn 430
Span lá chậm nhất: khuyến mãi 590 ms, trên critical path: không
Khuyến mãi còn 100 ms: tổng 1800 ms
Giữ kho không phải thử lại: tổng 1770 ms (khuyến mãi lên critical path)
Sửa cả hai: tổng 1460 ms
Kiểm tra: 8/8 đúng
```

Ba dòng cuối là bài học mình thích nhất. Cắt khuyến mãi từ 590 xuống 100 ms không đổi gì. Bỏ được lần thử lại ở kho thì nhánh kho xong lúc 340 ms, nhưng checkout vẫn phải chờ khuyến mãi tới 650 ms, nên tổng chỉ giảm 30 ms: critical path đã chuyển sang nhánh khuyến mãi. Phải sửa cả hai mới được 1460 ms. Lab dùng mốc thời gian cố định và bỏ qua span phía server của khuyến mãi để cây gọn; trace thật thường có cặp span Client ở bên gọi và Server ở bên nhận cho mỗi lời gọi.

## Hiểu lầm và bẫy hay gặp

- **"Đã có correlation id thì không cần trace id."** Correlation id gom log của một request, nhưng không cho biết đoạn nào gọi đoạn nào và mỗi đoạn kéo dài bao lâu. Cách đúng: giữ cả hai và ghi `trace_id`, `span_id` vào mỗi dòng log để nhảy từ log sang trace, như PRJ-02 đã đề xuất.
- **"Span chậm nhất là chỗ cần tối ưu."** Span chạy song song với một nhánh về muộn hơn thì không làm người dùng chờ thêm giây nào. Cách đúng: tính critical path trước, tối ưu span trên đó, rồi tính lại, vì critical path có thể chuyển sang nhánh khác như lab cho thấy.
- **"Nhận traceparent nào cũng nối tiếp."** Header có chữ hoa, id toàn 0 hay version `ff` là không hợp lệ, và header từ trình duyệt có thể bị giả. Cách đúng: kiểm theo chuẩn, header hỏng thì mở trace mới và bỏ `tracestate`; ở gateway, quyết định rõ có tin ngữ cảnh từ bên ngoài hay không.
- **"Ngữ cảnh tự đi qua hàng đợi."** Ngữ cảnh trong process đi theo luồng async, nhưng message nằm trong hàng đợi thì không mang theo gì nếu producer không ghi. Cách đúng: producer chèn ngữ cảnh vào metadata của message; consumer xử lý muộn hoặc theo batch thì dùng span link thay vì ép một span cha.

## Câu hỏi tự kiểm tra

> [!question]- Checkout nhận `traceparent: 00-202E3F9FF4630225C1CB403F5E286BDC-68930cb84363c53e-01`. Nó nên làm gì?
> Trace-id có chữ hoa nên header không hợp lệ. Checkout bỏ qua header, mở một trace mới với trace-id mới, và không đọc `tracestate` đi kèm. Hậu quả là trace bị gãy làm hai, nên lỗi này đáng tìm ở bên gửi.

> [!question]- Span khuyến mãi dài 590 ms, dài nhất trong các span lá. Vì sao giảm nó xuống 100 ms không làm request nhanh hơn?
> Nó chạy song song với nhánh giữ kho, và checkout chỉ đi tiếp khi cả hai xong. Nhánh kho xong lúc 680 ms, muộn hơn khuyến mãi (650 ms), nên khuyến mãi không nằm trên critical path.

> [!question]- Trong lab, bỏ lần thử lại ở kho chỉ nhanh được 30 ms. Từ trace, làm sao đoán trước được điều đó?
> Nhìn nhánh song song kế tiếp: khi nhánh kho xong ở 340 ms, nhánh khuyến mãi (xong ở 650 ms) trở thành nhánh về sau. Mức lợi tối đa là khoảng cách giữa hai nhánh, 680 − 650 = 30 ms.

> [!question]- Worker gộp 50 message từ hàng đợi rồi ghi một lần. Span của lần ghi đó nên có cha là gì?
> Không nên chọn một trong 50 span của producer làm cha. Span của worker có thể là gốc của một trace mới (hoặc con của span vòng lặp worker), kèm 50 span link trỏ về các span đã tạo message.

> [!question]- Đánh đổi: gateway nên tiếp nối `traceparent` từ trình duyệt hay luôn mở trace mới?
> Tiếp nối thì thấy được cả phần chạy trên trình duyệt trong cùng trace. Đổi lại, ai cũng có thể giả header để chèn dữ liệu vào trace hay dò id nội bộ. Một cách dung hòa là chỉ tiếp nối từ client mình kiểm soát, còn lại mở trace mới và ghi id bên ngoài vào attribute hoặc link.

Xem lại thứ tự học ở [[series/observability|tuyến Observability]].

## Tham khảo

- [W3C, Trace Context](https://www.w3.org/TR/trace-context/)
- [OpenTelemetry, Traces](https://opentelemetry.io/docs/concepts/signals/traces/)
- [OpenTelemetry, Context propagation](https://opentelemetry.io/docs/concepts/context-propagation/)
- [OpenTelemetry, Context trong JavaScript](https://opentelemetry.io/docs/languages/js/context/)
- [Sigelman và cộng sự, Dapper, a Large-Scale Distributed Systems Tracing Infrastructure (Google, 2010)](https://research.google/pubs/dapper-a-large-scale-distributed-systems-tracing-infrastructure/)
