import assert from "node:assert/strict";

type Region = [number, number, number, number];
type Matrix = number[][];

function scan(matrix: Matrix, top: number, left: number, bottom: number, right: number): number {
  let total = 0;
  for (let r = top; r <= bottom; r++) {
    for (let c = left; c <= right; c++) total += matrix[r][c];
  }
  return total;
}

class NumMatrix {
  prefix: Matrix;

  constructor(matrix: Matrix) {
    const rows = matrix.length;
    const cols = matrix[0].length;
    this.prefix = Array.from({ length: rows + 1 }, () => Array(cols + 1).fill(0));
    for (let r = 1; r <= rows; r++) {
      let rowSum = 0;
      for (let c = 1; c <= cols; c++) {
        rowSum += matrix[r - 1][c - 1];
        this.prefix[r][c] = this.prefix[r - 1][c] + rowSum;
      }
    }
  }

  sumRegion(top: number, left: number, bottom: number, right: number): number {
    const p = this.prefix;
    return p[bottom + 1][right + 1] - p[top][right + 1] - p[bottom + 1][left] + p[top][left];
  }
}

const matrix = [[2, -1, 4], [3, 5, -2], [-4, 6, 1]];
const tests: [Region, number][] = [
  [[1, 1, 2, 2], 10], [[0, 0, 2, 2], 14], [[0, 0, 0, 2], 5],
  [[0, 2, 2, 2], 3], [[2, 0, 2, 0], -4], [[1, 0, 1, 1], 8],
];
const table = new NumMatrix(matrix);
for (const [region, expected] of tests) {
  assert.equal(scan(matrix, ...region), expected);
  assert.equal(table.sumRegion(...region), expected);
}
console.log(`${tests.length}/${tests.length} ca đúng`);
