def scan_spans(prices):
    spans = []
    for day, price in enumerate(prices):
        start = day
        while start > 0 and prices[start - 1] <= price:
            start -= 1
        spans.append(day - start + 1)
    return spans


class StockSpanner:
    def __init__(self):
        self.stack = []

    def next(self, price):
        span = 1
        while self.stack and self.stack[-1][0] <= price:
            span += self.stack.pop()[1]
        self.stack.append((price, span))
        return span


cases = [
    ([43], [1]), ([15, 12, 9, 5], [1, 1, 1, 1]), ([5, 9, 12, 15], [1, 2, 3, 4]),
    ([25, 25, 25], [1, 2, 3]), ([40, 32, 30, 34, 33, 38], [1, 1, 1, 3, 1, 5]),
    ([100000, 1, 100000], [1, 1, 3]), (list(range(10000, 0, -1)), [1] * 10000),
]
for prices, expected in cases:
    spanner = StockSpanner()
    assert scan_spans(prices) == expected
    assert [spanner.next(price) for price in prices] == expected
print(f"{len(cases)}/{len(cases)} ca đúng")
