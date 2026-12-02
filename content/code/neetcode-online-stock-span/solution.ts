import { deepStrictEqual } from "node:assert";

function scanSpans(prices: number[]): number[] {
  return prices.map((price, day) => {
    let start = day;
    while (start > 0 && prices[start - 1] <= price) start--;
    return day - start + 1;
  });
}

class StockSpanner {
  private stack: [number, number][] = [];

  next(price: number): number {
    let span = 1;
    while (this.stack.length && this.stack.at(-1)![0] <= price) {
      span += this.stack.pop()![1];
    }
    this.stack.push([price, span]);
    return span;
  }
}

const cases = [
  [[43], [1]],
  [[15, 12, 9, 5], [1, 1, 1, 1]],
  [[5, 9, 12, 15], [1, 2, 3, 4]],
  [[25, 25, 25], [1, 2, 3]],
  [[40, 32, 30, 34, 33, 38], [1, 1, 1, 3, 1, 5]],
  [[100000, 1, 100000], [1, 1, 3]],
  [Array.from({ length: 10000 }, (_, i) => 10000 - i), Array(10000).fill(1)],
];
for (const [prices, expected] of cases) {
  const spanner = new StockSpanner();
  deepStrictEqual(scanSpans(prices), expected);
  deepStrictEqual(prices.map(price => spanner.next(price)), expected);
}
console.log(`${cases.length}/${cases.length} ca đúng`);
