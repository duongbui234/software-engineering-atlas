// LeetCode 2707: Extra Characters in a String.
// dp[i] = số ký tự thừa ít nhất của hậu tố s[i..].

// Cách 1: tập hợp từ, thử mọi điểm kết thúc j (cắt chuỗi con rồi tra hash).
function minExtraSet(s: string, dictionary: string[]): number {
  const words = new Set(dictionary)
  const n = s.length
  const dp = new Array<number>(n + 1).fill(0)
  for (let i = n - 1; i >= 0; i--) {
    dp[i] = 1 + dp[i + 1] // bỏ s[i], tính là thừa
    for (let j = i + 1; j <= n; j++) {
      if (words.has(s.slice(i, j))) dp[i] = Math.min(dp[i], dp[j])
    }
  }
  return dp[0]
}

// Cách 2: trie, đi từ i theo từng ký tự, dừng ngay khi thiếu cạnh.
type TrieNode = { children: Map<string, TrieNode>; end: boolean }
const makeNode = (): TrieNode => ({ children: new Map(), end: false })

function minExtraTrie(s: string, dictionary: string[]): number {
  const root = makeNode()
  for (const word of dictionary) {
    let node = root
    for (const ch of word) {
      let next = node.children.get(ch)
      if (!next) node.children.set(ch, (next = makeNode()))
      node = next
    }
    node.end = true
  }
  const n = s.length
  const dp = new Array<number>(n + 1).fill(0)
  for (let i = n - 1; i >= 0; i--) {
    dp[i] = 1 + dp[i + 1]
    let node: TrieNode | undefined = root
    for (let j = i; j < n; j++) {
      node = node.children.get(s[j])
      if (!node) break // không từ nào bắt đầu bằng s[i..j]
      if (node.end) dp[i] = Math.min(dp[i], dp[j + 1])
    }
  }
  return dp[0]
}

const cases: [string, string[], number][] = [
  ['catsanddog', ['cat', 'cats', 'and', 'dog'], 0],
  ['xcatyz', ['cat'], 3],
  ['abc', ['zzz'], 3],
  ['abcde', ['ab', 'bcde'], 1], // lấy "ab" trước thì thừa 3
  ['carts', ['cart', 'car', 'ts'], 0], // gặp "cart" vẫn phải xét "car"
  ['aaaa', ['a', 'aa'], 0],
  ['b'.repeat(50), ['bb', 'bbb', 'a'], 0],
]

let ok = 0
for (const [s, dict, want] of cases) {
  const a = minExtraSet(s, dict)
  const b = minExtraTrie(s, dict)
  if (a === want && b === want) ok++
  else console.log('sai:', s, a, b, 'mong đợi', want)
}
console.log(`${ok}/${cases.length} ca đúng`)

// Đo trên đầu vào lớn hơn giới hạn đề (n ≤ 50) để thấy khác biệt.
let seed = 42
const rand = () => ((seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31)
const pick = (len: number) => Array.from({ length: len }, () => 'abcd'[Math.floor(rand() * 4)]).join('')
const bigS = pick(2000)
const bigDict = Array.from({ length: 200 }, () => pick(3 + Math.floor(rand() * 6)))
for (const [name, fn] of [['tập hợp', minExtraSet], ['trie', minExtraTrie]] as const) {
  const t = performance.now()
  const r = fn(bigS, bigDict)
  console.log(`${name}: kết quả ${r}, ${(performance.now() - t).toFixed(0)} ms`)
}
