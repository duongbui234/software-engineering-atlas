import assert from 'node:assert/strict'

const rows = [
  { id: 1, team: 'A', point: 5 },
  { id: 2, team: 'A', point: 2 },
  { id: 3, team: 'B', point: 0 },
  { id: 4, team: 'A', point: -2 },
]
const query = 0

function exactTopK(team: string, k: number): number[] {
  return rows
    .filter(row => row.team === team)
    .map(row => ({ id: row.id, distance: Math.abs(row.point - query) }))
    .sort((a, b) => a.distance - b.distance || a.id - b.id)
    .slice(0, k)
    .map(row => row.id)
}

function recallAtK(exact: number[], returned: number[]): number | null {
  if (exact.length === 0) return null
  const returnedIds = new Set(returned)
  return exact.filter(id => returnedIds.has(id)).length / exact.length
}

const exact = exactTopK('A', 2)
const returned = [2, 1]
assert.deepEqual(exact, [2, 4])
assert.deepEqual(exactTopK('A', 5), [2, 4, 1])
assert.equal(recallAtK(exact, returned), 0.5)
assert.equal(recallAtK(exact, [2, 2]), 0.5)
assert.equal(recallAtK(exactTopK('C', 2), []), null)
console.log(`Exact: [${exact}] | ANN: [${returned}] | Recall@2: ${recallAtK(exact, returned)}`)
