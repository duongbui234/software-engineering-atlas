<?php

function countBitsByShift(int $n): array {
    $counts = array_fill(0, $n + 1, 0);
    for ($i = 1; $i <= $n; $i++) {
        for ($bits = $i; $bits !== 0; $bits >>= 1) {
            $counts[$i] += $bits & 1;
        }
    }
    return $counts;
}

function countBits(int $n): array {
    $counts = array_fill(0, $n + 1, 0);
    for ($i = 1; $i <= $n; $i++) {
        $counts[$i] = $counts[$i >> 1] + ($i & 1);
    }
    return $counts;
}

$cases = [0, 1, 3, 6, 7, 8, 16, 100000];
foreach ($cases as $n) {
    $expected = [];
    for ($i = 0; $i <= $n; $i++) {
        $expected[] = substr_count(decbin($i), '1');
    }
    if (countBitsByShift($n) !== $expected || countBits($n) !== $expected) {
        throw new RuntimeException("n = " . $n);
    }
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
