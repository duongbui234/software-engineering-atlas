// Ga 6 tuyến Kafka: log compaction giữ bản cuối của mỗi key, tombstone (value null) đánh dấu xóa, offset không đổi.
// Chạy: node compaction.ts (cần cụm Kafka 4.4.0 ba broker, xem cluster.sh ở ga 1). Mất khoảng 30–60 giây vì phải chờ cleaner.
import assert from 'node:assert/strict';
import { Kafka, logLevel } from 'kafkajs';

const brokers = (process.env.KAFKA_BROKERS ?? 'localhost:19092,localhost:19093,localhost:19094').split(',');
const kafka = new Kafka({ clientId: 'kfk6-demo', brokers, logLevel: logLevel.NOTHING });
const admin = kafka.admin();
const TOPIC = 'kfk6-order-status';
let ok = 0;
const check = (cond: boolean, msg: string) => { assert.ok(cond, msg); ok++; };
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

await admin.connect();
// Xóa rồi tạo lại để chạy bao nhiêu lần cũng ra cùng kết quả (xóa là bất đồng bộ nên thử lại vài lần).
if ((await admin.listTopics()).includes(TOPIC)) {
  await admin.deleteTopics({ topics: [TOPIC] });
  while ((await admin.listTopics()).includes(TOPIC)) await sleep(300);
}
for (let i = 0; ; i++) {
  try {
    await admin.createTopics({ waitForLeaders: true, topics: [{ topic: TOPIC, numPartitions: 1, replicationFactor: 3,
      configEntries: [
        { name: 'cleanup.policy', value: 'compact' },        // giữ bản cuối theo key thay vì xóa theo tuổi
        { name: 'segment.ms', value: '1000' },               // segment đang mở chỉ sống 1 giây (lab), để sớm thành segment cũ
        { name: 'min.cleanable.dirty.ratio', value: '0.01' }, // mặc định 0.5; lab hạ xuống để cleaner chịu chạy ngay
        { name: 'min.compaction.lag.ms', value: '15000' },   // bản ghi mới dưới 15 giây thì chưa được dọn
      ] }] });
    break;
  } catch (e) { if (i > 20) throw e; await sleep(500); }
}

// Mỗi lượt cách nhau 1,5 giây > segment.ms, nên mỗi lượt mở một segment mới.
const rounds: [string, string | null][][] = [
  [['DH-1001', 'da-tao'], ['DH-1002', 'da-tao'], ['DH-1003', 'da-tao']],
  [['DH-1001', 'da-thanh-toan'], ['DH-1002', 'da-thanh-toan'], ['DH-1003', 'da-thanh-toan']],
  [['DH-1001', 'dang-dong-goi'], ['DH-1002', 'da-huy']],
  [['DH-1001', 'da-giao'], ['DH-1002', null]],   // null = tombstone: đơn DH-1002 bị xóa khỏi bảng trạng thái
  [['DH-1004', 'da-tao']],                        // lượt cuối nằm trong segment đang mở, không bao giờ bị dọn
];
const producer = kafka.producer();
await producer.connect();
for (const [i, r] of rounds.entries()) {
  if (i > 0) await sleep(1500);
  await producer.send({ topic: TOPIC, messages: r.map(([key, value]) => ({ key, value })) });
}
await producer.disconnect();

type Rec = { offset: number; key: string; value: string | null };
let reads = 0;
const groups: string[] = [];
// Đọc lại toàn bộ partition từ đầu bằng một group mới (chưa có committed offset).
async function readAll(): Promise<Rec[]> {
  const [{ high }] = await admin.fetchTopicOffsets(TOPIC);
  const groupId = `kfk6-reader-${Date.now()}-${reads++}`;
  groups.push(groupId);
  const consumer = kafka.consumer({ groupId });
  await consumer.connect();
  await consumer.subscribe({ topic: TOPIC, fromBeginning: true });
  const out: Rec[] = [];
  await new Promise<void>((resolve) => {
    consumer.run({ autoCommit: false, eachMessage: async ({ message }) => {
      out.push({ offset: Number(message.offset), key: String(message.key), value: message.value ? String(message.value) : null });
      if (Number(message.offset) >= Number(high) - 1) resolve();
    } });
  });
  await consumer.disconnect();
  return out;
}
const show = (rs: Rec[]) => rs.map((r) => `${r.offset}:${r.key}=${r.value ?? 'null'}`).join(' ');

const before = await readAll();
console.log(`Trước khi dọn: ${before.length} bản ghi`);
console.log('  ' + show(before.slice(0, 6)));
console.log('  ' + show(before.slice(6)));
check(before.length === 11 && before.every((r, i) => r.offset === i), 'trước khi dọn: 11 bản ghi, offset liền nhau 0..10');

// Cleaner chạy nền: chờ tới khi đọc lại thấy log đã gọn (tối đa 120 giây).
const t0 = Date.now();
let after = before;
while (after.length === before.length && Date.now() - t0 < 120_000) { await sleep(5000); after = await readAll(); }
console.log(`Sau khi cleaner chạy (chờ khoảng ${Math.round((Date.now() - t0) / 5000) * 5} giây): ${after.length} bản ghi`);
console.log('  ' + show(after));

const last = new Map(before.map((r) => [r.key, r.value]));     // bản cuối của mỗi key theo thứ tự ghi
check(after.length === last.size && new Set(after.map((r) => r.key)).size === last.size, 'mỗi key chỉ còn đúng một bản ghi');
check(after.every((r) => last.get(r.key) === r.value), 'bản còn lại là bản cuối của key đó');
check(after.some((r) => r.key === 'DH-1002' && r.value === null), 'tombstone của DH-1002 vẫn còn (delete.retention.ms mặc định 1 ngày)');
check(after.every((r) => before[r.offset].key === r.key && before[r.offset].value === r.value), 'offset của bản còn lại không đổi');
check(after.some((r, i) => i > 0 && r.offset - after[i - 1].offset > 1), 'offset có khoảng trống');
// Topic compact cần key để biết "bản cuối của ai": broker từ chối bản ghi không có key.
const p2 = kafka.producer();
await p2.connect();
const err = await p2.send({ topic: TOPIC, messages: [{ value: 'khong-co-key' }] }).then(() => null, (e) => e);
await p2.disconnect();
console.log(`Ghi bản ghi không có key: ${err ? err.type : 'được nhận'}`);
check(err?.type === 'INVALID_RECORD', 'bản ghi không có key bị broker từ chối');
const [{ high }] = await admin.fetchTopicOffsets(TOPIC);
check(Number(high) === 11, 'log end offset vẫn là 11');
console.log(`Offset kế tiếp vẫn là ${high}: bản ghi mới sẽ nhận offset 11, không lấp chỗ trống`);
for (const g of groups) // dọn các group chỉ dùng để đọc
  for (let i = 0; i < 5; i++) { try { await admin.deleteGroups([g]); break; } catch { await sleep(1000); } }
await admin.disconnect();
console.log(`Kiểm tra: ${ok}/8 đúng`);
