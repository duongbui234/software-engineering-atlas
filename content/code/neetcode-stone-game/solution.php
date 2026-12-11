<?php
// LeetCode 877. Stone Game: ba cách tính hiệu điểm, cộng lập luận chẵn lẻ.
// Chạy: php -d xdebug.mode=off solution.php

// BEGIN SOLUTION
// Cách 1, minimax thuần: thử cả hai đầu ở mọi lượt, không nhớ gì. O(2^n).
// Hàm trả về hiệu điểm của người đang đi trên đoạn piles[l..r].
function diffNaive(array $piles, int $l, int $r): int
{
    if ($l > $r) return 0;
    $takeLeft = $piles[$l] - diffNaive($piles, $l + 1, $r);
    $takeRight = $piles[$r] - diffNaive($piles, $l, $r - 1);
    return max($takeLeft, $takeRight);
}

// Cách 2, DP khoảng: dp[l][r] là hiệu điểm của người đi trước trên đoạn [l, r].
// Đoạn ngắn tính trước, đoạn dài dùng lại. O(n²) thời gian, O(n²) bộ nhớ.
function diffTable(array $piles): int
{
    $n = count($piles);
    $dp = array_fill(0, $n, array_fill(0, $n, 0));
    for ($i = 0; $i < $n; $i++) $dp[$i][$i] = $piles[$i];
    for ($len = 2; $len <= $n; $len++) {
        for ($l = 0; $l + $len - 1 < $n; $l++) {
            $r = $l + $len - 1;
            $dp[$l][$r] = max($piles[$l] - $dp[$l + 1][$r], $piles[$r] - $dp[$l][$r - 1]);
        }
    }
    return $dp[0][$n - 1];
}

// Cách 3, cùng công thức nhưng một hàng: khi xét độ dài len,
// dp[l] đang giữ đáp án cho đoạn [l, l + len - 2] và dp[l + 1] cho [l + 1, l + len - 1].
// O(n²) thời gian, O(n) bộ nhớ.
function diffRow(array $piles): int
{
    $n = count($piles);
    $dp = $piles; // gán mảng trong PHP là chép (copy-on-write), piles không bị đổi
    for ($len = 2; $len <= $n; $len++) {
        for ($l = 0; $l + $len - 1 < $n; $l++) {
            $r = $l + $len - 1;
            $dp[$l] = max($piles[$l] - $dp[$l + 1], $piles[$r] - $dp[$l]);
        }
    }
    return $dp[0];
}

// Cách 4, chẵn lẻ: số đống chẵn và tổng lẻ thì người đi trước luôn thắng. O(1).
function stoneGame(array $piles): bool
{
    return true;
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

$seed = 877;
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
    if (array_sum($p) % 2 === 0) $p[rnd($n)]++; // ép tổng lẻ
    return $p;
}

// Ca viết tay: hiệu điểm mong đợi tính bằng tay.
$hand = [
    [[1, 2], 1],
    [[3, 7, 2, 4], 6],
    [[2, 9, 4, 3], 6],
    [[3, 3], 0],     // tổng chẵn, ngoài đề: hai bên hòa, nên đề phải ép tổng lẻ
    [[1, 5, 1], -3], // số đống lẻ, ngoài đề: người đi trước thua, lập luận chẵn lẻ không áp dụng
];
foreach ($hand as [$p, $want]) {
    check(diffNaive($p, 0, count($p) - 1) === $want && diffTable($p) === $want && diffRow($p) === $want);
}
// Ca ngẫu nhiên nhỏ: so ba cách với nhau, và kiểm hiệu điểm > 0 khi đúng điều kiện đề.
for ($round = 0; $round < 10; $round++) {
    $good = true;
    for ($t = 0; $t < 100; $t++) {
        $n = 2 * (1 + rnd(7));
        $p = randomPiles($n, 20);
        $d = diffNaive($p, 0, $n - 1);
        if ($d !== diffTable($p) || $d !== diffRow($p) || ($d > 0) !== stoneGame($p)) $good = false;
    }
    check($good);
}
// Ca ngẫu nhiên lớn, tới 500 đống: chỉ so hai bản DP.
for ($round = 0; $round < 4; $round++) {
    $good = true;
    for ($t = 0; $t < 20; $t++) {
        $n = 2 * (1 + rnd(250));
        $p = randomPiles($n, 500);
        $d = diffTable($p);
        if ($d !== diffRow($p) || $d <= 0) $good = false;
    }
    check($good);
}
// Ba ca cuối: minimax thuần với DP một hàng trên 10, 12, 14 đống.
foreach ([10, 12, 14] as $n) {
    $p = randomPiles($n, 500);
    check(diffNaive($p, 0, $n - 1) === diffRow($p));
}
echo "$ok/$total ca đúng\n";
