<?php

function brute(array $nums): int {
    foreach ($nums as $candidate) {
        $count = 0;
        foreach ($nums as $value) {
            if ($value === $candidate) $count++;
        }
        if ($count * 2 > count($nums)) return $candidate;
    }
    throw new LogicException('missing majority');
}

function frequency(array $nums): int {
    foreach (array_count_values($nums) as $value => $count) {
        if ($count * 2 > count($nums)) return $value;
    }
    throw new LogicException('missing majority');
}

function vote(array $nums): int {
    $candidate = $balance = 0;
    foreach ($nums as $value) {
        if ($balance === 0) $candidate = $value;
        $balance += $value === $candidate ? 1 : -1;
    }
    return $candidate;
}

$cases = [
    [[7], 7],
    [[0, -1, 0, -1, -1], -1],
    [[9, 8, 7, 9, 9], 9],
    [[2, 1, 1, 2, 2, 2], 2],
    [[1000000000, -1000000000, 1000000000], 1000000000],
];
foreach (['brute', 'frequency', 'vote'] as $solve) {
    foreach ($cases as [$value, $expected]) {
        $result = $solve($value);
        if ($result !== $expected) throw new RuntimeException($solve);
    }
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
