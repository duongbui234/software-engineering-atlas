// LeetCode 140: Word Break II. Chạy: node solution.ts
// BEGIN SOLUTION
// Cách 1: quay lui thuần, thử mọi từ ở đầu phần còn lại.
function wordBreakBacktrack(s: string, wordDict: string[], stats = { calls: 0 }): string[] {
  const words = new Set(wordDict)
  const sentences: string[] = []
  const picked: string[] = []
  const go = (start: number): void => {
    stats.calls++
    if (start === s.length) {
      sentences.push(picked.join(" "))
      return
    }
    for (let end = start + 1; end <= s.length; end++) {
      const word = s.slice(start, end)
      if (!words.has(word)) continue
      picked.push(word)
      go(end)
      picked.pop() // gỡ lựa chọn trước khi thử từ khác
    }
  }
  go(0)
  return sentences
}

// Cách 2: tính trước mốc nào còn cắt trọn được tới cuối, rồi chỉ đi vào các mốc đó.
function wordBreakPruned(s: string, wordDict: string[], stats = { calls: 0 }): string[] {
  const words = new Set(wordDict)
  const maxLen = Math.max(...wordDict.map((w) => w.length))
  const n = s.length
  const canFinish: boolean[] = Array(n + 1).fill(false)
  canFinish[n] = true
  for (let i = n - 1; i >= 0; i--) {
    for (let end = i + 1; end <= Math.min(n, i + maxLen); end++) {
      if (canFinish[end] && words.has(s.slice(i, end))) {
        canFinish[i] = true
        break
      }
    }
  }
  const sentences: string[] = []
  const picked: string[] = []
  const go = (start: number): void => {
    stats.calls++
    if (start === n) {
      sentences.push(picked.join(" "))
      return
    }
    for (let end = start + 1; end <= Math.min(n, start + maxLen); end++) {
      if (!canFinish[end]) continue // nhánh này chắc chắn cụt
      const word = s.slice(start, end)
      if (!words.has(word)) continue
      picked.push(word)
      go(end)
      picked.pop()
    }
  }
  if (canFinish[0]) go(0)
  return sentences
}

// Cách 3: DFS có ghi nhớ, mỗi mốc trả về mọi câu cho phần còn lại.
function wordBreakMemo(s: string, wordDict: string[]): string[] {
  const words = new Set(wordDict)
  const memo = new Map<number, string[]>()
  const from = (start: number): string[] => {
    if (start === s.length) return [""]
    const saved = memo.get(start)
    if (saved !== undefined) return saved // [] cũng là một đáp án đã lưu
    const result: string[] = []
    for (let end = start + 1; end <= s.length; end++) {
      const word = s.slice(start, end)
      if (!words.has(word)) continue
      for (const rest of from(end)) result.push(rest === "" ? word : `${word} ${rest}`)
    }
    memo.set(start, result)
    return result
  }
  return from(0)
}
// END SOLUTION

// ---- kiểm tra
const sorted = (xs: string[]) => [...xs].sort()
const same = (a: string[], b: string[]) => JSON.stringify(sorted(a)) === JSON.stringify(sorted(b))
const runs = [wordBreakBacktrack, wordBreakPruned, wordBreakMemo]

const aWords = Array.from({ length: 10 }, (_, k) => "a".repeat(k + 1))
const cases: [string, string[], string[]][] = [
  ["sunrise", ["sun", "sunr", "rise", "sunrise"], ["sun rise", "sunrise"]],
  ["icecream", ["i", "ice", "ce", "cream", "icecream"], ["ice cream", "icecream", "i ce cream"]],
  ["bookx", ["book", "boo", "k"], []],
  ["a", ["a"], ["a"]],
  ["aaaa", ["a", "aa"], ["a a a a", "a a aa", "a aa a", "aa a a", "aa aa"]],
  ["a".repeat(19) + "b", aWords, []],
]
let ok = 0
for (const [s, dict, expected] of cases) {
  if (runs.every((run) => same(run(s, dict), expected))) ok++
  else console.log("sai:", s)
}

// Đối chiếu ba cách trên 300 bộ ngẫu nhiên (Park–Miller).
let seed = 2026
const rand = (k: number) => (seed = (seed * 48271) % 2147483647) % k
let agree = true
for (let t = 0; t < 300; t++) {
  const s = Array.from({ length: 1 + rand(14) }, () => "ab"[rand(2)]).join("")
  const dict = new Set<string>()
  const size = 1 + rand(6)
  while (dict.size < size) dict.add(Array.from({ length: 1 + rand(4) }, () => "ab"[rand(2)]).join(""))
  const words = [...dict]
  const want = wordBreakBacktrack(s, words)
  if (!same(wordBreakPruned(s, words), want) || !same(wordBreakMemo(s, words), want)) agree = false
}
if (agree) ok++
else console.log("sai: ngẫu nhiên")
const total = cases.length + 1
console.log(`${ok}/${total} ca đúng`)

// Đo: 19 chữ a rồi một chữ b, từ điển a đến aaaaaaaaaa, không có câu nào.
if (process.argv.includes("--do")) {
  const s = "a".repeat(19) + "b"
  for (const [name, run] of [
    ["quay lui thuần", wordBreakBacktrack],
    ["quay lui có kiểm tra trước", wordBreakPruned],
  ] as const) {
    const stats = { calls: 0 }
    const t0 = performance.now()
    run(s, aWords, stats)
    console.log(`${name}: ${stats.calls} lời gọi, ${(performance.now() - t0).toFixed(1)} ms`)
  }
  const t0 = performance.now()
  wordBreakMemo(s, aWords)
  console.log(`ghi nhớ: ${(performance.now() - t0).toFixed(1)} ms`)
}
