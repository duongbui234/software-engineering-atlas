<?php
// LeetCode 918: Maximum Sum Circular Subarray. Chạy: php solution.php
declare(strict_types=1);

// BEGIN SOLUTION
// Cách 1: vét cạn. Thử mọi điểm đầu, kéo dài tối đa n phần tử, đi vòng bằng % n.
function bruteForce(array $nums): int {
    $n = count($nums);
    $best = PHP_INT_MIN;
    for ($start = 0; $start < $n; $start++) {
        $sum = 0;
        for ($len = 1; $len <= $n; $len++) {
            $sum += $nums[($start + $len - 1) % $n];
            $best = max($best, $sum);
        }
    }
    return $best;
}

// Cách 2: tiền tố + hậu tố. Đoạn vòng = một hậu tố [j..n-1] nối với một tiền tố [0..i], i < j.
function prefixSuffix(array $nums): int {
    $n = count($nums);
    $run = $best = $nums[0]; // Kadane thường cho đoạn không vòng
    for ($i = 1; $i < $n; $i++) {
        $run = $run < 0 ? $nums[$i] : $run + $nums[$i];
        $best = max($best, $run);
    }
    $leftMax = [$nums[0]]; // leftMax[i] = tổng tiền tố lớn nhất trong nums[0..i]
    $prefix = $nums[0];
    for ($i = 1; $i < $n; $i++) {
        $prefix += $nums[$i];
        $leftMax[$i] = max($leftMax[$i - 1], $prefix);
    }
    $suffix = 0;
    for ($j = $n - 1; $j >= 1; $j--) {
        $suffix += $nums[$j]; // tổng nums[j..n-1]
        $best = max($best, $suffix + $leftMax[$j - 1]);
    }
    return $best;
}

// Cách 3: Kadane hai chiều. Đoạn vòng tốt nhất = tổng cả mảng trừ đoạn liền tệ nhất.
function maxSubarraySumCircular(array $nums): int {
    $total = 0;
    $curMax = 0;
    $bestMax = $nums[0];
    $curMin = 0;
    $bestMin = $nums[0];
    foreach ($nums as $x) {
        $curMax = max($curMax + $x, $x);
        $bestMax = max($bestMax, $curMax);
        $curMin = min($curMin + $x, $x);
        $bestMin = min($bestMin, $curMin);
        $total += $x;
    }
    // Toàn số âm: bestMin là cả mảng, total - bestMin = 0 ứng với đoạn rỗng, không hợp lệ.
    if ($bestMax < 0) return $bestMax;
    return max($bestMax, $total - $bestMin);
}
// END SOLUTION

// ---- kiểm tra
$cases = [
    [[1, -2, 3, -2], 3],
    [[5, -3, 5], 10],
    [[-3, -2, -3], -2],
    [[3, -1, 2, -1], 4],
    [[3, -2, 2, -3], 3],
    [[-2], -2],
    [[8, -1, -9, 4, 5], 17],
];
$ok = 0;
foreach ($cases as [$nums, $expected]) {
    $got = [bruteForce($nums), prefixSuffix($nums), maxSubarraySumCircular($nums)];
    if ($got === [$expected, $expected, $expected]) $ok++;
    else echo "sai ở [" . implode(',', $nums) . "]: " . implode(' ', $got) . "\n";
}
// Ca 8: ba cách khớp nhau trên 500 mảng ngẫu nhiên (sinh số giả ngẫu nhiên cố định).
$seed = 12345;
$rand = function () use (&$seed): int {
    $seed = $seed * 48271 % 2147483647; // Park-Miller
    return $seed;
};
$agree = true;
for ($t = 0; $t < 500; $t++) {
    $n = 1 + $rand() % 12;
    $nums = [];
    for ($i = 0; $i < $n; $i++) $nums[] = $rand() % 21 - 10;
    $r = bruteForce($nums);
    if (prefixSuffix($nums) !== $r || maxSubarraySumCircular($nums) !== $r) $agree = false;
}
if ($agree) $ok++;
echo $ok . "/" . (count($cases) + 1) . " ca đúng\n";
