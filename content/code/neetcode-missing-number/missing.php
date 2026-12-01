<?php

function missingByScan(array $nums): int {
    for ($candidate = 0; $candidate <= count($nums); $candidate++) {
        if (!in_array($candidate, $nums, true)) return $candidate;
    }
    throw new InvalidArgumentException("Expected one missing value");
}

function missingByMarker(array $nums): int {
    $seen = array_fill(0, count($nums) + 1, false);
    foreach ($nums as $value) $seen[$value] = true;
    return array_search(false, $seen, true);
}

function missingBySum(array $nums): int {
    $n = count($nums);
    $remaining = intdiv($n * ($n + 1), 2);
    foreach ($nums as $value) $remaining -= $value;
    return $remaining;
}

function missingNumber(array $nums): int {
    $remaining = count($nums);
    foreach ($nums as $i => $value) $remaining ^= $i ^ $value;
    return $remaining;
}

$cases = [
    [[0], 1],
    [[1], 0],
    [[4, 2, 1, 0], 3],
    [[3, 2, 1], 0],
    [[4, 2, 0, 1, 3], 5],
    [[5, 6, 0, 2, 1, 4], 3],
    [[2, 0], 1],
];
foreach ($cases as $i => [$nums, $expected]) {
    foreach (['missingByScan', 'missingByMarker', 'missingBySum', 'missingNumber'] as $solve) {
        if ($solve($nums) !== $expected) throw new RuntimeException("Case failed: $i");
    }
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
