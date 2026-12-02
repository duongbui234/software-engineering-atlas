<?php

function linearSqrt(int $x): int
{
    $root = 0;
    while ($root + 1 <= intdiv($x, $root + 1)) {
        $root++;
    }
    return $root;
}

function integerSqrt(int $x): int
{
    $lo = 0;
    $hi = $x;
    while ($lo < $hi) {
        $gap = $hi - $lo;
        $mid = $lo + intdiv($gap, 2) + $gap % 2;
        if ($mid <= intdiv($x, $mid)) {
            $lo = $mid;
        } else {
            $hi = $mid - 1;
        }
    }
    return $lo;
}

$cases = [
    [0, 0], [1, 1], [2, 1], [15, 3], [16, 4], [17, 4],
    [123456789, 11111], [2147395599, 46339], [2147395600, 46340], [2147483647, 46340],
];
foreach ($cases as [$x, $expected]) {
    if (linearSqrt($x) !== $expected || integerSqrt($x) !== $expected) {
        throw new RuntimeException("x=$x");
    }
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
