import assert from 'node:assert/strict'

function metrics(query: number[], vector: number[]) {
  if (query.length === 0 || query.length !== vector.length) {
    throw new Error('Vector phải cùng chiều và có ít nhất một tọa độ')
  }
  const queryNorm = Math.hypot(...query)
  const vectorNorm = Math.hypot(...vector)
  if (!Number.isFinite(queryNorm) || !Number.isFinite(vectorNorm) || !queryNorm || !vectorNorm) {
    throw new Error('Cosine cần hai vector hữu hạn khác 0')
  }
  const dot = query.reduce((sum, value, i) => sum + value * vector[i], 0)
  const l2 = Math.hypot(...query.map((value, i) => value - vector[i]))
  const cosine = query.reduce((sum, value, i) => sum + value / queryNorm * (vector[i] / vectorNorm), 0)
  return { dot, l2, cosine }
}

const candidates = [
  { id: 'A', ...metrics([1, 0], [4, 0]) },
  { id: 'B', ...metrics([1, 0], [1, 1]) },
  { id: 'C', ...metrics([1, 0], [8, 4]) },
]
const byL2 = [...candidates].sort((a, b) => a.l2 - b.l2)[0].id
const byCosine = [...candidates].sort((a, b) => b.cosine - a.cosine)[0].id
const byDot = [...candidates].sort((a, b) => b.dot - a.dot)[0].id

assert.deepEqual([byL2, byCosine, byDot], ['B', 'A', 'C'])
assert.throws(() => metrics([1, 0], [0, 0]), /khác 0/)
assert.throws(() => metrics([1, 0], [1]), /cùng chiều/)
assert.throws(() => metrics([1, 0], [Infinity, 0]), /hữu hạn/)
const unit = metrics([1, 0], [0.6, 0.8])
assert.ok(Math.abs(unit.l2 ** 2 - (2 - 2 * unit.cosine)) < 1e-12)
console.log(`L2: ${byL2} | cosine: ${byCosine} | dot product: ${byDot}`)
