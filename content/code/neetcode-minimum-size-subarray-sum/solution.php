<?php

function scan(int $target, array $a): int {
    $n = count($a);
    $best = $n + 1;
    for ($left = 0; $left < $n; $left++) {
        $sum = 0;
        for ($right = $left; $right < $n; $right++) {
            $sum += $a[$right];
            if ($sum >= $target) {
                $best = min($best, $right - $left + 1);
                break;
            }
        }
    }
    return $best <= $n ? $best : 0;
}

function prefixSearch(int $target, array $a): int {
    $prefix = [0];
    foreach ($a as $i => $x) $prefix[] = $prefix[$i] + $x;
    $n = count($a);
    $best = $n + 1;
    for ($left = 0; $left < $n; $left++) {
        $lo = $left + 1;
        $hi = $n + 1;
        $need = $prefix[$left] + $target;
        while ($lo < $hi) {
            $mid = $lo + intdiv($hi - $lo, 2);
            if ($prefix[$mid] < $need) $lo = $mid + 1;
            else $hi = $mid;
        }
        if ($lo <= $n) $best = min($best, $lo - $left);
    }
    return $best <= $n ? $best : 0;
}

function window(int $target, array $a): int {
    $left = $sum = 0;
    $best = count($a) + 1;
    foreach ($a as $right => $x) {
        $sum += $x;
        while ($sum >= $target) {
            $best = min($best, $right - $left + 1);
            $sum -= $a[$left++];
        }
    }
    return $best <= count($a) ? $best : 0;
}

$cases = [
    [7, [2, 1, 5, 2, 3, 2], 2],
    [15, [5, 5, 5], 3],
    [16, [5, 5, 5], 0],
    [9, [1, 9, 1], 1],
    [5, [1, 1, 1, 1, 1, 1], 5],
    [6, [1, 2, 3, 4, 5], 2],
    [1000000000, [10000, 10000, 10000], 0],
    [3, [1, 1, 1, 4], 1],
];
foreach ($cases as [$target, $a, $expected]) {
    foreach (['scan', 'prefixSearch', 'window'] as $solve) {
        if ($solve($target, $a) !== $expected) throw new RuntimeException('unexpected result');
    }
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
