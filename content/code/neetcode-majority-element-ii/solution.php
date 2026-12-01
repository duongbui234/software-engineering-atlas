<?php

function brute(array $nums): array {
    $result = [];
    foreach ($nums as $candidate) {
        if (in_array($candidate, $result, true)) continue;
        $count = 0;
        foreach ($nums as $value) {
            if ($value === $candidate) $count++;
        }
        if ($count * 3 > count($nums)) $result[] = $candidate;
    }
    return $result;
}

function frequency(array $nums): array {
    $result = [];
    foreach (array_count_values($nums) as $value => $count) {
        if ($count * 3 > count($nums)) $result[] = $value;
    }
    return $result;
}

function vote(array $nums): array {
    $first = $second = $a = $b = 0;
    foreach ($nums as $value) {
        if ($a > 0 && $value === $first) {
            $a++;
        } elseif ($b > 0 && $value === $second) {
            $b++;
        } elseif ($a === 0) {
            $first = $value;
            $a = 1;
        } elseif ($b === 0) {
            $second = $value;
            $b = 1;
        } else {
            $a--;
            $b--;
        }
    }

    $firstCount = $secondCount = 0;
    foreach ($nums as $value) {
        if ($a > 0 && $value === $first) $firstCount++;
        elseif ($b > 0 && $value === $second) $secondCount++;
    }
    $result = [];
    if ($firstCount * 3 > count($nums)) $result[] = $first;
    if ($secondCount * 3 > count($nums)) $result[] = $second;
    return $result;
}

$cases = [
    [[0], [0]],
    [[0, -4], [-4, 0]],
    [[5, 6, 7], []],
    [[1, 2, 3, 4, 5, 6, 7], []],
    [[2, 2, 1, 7, 8, 9], []],
    [[0, 1, 3, 0, 1, 0, 1], [0, 1]],
    [[-6, -6, 8, 3, 4, 1, 2, -6], [-6]],
    [[5, 5, 6, 7, 6, 8], []],
];
foreach (['brute', 'frequency', 'vote'] as $solve) {
    foreach ($cases as [$value, $expected]) {
        $result = $solve($value);
        sort($result, SORT_NUMERIC);
        if ($result !== $expected) throw new RuntimeException($solve);
    }
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
