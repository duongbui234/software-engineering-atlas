---
title: "Producer: key, batch, acks và producer idempotent"
description: "Lúc 21:00 hàng nghìn đơn mỗi giây đổ vào topic orders; ga này chỉ ra cách producer giữ đúng thứ tự sự kiện của từng đơn, gửi nhanh bằng lô, chọn mức chờ xác nhận và gửi lại khi mạng chập chờn mà không ghi trùng."
date: 2026-12-13
tags: ["kafka", "messaging", "reliability"]
type: learn
level: intermediate
series: kafka
part: 2
draft: false
sources:
  - https://kafka.apache.org/documentation/#theproducer
  - https://kafka.apache.org/documentation/#semantics
  - https://kafka.apache.org/documentation/#design_ha
  - https://kafka.apache.org/documentation/#producerconfigs
  - https://kafka.apache.org/documentation/#upgrade
---

> [!tldr] Đọc nhanh
> - [[concepts/partition-key|Partition key]]: producer băm key (murmur2) rồi chia lấy dư cho số partition. Cùng key thì cùng partition, nên mọi sự kiện của một đơn nằm trong một quyển sổ, đúng thứ tự. Thêm partition là đổi phép chia, key cũ có thể sang quyển khác.
> - [[concepts/producer-batching|Producer batching]]: producer gom bản ghi theo từng partition thành lô, gửi khi lô đủ `batch.size` (16384 byte) hoặc chờ hết `linger.ms` (5 ms từ Kafka 4.0). Nén áp lên cả lô.
> - [[concepts/producer-acks|Producer acks]]: `acks=0` không chờ, `acks=1` chờ leader ghi, `acks=all` chờ mọi bản sao trong ISR. Mặc định là `all`, và đi cùng `min.insync.replicas` ở phía topic.
> - [[concepts/idempotent-producer|Idempotent producer]]: broker cấp cho producer một producerId, mỗi lô mang số thứ tự (sequence) theo từng partition; lô gửi lại có số cũ thì broker trả offset cũ, không ghi thêm dòng. Bật mặc định từ Kafka 3.0, nhưng chỉ chống trùng do retry của *một phiên* producer.

> [!info] Bối cảnh
> Ga 2 của **tuyến Kafka**. Ví dụ xuyên suốt là **flash-sale**: trang bán hàng giảm giá giờ vàng, đúng 21:00 mở bán, hàng nghìn người tranh vài trăm suất. Mỗi đơn sinh ra các sự kiện "đã tạo", "đã thanh toán", "đã hủy" ghi vào topic `orders`; trừ kho, gửi email, chống gian lận và thống kê cùng đọc dòng sự kiện đó. Kafka không có trong code thật của dự án: đây là thiết kế giả định để học. Bạn không cần biết framework hay repo nào, chỉ cần đọc được TypeScript cơ bản.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Topic, partition, offset, record**: xem [[posts/2026-12-13-kafka-log|ga 1]] ([[concepts/kafka-topic|Kafka Topic]], [[concepts/kafka-partition|Partition]], [[concepts/record-offset|Record Offset]], [[concepts/kafka-record|Kafka Record]]).
> - **Producer**: chương trình ghi bản ghi vào Kafka. Xem [[concepts/producer-va-consumer|Producer và Consumer]].
> - **Broker, leader, follower**: broker là một máy chủ Kafka. Mỗi partition có một bản chính (leader) nhận ghi và vài bản sao (follower) chép theo; [[posts/2026-12-13-kafka-replication|ga 3]] nói kỹ.
> - **ISR (in-sync replicas)**: các bản sao đang theo kịp leader. Ga 3 nói kỹ.
> - **Hash (băm)**: hàm biến một chuỗi thành một con số; cùng chuỗi luôn ra cùng số. **murmur2** là một hàm băm nhanh mà Kafka dùng cho key.
> - **Request, round-trip**: một lần client hỏi và chờ broker trả lời qua mạng.
> - **Retry**: gửi lại một request khi không nhận được trả lời hoặc nhận lỗi tạm thời.
> - **Nén (compression)**: gzip, snappy, lz4, zstd làm dữ liệu nhỏ lại trước khi gửi.
> - **Idempotent**: làm hai lần cho kết quả như làm một lần. Xem [[concepts/idempotency|Idempotency]].

## Hình dung trước: thủ kho gửi phiếu vào bộ sổ

Ở ga 1, Kafka là bộ sổ ghi chép của nhà kho: mỗi quyển (partition) chỉ được viết thêm vào dòng cuối. Ga này đứng ở phía người mang phiếu tới, tức thủ kho (producer). Thủ kho phải quyết định bốn chuyện: phiếu này vào quyển nào, mang từng tờ hay cả xấp, chờ ai ký nhận, và nếu không chắc phiếu đã vào sổ thì mang lại có sợ ghi hai lần không.

| Đời thường | Khái niệm |
|---|---|
| Thủ kho nhìn mã đơn trên phiếu để chọn quyển; phiếu của đơn DH-1001 luôn vào cùng một quyển | [[concepts/partition-key\|Partition Key]] |
| Không chạy vào kho cho từng tờ: gom phiếu vào khay của từng quyển, đầy khay hoặc chờ quá 5 ms thì mang đi một lần | [[concepts/producer-batching\|Producer Batching]] |
| Chọn chờ tới đâu mới yên tâm: không chờ ai, chờ người giữ bản chính ký, hay chờ mọi bản chép cùng ghi | [[concepts/producer-acks\|Producer Acks]] |
| Thủ kho có số hiệu, mỗi xấp phiếu đánh số theo từng quyển; người giữ sổ thấy số đã ghi rồi thì chỉ đọc lại số dòng cũ | [[concepts/idempotent-producer\|Idempotent Producer]] |

```mermaid
flowchart TB
  A["Phiếu DH-1001<br/>đã thanh toán"] --> B["Thủ kho xem mã đơn<br/>(key)"]
  B --> C["Khay của quyển 0<br/>(lô)"]
  C --> D["Người giữ quyển 0<br/>ghi vào cuối sổ"]
  D --> E["Bản chép ghi theo<br/>(acks=all chờ bước này)"]
  E --> F["Biên nhận kèm<br/>số dòng (offset)"]
```

## Vấn đề: hàng nghìn đơn mỗi giây, đúng thứ tự, không trùng

Đúng 21:00, dịch vụ đặt hàng phải đẩy hàng nghìn sự kiện mỗi giây vào `orders`. Ba yêu cầu va vào nhau:

1. **Thứ tự theo từng đơn.** Bộ phận trừ kho mà đọc "đã hủy" trước "đã tạo" của cùng một đơn là cộng trừ sai. Ở ga 1 mình đã thấy Kafka chỉ giữ thứ tự *trong một partition*, không giữ giữa các partition.
2. **Nhanh.** Gửi từng bản ghi rồi chờ trả lời thì mỗi bản ghi tốn trọn một round-trip. Hàng nghìn round-trip mỗi giây là nút cổ chai.
3. **Không mất, không trùng.** Mạng chập chờn, producer không nhận được trả lời. Không gửi lại thì có thể mất; gửi lại thì nếu lần đầu thật ra đã ghi, sổ có hai dòng "đã thanh toán" cho cùng một đơn.

Mình từng nghĩ chuyện thứ tự là của consumer, còn producer chỉ việc "bắn" sự kiện đi. Hóa ra gần như mọi quyết định quan trọng nằm ở producer: chọn key là chọn thứ tự, chọn `acks` là chọn độ bền, và bật idempotence là chặn một nguồn trùng ngay tại broker.

## Cơ chế

<figure class="figure-map" style="--ar: 3 / 4">
<div class="frame"><iframe data-archify="../diagrams/kafka-producer/send-path.html" title="Sơ đồ tuần tự: producer chọn partition, gom lô, gửi tới leader, gửi lại bị chặn trùng" loading="lazy"></iframe></div>
<figcaption><span><b>Hình 1.</b> Key quyết định quyển sổ, khay gom phiếu thành lô, và lô gửi lại với cùng producerId và sequence được broker nhận ra là trùng nên chỉ trả lại offset cũ.</span><a href="../diagrams/kafka-producer/send-path.html" target="_blank" rel="noopener">Mở toàn màn hình</a></figcaption>
</figure>

### Partition key: cùng key, cùng quyển sổ

Producer gửi thẳng tới broker đang làm leader của partition, không qua tầng định tuyến nào; nó hỏi metadata của cụm để biết leader ở đâu. Việc chọn partition là của client. Với Java client chính thức bản 4.4 (không đặt `partitioner.class`):

| Bản ghi có gì | Partition được chọn |
|---|---|
| Chỉ định partition | đúng partition đó |
| Có key | băm key: `murmur2(key)` đổi thành số dương, chia lấy dư cho số partition |
| Không có key | "sticky partition": dồn vào một partition cho tới khi ghi được ít nhất `batch.size` byte, rồi mới đổi sang partition khác |

Chọn [[concepts/partition-key|key]] = mã đơn là cách giữ thứ tự cho từng đơn: mọi sự kiện của DH-1001 vào cùng một partition, và trong partition thì thứ tự ghi là thứ tự đọc. Các đơn khác nhau vẫn rải ra nhiều partition để chạy song song. Nhưng hash không hứa chia đều với ít key: ở ví dụ bên dưới bốn đơn chỉ rơi vào hai trong ba partition.

Hai chi tiết dễ quên. Một, **kafkajs khác Java ở trường hợp không key**: `DefaultPartitioner` của kafkajs chia vòng tròn (round-robin) từng bản ghi, không sticky; còn có key thì nó dùng cùng murmur2 nên ra cùng partition với Java client (ví dụ có kiểm chéo). Hai, **thêm partition làm đổi ánh xạ**: `hash % 3` khác `hash % 6`, nên key cũ có thể bắt đầu ghi vào quyển khác. Kafka không chuyển dòng cũ sang quyển mới; sự kiện cũ của đơn ở quyển cũ, sự kiện mới ở quyển mới, và consumer đọc song song hai quyển có thể thấy chúng lệch thứ tự. Muốn đổi số partition của topic có key, hãy làm lúc không có đơn đang dở dang, hoặc tính trước số partition đủ dùng.

```mermaid
flowchart TB
  A["key DH-1004"] --> B["murmur2 → số dương h"]
  B --> C["3 partition:<br/>h % 3 = 2"]
  B --> D["6 partition:<br/>h % 6 = 5"]
  C ~~~ E["Sự kiện cũ ở p2"]
  D ~~~ F["Sự kiện mới ở p5"]
```

### Gom lô: batch.size, linger.ms và nén

[[concepts/producer-batching|Batching]] là "động cơ" hiệu năng chính của Kafka theo tài liệu thiết kế: producer tích bản ghi trong bộ nhớ theo từng partition, gửi lô lớn trong một request; broker ghi tuần tự cả lô và giữ nguyên định dạng lô trên đĩa. Các cấu hình của Java client (giá trị mặc định bản 4.4):

| Cấu hình | Mặc định | Ý nghĩa |
|---|---|---|
| `batch.size` | 16384 byte | trần kích thước một lô cho một partition; 0 là tắt gom lô |
| `linger.ms` | 5 | chờ tối đa bấy nhiêu ms để lô đầy thêm; đổi từ 0 lên 5 ở Kafka 4.0 |
| `compression.type` | none | none, gzip, snappy, lz4, zstd; nén cả lô, lô càng lớn nén càng tốt |
| `buffer.memory` | 33554432 byte | tổng bộ nhớ chờ gửi; đầy thì `send()` bị chặn tối đa `max.block.ms` |

Lô được gửi khi đủ `batch.size` hoặc khi hết `linger.ms`, cái nào tới trước. Lý do 4.0 đổi `linger.ms` mặc định từ 0 lên 5: lô lớn hơn thường cho độ trễ tương đương hoặc thấp hơn dù phải chờ thêm. Lô nén được broker giữ nguyên dạng nén trên đĩa và gửi nguyên dạng nén cho consumer.

kafkajs không có khay gom kiểu `linger.ms`: một lần gọi `send()` (hoặc `sendBatch()`) với nhiều bản ghi là một lô, được chia theo partition và gom theo broker. Muốn hưởng batching với kafkajs thì phải tự gom ở tầng ứng dụng.

### acks: chờ tới đâu mới coi là gửi xong

[[concepts/producer-acks|`acks`]] là số xác nhận producer đòi trước khi coi một request là xong:

| `acks` | Producer chờ | Rủi ro |
|---|---|---|
| `0` | không chờ gì; bản ghi vào buffer socket là xong | broker có thể chưa nhận; retry vô tác dụng; offset trả về luôn là -1 |
| `1` | leader ghi vào log của nó | leader chết ngay sau khi trả lời, trước khi follower chép, là mất |
| `all` (= `-1`) | mọi bản sao đang trong ISR đã nhận | mạnh nhất: không mất khi còn ít nhất một bản sao ISR sống |

`all` là mặc định của Java client (từ Kafka 3.0, cùng lúc bật idempotence mặc định), và `send()` của kafkajs cũng mặc định `acks: -1`. Có một điểm lạ: "all" là *mọi bản sao đang trong ISR*, không phải mọi bản sao được gán. Nếu ISR teo còn một mình leader thì `acks=all` cũng chỉ là một bản. Topic có cấu hình [[concepts/min-insync-replicas|min.insync.replicas]] (mặc định 1; cụm lab đặt 2) để chặn chuyện đó: với `acks=all`, ISR ít hơn con số này thì broker từ chối ghi bằng lỗi `NOT_ENOUGH_REPLICAS`. [[posts/2026-12-13-kafka-replication|Ga 3]] dừng một broker thật để xem.

Một điều mình hiểu sai lúc đầu: `acks` không quyết định lúc consumer *thấy* bản ghi. Dù `acks` là gì, consumer chỉ đọc được bản ghi khi nó đã được chép tới mọi bản sao trong ISR (ga 3 gọi mốc đó là [[concepts/high-watermark|high watermark]]). `acks` chỉ quyết định producer chờ bao lâu trước khi yên tâm.

So với RabbitMQ: `acks` là họ hàng của [[posts/2026-11-21-rabbitmq-ack-confirm|publisher confirm]], cũng là "biên nhận cho người gửi". Khác ở chỗ Kafka hỏi bạn muốn chờ *bao nhiêu bản* ngay trên từng request.

### Idempotent producer: gửi lại mà không thành hai dòng

Producer không nhận được trả lời thì không biết lỗi xảy ra trước hay sau khi bản ghi được commit. Trước Kafka 0.11, lựa chọn duy nhất là gửi lại, và đó là [[concepts/at-least-once-delivery|at-least-once]]: có thể trùng. Từ 0.11 có [[concepts/idempotent-producer|idempotent producer]]:

1. Lúc khởi động, producer xin broker một **producerId** (kèm một epoch).
2. Mỗi lô gửi tới một partition mang **sequence number** tăng dần, đếm riêng cho từng partition.
3. Broker nhớ vài lô gần nhất của từng producerId trên từng partition. Lô tới có số đã thấy: broker không ghi thêm, trả lại offset của lần ghi trước. Lô nhảy cóc số: broker từ chối (`OUT_OF_ORDER_SEQUENCE_NUMBER`) thay vì ghi lệch thứ tự.

Điều kiện đi kèm: `acks=all`, `retries > 0` (mặc định 2147483647, giới hạn thật là `delivery.timeout.ms` = 2 phút), và `max.in.flight.requests.per.connection ≤ 5` (mặc định 5), vì broker chỉ giữ tối đa 5 lô gần nhất cho mỗi producer. Với các điều kiện đó, thứ tự được giữ ngay cả khi có retry. Ngược lại, tắt idempotence mà vẫn để nhiều request bay song song thì một lô thất bại rồi gửi lại có thể đứng *sau* lô kế tiếp: lệch thứ tự.

`enable.idempotence` mặc định `true` từ Kafka 3.0, nhưng có một cái bẫy: nếu bạn đặt cấu hình xung đột (ví dụ `acks=1`) mà không bật idempotence tường minh, Java client **lặng lẽ tắt** nó. Bật tường minh mà xung đột thì client báo `ConfigException`. kafkajs thì ngược lại: `idempotent` mặc định `false`, phải tự bật.

Phạm vi của nó hẹp hơn tên gọi. Idempotent producer chỉ chặn trùng sinh ra từ **retry bên trong một phiên producer**. Producer khởi động lại là xin producerId mới, nên ứng dụng tự gửi lại sự kiện cũ sẽ thành dòng mới; dịch vụ đặt hàng gọi `send()` hai lần cho cùng một đơn (vì người mua bấm hai lần, hoặc vì request HTTP được thử lại) cũng thành hai dòng với hai sequence khác nhau. Trùng do consumer đọc lại sau khi chết vẫn là việc của [[concepts/idempotent-consumer|idempotent consumer]], như [[posts/2026-11-21-rabbitmq-delivery-guarantees|ga 5 của tuyến RabbitMQ]]. Muốn giữ danh tính qua các lần khởi động lại thì cần `transactional.id`, chuyện của [[posts/2026-12-13-kafka-exactly-once|ga 5]].

## Ví dụ chạy được

Chạy trên một cụm 3 broker Kafka 4.4.0 dựng bằng [cluster.sh](../code/kafka-log/cluster.sh) (ga 1 giải thích từng bước):

```bash
# tải Kafka 4.4.0 từ https://kafka.apache.org/downloads, giải nén, đặt KAFKA_HOME
bash cluster.sh main 19091 up
npm i kafkajs@2.2.4
node producer-demo.ts
bash inspect-log.sh   # đọc file log trên đĩa broker bằng CLI chính thức
```

[Tải script](../code/kafka-producer/producer-demo.ts) và [inspect-log.sh](../code/kafka-producer/inspect-log.sh). Script tự xóa rồi tạo lại các topic `kfk2-*`, nên chạy lại bao nhiêu lần cũng được.

### Ba phần của producer-demo.ts

Phần (a) gửi 12 sự kiện của bốn đơn, xen kẽ nhau, key là mã đơn, rồi đọc lại từ đầu và kiểm từng đơn. Sau đó tăng topic lên 6 partition và gửi thêm một sự kiện cho mỗi đơn. Phần (b) gửi 500 bản ghi hai cách và đếm request Produce thật sự đi ra. Phần (c) giả lập mất phản hồi: request đầu tới broker và được ghi, nhưng client coi như không nhận được trả lời và gửi lại **đúng request đó**, cùng producerId và sequence. Việc chặn trùng là broker thật làm; mình chỉ chen vào chỗ client nhận phản hồi.

```ts
const events = steps.flatMap((step) => ids.map((id) => ({ key: id, value: step }))); // các đơn xen kẽ nhau
const res = await producer.send({ topic: ORDERS, messages: events }); // acks mặc định -1 (all)
// ... đọc lại từ đầu, gom theo key, kiểm một partition và đúng thứ tự
await admin.createPartitions({ topicPartitions: [{ topic: ORDERS, count: 6 }] });

for (const m of msgs) await producer.send({ topic: BENCH, messages: [m] }); // chờ ack từng bản ghi
await producer.send({ topic: BENCH, messages: msgs }); // một lần gửi, kafkajs gom theo partition
await producer.send({ topic: BENCH, messages: msgs, compression: CompressionTypes.GZIP });

Broker.prototype.produce = async function (req: any) {
  if (replays > 0) { replays--; const lost = await realProduce.call(this, req); // lần 1: đã ghi, phản hồi "mất"
    // ...
  }
  return realProduce.call(this, req); // lần 2: gửi lại y hệt
};
const p = kafka.producer({ idempotent, createPartitioner: Partitioners.DefaultPartitioner });
```

```text
$ node producer-demo.ts
(a) 4 đơn, 12 sự kiện gửi trong một lần, mỗi partition một lô: p2 từ offset 0, p0 từ offset 0
    DH-1001 -> partition 0: da-tao@0 da-thanh-toan@2 da-giao@4
    DH-1002 -> partition 2: da-tao@0 da-thanh-toan@2 da-giao@4
    DH-1003 -> partition 0: da-tao@1 da-thanh-toan@3 da-giao@5
    DH-1004 -> partition 2: da-tao@1 da-thanh-toan@3 da-giao@5
    sau khi tăng lên 6 partition, key đổi chỗ: DH-1004: 2 -> 5
(b) 500 bản ghi, từng cái: 500 request, 1917 ms | cả lô: 3 request, 14 ms
    byte gửi đi cho cả lô: không nén 30668, gzip 4541
    lần gửi 1: broker ghi ở offset 0, phản hồi bị mất
(c) idempotent=false: lần gửi 2 nhận offset 1, topic có 2 bản ghi
    lần gửi 1: broker ghi ở offset 0, phản hồi bị mất
(c) idempotent=true: lần gửi 2 nhận offset 0, topic có 1 bản ghi
Kiểm tra: 14/14 đúng
```

Đọc kết quả:

- **(a)** Mỗi đơn nằm trọn trong một partition, ba sự kiện đúng thứ tự offset tăng dần, dù khi gửi chúng xen kẽ với đơn khác. Partition 1 không nhận gì: bốn key là quá ít để hash chia đều. Tăng lên 6 partition thì DH-1004 nhảy từ quyển 2 sang quyển 5, đúng như hình trên.
- **(b)** Gửi từng cái tốn 500 request; gửi cả lô chỉ 3 request, mỗi broker leader một request. Thời gian là của máy lab (4 vCPU, ba broker cùng một máy, mạng localhost), không đại diện cho production; con số đáng tin hơn là số request. Gzip làm cả lô từ 30668 byte xuống 4541 byte vì 500 bản ghi JSON giống nhau gần hết.
- **(c)** Producer thường: lần gửi lại được ghi thành dòng thứ hai (offset 1), sổ có hai dòng "đã thanh toán". Producer idempotent: lần gửi lại nhận về **offset 0**, chính offset của lần ghi đầu, và topic chỉ có 1 bản ghi.

### Soi file log trên đĩa

`kafka-dump-log.sh` đọc thẳng file segment của broker và in phần đầu của từng lô. [inspect-log.sh](../code/kafka-producer/inspect-log.sh) còn gửi bốn key bằng `kafka-console-producer` (Java client) để so với kafkajs:

```text
$ bash inspect-log.sh
Java client, key -> partition: DH-1001:0 DH-1002:2 DH-1003:0 DH-1004:2
  khớp với kafkajs (cùng murmur2)
kfk2-retry-plain:
  lô từ offset 0: 1 bản ghi, producerId -1, epoch 0, baseSequence 0
    offset 0: key DH-2001, value da-thanh-toan
  lô từ offset 1: 1 bản ghi, producerId -1, epoch 0, baseSequence 0
    offset 1: key DH-2001, value da-thanh-toan
kfk2-retry-idem:
  lô từ offset 0: 1 bản ghi, producerId 6, epoch 0, baseSequence 0
    offset 0: key DH-2001, value da-thanh-toan
```

Topic của producer thường có hai lô giống hệt nhau, `producerId -1` nghĩa là producer không có danh tính nên broker không có gì để so. Topic của producer idempotent có đúng một lô, mang producerId do broker cấp (số này đổi mỗi lần chạy) và sequence 0. Đây là bằng chứng trên đĩa, không phải con số client tự báo.

## Hiểu lầm và bẫy hay gặp

### "Kafka giữ thứ tự cho mọi sự kiện của topic"

Chỉ trong một partition. Sự kiện của một đơn mà không có key (hoặc key thay đổi giữa các sự kiện) có thể rơi vào ba quyển khác nhau, và consumer đọc ba quyển song song sẽ thấy lẫn lộn. Cách đúng: chọn key theo đơn vị cần giữ thứ tự (mã đơn), giữ nguyên key đó cho mọi sự kiện của nó.

### "Cần thêm sức thì cứ thêm partition"

Với topic có key, thêm partition đổi `hash % n`, key cũ có thể sang quyển mới trong khi dòng cũ vẫn ở quyển cũ. Ví dụ trên DH-1004 đổi từ 2 sang 5. Cách đúng: tính số partition dư ra từ đầu, hoặc đổi số partition có kế hoạch, lúc các đơn đang dở đã xong.

### "acks=all nghĩa là cả 3 bản sao đã ghi"

"All" là mọi bản sao *đang trong ISR*. ISR co còn 1 thì `acks=all` vẫn thành công với 1 bản. Cách đúng: đi kèm `min.insync.replicas` (thường là 2 khi có 3 bản sao) để broker từ chối ghi khi không đủ bản sao; ga 3 thử thật.

### "Đã bật idempotent producer thì consumer khỏi lo trùng"

Idempotent producer chỉ chặn trùng do retry trong một phiên producer. Producer khởi động lại, ứng dụng gửi lại sự kiện cũ, hay consumer xử lý lại sau khi chết đều vẫn tạo trùng ở phía xử lý. Cách đúng: vẫn làm [[concepts/idempotent-consumer|idempotent consumer]] với mã sự kiện do người tạo sinh ra; và đừng đặt `acks=1` cho "nhanh" vì Java client sẽ lặng lẽ tắt idempotence.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao chọn key là mã đơn mà không phải mã người mua hay để trống?
> Đơn vị cần giữ thứ tự là một đơn: "đã tạo" phải trước "đã thanh toán" và "đã hủy". Cùng key thì cùng partition, cùng partition thì đúng thứ tự. Để trống thì Java client dồn theo lô (sticky), kafkajs chia vòng tròn, sự kiện của một đơn rải ra nhiều partition. Key là mã người mua cũng giữ thứ tự, nhưng một người mua nhiều đơn sẽ làm partition lệch tải hơn.

> [!question]- Topic `orders` đang có 3 partition, đội vận hành tăng lên 6 lúc 21:05. Bộ phận trừ kho thấy "đã hủy" của một đơn tới trước "đã tạo". Chuyện gì đã xảy ra?
> `murmur2(key) % 6` khác `% 3` với một số key, nên sự kiện mới của đơn đó vào partition mới trong khi sự kiện cũ vẫn ở partition cũ. Hai partition được đọc song song (có thể bởi hai consumer khác nhau), nên không có thứ tự giữa chúng. Ví dụ trong bài: DH-1004 từ 2 sang 5.

> [!question]- Tăng `linger.ms` từ 5 lên 50 được gì và mất gì?
> Được lô lớn hơn: ít request hơn, nén tốt hơn, broker ghi tuần tự hơn. Mất: khi tải thấp, một bản ghi có thể phải chờ tới 50 ms mới được gửi. Khi tải cao lô thường đầy `batch.size` trước nên linger ít khi là giới hạn.

> [!question]- Với `acks=1`, kể một tình huống producer nhận "thành công" nhưng bản ghi vẫn mất.
> Leader ghi vào log của nó và trả lời ngay, rồi chết trước khi follower nào kịp chép. Một follower lên làm leader mới mà không có bản ghi đó. Với `acks=all` và `min.insync.replicas=2`, producer chỉ nhận thành công khi ít nhất hai bản đã có.

> [!question]- Trong ví dụ (c), vì sao producer idempotent nhận về offset 0 ở lần gửi thứ hai?
> Lần gửi lại mang cùng producerId, cùng epoch và cùng sequence 0 cho partition đó. Broker nhận ra lô này nằm trong các lô gần nhất đã ghi của producer, nên không ghi thêm mà trả lại kết quả của lần ghi đầu: offset 0.

> [!question]- Dịch vụ đặt hàng bị khởi động lại giữa chừng và gửi lại 200 sự kiện cuối từ database. Idempotent producer có chặn được bản trùng không?
> Không. Producer mới xin producerId mới, sequence bắt đầu lại, broker coi đó là dữ liệu mới. Cần idempotent consumer (mã sự kiện ổn định), hoặc producer có `transactional.id` để giữ danh tính qua lần khởi động lại (ga 5).

Xem lại thứ tự học ở [[series/kafka|tuyến Kafka]].

## Tham khảo

- [Apache Kafka 4.4 documentation: The Producer](https://kafka.apache.org/documentation/#theproducer) (load balancing, asynchronous send)
- [Apache Kafka 4.4 documentation: Message Delivery Semantics](https://kafka.apache.org/documentation/#semantics) (idempotent producer từ 0.11)
- [Apache Kafka 4.4 documentation: Replication, Availability and Durability Guarantees](https://kafka.apache.org/documentation/#design_ha) (`acks`, `min.insync.replicas`)
- [Apache Kafka 4.4 documentation: Producer Configs](https://kafka.apache.org/documentation/#producerconfigs) (`acks`, `batch.size`, `linger.ms`, `compression.type`, `enable.idempotence`, `max.in.flight.requests.per.connection`, `partitioner.class`)
- [Apache Kafka 4.4 documentation: Upgrade notes 4.0](https://kafka.apache.org/documentation/#upgrade) (`linger.ms` mặc định 5, idempotence không còn tự lùi khi in-flight > 5)
- Mã nguồn kafkajs 2.2.4 trong `node_modules/kafkajs/src/producer/` (`partitioners/default`, `index.js`, `messageProducer.js`): partitioner murmur2 tương thích Java, `idempotent` mặc định `false`, `acks` mặc định `-1`
