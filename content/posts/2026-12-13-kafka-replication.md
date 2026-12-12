---
title: "Bản sao, ISR và high watermark: broker chết lúc 21:00 thì đơn có mất không?"
description: "Một broker chết giữa giờ mở bán thì đơn đã \"ghi thành công\" có còn không, và producer nên chờ bao nhiêu bản sao; ga này trả lời bằng leader, ISR, high watermark và min.insync.replicas trên một cụm 3 broker thật."
date: 2026-12-13
tags: ["kafka", "messaging", "distributed-systems", "reliability"]
type: learn
level: intermediate
series: kafka
part: 3
draft: false
sources:
  - https://kafka.apache.org/documentation/#replication
  - https://kafka.apache.org/documentation/#design_ha
  - https://kafka.apache.org/documentation/#eligible_leader_replicas
  - https://kafka.apache.org/documentation/#basic_ops_restarting
  - https://kafka.apache.org/documentation/#brokerconfigs
  - https://kafka.apache.org/documentation/#topicconfigs
  - https://kafka.apache.org/documentation/#producerconfigs_acks
  - https://kafka.apache.org/documentation/#upgrade
---

> [!tldr] Đọc nhanh
> - Mỗi partition có một [[concepts/leader-replica|leader replica]] nhận mọi lệnh ghi; các follower trên broker khác **tự kéo** dữ liệu từ leader như một consumer.
> - [[concepts/in-sync-replicas|In-sync replicas (ISR)]] là danh sách bản sao đang theo kịp leader. Bản sao chết, hoặc tụt lại quá `replica.lag.time.max.ms` (mặc định 30 giây), bị gạch khỏi ISR; chỉ bản trong ISR mới được bầu làm leader.
> - [[concepts/high-watermark|High watermark]] là vạch mà mọi bản trong ISR đã chép tới. Consumer chỉ đọc được bản ghi nằm dưới vạch, dù producer dùng `acks` gì.
> - [[concepts/min-insync-replicas|min.insync.replicas]] = 2 cùng `acks=all` và 3 bản sao: một broker chết vẫn ghi được; hai broker chết thì producer nhận lỗi `NOT_ENOUGH_REPLICAS` thay vì mất đơn âm thầm.

> [!info] Bối cảnh
> Ga 3 của **tuyến Kafka**. Ví dụ xuyên suốt là **flash-sale**: đúng 21:00 mở bán, hàng nghìn người tranh vài trăm suất, mỗi đơn đặt thành công sinh một sự kiện "đơn đã tạo" vào topic `orders`, và các bộ phận trừ kho, gửi email, chống gian lận, thống kê cùng đọc. Kafka không có trong code thật của dự án; đây là thiết kế giả định để học. Bạn không cần biết framework hay repo nào, chỉ cần đọc được TypeScript cơ bản.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Broker, cụm**: một máy chủ Kafka giữ dữ liệu; nhiều broker chạy chung thành một cụm. Xem [[posts/2026-12-13-kafka-log|ga 1]].
> - **Partition, offset**: một quyển sổ chỉ ghi thêm và số dòng trong quyển đó. Xem [[concepts/kafka-partition|partition]] và [[concepts/record-offset|record offset]].
> - **Replication factor (RF)**: mỗi partition có bao nhiêu bản sao, kể cả leader. Cụm của tuyến dùng RF = 3.
> - **acks**: producer chờ bao nhiêu xác nhận trước khi coi là gửi xong (`0`, `1`, `all`). Xem [[concepts/producer-acks|producer acks]] ở [[posts/2026-12-13-kafka-producer|ga 2]].
> - **Controller**: thành phần giữ siêu dữ liệu của cụm (partition nào, leader là ai, ISR gồm ai) và bầu leader. Trong cụm lab mỗi node vừa là broker vừa là controller (KRaft, [[posts/2026-12-13-kafka-operations|ga 7]]).
> - **Fetch**: yêu cầu "cho tôi dữ liệu từ offset X". Consumer và follower dùng cùng loại yêu cầu này.
> - **Đa số (quorum)**: hơn một nửa số máy. Xem [[concepts/raft|Raft]].

## Hình dung trước: sổ gốc, bản chép và vạch bút chì

Tiếp hình ảnh của tuyến: Kafka là bộ sổ ghi chép của nhà kho. Mỗi quyển sổ (partition) có một **sổ gốc** nằm trên bàn một thủ kho, và vài **bản chép** trên bàn các thủ kho khác, để cháy một bàn không mất quyển nào.

| Đời thường | Khái niệm |
|---|---|
| Sổ gốc: dòng mới chỉ được viết vào đây, rồi các thủ kho khác sang chép | [[concepts/leader-replica\|Leader Replica]] |
| Danh sách treo tường ghi tên những người đang chép kịp; ai bỏ dở quá 30 giây bị gạch tên | [[concepts/in-sync-replicas\|In-Sync Replicas]] |
| Vạch bút chì dưới dòng cuối mà mọi người trong danh sách đã chép; bộ phận đọc chỉ đọc trên vạch | [[concepts/high-watermark\|High Watermark]] |
| Luật kho: danh sách phải còn ít nhất 2 tên thì mới nhận ghi đơn loại "phải chắc chắn" | [[concepts/min-insync-replicas\|Min In-Sync Replicas]] |
| Bàn sổ gốc cháy: chọn một người **có tên trong danh sách** lên giữ sổ gốc | bầu leader mới |

```mermaid
flowchart TB
    A["Đơn mới, acks=all"] --> B["Danh sách còn<br/>ít nhất 2 tên?"]
    B -->|"không"| X["Từ chối ngay:<br/>NOT_ENOUGH_REPLICAS"]
    B -->|"có"| C["Viết vào sổ gốc<br/>(leader)"]
    C --> D["Thủ kho trong danh sách<br/>sang chép (follower kéo)"]
    D --> E["Ai cũng chép xong:<br/>kẻ vạch xuống (HW)"]
    E --> F["Báo nơi tạo đơn:<br/>đã ghi"]
    E --> G["Bộ phận đọc<br/>tới vạch"]
```

## Vấn đề: broker chết lúc 21:00

21:00:30, giữa đợt tranh suất, broker đang giữ sổ gốc của một partition `orders` chết. Producer vừa nhận "ghi thành công" cho vài trăm đơn trong giây trước đó. Hai câu hỏi:

- Những đơn đã "thành công" đó có còn trên các broker khác không?
- Producer nên chờ bao nhiêu bản sao xác nhận? Chờ một bản thì nhanh nhưng dễ mất; chờ cả ba thì một broker chết là toàn bộ việc ghi đứng lại đúng lúc đông khách nhất.

Mình từng nghĩ `acks=all` nghĩa là "cả 3 bản sao đã ghi", nên chỉ cần bật nó là yên tâm. Hóa ra "all" là mọi bản **đang trong ISR**, và ISR co giãn theo tình trạng cụm. Câu trả lời đúng nằm ở bốn khái niệm của ga này và cách chúng đi cùng nhau.

## Cơ chế

<figure class="figure-map" style="--ar: 3 / 4">
<div class="frame"><iframe data-archify="../diagrams/kafka-replication/isr-hw.html" title="Sơ đồ tuần tự: một đơn đi qua leader, follower và high watermark" loading="lazy"></iframe></div>
<figcaption><span><b>Hình 1.</b> Producer chỉ nhận ack khi mọi bản trong ISR đã kéo về đơn và high watermark vượt qua nó; khi ISR còn một bản, acks=all bị từ chối ngay, còn acks=1 được nhận nhưng nằm trên vạch, consumer chưa thấy.</span><a href="../diagrams/kafka-replication/isr-hw.html" target="_blank" rel="noopener">Mở toàn màn hình</a></figcaption>
</figure>

### Leader và follower: một người viết, những người khác tự kéo về

Đơn vị sao chép là partition. Mỗi partition có một [[concepts/leader-replica|leader]] và vài follower nằm trên các broker khác nhau; tổng số bản là replication factor. Mọi lệnh ghi đi vào leader. Follower không được leader đẩy dữ liệu sang mà **tự gửi Fetch** như một consumer bình thường, rồi chép những gì nhận được vào log của mình theo đúng offset, đúng thứ tự.

Kéo thay vì đẩy có hai cái lợi: follower tự gom được nhiều bản ghi trong một lần, và mỗi lần Fetch mang theo offset nó muốn đọc tiếp. Follower xin "từ offset 7" nghĩa là nó đã có tới offset 6. Leader dựa vào đó để biết ai đã chép tới đâu mà không cần thêm một loại xác nhận riêng.

### ISR: danh sách bản sao đang theo kịp

[[concepts/in-sync-replicas|ISR]] là tập bản sao (kể cả leader) đang theo kịp leader. Một bản bị loại khỏi ISR khi:

- broker của nó mất phiên với controller: không gửi heartbeat trong `broker.session.timeout.ms` (mặc định 9 giây), hoặc dừng êm và tự báo trước;
- nó còn sống nhưng không Fetch, hoặc không đuổi kịp cuối log của leader, trong `replica.lag.time.max.ms` (mặc định 30 giây).

Bản đã bị loại chạy lại thì kéo cho kịp rồi được thêm lại vào ISR. Điểm quan trọng: chỉ bản trong ISR mới được bầu làm leader khi leader chết, vì chỉ chúng chắc chắn có mọi bản ghi đã xác nhận. ISR được lưu trong siêu dữ liệu của cụm mỗi khi thay đổi.

### High watermark: vạch mà consumer được đọc tới

[[concepts/high-watermark|High watermark]] (HW) là offset kế tiếp sau bản ghi cuối mà **mọi** bản trong ISR đã có. Bản ghi dưới HW gọi là đã commit. Consumer chỉ nhận bản ghi dưới HW, bất kể producer dùng `acks` gì, nên nó không bao giờ đọc phải một đơn có thể biến mất khi leader đổi.

Từ khi có Eligible Leader Replicas (phần dưới), Kafka áp luật "strict min ISR": HW **không tiến** nếu ISR có ít hơn `min.insync.replicas` bản. Ví dụ bên dưới cho thấy đúng điều này: leader đã ghi đơn ở offset 6, nhưng HW đứng yên ở 6 cho tới khi ISR đủ lại.

### acks=all và min.insync.replicas: chọn giữa ghi được và không mất

Với `acks=all`, leader giữ request lại cho tới khi HW vượt qua bản ghi, tức mọi bản trong ISR đã có. Nhưng nếu ISR co còn một mình leader thì "mọi bản trong ISR" chỉ còn là một bản. [[concepts/min-insync-replicas|min.insync.replicas]] chặn chỗ hở đó: với `acks=all`, ISR ít hơn con số này thì broker từ chối bằng `NOT_ENOUGH_REPLICAS` (hoặc `NOT_ENOUGH_REPLICAS_AFTER_APPEND` nếu ISR co lại sau khi đã ghi). Cấu hình này chỉ có tác dụng với `acks=all`; mặc định của topic là **1**, nên phải tự đặt.

Với RF = 3, `min.insync.replicas` = 2, `acks=all` (cụm của tuyến đặt sẵn như vậy):

| Broker chết | ISR | Ghi `acks=all` | Ghi `acks=1` | Đơn đã xác nhận |
|---|---|---|---|---|
| 0 | 3 bản | được, chờ cả 3 | được | an toàn |
| 1 | 2 bản | được, chờ 2 | được | còn ít nhất 1 bản sống |
| 2 | 1 bản | **từ chối** | được, nhưng HW đứng yên | còn trên bản sống |
| 3 | trống | không có leader | không có leader | chờ một bản quay lại |

Dòng thứ ba là cả câu trả lời cho câu hỏi ở đầu bài: cụm thà báo lỗi để producer biết (giữ đơn lại, thử lại sau, báo người mua) còn hơn nhận một đơn chỉ nằm trên một ổ đĩa. Bảo đảm của tài liệu Kafka là: bản ghi đã commit không mất, miễn còn ít nhất một bản trong ISR sống.

### Khi mọi bản trong ISR đều chết: unclean election và ELR

Nếu cả ISR chết, Kafka có hai lựa chọn: đợi một bản trong ISR quay lại, hoặc lấy bản nào sống lại trước làm leader dù nó thiếu dữ liệu. `unclean.leader.election.enable` mặc định `false` (từ 0.11.0.0): ưu tiên không mất dữ liệu hơn là ghi được ngay. Bật lên thì partition sống lại nhanh hơn, đổi lại có thể mất những đơn đã xác nhận.

Eligible Leader Replicas (ELR, KIP-966) làm lựa chọn an toàn bớt cứng nhắc. Nhờ luật strict min ISR, một bản bị gạch khỏi ISR **khi ISR đã xuống dưới** `min.insync.replicas` vẫn có đủ mọi bản ghi dưới HW, vì HW không tiến từ lúc đó. Controller ghi những bản như vậy vào danh sách ELR; khi bầu leader, nó chọn trong ISR trước, rồi tới ELR, rồi mới tới leader cuối cùng đã biết. Tài liệu 4.4 ghi: ELR có từ Kafka 4.0 và **bật mặc định trên cụm mới từ 4.1**; cụm lab (tạo bằng 4.4) có `eligible.leader.replicas.version=1`. `kafka-topics.sh --describe` có cột `Elr` và `LastKnownElr` cho việc này.

### So với quorum queue của RabbitMQ

[[concepts/quorum-queue|Quorum queue]] ở [[posts/2026-11-21-rabbitmq-queue-types|ga 7 tuyến RabbitMQ]] dùng [[concepts/raft|Raft]]: ghi khi **đa số cố định** đã chép, 3 bản chịu được 1 node chết, mất đa số thì queue đứng ([[posts/2026-11-21-rabbitmq-cluster|ga 8]] thấy cảnh đó trên cụm thật). ISR không phải đa số cố định: nó co giãn theo ai đang theo kịp, và `acks=all` chờ **mọi** bản trong ISR, kể cả bản chậm nhất. Đổi lại, khi hai bản đã lần lượt rời ISR, partition vẫn còn một leader giữ mọi bản ghi đã commit, còn `min.insync.replicas` là con số bạn tự chọn để quyết khi nào ngừng nhận ghi.

## Ví dụ chạy được

Ví dụ chạy trên một cụm 3 broker dựng bằng [cluster.sh](../code/kafka-log/cluster.sh) như [[posts/2026-12-13-kafka-log|ga 1]]. Nó **dừng hai broker** của cụm rồi chạy lại, nên đừng chạy trên cụm đang có việc khác.

```bash
export KAFKA_HOME=$HOME/kafka_2.13-4.4.0   # Kafka 4.4.0 tải từ kafka.apache.org/downloads
bash cluster.sh main 19091 up
npm i kafkajs@2.2.4
bash failover.sh                           # cụm khác: KC_NAME=<tên> KC_BASE=<base> bash failover.sh
```

[failover.sh](../code/kafka-replication/failover.sh) điều phối: dừng broker đang là leader, rồi dừng leader mới, cuối cùng chạy lại cả hai (có `trap` để lỗi giữa chừng vẫn chạy lại broker). [replicas.ts](../code/kafka-replication/replicas.ts) làm phần ghi và đọc ở từng bước: topic `kfk3-orders` 1 partition, RF = 3, `min.insync.replicas` = 2. [Tải script](../code/kafka-replication/replicas.ts)

```bash
trap restore EXIT # lỗi giữa chừng cũng chạy lại broker đã dừng

step setup
L1=$(step leader)
# ...
cluster stop "$L1"; STOPPED="$L1"
step one-down "$L1"
# ...
L2=$(step leader)
# ...
cluster stop "$L2"; STOPPED="$L1 $L2"
step two-down
# ...
restore
step restored
```

```ts
} else if (step === 'two-down') {
  // 3. Hai broker đã dừng: ISR còn 1 < 2
  const s = load();
  const p = await waitIsr(1);
  const all = await send(['don-7'], -1, 0); // acks=all: broker phải từ chối
  const one = await send(['don-8'], 1); // acks=1: chỉ leader ghi
  const hw = await highWatermark();
  // ...
  check(s, !all.ok && all.error === 'NOT_ENOUGH_REPLICAS', 'acks=all phải bị từ chối với NOT_ENOUGH_REPLICAS');
  check(s, one.ok && one.offset === 6, 'acks=1 được nhận, và don-7 không chiếm offset nào');
  check(s, hw === 6, 'high watermark không được tiến khi ISR < min.insync.replicas');
```

`highWatermark()` gọi `admin.fetchTopicOffsets`, tức yêu cầu ListOffsets loại "latest"; broker trả về HW chứ không phải cuối log của leader. Kết quả lần chạy cuối của mình:

```text
$ bash failover.sh
[1] Topic kfk3-orders: RF=3, min.insync.replicas=2
    leader=broker 3, ISR=[1,2,3]
    ghi 3 đơn acks=all: ok, high watermark=3
[2] Dừng broker 3 (đang là leader)
    leader=broker 1, ISR=[1,2]
    ghi 3 đơn acks=all: ok, high watermark=6
    CLI: Topic: kfk3-orders  Partition: 0  Leader: 1  Replicas: 3,1,2  Isr: 1,2  Elr:   LastKnownElr:
[3] Dừng thêm broker 1 (leader mới)
    leader=broker 2, ISR=[2]
    ghi don-7 acks=all: lỗi NOT_ENOUGH_REPLICAS
    ghi don-8 acks=1: leader nhận ở offset 6, high watermark vẫn=6
[4] Chạy lại broker 3 và 1
    leader=broker 2, ISR=[1,2,3], high watermark=7
    đọc lại từ đầu: 7 bản ghi [don-1,don-2,don-3,don-4,don-5,don-6,don-8]
Kiểm tra: 11/11 đúng
```

Đọc từng bước:

- **Một broker chết**: leader chuyển sang broker 1, ISR còn `[1,2]`, vẫn bằng `min.insync.replicas` nên `acks=all` ghi được và HW lên 6. Cột `Replicas: 3,1,2` vẫn liệt kê broker 3: bản sao được *gán* không đổi, chỉ ISR co lại.
- **Hai broker chết**: `don-7` với `acks=all` bị từ chối ngay. `don-8` với `acks=1` được nhận ở offset 6 (nên `don-7` không chiếm offset nào), nhưng HW vẫn 6: consumer chưa thấy `don-8`.
- **Chạy lại**: hai broker kéo kịp, ISR đủ 3, HW lên 7, consumer đọc đủ 6 đơn `acks=all` cộng `don-8`. Leader vẫn là broker 2: Kafka chỉ trả leader về bản ưu tiên (đầu danh sách `Replicas`) khi controller kiểm tra cân bằng leader, mặc định mỗi 300 giây.

`don-8` sống sót lần này chỉ vì broker 2 không chết. Nếu broker 2 chết trước khi hai bản kia kịp chép, controller sẽ bầu bản trong ELR, vốn không có `don-8`, và producer đã được báo "thành công" cho một đơn không còn nữa. Leader cụ thể đổi giữa các lần chạy; mọi `check` không phụ thuộc vào số broker.

Muốn tận mắt thấy ELR, mình đọc log siêu dữ liệu của cụm (`__cluster_metadata`) trên đĩa của một node bằng công cụ chính thức, lọc các bản ghi đổi trạng thái partition của topic này (rút gọn còn phần dữ liệu):

```bash
$KAFKA_HOME/bin/kafka-dump-log.sh --cluster-metadata-decoder \
  --files ~/kafka-local/kc-main/data2/__cluster_metadata-0/00000000000000000000.log | grep PARTITION_CHANGE
```

```text
{"partitionId":0,"topicId":"LF9khIPcQyiiCTw97pPWMg","isr":[1,2],"leader":1}}
{"partitionId":0,"topicId":"LF9khIPcQyiiCTw97pPWMg","isr":[2],"leader":2,"eligibleLeaderReplicas":[1]}}
{"partitionId":0,"topicId":"LF9khIPcQyiiCTw97pPWMg","isr":[1,2],"eligibleLeaderReplicas":[]}}
{"partitionId":0,"topicId":"LF9khIPcQyiiCTw97pPWMg","isr":[1,2,3]}}
```

Broker 1 rời ISR lúc ISR đã chạm `min.insync.replicas`, nên nó vào ELR; broker 3 rời sớm hơn, khi ISR còn dư, nên không. Một chi tiết của cụm lab: mỗi node vừa là broker vừa là controller, nên dừng 2 trên 3 node cũng làm nhóm controller mất đa số. Lúc đó broker vẫn phục vụ theo siêu dữ liệu cuối cùng nó có, nhưng `kafka-topics.sh --describe` của mình treo, nên script chỉ gọi CLI khi mới dừng một node.

## Hiểu lầm và bẫy hay gặp

### "acks=all nghĩa là mọi bản sao đã ghi"

Nghĩa là mọi bản **đang trong ISR**. Bước 2 của ví dụ ghi `acks=all` thành công với 2 bản dù RF = 3. Thiếu `min.insync.replicas`, ISR co còn 1 thì `acks=all` cũng chỉ là một bản. Cách đúng: RF = 3, `min.insync.replicas` = 2 ở topic (hoặc mặc định cụm), `acks=all` ở producer.

### "acks=1 nhanh hơn mà vẫn đủ an toàn, đằng nào consumer cũng chỉ đọc đơn đã chép"

Đúng là consumer chỉ đọc dưới HW, nên nó không đọc phải đơn "ma". Nhưng producer đã báo người mua "đặt thành công" cho một đơn chỉ nằm trên leader; leader chết trước khi follower chép là đơn mất, và không ai được báo lỗi. Cách đúng: đơn hàng dùng `acks=all`; chỉ dữ liệu mất được (log truy cập, số đếm tạm) mới cân nhắc `acks=1`.

### "Đặt min.insync.replicas bằng RF cho chắc"

Với RF = 3 và `min.insync.replicas` = 3, chỉ cần **một** broker chết hoặc chậm là mọi lần ghi `acks=all` bị từ chối, kể cả lúc bảo trì một máy. Cách đúng: để `min.insync.replicas` thấp hơn RF ít nhất 1, với RF = 3 là 2, để chịu được một broker hỏng mà vẫn ghi được.

### "Dừng broker trong lab giống broker chết thật"

`cluster.sh stop` gửi tín hiệu dừng êm: broker tự chuyển leader đi và rời ISR trước khi tắt (controlled shutdown), nên ISR đổi gần như ngay. Máy mất điện thì controller phải đợi hết `broker.session.timeout.ms` (9 giây) mới gạch broker: trong khoảng đó partition do nó làm leader không nhận ghi, còn partition mà nó là follower trong ISR thì mỗi request `acks=all` phải chờ tới khi nó bị gạch. Cách đúng: đặt `request.timeout.ms` và `delivery.timeout.ms` của producer đủ dài để qua được một lần đổi leader, và theo dõi số partition thiếu bản sao ([[posts/2026-12-13-kafka-operations|ga 7]]).

## Câu hỏi tự kiểm tra

> [!question]- RF = 3, `min.insync.replicas` = 2, `acks=all`. Một broker chết: ghi được không? Hai broker chết thì sao?
> Một broker chết: ISR còn 2, bằng mức tối thiểu, ghi vẫn được và đơn có 2 bản. Hai broker chết: ISR còn 1 < 2, broker từ chối với `NOT_ENOUGH_REPLICAS`; những đơn đã commit vẫn nằm trên leader còn sống, không mất.

> [!question]- Follower báo cho leader "tôi đã chép tới đâu" bằng cách nào?
> Bằng chính yêu cầu Fetch kế tiếp: Fetch "từ offset 7" nghĩa là nó đã có tới offset 6. Leader dùng thông tin đó để tính high watermark và để quyết định follower còn trong ISR hay không.

> [!question]- Producer ghi `acks=1` thành công ở offset 6 nhưng consumer mới không đọc thấy. Debug thế nào?
> So offset với high watermark (`fetchTopicOffsets` hoặc `kafka-get-offsets.sh`). Nếu HW vẫn là 6 thì bản ghi nằm trên vạch: xem ISR bằng `kafka-topics.sh --describe`. ISR ít hơn `min.insync.replicas` thì HW không tiến cho tới khi follower quay lại và kéo kịp; đó là luật strict min ISR, không phải lỗi của consumer.

> [!question]- Vì sao Kafka chỉ bầu leader mới trong ISR (và ELR), không bầu bản sao bất kỳ còn sống?
> Bản ngoài ISR có thể thiếu những bản ghi đã commit; lên làm leader thì những bản ghi đó biến mất dù producer đã được xác nhận. Chỉ bản trong ISR, và bản trong ELR nhờ HW bị khóa lại, mới chắc chắn có mọi thứ dưới HW. Bật `unclean.leader.election.enable` là chấp nhận đánh đổi đó để có leader sớm hơn.

> [!question]- Quorum queue 3 bản của RabbitMQ và partition Kafka RF = 3, `min.insync.replicas` = 2 khác nhau ở đâu khi có một bản chạy chậm nhưng chưa chết?
> Quorum queue chỉ cần đa số (2 trên 3) nên bản chậm không làm chậm biên nhận. Ở Kafka, `acks=all` chờ mọi bản trong ISR, nên bản chậm kéo dài mỗi lần ghi cho tới khi nó tụt quá `replica.lag.time.max.ms` và bị gạch khỏi ISR. Đổi lại Kafka không cần số bản sao lẻ, và tự chọn ngưỡng ngừng ghi bằng `min.insync.replicas`.

Xem lại thứ tự học ở [[series/kafka|tuyến Kafka]].

## Tham khảo

- [Apache Kafka 4.4 documentation: Replication](https://kafka.apache.org/documentation/#replication) (leader, follower, ISR, "committed", unclean leader election)
- [Apache Kafka 4.4 documentation: Availability and Durability Guarantees](https://kafka.apache.org/documentation/#design_ha) (`acks`, `min.insync.replicas`)
- [Apache Kafka 4.4 documentation: Eligible Leader Replicas](https://kafka.apache.org/documentation/#eligible_leader_replicas) (KIP-966, strict min ISR, thứ tự bầu leader)
- [Apache Kafka 4.4 documentation: Graceful shutdown và Balancing leadership](https://kafka.apache.org/documentation/#basic_ops_restarting)
- [Apache Kafka 4.4 documentation: Broker Configs](https://kafka.apache.org/documentation/#brokerconfigs) (`replica.lag.time.max.ms`, `broker.session.timeout.ms`, `unclean.leader.election.enable`, `leader.imbalance.check.interval.seconds`) và [Topic Configs](https://kafka.apache.org/documentation/#topicconfigs) (`min.insync.replicas`)
- [Apache Kafka 4.4 documentation: Producer Configs, acks](https://kafka.apache.org/documentation/#producerconfigs_acks)
- [Apache Kafka 4.4 documentation: Upgrading](https://kafka.apache.org/documentation/#upgrade) (ELR bật mặc định trên cụm mới từ 4.1)
