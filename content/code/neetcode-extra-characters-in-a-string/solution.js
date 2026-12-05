// LeetCode 2707: Extra Characters in a String.
// dp[i] = số ký tự thừa ít nhất của hậu tố s[i..].

function minExtraSet(s, dictionary) {
  const words = new Set(dictionary)
  const n = s.length
  const dp = new Array(n + 1).fill(0)
  for (let i = n - 1; i >= 0; i--) {
    dp[i] = 1 + dp[i + 1] // bỏ s[i], tính là thừa
    for (let j = i + 1; j <= n; j++) {
      if (words.has(s.slice(i, j))) dp[i] = Math.min(dp[i], dp[j])
    }
  }
  return dp[0]
}

function minExtraTrie(s, dictionary) {
  const makeNode = () => ({ children: new Map(), end: false })
  const root = makeNode()
  for (const word of dictionary) {
    let node = root
    for (const ch of word) {
      if (!node.children.has(ch)) node.children.set(ch, makeNode())
      node = node.children.get(ch)
    }
    node.end = true
  }
  const n = s.length
  const dp = new Array(n + 1).fill(0)
  for (let i = n - 1; i >= 0; i--) {
    dp[i] = 1 + dp[i + 1]
    let node = root
    for (let j = i; j < n; j++) {
      node = node.children.get(s[j])
      if (!node) break // không từ nào bắt đầu bằng s[i..j]
      if (node.end) dp[i] = Math.min(dp[i], dp[j + 1])
    }
  }
  return dp[0]
}

const cases = [
  ['catsanddog', ['cat', 'cats', 'and', 'dog'], 0],
  ['xcatyz', ['cat'], 3],
  ['abc', ['zzz'], 3],
  ['abcde', ['ab', 'bcde'], 1],
  ['carts', ['cart', 'car', 'ts'], 0],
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
