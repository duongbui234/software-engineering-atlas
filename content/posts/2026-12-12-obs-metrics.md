---
title: "Counter, gauge và histogram: metric được lưu thế nào"
description: "Hiểu counter, gauge và histogram được lưu và truy vấn ra sao, để không đọc nhầm rate khi pod khởi động lại và không lấy trung bình p95 của nhiều pod."
date: 2026-12-12
tags: ["observability", "metrics", "prometheus"]
type: learn
level: intermediate
series: observability
part: 2
draft: false
sources:
  - https://prometheus.io/docs/concepts/metric_types/
  - https://prometheus.io/docs/practices/histograms/
  - https://prometheus.io/docs/prometheus/latest/querying/functions/
  - https://prometheus.io/docs/practices/naming/
  - https://sre.google/sre-book/monitoring-distributed-systems/
  - https://opentelemetry.io/docs/specs/otel/metrics/data-model/
---

> [!tldr] Đọc nhanh
> - [[concepts/metric-counter|Counter]] chỉ tăng và về 0 khi process khởi động lại. Giá trị thô gần như vô dụng, mình đọc nó qua `rate()`: tốc độ tăng trung bình mỗi giây, đã tự xử lý lần reset.
> - [[concepts/metric-gauge|Gauge]] là con số lên xuống tự do, như số request đang xử lý hay độ dài hàng đợi. Không dùng counter cho thứ có thể giảm.
> - [[concepts/metric-histogram|Histogram]] cổ điển không giữ từng phép đo: nó đếm số lần rơi vào từng ngăn `_bucket{le}` (cộng dồn), cộng thêm `_sum` và `_count`. `histogram_quantile()` nội suy trong ngăn, nên ngăn đặt sai chỗ cho ra số lệch xa.
> - [[concepts/percentile|Percentile]] không cộng và không lấy trung bình được. Muốn p95 của cả cụm thì cộng bucket của mọi pod trước, rồi mới tính quantile.

> [!info] Bối cảnh
> Ví dụ xuyên suốt tuyến này là trang thanh toán của một shop flash-sale tự dựng: đúng 20:00 mở bán, hàng nghìn người giành vài trăm suất. Một lần bấm "Thanh toán" đi qua cổng API, dịch vụ thanh toán, giữ kho trong Redis, cổng thanh toán bên ngoài, rồi lưu đơn vào PostgreSQL, và backend chạy nhiều pod. Bạn không cần biết framework hay repo nào. Mọi con số trong bài đến từ một lab giả lập có seed cố định. Mô hình metric trong bài là của Prometheus và OpenMetrics. OpenTelemetry có các loại tương ứng nhưng đặt tên khác, mình nói ở cuối phần Cơ chế.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Metric**: một con số có tên, đo lặp lại theo thời gian. Mỗi tổ hợp tên và label là một **chuỗi thời gian** (time series) riêng.
> - **Label**: cặp khóa giá trị gắn vào metric, ví dụ `pod="pod-c"`, để lọc và gộp.
> - **Prometheus**: hệ thống thu và lưu metric. Nó tự ghé từng pod theo chu kỳ để lấy số, gọi là **scrape**, qua đường dẫn `/metrics`.
> - **Client library**: thư viện chạy trong process của ứng dụng, giữ các bộ đếm trong RAM và in chúng ra ở `/metrics`.
> - **PromQL**: ngôn ngữ truy vấn của Prometheus. `rate()`, `sum()`, `histogram_quantile()` là các hàm của nó.
> - **Pod**: một bản đang chạy của backend. Pod có thể bị khởi động lại bất cứ lúc nào.
> - **p95**: ngưỡng mà khoảng 95% số phép đo nằm tại hoặc dưới nó. Quantile 0,95 và percentile thứ 95 là cùng một ý.

## Hình dung trước: điện, xăng và quầy thu ngân

Ở [[posts/2026-12-12-obs-signals|ga 1]] mình đã tách ba tín hiệu log, metric, trace. Ga này mở hộp metric ra. Mình hình dung một cửa hàng có công-tơ điện, một chiếc xe giao hàng và một quầy thu ngân đông khách.

| Đời thường | Khái niệm |
|---|---|
| Công-tơ điện chỉ chạy lên. Muốn biết tháng này dùng bao nhiêu thì lấy số cuối trừ số đầu. Thay công-tơ mới thì nó về 0 | Counter |
| Đồng hồ xăng lên khi đổ, xuống khi chạy. Chỉ cần đọc con số lúc này | Gauge |
| Nhân viên quầy có mấy cái hộp: "chờ dưới 1 phút", "dưới 3 phút", "dưới 10 phút". Mỗi khách xong thì bỏ một viên bi vào hộp hợp với mình | Histogram |
| Câu "95% khách chờ không quá 4 phút" | Percentile |

```mermaid
flowchart TB
  A["Khách trả tiền xong<br/>(một request)"]
  A --> B["Công-tơ nhảy thêm 1<br/>(counter)"]
  B --> C["Bỏ bi vào hộp<br/>theo thời gian chờ<br/>(histogram)"]
  C --> D["Cuối ca: đếm bi<br/>từng hộp"]
  D --> E["Ước: 95% khách<br/>chờ không quá X<br/>(percentile)"]
```

Hình ảnh này cũng chỉ ra chỗ mất thông tin. Hộp chỉ nhớ số bi, không nhớ từng khách chờ đúng bao lâu. Nếu mọi hộp đều rộng thì câu "95% khách chờ không quá X" chỉ còn là một ước lượng thô.

## Vấn đề: p95 trung bình của 3 pod

Mình từng nghĩ metric là "log có số": mỗi request ghi một dòng thời gian xử lý, rồi tính gì thì tính. Hóa ra Prometheus không nhận từng request. Pod chỉ giữ vài con số cộng dồn trong RAM, và cứ 15 giây Prometheus ghé lấy một lần. Giữa hai lần ghé, mọi chi tiết đã bị gộp.

Hệ quả đầu tiên mình gặp: dashboard có một panel "p95 checkout" lấy trung bình p95 của ba pod. Trong lab, hai pod nhanh (khoảng 135 ms), còn một pod chậm hẳn (657 ms). Trung bình ra 310 ms, nhìn có vẻ ổn. Nhưng p95 thật của mọi request gộp lại là 519 ms, vì 5% chậm nhất đều đến từ pod chậm. Câu hỏi của ga này là: metric thật ra được lưu thế nào, và vì sao con số 310 ms kia vô nghĩa?

## Cơ chế

**Counter chỉ tăng.** Counter đếm những thứ cộng dồn: số request, số lỗi, số byte đã gửi. Theo tài liệu Prometheus, nó chỉ tăng hoặc về 0 khi process khởi động lại, và không được dùng cho giá trị có thể giảm. Giá trị thô kiểu `checkout_requests_total = 18342` gần như không nói gì. Cái mình cần là tốc độ, nên đọc bằng `rate(checkout_requests_total[5m])`: tốc độ tăng trung bình mỗi giây trong 5 phút. `rate()` tự nhận ra lần reset (giá trị tụt xuống) và ngoại suy ra hai đầu cửa sổ. Khi cần gộp nhiều pod, tài liệu dặn **rate trước rồi mới sum**: `sum(rate(...))`. Nếu cộng counter của các pod trước, một pod khởi động lại chỉ làm tổng tụt một đoạn và không ai nhận ra đó là reset. [Prometheus, metric types](https://prometheus.io/docs/concepts/metric_types/), [Prometheus, functions](https://prometheus.io/docs/prometheus/latest/querying/functions/)

**Gauge lên xuống.** Gauge là ảnh chụp lúc này: số request đang xử lý, số kết nối database đang mở, độ dài hàng đợi (như [[concepts/queue-metrics|Queue Metrics]] của RabbitMQ). Đọc gauge thì lấy giá trị, `avg_over_time` hay `max_over_time`, không dùng `rate()`. Nếu đưa gauge vào `rate()`, mỗi lần nó giảm sẽ bị hiểu nhầm là reset.

**Histogram cổ điển là các ngăn cộng dồn.** Mỗi lần gọi `observe(0.42)`, thư viện tăng ngăn chứa 0,42 giây, cộng 0,42 vào tổng và tăng bộ đếm. Ở `/metrics` nó in ra ba nhóm chuỗi: `_bucket{le="..."}` là số phép đo nhỏ hơn hoặc bằng `le` (vì vậy cộng dồn, ngăn sau luôn chứa ngăn trước), `_sum` là tổng giá trị, `_count` là tổng số phép đo, bằng đúng ngăn `le="+Inf"`. Cả ba đều là counter, nên cũng đọc qua `rate()`. `rate(_sum) / rate(_count)` cho độ trễ trung bình. [Prometheus, histograms](https://prometheus.io/docs/practices/histograms/)

Quantile được tính ở phía Prometheus lúc truy vấn:

```text
histogram_quantile(0.95, sum by (le) (rate(checkout_duration_seconds_bucket[5m])))
```

`sum by (le)` cộng các ngăn cùng ranh giới của mọi pod, giữ lại `le`. Sau đó `histogram_quantile` tìm ngăn chứa hạng thứ 95%, rồi **nội suy tuyến tính** trong ngăn đó, tức giả định các phép đo rải đều giữa hai ranh giới. Ngăn thấp nhất được coi là bắt đầu từ 0. Nếu quantile rơi vào ngăn `+Inf`, hàm trả về cận trên của ngăn kế cuối, vì nó không biết ngăn cuối kéo dài tới đâu.

<figure class="figure-map" style="--ar: 3 / 4">
<div class="frame"><iframe data-archify="../diagrams/obs-metrics/pipeline.html" title="Một con số đi từ code tới dashboard" loading="lazy"></iframe></div>
<figcaption><span><b>Hình 1.</b> Pod chỉ giữ số cộng dồn; rate, cộng giữa các pod và quantile đều được tính ở Prometheus lúc truy vấn.</span><a href="../diagrams/obs-metrics/pipeline.html" target="_blank" rel="noopener">Mở toàn màn hình</a></figcaption>
</figure>

**Chọn ngăn sai, ước lượng lệch xa.** Sai số của histogram cổ điển bị chặn bởi độ rộng ngăn chứa quantile. Tài liệu Prometheus có một ví dụ mình tái hiện lại trong lab: độ trễ dồn quanh 320 ms, ngăn gần nhất là 300–450 ms, và `histogram_quantile(0.95, ...)` ra khoảng 443 ms. Dịch vụ chỉ hơi vượt SLO 300 ms mà dashboard báo như đang chậm gấp rưỡi. Cách chữa là đặt vài ranh giới quanh giá trị mình quan tâm, nhất là đúng ngưỡng SLO (`le="0.3"`). Đổi ranh giới về sau thì phiền, vì mỗi `le` là một chuỗi thời gian riêng. Số chuỗi nhân theo label là chuyện của [[concepts/label-cardinality|Label Cardinality]] ở [[posts/2026-12-12-obs-what-to-measure|ga 3]].

**Summary và native histogram.** Summary tính quantile ngay trong process theo cửa sổ trượt rồi in ra `{quantile="0.95"}`. Vì quantile đã tính xong ở từng pod, tài liệu Prometheus nói lấy trung bình chúng cho ra giá trị vô nghĩa về thống kê, và summary không gộp được qua nhiều instance. Histogram thì gộp được, vì ngăn cộng được. Tài liệu hiện tại khuyên: nếu dùng được thì chọn **native histogram**, loại có ngăn hẹp tự sinh, không cần cấu hình ranh giới, chính xác hơn và nhìn chung hiệu quả hơn histogram cổ điển. Histogram cổ điển đứng thứ hai, summary chỉ dùng khi không cần gộp.

**Percentile và cái đuôi.** Sách SRE của Google cảnh báo rằng trung bình che mất đuôi: một dịch vụ trung bình 100 ms ở 1.000 request mỗi giây vẫn có thể có 1% request mất 5 giây. Họ khuyên đếm request theo các ngăn độ trễ chia theo cấp số nhân (khoảng gấp 3 mỗi bậc) để thấy cả phân bố. Percentile cũng không cộng được: p95 của A cộng p95 của B không phải p95 của gì cả. [Google SRE book, ch. 6](https://sre.google/sre-book/monitoring-distributed-systems/)

| Loại | Giá trị thay đổi thế nào | Đọc bằng | Ví dụ tên |
|---|---|---|---|
| Counter | Chỉ tăng, reset khi khởi động lại | `rate()`, `increase()` | `checkout_requests_total` |
| Gauge | Lên xuống | giá trị, `max_over_time` | `checkout_inflight_requests` |
| Histogram | Các ngăn là counter | `histogram_quantile` trên `sum by (le)` | `checkout_duration_seconds` |
| Summary | Quantile tính sẵn | đọc từng instance, không gộp | `..._seconds{quantile="0.95"}` |

**Đặt tên.** Prometheus khuyên dùng đơn vị cơ bản: giây thay vì mili giây, byte thay vì megabyte, và để đơn vị ở hậu tố (`_seconds`, `_bytes`). Counter có thêm hậu tố `_total`, đứng sau đơn vị: `process_cpu_seconds_total`. [Prometheus, naming](https://prometheus.io/docs/practices/naming/)

**Bên OpenTelemetry.** Data model của OTel có Sum (kèm cờ monotonic và temporality), Gauge, Histogram và ExponentialHistogram. Sum monotonic cộng dồn tương ứng counter của Prometheus, Histogram tương ứng histogram, còn Summary chỉ giữ để tương thích. Sum kiểu delta phải đổi sang cộng dồn trước khi vào Prometheus. [OTel metrics data model](https://opentelemetry.io/docs/specs/otel/metrics/data-model/)

## Ví dụ chạy được

Chạy `node content/code/obs-metrics/buckets.ts` (Node 22 trở lên). Script tự cài một counter bị reset giữa chừng, một gauge, một histogram với ngăn `[0.05, 0.1, 0.25, 0.5, 1, 2.5, +Inf]` giây, rồi sinh 2.000 độ trễ giả lập cho mỗi pod (pod-c chậm). [Tải script](../code/obs-metrics/buckets.ts)

```ts
function simpleRate(samples: Sample[]): number {
  let increase = 0
  for (let i = 1; i < samples.length; i++) {
    const diff = samples[i].v - samples[i - 1].v
    increase += diff >= 0 ? diff : samples[i].v
  }
  return increase / (samples[samples.length - 1].t - samples[0].t)
}

function histogramQuantile(q: number, bounds: number[], cum: number[]): number {
  const total = cum[cum.length - 1]
  const rank = q * total
  const b = cum.findIndex((c) => c >= rank)
  if (b === bounds.length - 1) return bounds[bounds.length - 2] // rơi vào +Inf
  const lower = b === 0 ? 0 : bounds[b - 1]
  const prev = b === 0 ? 0 : cum[b - 1]
  return lower + (bounds[b] - lower) * ((rank - prev) / (cum[b] - prev))
}
```

```text
Counter: rate đơn giản 9.50 req/s, trừ thẳng đầu cuối -3.83 req/s
Gauge in-flight 5 → 12 → 3 → 8: rate đọc thành 0.33/s, thay đổi thật 0.07/s
p95 từng pod: 134 ms, 139 ms, 657 ms
Trung bình ba p95: 310 ms
p95 gộp thật (sort 6000 mẫu): 519 ms
Cộng bucket rồi histogram_quantile: 569 ms
Quanh 320 ms: p95 thật 324 ms, bucket 300–450 cho 443 ms, bucket mịn cho 324 ms
Kiểm tra: 5/5 đúng
```

Đọc từng dòng. Pod nhận đều 10 request/giây, chết ở giây 66 rồi chạy lại. Trừ thẳng số cuối cho số đầu ra tốc độ âm, còn `simpleRate` ra 9,5 chứ không phải 10: 60 request giữa lần scrape ở giây 60 và lúc chết chưa ai kịp lấy, nên mất luôn. Hàm của mình không ngoại suy như `rate()` thật, nhưng cách xử lý reset giống nhau. Dòng gauge cho thấy `rate()` trên gauge đọc lần giảm 12 → 3 thành reset. Ba dòng p95 là câu hỏi đầu bài: trung bình 310 ms, gộp thật 519 ms, còn cộng bucket rồi mới tính cho 569 ms, lệch nhưng vẫn nằm trong ngăn 0,5–1 giây chứa đáp án đúng. Dòng cuối tái hiện ví dụ 443 ms của Prometheus, và thêm hai ranh giới 0,325 và 0,35 là đủ kéo về 324 ms.

## Hiểu lầm và bẫy hay gặp

- **"Lấy trung bình p95 của các pod là được p95 chung."** Mỗi p95 đã vứt đi phân bố bên dưới nó, nên không ghép lại được. Lab cho 310 ms so với 519 ms thật. Cách đúng: `histogram_quantile(0.95, sum by (le) (rate(..._bucket[5m])))`, hoặc xem p95 theo từng pod để tìm pod chậm, chứ đừng trộn hai việc.
- **"Counter tụt về 0 nghĩa là mất dữ liệu."** Về 0 chỉ là process khởi động lại, `rate()` đã tính phần đó. Cái thật sự mất là phần tăng giữa lần scrape cuối và lúc process chết. Muốn biết pod có restart không thì xem số lần khởi động lại, đừng nhìn counter thô.
- **"Histogram cho p95 chính xác."** Nó chỉ cho ước lượng, sai số tới bằng độ rộng ngăn. Khi đồ thị p95 nằm phẳng đúng ở một ranh giới như 2,5 giây, nhiều khả năng quantile đã rơi vào ngăn `+Inf`. Đặt ranh giới quanh SLO, hoặc dùng native histogram nếu thư viện hỗ trợ.
- **"Dùng counter cho số kết nối đang mở, giảm thì gọi dec."** Counter không có chiều giảm. Thứ có thể giảm là gauge, và đặt tên không có `_total` để người đọc PromQL không bọc `rate()` quanh nó.

## Câu hỏi tự kiểm tra

> [!question]- Đồ thị thô của `checkout_requests_total` trên pod-b tụt về 0 lúc 20:03. Có phải mất request? Truy vấn nào nên dùng?
> Counter về 0 khi process khởi động lại. Dùng `sum(rate(checkout_requests_total[5m]))`: rate từng pod trước, cộng sau, reset được tự điều chỉnh. Chỉ phần tăng sau lần scrape cuối trước khi pod chết là mất.

> [!question]- Trong sự cố, panel p95 đứng im đúng 2,5 giây suốt 10 phút. Vì sao, và làm sao biết độ trễ thật?
> Ngăn hữu hạn lớn nhất là `le="2.5"`. Khi hơn 5% request vượt 2,5 giây, quantile rơi vào ngăn `+Inf` và hàm trả cận trên của ngăn kế cuối. Xem tỉ lệ `rate(_bucket{le="+Inf"}) - rate(_bucket{le="2.5"})` trên `rate(_count)`, và thêm ngăn lớn hơn nếu cần.

> [!question]- SLO là "95% request dưới 300 ms". Bucket cần có ranh giới nào, và tính tỉ lệ đạt thế nào?
> Cần đúng `le="0.3"`. Tỉ lệ đạt là `sum(rate(..._bucket{le="0.3"}[5m])) / sum(rate(..._count[5m]))`. Không có ranh giới 0,3 thì phải nội suy, và con số chỉ là ước lượng.

> [!question]- Đánh đổi: thêm thật nhiều bucket cho chắc có hại gì?
> Mỗi ranh giới là một chuỗi thời gian riêng, nhân với mọi tổ hợp label, nên chi phí lưu và truy vấn tăng. Đặt dày quanh ngưỡng quan trọng, thưa ở chỗ khác, hoặc chuyển sang native histogram.

> [!question]- Đội cũ dùng summary `{quantile="0.95"}` trên 3 pod. Có gộp thành p95 toàn cụm được không?
> Không. Summary tính quantile trong từng process; trung bình hay cộng các quantile đó không ra quantile chung. Muốn gộp thì phải đổi sang histogram.

Xem lại thứ tự học ở [[series/observability|tuyến Observability]].

## Tham khảo

- [Prometheus, Metric types](https://prometheus.io/docs/concepts/metric_types/)
- [Prometheus, Histograms and summaries](https://prometheus.io/docs/practices/histograms/)
- [Prometheus, Query functions](https://prometheus.io/docs/prometheus/latest/querying/functions/)
- [Prometheus, Metric and label naming](https://prometheus.io/docs/practices/naming/)
- [Google SRE book, Monitoring Distributed Systems](https://sre.google/sre-book/monitoring-distributed-systems/)
- [OpenTelemetry, Metrics data model](https://opentelemetry.io/docs/specs/otel/metrics/data-model/)
