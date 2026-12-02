<?php

function prefixSums(array $nums): array
{
    $prefix = [0];
    foreach ($nums as $i => $value) {
        $prefix[] = $prefix[$i] + $value;
    }
    return $prefix;
}

function splitBrute(array $nums, int $k): int
{
    return firstCut(prefixSums($nums), 0, $k);
}

function firstCut(array $prefix, int $start, int $groups): int
{
    $n = count($prefix) - 1;
    if ($groups === 1) {
        return $prefix[$n] - $prefix[$start];
    }
    $best = PHP_INT_MAX;
    for ($end = $start + 1; $end <= $n - $groups + 1; $end++) {
        $head = $prefix[$end] - $prefix[$start];
        $best = min($best, max($head, firstCut($prefix, $end, $groups - 1)));
    }
    return $best;
}

function splitDp(array $nums, int $k): int
{
    $n = count($nums);
    $prefix = prefixSums($nums);
    $previous = $prefix;
    for ($groups = 2; $groups <= $k; $groups++) {
        $current = array_fill(0, $n + 1, PHP_INT_MAX);
        for ($end = $groups; $end <= $n; $end++) {
            for ($cut = $groups - 1; $cut < $end; $cut++) {
                $last = $prefix[$end] - $prefix[$cut];
                $current[$end] = min($current[$end], max($previous[$cut], $last));
            }
        }
        $previous = $current;
    }
    return $previous[$n];
}

function fits(array $nums, int $k, int $limit): bool
{
    $groups = 1;
    $sum = 0;
    foreach ($nums as $value) {
        if ($sum + $value > $limit) {
            if (++$groups > $k) {
                return false;
            }
            $sum = 0;
        }
        $sum += $value;
    }
    return true;
}

function splitArray(array $nums, int $k): int
{
    $lo = max($nums);
    $hi = array_sum($nums);
    while ($lo < $hi) {
        $mid = $lo + intdiv($hi - $lo, 2);
        if (fits($nums, $k, $mid)) {
            $hi = $mid;
        } else {
            $lo = $mid + 1;
        }
    }
    return $lo;
}

$cases = [
    [[7, 0, 4, 5, 2], 4, 7], [[8, 2, 5, 3], 2, 10], [[0, 0, 0], 3, 0],
    [[7], 1, 7], [[1, 2, 6, 1], 2, 7], [[5, 1, 0, 4, 2], 1, 12],
    [[5, 1, 0, 4, 2], 5, 5], [[2, 2, 2, 2, 2], 2, 6],
];
foreach ($cases as [$nums, $k, $expected]) {
    if (splitBrute($nums, $k) !== $expected || splitDp($nums, $k) !== $expected
        || splitArray($nums, $k) !== $expected) {
        throw new RuntimeException(json_encode($nums));
    }
}
if (splitArray(array_fill(0, 1000, 1_000_000), 50) !== 20_000_000) {
    throw new RuntimeException("wrong maximum-length split");
}
$count = count($cases) + 1;
printf("%d/%d ca đúng\n", $count, $count);
