<?php

function isPalindrome(string $s, int $left, int $right): bool {
    while ($left < $right) {
        if ($s[$left] !== $s[$right]) return false;
        $left++;
        $right--;
    }
    return true;
}

function brute(string $s): bool {
    if (isPalindrome($s, 0, strlen($s) - 1)) return true;
    for ($i = 0; $i < strlen($s); $i++) {
        $shorter = substr($s, 0, $i) . substr($s, $i + 1);
        if (isPalindrome($shorter, 0, strlen($shorter) - 1)) return true;
    }
    return false;
}

function validPalindrome(string $s): bool {
    $left = 0;
    $right = strlen($s) - 1;
    while ($left < $right && $s[$left] === $s[$right]) {
        $left++;
        $right--;
    }
    return $left >= $right
        || isPalindrome($s, $left + 1, $right)
        || isPalindrome($s, $left, $right - 1);
}

$cases = [
    ["x", true],
    ["abba", true],
    ["abxba", true],
    ["baa", true],
    ["aabb", false],
    ["raceacar", true],
    ["aab", true],
    ["aebadda", false],
    ["abbad", true],
    ["abddbaq", true],
];
foreach (['brute', 'validPalindrome'] as $solve) {
    foreach ($cases as [$value, $expected]) {
        $result = $solve($value);
        if ($result !== $expected) throw new RuntimeException($solve);
    }
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
