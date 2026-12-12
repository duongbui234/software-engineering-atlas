#!/bin/bash
# Ga 3 tuyến Kafka: dừng lần lượt hai broker của cụm 3 node, xem ISR co lại, leader đổi,
# và producer acks=all phản ứng ra sao; cuối cùng chạy lại hai broker và đọc lại toàn bộ sổ.
# Mặc định chạy trên cụm "main" dựng bằng ../kafka-log/cluster.sh (broker 19092, 19093, 19094):
#   bash failover.sh
# Cụm khác: KC_NAME=<tên> KC_BASE=<base> bash failover.sh   (broker ở base+1..base+3)
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
KC_NAME=${KC_NAME:-main}
KC_BASE=${KC_BASE:-19091}
export KAFKA_HOME=${KAFKA_HOME:-$HOME/kafka_2.13-4.4.0}
export KAFKA_BROKERS=${KAFKA_BROKERS:-localhost:$((KC_BASE+1)),localhost:$((KC_BASE+2)),localhost:$((KC_BASE+3))}

cluster() { bash "$HERE/../kafka-log/cluster.sh" "$KC_NAME" "$KC_BASE" "$@"; }
step() { node "$HERE/replicas.ts" "$@"; }
describe() { # dòng partition theo CLI chính thức (có cả cột Elr)
  "$KAFKA_HOME/bin/kafka-topics.sh" --bootstrap-server "$KAFKA_BROKERS" --describe --topic kfk3-orders 2>/dev/null \
    | grep 'Partition:' | sed -E 's/^[[:space:]]+/    CLI: /; s/\t/  /g'
}
STOPPED=""
restore() { for n in $STOPPED; do cluster start "$n"; done; STOPPED=""; }
trap restore EXIT # lỗi giữa chừng cũng chạy lại broker đã dừng

step setup
L1=$(step leader)
echo "[2] Dừng broker $L1 (đang là leader)"
cluster stop "$L1"; STOPPED="$L1"
step one-down "$L1"
describe
L2=$(step leader)
echo "[3] Dừng thêm broker $L2 (leader mới)"
cluster stop "$L2"; STOPPED="$L1 $L2"
step two-down
echo "[4] Chạy lại broker $L1 và $L2"
restore
step restored
