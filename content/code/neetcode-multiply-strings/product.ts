function render(digits: number[]): string {
  while (digits.length > 1 && digits[digits.length - 1] === 0) digits.pop()
  return digits.reverse().join('')
}

function multiplyRows(a: string, b: string): string {
  const [x, y] = a.length >= b.length ? [a, b] : [b, a]
  const total = new Array(x.length + y.length).fill(0)
  for (let i = 0; i < y.length; i++) {
    const row = new Array(total.length).fill(0)
    const factor = Number(y[y.length - 1 - i])
    let carry = 0
    for (let j = 0; j < x.length; j++) {
      const value = Number(x[x.length - 1 - j]) * factor + carry
      row[i + j] = value % 10
      carry = Math.floor(value / 10)
    }
    row[i + x.length] = carry

    carry = 0
    for (let k = 0; k < total.length; k++) {
      const value = total[k] + row[k] + carry
      total[k] = value % 10
      carry = Math.floor(value / 10)
    }
  }
  return render(total)
}

function multiplyColumns(a: string, b: string): string {
  const digits = new Array(a.length + b.length).fill(0)
  for (let i = 0; i < a.length; i++) {
    const left = Number(a[a.length - 1 - i])
    for (let j = 0; j < b.length; j++) {
      digits[i + j] += left * Number(b[b.length - 1 - j])
    }
  }
  for (let k = 0; k < digits.length - 1; k++) {
    digits[k + 1] += Math.floor(digits[k] / 10)
    digits[k] %= 10
  }
  return render(digits)
}

const nines = '9'.repeat(200)
const cases = [
  ['41', '27', '1107'],
  ['56', '9', '504'],
  ['9', '56', '504'],
  ['0', '300', '0'],
  ['1', '7000', '7000'],
  ['98', '97', '9506'],
  [nines, nines, '9'.repeat(199) + '8' + '0'.repeat(199) + '1'],
]
for (const [a, b, expected] of cases) {
  for (const solve of [multiplyRows, multiplyColumns]) {
    if (solve(a, b) !== expected) throw new Error(`${solve.name}(${a}, ${b})`)
  }
}
console.log(`${cases.length}/${cases.length} ca đúng`)
