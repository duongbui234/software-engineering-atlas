<?php

function rank(array $a, int $k, int $x): array {
    usort($a, fn($u, $v) => (abs($u - $x) <=> abs($v - $x)) ?: ($u <=> $v));
    $best = array_slice($a, 0, $k);
    sort($best, SORT_NUMERIC);
    return $best;
}

function trimEnds(array $a, int $k, int $x): array {
    $lo = 0;
    $hi = count($a) - 1;
    while ($hi - $lo + 1 > $k) {
        if ($x - $a[$lo] <= $a[$hi] - $x) $hi--;
        else $lo++;
    }
    return array_slice($a, $lo, $k);
}

function windowSearch(array $a, int $k, int $x): array {
    $lo = 0;
    $hi = count($a) - $k;
    while ($lo < $hi) {
        $mid = $lo + intdiv($hi - $lo, 2);
        if ($x - $a[$mid] > $a[$mid + $k] - $x) $lo = $mid + 1;
        else $hi = $mid;
    }
    return array_slice($a, $lo, $k);
}

$cases = [
    [[-3, -1, 1, 3, 5], 2, 0, [-1, 1]],
    [[1, 2, 4, 5, 6, 7], 3, 5, [4, 5, 6]],
    [[2, 3, 3, 3, 8], 3, 4, [3, 3, 3]],
    [[1, 1, 7, 11], 1, 9, [7]],
    [[-8, -3, -3, 2], 2, -10, [-8, -3]],
    [[-8, -3, -3, 2], 2, 20, [-3, 2]],
    [[2, 2, 4], 3, 0, [2, 2, 4]],
];
foreach ($cases as $i => [$a, $k, $x, $expected]) {
    if (rank($a, $k, $x) !== $expected || trimEnds($a, $k, $x) !== $expected || windowSearch($a, $k, $x) !== $expected) {
        throw new RuntimeException("case " . ($i + 1));
    }
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
