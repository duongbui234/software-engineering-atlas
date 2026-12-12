#!/bin/bash
# Ga 6 tuyến Kafka: một partition là một thư mục gồm nhiều segment.
# Tạo topic kfk6-orders-log với segment 1 MiB (mức nhỏ nhất cho phép), ghi khoảng 3,6 MB sự kiện "đơn đã tạo",
# rồi liệt kê file trong thư mục partition và dùng kafka-dump-log.sh đọc vài batch.
# Dùng: bash segments.sh   (cần cụm của ga 1: cluster.sh main 19091 up)
set -eu
BROKERS=${KAFKA_BROKERS:-localhost:19092}
KAFKA_HOME=${KAFKA_HOME:-$HOME/kafka_2.13-4.4.0}
TOPIC=kfk6-orders-log
B=$KAFKA_HOME/bin
q() { grep -v 'Picked up JAVA_TOOL_OPTIONS' || true; }
pass=0; total=0
check() { total=$((total+1)); if eval "$2"; then pass=$((pass+1)); else echo "SAI: $1"; fi; }

# Xóa rồi tạo lại để chạy bao nhiêu lần cũng được (xóa là bất đồng bộ nên thử lại vài lần)
$B/kafka-topics.sh --bootstrap-server $BROKERS --delete --topic $TOPIC --if-exists 2>&1 | q >/dev/null
for i in $(seq 1 30); do
  if $B/kafka-topics.sh --bootstrap-server $BROKERS --create --topic $TOPIC --partitions 1 --replication-factor 3 \
       --config segment.bytes=1048576 2>&1 | q | grep -q 'Created topic'; then break; fi
  sleep 1
done

# Ghi 4000 sự kiện, mỗi dòng khoảng 900 byte: key<TAB>value
PAD=$(printf 'x%.0s' $(seq 1 820))
seq 1 4000 | awk -v pad="$PAD" '{printf "don-%d\t{\"orderId\":\"don-%d\",\"status\":\"CREATED\",\"pad\":\"%s\"}\n", $1, $1, pad}' \
  | $B/kafka-console-producer.sh --bootstrap-server $BROKERS --topic $TOPIC \
      --reader-property parse.key=true --reader-property key.separator=$'\t' --command-property acks=all 2>&1 | q

# Hỏi broker thư mục dữ liệu (log.dirs) của nó; cụm chạy trên máy này nên đọc được file trực tiếp
DIRS=$($B/kafka-log-dirs.sh --bootstrap-server $BROKERS --describe --topic-list $TOPIC 2>&1 | q | grep '^{')
DATA=$(echo "$DIRS" | grep -o '"logDir":"[^"]*"' | head -1 | cut -d'"' -f4)
SIZE=$(echo "$DIRS" | grep -o '"size":[0-9]*' | head -1 | cut -d: -f2)
DIR=$DATA/$TOPIC-0
echo "Thư mục partition: $TOPIC-0"
for f in "$DIR"/*.log; do
  b=${f%.log}
  printf '  %s  .log %7d  .index %8d  .timeindex %8d byte\n' "$(basename $b)" \
    "$(stat -c %s $f)" "$(stat -c %s $b.index)" "$(stat -c %s $b.timeindex)"
done
echo "kafka-log-dirs.sh báo partition nặng $SIZE byte trên mỗi broker"
NLOG=$(ls "$DIR"/*.log | wc -l)
FIRST=$(ls "$DIR"/*.log | head -1); ACTIVE=$(ls "$DIR"/*.log | tail -1)
echo "Số segment: $NLOG, segment đang mở (active): $(basename $ACTIVE)"

echo "kafka-dump-log.sh, 3 batch đầu của segment thứ hai:"
SECOND=$(ls "$DIR"/*.log | sed -n 2p)
$B/kafka-dump-log.sh --files "$SECOND" 2>&1 | q | grep '^baseOffset' | head -3 \
  | sed -E 's/^(baseOffset: [0-9]+ lastOffset: [0-9]+ count: [0-9]+).* position: ([0-9]+).* size: ([0-9]+).*/  \1 position: \2 size: \3/'

END=$($B/kafka-get-offsets.sh --bootstrap-server $BROKERS --topic $TOPIC 2>&1 | q | awk -F: '{print $3}')
SECOND_BASE=$((10#$(basename "$SECOND" .log)))
echo "Offset kế tiếp (log end offset): $END"

check "có ít nhất 3 segment" '[ "$NLOG" -ge 3 ]'
check "segment đầu tên theo offset 0" '[ "$(basename $FIRST)" = "00000000000000000000.log" ]'
check "segment cũ không vượt 1 MiB" '[ "$(stat -c %s "$FIRST")" -le 1048576 ]'
check "tên segment thứ hai là offset đầu tiên của nó" '$B/kafka-dump-log.sh --files "$SECOND" 2>&1 | grep -m1 "^baseOffset" | grep -q "^baseOffset: $SECOND_BASE "'
check "đủ 4000 bản ghi" '[ "$END" = "4000" ]'
echo "Kiểm tra: $pass/$total đúng"
[ "$pass" = "$total" ]
