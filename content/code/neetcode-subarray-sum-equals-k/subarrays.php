<?php

function scan(array $nums, int $k): int {
    $count = 0;
    for ($lo = 0; $lo < count($nums); $lo++) {
        $sum = 0;
        for ($hi = $lo; $hi < count($nums); $hi++) {
            $sum += $nums[$hi];
            if ($sum === $k) $count++;
        }
    }
    return $count;
}

function subarraySum(array $nums, int $k): int {
    $freq = [0 => 1];
    $prefix = $count = 0;
    foreach ($nums as $value) {
        $prefix += $value;
        $count += $freq[$prefix - $k] ?? 0;
        $freq[$prefix] = ($freq[$prefix] ?? 0) + 1;
    }
    return $count;
}

$tests = [[[2,-2,2],2,3], [[0,0,0],0,6], [[7],0,0],
          [[-2,0,-2],-2,4], [[7],7,1], [[0,1,0,1],1,6]];
foreach ($tests as [$nums, $k, $expected]) {
    if (scan($nums, $k) !== $expected || subarraySum($nums, $k) !== $expected) throw new RuntimeException("failed");
}
printf("%d/%d ca đúng\n", count($tests), count($tests));
