<?php

function fits(array $weights, int $days, int $capacity): bool
{
    $used = 1;
    $load = 0;
    foreach ($weights as $weight) {
        if ($load + $weight > $capacity) {
            if (++$used > $days) {
                return false;
            }
            $load = 0;
        }
        $load += $weight;
    }
    return true;
}

function linearShip(array $weights, int $days): int
{
    $capacity = max($weights);
    while (!fits($weights, $days, $capacity)) {
        $capacity++;
    }
    return $capacity;
}

function shipWithinDays(array $weights, int $days): int
{
    $lo = max($weights);
    $hi = array_sum($weights);
    while ($lo < $hi) {
        $mid = $lo + intdiv($hi - $lo, 2);
        if (fits($weights, $days, $mid)) {
            $hi = $mid;
        } else {
            $lo = $mid + 1;
        }
    }
    return $lo;
}

$cases = [
    [[9], 1, 9], [[8, 2, 5, 3], 2, 10], [[7, 4, 1, 8], 3, 8],
    [[7, 4, 1, 8], 1, 20], [[7, 4, 1, 8], 4, 8],
    [[3, 3, 3, 3, 3], 2, 9], [[1, 1, 1, 40], 2, 40],
];
foreach ($cases as [$weights, $days, $expected]) {
    if (linearShip($weights, $days) !== $expected || shipWithinDays($weights, $days) !== $expected) {
        throw new RuntimeException(json_encode($weights));
    }
}
if (shipWithinDays(array_fill(0, 50_000, 500), 1) !== 25_000_000) {
    throw new RuntimeException("wrong maximum total");
}
$count = count($cases) + 1;
printf("%d/%d ca đúng\n", $count, $count);
