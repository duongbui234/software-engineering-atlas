<?php

function scan(array $a, int $k): bool {
    foreach ($a as $i => $x) {
        for ($j = max(0, $i - $k); $j < $i; $j++) {
            if ($a[$j] === $x) return true;
        }
    }
    return false;
}

function lastIndex(array $a, int $k): bool {
    $last = [];
    foreach ($a as $i => $x) {
        if (isset($last[$x]) && $i - $last[$x] <= $k) return true;
        $last[$x] = $i;
    }
    return false;
}

function window(array $a, int $k): bool {
    $seen = [];
    foreach ($a as $i => $x) {
        if ($i > $k) unset($seen[$a[$i - $k - 1]]);
        if (isset($seen[$x])) return true;
        $seen[$x] = true;
    }
    return false;
}

$cases = [
    [[7, -2, 7], 2, true],
    [[7, -2, 7], 1, false],
    [[9, 9], 0, false],
    [[0, 4, 0, 0], 1, true],
    [[-1000000000, 1000000000, -1000000000], 4, true],
    [[5], 25, false],
    [[6, 1, 4, 6], 3, true],
    [[6, 1, 4, 6], 2, false],
];
foreach ($cases as [$a, $k, $expected]) {
    foreach (['scan', 'lastIndex', 'window'] as $solve) {
        if ($solve($a, $k) !== $expected) throw new RuntimeException('unexpected result');
    }
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
