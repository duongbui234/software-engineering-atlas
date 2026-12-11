<?php
// Ga MISC-09: Quay lui chia nhóm.
// 698. Partition to K Equal Sum Subsets (bài neo) và 473. Matchsticks to Square (k = 4).
// Chạy: php -d xdebug.mode=off station.php

// BEGIN SOLUTION
// 698. Partition to K Equal Sum Subsets: đổ từng vật vào một trong k giỏ.
function canPartitionKSubsets(array $nums, int $k): bool
{
    $total = array_sum($nums);
    if ($total % $k !== 0) return false; // tổng không chia hết cho k: loại ngay
    $target = intdiv($total, $k);
    $items = $nums;
    rsort($items); // xếp vật lớn trước
    if ($items[0] > $target) return false; // một vật đã lớn hơn mục tiêu mỗi giỏ

    $loads = array_fill(0, $k, 0);
    $place = function (int $i) use (&$place, &$loads, $items, $k, $target): bool {
        // Đặt hết vật mà không giỏ nào vượt target, tổng lại bằng k * target: mọi giỏ đều đầy.
        if ($i === count($items)) return true;
        $x = $items[$i];
        for ($b = 0; $b < $k; $b++) {
            if ($loads[$b] + $x > $target) continue; // giỏ này sẽ tràn
            if (array_search($loads[$b], $loads, true) < $b) continue; // một giỏ trước có cùng tải: nhánh này đã thử rồi
            $loads[$b] += $x;
            if ($place($i + 1)) return true;
            $loads[$b] -= $x;
            if ($loads[$b] === 0) break; // giỏ rỗng đầu tiên thất bại thì mọi giỏ rỗng khác cũng vậy
        }
        return false;
    };
    return $place(0);
}

// 473. Matchsticks to Square: bốn cạnh bằng nhau là bốn giỏ, mục tiêu = chu vi / 4.
function makesquare(array $matchsticks): bool
{
    return canPartitionKSubsets($matchsticks, 4);
}
// END SOLUTION

// Cùng phép tìm, bật tắt từng cách cắt nhánh để đếm số nút (số lần gọi place).
function countNodes(array $nums, int $k, array $o): array
{
    [$sort, $empty, $same] = $o;
    $target = intdiv(array_sum($nums), $k);
    $items = $nums;
    if ($sort) rsort($items);
    $loads = array_fill(0, $k, 0);
    $nodes = 0;
    $place = function (int $i) use (&$place, &$loads, &$nodes, $items, $k, $target, $empty, $same): bool {
        $nodes++;
        if ($i === count($items)) return true;
        for ($b = 0; $b < $k; $b++) {
            if ($loads[$b] + $items[$i] > $target) continue;
            if ($same && array_search($loads[$b], $loads, true) < $b) continue;
            $loads[$b] += $items[$i];
            if ($place($i + 1)) return true;
            $loads[$b] -= $items[$i];
            if ($empty && $loads[$b] === 0) break;
        }
        return false;
    };
    $r = $place(0);
    return [$r, $nodes];
}

function withRejects(array $nums, int $k, array $o): bool
{
    $total = array_sum($nums);
    if ($total % $k !== 0 || max($nums) > intdiv($total, $k)) return false;
    return countNodes($nums, $k, $o)[0];
}

// DP trên tập con: dp[mask] = tải của giỏ đang đổ dở sau khi đã dùng các vật trong mask, -1 nếu không tới được.
function bitmaskDP(array $nums, int $k): bool
{
    $total = array_sum($nums);
    if ($total % $k !== 0) return false;
    $target = intdiv($total, $k);
    $n = count($nums);
    $dp = array_fill(0, 1 << $n, -1);
    $dp[0] = 0;
    for ($mask = 0; $mask < (1 << $n); $mask++) {
        if ($dp[$mask] < 0) continue;
        for ($i = 0; $i < $n; $i++) {
            if (($mask & (1 << $i)) !== 0 || $dp[$mask] + $nums[$i] > $target) continue;
            $dp[$mask | (1 << $i)] = ($dp[$mask] + $nums[$i]) % $target;
        }
    }
    return $dp[(1 << $n) - 1] === 0;
}

// Đáp án mẫu: thử mọi cách gán mỗi vật vào một trong k giỏ (k^n cách), chỉ dùng cho n nhỏ.
function brute(array $nums, int $k): bool
{
    $loads = array_fill(0, $k, 0);
    $go = function (int $i) use (&$go, &$loads, $nums, $k): bool {
        if ($i === count($nums)) return count(array_unique($loads)) === 1;
        for ($b = 0; $b < $k; $b++) {
            $loads[$b] += $nums[$i];
            if ($go($i + 1)) return true;
            $loads[$b] -= $nums[$i];
        }
        return false;
    };
    return $go(0);
}

const VARIANTS = [[false, false, false], [true, false, false], [true, true, false], [true, true, true]];

function allAgree(array $nums, int $k, bool $want): bool
{
    if (canPartitionKSubsets($nums, $k) !== $want || bitmaskDP($nums, $k) !== $want) return false;
    foreach (VARIANTS as $o) {
        if (withRejects($nums, $k, $o) !== $want) return false;
    }
    return true;
}

$ok = 0;
$total = 0;
$check = function (bool $cond) use (&$ok, &$total): void {
    $total++;
    if ($cond) $ok++;
};

$hand698 = [
    [[6, 1, 5, 2, 4, 3], 3, true],
    [[5, 2, 5, 2, 5, 2, 5, 2], 4, true],
    [[8, 1, 1, 1, 1], 2, false], // 8 lớn hơn mục tiêu 6
    [[3, 3, 3, 4], 2, false], // tổng 13 lẻ
    [[3, 3, 3, 3, 4, 4], 4, false], // mục tiêu 5, không vật nào ghép được với 3
    [[7, 2, 9], 1, true],
    [array_fill(0, 16, 1), 16, true],
    [[9, 2, 4, 3, 3, 3, 3, 2, 5, 3, 6, 9], 4, false],
];
foreach ($hand698 as [$nums, $k, $want]) $check(allAgree($nums, $k, $want));

$hand473 = [
    [[1, 1, 2, 2, 2], true],
    [[3, 3, 3, 3, 4], false],
    [array_fill(0, 4, 100000000), true],
    [[5, 5, 5, 5, 4, 4, 4, 4, 3, 3, 3, 3], true],
    [array_fill(0, 15, 1), false], // chu vi 15 không chia hết cho 4
];
foreach ($hand473 as [$sticks, $want]) $check(makesquare($sticks) === $want && allAgree($sticks, 4, $want));

// Ngẫu nhiên: minstd (seed * 48271 mod 2^31 - 1), giống nhau ở cả bảy ngôn ngữ.
$seed = 2026;
$rnd = function (int $m) use (&$seed): int {
    $seed = $seed * 48271 % 2147483647;
    return $seed % $m;
};
for ($round = 0; $round < 12; $round++) {
    $good = true;
    for ($t = 0; $t < 200; $t++) {
        $n = 1 + $rnd(7);
        $k = 1 + $rnd(min(4, $n));
        $nums = [];
        for ($i = 0; $i < $n; $i++) $nums[] = 1 + $rnd(6);
        if (!allAgree($nums, $k, brute($nums, $k))) $good = false;
    }
    $check($good);
}

$fixed = [9, 2, 4, 3, 3, 3, 3, 2, 5, 3, 6, 9];
$counts = array_map(fn($o) => countNodes($fixed, 4, $o)[1], VARIANTS);
echo "nums cố định 12 số, k = 4, mục tiêu 13, không chia được:\n";
echo "không sắp xếp, không cắt nhánh: {$counts[0]} nút\n";
echo "xếp vật lớn trước: {$counts[1]} nút\n";
echo "+ cắt nhánh giỏ rỗng: {$counts[2]} nút\n";
echo "+ bỏ giỏ cùng tải: {$counts[3]} nút\n";
$check($counts === [447777, 18713, 782, 295]);

echo "$ok/$total ca đúng\n";
