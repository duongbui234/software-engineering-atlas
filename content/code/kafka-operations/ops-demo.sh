#!/bin/bash
# Ga 7 tuyến Kafka: KRaft, consumer lag, số partition và share group trên một cụm 3 node dựng bằng cluster.sh.
# Dùng: bash ops-demo.sh   (cần cụm đang chạy: bash ../kafka-log/cluster.sh main 19091 up)
#   KAFKA_HOME   thư mục Kafka 4.4.0 (mặc định ~/kafka_2.13-4.4.0)
#   KAFKA_BROKERS, CLUSTER_NAME, CLUSTER_BASE: cụm cần thử (mặc định main, 19091 → broker 19092..19094)
# Phần 1 DỪNG node đang làm leader controller rồi chạy lại nó: chỉ chạy trên cụm thử nghiệm của bạn.
set -u
K=${KAFKA_HOME:-$HOME/kafka_2.13-4.4.0}
BROKERS=${KAFKA_BROKERS:-localhost:19092,localhost:19093,localhost:19094}
NAME=${CLUSTER_NAME:-main}; BASE=${CLUSTER_BASE:-19091}
DIR=$(cd "$(dirname "$0")" && pwd); CLUSTER="$DIR/../kafka-log/cluster.sh"
OUT=$(mktemp -d); STOPPED=""; ok=0; total=0
q() { "$@" 2>&1 | grep -v 'JAVA_TOOL_OPTIONS'; }               # chạy CLI, bỏ dòng nhiễu của JVM
check() { total=$((total+1)); if eval "$1"; then ok=$((ok+1)); else echo "SAI: $2"; fi; }
broker_of() { echo "localhost:$((BASE+$1))"; }                 # node n nghe ở cổng BASE+n
restore() { [ -n "$STOPPED" ] && KAFKA_HOME=$K bash "$CLUSTER" $NAME $BASE start $STOPPED && STOPPED=""; }
trap restore EXIT

echo "== 1. KRaft: ai giữ metadata của cụm"
B=${BROKERS%%,*}
leader() { q $K/bin/kafka-metadata-quorum.sh --bootstrap-server $1 describe --status | awk '/^LeaderId/{print $2}'; }
OLD=$(leader $B)
EPOCH=$(q $K/bin/kafka-metadata-quorum.sh --bootstrap-server $B describe --status | awk '/^LeaderEpoch/{print $2}')
q $K/bin/kafka-metadata-quorum.sh --bootstrap-server $B describe --replication | awk 'NR==1{print "  NodeId LogEndOffset Lag Status"} NR>1{print "  "$1, $3, $4, $7}'
echo "leader controller: node $OLD (epoch $EPOCH). Dừng node $OLD..."
STOPPED=$OLD; KAFKA_HOME=$K bash "$CLUSTER" $NAME $BASE stop $OLD
OTHER=1; [ "$OLD" = 1 ] && OTHER=2; OB=$(broker_of $OTHER)
NEW=$OLD; for i in $(seq 1 30); do sleep 1; NEW=$(leader $OB); [ -n "$NEW" ] && [ "$NEW" != "$OLD" ] && [ "$NEW" != "-1" ] && break; done
NEPOCH=$(q $K/bin/kafka-metadata-quorum.sh --bootstrap-server $OB describe --status | awk '/^LeaderEpoch/{print $2}')
echo "leader mới: node $NEW (epoch $NEPOCH)"
check '[ "$NEW" != "$OLD" ] && [ "$NEPOCH" -gt "$EPOCH" ]' "phải có leader controller mới, epoch tăng"
q $K/bin/kafka-topics.sh --bootstrap-server $OB --delete --topic kfk7-after-failover >/dev/null; sleep 1
R=$(q $K/bin/kafka-topics.sh --bootstrap-server $OB --create --topic kfk7-after-failover --partitions 3 --replication-factor 2)
echo "tạo topic khi thiếu node $OLD: $R"
check '[[ "$R" == *"Created topic"* ]]' "cụm còn 2/3 controller vẫn phải ghi được metadata"
restore
for i in $(seq 1 60); do sleep 2; L=$(q $K/bin/kafka-metadata-quorum.sh --bootstrap-server $OB describe --replication | awk -v n=$OLD '$1==n{print $4}'); [ "$L" = 0 ] && q $K/bin/kafka-topics.sh --bootstrap-server $(broker_of $OLD) --list >/dev/null 2>&1 && break; done
echo "node $OLD chạy lại, lag metadata = $L"
check '[ "$L" = 0 ]' "node vừa chạy lại phải đuổi kịp metadata log"
q $K/bin/kafka-topics.sh --bootstrap-server $OB --delete --topic kfk7-after-failover >/dev/null

echo "== 2. Consumer lag và số partition"
KAFKA_BROKERS=$BROKERS node "$DIR/lag.ts" | sed 's/^/  /'
q $K/bin/kafka-consumer-groups.sh --bootstrap-server $B --describe --group kfk7-email > $OUT/lag.txt
awk '$1=="GROUP"||$2=="kfk7-orders"{printf "  %-12s %-9s %-14s %-14s %s\n", $2, $3, $4, $5, $6}' $OUT/lag.txt
CLI_LAG=$(awk '$2=="kfk7-orders"{s+=$6} END{print s}' $OUT/lag.txt)
check '[ "$CLI_LAG" = 700 ]' "kafka-consumer-groups.sh phải thấy tổng lag 700"
R=$(q $K/bin/kafka-topics.sh --bootstrap-server $B --alter --topic kfk7-orders --partitions 2 | grep -m1 -o 'The topic.*increase\.')
echo "giảm 3 → 2 partition: $R"
check '[[ "$R" == *"would not be an increase"* ]]' "không được giảm số partition"

echo "== 3. Share group: hai consumer cùng đọc MỘT partition"
SV=$(q $K/bin/kafka-features.sh --bootstrap-server $B describe | grep 'Feature: share.version' | grep -o 'FinalizedVersionLevel: [0-9]*' | awk '{print $2}')
echo "share.version đang ở mức ${SV:-0}"
if [ "${SV:-0}" -lt 2 ]; then   # 1 = share group, 2 = thêm DLQ (Kafka 4.4)
  q $K/bin/kafka-features.sh --bootstrap-server $B upgrade --feature share.version=2 | sed 's/^/  /'
fi
T=kfk7-emails; G=kfk7-email-share; DLQ=dlq.kfk7-emails     # tên DLQ phải bắt đầu bằng tiền tố "dlq."
q $K/bin/kafka-share-groups.sh --bootstrap-server $B --delete --group $G >/dev/null
for t in $T $DLQ; do q $K/bin/kafka-topics.sh --bootstrap-server $B --delete --topic $t >/dev/null; done; sleep 2
q $K/bin/kafka-topics.sh --bootstrap-server $B --create --topic $T --partitions 1 >/dev/null
q $K/bin/kafka-topics.sh --bootstrap-server $B --create --topic $DLQ --partitions 1 --config errors.deadletterqueue.group.enable=true >/dev/null
q $K/bin/kafka-configs.sh --bootstrap-server $B --alter --entity-type groups --entity-name $G \
  --add-config share.auto.offset.reset=earliest,share.delivery.count.limit=2,errors.deadletterqueue.topic.name=$DLQ >/dev/null
SC="$K/bin/kafka-console-share-consumer.sh --bootstrap-server $B --topic $T --group $G --formatter-property print.offset=true --formatter-property print.delivery=true"
for c in 1 2; do timeout 35 $SC --command-property share.acquire.mode=record_limit --command-property max.poll.records=1 > $OUT/c$c.txt 2>/dev/null & done
sleep 12
q $K/bin/kafka-share-groups.sh --bootstrap-server $B --describe --group $G --members > $OUT/members.txt
awk '$1=="'$G'"{print "  thành viên", $2, "→", $NF}' $OUT/members.txt
for i in $(seq 1 40); do echo "email-don-$i"; sleep 0.1; done | q $K/bin/kafka-console-producer.sh --bootstrap-server $B --topic $T
wait
N1=$(grep -c Offset $OUT/c1.txt); N2=$(grep -c Offset $OUT/c2.txt)
UNIQ=$(cat $OUT/c1.txt $OUT/c2.txt | grep -o 'Offset:[0-9]*' | sort -u | wc -l)
echo "consumer 1 nhận $N1 bản ghi, consumer 2 nhận $N2, khác nhau $UNIQ offset; vài dòng của consumer 1:"
head -3 $OUT/c1.txt | sed 's/^/  /'
check '[ "$(grep -c "$T:0" $OUT/members.txt)" = 2 ]' "cả hai thành viên được giao cùng partition $T:0"
check '[ "$N1" -gt 0 ] && [ "$N2" -gt 0 ] && [ $((N1+N2)) = 40 ] && [ "$UNIQ" = 40 ]' "40 bản ghi chia cho hai consumer, không trùng"

echo "email-loi" | q $K/bin/kafka-console-producer.sh --bootstrap-server $B --topic $T
timeout 30 $SC --release --timeout-ms 6000 2>/dev/null | grep Offset | sed 's/^/  release: /'
H=$(timeout 30 $K/bin/kafka-console-consumer.sh --bootstrap-server $B --topic $DLQ --from-beginning --timeout-ms 8000 \
  --formatter-property print.headers=true 2>/dev/null | grep -m1 '__dlq' | cut -f1 | tr ',' '\n' | grep -E 'offset|count|message' | sed 's/__dlq.errors.//' | paste -sd' ')
echo "  DLQ: $H"
check '[[ "$H" == *"delivery.count:2"* ]]' "bản ghi bị trả lại quá 2 lần phải vào DLQ"
echo "Kiểm tra: $ok/$total đúng"
rm -rf $OUT; [ $ok = $total ]
