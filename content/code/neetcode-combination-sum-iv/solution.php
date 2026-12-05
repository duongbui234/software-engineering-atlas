<?php
declare(strict_types=1);

const LIMIT = 2147483647;

// Cách 1: vét cạn. Thử từng số làm số hạng đầu, rồi đếm phần còn lại.
function countBrute(array $nums, int $target): int
{
    if ($target === 0) return 1;
    $ways = 0;
    foreach ($nums as $x) if ($x <= $target) $ways += countBrute($nums, $target - $x);
    return $ways;
}

// Cách 2: đệ quy có nhớ, chỉ đi qua các ô mà đích thật sự cần.
function countMemo(array $nums, int $target, array &$seen): int
{
    if ($target === 0) return 1;
    if (isset($seen[$target])) return $seen[$target];
    $ways = 0;
    foreach ($nums as $x) if ($x <= $target) $ways += countMemo($nums, $target - $x, $seen);
    return $seen[$target] = $ways;
}

// Cách 3: điền bảng từ tổng 0 lên. Vòng tổng ở ngoài, vì số cuối của dãy có thể là bất kỳ số nào.
function combinationSum4(array $nums, int $target): int
{
    $ways = array_fill(0, $target + 1, 0);
    $ways[0] = 1;
    for ($total = 1; $total <= $target; $total++) {
        foreach ($nums as $x) {
            if ($x <= $total) $ways[$total] = min(LIMIT, $ways[$total] + $ways[$total - $x]);
        }
    }
    return $ways[$target];
}

$tens = [];
for ($i = 1; $i <= 99; $i++) $tens[] = 10 * $i;
$cases = [
    [[1, 2, 3], 4, 7],
    [[9], 3, 0],
    [[3, 4], 12, 2],
    [[2, 5, 7], 10, 2],
    [[1], 1, 1],
    [[5, 1, 8], 20, 270],
    [[4, 2, 1], 32, 39882198],
    [[...$tens, 111], 999, 1],
];
$ok = 0;
foreach ($cases as [$nums, $target, $expected]) {
    $seen = [];
    $good = combinationSum4($nums, $target) === $expected && countMemo($nums, $target, $seen) === $expected;
    if ($target <= 20) $good = $good && countBrute($nums, $target) === $expected;
    if ($good) $ok++;
    else echo "sai: " . json_encode($nums) . " $target\n";
}
echo "$ok/" . count($cases) . " ca đúng\n";
