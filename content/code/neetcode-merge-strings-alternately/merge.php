<?php

function mergeByIndex(string $a, string $b): string {
    $m = strlen($a);
    $n = strlen($b);
    $out = str_repeat(' ', $m + $n);
    $next = 0;
    for ($i = 0; $i < max($m, $n); $i++) {
        if ($i < $m) $out[$next++] = $a[$i];
        if ($i < $n) $out[$next++] = $b[$i];
    }
    return $out;
}

function mergeAlternately(string $a, string $b): string {
    $paired = min(strlen($a), strlen($b));
    $out = str_repeat(' ', 2 * $paired);
    for ($i = 0; $i < $paired; $i++) {
        $out[2 * $i] = $a[$i];
        $out[2 * $i + 1] = $b[$i];
    }
    return $out . substr($a, $paired) . substr($b, $paired);
}

$cases = [
    ["xy", "ab", "xayb"], ["sun", "t", "stun"], ["e", "fg", "efg"],
    ["q", "r", "qr"], ["aaa", "bb", "ababa"],
    [str_repeat('a', 100), str_repeat('b', 100), str_repeat('ab', 100)],
];
foreach ($cases as $i => [$a, $b, $expected]) {
    if (mergeByIndex($a, $b) !== $expected || mergeAlternately($a, $b) !== $expected) {
        throw new RuntimeException('case ' . ($i + 1));
    }
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
