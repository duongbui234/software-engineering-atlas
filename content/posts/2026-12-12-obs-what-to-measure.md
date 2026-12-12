---
title: "Đo cái gì: golden signals, RED, USE"
description: "Đội có 300 biểu đồ mà vẫn không trả lời được thanh toán có ổn không: chọn chỉ số theo golden signals, RED và USE, rồi chọn nhãn sao cho kho metric không nổ."
date: 2026-12-12
tags: ["observability", "metrics", "monitoring"]
type: learn
level: intermediate
series: observability
part: 3
draft: false
sources:
  - https://sre.google/sre-book/monitoring-distributed-systems/
  - https://grafana.com/blog/the-red-method-how-to-instrument-your-services/
  - https://www.brendangregg.com/usemethod.html
  - https://prometheus.io/docs/practices/naming/
  - https://prometheus.io/docs/practices/instrumentation/
---

> [!tldr] Đọc nhanh
> - [[concepts/golden-signals|Golden signals]] là bốn câu hỏi cho mọi hệ thống phục vụ người dùng: latency, traffic, errors, saturation. Độ trễ của request thành công và request lỗi phải tách riêng.
> - [[concepts/red-method|RED Method]] áp cho **mỗi service**: Rate, Errors, Duration. Nó nhìn từ phía người gọi.
> - [[concepts/use-method|USE Method]] áp cho **mỗi tài nguyên** (CPU, pool kết nối, hàng đợi): Utilization, Saturation, Errors. RED báo người dùng đang khổ, USE chỉ ra tài nguyên nào đang nghẹt.
> - [[concepts/label-cardinality|Label cardinality]]: mỗi tổ hợp nhãn là một time series riêng, số series có cận trên là tích số giá trị của các nhãn. `user_id`, email, `order_id`, URL thô không bao giờ làm nhãn; chúng thuộc về log và trace.

> [!info] Bối cảnh
> Cả tuyến dùng chung một ví dụ tự dựng: trang thanh toán của một shop flash-sale. Đúng 20:00 mở bán, hàng nghìn người giành vài trăm suất. Một lần bấm "Thanh toán" đi qua cổng API (gateway), dịch vụ thanh toán (checkout), giữ kho ở Redis, cổng thanh toán bên ngoài rồi lưu đơn vào PostgreSQL, trên nhiều pod. Bạn không cần biết framework hay repo nào; mọi con số trong bài là dữ liệu giả lập của lab. Bài nối tiếp [[posts/2026-12-12-obs-metrics|ga 2]], nơi mình đã học counter, gauge và histogram.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Time series**: một dãy cặp (thời điểm, giá trị) của một metric với đúng một bộ nhãn. Kho metric lưu và tính toán theo từng dãy như vậy.
> - **Nhãn (label)**: cặp `key="value"` gắn vào metric, ví dụ `route="/checkout"`, để tách một metric thành nhiều dãy.
> - **Prometheus**: hệ thống thu thập và lưu metric dạng time series rất phổ biến. Bài dùng quy ước đặt tên và lời khuyên về nhãn của nó.
> - **Pod**: một bản đang chạy của backend. Nhiều pod giống nhau chạy cùng lúc.
> - **Pool kết nối**: một nhóm kết nối tới database mở sẵn. Request mượn một kết nối, làm xong thì trả lại; hết kết nối rảnh thì phải chờ.
> - **5xx, 4xx**: nhóm mã trạng thái HTTP. 5xx là lỗi phía server, 4xx là lỗi phía người gửi (gửi sai dữ liệu, không tìm thấy).
> - **p95, p99**: [[concepts/percentile|percentile]] thứ 95, 99 của độ trễ, đã gặp ở ga 2. [[concepts/metric-histogram|Histogram]] là cách metric lưu phân bố độ trễ theo bucket.
> - **Run queue**: hàng các luồng đã sẵn sàng chạy nhưng chưa có CPU trống.

## Hình dung trước: chủ nhà hàng đọc sổ mỗi tối

| Đời thường | Khái niệm |
|---|---|
| Bốn câu chủ nhà hỏi mỗi tối: món ra mất bao lâu, khách vào bao nhiêu, bao nhiêu món bị trả lại, bếp đã đầy tới đâu | [[concepts/golden-signals\|Golden Signals]] |
| Sổ của quầy phục vụ: mỗi giờ khách gọi bao nhiêu món, bao nhiêu món bị trả, món ra mất bao lâu | [[concepts/red-method\|RED Method]] |
| Sổ của bếp trưởng cho từng thứ: bếp, lò nướng, bàn sơ chế bận bao lâu, bao nhiêu phiếu đang chờ, hỏng gì | [[concepts/use-method\|USE Method]] |
| Sổ ghi theo loại món và theo ca thì vài trang; ghi riêng từng khách theo tên thì sổ dày như danh bạ | [[concepts/label-cardinality\|Label Cardinality]] |

Quầy phục vụ đứng ở chỗ khách, nên nó thấy khách khổ. Bếp trưởng đứng trong bếp, nên biết chỗ nào nghẹt. Chủ nhà cần cả hai cuốn sổ, và cần sổ đủ mỏng để đọc trong năm phút.

```mermaid
flowchart TB
  K["Khách gọi món"] --> Q["Quầy phục vụ<br/>đếm món, món trả,<br/>thời gian ra món"]
  Q --> B["Bếp, lò, bàn sơ chế<br/>bận bao lâu, phiếu chờ,<br/>hỏng gì"]
  Q --> C["Chủ nhà đọc<br/>bốn câu mỗi tối"]
  B --> C
```

## Vấn đề: 300 biểu đồ mà không trả lời được một câu

Mình từng nghĩ càng nhiều biểu đồ thì càng an toàn. Dashboard của đội có CPU từng pod, heap, GC, số goroutine, số kết nối Redis, đủ cả. Rồi 20:05 có người hỏi "thanh toán có ổn không?" và cả phòng phải mở mười tab để đoán. Không biểu đồ nào nói thẳng: bao nhiêu người đang thanh toán, bao nhiêu người bị lỗi, họ phải chờ bao lâu.

Chuyện thứ hai còn tệ hơn. Một bạn muốn tra "người dùng nào bị chậm", nên thêm nhãn `user_id` vào metric độ trễ. Vài giờ sau kho metric ngốn RAM gấp nhiều lần và truy vấn dashboard chạy mãi không xong. Vậy ga này phải trả lời ba câu: đo cái gì, gắn nhãn gì, và nhãn nào làm sập kho metric.

## Cơ chế

### Bốn golden signals

Sách SRE của Google nói nếu chỉ đo được bốn chỉ số cho một hệ thống phục vụ người dùng, hãy chọn bốn chỉ số này. [Google SRE Book, Monitoring Distributed Systems](https://sre.google/sre-book/monitoring-distributed-systems/)

| Tín hiệu | Nghĩa | Ở trang thanh toán |
|---|---|---|
| Latency | Thời gian phục vụ một request. Tách request thành công và request lỗi | p95 của `POST /checkout` theo từng loại kết quả |
| Traffic | Nhu cầu đổ vào hệ thống, đo bằng chỉ số cấp cao | Số request thanh toán mỗi giây |
| Errors | Tỉ lệ request thất bại: rõ ràng (500), ngầm (200 nhưng sai nội dung), hoặc theo chính sách (quá ngưỡng thời gian đã hứa) | Tỉ lệ 5xx, cộng các đơn trả 200 mà không giữ được suất |
| Saturation | Hệ thống "đầy" tới đâu, xét tài nguyên hạn chế nhất | Pool kết nối PostgreSQL còn bao nhiêu chỗ |

Mình học được hai chi tiết quan trọng. Thứ nhất, một lỗi 500 trả về rất nhanh sẽ kéo độ trễ trung bình xuống, nên gộp chung là tự lừa mình; sách còn nhấn mạnh lỗi chậm còn tệ hơn lỗi nhanh. Thứ hai, nhiều hệ thống chậm hẳn từ trước khi chạm 100% sức chứa, và độ trễ tăng thường là dấu hiệu báo trước của saturation. Sách gợi ý theo dõi p99 trong cửa sổ ngắn, cỡ một phút, để thấy sớm; saturation cũng gồm cả dự đoán, như "đĩa sẽ đầy sau 4 giờ nữa".

### RED cho mỗi service

Tom Wilkie đặt ra RED năm 2015 như một cách giám sát hướng microservice: với **mỗi service**, đo Rate (request mỗi giây), Errors (bao nhiêu request trong đó thất bại) và Duration (chúng mất bao lâu). Vì service nào cũng có cùng ba biểu đồ, người trực có thể đọc dashboard của code mình không viết. Ông coi golden signals gần như RED cộng thêm saturation. [Grafana, The RED Method](https://grafana.com/blog/the-red-method-how-to-instrument-your-services/)

Hướng dẫn instrument của Prometheus nói cùng ý cho hệ thống phục vụ online: đếm query, lỗi và độ trễ, thêm số request đang xử lý nếu cần. Nó khuyên đếm request lúc kết thúc để khớp với số lỗi và độ trễ, và đo ở cả phía client lẫn phía server. Phía client quan trọng với cổng thanh toán bên ngoài: mình không cài được metric vào máy của họ, nên dịch vụ thanh toán tự đo RED cho mỗi lần gọi ra. RED hợp nhất với service hướng request; với job chạy theo lô thì "request mỗi giây" ít nghĩa hơn, đây là nhận xét của mình chứ không phải của bài gốc. [Prometheus, Instrumentation](https://prometheus.io/docs/practices/instrumentation/)

### USE cho mỗi tài nguyên

Brendan Gregg tóm USE trong một câu: với mỗi tài nguyên, kiểm tra utilization, saturation và errors. Tài nguyên là thành phần vật lý như CPU, đĩa, card mạng, nhưng cũng có thể là tài nguyên phần mềm có giới hạn như thread pool, mutex hay file descriptor. [Brendan Gregg, The USE Method](https://www.brendangregg.com/usemethod.html)

| Tài nguyên | Utilization | Saturation | Errors |
|---|---|---|---|
| CPU của pod | Phần trăm thời gian CPU bận | Độ dài run queue | (ít gặp ở tầng ứng dụng) |
| Pool kết nối PostgreSQL | Số kết nối đang được mượn so với tổng | Số request đang chờ lấy kết nối | Timeout khi chờ kết nối |
| Hàng đợi email (RabbitMQ) | Consumer bận bao nhiêu phần thời gian | Tin đang nằm chờ, xem [[concepts/queue-metrics\|queue metrics]] | Tin vào dead letter |
| Redis giữ kho | Bộ nhớ so với `maxmemory`, xem [[concepts/cache-metrics\|cache metrics]] | Client phải chờ, key bị đẩy ra | Kết nối bị từ chối, lệnh lỗi |

Gregg cho vài quy tắc đọc số mà mình thấy rất thực tế. Utilization 100% thường là nút cổ chai, nhưng trên 70% đã có thể thành vấn đề, vì trung bình trong khoảng dài giấu đi những đợt ngắn chạm 100%. Saturation khác 0 là đáng nghi. Errors nên xem trước vì nhanh và dễ hiểu nhất.

### RED và USE bổ sung nhau

Mình từng nghĩ phải chọn một trong hai. Hóa ra chúng là hai góc nhìn vào cùng một hệ thống: RED đứng ở chỗ người dùng, USE đứng ở chỗ máy. Lúc 20:00, RED của checkout báo p95 tăng và lỗi 503 xuất hiện; USE của pool kết nối chỉ ra 99% kết nối đang bận và hàng trăm request đứng chờ. Một bên trả lời "có chuyện không", bên kia trả lời "chuyện ở đâu".

<figure class="figure-map" style="--ar: 1 / 1">
<div class="frame"><iframe data-archify="../diagrams/obs-what-to-measure/red-use.html" title="Service đo RED, tài nguyên đo USE" loading="lazy"></iframe></div>
<figcaption><span><b>Hình 1.</b> Trên đường đi của một lần thanh toán, service mang RED ở cạnh request còn tài nguyên mang USE, và chỉ vài nhãn có số giá trị nhỏ được phép.</span><a href="../diagrams/obs-what-to-measure/red-use.html" target="_blank" rel="noopener">Mở toàn màn hình</a></figcaption>
</figure>

Khi gặp một thành phần mới, mình hỏi lần lượt như thang dưới đây:

```mermaid
flowchart TB
  Q1["Nó nhận request<br/>và trả lời?"] -- có --> R["Đo RED<br/>rate, errors, duration"]
  Q1 -- không --> Q2["Nó có sức chứa<br/>có thể cạn?"]
  Q2 -- có --> U["Đo USE<br/>bận, chờ, lỗi"]
  R --> L["Giá trị nhãn ít,<br/>có giới hạn?"]
  U --> L
  L -- có --> OK["Gắn làm nhãn"]
  L -- không --> LOG["Để ở log, trace"]
```

### Label cardinality: nhãn nào làm sập kho

Prometheus ghi rõ: mỗi tổ hợp key và value của nhãn là một time series mới, và đừng dùng nhãn có số giá trị lớn như user ID, email hay tập giá trị không giới hạn. Mỗi series tốn RAM, CPU, đĩa và mạng. Lời khuyên của họ: phần lớn metric không cần nhãn, cardinality của một metric nên dưới 10, và khi có thể vượt 100 thì nên tìm cách khác. [Prometheus, Metric and label naming](https://prometheus.io/docs/practices/naming/), [Prometheus, Instrumentation](https://prometheus.io/docs/practices/instrumentation/)

Số series của một metric có cận trên là tích số giá trị của các nhãn. Với `http_requests_total` của lab:

| Nhãn | Số giá trị trong lab |
|---|---|
| `route` (đã chuẩn hóa) | 3 |
| `status_class` (2xx, 4xx, 5xx) | 3 |
| `pod` | 3 |
| `user_id` | khoảng 5.000 |
| URL thô (`/orders/48213`) | gần như mỗi request một giá trị |

Ba nhãn đầu cho tối đa 3 × 3 × 3 = 27 series (`method` không làm tăng thêm vì mỗi route chỉ có một method). Thêm `user_id` thì cận trên nhảy lên 135.000. Với histogram độ trễ, mỗi bộ nhãn còn nhân thêm số bucket cộng `_sum` và `_count`. Vì vậy mình chuẩn hóa route thành mẫu (`/orders/{id}`), gom mã trạng thái thành `status_class` khi không cần từng mã, và đặt tên metric theo đơn vị cơ bản như `http_request_duration_seconds`.

Câu "người dùng nào bị chậm" vẫn trả lời được, chỉ là không bằng metric. Chi tiết riêng từng request (user, đơn, URL đầy đủ) nằm trong log có cấu trúc với [[concepts/correlation-id|correlation id]] ở [[posts/2026-12-12-obs-signals|ga 1]], và trong trace ở [[posts/2026-12-12-obs-tracing|ga 4]]. Metric trả lời "bao nhiêu, nhanh hay chậm"; log và trace trả lời "ai, request nào".

## Ví dụ chạy được

Chạy `node content/code/obs-what-to-measure/series.ts`. Script sinh 30.000 request giả lập trong 60 giây quanh 20:00 bằng PRNG có seed: 18.000 lần xem sản phẩm, 6.000 lần xem đơn và 6.000 lần thanh toán, phần lớn lượt thanh toán dồn vào 10 giây đầu. Mỗi lượt thanh toán mượn một trong 20 kết nối PostgreSQL; chờ quá 250 ms thì trả 503. Script tính RED theo route, USE cho pool, rồi đếm số time series với hai cách gắn nhãn. [Tải script](../code/obs-what-to-measure/series.ts)

```ts
// Chuẩn hóa URL thô thành route mẫu: /orders/48213 -> /orders/{id}
function normalize(url: string): string {
  return url.replace(/\/\d+(?=\/|$)/g, '/{id}')
}

const good = countSeries((r) => [normalize(r.rawUrl), r.method, statusClass(r.status), r.pod])
const bad = countSeries((r) => [r.rawUrl, r.method, statusClass(r.status), r.pod, r.userId])
```

```text
RED theo route (cửa sổ 60 giây):
  GET /products/{id}   300 req/s | lỗi 0.4% | p95 thành công 57 ms | p95 lỗi 57 ms
  POST /checkout       100 req/s | lỗi 11.2% | p95 thành công 339 ms | p95 lỗi 255 ms
  GET /orders/{id}     100 req/s | lỗi 0.3% | p95 thành công 57 ms | p95 lỗi 57 ms
USE cho pool PostgreSQL (20 kết nối):
  Utilization 23% cả phút, 99% trong 10 giây đầu
  Saturation: 4356 request phải chờ, trung bình cả phút 16.5 request đứng chờ
  Errors: 669 lần hết hạn chờ kết nối (250 ms)
Số time series của http_requests_total:
  {route, method, status_class, pod}: 27
  thêm user_id và URL thô:           29219
  histogram độ trễ 10 mốc với nhãn tốt: 27 × 13 = 351
Kiểm tra: 5/5 đúng
```

Mình đọc output theo ba ý. RED cho thấy checkout có chuyện: 11,2% lỗi và p95 của request thành công 339 ms. Request lỗi lại "nhanh hơn" (255 ms) vì chúng bỏ cuộc ở mốc 250 ms; gộp chung thì p95 sẽ trông dễ chịu hơn thực tế. USE chỉ ra chỗ nghẹt: pool chỉ bận 23% nếu tính cả phút, nhưng 99% trong 10 giây đầu, đúng như Gregg cảnh báo về trung bình dài. Script cũng assert rằng 669 lỗi của checkout khớp đúng 669 lần hết hạn chờ kết nối. Cuối cùng, thêm `user_id` và URL thô biến 27 series thành 29.219, tức gần như mỗi request một series.

## Hiểu lầm và bẫy hay gặp

- **"Càng nhiều biểu đồ càng thấy rõ."** 300 biểu đồ không trả lời được câu "người dùng có ổn không" nếu thiếu RED. Bắt đầu mỗi service bằng ba biểu đồ RED và một chỉ số saturation; các biểu đồ chi tiết dùng khi đã biết phải đào ở đâu.
- **"Pool chỉ bận 23% là còn dư nhiều."** Trung bình theo phút giấu đợt dồn 10 giây, lúc pool bận 99%. Xem saturation (số việc phải chờ) và cửa sổ ngắn, vì saturation khác 0 mới là dấu hiệu người dùng bắt đầu phải xếp hàng.
- **"Một histogram độ trễ chung cho mọi request là đủ."** Request lỗi thường có thời gian rất khác request thành công, gộp lại thì cả hai đều bị che. Tách độ trễ theo `status_class`, như sách SRE khuyên.
- **"Gắn `user_id` làm nhãn để tra người dùng bị lỗi."** Mỗi user là một series mới, nhân với mọi nhãn khác và mọi bucket. Giữ nhãn có tập giá trị nhỏ và cố định; tra từng người bằng log và trace có correlation id.

## Câu hỏi tự kiểm tra

> [!question]- Checkout có p95 tăng từ 120 ms lên 900 ms, tỉ lệ lỗi vẫn 0,2%, CPU các pod chỉ 30%. Bạn xem gì tiếp?
> RED đã báo có chuyện, giờ đi USE dọc đường đi của request: số request chờ kết nối trong pool PostgreSQL, Redis có client phải chờ không, và RED phía client cho lời gọi ra cổng thanh toán. CPU thấp không loại trừ một tài nguyên khác đang nghẹt.

> [!question]- Một histogram có `route` (40 giá trị), mã trạng thái đầy đủ (15 giá trị), `pod` (30 giá trị) và 12 mốc bucket. Cận trên là bao nhiêu series, và giảm thế nào?
> 40 × 15 × 30 = 18.000 bộ nhãn, mỗi bộ có 13 series `_bucket` (12 mốc cộng `+Inf`) cùng `_sum` và `_count`, tức 15 series: 270.000. Đổi mã đầy đủ thành `status_class` (khoảng 5 giá trị) còn 90.000; bỏ `pod` khỏi histogram khi chỉ cần nhìn theo route thì còn 3.000.

> [!question]- Vì sao một lỗi 500 trả về rất nhanh có thể làm biểu đồ độ trễ trông "đẹp" giả?
> Request lỗi nhanh kéo trung bình và percentile của tập gộp xuống, trong khi người dùng thật đang nhận lỗi. Tách độ trễ thành công và lỗi, và theo dõi tỉ lệ lỗi song song.

> [!question]- Consumer gửi email xác nhận đọc tin từ RabbitMQ. Bạn đo nó bằng RED hay USE?
> Cả hai. Hàng đợi là tài nguyên: tin đang chờ là saturation, nên đo theo USE. Việc xử lý từng tin giống một request: số tin mỗi giây, số tin lỗi và thời gian xử lý là ba chỉ số kiểu RED.

> [!question]- Sản phẩm muốn biết khách hạng VIP có bị chậm hơn không. Gắn nhãn gì?
> Nhãn `tier` với vài giá trị cố định (thường, VIP) chỉ nhân số series lên vài lần và trả lời đúng câu hỏi. Còn muốn biết khách VIP *nào* bị chậm thì tra log hoặc trace, không thêm `user_id` vào metric.

Xem lại thứ tự học ở [[series/observability|tuyến Observability]].

## Tham khảo

- [Google SRE Book: Monitoring Distributed Systems](https://sre.google/sre-book/monitoring-distributed-systems/)
- [Grafana Labs: The RED Method, how to instrument your services](https://grafana.com/blog/the-red-method-how-to-instrument-your-services/)
- [Brendan Gregg: The USE Method](https://www.brendangregg.com/usemethod.html)
- [Prometheus: Metric and label naming](https://prometheus.io/docs/practices/naming/)
- [Prometheus: Instrumentation](https://prometheus.io/docs/practices/instrumentation/)
