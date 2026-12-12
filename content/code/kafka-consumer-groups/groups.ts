// Ga 4 tuyến Kafka: consumer group, chia partition, rebalance và committed offset.
// Chạy: node groups.ts (cần cụm Kafka 3 broker, xem ga 1). Dùng kafkajs 2.2.4 (giao thức group cổ điển).
import { Kafka, logLevel } from 'kafkajs';
import type { Consumer } from 'kafkajs';
import assert from 'node:assert/strict';

const brokers = (process.env.KAFKA_BROKERS ?? 'localhost:19092,localhost:19093,localhost:19094').split(',');
const TOPIC = 'kfk4-orders';
const KHO = 'kfk4-kho'; // bộ phận kho
const EMAIL = 'kfk4-email'; // bộ phận email
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const kafka = (clientId: string) => new Kafka({ clientId, brokers, logLevel: logLevel.NOTHING });
const admin = kafka('kfk4-admin').admin();
const producer = kafka('kfk4-producer').producer();
let ok = 0;
const check = (cond: boolean, msg: string) => { assert.ok(cond, msg); ok++; };

async function until(cond: () => boolean | Promise<boolean>, what: string, ms = 60_000) {
  const end = Date.now() + ms;
  while (!(await cond())) {
    if (Date.now() > end) throw new Error(`hết giờ chờ: ${what}`);
    await sleep(200);
  }
}

// Dọn sạch rồi tạo lại topic 3 partition, để chạy lại bao nhiêu lần cũng cho cùng kết quả.
async function freshTopic() {
  await admin.deleteGroups([KHO, EMAIL]).catch(() => {});
  if ((await admin.listTopics()).includes(TOPIC)) {
    await admin.deleteTopics({ topics: [TOPIC] });
    await until(async () => !(await admin.listTopics()).includes(TOPIC), 'xóa topic');
  }
  await until(() => admin.createTopics({ topics: [{ topic: TOPIC, numPartitions: 3 }], waitForLeaders: true })
    .then(() => true).catch(() => false), 'tạo topic');
}

// Gửi 10 đơn vào mỗi partition (gửi thẳng partition để số đếm xác định).
let orderNo = 0;
async function sendOrders() {
  const messages = Array.from({ length: 30 }, (_, i) => ({ partition: i % 3, value: `don-${++orderNo}` }));
  await producer.send({ topic: TOPIC, messages });
}

// ---- Nhóm kho: mỗi máy kho xử lý xong một đơn rồi mới commit (at-least-once) ----
type Kho = { name: string; consumer: Consumer; parts: number[]; joinedAt: number; dead: boolean };
const kho: Kho[] = [];
const handled: string[] = []; // "partition:offset" mỗi lần một đơn được xử lý
const byWorker: Record<string, number> = {};
const done = [0, 0, 0]; // offset đã commit xong, theo partition
let crashAt: { name: string; partition: number; offset: number } | null = null;

async function addKho(name: string) {
  const consumer = kafka(name).consumer({ groupId: KHO, heartbeatInterval: 1000 });
  const w: Kho = { name, consumer, parts: [], joinedAt: 0, dead: false };
  consumer.on(consumer.events.GROUP_JOIN, (e) => {
    w.parts = [...(e.payload.memberAssignment[TOPIC] ?? [])].sort();
    w.joinedAt = Date.now();
  });
  await consumer.connect();
  await consumer.subscribe({ topic: TOPIC, fromBeginning: true });
  await consumer.run({
    autoCommit: false,
    eachMessage: async ({ partition, message }) => {
      if (w.dead) return; // máy đã "chết": không xử lý gì nữa
      handled.push(`${partition}:${message.offset}`); // bước 1: xử lý đơn (trừ kho)
      byWorker[name] = (byWorker[name] ?? 0) + 1;
      if (crashAt && crashAt.name === name && crashAt.partition === partition && Number(message.offset) === crashAt.offset) {
        w.dead = true; // chết đúng lúc: đã xử lý, CHƯA kịp commit
        return;
      }
      // bước 2: xử lý xong mới ghi tờ đánh dấu trang (offset của đơn kế tiếp)
      await consumer.commitOffsets([{ topic: TOPIC, partition, offset: String(Number(message.offset) + 1) }]);
      done[partition] = Number(message.offset) + 1;
    },
  });
  kho.push(w);
}

// Chờ nhóm ổn định: coordinator báo Stable và mọi máy còn sống đã join lại sau mốc `since`.
async function stable(since: number) {
  const alive = kho.filter((w) => !w.dead);
  await until(async () => {
    const [g] = (await admin.describeGroups([KHO])).groups;
    return g.state === 'Stable' && g.members.length === alive.length && alive.every((w) => w.joinedAt > since);
  }, 'nhóm ổn định');
  const view = alive.map((w) => `${w.name}=[${w.parts.join(',')}]`).join(' ');
  const owners = alive.flatMap((w) => w.parts);
  return { view, owners, rejoined: alive.length };
}

const committed = async (groupId: string) => (await admin.fetchOffsets({ groupId, topics: [TOPIC] }))[0]
  .partitions.sort((a, b) => a.partition - b.partition).map((p) => Number(p.offset));

await admin.connect();
await producer.connect();
await freshTopic();
console.log(`Topic ${TOPIC}: 3 partition, nhóm ${KHO} thêm dần từng máy`);

// (a) 1, 2, 3 rồi 4 consumer cùng một group
for (const name of ['kho-1', 'kho-2', 'kho-3', 'kho-4']) {
  const since = Date.now();
  await addKho(name);
  const s = await stable(since);
  console.log(`${kho.length} máy: ${s.view} (cả ${s.rejoined} máy join lại)`);
  check(s.owners.length === 3 && new Set(s.owners).size === 3, 'mỗi partition đúng một chủ');
}
check(kho[3].parts.length === 0, 'máy thứ 4 không có partition nào');

await sendOrders();
await until(() => done.every((o) => o === 10), 'kho xử lý và commit 30 đơn');
console.log(`30 đơn đầu: ${kho.map((w) => `${w.name}=${byWorker[w.name] ?? 0}`).join(' ')}`);
check(new Set(handled).size === 30 && !byWorker['kho-4'], 'mỗi đơn đúng một máy, kho-4 ngồi chơi');

// (b) nhóm email: group khác, đọc lại toàn bộ, không đụng tờ đánh dấu của kho
const email = kafka('email-1').consumer({ groupId: EMAIL });
let emailSeen = 0;
await email.connect();
await email.subscribe({ topic: TOPIC, fromBeginning: true }); // = auto.offset.reset=earliest
await email.run({ eachMessage: async () => { emailSeen++; } });
await until(() => emailSeen === 30, 'email đọc 30 đơn');
await email.disconnect();
const khoOffsets = await committed(KHO);
console.log(`Nhóm email đọc độc lập: ${emailSeen}/30 đơn; committed offset của kho vẫn là ${khoOffsets.join(',')}`);
check(emailSeen === 30 && khoOffsets.every((o) => o === 10), 'hai group độc lập');

// (c) máy giữ partition 0 chết sau khi xử lý offset 15, trước khi commit
const victim = kho.find((w) => w.parts.includes(0))!;
crashAt = { name: victim.name, partition: 0, offset: 15 };
await sendOrders();
await until(() => victim.dead && done[1] === 20 && done[2] === 20, 'máy chết, partition khác xong');
const atCrash = await committed(KHO);
console.log(`${victim.name} xử lý tới offset 15 của partition 0 rồi chết; committed offset lúc đó = ${atCrash[0]}`);
const since = Date.now();
await victim.consumer.disconnect(); // rời group, kích hoạt rebalance
const s = await stable(since);
console.log(`Sau rebalance: ${s.view}`);
check(s.owners.length === 3 && new Set(s.owners).size === 3, 'chia lại đủ 3 partition');

await until(() => done.every((o) => o === 20), 'xử lý và commit đủ 60 đơn');
const heir = kho.find((w) => !w.dead && w.parts.includes(0))!;
const counts = new Map<string, number>();
for (const h of handled) counts.set(h, (counts.get(h) ?? 0) + 1);
const dup = [...counts].filter(([, n]) => n > 1).map(([h]) => h);
console.log(`${heir.name} nhận partition 0, đọc tiếp từ offset ${atCrash[0]}: 60/60 đơn, trùng ${dup.length} đơn (${dup.join(', ')})`);
check(atCrash[0] === 15 && new Set(handled).size === 60, 'không mất đơn nào');
check(dup.length === 1 && dup[0] === '0:15', 'đúng một đơn bị xử lý hai lần');
const after = await committed(KHO);
console.log(`Committed offset cuối: ${after.join(',')}`);
check(after.every((o) => o === 20), 'tờ đánh dấu ở cuối sổ');

for (const w of kho.filter((w) => !w.dead)) await w.consumer.disconnect();
await producer.disconnect();
await admin.disconnect();
console.log(`Kiểm tra: ${ok}/11 đúng`);
