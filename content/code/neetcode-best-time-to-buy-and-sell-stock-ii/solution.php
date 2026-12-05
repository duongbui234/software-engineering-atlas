<?php
// LeetCode 122: Best Time to Buy and Sell Stock II. Chạy: php solution.php
declare(strict_types=1);

// BEGIN SOLUTION
// Cách 1: vét cạn, mỗi ngày chọn làm (mua hoặc bán) hay bỏ qua.
function maxProfitBrute(array $prices): int
{
    $go = function (int $day, bool $holding) use (&$go, $prices): int {
        if ($day === count($prices)) return 0;
        $skip = $go($day + 1, $holding);
        $act = $holding ? $prices[$day] + $go($day + 1, false) : -$prices[$day] + $go($day + 1, true);
        return max($skip, $act);
    };
    return $go(0, false);
}

// Cách 2: máy trạng thái hai nhãn, đang giữ cổ phiếu hoặc tay không.
function maxProfitStates(array $prices): int
{
    $hold = -$prices[0]; // lời tốt nhất nếu cuối ngày đang giữ một cổ phiếu
    $cash = 0;           // lời tốt nhất nếu cuối ngày tay không
    foreach ($prices as $price) {
        [$hold, $cash] = [max($hold, $cash - $price), max($cash, $hold + $price)];
    }
    return $cash;
}

// Cách 3: tham lam, cộng mọi bước tăng giữa hai ngày liền nhau.
function maxProfitGreedy(array $prices): int
{
    $profit = 0;
    for ($i = 1; $i < count($prices); $i++) {
        if ($prices[$i] > $prices[$i - 1]) $profit += $prices[$i] - $prices[$i - 1];
    }
    return $profit;
}
// END SOLUTION

// ---- kiểm tra
$seed = 2026;
function rnd(int $k): int
{
    global $seed;
    $seed = $seed * 48271 % 2147483647;
    return $seed % $k;
}

$runs = ['maxProfitBrute', 'maxProfitStates', 'maxProfitGreedy'];
$cases = [
    [[3, 8, 2, 6, 7, 1], 10],
    [[9, 7, 4, 1], 0],
    [[1, 2, 3, 4, 5, 6], 5],
    [[5], 0],
    [[0, 0, 0], 0],
    [[2, 1, 2, 0, 1], 2],
];
$ok = 0;
foreach ($cases as [$prices, $expected]) {
    $good = true;
    foreach ($runs as $run) if ($run($prices) !== $expected) $good = false;
    if ($good) $ok++;
    else echo 'sai: ' . implode(',', $prices) . "\n";
}
// Đối chiếu ba cách trên 300 mảng ngẫu nhiên (Park–Miller).
$agree = true;
for ($t = 0; $t < 300; $t++) {
    $length = 1 + rnd(12);
    $prices = [];
    for ($i = 0; $i < $length; $i++) $prices[] = rnd(21);
    $want = maxProfitBrute($prices);
    if (maxProfitStates($prices) !== $want || maxProfitGreedy($prices) !== $want) $agree = false;
}
if ($agree) $ok++;
else echo "sai: ngẫu nhiên\n";
// 30 000 ngày xen kẽ 0 và 10 000: lời lớn nhất 15 000 · 10 000.
$zigzag = [];
for ($i = 0; $i < 30000; $i++) $zigzag[] = $i % 2 === 0 ? 0 : 10000;
if (maxProfitStates($zigzag) === 150000000 && maxProfitGreedy($zigzag) === 150000000) $ok++;
else echo "sai: 30 000 ngày\n";
echo "$ok/" . (count($cases) + 2) . " ca đúng\n";
