#!/bin/bash
# Ga 4 tuyến Kafka: giao thức rebalance mới (KIP-848, group.protocol=consumer) bằng CLI chính thức.
# kafkajs chưa hỗ trợ giao thức này, nên ở đây dùng console consumer của Kafka 4.4.
# Chạy: bash new-protocol.sh (cần cụm Kafka 3 broker, xem ga 1).
set -u
BROKERS=${KAFKA_BROKERS:-localhost:19092}
KAFKA_HOME=${KAFKA_HOME:-$HOME/kafka_2.13-4.4.0}
B=$KAFKA_HOME/bin
T=kfk4-orders-v2
G=kfk4-kho-v2
TMP=$(mktemp -d)
q() { "$@" 2>&1 | grep -v 'Picked up JAVA_TOOL_OPTIONS'; }
ok=0; total=0
check() { total=$((total + 1)); if eval "$1"; then ok=$((ok + 1)); else echo "SAI: $2"; fi; }
wait_for() { for _ in $(seq 1 120); do eval "$1" && return 0; sleep 0.5; done; echo "hết giờ chờ: $2"; exit 1; }
trap 'kill $(jobs -p) 2>/dev/null; rm -rf $TMP' EXIT

# "máy-kho partition,partition" cho từng thành viên đã nhận đủ phần việc (current epoch = target epoch)
members() {
  q $B/kafka-consumer-groups.sh --bootstrap-server $BROKERS --describe --group $G --members --verbose |
    awk -v g=$G '$1 == g && NF >= 9 && $6 == $8 { split($7, a, ":"); print $4, a[2] }' | sort
}
consumed() { cat $TMP/c*.out 2>/dev/null | grep -c '^don-'; }

# Dọn lần chạy trước rồi tạo topic 3 partition
pkill -f "group $G " 2>/dev/null; sleep 1
q $B/kafka-consumer-groups.sh --bootstrap-server $BROKERS --delete --group $G > /dev/null
q $B/kafka-topics.sh --bootstrap-server $BROKERS --delete --topic $T --if-exists > /dev/null
wait_for "! q $B/kafka-topics.sh --bootstrap-server $BROKERS --list | grep -qx $T" "xóa topic"
wait_for "q $B/kafka-topics.sh --bootstrap-server $BROKERS --create --topic $T --partitions 3 --if-not-exists | grep -q $T" "tạo topic"
# 30 đơn có key, để đơn rải ra cả ba partition
send() { seq $1 $2 | awk '{ print "k" $1 ":don-" $1 }' |
  q $B/kafka-console-producer.sh --bootstrap-server $BROKERS --topic $T \
    --reader-property parse.key=true --reader-property key.separator=: > /dev/null; }
send 1 30

# Ba console consumer cùng group, bật giao thức mới
for i in 1 2 3; do
  $B/kafka-console-consumer.sh --bootstrap-server $BROKERS --topic $T --group $G --from-beginning \
    --command-property group.protocol=consumer --command-property client.id=kho-v2-$i > $TMP/c$i.out 2>&1 &
  echo $! > $TMP/p$i
done
stable() { q $B/kafka-consumer-groups.sh --bootstrap-server $BROKERS --describe --group $G --state | grep -q ' Stable '; }
wait_for '[ "$(members | wc -l)" = 3 ] && [ "$(consumed)" = 30 ] && stable' "3 thành viên đọc đủ 30 đơn"
echo "Topic $T: 3 partition, 3 console consumer với group.protocol=consumer đọc đủ $(consumed) đơn"

LIST=$(q $B/kafka-groups.sh --bootstrap-server $BROKERS --list | awk '$1 ~ /^kfk4-kho/ { print $1 " TYPE=" $2 " PROTOCOL=" $3 }' | sort)
echo "$LIST" | sed 's/^/Group: /'
check 'echo "$LIST" | grep -qx "$G TYPE=Consumer PROTOCOL=consumer"' "group kiểu Consumer"

STATE=$(q $B/kafka-consumer-groups.sh --bootstrap-server $BROKERS --describe --group $G --state | awk -v g=$G '$1 == g { print "ASSIGNMENT-STRATEGY=" $4 " STATE=" $5 " #MEMBERS=" $6 }')
echo "--state: $STATE"
check '[ "$STATE" = "ASSIGNMENT-STRATEGY=uniform STATE=Stable #MEMBERS=3" ]' "broker chia bằng uniform"

BEFORE=$(members)
echo "Chia partition: $(echo "$BEFORE" | tr ' \n' '= ')"
check '[ "$(echo "$BEFORE" | awk "{ print \$2 }" | tr , "\n" | sort | tr -d "\n")" = 012 ]' "mỗi partition đúng một chủ"

# Dừng kho-v2-2 (SIGTERM: consumer đóng gọn và rời group)
LOST=$(echo "$BEFORE" | awk '$1 == "kho-v2-2" { print $2 }')
kill $(cat $TMP/p2)
wait_for '[ "$(members | wc -l)" = 2 ] && [ "$(members | awk "{ print \$2 }" | tr , "\n" | sort | tr -d "\n")" = 012 ] && stable' "2 thành viên giữ đủ 3 partition"
AFTER=$(members)
echo "Dừng kho-v2-2 (giữ partition $LOST). Sau rebalance: $(echo "$AFTER" | tr ' \n' '= ')"
KEPT=1
for c in kho-v2-1 kho-v2-3; do
  old=$(echo "$BEFORE" | awk -v c=$c '$1 == c { print $2 }'); new=$(echo "$AFTER" | awk -v c=$c '$1 == c { print $2 }')
  echo ",$new," | grep -q ",$old," || KEPT=0
done
check '[ $KEPT = 1 ]' "máy còn lại giữ nguyên partition cũ"

# Tắt cả nhóm (commit offset khi đóng), gửi thêm 15 đơn rồi xem lag
kill $(cat $TMP/p1) $(cat $TMP/p3)
wait_for 'q $B/kafka-consumer-groups.sh --bootstrap-server $BROKERS --describe --group $G --state | grep -q Empty' "nhóm rỗng"
send 31 45
echo "Cả nhóm tắt, gửi thêm 15 đơn. --describe:"
DESC=$(q $B/kafka-consumer-groups.sh --bootstrap-server $BROKERS --describe --group $G | awk '$2 == "'$T'" { print $3, $4, $5, $6 }' | sort)
echo "PARTITION CURRENT-OFFSET LOG-END-OFFSET LAG"; echo "$DESC"
LAG=$(echo "$DESC" | awk '{ s += $4 } END { print s }')
CUR=$(echo "$DESC" | awk '{ s += $2 } END { print s }')
echo "Tổng committed offset = $CUR, tổng lag = $LAG"
check '[ "$CUR" = 30 ]' "committed offset dừng ở 30 đơn đã đọc"
check '[ "$LAG" = 15 ]' "lag = 15 đơn chưa đọc"
echo "Kiểm tra: $ok/$total đúng"
[ $ok = $total ]
