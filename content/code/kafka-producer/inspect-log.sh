#!/bin/bash
# Ga 2 tuyến Kafka: soi log thật trên đĩa broker bằng CLI chính thức. Chạy sau producer-demo.ts.
# 1) Java client (kafka-console-producer) chọn partition cho key có giống kafkajs không?
# 2) kafka-dump-log: producerId và sequence của từng lô trong hai topic kfk2-retry-*.
BROKERS=${KAFKA_BROKERS:-localhost:19092}
KAFKA_HOME=${KAFKA_HOME:-$HOME/kafka_2.13-4.4.0}
DATA=${KC_DATA:-$HOME/kafka-local/kc-main/data1}   # thư mục log.dirs của một broker (cluster.sh: kc-main/data1)
B=$KAFKA_HOME/bin; T=kfk2-java-check; quiet() { grep -v 'JAVA_TOOL_OPTIONS'; }

$B/kafka-topics.sh --bootstrap-server $BROKERS --delete --topic $T --if-exists 2>&1 | quiet
until $B/kafka-topics.sh --bootstrap-server $BROKERS --create --topic $T --partitions 3 --replication-factor 3 >/dev/null 2>&1; do sleep 1; done
printf 'DH-1001:da-tao\nDH-1002:da-tao\nDH-1003:da-tao\nDH-1004:da-tao\n' |
  $B/kafka-console-producer.sh --bootstrap-server $BROKERS --topic $T --reader-property parse.key=true --reader-property key.separator=: 2>&1 | quiet
GOT=$($B/kafka-console-consumer.sh --bootstrap-server $BROKERS --topic $T --from-beginning --max-messages 4 --timeout-ms 15000 \
  --formatter-property print.partition=true --formatter-property print.key=true 2>/dev/null | awk '{sub("Partition:","",$1); print $2 ":" $1}' | sort | tr '\n' ' ')
echo "Java client, key -> partition: $GOT"
WANT="DH-1001:0 DH-1002:2 DH-1003:0 DH-1004:2 "   # kết quả kafkajs ở phần (a) của producer-demo.ts
[ "$GOT" = "$WANT" ] && echo "  khớp với kafkajs (cùng murmur2)" || { echo "  KHÔNG khớp: mong $WANT"; exit 1; }

for t in kfk2-retry-plain kfk2-retry-idem; do
  echo "$t:"
  $B/kafka-dump-log.sh --files $DATA/$t-0/00000000000000000000.log --print-data-log 2>&1 | quiet |
    awk '{ for (i = 1; i < NF; i++) v[$i] = $(i + 1) }   # đọc theo tên trường "tên: giá trị"
         /^baseOffset/ { printf "  lô từ offset %s: %s bản ghi, producerId %s, epoch %s, baseSequence %s\n", v["baseOffset:"], v["count:"], v["producerId:"], v["producerEpoch:"], v["baseSequence:"] }
         /^\| offset/  { printf "    offset %s: key %s, value %s\n", v["offset:"], v["key:"], v["payload:"] }'
done
