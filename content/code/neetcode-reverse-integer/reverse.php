<?php

function reverseText(int $x): int {
    $digits = ltrim(strrev(ltrim((string) $x, "-")), "0");
    $limit = $x < 0 ? "2147483648" : "2147483647";
    if (strlen($digits) === strlen($limit) && strcmp($digits, $limit) > 0) {
        return 0;
    }
    return (int)(($x < 0 ? "-" : "") . $digits);
}

function reverseDigits(int $x): int {
    $acc = 0;
    while ($x !== 0) {
        $digit = $x % 10;
        $x = intdiv($x, 10);
        if ($acc > 214748364 || ($acc === 214748364 && $digit > 7)) return 0;
        if ($acc < -214748364 || ($acc === -214748364 && $digit < -8)) return 0;
        $acc = $acc * 10 + $digit;
    }
    return $acc;
}

$cases = [
    [72, 27],
    [-907, -709],
    [32000, 23],
    [-4600, -64],
    [0, 0],
    [-2147483648, 0],
    [2147483647, 0],
    [1463847412, 2147483641],
    [-1463847412, -2147483641],
    [1563847412, 0],
    [-1563847412, 0],
    [1000000003, 0],
];
foreach ($cases as [$x, $want]) {
    if (reverseText($x) !== $want || reverseDigits($x) !== $want) {
        throw new RuntimeException("Sai ở đầu vào $x");
    }
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
