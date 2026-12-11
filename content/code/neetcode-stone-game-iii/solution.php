<?php
// LeetCode 1406: Stone Game III. Chạy: php -d xdebug.mode=off solution.php
// BEGIN SOLUTION
// Hiệu điểm khi còn các viên từ i trở đi: điểm người sắp đi trừ điểm đối thủ, cả hai chơi tối ưu.

// Cách 1, minimax đầy đủ, không nhớ gì: thử lấy 1, 2 hoặc 3 viên rồi đổi vai. O(3^n).
function diffBrute(array $v, int $i = 0): int
{
    $n = count($v);
    if ($i >= $n) return 0;
    $best = PHP_INT_MIN; // phải là âm vô cùng: có thể mọi lựa chọn đều âm
    $taken = 0;
    for ($k = 0; $k < 3 && $i + $k < $n; $k++) {
        $taken += $v[$i + $k];
        $best = max($best, $taken - diffBrute($v, $i + $k + 1));
    }
    return $best;
}

// Cách 2, đệ quy có nhớ: mỗi i chỉ tính một lần. O(n) thời gian, O(n) bộ nhớ và độ sâu đệ quy n.
function diffMemo(array $v): int
{
    $memo = [];
    $go = function (int $i) use (&$go, &$memo, $v): int {
        if ($i >= count($v)) return 0;
        if (isset($memo[$i])) return $memo[$i];
        $best = PHP_INT_MIN;
        $taken = 0;
        for ($k = 0; $k < 3 && $i + $k < count($v); $k++) {
            $taken += $v[$i + $k];
            $best = max($best, $taken - $go($i + $k + 1));
        }
        return $memo[$i] = $best;
    };
    return $go(0);
}

// Cách 3, lập bảng từ cuối lên: dp[i] chỉ cần dp[i + 1..i + 3]. O(n) thời gian, O(n) bộ nhớ.
function diffTable(array $v): int
{
    $n = count($v);
    $dp = array_fill(0, $n + 1, 0); // dp[n] = 0: hết đá, hiệu điểm 0
    for ($i = $n - 1; $i >= 0; $i--) {
        $best = PHP_INT_MIN;
        $taken = 0;
        for ($k = 0; $k < 3 && $i + $k < $n; $k++) {
            $taken += $v[$i + $k];
            $best = max($best, $taken - $dp[$i + $k + 1]);
        }
        $dp[$i] = $best;
    }
    return $dp[0];
}

// Cách 4, chỉ giữ 4 ô: dp[i] nằm ở ô i % 4. O(n) thời gian, O(1) bộ nhớ.
function diffRolling(array $v): int
{
    $n = count($v);
    $dp = [0, 0, 0, 0];
    for ($i = $n - 1; $i >= 0; $i--) {
        $best = PHP_INT_MIN;
        $taken = 0;
        for ($k = 0; $k < 3 && $i + $k < $n; $k++) {
            $taken += $v[$i + $k];
            $best = max($best, $taken - $dp[($i + $k + 1) % 4]);
        }
        $dp[$i % 4] = $best;
    }
    return $dp[0];
}

function stoneGameIII(array $stoneValue): string
{
    $d = diffRolling($stoneValue);
    return $d > 0 ? "Alice" : ($d < 0 ? "Bob" : "Tie");
}
// END SOLUTION

// Đáp án mẫu viết theo kiểu khác hẳn: theo dõi điểm thật của Alice.
// Alice chọn để điểm mình lớn nhất, Bob chọn để điểm Alice nhỏ nhất (tổng điểm cố định).
function aliceScore(array $v, int $i, bool $aliceTurn): int
{
    $n = count($v);
    if ($i >= $n) return 0;
    $best = $aliceTurn ? PHP_INT_MIN : PHP_INT_MAX;
    $taken = 0;
    for ($k = 0; $k < 3 && $i + $k < $n; $k++) {
        $taken += $v[$i + $k];
        $rest = aliceScore($v, $i + $k + 1, !$aliceTurn);
        $best = $aliceTurn ? max($best, $taken + $rest) : min($best, $rest);
    }
    return $best;
}

function referenceDiff(array $v): int
{
    $a = aliceScore($v, 0, true);
    return $a - (array_sum($v) - $a);
}

// Hai bản sai để thấy bẫy.
function diffZeroInit(array $v): int
{
    $n = count($v);
    $dp = array_fill(0, $n + 1, 0);
    for ($i = $n - 1; $i >= 0; $i--) {
        $best = 0; // SAI: bỏ qua trường hợp mọi lựa chọn đều âm
        $taken = 0;
        for ($k = 0; $k < 3 && $i + $k < $n; $k++) {
            $taken += $v[$i + $k];
            $best = max($best, $taken - $dp[$i + $k + 1]);
        }
        $dp[$i] = $best;
    }
    return $dp[0];
}

function diffGreedy(array $v): int
{
    // SAI: mỗi lượt lấy phần đầu (1 tới 3 viên) có tổng lớn nhất, không nhìn trước.
    $n = count($v);
    $i = 0; $turn = 1; $diff = 0;
    while ($i < $n) {
        $bestK = 0; $bestSum = PHP_INT_MIN; $s = 0;
        for ($k = 0; $k < 3 && $i + $k < $n; $k++) {
            $s += $v[$i + $k];
            if ($s > $bestSum) { $bestSum = $s; $bestK = $k + 1; }
        }
        $diff += $turn * $bestSum;
        $turn = -$turn;
        $i += $bestK;
    }
    return $diff;
}

function label(int $d): string { return $d > 0 ? "Alice" : ($d < 0 ? "Bob" : "Tie"); }

$seed = 1406;
function rand01(): float
{
    global $seed;
    $seed = ($seed * 1103515245 + 12345) % 2147483648;
    return $seed / 2147483648;
}
function randomStones(int $n, int $lo, int $hi): array
{
    $v = [];
    for ($i = 0; $i < $n; $i++) $v[] = $lo + (int) floor(rand01() * ($hi - $lo + 1));
    return $v;
}

$cases = [];
$hand = [
    [[5], "Alice"],
    [[-2], "Bob"],
    [[0], "Tie"],
    [[1, 1, 1, 9], "Bob"],
    [[2, -10, 5], "Alice"],
    [[-1, -2, -3], "Tie"],
];
foreach ($hand as [$v, $want]) {
    $cases[] = [json_encode($v), function () use ($v, $want) {
        $ds = [diffBrute($v), diffMemo($v), diffTable($v), diffRolling($v), referenceDiff($v)];
        foreach ($ds as $d) if ($d !== $ds[0]) return false;
        return stoneGameIII($v) === $want;
    }];
}
for ($r = 0; $r < 12; $r++) {
    $cases[] = ["ngẫu nhiên $r", function () {
        for ($t = 0; $t < 300; $t++) {
            $v = randomStones(1 + (int) floor(rand01() * 12), -5, 5);
            $want = referenceDiff($v);
            if (diffBrute($v) !== $want || diffMemo($v) !== $want || diffTable($v) !== $want || diffRolling($v) !== $want) return false;
            if (stoneGameIII($v) !== label($want)) return false;
        }
        return true;
    }];
}
$cases[] = ["n = 50000", function () {
    $v = randomStones(50000, -1000, 1000);
    return diffTable($v) === diffRolling($v);
}];

echo "khởi tạo best = 0 với [-2]: " . label(diffZeroInit([-2])) . " (đúng là " . label(diffTable([-2])) . ")\n";
$greedyCase = [-3, 4, -2, -3];
echo "tham lam với [" . implode(", ", $greedyCase) . "]: " . label(diffGreedy($greedyCase)) . " (đúng là " . label(diffTable($greedyCase)) . ")\n";
$big = randomStones(50000, -1000, 1000);
if (diffMemo($big) === diffTable($big)) echo "n=50000: đệ quy có nhớ chạy xong\n";

$ok = 0;
foreach ($cases as [$name, $run]) {
    if ($run()) $ok++;
    else echo "SAI: $name\n";
}
echo "$ok/" . count($cases) . " ca đúng\n";
