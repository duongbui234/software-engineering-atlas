<?php
// LeetCode 1140. Stone Game II: đệ quy trên trạng thái (i, M), nhớ kết quả, và bảng tính từ cuối.
// Chạy: php -d xdebug.mode=off solution.php

// BEGIN SOLUTION
// suffix[i] = tổng số đá từ đống i tới hết. Người đang đi ở vị trí i, khi đối thủ
// chơi tối ưu, lấy được suffix[i] trừ đi phần tốt nhất mà đối thủ lấy từ chỗ còn lại.
function suffixSums(array $piles): array
{
    $n = count($piles);
    $suffix = array_fill(0, $n + 1, 0);
    for ($i = $n - 1; $i >= 0; $i--) $suffix[$i] = $suffix[$i + 1] + $piles[$i];
    return $suffix;
}

// Cách 1, đệ quy thuần: thử mọi X từ 1 tới 2M, không nhớ gì. Số lần gọi tăng theo hàm mũ.
function naiveBest(array $suffix, int $n, int $i, int $m): int
{
    if ($i + 2 * $m >= $n) return $suffix[$i]; // lấy hết phần còn lại được thì lấy hết
    $res = 0;
    for ($x = 1; $x <= 2 * $m; $x++) $res = max($res, $suffix[$i] - naiveBest($suffix, $n, $i + $x, max($m, $x)));
    return $res;
}

function stonesNaive(array $piles): int
{
    return naiveBest(suffixSums($piles), count($piles), 0, 1);
}

// Cách 2, đệ quy có nhớ: trạng thái (i, M) chỉ có n · n giá trị vì i + 2M ≥ n thì lấy hết được.
// memo truyền bằng tham chiếu (&): không có & thì mỗi lần gọi làm việc trên một bản chép.
// O(n²) trạng thái, mỗi trạng thái thử tới 2M lựa chọn: O(n³) thời gian, O(n²) bộ nhớ.
function memoBest(array $suffix, array &$memo, int $n, int $i, int $m): int
{
    if ($i + 2 * $m >= $n) return $suffix[$i];
    $key = $i * ($n + 1) + $m;
    if (isset($memo[$key])) return $memo[$key];
    $res = 0;
    for ($x = 1; $x <= 2 * $m; $x++) $res = max($res, $suffix[$i] - memoBest($suffix, $memo, $n, $i + $x, max($m, $x)));
    return $memo[$key] = $res;
}

function stonesMemo(array $piles): int
{
    $memo = [];
    return memoBest(suffixSums($piles), $memo, count($piles), 0, 1);
}

// Cách 3, bảng tính từ cuối: dp[i][m] chỉ cần các dp[j][·] với j > i, nên đi i từ n - 1 về 0.
// Không đệ quy. O(n³) thời gian, O(n²) bộ nhớ.
function stonesTable(array $piles): int
{
    $n = count($piles);
    $suffix = suffixSums($piles);
    $dp = array_fill(0, $n + 1, array_fill(0, $n + 1, 0));
    for ($i = $n - 1; $i >= 0; $i--) {
        for ($m = 1; $m <= $n; $m++) {
            if ($i + 2 * $m >= $n) {
                $dp[$i][$m] = $suffix[$i];
                continue;
            }
            $res = 0;
            for ($x = 1; $x <= 2 * $m; $x++) $res = max($res, $suffix[$i] - $dp[$i + $x][max($m, $x)]);
            $dp[$i][$m] = $res;
        }
    }
    return $dp[0][1];
}

// Cách 4, viết theo hiệu điểm: diff(i, M) = lợi thế của người đang đi so với đối thủ.
// Alice lấy (tổng + hiệu) / 2. isset phân biệt "chưa tính" với hiệu bằng 0.
function diffBest(array $suffix, array &$memo, int $n, int $i, int $m): int
{
    if ($i >= $n) return 0;
    $key = $i * ($n + 1) + $m;
    if (isset($memo[$key])) return $memo[$key];
    $res = PHP_INT_MIN;
    for ($x = 1; $x <= 2 * $m && $i + $x <= $n; $x++) {
        $res = max($res, $suffix[$i] - $suffix[$i + $x] - diffBest($suffix, $memo, $n, $i + $x, max($m, $x)));
    }
    return $memo[$key] = $res;
}

function stonesByDiff(array $piles): int
{
    $suffix = suffixSums($piles);
    $memo = [];
    return intdiv($suffix[0] + diffBest($suffix, $memo, count($piles), 0, 1), 2);
}
// END SOLUTION

$ok = 0;
$total = 0;
function check(bool $cond): void
{
    global $ok, $total;
    $total++;
    if ($cond) $ok++;
}

$seed = 1140;
function rnd(int $k): int
{
    global $seed;
    $seed = ($seed * 48271) % 2147483647; // Park–Miller
    return $seed % $k;
}

function randomPiles(int $n, int $maxV): array
{
    $p = [];
    for ($i = 0; $i < $n; $i++) $p[] = 1 + rnd($maxV);
    return $p;
}

// Ca viết tay: số đá Alice lấy được, tính bằng tay.
$hand = [
    [[1], 1],
    [[3, 1], 4], // M = 1 cho phép lấy tới 2 đống: lấy hết
    [[1, 2, 3], 3],
    [[10, 1, 1, 10], 20],
    [[4, 6, 2, 8, 5], 14],
];
foreach ($hand as [$p, $want]) {
    check(stonesNaive($p) === $want && stonesMemo($p) === $want && stonesTable($p) === $want && stonesByDiff($p) === $want);
}
// Ca ngẫu nhiên nhỏ: bốn cách phải cùng kết quả.
for ($round = 0; $round < 10; $round++) {
    $good = true;
    for ($t = 0; $t < 100; $t++) {
        $p = randomPiles(1 + rnd(12), 50);
        $a = stonesNaive($p);
        if ($a !== stonesMemo($p) || $a !== stonesTable($p) || $a !== stonesByDiff($p)) $good = false;
    }
    check($good);
}
// Ca ngẫu nhiên lớn, tới 100 đống và 10^4 đá mỗi đống: ba cách có nhớ.
for ($round = 0; $round < 4; $round++) {
    $good = true;
    for ($t = 0; $t < 10; $t++) {
        $p = randomPiles(1 + rnd(100), 10000);
        $a = stonesMemo($p);
        if ($a !== stonesTable($p) || $a !== stonesByDiff($p)) $good = false;
    }
    check($good);
}
// Ba ca cuối: đệ quy thuần với đệ quy có nhớ trên 14, 16, 18 đống.
foreach ([14, 16, 18] as $n) {
    $p = randomPiles($n, 10000);
    check(stonesNaive($p) === stonesMemo($p));
}
echo "$ok/$total ca đúng\n";
