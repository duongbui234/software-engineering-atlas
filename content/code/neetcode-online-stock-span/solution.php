<?php

function scanSpans(array $prices): array {
    $spans = [];
    foreach ($prices as $day => $price) {
        $start = $day;
        while ($start > 0 && $prices[$start - 1] <= $price) $start--;
        $spans[] = $day - $start + 1;
    }
    return $spans;
}

class StockSpanner {
    private array $stack = [];

    public function next(int $price): int {
        $span = 1;
        while ($this->stack && $this->stack[count($this->stack) - 1][0] <= $price) {
            $span += array_pop($this->stack)[1];
        }
        $this->stack[] = [$price, $span];
        return $span;
    }
}

$cases = [
    [[43], [1]], [[15,12,9,5], [1,1,1,1]], [[5,9,12,15], [1,2,3,4]],
    [[25,25,25], [1,2,3]], [[40,32,30,34,33,38], [1,1,1,3,1,5]],
    [[100000,1,100000], [1,1,3]], [range(10000, 1), array_fill(0, 10000, 1)],
];
foreach ($cases as $i => [$prices, $expected]) {
    $s = new StockSpanner();
    if (scanSpans($prices) !== $expected) throw new RuntimeException((string) $i);
    foreach ($prices as $j => $price) {
        if ($s->next($price) !== $expected[$j]) throw new RuntimeException((string) $i);
    }
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
