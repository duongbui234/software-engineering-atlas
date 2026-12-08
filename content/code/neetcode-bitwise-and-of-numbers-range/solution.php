<?php
// LeetCode 201: Bitwise AND of Numbers Range. Chạy: php solution.php
declare(strict_types=1);
// BEGIN SOLUTION
// Cách 1: vét cạn. AND lần lượt mọi số từ left tới right, dừng sớm khi kết quả về 0.
function rangeBitwiseAndBrute(int $left, int $right): int {
    $acc = $left;
    for ($i = $left; $i !== $right && $acc !== 0; ) {
        $i++;
        $acc &= $i;
    }
    return $acc;
}

// Cách 2: tiền tố chung. Dịch cả hai số sang phải tới khi bằng nhau,
// đếm số lần dịch, rồi dịch phần chung trở lại chỗ cũ.
function rangeBitwiseAnd(int $left, int $right): int {
    $shift = 0;
    while ($left !== $right) {
        $left >>= 1;
        $right >>= 1;
        $shift++;
    }
    return $left << $shift;
}

// Cách 3: xóa bit 1 thấp nhất của right cho tới khi right không còn lớn hơn left.
function rangeBitwiseAndKernighan(int $left, int $right): int {
    while ($right > $left) $right &= $right - 1;
    return $right;
}
// END SOLUTION

const MAX = 2147483647;
$cases = [
    [5, 7, 4],
    [0, 0, 0],
    [1, MAX, 0],
    [MAX, MAX, MAX],
    [12, 15, 12],
    [16, 31, 16],
    [6, 7, 6],
    [1073741824, MAX, 1073741824],
    [MAX - 2, MAX, MAX - 3],
];
$ok = 0;
foreach ($cases as [$l, $r, $expected]) {
    $got = [rangeBitwiseAnd($l, $r), rangeBitwiseAndKernighan($l, $r)];
    if ($r - $l < (1 << 20)) $got[] = rangeBitwiseAndBrute($l, $r); // vét cạn của PHP chậm, chỉ chạy trên khoảng ngắn
    $good = true;
    foreach ($got as $v) if ($v !== $expected) $good = false;
    if ($good) $ok++;
    else echo "sai ở ($l, $r): " . implode(',', $got) . "\n";
}
// Ca 10: 300 khoảng ngẫu nhiên (bộ sinh Park-Miller cố định), ba cách khớp nhau.
$seed = 2024;
function rnd(int $m): int { global $seed; $seed = $seed * 48271 % 2147483647; return $seed % $m; }
$agree = true;
for ($t = 0; $t < 300; $t++) {
    $l = rnd(5000);
    $r = $l + rnd(3000);
    $a = rangeBitwiseAndBrute($l, $r);
    if (rangeBitwiseAnd($l, $r) !== $a || rangeBitwiseAndKernighan($l, $r) !== $a) { $agree = false; echo "lệch ở ($l, $r)\n"; }
}
if ($agree) $ok++;
echo "$ok/" . (count($cases) + 1) . " ca đúng\n";
