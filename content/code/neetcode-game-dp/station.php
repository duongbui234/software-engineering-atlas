<?php
// Ga DP-08: DP trò chơi. Hai người chơi tối ưu, mình lưu HIỆU ĐIỂM (người đang đi trừ đối thủ)
// thay vì điểm của từng người, nên mỗi trạng thái chỉ cần một con số.

// 1406. Stone Game III (bài neo): mỗi lượt lấy 1, 2 hoặc 3 đống đầu dãy còn lại.
// diff[i] = hiệu điểm tốt nhất mà người đang đi đạt được trên phần dãy từ i tới hết.
function stoneGameIII(array $values): string
{
    $n = count($values);
    $diff = array_fill(0, $n + 1, 0); // diff[n] = 0: hết đá, hòa
    for ($i = $n - 1; $i >= 0; $i--) {
        $best = PHP_INT_MIN;
        $taken = 0;
        for ($k = 1; $k <= 3 && $i + $k <= $n; $k++) {
            $taken += $values[$i + $k - 1];
            // mình lấy $taken, rồi đổi vai: đối thủ đạt hiệu diff[i + k] trên phần còn lại
            $best = max($best, $taken - $diff[$i + $k]);
        }
        $diff[$i] = $best;
    }
    if ($diff[0] > 0) return "Alice";
    if ($diff[0] < 0) return "Bob";
    return "Tie";
}

// 877. Stone Game: lấy một đống ở đầu hoặc ở cuối. Số đống chẵn, tổng lẻ.
// Bảng khoảng: d[l][r] = hiệu điểm tốt nhất của người đang đi trên đoạn l..r.
function stoneGameDiff(array $piles): int
{
    $n = count($piles);
    $d = array_fill(0, $n, array_fill(0, $n, 0));
    for ($i = 0; $i < $n; $i++) $d[$i][$i] = $piles[$i];
    for ($len = 2; $len <= $n; $len++) {
        for ($l = 0; $l + $len - 1 < $n; $l++) {
            $r = $l + $len - 1;
            $d[$l][$r] = max($piles[$l] - $d[$l + 1][$r], $piles[$r] - $d[$l][$r - 1]);
        }
    }
    return $d[0][$n - 1];
}

// Chiến lược chẵn lẻ: người đi trước luôn lấy được mọi đống chỉ số chẵn, hoặc mọi đống chỉ số lẻ.
// Tổng lẻ nên hai nhóm không bằng nhau, người đi trước chọn nhóm lớn hơn và luôn thắng.
function stoneGame(array $piles): bool
{
    return true;
}

// 1140. Stone Game II: trạng thái (i, M), được lấy X đống đầu với 1 ≤ X ≤ 2M, rồi M = max(M, X).
// best(i, M) = số đá nhiều nhất người đang đi lấy được từ phần còn lại = suffix[i] − phần đối thủ lấy.
function stoneGameII(array $piles): int
{
    $n = count($piles);
    $suffix = array_fill(0, $n + 1, 0);
    for ($i = $n - 1; $i >= 0; $i--) $suffix[$i] = $suffix[$i + 1] + $piles[$i];
    $memo = [];
    $best = function (int $i, int $m) use (&$best, &$memo, $suffix, $n): int {
        if ($i + 2 * $m >= $n) return $suffix[$i]; // lấy được hết phần còn lại
        $key = $i * ($n + 1) + $m;
        if (isset($memo[$key])) return $memo[$key];
        $res = 0;
        for ($x = 1; $x <= 2 * $m; $x++) {
            $res = max($res, $suffix[$i] - $best($i + $x, max($m, $x)));
        }
        return $memo[$key] = $res;
    };
    return $best(0, 1);
}

// ---------- Đáp án mẫu: minimax đầy đủ, không nhớ gì, tính điểm của từng người ----------

function bruteIII(array $values, int $i): array
{
    if ($i === count($values)) return [0, 0];
    $best = null;
    $taken = 0;
    for ($k = 1; $k <= 3 && $i + $k <= count($values); $k++) {
        $taken += $values[$i + $k - 1];
        [$oppMe, $oppOther] = bruteIII($values, $i + $k);
        $me = $taken + $oppOther;
        $other = $oppMe;
        if ($best === null || $me - $other > $best[0] - $best[1]) $best = [$me, $other];
    }
    return $best;
}

function bruteI(array $piles, int $l, int $r): int
{
    if ($l > $r) return 0;
    return max($piles[$l] - bruteI($piles, $l + 1, $r), $piles[$r] - bruteI($piles, $l, $r - 1));
}

function bruteII(array $piles, int $i, int $m): array
{
    if ($i === count($piles)) return [0, 0];
    $best = [-1, 0];
    $taken = 0;
    for ($x = 1; $x <= 2 * $m && $i + $x <= count($piles); $x++) {
        $taken += $piles[$i + $x - 1];
        [$oppMe, $oppOther] = bruteII($piles, $i + $x, max($m, $x));
        if ($taken + $oppOther > $best[0]) $best = [$taken + $oppOther, $oppMe];
    }
    return $best;
}

// ---------- Đếm số lời gọi: đệ quy trơn so với có nhớ ----------

$calls = 0;

function plainIII(array $values, int $i): int
{
    global $calls;
    $calls++;
    if ($i === count($values)) return 0;
    $best = PHP_INT_MIN;
    $taken = 0;
    for ($k = 1; $k <= 3 && $i + $k <= count($values); $k++) {
        $taken += $values[$i + $k - 1];
        $best = max($best, $taken - plainIII($values, $i + $k));
    }
    return $best;
}

function memoIII(array $values, int $i, array &$memo): int
{
    global $calls;
    $calls++;
    if ($i === count($values)) return 0;
    if (isset($memo[$i])) return $memo[$i];
    $best = PHP_INT_MIN;
    $taken = 0;
    for ($k = 1; $k <= 3 && $i + $k <= count($values); $k++) {
        $taken += $values[$i + $k - 1];
        $best = max($best, $taken - memoIII($values, $i + $k, $memo));
    }
    return $memo[$i] = $best;
}

// ---------- Bộ sinh số giả ngẫu nhiên cố định (giống nhau ở mọi ngôn ngữ) ----------

$seed = 12345;

function rnd(int $mod): int
{
    global $seed;
    $seed = ($seed * 48271) % 2147483647; // Park–Miller
    return $seed % $mod;
}

$ok = 0;
$total = 0;

function check(bool $cond, string $label): void
{
    global $ok, $total;
    $total++;
    if ($cond) $ok++;
    else echo "SAI: $label\n";
}

// Ca viết tay
check(stoneGameIII([4, -2, 7, 1]) === "Alice", "III [4,-2,7,1]");
check(stoneGameIII([1, 2, 3, 7]) === "Bob", "III [1,2,3,7]");
check(stoneGameIII([-1, -2, -3]) === "Tie", "III [-1,-2,-3]");
check(stoneGameIII([-3]) === "Bob", "III [-3]");
check(stoneGameIII([6, 1, 1, 1, -9, 8]) === "Alice", "III [6,1,1,1,-9,8]");
check(stoneGame([3, 9, 1, 2]) && stoneGameDiff([3, 9, 1, 2]) > 0, "I [3,9,1,2]");
check(stoneGameDiff([8, 1, 1, 7]) === 1, "I diff [8,1,1,7]");
check(stoneGameII([5, 3, 4, 8, 2]) === 15, "II [5,3,4,8,2]");
check(stoneGameII([7]) === 7, "II [7]");
check(stoneGameII([1, 1, 100]) === 2, "II [1,1,100]");

// Ca ngẫu nhiên: so với minimax đầy đủ
for ($round = 0; $round < 4; $round++) {
    $good = true;
    for ($t = 0; $t < 200; $t++) {
        $n = 1 + rnd(12);
        $v = [];
        for ($i = 0; $i < $n; $i++) $v[] = rnd(21) - 10;
        [$a, $b] = bruteIII($v, 0);
        $want = $a > $b ? "Alice" : ($a < $b ? "Bob" : "Tie");
        if (stoneGameIII($v) !== $want) $good = false;
    }
    check($good, "III ngẫu nhiên lượt $round");
}
for ($round = 0; $round < 4; $round++) {
    $good = true;
    for ($t = 0; $t < 200; $t++) {
        $n = 2 * (1 + rnd(6));
        $p = [];
        for ($i = 0; $i < $n; $i++) $p[] = 1 + rnd(20);
        if (stoneGameDiff($p) !== bruteI($p, 0, $n - 1)) $good = false;
        if (array_sum($p) % 2 === 1 && stoneGameDiff($p) <= 0) $good = false; // tổng lẻ thì người đi trước thắng
    }
    check($good, "I ngẫu nhiên lượt $round");
}
for ($round = 0; $round < 4; $round++) {
    $good = true;
    for ($t = 0; $t < 200; $t++) {
        $n = 1 + rnd(12);
        $p = [];
        for ($i = 0; $i < $n; $i++) $p[] = 1 + rnd(30);
        if (stoneGameII($p) !== bruteII($p, 0, 1)[0]) $good = false;
    }
    check($good, "II ngẫu nhiên lượt $round");
}

// Đếm lời gọi trên 24 đống
$big = [];
for ($i = 0; $i < 24; $i++) $big[] = ($i * 7) % 11 - 5;
$calls = 0;
$plainAns = plainIII($big, 0);
$plainCalls = $calls;
$calls = 0;
$memo = [];
$memoAns = memoIII($big, 0, $memo);
$memoCalls = $calls;
check($plainAns === $memoAns, "đệ quy trơn và có nhớ cùng kết quả");
echo "24 đống, Stone Game III: đệ quy trơn $plainCalls lời gọi, có nhớ $memoCalls lời gọi\n";

echo "$ok/$total ca đúng\n";
