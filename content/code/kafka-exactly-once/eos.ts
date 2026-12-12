// Ga 5 tuyến Kafka: transaction, read_committed, zombie fencing và consume-transform-produce.
// Dịch vụ tính tiền đọc "đơn đã tạo" (kfk5-orders), ghi "đơn đã tính tiền" (kfk5-charged),
// và chốt offset đọc trong cùng một transaction. Chạy: node eos.ts (cụm 3 broker, kafkajs 2.2.4)
import assert from 'node:assert/strict';
import { Kafka, logLevel } from 'kafkajs';

const brokers = (process.env.KAFKA_BROKERS ?? 'localhost:19092,localhost:19093,localhost:19094').split(',');
const kafka = new Kafka({ clientId: 'kfk5-demo', brokers, logLevel: logLevel.NOTHING });
const [DEMO, ORDERS, CHARGED] = ['kfk5-demo', 'kfk5-orders', 'kfk5-charged'];
const GROUP = 'kfk5-billing';
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
let ok = 0;
const check = (cond: boolean, msg: string) => { assert.ok(cond, msg); ok++; };

// Làm sạch rồi tạo lại topic (1 partition, 3 bản sao) để chạy lại bao nhiêu lần cũng được
const admin = kafka.admin();
await admin.connect();
await admin.deleteGroups([GROUP]).catch(() => {});
const mine = (await admin.listTopics()).filter((t) => [DEMO, ORDERS, CHARGED].includes(t));
if (mine.length) {
  await admin.deleteTopics({ topics: mine });
  while ((await admin.listTopics()).some((t) => mine.includes(t))) await sleep(300);
}
for (let i = 0; ; i++) {
  try {
    await admin.createTopics({
      topics: [DEMO, ORDERS, CHARGED].map((topic) => ({ topic, numPartitions: 1, replicationFactor: 3 })),
      waitForLeaders: true,
    });
    break;
  } catch (e) { if (i >= 20) throw e; await sleep(500); }
}

// Đọc cả topic bằng một group mới; readUncommitted = true là read_uncommitted
let readers = 0;
async function readAll(topic: string, readUncommitted: boolean): Promise<string[]> {
  const groupId = `kfk5-reader-${readers++}`;
  const consumer = kafka.consumer({ groupId, readUncommitted });
  const seen: string[] = [];
  let last = Date.now();
  await consumer.connect();
  await consumer.subscribe({ topic, fromBeginning: true });
  await consumer.run({ eachMessage: async ({ message }) => { seen.push(String(message.value)); last = Date.now(); } });
  while (Date.now() - last < 3000) await sleep(200); // 3 giây không có gì mới thì coi như hết
  await consumer.disconnect();
  await admin.deleteGroups([groupId]).catch(() => {});
  return seen;
}
const txProducer = (transactionalId: string) =>
  kafka.producer({ transactionalId, idempotent: true, maxInFlightRequests: 1 });

// (a) Một transaction commit, một transaction abort, một transaction còn mở
const p = txProducer('kfk5-tx-a');
await p.connect();
const t1 = await p.transaction();
await t1.send({ topic: DEMO, messages: [{ value: 'c-1' }, { value: 'c-2' }] });
await t1.commit();
const t2 = await p.transaction();
await t2.send({ topic: DEMO, messages: [{ value: 'a-1' }, { value: 'a-2' }] });
await t2.abort();
const t3 = await p.transaction();
await t3.send({ topic: DEMO, messages: [{ value: 'o-1' }] }); // chưa commit, chưa abort
const committedView = await readAll(DEMO, false);
const uncommittedView = await readAll(DEMO, true);
const [{ high: lso }] = await admin.fetchTopicOffsets(DEMO); // kafkajs hỏi offset theo read_committed: ra LSO
console.log(`(a) t3 đang mở. read_committed thấy: ${committedView.join(' ')} | LSO = ${lso}`);
console.log(`(a) read_uncommitted thấy: ${uncommittedView.join(' ')}`);
check(committedView.join() === 'c-1,c-2', 'read_committed chỉ thấy transaction đã commit, dừng ở LSO');
check(uncommittedView.join() === 'c-1,c-2,a-1,a-2,o-1', 'read_uncommitted thấy cả bản ghi đã abort và đang mở');
check(lso === '6', 'LSO = offset của bản ghi đầu tiên thuộc transaction còn mở');
await t3.commit();
await p.disconnect();
const afterCommit = await readAll(DEMO, false);
const [{ high }] = await admin.fetchTopicOffsets(DEMO);
console.log(`(a) t3 commit xong. read_committed thấy: ${afterCommit.join(' ')} | offset kế tiếp = ${high}`);
check(afterCommit.join() === 'c-1,c-2,o-1' && high === '8', '5 bản ghi + 3 marker, mỗi marker chiếm một offset');

// (b) Zombie fencing: hai producer cùng transactional.id
const oldP = txProducer('kfk5-tx-fence');
const newP = txProducer('kfk5-tx-fence');
await oldP.connect();
await newP.connect();
const oldTx = await oldP.transaction();
await oldTx.send({ topic: DEMO, messages: [{ value: 'cu-1' }] });
const newTx = await newP.transaction(); // khởi tạo lại cùng id: epoch tăng, transaction của bản cũ bị abort
await newTx.send({ topic: DEMO, messages: [{ value: 'moi-1' }] });
await newTx.commit();
let fenced = '';
let step = 'send';
try {
  await oldTx.send({ topic: DEMO, messages: [{ value: 'cu-2' }] });
  step = 'commit';
  await oldTx.commit();
} catch (e: any) { fenced = `${e.name} ${e.type ?? ''}`.trim(); }
console.log(`(b) producer cũ ${step} tiếp -> ${fenced || 'không lỗi'}`);
check(fenced !== '', 'producer cũ bị chặn');
const afterFence = (await readAll(DEMO, false)).filter((v) => v.startsWith('cu') || v.startsWith('moi'));
console.log(`(b) read_committed thấy: ${afterFence.join(' ')}`);
check(afterFence.join() === 'moi-1', 'không bản ghi nào của producer cũ lọt qua');
await Promise.allSettled([oldP.disconnect(), newP.disconnect()]);

// (c) Consume-transform-produce: đọc đơn, ghi đơn đã tính tiền, chốt offset trong cùng transaction
const plain = kafka.producer();
await plain.connect();
await plain.send({
  topic: ORDERS,
  messages: ['D-1', 'D-2', 'D-3', 'D-4', 'D-5', 'D-6'].map((don) => ({ key: don, value: JSON.stringify({ don, gia: 99000 }) })),
});
await plain.disconnect();

// Một lần chạy của dịch vụ tính tiền. crashAfter = số đơn xử lý được trước khi "chết"
async function runBilling(crashAfter: number | null) {
  const consumer = kafka.consumer({ groupId: GROUP }); // kafkajs mặc định read_committed
  const producer = txProducer('kfk5-billing-0');       // cùng id ở mọi lần khởi động lại
  await Promise.all([consumer.connect(), producer.connect()]);
  await consumer.subscribe({ topic: ORDERS, fromBeginning: true });
  let done = 0;
  let stop = false;
  await consumer.run({
    autoCommit: false,
    eachBatch: async ({ batch }) => {
      const msgs = crashAfter === null ? batch.messages : batch.messages.slice(0, crashAfter);
      const tx = await producer.transaction();
      for (const m of msgs) {
        const order = JSON.parse(String(m.value));
        await tx.send({ topic: CHARGED, messages: [{ key: m.key, value: JSON.stringify({ ...order, da_tinh: true }) }] });
      }
      const next = String(Number(msgs[msgs.length - 1].offset) + 1);
      await tx.sendOffsets({ consumerGroupId: GROUP, topics: [{ topic: ORDERS, partitions: [{ partition: 0, offset: next }] }] });
      done += msgs.length;
      if (crashAfter !== null) { stop = true; return; } // "chết" trước commit: transaction bỏ dở
      await tx.commit();
      if (Number(next) >= 6) stop = true;
    },
  });
  while (!stop) await sleep(100);
  await consumer.disconnect();
  if (crashAfter !== null) return done; // không abort, không commit: như process bị kill
  await producer.disconnect();
  return done;
}
const first = await runBilling(3);
console.log(`(c) lần 1: ghi ${first} đơn đã tính tiền rồi chết trước commit`);
const second = await runBilling(null); // producer mới cùng id: coordinator abort transaction dở
console.log(`(c) lần 2: đọc lại từ offset đã chốt, xử lý ${second} đơn và commit`);
const charged = (await readAll(CHARGED, false)).map((v) => JSON.parse(v).don);
const raw = await readAll(CHARGED, true);
const [{ offset }] = (await admin.fetchOffsets({ groupId: GROUP, topics: [ORDERS] }))[0].partitions;
console.log(`(c) read_committed ở kfk5-charged: ${charged.join(' ')}`);
console.log(`(c) read_uncommitted thấy ${raw.length} bản ghi, offset đã chốt của ${GROUP} = ${offset}`);
check(second === 6, 'lần 2 xử lý lại từ đầu vì offset của lần 1 chưa được commit');
check(charged.length === 6 && new Set(charged).size === 6, 'đích có đúng 6 đơn, không trùng');
check(raw.length === 9, 'ba bản ghi của lần 1 vẫn nằm trong log, chỉ bị đánh dấu abort');
check(offset === '6', 'offset chốt cùng transaction với dữ liệu');

await admin.disconnect();
console.log(`Kiểm tra: ${ok}/10 đúng`);
process.exit(0); // producer "đã chết" của lần 1 còn giữ kết nối mở
