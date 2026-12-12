---
title: "Ba tín hiệu: log, metric, trace"
description: "Dashboard độ trễ trung bình vẫn xanh, probe vẫn trả 200 mà người mua vẫn chờ mãi: nối log, metric và trace bằng trace_id để hỏi được câu mình chưa từng định trước."
date: 2026-12-12
tags: ["observability", "monitoring", "tracing", "opentelemetry"]
type: learn
level: beginner
series: observability
part: 1
draft: false
sources:
  - https://opentelemetry.io/docs/concepts/observability-primer/
  - https://opentelemetry.io/docs/concepts/signals/
  - https://sre.google/sre-book/monitoring-distributed-systems/
  - https://opentelemetry.io/docs/specs/otel/logs/data-model/
  - https://www.w3.org/TR/trace-context/
  - https://research.google/pubs/dapper-a-large-scale-distributed-systems-tracing-infrastructure/
  - https://opentelemetry.io/docs/concepts/resources/
  - https://opentelemetry.io/docs/specs/otel/metrics/data-model/
---

> [!tldr] Đọc nhanh
> - [[concepts/observability|Observability]] là khả năng hỏi một câu **mới** về hệ thống chỉ từ dữ liệu nó phát ra, kể cả câu chưa ai nghĩ tới lúc dựng dashboard. Monitoring là theo dõi những hỏng hóc đã biết trước.
> - Ba [[concepts/telemetry-signal|tín hiệu telemetry]] chính: **log** ghi một sự kiện, **metric** là con số đo theo thời gian đã gộp lại, **trace** là đường đi của một request qua nhiều service.
> - [[concepts/black-box-monitoring|Black-box monitoring]] thử hệ thống từ bên ngoài như người dùng; nó chỉ thấy đúng con đường nó thử. White-box đọc số liệu bên trong.
> - [[concepts/telemetry-correlation|Nối tín hiệu]] bằng `trace_id`/`span_id` trong log, thuộc tính resource chung như `service.name`, và exemplar. Ba tín hiệu không phải ba trụ cột đứng riêng: giá trị nằm ở chỗ nhảy được từ cái này sang cái kia.

> [!info] Bối cảnh
> Ví dụ xuyên suốt tuyến này là trang thanh toán của một shop flash-sale do mình tự dựng để học, không phải code thật của ai. Đúng 20:00 mở bán, hàng nghìn người giành vài trăm suất. Một lần bấm "Thanh toán" đi qua cổng API (gateway), dịch vụ thanh toán (checkout, chạy nhiều pod), giữ kho trong Redis, gọi cổng thanh toán bên ngoài, rồi lưu đơn vào PostgreSQL. Bạn không cần biết framework hay repo nào; mọi số trong bài là dữ liệu giả lập của lab.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Pod**: một bản đang chạy của backend. Checkout có ba pod giống nhau, request rơi vào pod nào là do bộ chia tải.
> - **Dashboard**: màn hình biểu đồ người trực nhìn hằng ngày. **Probe**: chương trình tự gọi thử hệ thống mỗi vài giây và báo đỏ khi không nhận được câu trả lời mong đợi.
> - **p50, p95, p99**: ngưỡng mà 50%, 95%, 99% số request nhanh hơn hoặc bằng. p99 = 6 giây nghĩa là cứ 100 request thì khoảng 1 request chờ từ 6 giây trở lên. [[posts/2026-12-12-obs-metrics|Ga 2]] nói kỹ về [[concepts/percentile|percentile]].
> - **Span**: một đoạn việc trong trace, có tên, giờ bắt đầu, thời lượng và span cha. **Trace**: cây các span của cùng một request.
> - **OpenTelemetry (OTel)**: bộ chuẩn và thư viện mở để phát log, metric, trace theo cùng một mô hình dữ liệu.
> - **`traceparent`**: header HTTP của chuẩn W3C Trace Context, mang `trace_id` từ service này sang service kế tiếp.
> - **Resource**: thông tin về nơi phát tín hiệu (tên service, pod, máy), gắn chung cho mọi log, metric, span từ nơi đó.

## Hình dung trước: theo dõi một bệnh nhân trong bệnh viện

Ở [[posts/2026-11-24-flash-sale-logging|PRJ-02]] mình đã dùng hình ảnh hồ sơ bệnh án để nói về log. Ga này mở rộng ra cả phòng bệnh: ngoài bệnh án còn có máy theo dõi đặt cạnh giường và phiếu ghi hành trình bệnh nhân qua các khoa.

| Đời thường | Khái niệm |
|---|---|
| Bác sĩ đọc hồ sơ có sẵn để trả lời câu chưa ai hỏi: "vì sao chỉ bệnh nhân phòng 3 sốt về đêm?" mà không phải khám lại từ đầu | [[concepts/observability\|Observability]] |
| Bệnh án ghi từng sự kiện: giờ, khoa, việc làm, kết quả | [[concepts/telemetry-signal\|Telemetry Signal]]: log |
| Máy đo nhịp tim, huyết áp vẽ con số theo thời gian, không ghi ai làm gì | [[concepts/telemetry-signal\|Telemetry Signal]]: metric |
| Phiếu hành trình: vào cấp cứu 20:01, chụp phim 20:03, chờ khoa nội 20:04 tới 20:40 | [[concepts/telemetry-signal\|Telemetry Signal]]: trace |
| Y tá cửa đo nhiệt độ và hỏi "anh thấy thế nào", không nhìn vào bên trong | [[concepts/black-box-monitoring\|Black-box Monitoring]] |
| Mã hồ sơ in trên vòng tay, có mặt trên bệnh án, trên máy theo dõi và trên phiếu hành trình | [[concepts/telemetry-correlation\|Telemetry Correlation]] |

```mermaid
flowchart TB
    A["Bệnh nhân kêu mệt"] --> B["Khám ngoài:<br/>nhiệt độ bình thường"]
    B --> C["Máy theo dõi:<br/>có cơn nhịp nhanh"]
    C --> D["Phiếu hành trình:<br/>lúc đó ở khoa nào?"]
    D --> E["Bệnh án theo mã hồ sơ:<br/>khoa đó làm gì?"]
    E --> F["Ra nguyên nhân"]
```

Không có mã hồ sơ thì ba nguồn vẫn đầy đủ, nhưng bác sĩ phải đoán dòng nào của bệnh án khớp với cơn nhịp nhanh nào. Hệ thống phần mềm cũng vậy.

## Vấn đề: dashboard xanh, probe xanh, người mua vẫn chờ

20:05, sau năm phút mở bán, kênh hỗ trợ nhận vài tin nhắn: "bấm thanh toán thì nút quay mãi". Mình mở dashboard: độ trễ trung bình của checkout khoảng 200 ms, dưới ngưỡng 300 ms, vẫn xanh. Probe từ bên ngoài gọi `GET /health` mỗi 10 giây, lần nào cũng nhận `200`. Mọi thứ mình đã định trước để theo dõi đều nói "ổn".

Mình từng nghĩ có dashboard và có cảnh báo là đủ. Hóa ra dashboard chỉ trả lời những câu mình đã nghĩ ra từ trước: "trung bình có vượt 300 ms không?", "`/health` có sống không?". Câu cần hỏi lúc này lại là câu mới: "những request chờ lâu có điểm gì chung? Cùng pod? Cùng bước? Cùng cổng thanh toán?". OTel gọi loại câu này là "unknown unknowns": vấn đề mình không biết là mình không biết, nên không thể dựng sẵn biểu đồ cho nó. [OTel, Observability primer](https://opentelemetry.io/docs/concepts/observability-primer/)

Theo SRE book của Google, monitoring là thu thập, gộp và hiển thị số liệu thời gian thực về hệ thống. Observability không thay monitoring: nó là điều kiện để khi monitoring báo (hoặc không báo) mình vẫn đào tiếp được mà không phải thêm code đo đạc rồi deploy lại. OTel nói một hệ thống được đo đủ khi người debug có sẵn thông tin cần thiết mà không phải thêm instrumentation. [SRE book, Monitoring Distributed Systems](https://sre.google/sre-book/monitoring-distributed-systems/)

## Cơ chế

### Ba tín hiệu, ba kiểu câu hỏi

OTel gọi những gì hệ thống phát ra để mô tả hoạt động của nó là **signal**. Ba signal mình dùng hằng ngày là trace, metric và log. Mỗi cái trả lời giỏi một kiểu câu hỏi và trả giá theo một kiểu khác nhau. [OTel, Signals](https://opentelemetry.io/docs/concepts/signals/)

| Tín hiệu | Là gì | Trả lời giỏi | Đánh đổi |
|---|---|---|---|
| Log | Bản ghi một sự kiện, có mốc thời gian và ngữ cảnh | "Request này đã gặp chuyện gì?" | Mỗi sự kiện một dòng, dung lượng lớn |
| Metric | Con số đo theo thời gian, đã gộp (đếm, tổng, phân bố) | "Bao nhiêu? Có tệ hơn 5 phút trước không?" | Rẻ để lưu lâu và cảnh báo, nhưng mất chi tiết từng request |
| Trace | Cây span của một request qua nhiều service | "Request này chậm ở chặng nào?" | Rất chi tiết, nên thường phải lấy mẫu ([[posts/2026-12-12-obs-sampling\|ga 5]]) |

Điểm mình hay quên: metric đã gộp. Khi mình cộng 2000 thời lượng lại để ra trung bình, `trace_id` của từng request biến mất. Metric cho mình biết **có** chuyện, log và trace cho biết **chuyện gì, ở đâu**. Một mốc hay được nhắc khi nói về trace là bài báo Dapper của Google (2010). Bài mô tả hệ tracing dùng cho các hệ thống production của họ, và coi việc lấy mẫu cùng việc chỉ cài đo đạc vào vài thư viện dùng chung là chìa khóa để chi phí đủ thấp. [Dapper](https://research.google/pubs/dapper-a-large-scale-distributed-systems-tracing-infrastructure/) Ngoài ba tín hiệu này, OTel còn có baggage (ngữ cảnh key-value đi theo request, dùng chung cho các signal), còn events và profiles (đo tài nguyên ở mức dòng code) vẫn đang được phát triển.

### Không phải ba trụ cột đứng riêng

Người ta hay nói "ba trụ cột của observability". Mình thấy chữ "trụ cột" dễ làm hiểu sai: dựng ba kho riêng, mỗi kho một đội quản lý, rồi coi như xong. Lúc sự cố, người trực thấy p99 xấu trong kho metric, chuyển sang kho log và chỉ còn cách lọc theo khoảng thời gian, giữa hàng chục nghìn dòng cùng giây. OTel primer viết rằng log một mình thường thiếu ngữ cảnh và hữu ích hơn hẳn khi gắn với trace và span. Giá trị đến từ những sợi chỉ nối ba kho với nhau.

### Nối bằng gì

- **`trace_id` và `span_id` trong log.** Mô hình dữ liệu log của OTel có sẵn hai trường `TraceId` và `SpanId` cho log sinh ra trong lúc xử lý một request, cạnh `Timestamp`, `Body`, `Attributes` và `Resource`. Đây là phiên bản chuẩn hóa của [[concepts/correlation-id|correlation id]] ở PRJ-02, và vẫn cần [[concepts/structured-logging|log có cấu trúc]] để lọc được theo trường. [OTel, Logs data model](https://opentelemetry.io/docs/specs/otel/logs/data-model/)
- **`traceparent` giữa các service.** Chuẩn W3C Trace Context quy định header dạng `00-<trace-id 32 hex>-<parent-id 16 hex>-<flags>`, nên gateway, checkout và mọi chặng sau cùng ghi một `trace_id`. [[posts/2026-12-12-obs-tracing|Ga 4]] đi sâu phần này. [W3C Trace Context](https://www.w3.org/TR/trace-context/)
- **Thuộc tính resource chung.** `service.name`, tên pod, namespace được gắn một lần lúc khởi tạo, rồi đi kèm mọi span, metric và log từ nơi đó. Thấy độ trễ tăng, mình thu hẹp được về đúng pod. Quên đặt `service.name` thì SDK ghi `unknown_service`. [OTel, Resources](https://opentelemetry.io/docs/concepts/resources/)
- **Exemplar.** Một điểm metric có thể kèm vài giá trị mẫu mang `trace_id`, để từ cột histogram chậm nhảy thẳng sang một trace cụ thể. [[posts/2026-12-12-obs-sampling|Ga 5]] giải thích kỹ. [OTel, Metrics data model](https://opentelemetry.io/docs/specs/otel/metrics/data-model/)

<figure class="figure-map" style="--ar: 1 / 1">
<div class="frame"><iframe data-archify="../diagrams/obs-signals/signals.html" title="Một lần bấm Thanh toán phát ba tín hiệu" loading="lazy"></iframe></div>
<figcaption><span><b>Hình 1.</b> Mỗi chặng phát log, metric và span mang cùng trace_id, nên người trực đi được từ p99 xấu sang trace chậm rồi sang đúng dòng log.</span><a href="../diagrams/obs-signals/signals.html" target="_blank" rel="noopener">Mở toàn màn hình</a></figcaption>
</figure>

### Black-box và white-box

SRE book chia monitoring làm hai. **White-box** đọc số liệu từ bên trong: metric, log, endpoint thống kê nội bộ. Nó thấy được vấn đề sắp tới và lỗi bị retry che đi, nên là công cụ chính để debug. **Black-box** thử hành vi nhìn thấy được từ bên ngoài, đúng góc của người dùng. Nó chỉ báo khi hệ thống đang hỏng thật, nên hợp để gọi người dậy, nhưng gần như mù với vấn đề chưa xảy ra. [SRE book](https://sre.google/sre-book/monitoring-distributed-systems/)

Probe `/health` của mình là black-box, nhưng nó chỉ thử con đường "process còn sống". Nó không giữ kho, không gọi cổng thanh toán, nên xanh suốt sự cố. Black-box chỉ đúng với con đường nó đi qua; muốn bắt sự cố này, probe phải giả lập một lần thanh toán thật, ví dụ bằng tài khoản thử và cổng sandbox.

Ghép lại, đường điều tra lúc 20:05 trông thế này:

```mermaid
flowchart TB
    A["Người mua báo:<br/>nút quay mãi"] --> B["Metric: trung bình ổn,<br/>p99 khoảng 6 giây"]
    B --> C["Exemplar hoặc tìm trace<br/>chậm nhất 20:00–20:05"]
    C --> D["Trace: span gọi cổng<br/>chiếm gần hết thời gian"]
    D --> E["Log lọc theo trace_id:<br/>pod checkout-c"]
    E --> F["Câu hỏi mới: mọi<br/>request chậm đều ở c?"]
```

Bước cuối là chỗ observability khác monitoring: câu "mọi request chậm đều ở pod c?" không có sẵn biểu đồ nào, nhưng dữ liệu đã có đủ trường để trả lời.

## Ví dụ chạy được

Lab `checkout.ts` giả lập 2000 lần bấm "Thanh toán" chia đều cho ba pod, bằng PRNG có seed nên lần chạy nào cũng ra cùng số. Pod `checkout-c` có một kết nối hỏng tới cổng thanh toán: mỗi request của nó có xác suất 6% treo 4 tới 8 giây. Với seed 42, đó là 44 trên 2000 request, khoảng 2,2% tổng. Mỗi bước phát một dòng log có `trace_id`, mỗi request phát một trace và cập nhật metric. [Tải script](../code/obs-signals/checkout.ts)

```ts
function checkout(i: number): void {
  const pod = PODS[i % PODS.length]
  const traceId = hex(32)
  const rootId = hex(16)
  const spans: Span[] = []
  let total = between(2, 6) // thời gian ở cổng API trước khi tới pod
  for (const step of STEPS) {
    const ms = stepDuration(pod, step)
    const spanId = hex(16)
    spans.push({ trace_id: traceId, span_id: spanId, parent_id: rootId, name: step, pod, duration_ms: ms })
    logStore.push({ trace_id: traceId, span_id: spanId, "service.name": "checkout", pod, step, duration_ms: ms, msg: "xong bước" })
    total += ms
  }
  spans.unshift({ trace_id: traceId, span_id: rootId, parent_id: null, name: "POST /checkout", pod, duration_ms: total })
  traceStore.set(traceId, spans)
  metricStore.requests += 1
  metricStore.durations.push(total)
}
```

Chạy `node content/code/obs-signals/checkout.ts` (Node 22.18 trở lên tự bỏ type):

```text
Lab giả lập: 2000 lần bấm "Thanh toán" qua 3 pod (seed 42)
Dashboard: độ trễ trung bình 207 ms (ngưỡng 300 ms) → xanh
Probe ngoài: 10/10 lần GET /health trả 200
Metric: p50 = 83 ms, p95 = 106 ms, p99 = 6089 ms
Trace chậm nhất: 3c13ccee… tổng 7710 ms
Log lọc theo trace_id đó: 3 dòng, pod=checkout-c, bước goi-cong-thanh-toan = 7689 ms
5 trace chậm nhất: 5/5 ở checkout-c, 5/5 chậm ở bước goi-cong-thanh-toan
Kiểm tra: 4/4 đúng
```

Hai dòng đầu là thứ dashboard và probe thấy: đều xanh. Dòng p99 là metric nói "có chuyện", nhưng nó không biết request nào. Ba dòng sau là lúc nối tín hiệu: lấy `trace_id` của trace chậm nhất, lọc kho log, và cả năm trace chậm nhất chỉ về cùng một pod, cùng một bước. Để ý p95 vẫn chỉ 106 ms: phần hỏng nhỏ hơn 5% nên chỉ p99 mới lộ ra.

Lab đơn giản hóa vài chỗ: mình quét kho trace để tìm trace chậm nhất, còn hệ thật thường dùng exemplar hoặc tìm trace theo thời lượng; ba kho chỉ là mảng trong RAM.

## Hiểu lầm và bẫy hay gặp

- **"Có đủ log, metric và trace là có observability."** Ba kho rời nhau thì lúc sự cố vẫn phải đoán theo giờ. Gắn `trace_id`/`span_id` vào mọi dòng log, đặt cùng `service.name` và thuộc tính pod cho cả ba tín hiệu, và bật exemplar nếu backend hỗ trợ.
- **"Độ trễ trung bình xanh là người dùng ổn."** Trung bình gộp cả request nhanh lẫn chậm; SRE book lấy ví dụ trung bình 100 ms vẫn có thể chứa request 5 giây. Theo dõi phân bố bằng histogram và percentile, như [[posts/2026-12-12-obs-metrics|ga 2]].
- **"Probe từ ngoài trả 200 là hệ thống sống."** Probe chỉ chứng minh con đường nó đi qua còn sống. Cho probe đi đúng hành trình quan trọng (một lần thanh toán thử) và đừng để `/health` là tín hiệu black-box duy nhất.
- **"Observability chỉ là tên mới của monitoring."** Monitoring trả lời những câu đã định trước và gọi người khi vượt ngưỡng. Observability là khả năng hỏi câu mới trên dữ liệu đã có. Mình cần cả hai: cảnh báo để biết có chuyện, dữ liệu đủ trường và nối được để biết chuyện gì.

## Câu hỏi tự kiểm tra

> [!question]- Lab cho trung bình 207 ms nhưng có request chờ 7,7 giây. Vì sao hai số này cùng đúng?
> 44 request rất chậm bị pha loãng bởi gần 2000 request khoảng 80 ms. Trung bình kéo lên một chút, vẫn dưới ngưỡng 300 ms. Chỉ phân bố (p99, histogram) mới cho thấy đuôi chậm.

> [!question]- Bạn có `trace_id` của một span chậm ở bước gọi cổng thanh toán. Làm sao biết request đó chạy trên pod nào?
> Đọc thuộc tính resource của span (tên pod, `service.name`), hoặc lọc kho log theo `trace_id` và xem trường `pod`. Nếu log không có `trace_id` thì chỉ còn cách lọc theo giờ và đoán.

> [!question]- Metric đã gộp thì không còn `trace_id`. Từ cột p99 xấu, có những cách nào để tới một trace cụ thể?
> Dùng exemplar gắn `trace_id` vào điểm metric. Không có exemplar thì tìm trace theo khoảng thời gian, `service.name` và thời lượng lớn hơn một ngưỡng.

> [!question]- Vì sao không ghi mọi thứ thành log rồi tính metric từ log cho gọn?
> Làm được, nhưng mỗi request một dòng log tốn dung lượng và chi phí truy vấn, khó giữ lâu. Metric gộp sẵn rẻ để lưu nhiều tháng và để cảnh báo mỗi vài giây. Mình dùng metric để biết có chuyện, log và trace để đào.

> [!question]- Muốn probe black-box bắt được sự cố 20:05, bạn cho nó thử gì? Đánh đổi là gì?
> Một lần thanh toán đầy đủ bằng tài khoản thử, qua cổng thanh toán sandbox, đo cả thời lượng. Đánh đổi: cần dữ liệu thử tách khỏi đơn thật, có thể giữ kho thật, và sandbox không chắc chậm giống cổng thật.

Xem lại thứ tự học ở [[series/observability|tuyến Observability]].

## Tham khảo

- [OpenTelemetry, Observability primer](https://opentelemetry.io/docs/concepts/observability-primer/)
- [OpenTelemetry, Signals](https://opentelemetry.io/docs/concepts/signals/)
- [OpenTelemetry, Resources](https://opentelemetry.io/docs/concepts/resources/)
- [OpenTelemetry, Logs data model](https://opentelemetry.io/docs/specs/otel/logs/data-model/)
- [OpenTelemetry, Metrics data model (Exemplars)](https://opentelemetry.io/docs/specs/otel/metrics/data-model/)
- [Google SRE book, Monitoring Distributed Systems](https://sre.google/sre-book/monitoring-distributed-systems/)
- [W3C Trace Context (Recommendation, 2021)](https://www.w3.org/TR/trace-context/)
- [Google, Dapper: a large-scale distributed systems tracing infrastructure (2010)](https://research.google/pubs/dapper-a-large-scale-distributed-systems-tracing-infrastructure/)
