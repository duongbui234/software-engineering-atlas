// Ga 3 tuyến Kafka: leader, ISR, high watermark và min.insync.replicas trên một cụm 3 broker.
// File này làm phần ghi/đọc; failover.sh dừng và chạy lại broker giữa các bước.
// Chạy: bash failover.sh   (hoặc từng bước: node replicas.ts setup | leader | one-down <id> | two-down | restored)
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Kafka, logLevel, Partitioners } from 'kafkajs';

const brokers = (process.env.KAFKA_BROKERS ?? 'localhost:19092,localhost:19093,localhost:19094').split(',');
const kafka = new Kafka({ clientId: 'kfk3-demo', brokers, logLevel: logLevel.NOTHING });
const TOPIC = 'kfk3-orders';
const STATE = join(tmpdir(), 'kfk3-replication-state.json'); // nhớ kết quả giữa các bước
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const admin = kafka.admin();

type State = { acked: string[]; pass: number; total: number };
const load = (): State => JSON.parse(readFileSync(STATE, 'utf8'));
const save = (s: State) => writeFileSync(STATE, JSON.stringify(s));
function check(s: State, ok: boolean, msg: string) {
  s.total++;
  assert.ok(ok, msg);
  s.pass++;
}

// Leader và ISR của partition 0, đọc từ metadata của cụm
async function partition() {
  const md = await admin.fetchTopicMetadata({ topics: [TOPIC] });
  const p = md.topics[0].partitions[0];
  return { leader: p.leader, isr: [...p.isr].sort((a, b) => a - b) };
}
// Chờ ISR có đúng n bản: loại một bản sao đã dừng, hay đợi nó kéo kịp, đều mất vài giây
async function waitIsr(n: number) {
  for (let i = 0; i < 120; i++) {
    try {
      const p = await partition();
      if (p.isr.length === n && p.leader >= 0) return p;
    } catch {}
    await sleep(1000);
  }
  throw new Error(`ISR không về ${n} bản sau 120 giây`);
}
// ListOffsets "latest" trả về high watermark: offset kế tiếp mà consumer sẽ thấy
async function highWatermark() {
  const [p] = await admin.fetchTopicOffsets(TOPIC);
  return Number(p.high);
}
async function send(ids: string[], acks: number, retries = 2) {
  const producer = kafka.producer({ createPartitioner: Partitioners.DefaultPartitioner, retry: { retries } });
  await producer.connect();
  try {
    const r = await producer.send({ topic: TOPIC, acks, messages: ids.map((id) => ({ key: id, value: JSON.stringify({ don: id }) })) });
    return { ok: true, offset: Number(r[0].baseOffset), error: '' };
  } catch (e: any) {
    return { ok: false, offset: -1, error: e.cause?.type ?? e.type ?? e.name }; // kafkajs bọc lỗi broker trong e.cause
  } finally {
    await producer.disconnect();
  }
}
const show = (p: { leader: number; isr: number[] }) => `leader=broker ${p.leader}, ISR=[${p.isr}]`;

await admin.connect();
const step = process.argv[2];

if (step === 'leader') {
  console.log((await partition()).leader);
} else if (step === 'setup') {
  // 1. Tạo lại topic: 1 partition, 3 bản sao, cần ít nhất 2 bản trong ISR khi ghi acks=all
  if ((await admin.listTopics()).includes(TOPIC)) {
    await admin.deleteTopics({ topics: [TOPIC] });
    while ((await admin.listTopics()).includes(TOPIC)) await sleep(300);
  }
  for (let i = 0; ; i++) {
    try {
      await admin.createTopics({
        topics: [{ topic: TOPIC, numPartitions: 1, replicationFactor: 3, configEntries: [{ name: 'min.insync.replicas', value: '2' }] }],
        waitForLeaders: true,
      });
      break;
    } catch (e) {
      if (i >= 20) throw e;
      await sleep(500);
    }
  }
  const s: State = { acked: [], pass: 0, total: 0 };
  const p = await waitIsr(3);
  const ids = ['don-1', 'don-2', 'don-3'];
  const r = await send(ids, -1); // acks=all
  if (r.ok) s.acked.push(...ids);
  const hw = await highWatermark();
  console.log(`[1] Topic ${TOPIC}: RF=3, min.insync.replicas=2`);
  console.log(`    ${show(p)}`);
  console.log(`    ghi 3 đơn acks=all: ${r.ok ? 'ok' : r.error}, high watermark=${hw}`);
  check(s, p.isr.length === 3, 'ISR ban đầu phải đủ 3 bản');
  check(s, r.ok && hw === 3, 'ghi acks=all khi ISR đủ phải thành công');
  save(s);
} else if (step === 'one-down') {
  // 2. Một broker vừa dừng: ISR co lại còn 2, vẫn bằng min.insync.replicas nên acks=all vẫn ghi được
  const s = load();
  const stopped = Number(process.argv[3]);
  const p = await waitIsr(2);
  const ids = ['don-4', 'don-5', 'don-6'];
  const r = await send(ids, -1);
  if (r.ok) s.acked.push(...ids);
  const hw = await highWatermark();
  console.log(`    ${show(p)}`);
  console.log(`    ghi 3 đơn acks=all: ${r.ok ? 'ok' : r.error}, high watermark=${hw}`);
  check(s, !p.isr.includes(stopped) && p.leader !== stopped, 'broker đã dừng phải rời ISR và không còn là leader');
  check(s, r.ok && hw === 6, 'ISR = 2 = min.insync.replicas: acks=all vẫn phải ghi được');
  save(s);
} else if (step === 'two-down') {
  // 3. Hai broker đã dừng: ISR còn 1 < 2
  const s = load();
  const p = await waitIsr(1);
  const all = await send(['don-7'], -1, 0); // acks=all: broker phải từ chối
  const one = await send(['don-8'], 1); // acks=1: chỉ leader ghi
  const hw = await highWatermark();
  console.log(`    ${show(p)}`);
  console.log(`    ghi don-7 acks=all: lỗi ${all.error}`);
  console.log(`    ghi don-8 acks=1: leader nhận ở offset ${one.offset}, high watermark vẫn=${hw}`);
  check(s, !all.ok && all.error === 'NOT_ENOUGH_REPLICAS', 'acks=all phải bị từ chối với NOT_ENOUGH_REPLICAS');
  check(s, one.ok && one.offset === 6, 'acks=1 được nhận, và don-7 không chiếm offset nào');
  check(s, hw === 6, 'high watermark không được tiến khi ISR < min.insync.replicas');
  save(s);
} else if (step === 'restored') {
  // 4. Hai broker chạy lại, kéo kịp leader, ISR đủ 3: đọc lại toàn bộ sổ
  const s = load();
  const p = await waitIsr(3);
  let hw = await highWatermark();
  for (let i = 0; i < 30 && hw < 7; i++) {
    await sleep(500);
    hw = await highWatermark();
  }
  const groupId = `kfk3-reader-${Date.now()}`;
  const consumer = kafka.consumer({ groupId });
  await consumer.connect();
  await consumer.subscribe({ topic: TOPIC, fromBeginning: true });
  const seen: string[] = [];
  await consumer.run({ eachMessage: async ({ message }) => { seen.push(JSON.parse(String(message.value)).don); } });
  for (let i = 0; i < 60 && seen.length < 7; i++) await sleep(500);
  await consumer.disconnect();
  await admin.deleteGroups([groupId]).catch(() => {});
  console.log(`    ${show(p)}, high watermark=${hw}`);
  console.log(`    đọc lại từ đầu: ${seen.length} bản ghi [${seen}]`);
  check(s, p.isr.length === 3, 'ISR phải đủ 3 bản trở lại');
  check(s, hw === 7, 'don-8 chỉ được thấy khi ISR đủ lại: high watermark lên 7');
  check(s, s.acked.every((id) => seen.includes(id)) && s.acked.length === 6, 'mọi đơn acks=all đã xác nhận phải còn');
  check(s, !seen.includes('don-7'), 'don-7 bị từ chối thì không có trong sổ');
  console.log(`Kiểm tra: ${s.pass}/${s.total} đúng`);
  save(s);
} else {
  console.error('Bước không hợp lệ. Dùng: setup | leader | one-down <id> | two-down | restored');
  process.exitCode = 1;
}
await admin.disconnect();
