---
title: "Exactly-once trong Kafka: transaction, transactional.id và read_committed"
description: "Dịch vụ tính tiền đọc một topic, ghi sang topic khác rồi chốt offset; ga này chỉ ra vì sao chết giữa chừng sinh bản trùng, và cách transaction của Kafka gói cả ba bước thành một để chạy lại không trùng, trong phạm vi Kafka."
date: 2026-12-13
tags: ["kafka", "messaging", "transactions", "reliability"]
type: learn
level: advanced
series: kafka
part: 5
draft: false
sources:
  - https://kafka.apache.org/documentation/#semantics
  - https://kafka.apache.org/documentation/#usingtransactions
  - https://kafka.apache.org/documentation/#transaction_protocol
  - https://kafka.apache.org/documentation/#consumerconfigs_isolation.level
  - https://kafka.apache.org/documentation/#producerconfigs_transactional.id
  - https://kafka.apache.org/documentation/#messageformat
  - https://kafka.apache.org/documentation/#protocol_error_codes
---

> [!tldr] Đọc nhanh
> - Một [[concepts/kafka-transaction|Kafka transaction]] gói nhiều lần ghi vào nhiều partition **cộng** việc chốt offset của consumer thành một đơn vị: cùng có hiệu lực hoặc cùng bị bỏ. Kết quả có hiệu lực nhờ một dòng **marker** COMMIT hoặc ABORT được ghi vào cuối mỗi partition.
> - [[concepts/transactional-id|Transactional ID]] là tên cố định của một producer qua mọi lần khởi động lại. Mỗi lần khởi tạo, epoch tăng một, transaction dở của bản cũ bị abort và bản cũ còn sống (zombie) bị chặn.
> - [[concepts/consumer-isolation-level|Consumer isolation level]] quyết định ai thấy gì: `read_committed` chỉ thấy transaction đã commit và dừng ở last stable offset (LSO); `read_uncommitted` thấy cả bản ghi đã abort. Consumer Java mặc định là `read_uncommitted`.
> - [[concepts/consume-transform-produce|Consume-transform-produce]] là vòng đọc, xử lý, ghi trong Kafka với offset gửi kèm transaction. Exactly-once chỉ đúng **trong phạm vi Kafka**: email, cổng thanh toán, database bên ngoài vẫn cần [[concepts/idempotent-consumer|consumer idempotent]] hoặc [[concepts/transactional-outbox|outbox]].

> [!info] Bối cảnh
> Ga 5 của **tuyến Kafka**. Ví dụ xuyên suốt là **flash-sale**: trang bán hàng giảm giá giờ vàng, đúng 21:00 mở bán, hàng nghìn người tranh vài trăm suất. Mỗi đơn đặt thành công sinh một sự kiện "đơn đã tạo" trong topic `orders`, và nhiều bộ phận đọc dòng sự kiện đó theo nhịp riêng. Ga này theo **dịch vụ tính tiền**: đọc "đơn đã tạo", ghi "đơn đã tính tiền" sang topic khác. Kafka không có trong code thật của dự án, đây là thiết kế giả định để học. Bạn không cần biết framework hay repo nào, chỉ cần đọc được TypeScript cơ bản.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Topic, partition, offset, bản ghi (record)**: xem [[posts/2026-12-13-kafka-log|ga 1]].
> - **Idempotent producer, producer id, sequence number**: producer được broker cấp một mã và đánh số từng bản ghi để gửi lại không sinh bản trùng. Xem [[concepts/idempotent-producer|Idempotent Producer]] ở [[posts/2026-12-13-kafka-producer|ga 2]].
> - **High watermark**: offset mà mọi bản sao đồng bộ đã có, consumer chỉ đọc tới đó. Xem [[concepts/high-watermark|High Watermark]] ở [[posts/2026-12-13-kafka-replication|ga 3]].
> - **Consumer group, committed offset, rebalance**: xem [[posts/2026-12-13-kafka-consumer-groups|ga 4]].
> - **Coordinator**: một broker được giao giữ sổ cho một việc chung. Ga 4 có group coordinator; ga này có transaction coordinator.
> - **Topic nội bộ**: topic Kafka tự tạo để lưu trạng thái của chính nó, tên bắt đầu bằng `__` (`__consumer_offsets`, `__transaction_state`).
> - **Epoch**: số thế hệ, tăng mỗi lần khởi tạo lại; bên nào mang số nhỏ hơn là bản cũ.
> - **Zombie**: một bản của dịch vụ bị coi là đã chết (treo lâu, mất mạng) nhưng thật ra vẫn chạy và có thể ghi tiếp.
> - **Tác dụng phụ (side effect)**: việc chạm ra ngoài Kafka, như gửi email hay trừ tiền thẻ.

## Hình dung trước: dấu duyệt ở cuối sổ

Vẫn là bộ sổ ghi chép của nhà kho. Nhân viên tính tiền đọc phiếu ở **sổ đơn đã tạo**, chép kết quả sang **sổ đơn đã tính tiền**, rồi dời **tờ đánh dấu trang** của mình trên sổ đơn đã tạo. Ba việc ở ba chỗ khác nhau. Nhà kho này có thêm một luật: mọi dòng viết trong một "lượt làm" đều là dòng **nháp**, cho tới khi **thủ kho** đóng dấu DUYỆT hoặc HỦY ở cuối mọi quyển đã viết.

| Đời thường | Khái niệm |
|---|---|
| Một lượt làm: viết nháp ở nhiều quyển và dời tờ đánh dấu, rồi thủ kho đóng một dấu DUYỆT hay HỦY cho cả lượt | [[concepts/kafka-transaction\|Kafka Transaction]] |
| Thẻ ca trực ghi tên cố định "tính tiền số 0"; mỗi lần vào ca thủ kho ghi thêm số lượt, ai cầm số lượt cũ bị đuổi | [[concepts/transactional-id\|Transactional ID]] |
| Người đọc cẩn thận chỉ đọc dòng đã có dấu DUYỆT và dừng ở dòng nháp đầu tiên chưa có dấu; người đọc ẩu đọc cả nháp lẫn dòng bị HỦY | [[concepts/consumer-isolation-level\|Consumer Isolation Level]] |
| Đọc phiếu ở quyển này, chép kết quả sang quyển kia, dời tờ đánh dấu, tất cả trong một lượt | [[concepts/consume-transform-produce\|Consume-Transform-Produce]] |

```mermaid
flowchart TB
    A["Đọc 3 phiếu ở<br/>sổ đơn đã tạo"] --> B["Viết nháp 3 dòng ở<br/>sổ đã tính tiền"]
    B --> C["Viết nháp: dời tờ<br/>đánh dấu tới dòng 3"]
    C --> D["Thủ kho đóng dấu DUYỆT<br/>ở cuối cả hai sổ"]
    D --> E["Người đọc cẩn thận<br/>giờ mới thấy 3 dòng"]
    C -.->|"chết trước khi<br/>xin dấu"| F["Ca sau trình thẻ,<br/>thủ kho đóng dấu HỦY"]
    F --> G["Đọc lại từ tờ<br/>đánh dấu cũ"]
```

Điểm mấu chốt của hình ảnh này: thủ kho không bao giờ tẩy dòng nào. Dòng nháp bị HỦY vẫn nằm trong sổ, chỉ là người đọc cẩn thận bỏ qua nó.

## Vấn đề: chết giữa ba bước

Dịch vụ tính tiền làm ba bước cho mỗi lô đơn: đọc từ `orders`, ghi "đơn đã tính tiền" vào topic `charged`, rồi commit offset để lần sau đọc tiếp. Ở [[posts/2026-12-13-kafka-consumer-groups|ga 4]], mình commit offset sau khi xử lý xong. Nhưng thử cho process chết ở giữa:

- **Ghi xong `charged`, chết trước khi commit offset.** Bản khởi động lại đọc lại từ offset cũ và ghi lần hai. Bộ phận đối soát thấy một đơn bị tính tiền hai lần.
- **Commit offset trước, chết trước khi ghi.** Lần sau đọc từ offset mới, đơn đó không bao giờ được tính tiền. Mất.

Idempotent producer ở ga 2 không cứu được: nó chống trùng khi *cùng một producer* gửi lại *cùng một lô*. Bản khởi động lại là một lần gửi mới, với dữ liệu mới, nên broker coi là bản ghi mới.

Ở [[posts/2026-11-21-rabbitmq-delivery-guarantees|ga 5 tuyến RabbitMQ]], mình đã kết luận không có [[concepts/exactly-once-delivery|exactly-once]] thật: xử lý và ack nằm ở hai hệ thống khác nhau, không transaction nào bao cả hai. Mình từng nghĩ Kafka quảng cáo exactly-once là "nói quá". Hóa ra lời giải của Kafka nằm đúng ở chỗ đó: khi **cả đầu vào, đầu ra lẫn offset đều nằm trong Kafka**, ba thứ là ba lần ghi vào log của cùng một cụm, và một transaction *có thể* bao cả ba. Tài liệu Kafka nói rõ: offset của consumer được lưu như một bản ghi trong topic nội bộ, nên có thể ghi nó trong cùng transaction với topic đầu ra.

Ranh giới cũng rõ như vậy. Nếu bước "xử lý" là gửi email xác nhận, gọi cổng thanh toán, hay ghi vào Postgres, thì việc đó nằm ngoài Kafka và abort transaction không thu hồi được nó. Tài liệu viết: exactly-once tới các hệ thống đích khác "thường cần sự hợp tác của hệ thống đó". Với flash-sale, phần đó vẫn là [[concepts/idempotent-consumer|consumer idempotent]] với sổ "đã xử lý", hoặc [[concepts/transactional-outbox|transactional outbox]] ở phía gửi.

## Cơ chế

<figure class="figure-map" style="--ar: 3 / 4">
<div class="frame"><iframe data-archify="../diagrams/kafka-exactly-once/txn.html" title="Sơ đồ tuần tự: một transaction đọc, ghi và chốt offset" loading="lazy"></iframe></div>
<figcaption><span><b>Hình 1.</b> Ba đơn đầu ra và offset đầu vào được ghi như dòng nháp; chỉ khi coordinator ghi marker COMMIT vào cuối cả hai sổ thì consumer read_committed mới thấy đơn và group mới có offset mới.</span><a href="../diagrams/kafka-exactly-once/txn.html" target="_blank" rel="noopener">Mở toàn màn hình</a></figcaption>
</figure>

### Transaction: dòng nháp và marker

Tài liệu Kafka nhấn mạnh một điều làm mình bất ngờ: trong Kafka, **chỉ producer là có transaction**. Consumer không tham gia; producer làm hộ việc cập nhật vị trí của consumer (cái mà tài liệu gọi là "committed offset", và tự nhận là tên gây rối). Trình tự trong sơ đồ:

| Bước | Ai làm | Ghi vào đâu |
|---|---|---|
| Khởi tạo | producer hỏi **transaction coordinator** | `__transaction_state`: producer id, epoch |
| Ghi dữ liệu | producer | partition đích, bản ghi mang cờ transactional |
| Gửi kèm offset (sendOffsets) | producer | `__consumer_offsets`, chưa có hiệu lực |
| Commit hoặc abort | producer báo coordinator | `__transaction_state` ghi kết quả |
| Ghi marker | coordinator | một dòng COMMIT hoặc ABORT ở cuối **mọi** partition đã chạm |

Coordinator là một broker giữ sổ cho một nhóm transactional.id, và sổ đó là topic nội bộ `__transaction_state`. Trên cụm lab, topic này có 50 partition, 3 bản sao, `min.insync.replicas=2`, khớp mặc định trong tài liệu cấu hình broker (`transaction.state.log.num.partitions` = 50, `replication.factor` = 3, `min.isr` = 2).

Marker là một **control record**: định dạng bản ghi của Kafka dành riêng loại 0 là ABORT, loại 1 là COMMIT, và nói rõ control record không được trả cho ứng dụng. Nó vẫn chiếm một offset. Vì vậy sau một transaction 2 bản ghi, offset kế tiếp tăng 3 chứ không phải 2. Ví dụ bên dưới đo được đúng điều này.

Nếu producer không commit cũng không abort, coordinator tự abort sau `transaction.timeout.ms` (mặc định 60 000 ms ở producer Java, kafkajs cũng mặc định 60 000; broker chặn trên bằng `transaction.max.timeout.ms`, mặc định 15 phút).

### Transactional ID, epoch và zombie fencing

`transactional.id` là tên do mình đặt, **giữ nguyên qua mọi lần khởi động lại** của cùng một vai. Tài liệu nói nó cho phép client "bảo đảm các transaction dùng cùng TransactionalId đã hoàn tất trước khi bắt đầu transaction mới", và một bản khởi động lại sẽ khiến transaction đang dở của bản trước bị abort. Đặt `transactional.id` cũng ngầm bật idempotence.

Cơ chế chặn nằm ở **epoch**. Mỗi lần một producer khởi tạo với id đó (InitProducerId), coordinator tăng epoch. Bản ghi nào mang epoch cũ hơn bị broker từ chối. Chuyện này quan trọng vì "đã chết" thường chỉ là "không trả lời đủ lâu": một bản treo 30 giây vì GC hay mất mạng, bị thay bằng bản mới, rồi tỉnh dậy và ghi tiếp. Nếu bản cũ dùng id khác, không ai chặn nó. Cùng id thì nó nhận lỗi epoch và không ghi được gì thêm.

Từ Kafka 4.0, broker còn có **giao thức transaction phiên bản 2** (KIP-890, cờ tính năng `transaction.version=2`, tự bật khi nâng cấp lên 4.0 hoàn tất). Với producer client 4.0 trở lên, epoch tăng ở **mọi** transaction, để bản ghi trùng của transaction trước không lọt vào transaction sau. Cụm lab của mình có `transaction.version` = 2, nhưng kafkajs 2.2.4 nói giao thức cũ: log bên dưới cho thấy ba transaction liên tiếp của cùng producer mang cùng một epoch.

### Isolation level và last stable offset

Phía đọc chọn bằng `isolation.level`:

| | `read_uncommitted` | `read_committed` |
|---|---|---|
| Bản ghi không thuộc transaction | thấy | thấy |
| Transaction đã commit | thấy | thấy |
| Transaction đã abort | **thấy** | bỏ qua |
| Transaction còn mở | thấy | chờ, dừng ở LSO |
| Mặc định | consumer Java (Kafka 4.4) | consumer kafkajs |

**Last stable offset (LSO)** là ranh giới đọc của `read_committed`: tài liệu cấu hình mô tả nó là "nhỏ hơn một so với offset của transaction mở đầu tiên". Khi hỏi offset cuối theo `read_committed`, broker trả về chính offset của bản ghi mở đầu tiên đó (giống cách high watermark là offset *kế tiếp*), nên trong lab mình đọc được số 6, đúng offset của `o-1`. Vì consumer luôn trả bản ghi theo thứ tự offset, một transaction mở lâu làm **mọi** bản ghi phía sau nó bị giữ lại, kể cả bản ghi không liên quan. Consumer `read_committed` không đọc được tới high watermark khi còn transaction dở.

### Consume-transform-produce

Ghép ba mảnh lại, tài liệu Kafka nêu ba điều kiện cho vòng đọc-xử lý-ghi:

1. Consumer group bảo đảm mỗi partition chỉ một consumer xử lý ([[concepts/partition-assignment|partition assignment]] ở ga 4).
2. Producer dùng transaction để mọi bản ghi đầu ra **và** offset của consumer được ghi nguyên tử.
3. Nên dùng một producer cho mỗi consumer, để transaction đi cùng rebalance cho gọn.

Thêm hai cấu hình: consumer đặt `isolation.level=read_committed` và tắt tự commit (`enable.auto.commit=false`), vì offset giờ do transaction commit. Khi abort, ứng dụng phải tự đưa vị trí đọc về offset đã chốt (tài liệu gợi ý cách đơn giản nhất là bỏ producer và consumer cũ, tạo lại, để group đọc lại committed offset).

## Ví dụ chạy được

Chạy trên cụm 3 broker dựng bằng [cluster.sh](../code/kafka-log/cluster.sh) (cách dựng ở [[posts/2026-12-13-kafka-log|ga 1]]):

```bash
# tải Kafka 4.4.0 từ https://kafka.apache.org/downloads, giải nén, đặt KAFKA_HOME
bash cluster.sh main 19091 up
npm i kafkajs@2.2.4
node eos.ts
bash txn-state.sh
```

[Tải script](../code/kafka-exactly-once/eos.ts) tạo ba topic một partition, mỗi topic 3 bản sao, rồi chạy ba phần. Phần (a): một transaction commit, một abort, một còn mở; hai consumer đọc với hai isolation level khác nhau.

```ts
const t2 = await p.transaction();
await t2.send({ topic: DEMO, messages: [{ value: 'a-1' }, { value: 'a-2' }] });
await t2.abort();
const t3 = await p.transaction();
await t3.send({ topic: DEMO, messages: [{ value: 'o-1' }] }); // chưa commit, chưa abort
const committedView = await readAll(DEMO, false);
const uncommittedView = await readAll(DEMO, true);
const [{ high: lso }] = await admin.fetchTopicOffsets(DEMO); // kafkajs hỏi offset theo read_committed: ra LSO
```

Phần (b): hai producer cùng `transactionalId`. Phần (c) là dịch vụ tính tiền: mỗi lô là một transaction gồm các đơn đã tính tiền và offset đọc. Lần 1 "chết" sau khi ghi 3 đơn, không commit cũng không abort; lần 2 khởi động với cùng id.

```ts
eachBatch: async ({ batch }) => {
  const msgs = crashAfter === null ? batch.messages : batch.messages.slice(0, crashAfter);
  const tx = await producer.transaction();
  for (const m of msgs) {
    const order = JSON.parse(String(m.value));
    await tx.send({ topic: CHARGED, messages: [{ key: m.key, value: JSON.stringify({ ...order, da_tinh: true }) }] });
  }
  const next = String(Number(msgs[msgs.length - 1].offset) + 1);
  await tx.sendOffsets({ consumerGroupId: GROUP, topics: [{ topic: ORDERS, partitions: [{ partition: 0, offset: next }] }] });
  // ...
  if (crashAfter !== null) { stop = true; return; } // "chết" trước commit: transaction bỏ dở
  await tx.commit();
```

```text
$ node eos.ts
(a) t3 đang mở. read_committed thấy: c-1 c-2 | LSO = 6
(a) read_uncommitted thấy: c-1 c-2 a-1 a-2 o-1
(a) t3 commit xong. read_committed thấy: c-1 c-2 o-1 | offset kế tiếp = 8
(b) producer cũ send tiếp -> KafkaJSProtocolError INVALID_PRODUCER_EPOCH
(b) read_committed thấy: moi-1
(c) lần 1: ghi 3 đơn đã tính tiền rồi chết trước commit
(c) lần 2: đọc lại từ offset đã chốt, xử lý 6 đơn và commit
(c) read_committed ở kfk5-charged: D-1 D-2 D-3 D-4 D-5 D-6
(c) read_uncommitted thấy 9 bản ghi, offset đã chốt của kfk5-billing = 6
Kiểm tra: 10/10 đúng
```

Đọc từng dòng:

- **(a)** Khi t3 còn mở, `read_committed` dừng ở LSO = 6, đúng offset của `o-1`; nó không thấy `a-1`, `a-2` đã abort. `read_uncommitted` thấy cả năm. Commit t3 xong, `o-1` hiện ra, và offset kế tiếp là 8: 5 bản ghi cộng 3 marker.
- **(b)** Producer mới cùng id khởi tạo, transaction dở của producer cũ bị abort. Producer cũ ghi tiếp thì broker trả mã lỗi 47 `INVALID_PRODUCER_EPOCH` ("ghi với epoch cũ"). Bảng mã lỗi của Kafka còn có mã 90 `PRODUCER_FENCED` cho đúng tình huống này ở phiên bản giao thức mới hơn; mình chỉ chạy kafkajs nên chỉ thấy mã 47.
- **(c)** Lần 1 đã ghi 3 đơn và gửi kèm offset 3, nhưng không commit. Lần 2 dùng lại `kfk5-billing-0`: coordinator abort transaction dở, offset 3 chưa từng có hiệu lực nên group đọc lại từ 0, xử lý cả 6 đơn. Đích có đúng 6 đơn không trùng với `read_committed`, dù log thật có 9 bản ghi.

[txn-state.sh](../code/kafka-exactly-once/txn-state.sh) dùng `kafka-transactions.sh` và `kafka-dump-log.sh` chính thức để nhìn vào bên trong. Số producer id và epoch tăng mỗi lần chạy lại; đây là lần chạy thứ tư trên cụm của mình:

```text
$ bash txn-state.sh
== Sổ của coordinator (__transaction_state)
kfk5-tx-a       coordinator=3 producerId=1001 epoch=3 state=CompleteCommit
kfk5-tx-fence   coordinator=3 producerId=1002 epoch=8 state=CompleteCommit
kfk5-billing-0  coordinator=1 producerId=2009 epoch=8 state=CompleteCommit
== Log của partition kfk5-demo-0 (offset, epoch, nội dung)
   0  epoch 3  c-1
   1  epoch 3  c-2
   2  epoch 3  [marker COMMIT]
   3  epoch 3  a-1
   4  epoch 3  a-2
   5  epoch 3  [marker ABORT]
   6  epoch 3  o-1
   7  epoch 3  [marker COMMIT]
   8  epoch 6  cu-1
   9  epoch 7  [marker ABORT]
  10  epoch 8  moi-1
  11  epoch 8  [marker COMMIT]
```

Offset 8 đến 11 kể lại phần (b): producer cũ ghi `cu-1` với epoch 6; producer mới khởi tạo, coordinator tăng lên 7 để ghi marker ABORT đè transaction cũ, rồi cấp epoch 8 cho producer mới. Từ đó mọi lần ghi mang epoch 6 đều bị từ chối. Dòng `a-1`, `a-2` vẫn nằm trong sổ, chỉ có marker ABORT phía sau. Ba transaction đầu cùng epoch 3 vì kafkajs dùng giao thức cũ.

## Hiểu lầm và bẫy hay gặp

### "Kafka exactly-once nên mình khỏi lo trùng"

Chỉ đúng khi cả đầu vào, đầu ra và offset nằm trong Kafka. Gửi email "đã thanh toán" bên trong vòng lặp thì một transaction bị abort rồi chạy lại vẫn gửi hai email. Tác dụng phụ ra ngoài cần khóa idempotency, sổ "đã xử lý" trong database đích, hoặc outbox, đúng như tuyến RabbitMQ.

### "Bật transaction ở producer là đủ"

Consumer Java mặc định `read_uncommitted`, nên bộ phận đọc `charged` vẫn thấy 3 đơn của transaction đã abort (đúng con số 9 ở phần c). Mọi consumer phía sau phải đặt `read_committed`. Ngược lại kafkajs mặc định `read_committed`: cùng tên "consumer", hai thư viện, hai mặc định.

### Đặt transactional.id ngẫu nhiên mỗi lần khởi động

Mình định dùng `billing-${uuid}` cho khỏi đụng nhau. Khi đó bản mới không chặn được zombie, và transaction dở của bản cũ treo tới khi hết `transaction.timeout.ms`, giữ LSO đứng yên cả phút. Id phải gắn với **vai** (dịch vụ tính tiền số 0), không gắn với process.

### Transaction mở lâu

Một transaction kéo dài làm mọi consumer `read_committed` của partition đó đứng chờ, kể cả với bản ghi của producer khác. Giữ transaction ngắn (một lô vài trăm bản ghi), và theo dõi transaction treo bằng `kafka-transactions.sh find-hanging`.

## Câu hỏi tự kiểm tra

> [!question]- Dịch vụ tính tiền ghi 3 đơn vào `charged` rồi chết trước khi commit. Lần chạy lại dùng `transactional.id` khác. Chuyện gì xảy ra với 3 bản ghi đó và với consumer read_committed?
> Không ai abort transaction cũ cho tới khi coordinator tự abort sau `transaction.timeout.ms` (mặc định 60 giây). Trong lúc đó LSO của partition dừng ở bản ghi đầu tiên của nó, nên consumer read_committed đứng chờ, kể cả với đơn mới do bản mới ghi phía sau. Cuối cùng 3 bản ghi bị đánh dấu ABORT và bị bỏ qua, nhưng hệ thống đã khựng cả phút.

> [!question]- Sau một transaction ghi 2 bản ghi rồi commit, offset kế tiếp tăng bao nhiêu? Vì sao?
> Tăng 3. Marker COMMIT là một control record, chiếm một offset trong log dù không bao giờ được trả cho ứng dụng.

> [!question]- Vì sao idempotent producer ở ga 2 không đủ để chống trùng khi dịch vụ khởi động lại?
> Idempotence chống trùng khi cùng một phiên producer gửi lại cùng một lô (theo producer id và sequence). Bản khởi động lại đọc lại đơn cũ và tạo lần gửi mới; broker không có cách biết đó là việc đã làm. Cần offset đọc nằm cùng transaction với dữ liệu ghi.

> [!question]- Một bộ phận thống kê đọc `charged` với `read_uncommitted` để nhanh hơn. Nó sẽ đếm sai thế nào?
> Nó đếm cả bản ghi của transaction đã abort (ở ví dụ là 9 thay vì 6) và cả bản ghi của transaction còn mở có thể sẽ bị abort. Đổi lại nó không phải chờ LSO. Nếu số liệu phải khớp tiền thật thì phải dùng read_committed.

> [!question]- Bước xử lý gọi cổng thanh toán để trừ tiền thẻ. Transaction Kafka giúp được gì, không giúp được gì?
> Giúp: đơn "đã tính tiền" và offset vẫn được ghi nguyên tử, nên Kafka không có bản trùng. Không giúp: lời gọi cổng thanh toán đã xảy ra, abort không thu hồi được nó, và lần chạy lại sẽ gọi lần nữa. Cần khóa idempotency gửi cho cổng thanh toán (ví dụ mã đơn) hoặc sổ "đã xử lý" bên ngoài.

Xem lại thứ tự học ở [[series/kafka|tuyến Kafka]].

## Tham khảo

- [Kafka 4.4 docs: Message Delivery Semantics](https://kafka.apache.org/documentation/#semantics) và [Using Transactions](https://kafka.apache.org/documentation/#usingtransactions)
- [Kafka 4.4 docs: Transaction Protocol](https://kafka.apache.org/documentation/#transaction_protocol) (giao thức phiên bản 2, KIP-890)
- [Kafka 4.4 docs: `isolation.level`](https://kafka.apache.org/documentation/#consumerconfigs_isolation.level) và [`transactional.id`](https://kafka.apache.org/documentation/#producerconfigs_transactional.id)
- [Kafka 4.4 docs: Message Format](https://kafka.apache.org/documentation/#messageformat) (control batch, marker COMMIT/ABORT)
- [Kafka 4.4 docs: Protocol Error Codes](https://kafka.apache.org/documentation/#protocol_error_codes) (`INVALID_PRODUCER_EPOCH`, `PRODUCER_FENCED`)
