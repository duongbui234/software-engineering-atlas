// Ga 1 tuyến Kafka: topic "đơn đã tạo" chia 3 partition, ghi vài đơn có key, rồi để hai bộ phận
// (hai consumer group khác nhau) cùng đọc lại từ đầu. Đọc không xóa gì: dữ liệu vẫn nằm trong log.
// Chạy: node orders-log.ts   (cụm 3 broker dựng bằng cluster.sh, cần kafkajs 2.2.4)
import assert from 'node:assert/strict';
import { Kafka, logLevel, Partitioners } from 'kafkajs';

const brokers = (process.env.KAFKA_BROKERS ?? 'localhost:19092,localhost:19093,localhost:19094').split(',');
const kafka = new Kafka({ clientId: 'kfk1-demo', brokers, logLevel: logLevel.NOTHING });
const TOPIC = 'kfk1-orders';
const GROUPS = ['kfk1-kho', 'kfk1-thong-ke'];

// 1. Làm sạch rồi tạo topic 3 partition, mỗi partition 3 bản sao (script chạy lại bao nhiêu lần cũng được)
const admin = kafka.admin();
await admin.connect();
await admin.deleteGroups(GROUPS).catch(() => {});
if ((await admin.listTopics()).includes(TOPIC)) {
  await admin.deleteTopics({ topics: [TOPIC] });
  while ((await admin.listTopics()).includes(TOPIC)) await new Promise((r) => setTimeout(r, 300));
}
// broker có thể chưa xóa xong ở phía sau: thử tạo lại vài lần
for (let i = 0; ; i++) {
  try {
    await admin.createTopics({ topics: [{ topic: TOPIC, numPartitions: 3, replicationFactor: 3 }], waitForLeaders: true });
    break;
  } catch (e) {
    if (i >= 20) throw e;
    await new Promise((r) => setTimeout(r, 500));
  }
}

// 2. Ghi 9 đơn. Key = mã người mua: đơn của cùng một người luôn vào cùng một partition
const orders = [
  ['u-an', 'D-1001'], ['u-binh', 'D-1002'], ['u-chi', 'D-1003'],
  ['u-an', 'D-1004'], ['u-dung', 'D-1005'], ['u-binh', 'D-1006'],
  ['u-an', 'D-1007'], ['u-chi', 'D-1008'], ['u-dung', 'D-1009'],
];
const producer = kafka.producer({ createPartitioner: Partitioners.DefaultPartitioner });
await producer.connect();
for (const [buyer, id] of orders) {
  await producer.send({
    topic: TOPIC,
    messages: [{ key: buyer, value: JSON.stringify({ don: id, sku: 'tai-nghe', sl: 1 }), headers: { nguon: 'checkout' } }],
  });
}
await producer.disconnect();

// 3. Offset đầu (low) và offset kế tiếp sẽ được ghi (high) của từng partition
const ends = await admin.fetchTopicOffsets(TOPIC);
ends.sort((a, b) => a.partition - b.partition);
console.log('Offset từng partition:', ends.map((p) => `p${p.partition} [${p.low}, ${p.high})`).join('  '));

// 4. Mỗi bộ phận là một consumer group riêng, đọc từ đầu topic
type Row = { p: number; off: number; key: string; don: string; ts: string; nguon: string };
async function readAll(groupId: string): Promise<Row[]> {
  const consumer = kafka.consumer({ groupId });
  await consumer.connect();
  await consumer.subscribe({ topic: TOPIC, fromBeginning: true });
  const rows: Row[] = [];
  await new Promise<void>((done) => {
    consumer.run({
      eachMessage: async ({ partition, message }) => {
        rows.push({
          p: partition, off: Number(message.offset), key: String(message.key),
          don: JSON.parse(String(message.value)).don, ts: message.timestamp,
          nguon: String(message.headers?.nguon),
        });
        if (rows.length === orders.length) done();
      },
    });
  });
  await consumer.disconnect();
  return rows;
}

const byPartition = (rows: Row[]) =>
  [0, 1, 2].map((p) => rows.filter((r) => r.p === p).sort((a, b) => a.off - b.off));
const show = (rows: Row[]) =>
  byPartition(rows).map((list, p) => `p${p}: ` + list.map((r) => `${r.off}:${r.key}/${r.don}`).join(' ')).join('\n  ');

const kho = await readAll(GROUPS[0]);
console.log(`Bộ phận kho (${GROUPS[0]}) đọc ${kho.length} bản ghi:\n  ${show(kho)}`);
console.log('Thứ tự gửi:   ', orders.map(([, id]) => id).join(' '));
console.log('Thứ tự kho nhận:', kho.map((r) => r.don).join(' '));
const thongKe = await readAll(GROUPS[1]);
console.log(`Bộ phận thống kê (${GROUPS[1]}) đọc ${thongKe.length} bản ghi, giống hệt kho: ${show(kho) === show(thongKe)}`);
const first = byPartition(kho).flat()[0];
console.log(`Một bản ghi đầy đủ: key=${first.key} value.don=${first.don} headers.nguon=${first.nguon} timestamp=${first.ts} (${new Date(Number(first.ts)).toISOString()})`);

// 5. Sau hai lần đọc, log vẫn còn nguyên
const after = await admin.fetchTopicOffsets(TOPIC);
console.log('Sau khi đọc:', after.sort((a, b) => a.partition - b.partition).map((p) => `p${p.partition} [${p.low}, ${p.high})`).join('  '));
await admin.disconnect();

// 6. Tự kiểm
let ok = 0;
const total = ends.reduce((s, p) => s + Number(p.high), 0);
assert.equal(ends.length, 3); assert.equal(total, orders.length); ok++;
for (const list of byPartition(kho)) assert.deepEqual(list.map((r) => r.off), list.map((_, i) => i));
ok++; // offset mỗi partition bắt đầu từ 0 và tăng liền nhau
for (const list of byPartition(kho)) {
  const sent = orders.filter(([b]) => list.some((r) => r.key === b)).map(([, id]) => id);
  assert.deepEqual(list.map((r) => r.don), sent);
}
ok++; // thứ tự trong partition đúng thứ tự gửi
for (const [buyer] of orders) assert.equal(new Set(kho.filter((r) => r.key === buyer).map((r) => r.p)).size, 1);
ok++; // cùng key, cùng partition
assert.equal(show(kho), show(thongKe)); ok++; // hai group đọc cùng dữ liệu
assert.deepEqual(after.map((p) => [p.low, p.high]), ends.map((p) => [p.low, p.high])); ok++; // đọc không xóa
console.log(`Kiểm tra: ${ok}/6 đúng`);
