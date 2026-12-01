import assert from "node:assert/strict"
import { createHash } from "node:crypto"

const positionsByName: Record<string, number[]> = {
  john: [4, 19, 42],
  ross: [12, 27, 53],
  sarah: [2, 31, 61],
  alan: [8, 19, 42],
  mike: [4, 27, 61],
}

const taken = new Set(["john", "ross", "sarah"])
const bits = new Uint8Array(8)
for (const name of taken) {
  for (const slot of positionsByName[name]) {
    bits[Math.floor(slot / 8)] |= 1 << (slot % 8)
  }
}

let reads = 0
function isAvailable(name: string) {
  const maybeTaken = positionsByName[name].every(
    (slot) => (bits[Math.floor(slot / 8)] & (1 << (slot % 8))) !== 0,
  )
  if (!maybeTaken) return true
  reads++
  return !taken.has(name)
}

assert.equal(isAvailable("alan"), true)
assert.equal(reads, 0)
console.log("alan: còn trống, 0 lượt đọc DB")
assert.equal(isAvailable("mike"), true)
assert.equal(reads, 1)
console.log("mike: còn trống, 1 lượt đọc DB")
assert.equal(isAvailable("john"), false)

const initialNames = 20_000
const slotCount = initialNames * 10
const fresh = new Uint8Array(slotCount)
// shortcut: dùng một byte mỗi ô cho mô phỏng, đóng gói ô khi đo RAM thực tế.
const appendOnly = new Uint8Array(slotCount)
const counting = new Uint8Array(slotCount)

function slots(name: string) {
  const digest = createHash("sha256").update(name).digest()
  return Array.from({ length: 7 }, (_, i) => digest.readUInt32BE(i * 4) % slotCount)
}

for (let i = 0; i < initialNames; i++) {
  for (const slot of slots(`member-${i}`)) {
    fresh[slot] = 1
    appendOnly[slot] = 1
    counting[slot]++
  }
}

const renamed = 2_000
for (let i = 0; i < renamed; i++) {
  for (const slot of slots(`member-${i}`)) {
    assert(counting[slot] > 0)
    counting[slot]--
  }
  for (const slot of slots(`renamed-${i}`)) {
    appendOnly[slot] = 1
    counting[slot]++
  }
}

for (let i = 0; i < initialNames; i++) {
  const active = i < renamed ? `renamed-${i}` : `member-${i}`
  assert(slots(active).every((slot) => appendOnly[slot] > 0 && counting[slot] > 0))
}

const sampleSize = 100_000
const filters = [fresh, appendOnly, counting]
const falsePositives = filters.map((filter) => {
  let count = 0
  for (let i = 0; i < sampleSize; i++) {
    if (slots(`never-used-${i}`).every((slot) => filter[slot] > 0)) count++
  }
  return count
})
assert(falsePositives[1] > falsePositives[0] && falsePositives[1] > falsePositives[2])

for (const [i, label] of ["Ban đầu", "Giữ bit cũ", "Counting sau đổi tên"].entries()) {
  console.log(`${label}: ${falsePositives[i]}/${sampleSize} lượt hỏi tên mới đi DB`)
}

const releasedChecks = [appendOnly, counting].map((filter) => {
  let count = 0
  for (let i = 0; i < renamed; i++) {
    if (slots(`member-${i}`).every((slot) => filter[slot] > 0)) count++
  }
  return count
})
assert.equal(releasedChecks[0], renamed)
assert(releasedChecks[1] < renamed)
console.log(`Hỏi lại tên đã nhả: giữ bit cũ ${releasedChecks[0]}/${renamed}, counting ${releasedChecks[1]}/${renamed}`)
