#!/bin/bash
# Dựng một cụm Kafka 4.4.0 ba node trên máy mình (KRaft, mỗi node vừa là broker vừa là controller).
# Cần Java 17+ và bản Kafka tải từ https://kafka.apache.org/downloads (giải nén, đặt KAFKA_HOME).
# Dùng: cluster.sh <tên> <base> up|down|status|stop <n>|start <n>|reset
#   broker ở cổng base+n (n = 1..3), controller ở base+100+n. Các ví dụ trong tuyến dùng: cluster.sh main 19091 up
#   (broker 19092, 19093, 19094). Dữ liệu nằm trong $KC_ROOT (mặc định ~/kafka-local).
set -e
K=${KAFKA_HOME:-$HOME/kafka_2.13-4.4.0}; NAME=$1; BASE=$2; CMD=$3; N=$4; D=${KC_ROOT:-$HOME/kafka-local}/kc-$NAME
mkdir -p $D
conf() { local i=$1; cat > $D/node$i.properties <<C
process.roles=broker,controller
node.id=$i
controller.quorum.bootstrap.servers=localhost:$((BASE+101)),localhost:$((BASE+102)),localhost:$((BASE+103))
listeners=PLAINTEXT://localhost:$((BASE+i)),CONTROLLER://localhost:$((BASE+100+i))
advertised.listeners=PLAINTEXT://localhost:$((BASE+i)),CONTROLLER://localhost:$((BASE+100+i))
controller.listener.names=CONTROLLER
listener.security.protocol.map=PLAINTEXT:PLAINTEXT,CONTROLLER:PLAINTEXT
inter.broker.listener.name=PLAINTEXT
log.dirs=$D/data$i
num.partitions=3
default.replication.factor=3
min.insync.replicas=2
offsets.topic.replication.factor=3
transaction.state.log.replication.factor=3
transaction.state.log.min.isr=2
group.initial.rebalance.delay.ms=0
C
}
startn() { (KAFKA_HEAP_OPTS="-Xmx512m -Xms256m" setsid nohup $K/bin/kafka-server-start.sh $D/node$1.properties > $D/node$1.log 2>&1 & echo $! > $D/node$1.pid); }
stopn() { local p; p=$(pgrep -f "kafka-server-start.sh $D/node$1.properties|$D/node$1.properties" | head -5); [ -n "$p" ] && kill $p || true; }
case $CMD in
  reset) for i in 1 2 3; do stopn $i; done; sleep 3; rm -rf $D/data*; for i in 1 2 3; do conf $i; done
         CID=$($K/bin/kafka-storage.sh random-uuid 2>/dev/null|tail -1); IC=""
         for i in 1 2 3; do IC="$IC${IC:+,}$i@localhost:$((BASE+100+i)):$($K/bin/kafka-storage.sh random-uuid 2>/dev/null|tail -1)"; done
         for i in 1 2 3; do $K/bin/kafka-storage.sh format -t $CID -c $D/node$i.properties --initial-controllers "$IC" >/dev/null 2>&1; done; echo "formatted $D";;
  up) [ -d $D/data1 ] || $0 $NAME $BASE reset; for i in 1 2 3; do startn $i; done; sleep 20; grep -h -m1 "Kafka Server started" $D/node*.log | wc -l;;
  down) for i in 1 2 3; do stopn $i; done;;
  stop) stopn $N;;
  start) startn $N;;
  status) $K/bin/kafka-metadata-quorum.sh --bootstrap-server localhost:$((BASE+1)) describe --status 2>/dev/null | grep -E 'LeaderId|CurrentVoters' ;;
esac
