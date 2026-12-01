<?php

function digitSquareSum(int $n): int {
    $sum = 0;
    while ($n > 0) {
        $digit = $n % 10;
        $sum += $digit * $digit;
        $n = intdiv($n, 10);
    }
    return $sum;
}

function happySet(int $n): bool {
    $seen = [];
    while ($n !== 1 && !isset($seen[$n])) {
        $seen[$n] = true;
        $n = digitSquareSum($n);
    }
    return $n === 1;
}

function happyFloyd(int $n): bool {
    $slow = digitSquareSum($n);
    $fast = digitSquareSum($slow);
    while ($slow !== $fast) {
        $slow = digitSquareSum($slow);
        $fast = digitSquareSum(digitSquareSum($fast));
    }
    return $slow === 1;
}

$cases = [[1, true], [7, true], [23, true], [4, false], [11, false], [2147483647, false]];
foreach ($cases as [$n, $want]) {
    if (happySet($n) !== $want || happyFloyd($n) !== $want) {
        throw new RuntimeException((string) $n);
    }
}
for ($n = 1; $n <= 10000; ++$n) {
    if (happySet($n) !== happyFloyd($n)) {
        throw new RuntimeException((string) $n);
    }
}
echo count($cases), '/', count($cases), " ca đúng", PHP_EOL;
