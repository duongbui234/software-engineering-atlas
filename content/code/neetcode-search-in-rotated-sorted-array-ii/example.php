<?php

function scan(array $a, int $x): bool {
    return in_array($x, $a, true);
}

function search(array $a, int $x): bool {
    $lo = 0;
    $hi = count($a) - 1;
    while ($lo <= $hi) {
        $mid = $lo + intdiv($hi - $lo, 2);
        if ($a[$mid] === $x) return true;
        if ($a[$lo] === $a[$mid] && $a[$mid] === $a[$hi]) {
            $lo++;
            $hi--;
        } elseif ($a[$lo] <= $a[$mid]) {
            if ($a[$lo] <= $x && $x < $a[$mid]) $hi = $mid - 1;
            else $lo = $mid + 1;
        } elseif ($a[$mid] < $x && $x <= $a[$hi]) {
            $lo = $mid + 1;
        } else {
            $hi = $mid - 1;
        }
    }
    return false;
}

$cases = [
    [[5, 5, 6, 7, 0, 1, 5], 0, true],
    [[5, 5, 6, 7, 0, 1, 5], 3, false],
    [[3, 1, 3, 3, 3], 1, true],
    [[3, 3, 3, 1, 3], 1, true],
    [[6], 6, true],
    [[6], 3, false],
    [[1, 1, 1, 1, 1], 2, false],
    [[0, 2, 2, 4, 7], 7, true],
];
foreach ($cases as $i => [$a, $x, $expected]) {
    if (scan($a, $x) !== $expected || search($a, $x) !== $expected) {
        throw new RuntimeException("case " . ($i + 1));
    }
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
