import assert from 'node:assert/strict'

const query = 10
const distance = (point: number) => Math.abs(query - point)
const byDistance = (a: number, b: number) => distance(a) - distance(b) || a - b
const graph = new Map([
  [5, [6, 7]],
  [6, [5, 9]],
  [7, [5]],
  [9, [6]],
])

// Graph đã dựng sẵn, chỉ mô phỏng cách mở rộng ứng viên ở tầng đáy.
function searchGraph(budget: number): number {
  const visited = new Set([5])
  const frontier = [5]
  let best = [5]

  while (frontier.length > 0) {
    frontier.sort(byDistance)
    const point = frontier.shift()!
    if (byDistance(point, best[best.length - 1]) > 0) break

    for (const neighbor of graph.get(point)!) {
      if (visited.has(neighbor)) continue
      visited.add(neighbor)
      const nextBest = [...best, neighbor].sort(byDistance).slice(0, budget)
      if (nextBest.includes(neighbor)) frontier.push(neighbor)
      best = nextBest
    }
  }
  return best[0]
}

const lists = [
  { center: 6, points: [5, 8] },
  { center: 15, points: [11, 16] },
]

function searchLists(probes: number): number {
  const nearestLists = [...lists].sort((a, b) => byDistance(a.center, b.center))
  return nearestLists.slice(0, probes).flatMap(list => list.points).sort(byDistance)[0]
}

assert.deepEqual([searchGraph(1), searchGraph(2)], [7, 9])
assert.deepEqual([searchLists(1), searchLists(2)], [8, 11])
console.log(`Đồ thị (ngân sách 1 → 2): ${searchGraph(1)} → ${searchGraph(2)}`)
console.log(`Danh sách (probes 1 → 2): ${searchLists(1)} → ${searchLists(2)}`)
