---
title: "Segment, retention và compaction: Kafka giữ sổ thế nào cho khỏi đầy đĩa"
description: "Log của Kafka chỉ ghi thêm nên sớm muộn cũng đầy đĩa; ga này xem một partition được cắt thành từng segment, rồi bị xóa theo hạn, chép gọn theo key hoặc đẩy sang kho xa ra sao trên đĩa của một broker thật."
date: 2026-12-13
tags: ["kafka", "messaging", "storage"]
type: learn
level: intermediate
series: kafka
part: 6
draft: false
sources:
  - https://kafka.apache.org/documentation/#persistence
  - https://kafka.apache.org/documentation/#maximizingefficiency
  - https://kafka.apache.org/documentation/#log
  - https://kafka.apache.org/documentation/#compaction
  - https://kafka.apache.org/documentation/#topicconfigs
  - https://kafka.apache.org/documentation/#tiered_storage
  - https://kafka.apache.org/documentation/#upgrade
  - https://cwiki.apache.org/confluence/display/KAFKA/KIP-405%3A+Kafka+Tiered+Storage
---

> [!tldr] Đọc nhanh
> - [[concepts/log-segment|Log segment]]: trên đĩa, một partition là một thư mục gồm nhiều tập file (`.log`, `.index`, `.timeindex`), tên mỗi tập là offset đầu tiên của nó. Chỉ tập cuối (active segment) được ghi thêm; tập này không bao giờ bị xóa hay chép gọn.
> - [[concepts/retention-policy|Retention policy]] mặc định là `cleanup.policy=delete`: xóa **nguyên một tập** khi bản ghi mới nhất trong tập quá `retention.ms` (mặc định 7 ngày) hoặc partition vượt `retention.bytes` (mặc định không giới hạn). Vì xóa theo tập, dữ liệu thường sống lâu hơn con số retention.
> - [[concepts/log-compaction|Log compaction]] (`cleanup.policy=compact`): một luồng nền chép lại các tập cũ, chỉ giữ bản cuối của mỗi key. Bản ghi có value null (tombstone) xóa một key. Offset không đổi, nên log gọn lại có khoảng trống.
> - [[concepts/tiered-storage|Tiered storage]] (KIP-405): tập cũ được đẩy lên kho xa như S3, đĩa broker chỉ giữ phần `local.retention.*`. Kafka chỉ cung cấp interface; muốn dùng phải cài plugin `RemoteStorageManager`.

> [!info] Bối cảnh
> Ga 6 của **tuyến Kafka**. Ví dụ xuyên suốt là **flash-sale**: đúng 21:00 mở bán, hàng nghìn người tranh vài trăm suất, mỗi đơn đặt thành công sinh một sự kiện "đơn đã tạo" ghi vào topic `orders`, và nhiều bộ phận (trừ kho, gửi email, chống gian lận, thống kê) đọc cùng dòng sự kiện đó. Kafka không có trong code thật của dự án: đây là thiết kế giả định để học. Bạn không cần biết framework hay repo nào, chỉ cần đọc được TypeScript cơ bản và vài dòng shell.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Topic, partition, offset, record**: xem [[posts/2026-12-13-kafka-log|ga 1]]. **Key** của bản ghi: xem [[concepts/partition-key|partition key]] ở ga 2.
> - **Batch**: một lô bản ghi producer gửi cùng lúc, xem [[concepts/producer-batching|producer batching]].
> - **Replica, leader**: các bản chép của một partition trên nhiều broker, xem [[posts/2026-12-13-kafka-replication|ga 3]].
> - **Committed offset**: tờ đánh dấu trang của một consumer group, xem [[concepts/committed-offset|committed offset]] ở ga 4.
> - **Page cache**: phần RAM trống mà hệ điều hành dùng làm bộ nhớ đệm cho file. Ghi vào file thực chất là ghi vào đây trước.
> - **fsync**: lệnh ép hệ điều hành ghi hẳn dữ liệu từ page cache xuống đĩa.
> - **sendfile (zero-copy)**: system call của Linux gửi dữ liệu từ page cache thẳng ra socket mạng, không chép qua bộ nhớ của ứng dụng.
> - **Object storage**: kho lưu file rẻ, truy cập qua mạng, như Amazon S3. Tài liệu Kafka nêu S3 và HDFS làm ví dụ cho kho xa.
> - **Plugin**: một thư viện bên ngoài (file `.jar`) mà broker nạp lúc khởi động theo tên class trong cấu hình.

## Hình dung trước: quyển sổ được đóng thành từng tập

Cả tuyến coi Kafka là bộ sổ ghi chép của nhà kho: mỗi quyển sổ (partition) chỉ được viết thêm vào dòng cuối. Một quyển viết mãi thì dày không cầm nổi, nên nhà kho đóng nó thành từng **tập** mỏng: tập đang viết nằm trên bàn, tập đầy thì gáy lại, ngoài bìa ghi "bắt đầu từ dòng số 1170". Tập đã gáy mới được đem đi xử lý.

| Đời thường | Khái niệm |
|---|---|
| Quyển sổ đóng thành nhiều tập; chỉ tập trên bàn được viết, bìa mỗi tập ghi số dòng đầu tiên | [[concepts/log-segment\|Log Segment]] |
| Quy định nhà kho: tập nào có dòng mới nhất đã quá 7 ngày thì hủy cả tập | [[concepts/retention-policy\|Retention Policy]] |
| Sổ "trạng thái đơn mới nhất": nhân viên chép lại tập cũ, mỗi mã đơn chỉ giữ dòng cuối, số dòng giữ nguyên nên tập chép có chỗ nhảy số | [[concepts/log-compaction\|Log Compaction]] |
| Tập cũ chở sang kho lưu trữ ngoài thành phố, kệ trong nhà kho chỉ giữ vài tập gần nhất | [[concepts/tiered-storage\|Tiered Storage]] |

```mermaid
flowchart TB
  W["Bộ phận ghi đơn"] --> A["Tập đang viết<br/>(active segment)"]
  A -->|"đầy hoặc quá giờ"| C["Tập đã gáy<br/>(segment cũ)"]
  C -->|"nếu bật tiered"| R["Chép lên kho xa"]
  C --> P["Cách dọn theo<br/>cleanup.policy"]
  P -->|"delete"| D["Hủy cả tập<br/>khi quá hạn"]
  P -->|"compact"| K["Chép gọn, mỗi key<br/>giữ dòng cuối"]
```

So với RabbitMQ (bưu điện): thư trong hộc được giao rồi biến mất, nên câu hỏi "khi nào xóa" tự có lời giải. Trong sổ, dòng đã đọc vẫn nằm đó cho bộ phận khác, nên phải có quy định riêng cho việc dọn sổ.

## Vấn đề: sổ chỉ ghi thêm thì ai dọn?

Mình từng nghĩ Kafka giống queue ở [[posts/2026-11-21-rabbitmq-ack-confirm|ga 4 tuyến RabbitMQ]]: consumer đọc xong thì tin bị xóa. Hóa ra đọc không xóa gì cả. Bộ phận email đọc xong sự kiện "đơn đã tạo" thì bộ phận thống kê vẫn đọc lại được, và đó chính là lý do chọn log. Cái giá là ba câu hỏi mà queue không có:

- **Ghi mãi thì đầy đĩa.** Giả sử mỗi sự kiện 1 KB và một ngày có 2 triệu sự kiện: 2 GB mỗi ngày, nhân 3 bản sao là 6 GB, sau một năm hơn 2 TB chỉ cho một topic. Phải có luật xóa dữ liệu cũ.
- **Topic "trạng thái đơn mới nhất".** Dịch vụ tra cứu đơn khởi động lại thì cần nạp lại trạng thái hiện tại của mọi đơn. Xóa theo tuổi thì mất luôn trạng thái của đơn cũ không đổi gì nữa; giữ hết thì topic phình theo số lần cập nhật, dù thứ cần chỉ là dòng cuối của mỗi đơn.
- **Giữ lịch sử 1 năm cho đối soát, mà đĩa broker nhỏ.** Đĩa SSD gắn vào broker đắt, còn dữ liệu cũ hiếm khi được đọc.

## Cơ chế

<figure class="figure-map" style="--ar: 1 / 1">
<div class="frame"><iframe data-archify="../diagrams/kafka-storage/storage.html" title="Sơ đồ kiến trúc: một partition trên đĩa với segment cũ, segment đang mở và ba cách dọn" loading="lazy"></iframe></div>
<figcaption><span><b>Hình 1.</b> Mọi lần ghi chỉ chạm tập đang viết; retention, cleaner và kho xa chỉ làm việc với các tập đã đóng.</span><a href="../diagrams/kafka-storage/storage.html" target="_blank" rel="noopener">Mở toàn màn hình</a></figcaption>
</figure>

### Partition là một thư mục gồm nhiều segment

Topic `orders` có 3 partition thì trên mỗi broker giữ bản sao sẽ có ba thư mục `orders-0`, `orders-1`, `orders-2` trong `log.dirs`. Mỗi thư mục chứa các [[concepts/log-segment|segment]], mỗi segment là một bộ file cùng tên, tên là offset đầu tiên trong tập, viết đủ 20 chữ số:

| File | Chứa gì |
|---|---|
| `00000000000000001170.log` | các batch bản ghi, đúng định dạng producer gửi lên và consumer nhận về |
| `.index` | offset → vị trí byte trong `.log`; thưa, khoảng mỗi 4 KB một mục (`index.interval.bytes`) |
| `.timeindex` | thời điểm → offset, để tìm "bản ghi từ 20:00 trở đi" |
| `.snapshot` | trạng thái của [[concepts/idempotent-producer|producer idempotent]] (ga 2) lúc đóng tập |

Producer chỉ ghi nối vào tập cuối, gọi là **active segment**. Tập này được đóng và mở tập mới khi đạt `segment.bytes` (mặc định 1 GiB, thấp nhất 1 MiB từ Kafka 4.0) hoặc khi đủ tuổi `segment.ms` (mặc định 7 ngày). Muốn đọc offset 1200, broker tìm nhị phân trong danh sách tên tập để ra tập `1170`, tra `.index` để nhảy tới gần đúng byte, rồi đọc tuần tự. Quy tắc quan trọng nhất: **active segment không bao giờ bị xóa hay bị compact**, mọi việc dọn sổ chỉ chạm các tập đã đóng.

### Vì sao ghi xuống đĩa mà vẫn nhanh

Mình từng nghĩ "đĩa chậm, broker nhanh phải giữ tin trong RAM". Tài liệu thiết kế của Kafka nói ngược lại, với ba lý do:

- **Ghi tuần tự.** Tài liệu dẫn số đo trên một dàn 6 ổ SATA 7200 vòng: ghi tuần tự khoảng 600 MB/s, ghi ngẫu nhiên chỉ khoảng 100 KB/s, chênh hơn 6000 lần. Log chỉ ghi nối nên luôn ở trường hợp tốt, cộng thêm [[concepts/producer-batching|batch]] ở ga 2 biến nhiều lần ghi nhỏ thành ít lần ghi lớn.
- **Dựa vào page cache.** Broker ghi vào file và để hệ điều hành giữ dữ liệu trong page cache, không tự làm cache trong heap của JVM. Cache không tốn gấp đôi bộ nhớ cho object Java, không làm GC chậm, và vẫn còn nóng khi broker khởi động lại. Mặc định Kafka **không fsync** từng lần ghi (`flush.messages`, `flush.ms` không đặt) và khuyên dựa vào bản sao để bền. Đây là khác biệt lớn với [[concepts/write-ahead-log|write-ahead log]] của Postgres, nơi COMMIT chờ fsync.
- **Zero-copy.** Đường thông thường gửi file ra mạng chép dữ liệu 4 lần qua 2 system call (đĩa → page cache → bộ nhớ ứng dụng → socket → card mạng). Vì producer, broker và consumer dùng chung một định dạng batch, broker không cần sửa gì và dùng `sendfile` để đẩy thẳng từ page cache ra card mạng. Consumer đọc kịp đuôi log thì đĩa gần như không có lượt đọc nào. Lưu ý: bật TLS thì Kafka không dùng `sendfile`.

### Retention: hủy nguyên tập khi quá hạn

[[concepts/retention-policy|Retention policy]] mặc định là `cleanup.policy=delete`, với hai thước đo:

| Cấu hình topic | Mặc định | Ý nghĩa |
|---|---|---|
| `retention.ms` | 604800000 (7 ngày) | tập nào có timestamp lớn nhất quá hạn thì xóa; `-1` là không giới hạn |
| `retention.bytes` | -1 (tắt) | partition lớn hơn mức này thì xóa tập cũ nhất cho tới khi vừa; tính **mỗi partition** |

Bật cả hai thì tập thỏa một điều kiện là bị xóa. Broker kiểm tra mỗi `log.retention.check.interval.ms` (mặc định 5 phút), đổi tên tập thành `.deleted` rồi xóa file sau `file.delete.delay.ms` (mặc định 1 phút). Vì xóa theo tập, bản ghi đầu tiên của một tập sống cho tới khi bản ghi **mới nhất** của tập đó quá hạn. Một topic ghi đều đặn nhưng ít thì tập đang mở hiếm khi đầy 1 GiB, chỉ đóng khi đủ `segment.ms` 7 ngày, nên với `retention.ms` 1 ngày bản ghi đầu tập có thể sống khoảng 8 ngày.

Retention cũng là hạn chót cho consumer: tài liệu gọi `retention.ms` là "SLA về việc consumer phải đọc kịp". Consumer lag quá retention thì committed offset của nó trỏ vào tập đã bị xóa, và nó phải nhảy theo `auto.offset.reset` ([[posts/2026-12-13-kafka-consumer-groups|ga 4]]). Từ Kafka 4.2, `cleanup.policy` để rỗng nghĩa là giữ mãi. [[concepts/stream|Stream]] của RabbitMQ ([[posts/2026-11-21-rabbitmq-queue-types|ga 7 tuyến RabbitMQ]]) cũng dùng đúng cách này: `x-max-age` hoặc `x-max-length-bytes`, xóa theo cả segment.

### Log compaction: chép gọn, mỗi key giữ dòng cuối

Với topic `order-status` (key là mã đơn), mình đặt `cleanup.policy=compact`. [[concepts/log-compaction|Log compaction]] đảm bảo partition luôn giữ **ít nhất bản cuối** của mỗi key, nên dịch vụ tra cứu chỉ cần đọc từ đầu là có lại trạng thái hiện tại.

Việc dọn do **log cleaner** làm: một nhóm luồng nền trên broker (`log.cleaner.threads`, mặc định 1). Phần log đã dọn gọi là *tail*, phần chưa dọn từ đó tới cuối gọi là *head* (phần "bẩn"). Mỗi lượt, cleaner:

1. chọn log có tỉ lệ head trên tổng lớn nhất, miễn vượt `min.cleanable.dirty.ratio` (mặc định 0.5);
2. dựng một bảng băm gọn từ key sang offset cuối của key đó trong head (24 byte mỗi mục);
3. chép lại các tập đã đóng từ đầu, bỏ bản ghi nào có bản mới hơn cùng key, rồi tráo tập mới vào ngay (chỉ cần thêm chỗ cho một tập, không phải cả log).

Không có gì để dọn thì cleaner nghỉ `log.cleaner.backoff.ms` (mặc định 15 giây). `min.compaction.lag.ms` (mặc định 0) giữ bản ghi mới khỏi bị dọn trong một khoảng; `max.compaction.lag.ms` (mặc định vô hạn) ép dọn dù tỉ lệ bẩn chưa tới.

Bốn bảo đảm cần nhớ: thứ tự không đổi (chỉ bỏ bớt, không sắp lại); **offset không đổi** (offset đã bị dọn vẫn hợp lệ, đọc từ đó sẽ nhận bản ghi kế tiếp còn lại); consumer theo kịp head thấy mọi bản ghi; consumer đọc từ đầu thấy ít nhất trạng thái cuối của mọi key.

**Tombstone** là bản ghi có key và value `null`. Nó xóa mọi bản cũ của key đó, còn bản thân tombstone được giữ thêm `delete.retention.ms` (mặc định 1 ngày) rồi mới bị dọn, để consumer kịp thấy "đơn này đã bị xóa". Topic compact bắt buộc có key: broker từ chối bản ghi không key. Kafka cũng tự dùng compaction cho topic nội bộ `__consumer_offsets`, nơi lưu committed offset ở ga 4. Hai chính sách ghép được: `cleanup.policy=compact,delete` chép gọn rồi vẫn xóa tập quá hạn, hợp với "trạng thái các đơn trong 30 ngày gần nhất".

### Tiered storage: tập cũ sang kho xa

[[concepts/tiered-storage|Tiered storage]] (KIP-405) chia lưu trữ làm hai tầng: tầng gần là đĩa broker như cũ, tầng xa là một kho ngoài như S3 hay HDFS. Tập đã đóng được chép lên kho xa; trên đĩa broker chỉ giữ theo `local.retention.ms` / `local.retention.bytes` (mặc định `-2`, tức bằng `retention.*`), còn `retention.ms` / `retention.bytes` tính cho toàn bộ dữ liệu, kể cả phần trên kho xa. Lịch sử 1 năm có thể là `local.retention.ms` 1 ngày và `retention.ms` 365 ngày. Consumer không phải đổi gì: đọc offset cũ thì broker lấy tập đó từ kho xa.

Điều mình suýt hiểu sai: **Kafka không kèm sẵn cách nói chuyện với S3**. `RemoteStorageManager` chỉ là một interface; broker phải bật `remote.log.storage.system.enable=true` và trỏ `remote.log.storage.manager.class.name` / `class.path` tới một plugin cài thêm. Phần siêu dữ liệu (`RemoteLogMetadataManager`) thì có sẵn bản mặc định lưu trong một topic nội bộ. Từng topic bật bằng `remote.storage.enable=true`. Tài liệu 4.4 liệt kê giới hạn: không hỗ trợ topic compact, và phải tắt tiered storage trên mọi topic trước khi tắt ở broker.

Về trạng thái: tính năng vào Kafka từ 3.6 dạng early access và được công bố production-ready ở 3.9; tài liệu 4.4 dẫn tới ghi chú "Tiered Storage GA". Các bản 4.x vẫn đang chỉnh nó. Bản 4.3 thêm `follower.fetch.last.tiered.offset.enable` (KIP-1023, follower mới khỏi tải lại phần đã lên kho xa) và `remote.log.metadata.topic.min.isr` mặc định 2 (KIP-1235); bản 4.3.2 sửa một lỗi nghiêm trọng khi retention theo kích thước có thể xóa dữ liệu còn trong hạn sau khi đổi leader. Bản 4.4 thêm `remote.copy.lag.ms` / `remote.copy.lag.bytes` (KIP-1241) để hoãn việc đẩy tập lên, và chuyển plugin sang dùng `node.id` (KIP-1232). Cụm lab của tuyến không có plugin nào, nên phần này chỉ dừng ở giải thích.

## Ví dụ chạy được

Dùng cụm 3 broker của [[posts/2026-12-13-kafka-log|ga 1]] ([cluster.sh](../code/kafka-log/cluster.sh)):

```bash
# Kafka 4.4.0 từ https://kafka.apache.org/downloads, giải nén rồi đặt KAFKA_HOME
bash cluster.sh main 19091 up
npm i kafkajs@2.2.4
bash segments.sh
node compaction.ts
```

### (a) Một partition thành nhiều segment

[Tải script](../code/kafka-storage/segments.sh). Script tạo `kfk6-orders-log` với `segment.bytes` 1 MiB (mức nhỏ nhất), ghi 4000 sự kiện khoảng 900 byte bằng `kafka-console-producer.sh`, hỏi broker thư mục dữ liệu bằng `kafka-log-dirs.sh`, rồi dùng `kafka-dump-log.sh` đọc tập thứ hai:

```bash
  if $B/kafka-topics.sh --bootstrap-server $BROKERS --create --topic $TOPIC --partitions 1 --replication-factor 3 \
       --config segment.bytes=1048576 2>&1 | q | grep -q 'Created topic'; then break; fi
# ...
DIRS=$($B/kafka-log-dirs.sh --bootstrap-server $BROKERS --describe --topic-list $TOPIC 2>&1 | q | grep '^{')
DATA=$(echo "$DIRS" | grep -o '"logDir":"[^"]*"' | head -1 | cut -d'"' -f4)
# ...
$B/kafka-dump-log.sh --files "$SECOND" 2>&1 | q | grep '^baseOffset' | head -3 \
  | sed -E 's/^(baseOffset: [0-9]+ lastOffset: [0-9]+ count: [0-9]+).* position: ([0-9]+).* size: ([0-9]+).*/  \1 position: \2 size: \3/'
```

```text
Thư mục partition: kfk6-orders-log-0
  00000000000000000000  .log 1039541  .index      512  .timeindex      528 byte
  00000000000000001170  .log 1041755  .index      512  .timeindex      264 byte
  00000000000000002340  .log 1041755  .index      512  .timeindex      240 byte
  00000000000000003510  .log  436338  .index 10485760  .timeindex 10485756 byte
kafka-log-dirs.sh báo partition nặng 3559389 byte trên mỗi broker
Số segment: 4, segment đang mở (active): 00000000000000003510.log
kafka-dump-log.sh, 3 batch đầu của segment thứ hai:
  baseOffset: 1170 lastOffset: 1187 count: 18 position: 0 size: 16027
  baseOffset: 1188 lastOffset: 1205 count: 18 position: 16027 size: 16027
  baseOffset: 1206 lastOffset: 1223 count: 18 position: 32054 size: 16027
Offset kế tiếp (log end offset): 4000
Kiểm tra: 5/5 đúng
```

Ba tập đầu đầy khoảng 1 MiB và tên đúng bằng offset đầu tiên (`1170` là batch đầu của tập thứ hai). Tập `3510` đang mở có `.index` 10 MiB: broker cấp sẵn chỗ cho index (`segment.index.bytes`, mặc định 10 MiB) và chỉ thu nhỏ khi đóng tập. Index thưa thấy rõ: 512 byte là 64 mục 8 byte, gần một mục cho mỗi batch 16 KB.

### (b) Compaction trên topic trạng thái đơn

[Tải script](../code/kafka-storage/compaction.ts). Topic `kfk6-order-status` một partition, ghi 5 lượt cách nhau 1,5 giây (lớn hơn `segment.ms` 1 giây nên mỗi lượt mở một tập mới), có một tombstone cho đơn `DH-1002`. Lượt cuối nằm trong tập đang mở nên không bao giờ bị dọn:

```ts
      configEntries: [
        { name: 'cleanup.policy', value: 'compact' },        // giữ bản cuối theo key thay vì xóa theo tuổi
        { name: 'segment.ms', value: '1000' },               // segment đang mở chỉ sống 1 giây (lab), để sớm thành segment cũ
        { name: 'min.cleanable.dirty.ratio', value: '0.01' }, // mặc định 0.5; lab hạ xuống để cleaner chịu chạy ngay
        { name: 'min.compaction.lag.ms', value: '15000' },   // bản ghi mới dưới 15 giây thì chưa được dọn
      ] }] });
// ...
  [['DH-1001', 'da-giao'], ['DH-1002', null]],   // null = tombstone: đơn DH-1002 bị xóa khỏi bảng trạng thái
  [['DH-1004', 'da-tao']],                        // lượt cuối nằm trong segment đang mở, không bao giờ bị dọn
// ...
const err = await p2.send({ topic: TOPIC, messages: [{ value: 'khong-co-key' }] }).then(() => null, (e) => e);
```

```text
Trước khi dọn: 11 bản ghi
  0:DH-1001=da-tao 1:DH-1002=da-tao 2:DH-1003=da-tao 3:DH-1001=da-thanh-toan 4:DH-1002=da-thanh-toan 5:DH-1003=da-thanh-toan
  6:DH-1001=dang-dong-goi 7:DH-1002=da-huy 8:DH-1001=da-giao 9:DH-1002=null 10:DH-1004=da-tao
Sau khi cleaner chạy (chờ khoảng 20 giây): 4 bản ghi
  5:DH-1003=da-thanh-toan 8:DH-1001=da-giao 9:DH-1002=null 10:DH-1004=da-tao
Ghi bản ghi không có key: INVALID_RECORD
Offset kế tiếp vẫn là 11: bản ghi mới sẽ nhận offset 11, không lấp chỗ trống
Kiểm tra: 8/8 đúng
```

Mỗi mã đơn còn đúng dòng cuối, tombstone của `DH-1002` vẫn nằm ở offset 9, và offset nhảy 5 → 8. Thời gian chờ 20 đến 30 giây trên máy lab (một máy 4 vCPU chạy cả ba broker) đến từ `min.compaction.lag.ms` 15 giây cộng nhịp nghỉ 15 giây của cleaner; con số này không đại diện cho production.

Nhìn thẳng vào đĩa sau khi dọn (đường dẫn là `log.dirs` của node 1 trong lab):

```text
$ ls -l .../kfk6-order-status-0 | grep '\.log'
      190 00000000000000000000.log
      121 00000000000000000000.log.deleted
      142 00000000000000000003.log.deleted
      108 00000000000000000006.log.deleted
       96 00000000000000000008.log.deleted
       81 00000000000000000010.log
$ kafka-dump-log.sh --files .../00000000000000000000.log --print-data-log
baseOffset: 3 lastOffset: 5 count: 1 ... deleteHorizonMs: OptionalLong.empty ...
| offset: 5 ... key: DH-1003 payload: da-thanh-toan
baseOffset: 8 lastOffset: 9 count: 2 ... deleteHorizonMs: OptionalLong[1797185303615] ...
| offset: 8 ... key: DH-1001 payload: da-giao
| offset: 9 ... keySize: 7 valueSize: -1 ... key: DH-1002
Non-consecutive offsets in .../00000000000000000000.log
  -1 is followed by 5
  5 is followed by 8
```

Bốn tập cũ (bắt đầu ở 0, 3, 6, 8) đã được chép thành một tập 190 byte mang tên `0`; bốn tập cũ chỉ còn nằm đó dưới tên `.deleted` khoảng một phút (`file.delete.delay.ms`) rồi biến mất. Batch giữ nguyên `baseOffset: 3 lastOffset: 5` nhưng `count: 1`. Batch chứa tombstone mang `deleteHorizonMs`: mốc mà sau đó tombstone được phép bị dọn, bằng lúc dọn cộng `delete.retention.ms` 1 ngày.

## Hiểu lầm và bẫy hay gặp

### "Consumer đọc xong thì Kafka xóa tin"

Đọc không xóa gì. Chỉ retention hoặc compaction xóa, và cả hai không quan tâm có ai đã đọc chưa. Consumer chậm hơn retention sẽ mất dữ liệu chưa đọc, không phải được broker giữ hộ.

### "`retention.ms` 1 ngày nghĩa là bản ghi biến mất đúng sau 1 ngày"

Xóa theo tập, tập đang mở không bị xóa, broker chỉ kiểm mỗi 5 phút và chờ thêm 1 phút mới xóa file. Bản ghi có thể sống nhiều ngày quá hạn. Nếu cần bảo đảm dữ liệu biến mất đúng hạn (ví dụ dữ liệu cá nhân), đừng dựa vào con số retention; tính cả `segment.ms` vào, hoặc đừng đưa dữ liệu đó vào log.

### "Topic compact lúc nào cũng chỉ có một bản mỗi key"

Chỉ phần tail đã dọn mới gọn. Head và tập đang mở vẫn đầy bản trùng, và cleaner chỉ chạy khi tỉ lệ bẩn vượt ngưỡng. Consumer nạp lại trạng thái phải chịu được nhiều bản cho cùng key, lấy bản sau đè bản trước, giống [[concepts/idempotent-consumer|idempotent consumer]].

### "Tombstone xóa key ngay và mãi mãi"

Tombstone chỉ đánh dấu; các bản cũ biến mất ở lượt dọn kế tiếp, và chính tombstone bị dọn sau `delete.retention.ms`. Một consumer dựng lại bảng từ đầu mà chậm hơn 1 ngày có thể thấy bản cũ của key nhưng không thấy tombstone, và giữ lại một đơn đã xóa.

### "Bật tiered storage bằng một dòng cấu hình"

Kafka chỉ có interface. Thiếu plugin `RemoteStorageManager` thì broker không có chỗ nào để đẩy tập lên, và topic compact không dùng được tiered storage.

## Câu hỏi tự kiểm tra

> [!question]- Topic để mặc định `segment.bytes` 1 GiB, `segment.ms` 7 ngày, đặt `retention.ms` 1 ngày, và chỉ ghi 100 MB mỗi ngày. Bản ghi đầu tiên sống bao lâu?
> Khoảng 8 ngày. Tập đang mở cần 10 ngày mới đầy 1 GiB, nên nó chỉ đóng khi đủ 7 ngày tuổi. Lúc đó bản ghi mới nhất của tập vừa được ghi, phải chờ thêm 1 ngày nữa nó mới quá hạn, rồi thêm tối đa 5 phút kiểm tra và 1 phút xóa file.

> [!question]- Sau khi dọn như trong ví dụ (b), một consumer bắt đầu đọc từ offset 6 thì nhận được gì?
> Offset 6 và 7 đã bị dọn nhưng vẫn là vị trí hợp lệ. Đọc từ 6 nhận bản ghi kế tiếp còn lại: offset 8 (`DH-1001=da-giao`), rồi 9 và 10.

> [!question]- Đặt `retention.bytes` 10 GB cho topic 12 partition, hệ số sao chép 3, sao cụm vẫn dùng tới khoảng 360 GB cho topic đó?
> `retention.bytes` tính cho mỗi partition, không cho cả topic: 12 × 10 GB = 120 GB một bản, nhân 3 bản sao là 360 GB. Cộng thêm tập đang mở của mỗi partition, vì nó không bị xóa.

> [!question]- Hạ `min.cleanable.dirty.ratio` từ 0.5 xuống 0.1 thì được gì, mất gì?
> Log gọn hơn (tối đa khoảng 10% là bản trùng thay vì 50%), nhưng cleaner chạy thường xuyên hơn, mỗi lượt dọn ít hơn, tốn thêm I/O và CPU trên broker.

> [!question]- Dịch vụ tra cứu đơn dựng lại bảng từ topic compact, thấy đơn `DH-1002` vẫn còn dù hệ thống đã ghi tombstone từ tuần trước. Nghi ngờ đầu tiên là gì?
> Trước hết: code của dịch vụ có coi value `null` là "xóa key" không, hay chỉ bỏ qua bản ghi rỗng. Nếu có, nghi ngờ thứ hai là dịch vụ đọc chậm hoặc tắt lâu hơn `delete.retention.ms` (1 ngày): nó đã nạp bản cũ của `DH-1002`, rồi tombstone bị dọn trước khi nó đọc tới, nên bảng của nó không bao giờ biết đơn đã bị xóa. Dựng lại bảng từ đầu, đọc hết log trong vòng 1 ngày, sẽ không còn `DH-1002`.

> [!question]- Muốn giữ topic `orders` 1 năm trên đĩa broker nhỏ bằng tiered storage, cần những gì?
> Broker bật `remote.log.storage.system.enable`, cài một plugin `RemoteStorageManager` cho kho xa; topic đặt `remote.storage.enable=true`, `local.retention.ms` ngắn (ví dụ 1 ngày) và `retention.ms` 1 năm. Topic phải là `delete`, không phải `compact`.

Xem lại thứ tự học ở [[series/kafka|tuyến Kafka]].

## Tham khảo

- [Kafka Documentation: Persistence](https://kafka.apache.org/documentation/#persistence) và [Efficiency](https://kafka.apache.org/documentation/#maximizingefficiency) (ghi tuần tự, page cache, sendfile)
- [Kafka Documentation: Log](https://kafka.apache.org/documentation/#log) (segment, đọc theo offset, xóa theo tập)
- [Kafka Documentation: Log Compaction](https://kafka.apache.org/documentation/#compaction)
- [Kafka Documentation: Topic Configs](https://kafka.apache.org/documentation/#topicconfigs) (giá trị mặc định của `segment.*`, `retention.*`, `cleanup.policy`, `delete.retention.ms`)
- [Kafka Documentation: Tiered Storage](https://kafka.apache.org/documentation/#tiered_storage) và [KIP-405: Kafka Tiered Storage](https://cwiki.apache.org/confluence/display/KAFKA/KIP-405%3A+Kafka+Tiered+Storage)
- [Kafka Documentation: Upgrading](https://kafka.apache.org/documentation/#upgrade) (thay đổi của 4.0 đến 4.4)
