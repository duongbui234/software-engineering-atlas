// LC 953 Verifying an Alien Dictionary: hai cách, cùng chạy trên một bộ ca.

// BEGIN SOLUTION
// Cách 1: đổi mỗi từ sang bảng chữ thường rồi so bằng phép so chuỗi có sẵn.
function isAlienSortedTranslate(words: string[], order: string): boolean {
  const toLatin = new Map<string, string>()
  for (let i = 0; i < 26; i++) toLatin.set(order[i], String.fromCharCode(97 + i))
  const translated = words.map((w) => [...w].map((c) => toLatin.get(c)!).join(""))
  for (let i = 0; i + 1 < translated.length; i++) {
    if (translated[i] > translated[i + 1]) return false
  }
  return true
}

// Cách 2: bảng hạng 26 ô, so từng cặp kề nhau tới chữ khác nhau đầu tiên.
function isAlienSorted(words: string[], order: string): boolean {
  const rank = new Array<number>(26)
  for (let i = 0; i < 26; i++) rank[order.charCodeAt(i) - 97] = i
  for (let i = 0; i + 1 < words.length; i++) {
    const a = words[i]
    const b = words[i + 1]
    let j = 0
    while (j < a.length && j < b.length && a[j] === b[j]) j++
    if (j === a.length) continue // a là tiền tố của b (hoặc bằng b): đúng thứ tự
    if (j === b.length) return false // b là tiền tố thật của a: sai thứ tự
    if (rank[a.charCodeAt(j) - 97] > rank[b.charCodeAt(j) - 97]) return false
  }
  return true
}
// END SOLUTION

const LATIN = "abcdefghijklmnopqrstuvwxyz"
const REVERSED = [...LATIN].reverse().join("")
const SWAP_YZ = "abcdefghijklmnopqrstuvwxzy"

const cases: [string[], string, boolean][] = [
  [["zoo", "yak", "apple"], REVERSED, true],
  [["yak", "zoo"], REVERSED, false],
  [["apple", "app"], LATIN, false],
  [["app", "apple"], LATIN, true],
  [["abcz", "abcy"], LATIN, false],
  [["abcz", "abcy"], SWAP_YZ, true],
  [["same", "same"], LATIN, true],
]

let ok = 0
for (const [words, order, expected] of cases) {
  if (isAlienSortedTranslate(words, order) === expected && isAlienSorted(words, order) === expected) ok++
}

// Ca 8: 300 danh sách ngẫu nhiên, xếp theo một bảng chữ ngẫu nhiên.
// Danh sách đã xếp phải được nhận; đảo ngược nó (khi có hai từ khác nhau) phải bị loại.
let seed = 20261205
const rand = (n: number) => {
  seed = (seed * 48271) % 2147483647
  return seed % n
}
let randomOk = true
for (let t = 0; t < 300; t++) {
  const letters = [...LATIN]
  for (let i = 25; i > 0; i--) {
    const j = rand(i + 1)
    ;[letters[i], letters[j]] = [letters[j], letters[i]]
  }
  const order = letters.join("")
  const words = Array.from({ length: 1 + rand(8) }, () =>
    Array.from({ length: 1 + rand(4) }, () => order[rand(3)]).join(""),
  )
  const rank = (c: string) => order.indexOf(c)
  words.sort((a, b) => {
    for (let k = 0; k < Math.min(a.length, b.length); k++) {
      if (a[k] !== b[k]) return rank(a[k]) - rank(b[k])
    }
    return a.length - b.length
  })
  const reversed = [...words].reverse()
  const allEqual = words.every((w) => w === words[0])
  for (const solve of [isAlienSortedTranslate, isAlienSorted]) {
    if (!solve(words, order)) randomOk = false
    if (solve(reversed, order) !== allEqual) randomOk = false
  }
}
if (randomOk) ok++

const total = cases.length + 1
console.log(`${ok}/${total} ca đúng`)
