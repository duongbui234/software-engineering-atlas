<?php
// LeetCode 3133: Minimum Array End. Chạy: php solution.php
// int của PHP 64 bit là đủ cho đáp án.
declare(strict_types=1);
// BEGIN SOLUTION
// Cách 1: dò từng số. Mỗi phần tử mới là số nhỏ nhất lớn hơn số trước và chứa đủ mọi bit 1 của x.
function minEndScan(int $n, int $x): int {
    $cur = $x;
    for ($k = 1; $k < $n; $k++) {
        $cur++;
        while (($cur & $x) !== $x) $cur++;
    }
    return $cur;
}

// Cách 2: nhảy thẳng. (cur + 1) | x là số nhỏ nhất lớn hơn cur mà vẫn chứa x.
function minEndJump(int $n, int $x): int {
    $cur = $x;
    for ($k = 1; $k < $n; $k++) $cur = ($cur + 1) | $x;
    return $cur;
}

// Cách 3: ghi bit. Phần tử thứ k (đếm từ 0) là x với k ghi vào các ô bit 0 của x.
// Phần tử cuối là k = n − 1: đi từ bit thấp, ô nào của x là 0 thì lấy bit kế tiếp của n − 1.
function minEnd(int $n, int $x): int {
    $rest = $n - 1;
    $result = $x;
    for ($bit = 1; $rest > 0; $bit <<= 1) {
        if (($result & $bit) === 0) {
            if ($rest & 1) $result |= $bit;
            $rest >>= 1;
        }
    }
    return $result;
}
// END SOLUTION

$cases = [
    [3, 4, 6],
    [2, 7, 15],
    [1, 5, 5],
    [1, 1, 1],
    [5, 1, 9],
    [4, 2, 7],
    [100, 67108863, 6710886399],
    [100000000, 100000000, 409632367103],
];
$ok = 0;
foreach ($cases as [$n, $x, $expected]) {
    $got = [minEnd($n, $x)];
    // dò từng số chỉ chạy trên ca nhỏ
    if ($n * $x <= 1000000) { $got[] = minEndScan($n, $x); $got[] = minEndJump($n, $x); }
    $good = true;
    foreach ($got as $v) if ($v !== $expected) $good = false;
    if ($good) $ok++;
    else echo "sai ở ($n, $x): " . implode(',', $got) . "\n";
}
// Ca 9: 300 cặp ngẫu nhiên (bộ sinh Park-Miller cố định), ba cách khớp nhau.
$seed = 2024;
function rnd(int $m): int { global $seed; $seed = $seed * 48271 % 2147483647; return $seed % $m; }
$agree = true;
for ($t = 0; $t < 300; $t++) {
    $n = 1 + rnd(60);
    $x = 1 + rnd(300);
    $a = minEndScan($n, $x);
    if (minEndJump($n, $x) !== $a || minEnd($n, $x) !== $a) { $agree = false; echo "lệch ở ($n, $x)\n"; }
}
if ($agree) $ok++;
echo "$ok/" . (count($cases) + 1) . " ca đúng\n";
