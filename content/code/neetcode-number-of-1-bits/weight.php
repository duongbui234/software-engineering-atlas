<?php

function countByShift(int $n): int {
    $count = 0;
    while ($n !== 0) {
        $count += $n & 1;
        $n >>= 1;
    }
    return $count;
}

function hammingWeight(int $n): int {
    $count = 0;
    while ($n !== 0) {
        $n &= $n - 1;
        $count++;
    }
    return $count;
}

$cases = [[0, 0], [1, 1], [3, 2], [21, 3], [42, 3],
          [1023, 10], [1 << 30, 1], [2147483647, 31]];
foreach ($cases as [$n, $expected]) {
    if (countByShift($n) !== $expected || hammingWeight($n) !== $expected) {
        throw new RuntimeException("n = " . $n);
    }
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
