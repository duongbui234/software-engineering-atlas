---
title: "KRaft, share group và vận hành: ai giữ sổ cái, đọc chậm bao xa, bao nhiêu partition"
description: "Chạy Kafka thật cho flash-sale cần trả lời bốn câu: ai giữ metadata của cụm, bộ phận email đang chậm bao xa, bao nhiêu partition là đủ, và việc kiểu hàng đợi (mỗi đơn một email) có cần quay về RabbitMQ không."
date: 2026-12-13
tags: ["kafka", "messaging", "operations", "distributed-systems"]
type: learn
level: advanced
series: kafka
part: 7
draft: false
sources:
  - https://kafka.apache.org/documentation/#kraft
  - https://kafka.apache.org/documentation/#upgrade
  - https://kafka.apache.org/documentation/#basic_ops_consumer_lag
  - https://kafka.apache.org/documentation/#basic_ops_modify_topic
  - https://kafka.apache.org/documentation/#monitoring
  - https://kafka.apache.org/documentation/#design_consumerposition
  - https://cwiki.apache.org/confluence/x/4hA0Dw
  - https://cwiki.apache.org/confluence/x/fApJFg
---

> [!tldr] Đọc nhanh
> - [[concepts/kraft|KRaft]]: metadata của cụm (topic nào, partition nào, leader ở đâu) nằm trong một log riêng `__cluster_metadata`, do 3 hoặc 5 **controller** giữ bằng giao thức Raft. ZooKeeper bị gỡ hẳn từ Kafka 4.0.
> - [[concepts/consumer-lag|Consumer lag]] = log end offset − committed offset, tính **theo từng partition**. Một con số lag đơn lẻ không nói gì; xu hướng của nó mới nói.
> - [[concepts/partition-count|Số partition]] là trần song song của một consumer group, và chỉ **tăng** được. Tăng thì key đổi chỗ, nên chọn từ đầu.
> - [[concepts/share-group|Share group]] (Queues for Kafka, production-ready từ 4.2): nhiều consumer cùng đọc **một** partition, ack từng bản ghi, đếm số lần giao, và từ 4.4 có DLQ.
> - Kafka giờ làm được việc kiểu hàng đợi, nhưng RabbitMQ vẫn mạnh hơn ở định tuyến và hẹn giờ. Bảng ở cuối bài so từng dòng.

> [!info] Bối cảnh
> Ga 7, ga cuối của **tuyến Kafka**. Ví dụ xuyên suốt là **flash-sale**: trang bán hàng giảm giá giờ vàng, đúng 21:00 mở bán, hàng nghìn người tranh vài trăm suất. Mỗi đơn đặt thành công sinh một sự kiện "đơn đã tạo" vào topic `orders`; bộ phận trừ kho, gửi email, chống gian lận và thống kê cùng đọc dòng sự kiện đó theo nhịp riêng. Kafka **không** có trong code thật của dự án: đây là thiết kế giả định để học. Bạn không cần biết framework hay repo nào, chỉ cần đọc được shell và TypeScript cơ bản.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Topic, partition, offset, bản ghi**: xem [[posts/2026-12-13-kafka-log|ga 1]]. **Key và cách chọn partition**: [[posts/2026-12-13-kafka-producer|ga 2]]. **Leader replica, ISR**: [[posts/2026-12-13-kafka-replication|ga 3]]. **Consumer group, committed offset, rebalance**: [[posts/2026-12-13-kafka-consumer-groups|ga 4]].
> - **Metadata**: dữ liệu *về* cụm chứ không phải dữ liệu của người dùng: danh sách broker, topic, số partition, bản sao nào là leader, ISR gồm ai, cấu hình động.
> - **Controller**: vai trò quản lý metadata và ra quyết định (bầu leader cho partition, ghi nhận broker sống hay chết). **Broker**: vai trò giữ dữ liệu và phục vụ producer, consumer. Một tiến trình Kafka có thể giữ một hoặc cả hai vai.
> - **Quorum, đa số**: nhóm máy cùng bỏ phiếu; quyết định có hiệu lực khi hơn một nửa đồng ý. Xem [[concepts/raft|Raft]].
> - **Epoch**: số nhiệm kỳ của leader, tăng mỗi lần bầu lại. Ai cầm epoch cũ hơn thì bị bỏ qua.
> - **Log end offset**: offset của dòng *sắp* được ghi tiếp theo trong một partition, tức số dòng đã ghi nếu partition bắt đầu từ 0.
> - **Feature version** (`kafka-features.sh`): công tắc theo phiên bản của cả cụm, ví dụ `share.version=2`. Nâng phần mềm chưa đủ, phải nâng cả mức tính năng.
> - **DLQ (dead-letter queue)**: nơi gom bản ghi xử lý mãi không được, giống hộc thư lỗi ở [[posts/2026-11-21-rabbitmq-dlx-retry|ga 6 tuyến RabbitMQ]].

## Hình dung trước: văn phòng quản lý của nhà kho

Cả tuyến coi Kafka là bộ sổ ghi chép của nhà kho: mỗi quyển sổ (partition) chỉ viết thêm vào dòng cuối, mỗi bộ phận kẹp một tờ đánh dấu trang riêng. Ga này đi lên tầng trên: **văn phòng quản lý**, nơi có một quyển sổ cái ghi "nhà kho có những quyển sổ nào, để ở kệ nào, ai giữ bản gốc".

| Đời thường | Khái niệm |
|---|---|
| Sổ cái của văn phòng do ba quản lý cùng chép; một người trực, đa số đồng ý mới tính | [[concepts/kraft\|KRaft]] |
| Khoảng cách từ tờ đánh dấu của một bộ phận tới dòng cuối của quyển sổ | [[concepts/consumer-lag\|Consumer lag]] |
| Số quyển sổ của một chủ đề: mỗi quyển chỉ một người của bộ phận đọc; thêm quyển được, không xé bớt được | [[concepts/partition-count\|Partition count]] |
| Bộ phận email chia nhau từng dòng của cùng một quyển: kẹp giấy "đang làm" lên dòng mình nhận, làm xong thì gạch | [[concepts/share-group\|Share group]] |

```mermaid
flowchart TB
    subgraph QL["Văn phòng quản lý (KRaft)"]
      direction TB
      Q1["Quản lý đang trực (leader)<br/>2 người dự phòng chép theo"]
    end
    subgraph KE["Kệ sổ của topic orders"]
      direction TB
      S0["Quyển 0, 1, 2<br/>(partition)"] --> M["Lag: dòng cuối<br/>trừ tờ đánh dấu"]
    end
    subgraph DOC["Hai kiểu bộ phận đọc"]
      direction TB
      CG["Trừ kho: mỗi người<br/>một quyển"] ~~~ SG["Email: nhiều người<br/>chung một quyển"]
    end
    KE ~~~ DOC
    Q1 -->|"ghi: quyển nào<br/>ở kệ nào"| S0
```

## Vấn đề: chạy thật thì ai trả lời những câu này

Sáu ga trước dạy mình cách ghi, chép và đọc sổ. Đến lúc tưởng tượng flash-sale chạy Kafka thật, mình gặp bốn câu hỏi mà chưa ga nào trả lời:

1. **Ai giữ metadata?** Ở [[posts/2026-12-13-kafka-replication|ga 3]], khi broker giữ leader chết thì "cụm bầu leader mới". Ai bầu, và thông tin "ai là leader" được lưu ở đâu cho khỏi mất?
2. **Bộ phận email đang chậm bao xa?** Hiện bộ phận email là một consumer group như ở ga 4. 21:00 có hàng nghìn đơn trong vài phút. Mình cần một con số nói "còn bao nhiêu đơn chưa gửi email", và biết lúc nào con số đó đáng lo.
3. **Bao nhiêu partition là đủ?** 3 hay 30? Chọn sai thì sửa thế nào?
4. **Việc kiểu hàng đợi thì sao?** Gửi email là việc "mỗi đơn một email, không cần thứ tự, lỗi thì thử lại vài lần". Mình từng nghĩ việc đó phải đưa về RabbitMQ. Hóa ra Kafka 4.2 có share group cho đúng loại việc này.

## Cơ chế

<figure class="figure-map" style="--ar: 1 / 1">
<div class="frame"><iframe data-archify="../diagrams/kafka-operations/ops-map.html" title="Sơ đồ kiến trúc: controller quorum KRaft giữ metadata, ba broker, consumer group và share group cùng đọc topic orders" loading="lazy"></iframe></div>
<figcaption><span><b>Hình 1.</b> Controller quorum giữ sổ cái của cụm, broker giữ dữ liệu; trên cùng một topic, consumer group chia partition cho từng người còn share group cho nhiều người chung một partition.</span><a href="../diagrams/kafka-operations/ops-map.html" target="_blank" rel="noopener">Mở toàn màn hình</a></figcaption>
</figure>

### KRaft: sổ cái của cụm là một log

Trước Kafka 4.0, metadata nằm trong một hệ thống riêng là ZooKeeper. [[concepts/kraft|KRaft]] (đề xuất KIP-500) đưa metadata vào chính Kafka: mọi thay đổi (tạo topic, đổi leader, đổi ISR, cấu hình động) được **ghi nối** vào một partition đặc biệt `__cluster_metadata`. Đúng hình ảnh của tuyến: sổ cái của văn phòng cũng chỉ viết thêm vào dòng cuối, và broker nào cũng đọc lại sổ cái đó để biết trạng thái cụm.

- **Vai trò.** `process.roles` nhận `broker`, `controller` hoặc cả hai (**combined**). Cụm lab của tuyến chạy combined cho gọn; tài liệu nói combined chỉ hợp môi trường dev, vì controller không được cách ly, không lăn hay mở rộng riêng được. Production nên tách controller ra máy riêng.
- **Quorum.** Các controller dùng giao thức Raft: một controller **active** (leader), các controller còn lại là **hot standby**, chép metadata log và bỏ phiếu. Muốn chịu được N controller chết thì cần 2N + 1 controller: 3 chịu 1, 5 chịu 2. Đây là đúng luật đa số của [[concepts/raft|Raft]] mà [[posts/2026-11-21-rabbitmq-queue-types|ga 7 tuyến RabbitMQ]] đã gặp ở quorum queue.
- **Broker gắn với controller bằng heartbeat.** Broker gửi heartbeat định kỳ; quá `broker.session.timeout.ms` không thấy thì controller coi broker đó offline và bầu leader mới cho các partition nó đang giữ. Đây chính là "ai bầu" của câu hỏi 1.
- **ZooKeeper đã đi.** Từ 4.0 chỉ còn KRaft. Cụm ZooKeeper cũ phải chuyển sang KRaft qua bản cầu nối 3.9 trước khi lên 4.x.
- **Dynamic quorum.** Với `kraft.version=1` (từ Kafka 4.1 có đường nâng cụm tĩnh cũ lên mức này), cấu hình dùng `controller.quorum.bootstrap.servers` thay cho danh sách cứng `controller.quorum.voters`, và thêm hay bớt controller bằng `kafka-metadata-quorum.sh add-controller` / `remove-controller` mà không dựng lại cụm.

Mình từng nghĩ "controller chết thì cụm chết". Hóa ra controller chết chỉ làm **mất một phiếu**: hai controller còn lại bầu leader mới, và phần dữ liệu vẫn chạy trên broker. Tài liệu chỉ nói đa số controller phải sống thì cụm mới giữ được tính sẵn sàng; mất đa số thì không còn leader controller nào để ghi metadata (tạo topic, bầu leader partition mới).

### Consumer lag: tờ đánh dấu cách dòng cuối bao xa

Ở [[posts/2026-12-13-kafka-consumer-groups|ga 4]], mỗi consumer group giữ một [[concepts/committed-offset|committed offset]] cho mỗi partition. [[concepts/consumer-lag|Consumer lag]] của một partition là:

```text
lag = log end offset − committed offset
```

Tài liệu Kafka giải thích vì sao con số này rẻ: vị trí của một group trong một partition chỉ là **một số nguyên**, không phải trạng thái của từng tin như ở broker kiểu hàng đợi. Đo lag cũng vì thế mà rẻ.

Ba cách đọc lag:

| Cách | Ở đâu | Ghi chú |
|---|---|---|
| `kafka-consumer-groups.sh --describe --group <g>` | CLI chính thức | Cột `CURRENT-OFFSET`, `LOG-END-OFFSET`, `LAG` theo partition |
| Admin API (`listConsumerGroupOffsets` ở Java, `fetchOffsets` ở kafkajs) | Code của mình | Lấy committed offset, trừ cho offset cuối của từng partition |
| Metric `records-lag-max` | Do **consumer** phát ra, không phải broker | Consumer chết thì metric này cũng im, nên cần thêm cách đo từ phía broker |

Hai điều mình học được khi nghĩ về cảnh báo:

- **Theo bản ghi hay theo thời gian.** Lag 5000 bản ghi lúc 21:00 có thể chỉ là 20 giây, còn lag 50 lúc 3 giờ sáng có thể là một consumer đã treo nửa tiếng. Lag theo thời gian (bản ghi chưa xử lý cũ nhất đã chờ bao lâu) gần với trải nghiệm người mua hơn. CLI chỉ cho số bản ghi; muốn có thời gian phải đọc timestamp của bản ghi ở committed offset, như script bên dưới làm.
- **Cảnh báo theo xu hướng.** Đợt mở bán **chắc chắn** làm lag vọt lên rồi giảm dần. Cảnh báo "lag > 1000" sẽ kêu mỗi tối. Cái đáng lo là lag **tăng liên tục** suốt nhiều phút, hoặc một partition có lag đứng yên trong khi các partition khác giảm (consumer của partition đó treo). Lag chính là chỉ số saturation trong [[concepts/golden-signals|golden signals]]: số việc đang xếp hàng. Nếu đặt mục tiêu "email gửi trong 5 phút" thành SLO, lag theo thời gian là SLI và cảnh báo nên đi theo [[concepts/burn-rate|burn rate]] như tuyến Observability. Với RabbitMQ, vai này do [[concepts/queue-metrics|queue metrics]] (`messages_ready`) đảm nhận.

### Số partition: chọn một lần, sống với nó lâu

[[concepts/partition-count|Số partition]] của một topic quyết định nhiều thứ cùng lúc:

| Điều | Vì sao |
|---|---|
| Trần song song của một consumer group | Mỗi partition chỉ một consumer trong group đọc ([[posts/2026-12-13-kafka-consumer-groups\|ga 4]]). 3 partition thì consumer thứ 4 ngồi chơi |
| Phạm vi của thứ tự | Thứ tự chỉ được giữ **trong** một partition, nên mọi sự kiện của cùng một đơn phải đi cùng key ([[posts/2026-12-13-kafka-producer\|ga 2]]) |
| Không giảm được | Tài liệu nói thẳng: Kafka không hỗ trợ giảm số partition của một topic |
| Tăng làm key đổi chỗ | Partition chọn theo `hash(key) % số partition`; đổi mẫu số thì cùng key có thể sang partition khác, và Kafka không chuyển dữ liệu cũ đi. Thứ tự của key đó bị đứt ở đúng lúc tăng |
| Có chi phí | Mỗi partition là một thư mục segment trên **mỗi** bản sao, một dòng trong metadata, một leader phải bầu lại khi broker chết; mỗi partition còn phải nằm gọn trên một máy |

Tài liệu còn nhắc một bẫy khi tăng partition: consumer đặt `auto.offset.reset=latest` có thể bỏ sót bản ghi ghi vào partition mới trong lúc chưa phát hiện ra nó, và khuyên dùng `by_duration`. Cách mình chọn cho flash-sale: ước số consumer trừ kho nhiều nhất mình cần chạy song song lúc cao điểm, cộng dư cho vài năm, chọn một lần. Nếu sau này thật sự phải tăng, coi đó là một lần di chuyển có kế hoạch chứ không phải một lệnh `--alter` tiện tay.

### Share group: nhiều người chung một quyển sổ

[[concepts/share-group|Share group]] (KIP-932, "Queues for Kafka") là một kiểu group thứ hai, sống cạnh consumer group. Khác biệt chính theo tài liệu thiết kế:

- Partition có thể được giao cho **nhiều** consumer, và số consumer được phép **nhiều hơn** số partition.
- Bản ghi được **ack từng cái** (cách làm vẫn tối ưu theo lô).
- Số lần giao được **đếm**, nên bản ghi độc tự bị loại sau một số lần.

Cơ chế nằm ở **khóa tạm thời** (acquisition lock). Khi consumer lấy bản ghi, broker khóa bản ghi đó cho riêng nó, mặc định 30 giây (`share.record.lock.duration.ms`). Trong lúc khóa, consumer có thể accept (xong), release (trả lại để giao lần nữa), reject (không xử lý được, đừng giao nữa), renew (gia hạn), hoặc không làm gì để khóa tự hết hạn. Mỗi lần giao, delivery count tăng 1; chạm `share.delivery.count.limit` (mặc định 5, tối thiểu 2) thì bản ghi bị lưu trữ, không giao nữa. Broker cũng giới hạn số bản ghi đang khóa trên mỗi partition (`share.partition.max.record.locks`, mặc định 2000).

```mermaid
flowchart TB
    A["Sẵn sàng giao"] --> B["Khóa cho một consumer<br/>(delivery count + 1)"]
    B -->|"accept"| C["Xong, gạch dòng"]
    B -->|"không accept"| D["Consumer reject?"]
    D -->|"có"| G["Lưu trữ, không giao nữa<br/>(vào DLQ nếu có)"]
    D -->|"không: release<br/>hoặc hết khóa"| E["Đã tới giới hạn<br/>số lần giao?"]
    E -->|"rồi"| G
    E -->|"chưa"| F["Trở lại sẵn sàng,<br/>chờ lần giao sau"]
```

Cái giá phải trả là **thứ tự**. KIP-932 chỉ hứa bản ghi trong **một lô** trả về theo offset tăng dần; giữa các lô và khi giao lại thì không hứa gì. Vì thế share group hợp với việc mà mỗi bản ghi đứng một mình (gửi email cho một đơn), không hợp với việc cần thứ tự theo key (trừ kho theo sản phẩm).

Mốc phiên bản, mình đối chiếu trong `upgrade.md` của 4.4:

| Bản | Share group |
|---|---|
| 4.1 | Bản xem trước, bật bằng `share.version=1` |
| 4.2 | Production-ready |
| 4.4 | DLQ cho share group (KIP-1191), cần `share.version=2` |

Cụm mới format bằng 4.4 có sẵn `share.version=2`; cụm nâng từ bản cũ giữ mức cũ cho tới khi chạy `kafka-features.sh upgrade`. Hai điều cần nhớ khi bật: `share.auto.offset.reset` mặc định là `latest` (group mới chỉ thấy bản ghi tới sau), và share group cần topic nội bộ `__share_group_state` 3 bản sao, nên cụm dưới 3 broker phải hạ cấu hình đó xuống. DLQ có thêm luật riêng: tên topic DLQ phải bắt đầu bằng tiền tố `dlq.` (đổi được bằng `errors.deadletterqueue.topic.name.prefix`), topic DLQ tự tạo phải đặt `errors.deadletterqueue.group.enable=true`, và mặc định DLQ chỉ chứa metadata của bản ghi gốc (topic, partition, offset, delivery count), muốn chép cả nội dung thì bật `errors.deadletterqueue.copy.record.enable`.

## Ví dụ chạy được

Script chạy trên một cụm 3 node (mỗi node vừa broker vừa controller) dựng bằng [cluster.sh](../code/kafka-log/cluster.sh) của [[posts/2026-12-13-kafka-log|ga 1]]. **Phần 1 dừng thật một node** rồi chạy lại nó, nên chỉ chạy trên cụm thử nghiệm.

```bash
# Kafka 4.4.0 từ https://kafka.apache.org/downloads, giải nén vào ~/kafka_2.13-4.4.0
bash cluster.sh main 19091 up
npm i kafkajs@2.2.4
bash ops-demo.sh          # tự gọi node lag.ts ở phần 2
```

[Tải ops-demo.sh](../code/kafka-operations/ops-demo.sh) · [Tải lag.ts](../code/kafka-operations/lag.ts). Thời gian trong output là của máy lab (4 vCPU, ba broker trên cùng một máy), không đại diện cho production.

### Phần 1: dừng leader controller

Script đọc `LeaderId` từ `kafka-metadata-quorum.sh describe --status`, in bảng `describe --replication`, dừng đúng node đó bằng `cluster.sh stop`, chờ một node khác báo leader mới rồi tạo một topic. Hàm `restore` chạy lại node đã dừng, và `trap restore EXIT` gọi nó cả khi script dừng giữa chừng.

```text
== 1. KRaft: ai giữ metadata của cụm
  NodeId LogEndOffset Lag Status
  1 3813 0 Leader
  2 3813 0 Follower
  3 3813 0 Follower
leader controller: node 1 (epoch 4). Dừng node 1...
leader mới: node 2 (epoch 5)
tạo topic khi thiếu node 1: Created topic kfk7-after-failover.
node 1 chạy lại, lag metadata = 0
```

`LogEndOffset` ở đây là offset của chính metadata log `__cluster_metadata`: ba controller cùng ở 3813, lag 0. Dừng node 1 (leader), node 2 lên thay với epoch 5, và cụm còn 2/3 controller vẫn tạo được topic, nghĩa là vẫn ghi được metadata. Node 1 chạy lại thì đuổi kịp log rồi làm follower. Lần chạy trước đó leader là node 2 và node 1 lên thay: ai làm leader là chuyện của lần bầu, script không giả định.

### Phần 2: lag có chủ đích và số partition

`lag.ts` ghi 1000 đơn vào `kfk7-orders` (3 partition), cho bộ phận email xử lý đúng 100 bản ghi đầu mỗi partition rồi "treo", sau đó đo lag bằng admin API:

```ts
const consumer = kafka.consumer({ groupId: GROUP });
// ... eachMessage chỉ ghi nhận offset 99 (xong 100 bản ghi) và timestamp của offset 100 (bản ghi chờ lâu nhất)
await consumer.commitOffsets([0, 1, 2].map((p) => ({ topic: TOPIC, partition: p, offset: String(DONE_PER_PARTITION) })));

const ends = await admin.fetchTopicOffsets(TOPIC);                     // log end offset (high)
const [committed] = await admin.fetchOffsets({ groupId: GROUP, topics: [TOPIC] });
const lag = Number(high) - cur;                                        // theo từng partition
```

```text
== 2. Consumer lag và số partition
  partition 0: log end 370, đã commit 100, lag 270 bản ghi, bản ghi chờ lâu nhất 5.2 s
  partition 1: log end 320, đã commit 100, lag 220 bản ghi, bản ghi chờ lâu nhất 5.2 s
  partition 2: log end 310, đã commit 100, lag 210 bản ghi, bản ghi chờ lâu nhất 5.2 s
  tổng log end 1000, tổng lag 700
  Kiểm tra: 5/5 đúng
  TOPIC        PARTITION CURRENT-OFFSET LOG-END-OFFSET LAG
  kfk7-orders  0         100            370            270
  kfk7-orders  1         100            320            220
  kfk7-orders  2         100            310            210
giảm 3 → 2 partition: The topic kfk7-orders currently has 3 partition(s); 2 would not be an increase.
```

Admin API và `kafka-consumer-groups.sh` ra cùng con số, tổng 700 = 1000 − 3 × 100. Ba partition lệch nhau (370, 320, 310) vì key chia không đều: lag phải xem theo partition, tổng có thể giấu một partition đang tắc. Dòng "chờ lâu nhất 5.2 s" là lag theo thời gian; nó nhỏ vì đơn vừa ghi xong vài giây trước. Dòng cuối là broker từ chối giảm số partition.

### Phần 3: share group trên một partition

Script bật `share.version=2` nếu cụm chưa có (lần chạy đầu, mình cố ý hạ cụm thử xuống mức 1 để đi qua nhánh này và thấy `share.version was upgraded to 2.`), tạo topic `kfk7-emails` **một** partition, đặt cấu hình group, rồi chạy hai `kafka-console-share-consumer.sh` cùng group. Đây là thiết kế mới cho bộ phận email, thay cho consumer group ở phần 2:

```bash
q $K/bin/kafka-configs.sh --bootstrap-server $B --alter --entity-type groups --entity-name $G \
  --add-config share.auto.offset.reset=earliest,share.delivery.count.limit=2,errors.deadletterqueue.topic.name=$DLQ >/dev/null
for c in 1 2; do timeout 35 $SC --command-property share.acquire.mode=record_limit --command-property max.poll.records=1 > $OUT/c$c.txt 2>/dev/null & done
```

```text
== 3. Share group: hai consumer cùng đọc MỘT partition
share.version đang ở mức 2
  thành viên heEBLgvdRUufsIUf7RMd0Q → kfk7-emails:0
  thành viên iGOzTeaVTROjobPJPH4aqw → kfk7-emails:0
consumer 1 nhận 21 bản ghi, consumer 2 nhận 19, khác nhau 40 offset; vài dòng của consumer 1:
  Offset:1	Delivery:1	email-don-2
  Offset:3	Delivery:1	email-don-4
  Offset:4	Delivery:1	email-don-5
  release: Offset:40	Delivery:1	email-loi
  release: Offset:40	Delivery:2	email-loi
  DLQ: offset:40 delivery.count:2 message:Offset delivery count exceeded the threshold.
Kiểm tra: 8/8 đúng
```

Cả hai thành viên được giao **cùng** `kfk7-emails:0`, và 40 bản ghi của partition đó chia cho hai người, không trùng offset nào. Consumer group không làm được điều này: với một partition, người thứ hai chỉ ngồi chờ. Mình đặt `max.poll.records=1` và `record_limit` để mỗi lần lấy chỉ khóa một bản ghi, cho dễ thấy hai người xen kẽ; để mặc định, một consumer có thể khóa cả lô. Sau đó script ghi `email-loi` và chạy consumer thứ ba với cờ `--release` (trả lại mọi bản ghi nó nhận): bản ghi bị release hai lần (Delivery 1, rồi 2), chạm giới hạn 2 và vào `dlq.kfk7-emails` với lý do "delivery count exceeded". Tên DLQ không theo tiền tố `kfk7-` của tuyến vì broker bắt buộc tiền tố `dlq.`.

## Hiểu lầm và bẫy hay gặp

### "Kafka cần ZooKeeper"

Đúng với Kafka 3.x trở về trước. Từ 4.0 ZooKeeper bị gỡ; metadata nằm trong `__cluster_metadata` do controller quorum giữ. Rất nhiều bài hướng dẫn và file docker-compose cũ vẫn dựng ZooKeeper; trên 4.x chúng không chạy.

### "Lag vượt ngưỡng thì báo động"

Ngưỡng cố định kêu mỗi tối lúc 21:00 và im khi một consumer treo lúc vắng khách. Xem lag theo từng partition, theo thời gian chờ, và theo xu hướng: tăng liên tục, hoặc một partition đứng yên trong khi các partition khác giảm. Đừng chỉ dựa vào metric phía consumer: consumer chết thì metric của nó cũng mất.

### "Thiếu thì thêm partition sau"

Thêm được, nhưng key đổi partition, thứ tự theo key đứt ở thời điểm đổi, dữ liệu cũ không được chuyển theo, và consumer `latest` có thể bỏ sót bản ghi ở partition mới. Không giảm lại được. Chọn đủ dư từ đầu; ngược lại cũng đừng chọn hàng trăm "cho chắc", vì mỗi partition tốn thư mục, metadata và một lần bầu leader khi broker chết.

### "Share group là consumer group nhanh hơn"

Share group đổi thứ tự lấy khả năng chia việc mịn hơn. Việc nào cần thứ tự theo key (trừ kho theo sản phẩm, cập nhật trạng thái đơn) vẫn dùng consumer group. Và nhớ `share.auto.offset.reset` mặc định là `latest`: group mới tạo sau khi đã có dữ liệu sẽ không thấy bản ghi cũ.

## Kafka hay RabbitMQ

Sau hai tuyến, mình gom lại thành một bảng, chỉ dùng điều đã gặp ở [[series/rabbitmq|tuyến RabbitMQ]] và tuyến này:

| | RabbitMQ | Kafka |
|---|---|---|
| Đọc xong thì | Queue xóa tin; stream giữ lại ([[posts/2026-11-21-rabbitmq-queue-types\|MQ ga 7]]) | Sổ giữ theo retention, đọc lại theo offset ([[posts/2026-12-13-kafka-storage\|ga 6]]) |
| Định tuyến | Exchange chọn queue theo routing key, header ([[posts/2026-11-21-rabbitmq-exchanges\|MQ ga 3]]) | Producer chọn topic, key chọn partition ([[posts/2026-12-13-kafka-producer\|ga 2]]) |
| Ack và đếm lần giao | Ack từng tin; quorum queue có delivery limit | Consumer group: một offset mỗi partition; share group: ack từng bản ghi, đếm lần giao |
| Thư lỗi | DLX, thử lại có độ trễ, hẹn giờ ([[posts/2026-11-21-rabbitmq-dlx-retry\|MQ ga 6]]) | DLQ cho share group từ 4.4; consumer group tự làm |
| Thứ tự và song song | Single active consumer, hoặc chia queue theo khóa | Thứ tự trong partition; song song tối đa bằng số partition |
| Bản sao | Quorum queue và stream theo Raft | ISR và high watermark ([[posts/2026-12-13-kafka-replication\|ga 3]]); metadata theo Raft (KRaft) |

Với flash-sale giả định: dòng sự kiện "đơn đã tạo" mà nhiều bộ phận đọc theo nhịp riêng là đất của Kafka; gửi email từng đơn giờ làm được bằng share group trên cùng topic đó, không cần dựng thêm broker. Nếu cần thử lại có độ trễ, hẹn giờ hay định tuyến theo nhãn, RabbitMQ vẫn là công cụ đúng.

## Câu hỏi tự kiểm tra

> [!question]- Cụm có 3 controller. Hai controller chết cùng lúc thì chuyện gì xảy ra?
> Còn 1/3, không đủ đa số, nên không bầu được leader controller và không ai ghi được metadata: không tạo topic, không bầu leader mới cho partition. Tài liệu nói rõ cần đa số controller sống để giữ tính sẵn sàng. Muốn chịu 2 controller chết cùng lúc cần 5 controller (2N + 1).

> [!question]- `kafka-consumer-groups.sh --describe` cho bộ phận email báo LAG 0, 0, 4800 trên ba partition, và con số 4800 không đổi suốt 10 phút. Bạn đoán gì và kiểm gì tiếp?
> Hai partition theo kịp, partition thứ ba đứng yên: consumer giữ partition đó treo, hoặc đang kẹt mãi ở một bản ghi lỗi. Xem cột CONSUMER-ID của partition đó, log của consumer ấy, và committed offset có nhích không. Tổng lag 4800 giấu đi việc chỉ một partition hỏng.

> [!question]- Topic `orders` có 6 partition, bộ phận trừ kho chạy 10 consumer trong một consumer group. Bao nhiêu consumer có việc? Muốn cả 10 có việc thì làm gì, và cái giá là gì?
> 6 người có việc, 4 người ngồi chờ. Tăng lên 10 partition trở lên thì cả 10 có việc, nhưng key đổi partition (thứ tự theo sản phẩm đứt ở lúc đổi), không giảm lại được, và consumer `latest` có thể sót bản ghi ở partition mới. Nếu việc không cần thứ tự thì share group cho 10 người chung 6 partition mà không phải đổi topic.

> [!question]- Vì sao gửi email hợp với share group còn trừ kho thì không?
> Mỗi email đứng một mình: thứ tự không quan trọng, lỗi thì thử lại vài lần rồi vào DLQ. Trừ kho cần mọi sự kiện của cùng một sản phẩm đi đúng thứ tự, mà share group không hứa thứ tự giữa các lô hay khi giao lại.

> [!question]- Bạn tạo share group mới cho topic đã có 10.000 bản ghi và chạy consumer, nhưng không nhận được gì. Lỗi ở đâu?
> `share.auto.offset.reset` mặc định là `latest`: group mới bắt đầu ở cuối sổ. Đặt `earliest` cho group bằng `kafka-configs.sh --entity-type groups`, hoặc reset offset bằng `kafka-share-groups.sh --reset-offsets --to-earliest`.

Xem lại thứ tự học ở [[series/kafka|tuyến Kafka]].

## Tham khảo

- [Apache Kafka 4.4: KRaft](https://kafka.apache.org/documentation/#kraft) (vai trò, quorum, dynamic quorum, `kafka-metadata-quorum.sh`) và phần KRaft vs ZooKeeper
- [Apache Kafka 4.4: Upgrade notes](https://kafka.apache.org/documentation/#upgrade) (ZooKeeper bị gỡ ở 4.0, share group ở 4.1, 4.2, 4.4)
- [Apache Kafka 4.4: Checking consumer position](https://kafka.apache.org/documentation/#basic_ops_consumer_lag), [Modifying topics](https://kafka.apache.org/documentation/#basic_ops_modify_topic), quản lý share group và DLQ trong Basic Kafka Operations
- [Apache Kafka 4.4: Monitoring](https://kafka.apache.org/documentation/#monitoring) (`records-lag-max`)
- [Apache Kafka 4.4: Consumer Position](https://kafka.apache.org/documentation/#design_consumerposition) và phần The Share Consumer trong Design; Group Configs (`share.*`, `errors.deadletterqueue.*`)
- [KIP-932: Queues for Kafka](https://cwiki.apache.org/confluence/x/4hA0Dw)
- [KIP-1191: Dead-letter queues for share groups](https://cwiki.apache.org/confluence/x/fApJFg)
