import assert from 'node:assert/strict'

type Revision = { revision: number; deleted: boolean }
const origin = new Map<string, Revision>()
const target = new Map<string, Revision>()

function apply(store: Map<string, Revision>, id: string, event: Revision): void {
  const previous = store.get(id)
  if (!previous || event.revision > previous.revision) {
    store.set(id, event)
  }
}

function pendingIds(): string[] {
  return [...origin].filter(([id, expected]) => {
    const actual = target.get(id)
    return actual?.revision !== expected.revision || actual.deleted !== expected.deleted
  }).map(([id]) => id)
}

const write = { revision: 2, deleted: false }
const deletion = { revision: 3, deleted: true }

apply(origin, 'runbook', deletion)
apply(target, 'runbook', write)
const before = pendingIds()
assert.deepEqual(before, ['runbook'])
apply(target, 'runbook', deletion)
apply(target, 'runbook', write)
apply(target, 'runbook', deletion)
assert.deepEqual(target.get('runbook'), deletion)
assert.deepEqual(pendingIds(), [])

apply(origin, 'new', { revision: 1, deleted: false })
assert.deepEqual(pendingIds(), ['new'])
apply(target, 'new', { revision: 1, deleted: false })
assert.deepEqual(pendingIds(), [])
console.log(`Chờ đồng bộ: ${before.join(', ')} → 0 | Đã xóa ở revision ${target.get('runbook')!.revision}`)
