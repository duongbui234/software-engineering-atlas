// Ga 2 tuyến Kafka: key chọn partition, gửi theo lô, và producer idempotent chặn bản trùng khi gửi lại.
// Chạy: node producer-demo.ts (cần cụm Kafka 4.4.0 ba broker, xem cluster.sh ở ga 1)
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import net from 'node:net';
import { Kafka, logLevel, CompressionTypes, Partitioners } from 'kafkajs';

const brokers = (process.env.KAFKA_BROKERS ?? 'localhost:19092,localhost:19093,localhost:19094').split(',');
const kafka = new Kafka({ clientId: 'kfk2-demo', brokers, logLevel: logLevel.NOTHING });
const admin = kafka.admin();
let ok = 0;
const check = (cond: boolean, msg: string) => { assert.ok(cond, msg); ok++; };
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// Xóa rồi tạo lại topic để chạy bao nhiêu lần cũng ra cùng một kết quả.
async function freshTopic(topic: string, numPartitions: number) {
  if ((await admin.listTopics()).includes(topic)) {
    await admin.deleteTopics({ topics: [topic] });
    while ((await admin.listTopics()).includes(topic)) await sleep(300);
  }
  for (let i = 0; ; i++) {
    try { await admin.createTopics({ topics: [{ topic, numPartitions, replicationFactor: 3 }], waitForLeaders: true }); return; }
    catch (e) { if (i > 20) throw e; await sleep(500); } // topic vừa xóa có thể chưa dọn xong
  }
}
async function countRecords(topic: string) {
  const offs = await admin.fetchTopicOffsets(topic);
  return offs.reduce((s, p) => s + Number(p.high) - Number(p.low), 0);
}

await admin.connect();

// ---------- (a) key = mã đơn: cùng key, cùng partition, đúng thứ tự ----------
const ORDERS = 'kfk2-orders';
await freshTopic(ORDERS, 3);
const producer = kafka.producer({ createPartitioner: Partitioners.DefaultPartitioner });
await producer.connect();
const steps = ['da-tao', 'da-thanh-toan', 'da-giao'];
const ids = ['DH-1001', 'DH-1002', 'DH-1003', 'DH-1004'];
const events = steps.flatMap((step) => ids.map((id) => ({ key: id, value: step }))); // các đơn xen kẽ nhau
const res = await producer.send({ topic: ORDERS, messages: events }); // acks mặc định -1 (all)
console.log(`(a) ${ids.length} đơn, ${events.length} sự kiện gửi trong một lần, mỗi partition một lô:`, res.map((r) => `p${r.partition} từ offset ${r.baseOffset}`).join(', '));

const consumer = kafka.consumer({ groupId: 'kfk2-reader' });
await consumer.connect();
await consumer.subscribe({ topic: ORDERS, fromBeginning: true });
const seen: { key: string; value: string; partition: number; offset: number }[] = [];
await new Promise<void>((resolve) => {
  consumer.run({
    autoCommit: false,
    eachMessage: async ({ partition, message }) => {
      seen.push({ key: message.key!.toString(), value: message.value!.toString(), partition, offset: Number(message.offset) });
      if (seen.length === events.length) resolve();
    },
  });
});
await consumer.disconnect();
const partOf = new Map<string, number>();
for (const id of ids) {
  const mine = seen.filter((m) => m.key === id).sort((x, y) => x.offset - y.offset);
  const parts = new Set(mine.map((m) => m.partition));
  partOf.set(id, mine[0].partition);
  console.log(`    ${id} -> partition ${[...parts].join(',')}: ${mine.map((m) => `${m.value}@${m.offset}`).join(' ')}`);
  check(parts.size === 1, `${id} phải nằm trong một partition`);
  check(mine.map((m) => m.value).join() === steps.join(), `${id} phải đúng thứ tự`);
}

// Thêm partition: key cũ có thể đổi chỗ (hash % 3 khác hash % 6).
await admin.createPartitions({ topicPartitions: [{ topic: ORDERS, count: 6 }] });
const producer6 = kafka.producer({ createPartitioner: Partitioners.DefaultPartitioner }); // producer mới, metadata mới
await producer6.connect();
const moved: string[] = [];
for (const id of ids) {
  const [r] = await producer6.send({ topic: ORDERS, messages: [{ key: id, value: 'da-huy' }] });
  if (r.partition !== partOf.get(id)) moved.push(`${id}: ${partOf.get(id)} -> ${r.partition}`);
}
await producer6.disconnect();
console.log('    sau khi tăng lên 6 partition, key đổi chỗ:', moved.length ? moved.join(', ') : 'không có');
check(moved.length > 0, 'phải có ít nhất một key đổi partition');

// ---------- (b) gửi từng bản ghi chờ ack vs gửi cả lô ----------
const BENCH = 'kfk2-bench';
await freshTopic(BENCH, 3);
const N = 500;
const msgs = Array.from({ length: N }, (_, i) => ({ key: `DH-${3000 + i}`, value: JSON.stringify({ event: 'da-tao', orderId: `DH-${3000 + i}`, qty: 1 }) }));
let reqs = 0;
producer.on(producer.events.REQUEST, (e) => { if (e.payload.apiName === 'Produce') reqs++; });
// đếm số byte thật sự ghi ra socket trong lúc gửi
let wire = 0;
const realWrite = net.Socket.prototype.write;
net.Socket.prototype.write = function (this: net.Socket, chunk: any, ...rest: any[]) { wire += chunk.length; return realWrite.call(this, chunk, ...rest); } as any;

reqs = 0; let t = Date.now();
for (const m of msgs) await producer.send({ topic: BENCH, messages: [m] }); // chờ ack từng bản ghi
const one = { ms: Date.now() - t, reqs };

reqs = 0; wire = 0; t = Date.now();
await producer.send({ topic: BENCH, messages: msgs }); // một lần gửi, kafkajs gom theo partition
const batch = { ms: Date.now() - t, reqs, bytes: wire };

reqs = 0; wire = 0;
await producer.send({ topic: BENCH, messages: msgs, compression: CompressionTypes.GZIP });
const gzip = { reqs, bytes: wire };
net.Socket.prototype.write = realWrite;
console.log(`(b) ${N} bản ghi, từng cái: ${one.reqs} request, ${one.ms} ms | cả lô: ${batch.reqs} request, ${batch.ms} ms`);
console.log(`    byte gửi đi cho cả lô: không nén ${batch.bytes}, gzip ${gzip.bytes}`);
check(one.reqs === N && batch.reqs <= 3, 'từng cái = N request, cả lô <= 1 request mỗi broker');
check(gzip.bytes < batch.bytes, 'lô gzip phải nhỏ hơn lô không nén');
check(await countRecords(BENCH) === 3 * N, 'topic bench có đủ 3 lần N bản ghi');
await producer.disconnect();

// ---------- (c) mất phản hồi rồi gửi lại: producer thường vs producer idempotent ----------
// Giả lập "mạng chập chờn": request Produce đầu tiên tới broker và được ghi, nhưng phản hồi bị coi như mất,
// nên client gửi lại ĐÚNG request đó (cùng producerId, cùng sequence). Việc loại trùng là do broker thật làm.
const require = createRequire(import.meta.url);
const Broker = require('kafkajs/src/broker/index.js');
const realProduce = Broker.prototype.produce;
let replays = 0;
Broker.prototype.produce = async function (req: any) {
  if (replays > 0) { replays--; const lost = await realProduce.call(this, req); // lần 1: đã ghi, phản hồi "mất"
    const p = lost.topics[0].partitions[0]; console.log(`    lần gửi 1: broker ghi ở offset ${p.baseOffset}, phản hồi bị mất`); }
  return realProduce.call(this, req); // lần 2: gửi lại y hệt
};
for (const idempotent of [false, true]) {
  const topic = idempotent ? 'kfk2-retry-idem' : 'kfk2-retry-plain';
  await freshTopic(topic, 1);
  const p = kafka.producer({ idempotent, createPartitioner: Partitioners.DefaultPartitioner });
  await p.connect();
  replays = 1;
  const [r] = await p.send({ topic, messages: [{ key: 'DH-2001', value: 'da-thanh-toan', timestamp: String(Date.now()) }] });
  await p.disconnect();
  const n = await countRecords(topic);
  console.log(`(c) idempotent=${idempotent}: lần gửi 2 nhận offset ${r.baseOffset}, topic có ${n} bản ghi`);
  check(n === (idempotent ? 1 : 2), idempotent ? 'idempotent: chỉ một bản ghi' : 'producer thường: bị trùng thành hai bản ghi');
}
Broker.prototype.produce = realProduce;

await admin.disconnect();
console.log(`Kiểm tra: ${ok}/${ok} đúng`);
