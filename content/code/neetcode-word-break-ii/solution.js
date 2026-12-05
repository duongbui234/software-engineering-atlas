// LeetCode 140: Word Break II. Chạy: node solution.js
// BEGIN SOLUTION
// Cách 1: quay lui thuần, thử mọi từ ở đầu phần còn lại.
function wordBreakBacktrack(s, wordDict) {
  const words = new Set(wordDict)
  const sentences = []
  const picked = []
  const go = (start) => {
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
function wordBreakPruned(s, wordDict) {
  const words = new Set(wordDict)
  const maxLen = Math.max(...wordDict.map((w) => w.length))
  const n = s.length
  const canFinish = Array(n + 1).fill(false)
  canFinish[n] = true
  for (let i = n - 1; i >= 0; i--) {
    for (let end = i + 1; end <= Math.min(n, i + maxLen); end++) {
      if (canFinish[end] && words.has(s.slice(i, end))) {
        canFinish[i] = true
        break
      }
    }
  }
  const sentences = []
  const picked = []
  const go = (start) => {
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
function wordBreakMemo(s, wordDict) {
  const words = new Set(wordDict)
  const memo = new Map()
  const from = (start) => {
    if (start === s.length) return [""]
    if (memo.has(start)) return memo.get(start) // [] cũng là một đáp án đã lưu
    const result = []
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
const sorted = (xs) => [...xs].sort()
const same = (a, b) => JSON.stringify(sorted(a)) === JSON.stringify(sorted(b))
const runs = [wordBreakBacktrack, wordBreakPruned, wordBreakMemo]

const aWords = Array.from({ length: 10 }, (_, k) => "a".repeat(k + 1))
const cases = [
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
const rand = (k) => (seed = (seed * 48271) % 2147483647) % k
let agree = true
for (let t = 0; t < 300; t++) {
  const s = Array.from({ length: 1 + rand(14) }, () => "ab"[rand(2)]).join("")
  const dict = new Set()
  const size = 1 + rand(6)
  while (dict.size < size) dict.add(Array.from({ length: 1 + rand(4) }, () => "ab"[rand(2)]).join(""))
  const words = [...dict]
  const want = wordBreakBacktrack(s, words)
  if (!same(wordBreakPruned(s, words), want) || !same(wordBreakMemo(s, words), want)) agree = false
}
if (agree) ok++
else console.log("sai: ngẫu nhiên")
console.log(`${ok}/${cases.length + 1} ca đúng`)
