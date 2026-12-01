<?php

const MASK = 0xFFFFFFFF;
const SIGN = 0x80000000;

function singleNumber(array $nums): int {
    $result = 0;
    foreach ($nums as $n) $result ^= $n;
    return $result;
}

function missingNumber(array $nums): int {
    $result = count($nums);
    foreach ($nums as $i => $n) $result ^= $i ^ $n;
    return $result;
}

function hammingWeight(int $n): int {
    $count = 0;
    while ($n !== 0) {
        $n &= $n - 1;
        $count++;
    }
    return $count;
}

function countBits(int $n): array {
    $counts = array_fill(0, $n + 1, 0);
    for ($i = 1; $i <= $n; $i++) $counts[$i] = 1 + $counts[$i & ($i - 1)];
    return $counts;
}

function reverseBits(int $n): int {
    $result = 0;
    for ($i = 0; $i < 32; $i++) {
        $result = ($result << 1) | ($n & 1);
        $n >>= 1;
    }
    return $result;
}

function getSum(int $a, int $b): int {
    $a &= MASK;
    $b &= MASK;
    while ($b !== 0) {
        $carry = (($a & $b) << 1) & MASK;
        $a ^= $b;
        $b = $carry;
    }
    return ($a & SIGN) !== 0 ? ~($a ^ MASK) : $a;
}

$cases = [
    singleNumber([4, -7, 8, 4, 8]) === -7,
    singleNumber([0, 6, 6]) === 0,
    missingNumber([4, 1, 0, 3]) === 2,
    missingNumber([1]) === 0,
    missingNumber([0]) === 1,
    hammingWeight(44) === 3,
    hammingWeight(2147483647) === 31,
    hammingWeight(0) === 0,
    countBits(5) === [0, 1, 1, 2, 1, 2],
    countBits(0) === [0],
    reverseBits(6) === 1610612736,
    reverseBits(1) === 2147483648,
    reverseBits(0) === 0,
    getSum(7, 1) === 8,
    getSum(-1, 1) === 0,
    getSum(-28, -3) === -31,
];
foreach ($cases as $i => $passed) {
    if (!$passed) throw new RuntimeException('case ' . ($i + 1));
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
