---
title: "Cảnh báo, runbook và postmortem"
description: "Chọn cảnh báo theo triệu chứng người dùng thấy, gom thông báo để người trực không bị nhấn chìm, và biến mỗi sự cố thành việc sửa có người nhận."
date: 2026-12-12
tags: ["observability", "alerting", "sre", "incident-response"]
type: learn
level: advanced
series: observability
part: 7
draft: false
sources:
  - https://sre.google/sre-book/monitoring-distributed-systems/
  - https://sre.google/workbook/alerting-on-slos/
  - https://prometheus.io/docs/prometheus/latest/configuration/alerting_rules/
  - https://prometheus.io/docs/alerting/latest/alertmanager/
  - https://sre.google/sre-book/postmortem-culture/
---

> [!tldr] Đọc nhanh
> - [[concepts/symptom-based-alerting|Symptom-based alerting]]: chỉ gọi người trực khi người dùng đang bị ảnh hưởng (người mua không thanh toán được). CPU hay pool kết nối là nguyên nhân, để trên dashboard và dùng khi debug.
> - Cảnh báo theo SLO dùng burn rate đa cửa sổ: cửa sổ dài chứng minh lỗi đủ lớn, cửa sổ ngắn (1/12 cửa sổ dài) chứng minh lỗi vẫn đang diễn ra, nên cảnh báo tắt nhanh khi đã hết lỗi.
> - [[concepts/alert-grouping|Alert grouping]] trong Alertmanager gộp 40 cảnh báo cùng loại thành một thông báo. Inhibition chặn cảnh báo phụ khi cảnh báo gốc đang kêu, silence tắt tạm theo matcher.
> - Mỗi cảnh báo trỏ tới một [[concepts/runbook|runbook]] ngắn: kiểm tra gì, giảm thiệt hại thế nào, báo ai. Sau sự cố, [[concepts/blameless-postmortem|blameless postmortem]] tìm nguyên nhân góp phần và giao action item có người nhận, không truy lỗi cá nhân.

> [!info] Bối cảnh
> Ví dụ xuyên suốt tuyến là trang thanh toán của một shop flash-sale giả định: đúng 20:00 mở bán, hàng nghìn người giành vài trăm suất. Một lần bấm "Thanh toán" đi qua cổng API, dịch vụ thanh toán, giữ kho trong Redis, cổng thanh toán bên ngoài rồi lưu đơn vào PostgreSQL. Backend chạy nhiều pod. Bạn không cần biết framework hay repo nào; mọi số liệu trong bài là dữ liệu giả lập của lab.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Người trực (on-call)**: người được phân công nhận cảnh báo ngoài giờ và xử lý sự cố.
> - **Page**: cảnh báo gọi người trực ngay (điện thoại rung, chuông kêu). **Ticket**: việc ghi vào hàng đợi, xử lý trong giờ làm việc.
> - **Pod**: một bản đang chạy của backend. Dịch vụ thanh toán ở đây có 40 pod giống nhau.
> - **Prometheus**: hệ thống thu thập metric và đánh giá luật cảnh báo định kỳ. **Alertmanager**: thành phần nhận cảnh báo từ Prometheus và quyết định gửi thông báo nào, cho ai.
> - **Label, matcher**: nhãn khóa=giá trị gắn lên cảnh báo (`service="checkout"`), và điều kiện lọc theo nhãn đó.
> - **SLO, error budget, burn rate**: mục tiêu độ tin cậy, phần lỗi được phép, và tốc độ tiêu phần lỗi đó. Xem lại ở [[posts/2026-12-12-obs-slo|ga 6]].
> - **Rollback**: quay về bản triển khai trước. **HA (high availability)**: chạy hai bản trở lên để một bản chết vẫn còn bản kia.

## Hình dung trước: hệ thống báo cháy của một tòa nhà

Tòa nhà tốt không rung chuông mỗi lần bếp nóng. Chuông kêu khi có khói ở hành lang, nơi người đi lại thật sự gặp nguy. Bảng điều khiển ở phòng bảo vệ gom các đầu báo cùng tầng thành một tín hiệu, cạnh lối thoát có dán sẵn quy trình, và sau mỗi lần có cháy, ban quản lý họp rút kinh nghiệm để sửa tòa nhà chứ không để tìm người châm lửa.

| Đời thường | Khái niệm |
|---|---|
| Chuông kêu khi có khói ở hành lang, không phải khi bếp nóng | Symptom-based alerting |
| Bảng điều khiển gom các đầu báo cùng tầng thành một tín hiệu | Alert grouping |
| Quy trình thoát hiểm dán sẵn cạnh cửa | Runbook |
| Buổi rút kinh nghiệm sửa tòa nhà, không truy người có lỗi | Blameless postmortem |

```mermaid
flowchart TB
  A["Khói ở hành lang<br/>(triệu chứng)"] --> B["Bảng điều khiển<br/>gom theo tầng"]
  K["Bếp nóng<br/>(nguyên nhân)"] -.-> D["Ghi vào sổ theo dõi"]
  B --> C["Một hồi chuông<br/>+ quy trình dán sẵn"]
  C --> E["Sơ tán, dập lửa"]
  E --> F["Họp rút kinh nghiệm<br/>sửa tòa nhà"]
```

Phép so sánh có một chỗ lệch: đầu báo khói phản ứng với vật lý, còn cảnh báo phần mềm là luật do mình viết. Viết sai luật thì chuông kêu vô cớ hoặc im lặng đúng lúc cần, nên phần còn lại của bài là cách viết luật cho đúng.

## Vấn đề: 60 lần rung nhưng lần quan trọng thì im lặng

Đêm mở bán, điện thoại người trực rung 60 lần: mỗi pod có CPU trên 90% là một cảnh báo, rồi tắt, rồi kêu lại. Tới lần thứ 20 thì người trực tắt tiếng. Trong lúc đó có 12 phút cổng thanh toán bên ngoài timeout và một phần tư người mua không trả tiền được, nhưng không có luật nào nói về chuyện đó. Mình từng nghĩ "đo càng nhiều, báo càng nhiều thì càng an toàn", hóa ra ngược lại: CPU cao trong giờ mở bán là chuyện bình thường, còn người mua không thanh toán được mới là thứ cần đánh thức người khác.

Sách SRE của Google tách hai câu hỏi: **cái gì đang hỏng** (triệu chứng, ví dụ trả về lỗi 500) và **vì sao** (nguyên nhân, ví dụ database từ chối kết nối). Cùng một tín hiệu có thể là triệu chứng với nhóm này và nguyên nhân với nhóm khác, nên lời khuyên là tốn công bắt triệu chứng hơn, và chỉ báo động theo nguyên nhân khi nó chắc chắn và sắp xảy ra. [SRE book, Monitoring Distributed Systems](https://sre.google/sre-book/monitoring-distributed-systems/)

## Cơ chế

### Lần gọi nào đáng đánh thức người khác

Mỗi page phải khẩn cấp, hành động được và cần phán đoán của con người. Nếu phản ứng luôn giống nhau như một cái máy (khởi động lại pod, xóa file tạm) thì đó là việc nên tự động hóa. Nếu đợi được tới sáng thì đó là ticket. Nếu không ai cần làm gì ngay thì đó là một biểu đồ trên dashboard. Sách SRE cũng nhắc rằng con người chỉ phản ứng khẩn cấp được vài lần mỗi ngày trước khi mệt mỏi, và khi bị gọi quá nhiều thì họ bắt đầu lướt qua cả cảnh báo thật. [SRE book](https://sre.google/sre-book/monitoring-distributed-systems/)

```mermaid
flowchart TB
  Q1["Người dùng đang<br/>bị ảnh hưởng?"] -- không --> D["Dashboard,<br/>dùng khi debug"]
  Q1 -- có --> Q2["Phải xử lý<br/>ngay bây giờ?"]
  Q2 -- không --> T["Ticket"]
  Q2 -- có --> Q3["Phản ứng luôn<br/>giống hệt nhau?"]
  Q3 -- có --> A["Tự động hóa"]
  Q3 -- không --> P["Page người trực"]
```

### Cảnh báo theo SLO: burn rate đa cửa sổ

Ở [[posts/2026-12-12-obs-slo|ga 6]], dịch vụ thanh toán có SLO 99,9%, tức [[concepts/error-budget|error budget]] là 0,1% request trong 30 ngày, và [[concepts/burn-rate|burn rate]] cho biết đang tiêu budget nhanh gấp bao nhiêu lần mức "vừa hết đúng hạn". SRE workbook đề xuất bảng sau cho SLO 99,9%: mỗi dòng gắn một lượng budget bị tiêu với một cửa sổ dài, và chỉ kêu khi cả cửa sổ dài lẫn cửa sổ ngắn đều vượt ngưỡng. [SRE workbook, Alerting on SLOs](https://sre.google/workbook/alerting-on-slos/)

| Mức | Budget bị tiêu | Cửa sổ dài | Cửa sổ ngắn | Burn rate |
|---|---|---|---|---|
| Page | 2% | 1 giờ | 5 phút | 14,4 |
| Page | 5% | 6 giờ | 30 phút | 6 |
| Ticket | 10% | 3 ngày | 6 giờ | 1 |

Cửa sổ dài trả lời "lỗi có đủ lớn để đáng gọi không", cửa sổ ngắn trả lời "lỗi còn đang diễn ra không". Workbook gợi ý cửa sổ ngắn bằng 1/12 cửa sổ dài: thiếu nó, một sự cố 12 phút đã kết thúc vẫn nằm trong cửa sổ 1 giờ và cảnh báo còn kêu thêm gần một giờ nữa.

### Trong Prometheus: `for`, `keep_firing_for` và annotations

Prometheus đánh giá luật định kỳ. Khi biểu thức vừa đúng, cảnh báo ở trạng thái **pending**; nó chỉ chuyển sang **firing** khi điều kiện còn đúng suốt khoảng `for`. Ngược lại, `keep_firing_for` giữ cảnh báo firing thêm một lúc sau lần cuối điều kiện đúng, để chống nhấp nháy và chống "resolve giả" khi dữ liệu bị hụt. Labels dùng để định tuyến và nhận diện cảnh báo, còn annotations chứa chữ cho người đọc như mô tả hay link runbook. Prometheus không tự gửi tin nhắn: nó đẩy trạng thái cảnh báo sang Alertmanager. [Prometheus, Alerting rules](https://prometheus.io/docs/prometheus/latest/configuration/alerting_rules/)

```yaml
# minh họa, không chạy trực tiếp: checkout:error_ratio:rate1h... là recording rule giả định
groups:
  - name: checkout-slo
    rules:
      - alert: CheckoutErrorBudgetBurn
        expr: |
          (checkout:error_ratio:rate1h > (14.4 * 0.001) and checkout:error_ratio:rate5m > (14.4 * 0.001))
          or
          (checkout:error_ratio:rate6h > (6 * 0.001) and checkout:error_ratio:rate30m > (6 * 0.001))
        labels:
          severity: page
          service: checkout
        annotations:
          summary: "Người mua không thanh toán được, burn rate {{ $value }}"
          runbook_url: "https://wiki.example/runbooks/checkout-error-budget-burn"
      - alert: HighCpu
        expr: pod:cpu_usage:ratio > 0.9
        for: 10m
        labels:
          severity: warning
          service: checkout
```

Tên khóa `runbook_url` là do mình chọn, Prometheus không bắt buộc tên nào. Luật burn rate không cần `for` dài, vì cửa sổ ngắn đã lọc nhiễu; thêm `for: 10m` chỉ làm người mua chịu lỗi thêm 10 phút trước khi có ai biết.

### Trong Alertmanager: khử trùng, gộp nhóm, chặn, tắt tạm

Alertmanager nhận cảnh báo rồi quyết định thông báo nào được gửi. **Deduplication** bỏ bản trùng, ví dụ khi hai bản Prometheus chạy HA cùng gửi một cảnh báo. **Grouping** gộp các cảnh báo cùng loại (theo `group_by`) thành một thông báo, nên 40 cảnh báo CPU theo pod thành một tin. **Inhibition** chặn thông báo của cảnh báo phụ khi một cảnh báo gốc đang kêu. **Silence** tắt tạm mọi cảnh báo khớp một bộ matcher trong một khoảng thời gian, ví dụ lúc bảo trì có kế hoạch. [Prometheus, Alertmanager](https://prometheus.io/docs/alerting/latest/alertmanager/)

```yaml
# minh họa, không chạy trực tiếp
route:
  receiver: checkout-oncall
  group_by: ["alertname", "service"]
inhibit_rules:
  - source_matchers: ['alertname="CheckoutErrorBudgetBurn"']
    target_matchers: ['severity="warning"']
    equal: ["service"]
```

<figure class="figure-map" style="--ar: 3 / 4">
<div class="frame"><iframe data-archify="../diagrams/obs-alerting/alert-flow.html" title="Từ luật cảnh báo tới postmortem" loading="lazy"></iframe></div>
<figcaption><span><b>Hình 1.</b> 41 cảnh báo đi vào Alertmanager nhưng người trực chỉ nhận một thông báo có link runbook, giảm thiệt hại trước, rồi postmortem biến sự cố thành action item.</span><a href="../diagrams/obs-alerting/alert-flow.html" target="_blank" rel="noopener">Mở toàn màn hình</a></figcaption>
</figure>

### Runbook và postmortem

Runbook là trang ngắn gắn với đúng một cảnh báo. Lúc 20:06 người trực chưa cần biết nguyên nhân gốc; họ cần biết bước giảm thiệt hại nào an toàn nhất. Một runbook cho `CheckoutErrorBudgetBurn` có thể gồm:

1. **Triệu chứng**: người mua nhận lỗi khi bấm "Thanh toán"; xem biểu đồ tỉ lệ lỗi theo bước.
2. **Kiểm tra**: lỗi tập trung ở bước nào (giữ kho, cổng ngoài, lưu đơn); có bản triển khai nào trong 30 phút qua không.
3. **Giảm thiệt hại trước**: rollback nếu vừa triển khai; chuyển sang cổng thanh toán dự phòng nếu cổng ngoài timeout.
4. **Báo ai**: nhóm thanh toán, người phụ trách chiến dịch mở bán, đối tác cổng thanh toán.

Postmortem được viết khi sự cố vượt một ngưỡng định trước. Sách SRE liệt kê các ngưỡng thường gặp: downtime hoặc suy giảm người dùng thấy vượt mức đặt sẵn, mất dữ liệu bất kỳ, người trực phải can thiệp (rollback, chuyển lưu lượng), thời gian xử lý quá lâu, và monitoring không phát hiện (người ta tự phát hiện bằng tay). "Blameless" nghĩa là tìm nguyên nhân góp phần mà không quy lỗi cho cá nhân hay nhóm nào, với giả định mọi người đã làm điều đúng với thông tin họ có lúc đó. [SRE book, Postmortem Culture](https://sre.google/sre-book/postmortem-culture/)

Chương đó nêu các phần chính: tác động, việc đã làm để giảm thiệt hại, nguyên nhân góp phần và việc phòng ngừa tiếp theo. Mình thêm mục diễn biến theo phút để người đọc sau dựng lại được câu chuyện.

| Mục | Ví dụ cho đêm mở bán |
|---|---|
| Tác động | 12 phút, khoảng 25% lần thanh toán lỗi trong giờ cao điểm |
| Diễn biến | 20:06 cảnh báo kêu, 20:18 chuyển cổng dự phòng, 20:47 cảnh báo resolve |
| Việc đã làm | Chuyển lưu lượng sang cổng dự phòng theo runbook |
| Nguyên nhân góp phần | Timeout gọi cổng ngoài quá dài, không có tự chuyển cổng |
| Action item | Timeout 3 giây (người nhận: nhóm thanh toán), tự chuyển cổng (người nhận: nhóm nền tảng) |

## Ví dụ chạy được

Lab dựng 3 ngày 8 giờ dữ liệu theo phút bằng PRNG có seed: bình thường 200 request/phút, giờ mở bán 5.000 request/phút. Có hai lỗi: từ trưa ngày 1, một lỗi rỉ rả làm 0,3% request hỏng kéo dài; lúc 20:06 ngày 3, cổng thanh toán ngoài timeout làm 25% request hỏng trong 12 phút. Script so cảnh báo ngưỡng thô "lỗi > 1% trong 1 phút" với cảnh báo burn rate đa cửa sổ theo bảng ở trên, rồi mô phỏng Alertmanager nhận 40 cảnh báo CPU từ hai bản Prometheus. Chạy `node content/code/obs-alerting/burn-alert.ts`. [Tải script](../code/obs-alerting/burn-alert.ts)

```ts
const pageRule = (t: number) =>
  (burn(t, 60) > 14.4 && burn(t, 5) > 14.4) || (burn(t, 360) > 6 && burn(t, 30) > 6)
const longOnlyRule = (t: number) => burn(t, 60) > 14.4 || burn(t, 360) > 6
const ticketRule = (t: number) => burn(t, 4320) > 1 && burn(t, 360) > 1
const rawRule = (t: number) => ratio(t, 1) > 0.01 // "lỗi > 1% trong 1 phút"
```

```text
Ngưỡng thô (lỗi > 1%/phút): 105 lần gọi
Ngưỡng thô + keep_firing_for 10 phút: 84 lần gọi
Burn rate đa cửa sổ: 1 lần gọi, kêu lúc ngày 3 20:06, tắt lúc ngày 3 20:47
Chỉ cửa sổ dài (1h, 6h): tắt lúc ngày 4 02:17
Lỗi rỉ rả 0,3%: không gọi ai, mở ticket lúc ngày 1 16:11
Alertmanager: nhận 82 → khử trùng còn 41 → gộp nhóm còn 2 → chặn CPU còn 1 thông báo: CheckoutErrorBudgetBurn/checkout
Kiểm tra: 5/5 đúng
```

Ngưỡng thô gọi người trực 105 lần, phần lớn vì vài request lỗi ngẫu nhiên trong một phút ít khách đã đủ vượt 1%. `keep_firing_for` chỉ gộp các lần nhấp nháy gần nhau, không sửa được một luật đo sai thứ. Luật đa cửa sổ gọi đúng một lần, ngay phút đầu sự cố (trong lab đo theo phút; hệ thật cộng thêm chu kỳ scrape và đánh giá luật), và tắt lúc 20:47 khi cửa sổ 30 phút đã sạch lỗi. Bỏ cửa sổ ngắn thì cảnh báo kêu tới 02:17 hôm sau. Lỗi rỉ rả có burn rate khoảng 3, không đủ để gọi ai lúc nửa đêm nhưng tiêu 10% budget trong 3 ngày, nên thành ticket; luật ticket cũng dùng `keep_firing_for` 30 phút vì lúc đầu nó dao động quanh ngưỡng.

## Hiểu lầm và bẫy hay gặp

- **"Cứ báo hết, thừa còn hơn thiếu."** Mỗi lần gọi vô ích dạy người trực rằng chuông không đáng tin, nên cảnh báo thật cũng bị lướt qua. Gọi người theo triệu chứng; nguyên nhân để trên dashboard, và chỉ báo theo nguyên nhân khi nó chắc chắn sắp gây hại (ví dụ ổ đĩa sắp đầy).
- **"Ngưỡng tỉ lệ lỗi cộng `for` dài là chống được nhiễu."** `for` dài làm chậm phát hiện đúng bằng chừng đó phút, và lúc ít traffic thì vài request lỗi vẫn vượt ngưỡng phần trăm. Burn rate đa cửa sổ đo theo budget, nên vừa bắt nhanh sự cố nặng vừa bỏ qua nhiễu nhỏ.
- **"Silence là cách dọn cảnh báo ồn."** Một silence rộng (`service="checkout"`) không hết hạn sẽ tắt luôn cảnh báo triệu chứng. Silence nên hẹp, có hạn và có lý do; cảnh báo ồn thì sửa luật hoặc dùng grouping và inhibition.
- **"Blameless nghĩa là không ai chịu trách nhiệm."** Không quy lỗi cho người không có nghĩa là không có việc phải làm: mỗi action item có người nhận và hạn. Câu hỏi đổi từ "ai làm sai" sang "hệ thống nào cho phép chuyện này xảy ra".

## Câu hỏi tự kiểm tra

> [!question]- Người trực chuyển cổng dự phòng lúc 20:18 và lỗi hết ngay, nhưng cảnh báo còn kêu tới 20:47. Vì sao?
> Dòng 1h/5m đã tắt vài phút sau 20:18, nhưng dòng 6h/30m vẫn đúng: cửa sổ 6 giờ còn chứa sự cố, và cửa sổ 30 phút cần khoảng 30 phút để đẩy 12 phút lỗi ra ngoài. Đây là thời gian resolve có giới hạn mà cửa sổ ngắn mang lại; không có nó, cảnh báo kéo tới 02:17.

> [!question]- Lab có lỗi rỉ rả 0,3%. Nếu hạ ngưỡng page từ 14,4 xuống 3 thì sao?
> 0,3% chia cho budget 0,1% là burn rate khoảng 3, nên lỗi rỉ rả sẽ gọi người trực lúc nửa đêm cho một việc đợi được tới sáng. Ngưỡng thấp bắt sớm hơn nhưng đổi lại là nhiều lần gọi không khẩn cấp.

> [!question]- Đêm mở bán không ai nhận được thông báo dù tỉ lệ lỗi tăng vọt. Kiểm tra gì trong Alertmanager trước?
> Xem có silence nào đang khớp `service="checkout"` (ví dụ đặt lúc triển khai rồi quên) và có inhibit rule nào lấy một cảnh báo khác làm nguồn chặn cảnh báo triệu chứng. Sau đó xem route có đưa `severity="page"` tới đúng receiver.

> [!question]- Inhibit rule ở trên bỏ dòng `equal: ["service"]`. Hậu quả?
> Khi cảnh báo burn của checkout đang kêu, mọi cảnh báo `severity="warning"` của mọi dịch vụ đều bị chặn, kể cả một dịch vụ không liên quan đang có vấn đề riêng. `equal` giới hạn việc chặn trong cùng dịch vụ.

> [!question]- Sự cố bắt đầu từ một thay đổi cấu hình timeout do một người triển khai. Viết phần nguyên nhân thế nào cho blameless?
> Mô tả thay đổi và vì sao nó trông hợp lý lúc đó, rồi hỏi hệ thống thiếu gì: không có kiểm tra cấu hình, không có triển khai từng phần, không có cảnh báo trước khi người mua bị ảnh hưởng. Action item nhắm vào các chỗ đó và có người nhận.

Đây là ga cuối của tuyến: từ ba tín hiệu ở [[posts/2026-12-12-obs-signals|ga 1]] tới cảnh báo và rút kinh nghiệm ở ga này. Xem lại thứ tự học ở [[series/observability|tuyến Observability]].

## Tham khảo

- [Google SRE book, Monitoring Distributed Systems](https://sre.google/sre-book/monitoring-distributed-systems/)
- [Google SRE workbook, Alerting on SLOs](https://sre.google/workbook/alerting-on-slos/)
- [Prometheus, Alerting rules](https://prometheus.io/docs/prometheus/latest/configuration/alerting_rules/)
- [Prometheus, Alertmanager](https://prometheus.io/docs/alerting/latest/alertmanager/)
- [Google SRE book, Postmortem Culture: Learning from Failure](https://sre.google/sre-book/postmortem-culture/)
