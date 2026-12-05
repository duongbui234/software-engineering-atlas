<?php
declare(strict_types=1);

// BEGIN SOLUTION
// Cách 1: thử mọi dãy dấu. Viên đầu cố định dấu +, vì đảo hết dấu không đổi |tổng|.
function bySigns(array $stones): int
{
    $best = PHP_INT_MAX;
    $go = function (int $i, int $sum) use (&$go, &$best, $stones): void {
        if ($i === count($stones)) {
            $best = min($best, abs($sum));
            return;
        }
        $go($i + 1, $sum + $stones[$i]);
        $go($i + 1, $sum - $stones[$i]);
    };
    $go(1, $stones[0]);
    return $best;
}

// Cách 2: ba lô 0/1. $can[s] = có nhóm con nào tổng đúng s, với s ≤ ⌊S/2⌋.
function byKnapsack(array $stones): int
{
    $total = array_sum($stones);
    $half = intdiv($total, 2);
    $can = array_fill(0, $half + 1, false);
    $can[0] = true;
    foreach ($stones as $x) {
        for ($s = $half; $s >= $x; $s--) { // đi từ lớn xuống: mỗi viên chỉ dùng một lần
            if ($can[$s - $x]) $can[$s] = true;
        }
    }
    $best = $half;
    while (!$can[$best]) $best--;
    return $total - 2 * $best;
}

// Cách 3: mảng khối 32 bit trong int 64 bit của PHP, nên dịch trái không đụng bit dấu.
function byBitset(array $stones): int
{
    $total = array_sum($stones);
    $half = intdiv($total, 2);
    $bits = array_fill(0, intdiv($half, 32) + 1, 0);
    $bits[0] = 1;
    $mask = 0xFFFFFFFF;
    foreach ($stones as $x) {
        $q = intdiv($x, 32);
        $r = $x % 32;
        // Duyệt từ khối cao xuống để mỗi khối nguồn vẫn là giá trị trước khi thêm x.
        for ($i = count($bits) - 1; $i >= $q; $i--) {
            $v = ($bits[$i - $q] << $r) & $mask;
            if ($r > 0 && $i - $q - 1 >= 0) $v |= $bits[$i - $q - 1] >> (32 - $r);
            $bits[$i] |= $v;
        }
    }
    $best = $half;
    while ((($bits[intdiv($best, 32)] >> ($best % 32)) & 1) === 0) $best--;
    return $total - 2 * $best;
}
// END SOLUTION

// ---- kiểm tra
$seed = 20491;
function rnd(int $n): int
{
    global $seed;
    $seed = $seed * 48271 % 2147483647;
    return $seed % $n;
}
function randomStones(int $len): array
{
    $s = [];
    for ($i = 0; $i < $len; $i++) $s[] = 1 + rnd(100);
    return $s;
}

$fixed = [
    [[1], 1],
    [[5, 5], 0],
    [[1, 2], 1],
    [[10, 4, 3], 3],
    [[7, 1, 1], 5],
    [[3, 3, 2, 2, 2], 0],
    [[99, 100, 1, 2, 3], 1],
    [array_fill(0, 30, 100), 0],
];
$ok = 0;
$n = 0;
foreach ($fixed as [$stones, $want]) {
    $n++;
    $got = [byKnapsack($stones), byBitset($stones)];
    if (count($stones) <= 20) $got[] = bySigns($stones);
    if (count(array_filter($got, fn($g) => $g !== $want)) === 0) $ok++;
    else echo "sai ", json_encode($stones), " ", json_encode($got), " mong $want\n";
}
// 300 mảng ngẫu nhiên n ≤ 16: cả ba cách phải trùng nhau
$n++;
$agree = true;
for ($t = 0; $t < 300; $t++) {
    $s = randomStones(1 + rnd(16));
    $a = bySigns($s);
    if (byKnapsack($s) !== $a || byBitset($s) !== $a) $agree = false;
}
if ($agree) $ok++;
// 200 mảng ngẫu nhiên đủ 30 viên: ba lô và bit phải trùng nhau
$n++;
$agree = true;
for ($t = 0; $t < 200; $t++) {
    $s = randomStones(30);
    if (byKnapsack($s) !== byBitset($s)) $agree = false;
}
if ($agree) $ok++;
echo "$ok/$n ca đúng\n";
