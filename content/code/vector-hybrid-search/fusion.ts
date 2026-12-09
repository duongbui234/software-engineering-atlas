import assert from 'node:assert/strict'

function fuse(rankings: string[][], offset: number): string[] {
  const scores = new Map<string, number>()
  for (const ranking of rankings) {
    ranking.forEach((id, index) => {
      scores.set(id, (scores.get(id) ?? 0) + 1 / (offset + index + 1))
    })
  }
  return [...scores.keys()].sort((a, b) => scores.get(b)! - scores.get(a)! || a.localeCompare(b, 'en'))
}

const fused = fuse([['E42', 'RESET'], ['LOGIN', 'RESET']], 2)
// Điểm giả lập của reranker cho một query cố định.
const pairScores = new Map([['E42', 3], ['LOGIN', 1], ['RESET', 2], ['MISSING', 4]])
const reranked = fused.slice(0, 2).sort((a, b) => pairScores.get(b)! - pairScores.get(a)!)

assert.deepEqual(fused, ['RESET', 'E42', 'LOGIN'])
assert.deepEqual(reranked, ['E42', 'RESET'])
assert.ok(!reranked.includes('MISSING'))
assert.deepEqual(fuse([[], ['E42']], 2), ['E42'])
assert.deepEqual(fuse([[], []], 2), [])
console.log(`RRF: ${fused.join(', ')} | Rerank: ${reranked.join(', ')}`)
