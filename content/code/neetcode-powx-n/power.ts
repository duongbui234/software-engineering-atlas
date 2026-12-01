function powerLinear(x: number, n: number): number {
  if (n < 0) x = 1 / x
  let answer = 1
  for (let e = Math.abs(n); e > 0; e--) answer *= x
  return answer
}

function powerBinary(x: number, n: number): number {
  if (n < 0) x = 1 / x
  let answer = 1
  for (let e = Math.abs(n); e > 0; e = Math.floor(e / 2)) {
    if (e % 2 === 1) answer *= x
    if (e > 1) x *= x
  }
  return answer
}

const cases = [
  [3, 5, 243],
  [2, -5, 0.03125],
  [-2, 3, -8],
  [0.5, -3, 8],
  [0, 7, 0],
  [4, 0, 1],
  [1.1, 3, 1.331],
  [-1, -2147483648, 1],
  [-1, 2147483647, -1],
]
for (const [x, n, expected] of cases) {
  const solvers = Math.abs(n) <= 10_000 ? [powerBinary, powerLinear] : [powerBinary]
  for (const solve of solvers) {
    if (!(Math.abs(solve(x, n) - expected) <= 1e-12 * Math.abs(expected))) {
      throw new Error(`${solve.name}(${x}, ${n})`)
    }
  }
}
console.log(`${cases.length}/${cases.length} ca đúng`)
