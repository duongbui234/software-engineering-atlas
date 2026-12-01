<?php

const MASK = 0xffffffff;
const SIGN = 0x80000000;

function asSigned(int $word): int {
    return ($word & SIGN) !== 0 ? ~($word ^ MASK) : $word;
}

function sumOneBitAtATime(int $a, int $b): int {
    $out = $carry = 0;
    for ($flag = 1; $flag !== 0; $flag = ($flag << 1) & MASK) {
        $left = ($a & $flag) === 0 ? 0 : 1;
        $right = ($b & $flag) === 0 ? 0 : 1;
        $different = $left ^ $right;
        if (($different ^ $carry) !== 0) $out |= $flag;
        $carry = ($left & $right) | ($different & $carry);
    }
    return asSigned($out);
}

function getSum(int $a, int $b): int {
    $a &= MASK;
    $b &= MASK;
    while ($b !== 0) {
        $carry = (($a & $b) << 1) & MASK;
        $a ^= $b;
        $b = $carry;
    }
    return asSigned($a);
}

$cases = [
    [0, 0, 0], [5, 3, 8], [18, 9, 27], [-1, 1, 0],
    [-9, 4, -5], [-6, -13, -19], [-1000, -1000, -2000],
    [1000, 1000, 2000], [511, 1, 512], [0, -23, -23],
];
foreach ($cases as [$a, $b, $expected]) {
    foreach (['sumOneBitAtATime', 'getSum'] as $solve) {
        if ($solve($a, $b) !== $expected) {
            throw new RuntimeException("$solve: $a, $b");
        }
    }
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
