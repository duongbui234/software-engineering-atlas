<?php

function singleByScan(array $nums): int {
    foreach ($nums as $i => $value) {
        $paired = false;
        foreach ($nums as $j => $other) {
            if ($i !== $j && $value === $other) {
                $paired = true;
                break;
            }
        }
        if (!$paired) return $value;
    }
    throw new InvalidArgumentException("Expected one unpaired value");
}

function singleBySet(array $nums): int {
    $unpaired = [];
    foreach ($nums as $value) {
        if (isset($unpaired[$value])) {
            unset($unpaired[$value]);
        } else {
            $unpaired[$value] = true;
        }
    }
    return array_key_first($unpaired);
}

function singleNumber(array $nums): int {
    $remaining = 0;
    foreach ($nums as $value) $remaining ^= $value;
    return $remaining;
}

$cases = [
    [[-7], -7],
    [[0, 6, 6], 0],
    [[11, -4, 11, 5, 5], -4],
    [[-2, -2, 9, 3, 3], 9],
    [[1, -30000, 1], -30000],
    [[-30000, 0, 30000, 0, -30000], 30000],
];
foreach ($cases as $i => [$nums, $expected]) {
    foreach (['singleByScan', 'singleBySet', 'singleNumber'] as $solve) {
        if ($solve($nums) !== $expected) throw new RuntimeException("Case failed: $i");
    }
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
