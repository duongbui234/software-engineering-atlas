// LeetCode 721. Accounts Merge: ba cách, kiểm trên cùng bộ ca.
// Chạy: node solution.js

// Cách 1: gộp từng cặp có chung email, lặp lại tới khi không còn gì để gộp.
function mergeByRescan(accounts) {
  const groups = accounts.map((acc) => ({ name: acc[0], emails: new Set(acc.slice(1)) }))
  let changed = true
  while (changed) {
    changed = false
    for (let i = 0; i < groups.length; i++) {
      for (let j = i + 1; j < groups.length; j++) {
        if ([...groups[j].emails].some((e) => groups[i].emails.has(e))) {
          for (const e of groups[j].emails) groups[i].emails.add(e)
          groups.splice(j, 1)
          j--
          changed = true
        }
      }
    }
  }
  return groups.map((g) => [g.name, ...[...g.emails].sort()])
}

// Cách 2: DSU trên chỉ số tài khoản; email gặp lại thì gộp hai tài khoản.
function mergeByDsu(accounts) {
  const parent = accounts.map((_, i) => i)
  const find = (x) => {
    while (x !== parent[x]) {
      parent[x] = parent[parent[x]]
      x = parent[x]
    }
    return x
  }
  const owner = new Map()
  accounts.forEach((acc, i) => {
    for (let k = 1; k < acc.length; k++) {
      const j = owner.get(acc[k])
      if (j === undefined) owner.set(acc[k], i)
      else parent[find(i)] = find(j)
    }
  })
  const byRoot = new Map()
  for (const [email, i] of owner) {
    const root = find(i)
    if (!byRoot.has(root)) byRoot.set(root, [])
    byRoot.get(root).push(email)
  }
  return [...byRoot].map(([root, emails]) => [accounts[root][0], ...emails.sort()])
}

// Cách 3: đồ thị email; nối email đầu của mỗi tài khoản với các email còn lại, rồi DFS.
function mergeByDfs(accounts) {
  const adj = new Map()
  const nameOf = new Map()
  for (const acc of accounts) {
    for (let k = 1; k < acc.length; k++) {
      nameOf.set(acc[k], acc[0])
      if (!adj.has(acc[k])) adj.set(acc[k], [])
      if (k > 1) {
        adj.get(acc[1]).push(acc[k])
        adj.get(acc[k]).push(acc[1])
      }
    }
  }
  const seen = new Set()
  const out = []
  for (const start of adj.keys()) {
    if (seen.has(start)) continue
    seen.add(start)
    const stack = [start]
    const group = []
    while (stack.length > 0) {
      const email = stack.pop()
      group.push(email)
      for (const next of adj.get(email)) {
        if (!seen.has(next)) {
          seen.add(next)
          stack.push(next)
        }
      }
    }
    out.push([nameOf.get(start), ...group.sort()])
  }
  return out
}

// ---- kiểm tra ----
const canon = (accs) => accs.map((a) => a.join(",")).sort().join(" | ")

function chained(n, groups) {
  const accs = []
  for (let i = 0; i < n; i++) accs.push([`G${i % groups}`, `m${i}@g`, `m${i + groups}@g`])
  return accs
}

const cases = [
  [
    [["Lan", "lan@a", "lan@b"], ["Lan", "lan@c"], ["Lan", "lan@b", "lan@d"], ["Minh", "minh@a"]],
    [["Lan", "lan@a", "lan@b", "lan@d"], ["Lan", "lan@c"], ["Minh", "minh@a"]],
  ],
  [[["An", "x@1"], ["An", "y@1"]], [["An", "x@1"], ["An", "y@1"]]],
  [
    [["Ha", "a@h", "b@h"], ["Ha", "c@h", "d@h"], ["Ha", "b@h", "c@h"]],
    [["Ha", "a@h", "b@h", "c@h", "d@h"]],
  ],
  [[["Tu", "t@x", "t@x", "t@y"]], [["Tu", "t@x", "t@y"]]],
  [[["Vy", "vy@z"]], [["Vy", "vy@z"]]],
  [[["Kim", "z@k", "a_2@k", "a@k"]], [["Kim", "a@k", "a_2@k", "z@k"]]],
  [chained(300, 7), 7],
]

let ok = 0
for (const [input, want] of cases) {
  const results = [mergeByRescan, mergeByDsu, mergeByDfs].map((f) => canon(f(input.map((a) => [...a]))))
  const same = results.every((r) => r === results[0])
  const right = typeof want === "number" ? mergeByDsu(input).length === want : results[0] === canon(want)
  if (same && right) ok++
  else console.log("sai:", JSON.stringify(input).slice(0, 80), results)
}
console.log(`${ok}/${cases.length} ca đúng`)
