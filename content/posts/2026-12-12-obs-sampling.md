---
title: "Sampling và OpenTelemetry Collector: giữ trace nào, quyết ở đâu"
description: "Giờ mở bán sinh hàng triệu span mỗi phút: giữ hết thì tốn, giữ 5% ngẫu nhiên thì mất gần hết trace lỗi, vậy phải quyết giữ gì và quyết ở đâu trong đường gửi telemetry."
date: 2026-12-12
tags: ["observability", "tracing", "opentelemetry", "sampling"]
type: learn
level: advanced
series: observability
part: 5
draft: false
sources:
  - https://opentelemetry.io/docs/concepts/sampling/
  - https://opentelemetry.io/docs/specs/otel/trace/sdk/
  - https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/tailsamplingprocessor/README.md
  - https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/exporter/loadbalancingexporter/README.md
  - https://opentelemetry.io/docs/collector/architecture/
  - https://prometheus.github.io/client_python/instrumenting/exemplars
---

> [!tldr] Đọc nhanh
> - Sampling chỉ giữ một phần trace để giảm chi phí, mà phần giữ lại vẫn đại diện được cho phần bị bỏ, với điều kiện câu hỏi là về chuyện phổ biến.
> - [[concepts/head-sampling|Head sampling]] quyết ngay ở span gốc, chỉ dựa vào trace_id. Rẻ và nhất quán giữa các service, nhưng không biết trace đó có lỗi hay không.
> - [[concepts/tail-sampling|Tail sampling]] đợi thấy gần hết trace rồi mới quyết: giữ mọi trace lỗi, trace chậm, cộng một tỉ lệ nền. Cái giá là bộ nhớ và yêu cầu mọi span của một trace phải về cùng một chỗ.
> - [[concepts/opentelemetry-collector|OpenTelemetry Collector]] là nơi đặt tail sampling: receivers → processors → exporters, ghép thành pipeline theo từng tín hiệu, thường chạy hai tầng.
> - [[concepts/exemplar|Exemplar]] gắn một trace_id mẫu vào điểm metric, để từ đồ thị p99 nhảy sang đúng một trace chậm. Nó chỉ hữu ích nếu trace đó còn sống sau sampling.

> [!info] Bối cảnh
> Ví dụ xuyên suốt là trang thanh toán của một shop flash-sale giả định: đúng 20:00 mở bán, hàng nghìn người giành vài trăm suất. Một lần bấm "Thanh toán" đi qua cổng API (gateway), dịch vụ thanh toán (checkout), giữ kho trên Redis, cổng thanh toán bên ngoài rồi lưu đơn vào PostgreSQL, trên nhiều pod. Bạn không cần biết framework hay repo nào; mọi số liệu trong bài là dữ liệu giả lập của lab.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Trace, span**: trace là toàn bộ hành trình của một request; span là một đoạn việc trong đó (gọi Redis, gọi cổng thanh toán). Xem [[posts/2026-12-12-obs-tracing|ga 4]].
> - **trace_id**: mã 128 bit (32 ký tự hex) chung cho mọi span của một trace.
> - **traceparent**: header W3C chở trace_id, span cha và cờ `sampled` sang service kế tiếp ([[concepts/trace-context-propagation|trace context propagation]]).
> - **OTLP**: giao thức OpenTelemetry dùng để gửi span, metric, log đi.
> - **Pod**: một bản đang chạy của backend; có nhiều pod giống nhau chạy song song.
> - **p99, bucket histogram**: p99 là ngưỡng mà 99% request nhanh hơn; histogram đếm request theo từng ngăn độ trễ (bucket). Xem [[posts/2026-12-12-obs-metrics|ga 2]].
> - **Hash**: hàm biến một chuỗi thành số cố định; cùng chuỗi luôn ra cùng số.
> - **PRNG có seed**: bộ sinh số ngẫu nhiên giả, cùng seed thì cùng dãy số, nên lab chạy lại ra đúng kết quả cũ.

## Hình dung trước: camera an ninh siêu thị

Siêu thị có camera ở mọi quầy, nhưng không ai lưu nổi băng cả năm của mọi camera. Có hai cách tiết kiệm, và chúng khác nhau ở thời điểm quyết định.

| Đời thường | Khái niệm |
|---|---|
| Đầu mỗi ca bốc thăm: 5% số ca được ghi, quyết trước khi biết ca đó có chuyện gì | Head Sampling |
| Ghi đệm mọi thứ, cuối ca mới giữ đoạn có trộm, đoạn khách chờ quá lâu và vài đoạn bốc thăm | Tail Sampling |
| Phòng điều khiển nhận băng từ mọi quầy, lọc rồi chuyển về kho lưu | OpenTelemetry Collector |
| Sổ thống kê ghi "giờ cao điểm chờ 12 phút", kèm số băng của một ca tiêu biểu | Exemplar |

```mermaid
flowchart TB
  Q["Camera ở các quầy<br/>ghi đệm cả ca"] --> P["Phòng điều khiển<br/>gom băng theo ca"]
  P --> D["Có sự cố hoặc<br/>khách chờ quá lâu?"]
  D -- có --> K["Giữ cả đoạn băng"]
  D -- không --> R["Bốc thăm 5%"]
  R -- trúng --> K
  R -- trượt --> X["Xóa băng"]
  K --> S["Sổ thống kê ghi<br/>số băng tiêu biểu"]
```

Phép so sánh có một chỗ lệch quan trọng: ở siêu thị, một ca chỉ có một cuộn băng. Còn một trace bị cắt thành nhiều span, sinh ra ở nhiều pod, đến phòng điều khiển theo nhiều đường khác nhau. Phần lớn độ khó của tail sampling nằm ở chỗ đó.

## Vấn đề: giữ hết thì tốn, giữ ngẫu nhiên thì mất cái cần

Mình từng nghĩ sampling chỉ là "giữ 5% cho rẻ". Tài liệu OpenTelemetry nói đúng một nửa: với hệ thống lưu lượng lớn, một mẫu nhỏ, thậm chí 1% hoặc thấp hơn, vẫn đại diện tốt cho phần còn lại. Nhưng "đại diện" ở đây là cho chuyện phổ biến: độ trễ trung bình, hình dạng của một request bình thường. [OpenTelemetry, Sampling](https://opentelemetry.io/docs/concepts/sampling/)

Cái mình cần lúc 20:03 lại là chuyện hiếm: vài chục lần thanh toán lỗi trong hàng chục nghìn lần bấm. Nếu lỗi chiếm 0,5% và mình giữ 5% ngẫu nhiên, mỗi trace lỗi chỉ có 1/20 cơ hội sống sót. Câu hỏi thật của ga này: giữ cái gì, và ai có đủ thông tin để quyết điều đó?

## Cơ chế

**Head sampling: quyết ở cửa vào.** Span gốc ở gateway quyết định ngay lúc request mới tới, khi chưa ai biết request sẽ lỗi hay chậm. Dạng phổ biến nhất là lấy mẫu theo tỉ lệ nhất quán: quyết định chỉ là một hàm của trace_id, nên bất kỳ ai cầm cùng trace_id đều ra cùng kết quả. Trong spec SDK, sampler kinh điển cho việc này là `TraceIdRatioBased`, và nó bỏ qua cờ của cha; muốn service con nghe theo cha thì bọc nó trong `ParentBased`. `ParentBased` chọn sampler theo tình huống: không có cha thì dùng sampler gốc, có cha đã sampled thì mặc định giữ, cha không sampled thì mặc định bỏ. Cờ đó đi trong `traceparent` mà [[posts/2026-12-12-obs-tracing|ga 4]] đã nói. [OTel Trace SDK, Sampling](https://opentelemetry.io/docs/specs/otel/trace/sdk/)

Một chi tiết mình không ngờ: spec ghi rằng thuật toán chính xác của `TraceIdRatioBased` chưa bao giờ được đặc tả, nên SDK của các ngôn ngữ có thể cho kết quả khác nhau. Spec đang dần thay nó bằng `ProbabilitySampler`, so 56 bit ngẫu nhiên của trace_id với một ngưỡng và ghi ngưỡng đó vào `tracestate` (khóa `th`). Lab bên dưới mô phỏng đúng ý này: lấy 56 bit thấp của trace_id làm R, giữ khi R ≥ ngưỡng T.

**Tail sampling: quyết sau khi xem gần hết trace.** Thành phần đứng sau giữ mọi span của một trace trong bộ nhớ một lúc, rồi xét theo chính sách. Trong Collector, tail sampling processor đợi `decision_wait` (mặc định 30s) và giữ tối đa `num_traces` trace (mặc định 50000); khi đầy, mặc định nó đẩy trace cũ nhất ra. Mỗi chính sách bỏ một phiếu: có phiếu "drop" thì bỏ ngay, nếu không mà có phiếu "sample" thì giữ, còn lại thì không giữ. [Tail sampling processor README](https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/tailsamplingprocessor/README.md)

| Chính sách | Giữ trace khi | Loại policy trong Collector |
|---|---|---|
| Lỗi | Có span mang status ERROR | `status_code` |
| Chậm | Từ span bắt đầu sớm nhất tới span kết thúc muộn nhất vượt ngưỡng | `latency` |
| Nền | Hash của trace_id rơi vào 5% | `probabilistic` |

```yaml
# minh họa, không chạy trực tiếp: processor ở tầng collector thứ hai
processors:
  tail_sampling:
    decision_wait: 30s
    num_traces: 50000
    policies:
      - { name: giu-loi, type: status_code, status_code: { status_codes: [ERROR] } }
      - { name: giu-cham, type: latency, latency: { threshold_ms: 1500 } }
      - { name: nen-5, type: probabilistic, probabilistic: { sampling_percentage: 5 } }
```

Cái giá nằm ở một câu trong README: mọi span của một trace PHẢI tới cùng một instance collector. Span lỗi sinh ở pod checkout, span gốc sinh ở pod gateway; nếu chúng rơi vào hai instance khác nhau thì không instance nào thấy cả trace. Cách được khuyên dùng là hai tầng: tầng 1 chạy load-balancing exporter, băm trace_id để chọn instance ở tầng 2; tầng 2 chạy tail sampling. Với span, khóa định tuyến mặc định chính là `traceID`. Khi danh sách instance tầng 2 đổi (scale lên xuống), khoảng R/N tuyến bị đổi chỗ, nên trace đang dở có thể bị chia đôi trong lúc đó. [Load-balancing exporter README](https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/exporter/loadbalancingexporter/README.md)

```yaml
# minh họa, không chạy trực tiếp: exporter ở tầng collector thứ nhất
exporters:
  load_balancing:
    routing_key: traceID
    protocol:
      otlp:
        timeout: 1s
    resolver:
      dns:
        hostname: tang2-collector.observability.svc.cluster.local
```

**Collector là gì.** Nó là một chương trình nhận telemetry, xử lý rồi xuất đi. Mỗi pipeline gồm receivers (nhận, thường là nghe một cổng mạng), processors chạy nối tiếp (biến đổi, lọc, sampling) và exporters (gửi đi); mỗi pipeline gắn với một tín hiệu: traces, metrics hoặc logs. Một receiver có thể nuôi nhiều pipeline, và mỗi exporter cuối pipeline nhận một bản sao dữ liệu. Nếu hai pipeline cùng dùng một cấu hình processor, mỗi pipeline có instance riêng, trạng thái riêng. [Collector architecture](https://opentelemetry.io/docs/collector/architecture/)

<figure class="figure-map" style="--ar: 4 / 3">
<div class="frame"><iframe data-archify="../diagrams/obs-sampling/pipeline.html" title="Head ở pod, tail ở tầng collector thứ hai" loading="lazy"></iframe></div>
<figcaption><span><b>Hình 1.</b> Tầng 1 băm trace_id để mọi span của một trace về cùng một bộ lọc tail; nhánh metric mang exemplar trỏ sang kho trace.</span><a href="../diagrams/obs-sampling/pipeline.html" target="_blank" rel="noopener">Mở toàn màn hình</a></figcaption>
</figure>

**Ghép head và tail.** Dịch vụ cực lớn có thể head sampling trước để chỉ giữ một phần nhỏ, rồi tail sampling sau, chủ yếu để bảo vệ pipeline khỏi quá tải. Đổi lại, trace lỗi nào đã bị head bỏ ở pod thì tail không bao giờ thấy nữa. Head ở đây là cái van an toàn, không phải bộ lọc chất lượng. [OpenTelemetry, Sampling](https://opentelemetry.io/docs/concepts/sampling/)

**Đếm lại sau sampling.** Với head 5% đều tay, mỗi trace giữ lại đại diện cho khoảng 20 trace. Với tail, tập giữ lại cố tình lệch về lỗi và chậm, nên không thể nhân lên được. Số đếm (tỉ lệ lỗi, số request) nên lấy từ metric, vốn được đo trên mọi request trước khi sampling diễn ra.

**Exemplar: cầu nối từ metric sang trace.** Histogram độ trễ cho biết p99 nhảy lên 2,3 giây, nhưng không chỉ ra request nào. Exemplar là một mẫu nhỏ, thường là một trace_id, đính kèm vào một điểm metric như một bucket histogram. Trong thư viện Prometheus cho Python, exemplar gắn được vào counter và histogram, chỉ hiện ở định dạng OpenMetrics, và Prometheus phải bật `--enable-feature=exemplar-storage` mới lưu chúng. [prometheus_client, Exemplars](https://prometheus.github.io/client_python/instrumenting/exemplars)

```text
checkout_duration_seconds_bucket{le="2.5"} 1834 # {trace_id="4bf92f3577b34da6a3ce929d0e0e4736"} 2.31
```

Exemplar được gắn lúc request đang chạy, còn tail sampling quyết định khoảng 30 giây sau. Nếu trace đó bị bỏ, đường link từ đồ thị dẫn vào khoảng trống.

## Ví dụ chạy được

Lab giả lập 20000 lần thanh toán (khoảng 0,5% lỗi, 1% chậm), mỗi lần 5 span. Nó so head 5% với tail (lỗi + chậm + nền 5%), kiểm tra hai service tự quyết head mà vẫn khớp nhau, rồi chia span cho hai collector theo hai cách. Chạy `node content/code/obs-sampling/keep-rate.ts` với Node 22 trở lên. [Tải script](../code/obs-sampling/keep-rate.ts)

```ts
// Head sampling nhất quán: lấy 56 bit thấp của trace_id làm R, giữ khi R >= ngưỡng T.
// Service nào cũng tính được cùng kết quả chỉ từ trace_id, không cần hỏi nhau.
function headKeep(traceId: string, ratio: number): boolean {
  const r = BigInt('0x' + traceId.slice(-14))
  const threshold = BigInt(Math.round((1 - ratio) * 2 ** 56))
  return r >= threshold
}
```

```text
Giả lập: 20000 trace, 107 lỗi, 204 chậm (> 1500 ms)
Head 5%: giữ 1007 trace (5035 span), lỗi 6/107, chậm 9/204
Tail: giữ 1303 trace (6515 span), lỗi 107/107, chậm 204/204
Ước lượng số lỗi từ head: 6 × 20 = 120 (thật: 107)
Gateway và checkout quyết định giống nhau: có (20000 trace)
2 collector, chia span ngẫu nhiên: trace lỗi giữ đủ 8/107, trace chậm giữ đủ 188/204
2 collector, chia theo hash(trace_id): trace lỗi giữ đủ 107/107, trace chậm giữ đủ 204/204
Kiểm tra: 5/5 đúng
```

Đọc kết quả: head giữ đúng khoảng 5% nhưng chỉ còn 6/107 trace lỗi. Tail tốn thêm khoảng 30% chỗ lưu mà giữ trọn mọi trace lỗi và chậm. Ước lượng số lỗi từ head lệch 120 so với 107, vì 6 mẫu là quá ít để nhân lên. Khi span rơi ngẫu nhiên vào hai collector, span lỗi chỉ nằm ở một bên, bên kia không thấy gì bất thường và bỏ nửa của nó. Trace chậm ít bị vỡ hơn (188/204) vì span gốc ở gateway kéo dài suốt request, nên bên nào cầm span gốc cũng thấy chậm. Chia theo hash(trace_id) thì kết quả khớp đúng với một collector duy nhất.

## Hiểu lầm và bẫy hay gặp

- **"Giữ 5% ngẫu nhiên là đủ đại diện cho mọi thứ."** Mẫu nhỏ đại diện tốt cho chuyện phổ biến, nhưng sự kiện 0,5% chỉ còn vài mẫu, không đủ để debug hay đếm. Giữ có chủ đích những trace lỗi và chậm bằng tail sampling, còn tỉ lệ thì đọc từ metric.
- **"Thêm tail sampling processor vào cụm collector sau một load balancer thường là xong."** Load balancer thường chia theo kết nối hoặc request, không theo trace_id, nên span của một trace rải ra nhiều instance như phần chia ngẫu nhiên trong lab. Cần tầng 1 định tuyến theo trace_id, và chấp nhận vài trace bị chia đôi lúc tầng 2 scale.
- **"Mỗi service tự đặt sampler tỉ lệ 5% là trace sẽ nhất quán."** Spec nói thuật toán của `TraceIdRatioBased` chưa từng được đặc tả, nên hai SDK khác ngôn ngữ có thể quyết khác nhau và trace bị đứt khúc. Đặt sampler tỉ lệ ở gốc, các service con dùng `ParentBased` để theo cờ của cha.
- **"Đếm trace lỗi trong kho chia tổng trace trong kho là ra tỉ lệ lỗi."** Sau tail sampling, kho cố tình chứa toàn bộ lỗi nhưng chỉ 5% request bình thường. Trong lab, 107/1303 cho ra khoảng 8,2%, trong khi tỉ lệ thật là 107/20000, khoảng 0,5%. Đếm bằng counter ở metric.

## Câu hỏi tự kiểm tra

> [!question]- Một trace lỗi trong kho chỉ có span của gateway, thiếu span cổng thanh toán. Nghi gì trước?
> Nghi span của trace bị chia cho nhiều instance tail sampling (thiếu tầng định tuyến theo trace_id, hoặc tầng 2 vừa scale). Kế đến là span đến muộn hơn `decision_wait`, hoặc trace bị đẩy ra vì vượt `num_traces`. Kiểm tra số trace bị loại và cấu hình routing_key ở tầng 1.

> [!question]- Vì sao dịch vụ checkout không nên tự bốc thăm lại khi nhận request từ gateway?
> Vì nếu nó quyết khác cha, trace sẽ thiếu đoạn giữa hoặc đoạn đầu. Với `ParentBased`, checkout đọc cờ `sampled` trong `traceparent` và làm theo; chỉ span gốc mới dùng sampler tỉ lệ.

> [!question]- Hệ thống đặt head 10% ở pod rồi tail ở collector. Trace lỗi có thể mất ở đâu?
> Ở pod: 90% trace bị head bỏ trước khi tail kịp nhìn, kể cả trace lỗi. Head ở đây chỉ để chặn quá tải; nếu cần giữ mọi lỗi thì phải để pod gửi đủ và đặt chi phí vào tầng tail.

> [!question]- Dashboard tính tỉ lệ lỗi từ kho trace ra 8%, còn metric báo 0,5%. Tin số nào?
> Tin metric. Kho trace sau tail sampling bị lệch có chủ đích về phía lỗi; metric đếm mọi request trước khi sampling.

> [!question]- Bấm exemplar trên đồ thị p99 mà kho trace báo không tìm thấy. Có những khả năng nào?
> Trace đó bị tail sampling bỏ (exemplar được gắn trước khi có quyết định), hoặc đã hết hạn lưu ở kho trace. Nếu dùng tail, nên để chính sách latency giữ những trace vượt ngưỡng mà exemplar hay trỏ tới.

> [!question]- Tầng tail báo bỏ trace vì đầy bộ nhớ. Tăng `num_traces` hay giảm `decision_wait`?
> Cả hai đều có thể giảm số trace bị bỏ, và README nói cả hai đều tăng dùng bộ nhớ. Giảm `decision_wait` còn có cái giá riêng: trace dài hơn khoảng chờ sẽ bị quyết khi chưa đủ span. Đôi khi cách đúng là thêm instance tầng 2.

Xem lại thứ tự học ở [[series/observability|tuyến Observability]].

## Tham khảo

- [OpenTelemetry: Sampling](https://opentelemetry.io/docs/concepts/sampling/)
- [OpenTelemetry Specification: Tracing SDK, Sampling](https://opentelemetry.io/docs/specs/otel/trace/sdk/)
- [Tail sampling processor README (opentelemetry-collector-contrib)](https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/tailsamplingprocessor/README.md)
- [Load-balancing exporter README (opentelemetry-collector-contrib)](https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/exporter/loadbalancingexporter/README.md)
- [OpenTelemetry Collector: Architecture](https://opentelemetry.io/docs/collector/architecture/)
- [Prometheus Python client: Exemplars](https://prometheus.github.io/client_python/instrumenting/exemplars)
