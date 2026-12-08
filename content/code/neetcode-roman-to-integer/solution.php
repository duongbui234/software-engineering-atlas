<?php
// LeetCode 13: Roman to Integer. Chạy: php solution.php
declare(strict_types=1);
// BEGIN SOLUTION
const VALUE = ['I' => 1, 'V' => 5, 'X' => 10, 'L' => 50, 'C' => 100, 'D' => 500, 'M' => 1000];

// Cách 1: vét cạn. Viết sẵn mọi số từ 1 tới 3999 sang chữ La Mã, rồi tra ngược.
// Chỉ làm được vì đề chặn giá trị ở 3999.
const PAIRS = [
    [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'],
    [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
];

function intToRoman(int $n): string {
    $out = '';
    foreach (PAIRS as [$v, $sym]) {
        while ($n >= $v) {
            $out .= $sym;
            $n -= $v;
        }
    }
    return $out;
}

function romanToIntTable(string $s): int {
    static $table = null;
    if ($table === null) {
        $table = [];
        for ($n = 1; $n <= 3999; $n++) $table[intToRoman($n)] = $n;
    }
    return $table[$s] ?? -1;
}

// Cách 2: nhìn trước hai ký tự. Gặp một trong sáu cặp trừ (IV, IX, XL, XC, CD, CM)
// thì cộng giá trị cả cặp và nhảy hai bước, ngược lại cộng một ký hiệu.
const SUBTRACTIVE = ['IV' => 4, 'IX' => 9, 'XL' => 40, 'XC' => 90, 'CD' => 400, 'CM' => 900];

function romanToIntPairs(string $s): int {
    $total = 0;
    $i = 0;
    $n = strlen($s);
    while ($i < $n) {
        $pair = SUBTRACTIVE[substr($s, $i, 2)] ?? null;
        if ($pair !== null) {
            $total += $pair;
            $i += 2;
        } else {
            $total += VALUE[$s[$i]];
            $i += 1;
        }
    }
    return $total;
}

// Cách 3: so với ký hiệu kế bên phải. Nhỏ hơn ký hiệu kế thì trừ, ngược lại cộng.
function romanToInt(string $s): int {
    $total = 0;
    $n = strlen($s);
    for ($i = 0; $i < $n; $i++) {
        $v = VALUE[$s[$i]];
        if ($i + 1 < $n && $v < VALUE[$s[$i + 1]]) $total -= $v;
        else $total += $v;
    }
    return $total;
}
// END SOLUTION

// ---- kiểm tra
$cases = [
    ['I', 1], ['IV', 4], ['IX', 9], ['XLII', 42],
    ['CDXLIV', 444], ['DCCCXC', 890], ['MMXXVI', 2026], ['MMMCMXCIX', 3999],
];
$ok = 0;
foreach ($cases as [$s, $expected]) {
    $got = [romanToIntTable($s), romanToIntPairs($s), romanToInt($s)];
    if ($got[0] === $expected && $got[1] === $expected && $got[2] === $expected) $ok++;
    else echo "sai ở $s: " . implode(' ', $got) . "\n";
}
// Ca 9: mọi số từ 1 tới 3999, viết sang La Mã rồi đọc lại bằng cả ba cách.
$roundTrip = true;
for ($n = 1; $n <= 3999; $n++) {
    $s = intToRoman($n);
    if (romanToIntTable($s) !== $n || romanToIntPairs($s) !== $n || romanToInt($s) !== $n) {
        $roundTrip = false;
        echo "lệch ở $n = $s\n";
    }
}
if ($roundTrip) $ok++;
echo $ok . '/' . (count($cases) + 1) . " ca đúng\n";
