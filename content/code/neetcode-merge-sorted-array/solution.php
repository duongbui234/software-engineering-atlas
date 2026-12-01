<?php

function mergeBySorting(array &$a, int $m, array $b, int $n): void {
    for ($j = 0; $j < $n; $j++) {
        $a[$m + $j] = $b[$j];
    }
    sort($a, SORT_NUMERIC);
}

function mergeWithBuffer(array &$a, int $m, array $b, int $n): void {
    $left = array_slice($a, 0, $m);
    $i = 0;
    $j = 0;
    for ($write = 0; $write < $m + $n; $write++) {
        if ($i < $m && ($j === $n || $left[$i] <= $b[$j])) {
            $a[$write] = $left[$i++];
        } else {
            $a[$write] = $b[$j++];
        }
    }
}

function merge(array &$a, int $m, array $b, int $n): void {
    $i = $m;
    $j = $n;
    $write = $m + $n;
    while ($j > 0) {
        $write--;
        if ($i > 0 && $a[$i - 1] > $b[$j - 1]) {
            $a[$write] = $a[--$i];
        } else {
            $a[$write] = $b[--$j];
        }
    }
}

$cases = [
  [[3, 8, 0, 0], 2, [1, 10], [1, 3, 8, 10]],
  [[0, 0], 0, [-2, 0], [-2, 0]],
  [[-2, 8], 2, [], [-2, 8]],
  [[-6, 0, 0, 0], 2, [-5, 0], [-6, -5, 0, 0]],
  [[9, 12, 0, 0], 2, [-2, 3], [-2, 3, 9, 12]],
  [[1, 2, 0, 0], 2, [3, 4], [1, 2, 3, 4]],
  [[-1000000000, 0, 0], 1, [2, 1000000000], [-1000000000, 2, 1000000000]]
];

$methods = ['mergeBySorting', 'mergeWithBuffer', 'merge'];
foreach ($methods as $solve) {
    foreach ($cases as [$original, $m, $b, $want]) {
        $a = $original;
        $solve($a, $m, $b, count($b));
        if ($a !== $want) throw new RuntimeException(json_encode($a));
    }
}
$checks = count($methods) * count($cases);
echo "$checks/$checks ca đúng\n";
