<?php

function brute(array $a, int $target): array {
    sort($a, SORT_NUMERIC);
    $n = count($a);
    $distinct = [];
    for ($i = 0; $i < $n - 3; $i++) {
        for ($j = $i + 1; $j < $n - 2; $j++) {
            for ($lo = $j + 1; $lo < $n - 1; $lo++) {
                for ($hi = $lo + 1; $hi < $n; $hi++) {
                    $q = [$a[$i], $a[$j], $a[$lo], $a[$hi]];
                    if (array_sum($q) === $target) $distinct[implode(',', $q)] = $q;
                }
            }
        }
    }
    return array_values($distinct);
}

function fourSum(array $a, int $target): array {
    sort($a, SORT_NUMERIC);
    $n = count($a);
    $out = [];
    for ($i = 0; $i < $n - 3; $i++) {
        if ($i > 0 && $a[$i] === $a[$i - 1]) continue;
        for ($j = $i + 1; $j < $n - 2; $j++) {
            if ($j > $i + 1 && $a[$j] === $a[$j - 1]) continue;
            $lo = $j + 1;
            $hi = $n - 1;
            while ($lo < $hi) {
                $sum = $a[$i] + $a[$j] + $a[$lo] + $a[$hi];
                if ($sum < $target) $lo++;
                elseif ($sum > $target) $hi--;
                else {
                    $out[] = [$a[$i], $a[$j], $a[$lo], $a[$hi]];
                    $lo++;
                    $hi--;
                    while ($lo < $hi && $a[$lo] === $a[$lo - 1]) $lo++;
                    while ($lo < $hi && $a[$hi] === $a[$hi + 1]) $hi--;
                }
            }
        }
    }
    return $out;
}

if (PHP_INT_SIZE < 8) throw new RuntimeException("Run this example with 64-bit PHP.");
$tests = [
        [[3, 0, 1, -1, 2, -2], 2, [[-2, -1, 2, 3], [-2, 0, 1, 3], [-1, 0, 1, 2]]],
        [[1, 1, 1, 1, 1], 4, [[1, 1, 1, 1]]],
        [[1, 2, 3], 6, []],
        [[1000000000, 1000000000, 1000000000, 1000000000], -294967296, []],
        [[-1000000000, -1000000000, -1000000000, -1000000000], 294967296, []],
        [[-1000000000, 1000000000, -1000000000, 1000000000], 0, [[-1000000000, -1000000000, 1000000000, 1000000000]]],
        [[1, 1, 2, 2, 3, 3], 8, [[1, 1, 3, 3], [1, 2, 2, 3]]],
    ];
foreach ($tests as [$nums, $target, $expected]) {
    $first = brute($nums, $target);
    $second = fourSum($nums, $target);
    sort($first);
    sort($second);
    sort($expected);
    if ($first !== $expected || $second !== $expected) throw new RuntimeException("failed");
}
printf("%d/%d ca đúng\n", count($tests), count($tests));
