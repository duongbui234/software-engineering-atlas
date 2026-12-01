<?php

function deduplicateByShift(array &$nums): int {
    $read = 1;
    $end = count($nums);
    while ($read < $end) {
        if ($nums[$read] !== $nums[$read - 1]) {
            $read++;
            continue;
        }
        for ($i = $read + 1; $i < $end; $i++) {
            $nums[$i - 1] = $nums[$i];
        }
        $end--;
    }
    return $end;
}

function removeDuplicates(array &$nums): int {
    $write = 0;
    $n = count($nums);
    for ($read = 0; $read < $n; $read++) {
        $value = $nums[$read];
        if ($write === 0 || $value !== $nums[$write - 1]) {
            $nums[$write++] = $value;
        }
    }
    return $write;
}

$cases = [
  [[7], [7]],
  [[-8, -8, -5, -5, 6], [-8, -5, 6]],
  [[7, 7, 7, 7], [7]],
  [[-2, -1, 0, 1], [-2, -1, 0, 1]],
  [[-100, -100, 0, 100, 100], [-100, 0, 100]],
  [[1, 1, 1, 2, 2, 3], [1, 2, 3]]
];

$methods = ['deduplicateByShift', 'removeDuplicates'];
foreach ($methods as $solve) {
    foreach ($cases as [$original, $want]) {
        $nums = $original;
        $k = $solve($nums);
        if ($k !== count($want) || array_slice($nums, 0, $k) !== $want) {
            throw new RuntimeException(json_encode($nums));
        }
    }
}
$checks = count($methods) * count($cases);
echo "$checks/$checks ca đúng\n";
