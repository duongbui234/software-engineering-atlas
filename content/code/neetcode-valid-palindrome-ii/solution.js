import assert from "node:assert/strict"

function isPalindrome(s, left, right) {
  while (left < right) {
    if (s[left] !== s[right]) return false
    left++
    right--
  }
  return true
}

function brute(s) {
  if (isPalindrome(s, 0, s.length - 1)) return true
  for (let i = 0; i < s.length; i++) {
    const shorter = s.slice(0, i) + s.slice(i + 1)
    if (isPalindrome(shorter, 0, shorter.length - 1)) return true
  }
  return false
}

function validPalindrome(s) {
  let left = 0, right = s.length - 1
  while (left < right && s[left] === s[right]) {
    left++
    right--
  }
  return left >= right ||
    isPalindrome(s, left + 1, right) ||
    isPalindrome(s, left, right - 1)
}

const cases = [["x", true], ["abba", true], ["abxba", true], ["baa", true], ["aabb", false], ["raceacar", true], ["aab", true], ["aebadda", false], ["abbad", true], ["abddbaq", true]]
for (const solve of [brute, validPalindrome]) {
  for (const [s, expected] of cases) assert.equal(solve(s), expected)
}
console.log(`${cases.length}/${cases.length} ca đúng`)
