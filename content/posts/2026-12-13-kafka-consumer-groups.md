---
title: "Consumer group và rebalance: chia sổ cho nhiều máy, đọc tiếp đúng chỗ"
description: "Ba máy kho cần cùng xử lý đơn mà không ai làm trùng, bộ phận email cần đọc riêng, và máy chết thì phần việc phải có người nhận tiếp đúng chỗ: ga này giải bằng consumer group, rebalance và committed offset."
date: 2026-12-13
tags: ["kafka", "messaging", "consumer-group", "reliability"]
type: learn
level: intermediate
series: kafka
part: 4
draft: false
sources:
  - https://kafka.apache.org/documentation/#design_consumerposition
  - https://kafka.apache.org/documentation/#semantics
  - https://kafka.apache.org/documentation/#impl_offsettracking
  - https://kafka.apache.org/documentation/#consumer_rebalance_protocol
  - https://kafka.apache.org/documentation/#basic_ops_consumer_group
  - https://kafka.apache.org/documentation/#consumerconfigs
  - https://kafka.apache.org/documentation/#upgrade
  - https://github.com/tulios/kafkajs/tree/v2.2.4/src/consumer
---

> [!tldr] Đọc nhanh
> - Một [[concepts/consumer-group|consumer group]] là một bộ phận đọc sổ: trong một group, mỗi partition chỉ thuộc đúng một consumer, nên số consumer có việc tối đa bằng số partition. Group khác nhau đọc cùng topic hoàn toàn độc lập.
> - [[concepts/partition-assignment|Partition assignment]] là tờ phân công "quyển nào ai giữ". Giao thức cổ điển để client tự chia; giao thức mới (KIP-848, `group.protocol=consumer`) để broker chia.
> - [[concepts/consumer-rebalance|Rebalance]] là lần chia lại khi có consumer vào, ra hoặc hết hạn. Kiểu eager dừng cả nhóm; kiểu cooperative và giao thức mới chỉ chuyển những partition cần chuyển.
> - [[concepts/committed-offset|Committed offset]] là tờ đánh dấu trang của group, lưu trong topic `__consumer_offsets`. Commit sau khi xử lý là at-least-once (có thể trùng), commit trước khi xử lý là at-most-once (có thể mất).

> [!info] Bối cảnh
> Ga 4 của **tuyến Kafka**. Ví dụ xuyên suốt là **flash-sale**: trang bán hàng giảm giá giờ vàng, đúng 21:00 mở bán, hàng nghìn người tranh vài trăm suất. Mỗi đơn đặt thành công sinh một sự kiện "đơn đã tạo" ghi vào topic `orders`; bộ phận trừ kho, gửi email, chống gian lận và thống kê cùng đọc dòng sự kiện đó theo nhịp riêng. Kafka không có trong code thật của dự án: đây là thiết kế giả định để học. Bạn không cần biết framework hay repo nào, chỉ cần đọc được TypeScript cơ bản.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Topic, partition, offset, record**: xem [[posts/2026-12-13-kafka-log|ga 1]]. Partition là một quyển sổ chỉ viết thêm, offset là số thứ tự dòng.
> - **Key**: chuỗi đi kèm bản ghi, quyết định bản ghi vào partition nào. Xem [[posts/2026-12-13-kafka-producer|ga 2]].
> - **Broker**: một máy chủ Kafka. Cụm trong bài có 3 broker. Bản sao của sổ là chuyện của [[posts/2026-12-13-kafka-replication|ga 3]].
> - **Poll, fetch**: consumer Kafka tự đi hỏi broker "cho tôi các dòng từ offset X" (kéo), chứ broker không đẩy xuống.
> - **Heartbeat (nhịp tim)**: tin nhắn nhỏ consumer gửi định kỳ để báo "tôi còn sống".
> - **Session timeout**: quá thời gian này không thấy nhịp tim thì coi như consumer đã chết.
> - **Epoch**: số thế hệ tăng dần, mỗi lần nhóm đổi thành viên hay phân công thì tăng.
> - **kafkajs**: thư viện Kafka cho Node.js mà ví dụ dùng; nó nói giao thức group cổ điển.

## Hình dung trước: bộ phận nào giữ tờ đánh dấu của bộ phận đó

Quay lại nhà kho của tuyến này: topic `orders` là một bộ sổ ghi đơn gồm ba quyển, mỗi quyển chỉ viết thêm vào dòng cuối. Bộ phận kho có ba nhân viên, bộ phận email có một. Mỗi bộ phận kẹp tờ đánh dấu riêng vào từng quyển, nên kho đọc tới đâu không ảnh hưởng email đọc tới đâu.

| Đời thường | Khái niệm |
|---|---|
| Một bộ phận (kho, email) cử người đọc bộ sổ, việc chia nhau trong bộ phận | [[concepts/consumer-group\|Consumer group]] |
| Tờ phân công của trưởng ca: quyển 0 cho An, quyển 1 cho Bình; mỗi quyển chỉ một người | [[concepts/partition-assignment\|Partition assignment]] |
| Có người vào ca, về sớm hay ngất xỉu thì trưởng ca phân công lại | [[concepts/consumer-rebalance\|Consumer rebalance]] |
| Tờ đánh dấu bộ phận kẹp ở mỗi quyển: "đã làm xong tới trước dòng này" | [[concepts/committed-offset\|Committed offset]] |
| Trưởng ca giữ tờ phân công và tủ cất tờ đánh dấu của bộ phận | Group coordinator |

```mermaid
flowchart TB
  S["Sổ đơn: 3 quyển<br/>(topic orders)"] --> K["Bộ phận kho<br/>(group kho)"]
  S --> E["Bộ phận email<br/>(group email)"]
  K --> K1["3 người, mỗi người<br/>giữ đúng 1 quyển"]
  E --> E1["1 người đọc<br/>cả 3 quyển"]
  K1 --> B1["Tờ đánh dấu<br/>riêng của kho"]
  E1 --> B2["Tờ đánh dấu<br/>riêng của email"]
  B1 --> T["Trưởng ca cất<br/>tờ đánh dấu<br/>(coordinator)"]
  B2 --> T
```

Khác với bưu điện của [[series/rabbitmq|tuyến RabbitMQ]], ở đây không ai mang dòng nào đi mất. Người đọc chỉ dời tờ đánh dấu của mình.

## Vấn đề: ba máy kho, một bộ phận email, và một máy chết giữa ca

Mình từng nghĩ "muốn xử lý nhanh thì chạy thêm consumer", giống [[concepts/work-queue|work queue]] bên RabbitMQ. Đến khi ngồi vẽ ra cho flash-sale thì vướng bốn câu hỏi:

1. **Chia việc.** Ba máy trừ kho cùng đọc `orders`. Làm sao để mỗi đơn chỉ một máy trừ kho, không máy nào trừ hai lần cùng một đơn?
2. **Đọc độc lập.** Bộ phận email cần thấy *mọi* đơn, kể cả đơn kho đã xử lý. Kho đọc xong thì email còn đọc được không?
3. **Máy chết.** Máy kho số 1 tắt lúc 21:00:05. Phần sổ nó đang giữ ai nhận, và người nhận bắt đầu từ dòng nào?
4. **Thứ tự ghi nhận.** Máy kho nên ghi tờ đánh dấu trước rồi mới trừ kho, hay trừ kho xong mới ghi?

## Cơ chế

<figure class="figure-map" style="--ar: 3 / 4">
<div class="frame"><iframe data-archify="../diagrams/kafka-consumer-groups/rebalance.html" title="Sơ đồ tuần tự: máy kho mới vào nhóm, chia lại partition, đọc tiếp từ committed offset" loading="lazy"></iframe></div>
<figcaption><span><b>Hình 1.</b> Với giao thức mới, máy cũ chỉ nhả đúng partition phải chuyển, ghi tờ đánh dấu trước khi nhả, và máy mới đọc tiếp từ committed offset thay vì đọc lại cả quyển.</span><a href="../diagrams/kafka-consumer-groups/rebalance.html" target="_blank" rel="noopener">Mở toàn màn hình</a></figcaption>
</figure>

### Consumer group: một partition, một chủ

Mỗi consumer khai báo một `group.id`. Tài liệu Kafka nói gọn: mỗi partition được đọc bởi **đúng một consumer trong mỗi group** tại một thời điểm. Từ đó suy ra ba điều. Một, trong group kho mỗi đơn chỉ có một máy thấy, nên không ai làm trùng (khi không có sự cố). Hai, số consumer có việc tối đa bằng số partition: topic 3 partition thì máy kho thứ tư ngồi chơi, làm dự phòng. Ba, group khác nhau không chia gì với nhau: group email nhận lại toàn bộ 3 partition cho riêng nó.

So với RabbitMQ: work queue chia **từng tin** cho ai rảnh (với [[concepts/prefetch|prefetch]] nhỏ) và ack từng tin. Kafka chia **cả quyển sổ**, nên thứ tự trong một partition được giữ nguyên, nhưng một đơn xử lý chậm sẽ giữ chân mọi đơn phía sau nó trong cùng quyển. Muốn nhiều bộ phận cùng nhận mọi tin, RabbitMQ cần mỗi bộ phận một queue riêng (fanout); Kafka chỉ cần thêm một group. Cách giữ tin cũng khác, xem [[posts/2026-11-21-rabbitmq-ack-confirm|ga 4 tuyến RabbitMQ]].

### Group coordinator: trưởng ca của nhóm

Mỗi group có một broker làm **group coordinator**, chọn theo tên group. Consumer hỏi bất kỳ broker nào để tìm coordinator, rồi gửi nhịp tim, xin phân công và commit offset tới đó. Coordinator theo dõi ai còn sống, quyết định khi nào chia lại, và giữ tờ đánh dấu.

### Rebalance: khi nào chia lại

Một lần chia lại xảy ra khi thành viên đổi: consumer mới vào, consumer rời nhóm gọn gàng (đóng), hoặc consumer **hết hạn**: quá session timeout không có nhịp tim (mặc định 45 giây), hay quá `max.poll.interval.ms` (mặc định 5 phút) không gọi `poll` vì đang kẹt xử lý. Đổi số partition hay đổi topic đăng ký cũng làm phân công thay đổi.

Cách chia lại là chỗ ba thế hệ khác nhau:

| Kiểu | Ai tính phân công | Khi chia lại |
|---|---|---|
| Cổ điển, eager (Range, RoundRobin, Sticky) | Client: consumer leader của nhóm | Mọi thành viên nhả hết partition, cả nhóm chờ chia xong rồi mới chạy tiếp |
| Cổ điển, cooperative (CooperativeSticky) | Client: consumer leader của nhóm | Chỉ partition phải chuyển bị nhả; có khi cần thêm một vòng ngắn |
| Giao thức mới KIP-848 (`group.protocol=consumer`) | Broker (assignor `uniform` hoặc `range`) | Tăng dần qua nhịp tim, không có rào chắn đồng bộ cả nhóm |

Mặc định của Java client 4.4 là `partition.assignment.strategy = [RangeAssignor, CooperativeStickyAssignor]`, tức đang dùng Range (eager) nhưng sẵn đường nâng lên cooperative. kafkajs mặc định dùng RoundRobin và chia kiểu eager.

### Giao thức mới KIP-848: broker tính, chia tăng dần

KIP-848 ra Early Access ở Kafka 3.7 và **GA từ Kafka 4.0**. Phía broker, giao thức này tự bật từ 4.0 (điều khiển bằng feature `group.version`). Phía client thì **chưa mặc định**: `group.protocol` mặc định vẫn là `classic`, phải đặt `consumer` mới dùng. Theo lộ trình trong tài liệu 4.4 (KIP-1274), Kafka 5.0 dự kiến đổi mặc định của `KafkaConsumer` sang `consumer`, và 6.0 chỉ còn giao thức mới phía client.

Khi bật, broker giữ quyền chia việc. Cấu hình `group.consumer.assignors` của broker mặc định là `uniform,range`, `uniform` đứng đầu nên là mặc định. Nhịp tim (`group.consumer.heartbeat.interval.ms`, 5 giây) và session timeout (`group.consumer.session.timeout.ms`, 45 giây) cũng do broker quyết. Vì vậy `heartbeat.interval.ms`, `session.timeout.ms` và `partition.assignment.strategy` phía client không dùng được nữa. Assignor tự viết phía client chưa được hỗ trợ.

Cái hay nằm ở Hình 1: máy cũ chỉ được bảo nhả đúng partition 2 trong lần nhịp tim kế tiếp, partition 0 vẫn chạy. Partition 2 chỉ được giao cho máy mới sau khi chủ cũ báo đã nhả xong, nên không lúc nào có hai chủ. Một group cổ điển có thể nâng cấp không dừng: consumer đầu tiên dùng giao thức mới vào nhóm thì nhóm được chuyển từ `Classic` sang `Consumer`, miễn assignor cũ không nhúng metadata riêng.

### Committed offset: tờ đánh dấu nằm trong chính Kafka

Nhờ luật "một partition, một chủ", vị trí đọc của group trong một partition chỉ là **một con số**: offset của bản ghi kế tiếp cần đọc. Ghi nhận "đã đọc tới đâu" vì thế rất rẻ, rẻ hơn nhiều so với broker phải nhớ trạng thái từng tin như hàng đợi truyền thống. Đổi lại, có thể tua về offset cũ để đọc lại khi phát hiện bug.

Khi consumer commit, coordinator ghi bản commit vào topic nội bộ `__consumer_offsets`, một topic compacted (chỉ giữ bản mới nhất cho mỗi group và partition; compaction là chuyện của [[posts/2026-12-13-kafka-storage|ga 6]]). Broker chỉ trả lời "commit thành công" khi mọi bản sao của topic này đã nhận. Topic có 50 partition và replication factor 3 theo mặc định. Khi một broker vừa nhận làm coordinator, nó phải nạp lại phần offset vào bộ nhớ, và lúc đó consumer có thể gặp lỗi "coordinator đang nạp" thoáng qua rồi tự thử lại.

### Commit trước hay sau khi xử lý

Đây là câu hỏi 4 của phần Vấn đề, và tài liệu Kafka trả lời bằng hai thứ tự:

| Thứ tự | Máy chết giữa hai bước thì sao | Đảm bảo |
|---|---|---|
| Đọc → commit → xử lý | Tờ đánh dấu đã qua dòng đó, người nhận sau bỏ qua nó | At-most-once: có thể mất |
| Đọc → xử lý → commit | Dòng đã xử lý nhưng tờ đánh dấu chưa qua, người nhận sau làm lại | [[concepts/at-least-once-delivery\|At-least-once]]: có thể trùng |

Mặc định `enable.auto.commit = true`, commit trong nền mỗi `auto.commit.interval.ms` = 5 giây. Commit tự động chỉ biết consumer đã đọc tới đâu, không biết đơn đã xử lý xong chưa: nếu bạn đẩy đơn sang một hàng chờ trong bộ nhớ để xử lý sau, tờ đánh dấu có thể đi trước việc xử lý. Với trừ kho, mình chọn tắt tự động và commit sau khi xử lý, rồi chấp nhận trùng bằng [[concepts/idempotent-consumer|idempotent consumer]] (trừ kho theo mã đơn, đơn đã trừ thì bỏ qua). Exactly-once trong phạm vi Kafka là chuyện của [[posts/2026-12-13-kafka-exactly-once|ga 5]].

### Chưa có tờ đánh dấu: `auto.offset.reset`

Group mới, hoặc group có offset đã hết hạn hay trỏ vào dòng đã bị xóa, không có chỗ để bắt đầu. `auto.offset.reset` quyết định: `latest` (mặc định, chỉ đọc dòng mới), `earliest` (từ đầu sổ còn giữ), `by_duration:<ISO8601>` (lùi về một khoảng thời gian) hoặc `none` (báo lỗi). Consumer đã có committed offset hợp lệ thì không bị ảnh hưởng. Trong kafkajs, `fromBeginning: true` đóng vai `earliest`.

## Ví dụ chạy được

Cần cụm 3 broker Kafka 4.4.0 như [[posts/2026-12-13-kafka-log|ga 1]] ([cluster.sh](../code/kafka-log/cluster.sh)):

```bash
bash cluster.sh main 19091 up      # broker localhost:19092-19094
npm i kafkajs@2.2.4
node groups.ts                     # (a), (b), (c) bằng kafkajs
bash new-protocol.sh               # giao thức mới bằng CLI chính thức
```

### Chia partition, group độc lập và máy chết giữa chừng

[Tải script](../code/kafka-consumer-groups/groups.ts). Script tạo topic `kfk4-orders` 3 partition, lần lượt bật 1, 2, 3 rồi 4 máy kho cùng group `kfk4-kho`, in phân công sau mỗi lần chia lại (sự kiện `GROUP_JOIN` của kafkajs). Mỗi máy xử lý một đơn rồi mới commit. Phần (c) cho máy giữ partition 0 chết đúng sau khi xử lý offset 15, trước khi commit.

```ts
const consumer = kafka(name).consumer({ groupId: KHO, heartbeatInterval: 1000 });
consumer.on(consumer.events.GROUP_JOIN, (e) => {
  w.parts = [...(e.payload.memberAssignment[TOPIC] ?? [])].sort();
  // ...
});
await consumer.run({
  autoCommit: false,
  eachMessage: async ({ partition, message }) => {
    if (w.dead) return; // máy đã "chết": không xử lý gì nữa
    handled.push(`${partition}:${message.offset}`); // bước 1: xử lý đơn (trừ kho)
    // ...
    if (crashAt && crashAt.name === name && crashAt.partition === partition && Number(message.offset) === crashAt.offset) {
      w.dead = true; // chết đúng lúc: đã xử lý, CHƯA kịp commit
      return;
    }
    // bước 2: xử lý xong mới ghi tờ đánh dấu trang (offset của đơn kế tiếp)
    await consumer.commitOffsets([{ topic: TOPIC, partition, offset: String(Number(message.offset) + 1) }]);
    // ...
  },
});
```

Chạy `node content/code/kafka-consumer-groups/groups.ts`:

```text
Topic kfk4-orders: 3 partition, nhóm kfk4-kho thêm dần từng máy
1 máy: kho-1=[0,1,2] (cả 1 máy join lại)
2 máy: kho-1=[0,2] kho-2=[1] (cả 2 máy join lại)
3 máy: kho-1=[0] kho-2=[1] kho-3=[2] (cả 3 máy join lại)
4 máy: kho-1=[0] kho-2=[1] kho-3=[2] kho-4=[] (cả 4 máy join lại)
30 đơn đầu: kho-1=10 kho-2=10 kho-3=10 kho-4=0
Nhóm email đọc độc lập: 30/30 đơn; committed offset của kho vẫn là 10,10,10
kho-1 xử lý tới offset 15 của partition 0 rồi chết; committed offset lúc đó = 15
Sau rebalance: kho-2=[0] kho-3=[1] kho-4=[2]
kho-2 nhận partition 0, đọc tiếp từ offset 15: 60/60 đơn, trùng 1 đơn (0:15)
Committed offset cuối: 20,20,20
Kiểm tra: 11/11 đúng
```

Đọc từng dòng: máy thứ tư nhận `[]`, đúng như "số consumer có ích tối đa bằng số partition". Mỗi lần có máy vào, *tất cả* máy đều join lại (script chờ tới khi mọi máy còn sống join lại; với kafkajs điều đó luôn xảy ra, vì đây là kiểu eager). Group email đọc đủ 30 đơn mà tờ đánh dấu của kho vẫn ở 10.

Phần (c) là chỗ đáng nhìn nhất. kho-1 đã commit tới 15 (nghĩa là "đọc tiếp từ 15"), xử lý xong đơn ở offset 15 rồi chết trước khi commit 16. kho-2 nhận partition 0, bắt đầu đúng từ 15, nên không mất đơn nào, nhưng đơn 0:15 bị trừ kho **hai lần**. Đó là cái giá của at-least-once, và là lý do trừ kho phải idempotent. Để ý thêm: sau rebalance, RoundRobin kiểu eager xáo lại *mọi* partition (kho-3 đang giữ 2 bị chuyển sang 1), dù chỉ một máy rời đi. Script chạy mất khoảng 45 giây trên máy lab (4 vCPU, ba broker cùng một máy), phần lớn là chờ nhịp tim và rebalance; con số này không đại diện cho production.

### Giao thức mới bằng CLI chính thức

kafkajs chưa hỗ trợ KIP-848, nên [new-protocol.sh](../code/kafka-consumer-groups/new-protocol.sh) dùng console consumer của Kafka 4.4 với `--command-property group.protocol=consumer` (ở 4.4, `--consumer-property` đã bị đánh dấu bỏ). Ba consumer cùng group `kfk4-kho-v2`, sau đó dừng một máy, rồi tắt cả nhóm và gửi thêm 15 đơn để xem lag bằng `kafka-consumer-groups.sh --describe`.

```bash
# chạy 3 lần, i = 1..3
$B/kafka-console-consumer.sh --bootstrap-server $BROKERS --topic $T --group $G --from-beginning \
  --command-property group.protocol=consumer --command-property client.id=kho-v2-$i > $TMP/c$i.out 2>&1 &
# ...
q $B/kafka-consumer-groups.sh --bootstrap-server $BROKERS --describe --group $G --members --verbose
```

```text
Topic kfk4-orders-v2: 3 partition, 3 console consumer với group.protocol=consumer đọc đủ 30 đơn
Group: kfk4-kho TYPE=Classic PROTOCOL=consumer
Group: kfk4-kho-v2 TYPE=Consumer PROTOCOL=consumer
--state: ASSIGNMENT-STRATEGY=uniform STATE=Stable #MEMBERS=3
Chia partition: kho-v2-1=1 kho-v2-2=0 kho-v2-3=2
Dừng kho-v2-2 (giữ partition 0). Sau rebalance: kho-v2-1=1 kho-v2-3=0,2
Cả nhóm tắt, gửi thêm 15 đơn. --describe:
PARTITION CURRENT-OFFSET LOG-END-OFFSET LAG
0 9 13 4
1 12 18 6
2 9 14 5
Tổng committed offset = 30, tổng lag = 15
Kiểm tra: 6/6 đúng
```

`kafka-groups.sh --list` cho thấy hai loại group: `kfk4-kho` của kafkajs là `Classic`, `kfk4-kho-v2` là `Consumer` (cột PROTOCOL ghi `consumer` cho cả hai vì đó là loại protocol nhúng, không phải giao thức rebalance). Broker chia bằng `uniform`. Khi kho-v2-2 dừng, hai máy còn lại **giữ nguyên** partition cũ và chỉ một máy nhận thêm partition 0, khác hẳn cảnh xáo bài của kafkajs ở trên. Ai giữ partition nào có thể khác giữa các lần chạy; script chỉ kiểm cấu trúc. Lag là LOG-END-OFFSET trừ CURRENT-OFFSET: 15 đơn mới chưa ai đọc. Theo dõi lag là chuyện của [[posts/2026-12-13-kafka-operations|ga 7]]. Trong lúc chạy, mình còn thấy group qua trạng thái `Reconciling` (các máy đang tiến tới phân công đích) trước khi về `Stable`, nên script chờ `Stable` rồi mới đọc.

## Hiểu lầm và bẫy hay gặp

### "Thêm consumer là đọc nhanh hơn"

Chỉ đúng tới khi số consumer bằng số partition. Máy thứ tư ở ví dụ nhận `[]`. Muốn song song hơn thì phải có nhiều partition hơn từ đầu (đổi số partition về sau làm lệch key, xem ga 2), hoặc dùng share group khi không cần thứ tự (ga 7).

### "Commit là xác nhận đã xử lý xong"

Commit chỉ ghi vị trí. Nó đúng nghĩa "đã xử lý" chỉ khi bạn commit *sau* khi xử lý, và ngay cả khi đó vẫn có trùng: đơn 0:15 trong ví dụ. Commit trước thì đổi trùng lấy mất. Phía xử lý phải idempotent.

### "Group mới sẽ đọc từ đầu sổ"

Mặc định `auto.offset.reset = latest`: group mới chỉ thấy đơn đến sau lúc nó khởi động. Bẫy thứ hai: offset của group được giữ `offsets.retention.minutes` = 10080 phút (7 ngày) sau khi group không còn thành viên. Tắt bộ phận thống kê quá một tuần rồi bật lại, nó không còn tờ đánh dấu và quay về `latest`, lặng lẽ bỏ qua cả tuần đơn.

### "Bật `group.protocol=consumer` là xong, cấu hình cũ vẫn có tác dụng"

`session.timeout.ms`, `heartbeat.interval.ms` và `partition.assignment.strategy` phía client không còn dùng được: broker giữ các giá trị đó. Assignor tự viết phía client chưa được hỗ trợ, và client như kafkajs vẫn chỉ nói giao thức cổ điển. Xử lý một lô quá lâu vẫn làm consumer bị coi là chết qua `max.poll.interval.ms`, giao thức nào cũng vậy.

## Câu hỏi tự kiểm tra

> [!question]- Topic `orders` có 3 partition, group kho chạy 5 consumer. Bao nhiêu consumer có việc, và group email (1 consumer) nhận bao nhiêu partition?
> Ba consumer kho có việc, hai consumer ngồi chơi làm dự phòng. Group email độc lập nên consumer duy nhất của nó nhận cả 3 partition.

> [!question]- Trace: máy kho đã commit offset 15 ở partition 0, xử lý xong offset 15 rồi chết trước khi commit. Máy nhận thay bắt đầu từ đâu, đơn nào bị xử lý hai lần? Nếu máy đó commit trước khi xử lý thì sao?
> Máy nhận thay bắt đầu từ committed offset 15, nên đơn ở offset 15 bị xử lý hai lần (at-least-once). Nếu commit trước khi xử lý, committed offset đã là 16 khi máy chết, máy nhận thay bắt đầu từ 16 và đơn 15 bị mất (at-most-once).

> [!question]- Debug: một consumer kho mỗi lô mất khoảng 7 phút vì gọi API chậm, và group cứ rebalance liên tục dù máy không chết. Vì sao?
> `max.poll.interval.ms` mặc định 5 phút. Quá 5 phút không gọi `poll`, consumer bị coi là hỏng và nhóm chia lại; khi nó quay lại thì lại thêm một lần chia nữa. Cách sửa: lô nhỏ hơn, xử lý nhanh hơn, hoặc tăng giới hạn có cân nhắc.

> [!question]- Trade-off: eager, cooperative và giao thức mới KIP-848 khác nhau ở đâu khi một máy trong nhóm 30 máy khởi động lại?
> Eager: cả 30 máy nhả hết partition và chờ chia lại, cả nhóm đứng. Cooperative: chỉ partition của máy đó bị chuyển, có thể cần một vòng ngắn nữa. KIP-848: broker tính phân công và đẩy dần qua nhịp tim, không có rào chắn cả nhóm; client phải đặt `group.protocol=consumer` và mất quyền dùng assignor riêng.

> [!question]- Group thống kê tắt 10 ngày rồi bật lại với cấu hình mặc định. Nó đọc từ đâu?
> Offset của group đã hết hạn sau 7 ngày không có thành viên (`offsets.retention.minutes` = 10080), nên nó không có committed offset và rơi về `auto.offset.reset = latest`: bỏ qua mọi đơn trong lúc tắt. Muốn khác thì đặt `earliest` hoặc `by_duration`, hoặc đừng để group trống lâu hơn thời hạn.

> [!question]- Vì sao Kafka không cần ack từng tin như RabbitMQ, và cái giá là gì?
> Trong một group mỗi partition chỉ một chủ, nên vị trí chỉ là một con số cho mỗi partition, commit rất rẻ. Cái giá: đơn vị chia việc là cả partition, một đơn chậm giữ chân các đơn sau trong cùng quyển, và số máy có ích bị giới hạn bởi số partition.

Xem lại thứ tự học ở [[series/kafka|tuyến Kafka]].

## Tham khảo

- [Kafka 4.4 documentation: Consumer Position](https://kafka.apache.org/documentation/#design_consumerposition) và [Message Delivery Semantics](https://kafka.apache.org/documentation/#semantics)
- [Kafka 4.4 documentation: Consumer Offset Tracking](https://kafka.apache.org/documentation/#impl_offsettracking)
- [Kafka 4.4 documentation: Consumer Rebalance Protocol](https://kafka.apache.org/documentation/#consumer_rebalance_protocol)
- [Kafka 4.4 documentation: Managing consumer groups](https://kafka.apache.org/documentation/#basic_ops_consumer_group)
- [Kafka 4.4 documentation: Consumer configs](https://kafka.apache.org/documentation/#consumerconfigs) (`group.protocol`, `enable.auto.commit`, `auto.offset.reset`, `partition.assignment.strategy`, `max.poll.interval.ms`)
- [Kafka 4.4 documentation: Upgrade notes](https://kafka.apache.org/documentation/#upgrade) (KIP-848 GA ở 4.0)
- [Mã nguồn kafkajs 2.2.4: consumer](https://github.com/tulios/kafkajs/tree/v2.2.4/src/consumer) (mặc định RoundRobin, `autoCommit`, sự kiện `GROUP_JOIN`)
