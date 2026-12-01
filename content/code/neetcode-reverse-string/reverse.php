<?php

function reverseWithCopy(array &$s): void {
    $original = $s;
    $n = count($s);
    for ($i = 0; $i < $n; $i++) $s[$i] = $original[$n - 1 - $i];
}

function reverseString(array &$s): void {
    $left = 0;
    $right = count($s) - 1;
    while ($left < $right) {
        $first = $s[$left];
        $s[$left] = $s[$right];
        $s[$right] = $first;
        $left++;
        $right--;
    }
}

$cases = [
    ["r", "r"], ["zx", "xz"], ["atlas", "salta"], ["AaBb", "bBaA"],
    ["A 9!", "!9 A"], ["aaaa", "aaaa"],
    [str_repeat("a", 50000) . str_repeat("B", 50000), str_repeat("B", 50000) . str_repeat("a", 50000)],
];
foreach ($cases as $i => [$word, $expected]) {
    foreach (['reverseWithCopy', 'reverseString'] as $solve) {
        $s = str_split($word);
        $solve($s);
        if (implode('', $s) !== $expected) throw new RuntimeException('case ' . ($i + 1));
    }
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
