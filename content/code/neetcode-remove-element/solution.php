<?php

function removeByShift(array &$nums, int $val): int {
    $read = 0;
    $end = count($nums);
    while ($read < $end) {
        if ($nums[$read] !== $val) {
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

function removeElement(array &$nums, int $val): int {
    $write = 0;
    $n = count($nums);
    for ($read = 0; $read < $n; $read++) {
        $value = $nums[$read];
        if ($value !== $val) {
            $nums[$write++] = $value;
        }
    }
    return $write;
}

function removeByTail(array &$nums, int $val): int {
    $read = 0;
    $end = count($nums);
    while ($read < $end) {
        if ($nums[$read] === $val) {
            $nums[$read] = $nums[--$end];
        } else {
            $read++;
        }
    }
    return $end;
}

$cases = [
  [[], 3, []],
  [[4, 2, 4, 6, 4], 4, [2, 6]],
  [[5, 5, 5], 5, []],
  [[3, 1, 3], 100, [3, 1, 3]],
  [[7, 4, 4], 4, [7]],
  [[4, 9, 9], 4, [9, 9]],
  [[2, 4, 4, 1], 4, [2, 1]]
];

$methods = ['removeByShift', 'removeElement', 'removeByTail'];
foreach ($methods as $solve) {
    foreach ($cases as [$original, $val, $want]) {
        $nums = $original;
        $k = $solve($nums, $val);
        $got = array_slice($nums, 0, $k);
        if ($solve === 'removeByTail') {
            sort($got, SORT_NUMERIC);
            sort($want, SORT_NUMERIC);
        }
        if ($k !== count($want) || $got !== $want) throw new RuntimeException(json_encode($got));
    }
}
$checks = count($methods) * count($cases);
echo "$checks/$checks ca đúng\n";
