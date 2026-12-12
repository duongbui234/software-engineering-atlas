// Consumer lag có chủ đích: ghi 1000 đơn vào topic 3 partition, bộ phận email
// chỉ kịp xử lý 100 bản ghi đầu của mỗi partition rồi "treo".
// Lag của một partition = log end offset − committed offset; tổng lag phải là 1000 − 300 = 700.
import assert from 'node:assert/strict';
import { Kafka, logLevel } from 'kafkajs';

const brokers = (process.env.KAFKA_BROKERS ?? 'localhost:19092,localhost:19093,localhost:19094').split(',');
const kafka = new Kafka({ clientId: 'kfk7-lag', brokers, logLevel: logLevel.NOTHING });
const TOPIC = 'kfk7-orders';
const GROUP = 'kfk7-email';
const DONE_PER_PARTITION = 100;
let ok = 0;
const check = (cond: boolean, msg: string) => { assert.ok(cond, msg); ok++; };

// 1. Dọn lần chạy trước rồi tạo lại topic (script chạy lại được nhiều lần)
const admin = kafka.admin();
await admin.connect();
await admin.deleteGroups([GROUP]).catch(() => {});
if ((await admin.listTopics()).includes(TOPIC)) {
  await admin.deleteTopics({ topics: [TOPIC] });
  await new Promise((r) => setTimeout(r, 2000));
}
await admin.createTopics({ topics: [{ topic: TOPIC, numPartitions: 3, replicationFactor: 3 }], waitForLeaders: true });

// 2. Ghi 1000 sự kiện "đơn đã tạo", key = mã người mua
const producer = kafka.producer();
await producer.connect();
const messages = Array.from({ length: 1000 }, (_, i) => ({ key: `buyer-${i % 97}`, value: `don-${i + 1}` }));
for (let i = 0; i < messages.length; i += 250) await producer.send({ topic: TOPIC, acks: -1, messages: messages.slice(i, i + 250) });
await producer.disconnect();

// 3. Bộ phận email: xử lý 100 bản ghi đầu mỗi partition, commit, rồi dừng
const consumer = kafka.consumer({ groupId: GROUP });
await consumer.connect();
await consumer.subscribe({ topic: TOPIC, fromBeginning: true });
const done = new Set<number>();
const oldestWaiting = new Map<number, number>(); // partition -> timestamp của bản ghi chưa xử lý cũ nhất
await new Promise<void>((resolve) => {
  consumer.run({
    autoCommit: false,
    eachMessage: async ({ partition, message }) => {
      const off = Number(message.offset);
      if (off === DONE_PER_PARTITION) oldestWaiting.set(partition, Number(message.timestamp));
      if (off === DONE_PER_PARTITION - 1) done.add(partition);
      if (done.size === 3 && oldestWaiting.size === 3) resolve();
    },
  });
});
await consumer.commitOffsets([0, 1, 2].map((p) => ({ topic: TOPIC, partition: p, offset: String(DONE_PER_PARTITION) })));
await consumer.disconnect();

// 4. Đo lag bằng admin API: log end offset (high) trừ committed offset
const ends = await admin.fetchTopicOffsets(TOPIC);                     // log end offset (high)
const [committed] = await admin.fetchOffsets({ groupId: GROUP, topics: [TOPIC] });
let total = 0;
const now = Date.now();
for (const { partition, high } of ends.sort((a, b) => a.partition - b.partition)) {
  const cur = Number(committed.partitions.find((p) => p.partition === partition)!.offset);
  const lag = Number(high) - cur;                                      // theo từng partition
  total += lag;
  const waitS = ((now - oldestWaiting.get(partition)!) / 1000).toFixed(1);
  console.log(`partition ${partition}: log end ${high}, đã commit ${cur}, lag ${lag} bản ghi, bản ghi chờ lâu nhất ${waitS} s`);
  check(cur === DONE_PER_PARTITION, `partition ${partition} commit đúng 100`);
}
const sumEnds = ends.reduce((s, p) => s + Number(p.high), 0);
console.log(`tổng log end ${sumEnds}, tổng lag ${total}`);
check(sumEnds === 1000, 'đủ 1000 bản ghi');
check(total === 1000 - 3 * DONE_PER_PARTITION, 'tổng lag = 700');
await admin.disconnect();
console.log(`Kiểm tra: ${ok}/5 đúng`);
