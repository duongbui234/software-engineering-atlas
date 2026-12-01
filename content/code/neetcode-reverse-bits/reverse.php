<?php

function reverseString(int $n): int {
    return bindec(strrev(str_pad(decbin($n), 32, '0', STR_PAD_LEFT)));
}

function reverseBits(int $n): int {
    $reversed = 0;
    for ($step = 0; $step < 32; $step++) {
        $reversed = ($reversed << 1) | ($n & 1);
        $n >>= 1;
    }
    return $reversed;
}

function reverseGroups(int $word): int {
    $word = (($word >> 1) & 0x55555555) | (($word & 0x55555555) << 1);
    $word = (($word >> 2) & 0x33333333) | (($word & 0x33333333) << 2);
    $word = (($word >> 4) & 0x0f0f0f0f) | (($word & 0x0f0f0f0f) << 4);
    $word = (($word >> 8) & 0x00ff00ff) | (($word & 0x00ff00ff) << 8);
    return ($word >> 16) | (($word & 0xffff) << 16);
}

$cases = [
    [0, 0], [2, 0x40000000], [6, 0x60000000],
    [0x40000000, 2], [0x7ffffffe, 0x7ffffffe],
    [0x01020304, 0x20c04080], [0x55555554, 0x2aaaaaaa],
];
foreach ($cases as [$input, $expected]) {
    foreach (['reverseString', 'reverseBits', 'reverseGroups'] as $solve) {
        if ($solve($input) !== $expected) {
            throw new RuntimeException($solve . ': ' . $input);
        }
    }
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
