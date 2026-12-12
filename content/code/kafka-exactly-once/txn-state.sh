#!/bin/bash
# Ga 5 tuyến Kafka: nhìn vào bên trong sau khi chạy eos.ts, bằng công cụ chính thức của Kafka 4.4.0.
# 1) coordinator giữ gì cho mỗi transactional.id  2) marker COMMIT/ABORT nằm ngay trong log của partition.
# Dùng: bash txn-state.sh   (KC_DATA = thư mục dữ liệu của một node, mặc định của cluster.sh main)
BROKERS=${KAFKA_BROKERS:-localhost:19092}
KAFKA_HOME=${KAFKA_HOME:-$HOME/kafka_2.13-4.4.0}
KC_DATA=${KC_DATA:-${KC_ROOT:-$HOME/kafka-local}/kc-main/data1}
run() { "$KAFKA_HOME/bin/$@" 2>&1 | grep -v 'Picked up JAVA_TOOL_OPTIONS'; }

echo "== Sổ của coordinator (__transaction_state)"
for id in kfk5-tx-a kfk5-tx-fence kfk5-billing-0; do
  run kafka-transactions.sh --bootstrap-server "$BROKERS" describe --transactional-id "$id" |
    awk 'NR>1 { printf "%-15s coordinator=%s producerId=%s epoch=%s state=%s\n", $2, $1, $3, $4, $5 }'
done

echo "== Log của partition kfk5-demo-0 (offset, epoch, nội dung)"
run kafka-dump-log.sh --print-data-log --files "$KC_DATA/kfk5-demo-0/00000000000000000000.log" |
  awk '/^baseOffset/ { for (i = 1; i <= NF; i++) if ($i == "producerEpoch:") ep = $(i + 1) }
       /^\| offset/ { for (i = 1; i <= NF; i++) { if ($i == "offset:") o = $(i + 1)
                        if ($i == "payload:") v = $(i + 1); if ($i == "endTxnMarker:") v = "[marker " $(i + 1) "]" }
                      printf "  %2s  epoch %s  %s\n", o, ep, v }'
