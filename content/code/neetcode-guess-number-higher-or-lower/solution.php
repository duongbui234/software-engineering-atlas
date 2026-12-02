<?php

function linearGuess(int $n, callable $guess): int {
    for ($i = 1; $i <= $n; $i++) {
        if ($guess($i) === 0) return $i;
    }
    throw new RuntimeException('No match');
}

function guessNumber(int $n, callable $guess): int {
    $lo = 1;
    $hi = $n;
    while ($lo <= $hi) {
        $mid = $lo + intdiv($hi - $lo, 2);
        $response = $guess($mid);
        if ($response === 0) return $mid;
        if ($response > 0) $lo = $mid + 1;
        else $hi = $mid - 1;
    }
    throw new RuntimeException('No match');
}

$cases = [[1,1], [2,2], [9,1], [9,9], [11,6], [1000,1000], [2147483647,2147483646], [2147483647,2147483647]];
foreach ($cases as [$n, $pick]) {
    $calls = 0;
    $judge = function (int $mid) use ($n, $pick, &$calls): int {
        if ($mid < 1 || $mid > $n) throw new RuntimeException('Out of range');
        $calls++;
        return $pick <=> $mid;
    };
    if (guessNumber($n, $judge) !== $pick || $calls > 31) throw new RuntimeException((string) $pick);
    if ($n <= 1000) {
        $calls = 0;
        if (linearGuess($n, $judge) !== $pick || $calls !== $pick) throw new RuntimeException((string) $pick);
    }
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
