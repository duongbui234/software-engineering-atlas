<?php

function digitSquareSum(int $n): int {
    $sum = 0;
    while ($n > 0) {
        $digit = $n % 10;
        $sum += $digit * $digit;
        $n = intdiv($n, 10);
    }
    return $sum;
}

function isHappy(int $n): bool {
    $slow = $fast = $n;
    do {
        $slow = digitSquareSum($slow);
        $fast = digitSquareSum(digitSquareSum($fast));
    } while ($slow !== $fast);
    return $slow === 1;
}

function plusOne(array $digits): array {
    for ($i = count($digits) - 1; $i >= 0; $i--) {
        if ($digits[$i] < 9) {
            $digits[$i]++;
            return $digits;
        }
        $digits[$i] = 0;
    }
    return [1, ...$digits];
}

function power(float $base, int $exponent): float {
    if ($exponent < 0) {
        $base = 1 / $base;
        $exponent = -$exponent;
    }
    $result = 1.0;
    while ($exponent > 0) {
        if ($exponent % 2 === 1) $result *= $base;
        $exponent = intdiv($exponent, 2);
        if ($exponent > 0) $base *= $base;
    }
    return $result;
}

function multiply(string $a, string $b): string {
    $columns = array_fill(0, strlen($a) + strlen($b), 0);
    for ($i = 0; $i < strlen($a); $i++) {
        for ($j = 0; $j < strlen($b); $j++) {
            $columns[$i + $j + 1] += (int) $a[$i] * (int) $b[$j];
        }
    }
    for ($i = count($columns) - 1; $i > 0; $i--) {
        $columns[$i - 1] += intdiv($columns[$i], 10);
        $columns[$i] %= 10;
    }
    return ltrim(implode('', $columns), '0') ?: '0';
}

function reverseDigits(int $n): int {
    $result = 0;
    while ($n !== 0) {
        $digit = $n % 10;
        $n = intdiv($n, 10);
        if ($result > 214748364 || ($result === 214748364 && $digit > 7) ||
            $result < -214748364 || ($result === -214748364 && $digit < -8)) return 0;
        $result = $result * 10 + $digit;
    }
    return $result;
}

$cases = [
    isHappy(7),
    !isHappy(2),
    plusOne([2, 9, 9]) === [3, 0, 0],
    plusOne([9, 9]) === [1, 0, 0],
    power(2, -3) === 0.125,
    power(-1, -2147483648) === 1.0,
    multiply('23', '47') === '1081',
    multiply('0', '88') === '0',
    reverseDigits(-1200) === -21,
    reverseDigits(1534236469) === 0,
    reverseDigits(-2147483412) === -2143847412,
];
foreach ($cases as $i => $passed) {
    if (!$passed) throw new RuntimeException('case ' . ($i + 1));
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
