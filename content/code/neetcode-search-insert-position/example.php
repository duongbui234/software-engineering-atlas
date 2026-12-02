<?php

function scan(array $a, int $x): int {
    foreach ($a as $i => $value) if ($value >= $x) return $i;
    return count($a);
}

function lowerBound(array $a, int $x): int {
    $lo = 0;
    $hi = count($a);
    while ($lo < $hi) {
        $mid = $lo + intdiv($hi - $lo, 2);
        if ($a[$mid] < $x) $lo = $mid + 1;
        else $hi = $mid;
    }
    return $lo;
}

$cases = [
    [[-8, -2, 4, 11], 4, 2],
    [[-8, -2, 4, 11], 0, 2],
    [[-8, -2, 4, 11], -10, 0],
    [[-8, -2, 4, 11], 20, 4],
    [[3], 2, 0],
    [[3], 4, 1],
];
foreach ($cases as $i => [$a, $x, $expected]) {
    if (scan($a, $x) !== $expected || lowerBound($a, $x) !== $expected) {
        throw new RuntimeException("case " . ($i + 1));
    }
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
