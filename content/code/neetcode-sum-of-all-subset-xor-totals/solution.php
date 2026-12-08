<?php
// LeetCode 1863: Sum of All Subset XOR Totals. Chạy: php solution.php
declare(strict_types=1);

// BEGIN SOLUTION
// Cách 1: quay lui theo khuôn tập con. Mỗi nút của cây lựa chọn là một tập con,
// $cur là XOR của tập đó, nên cộng $cur ở mọi nút.
function xorSumBacktrack(array $nums): int {
    $total = 0;
    $walk = function (int $start, int $cur) use (&$walk, &$total, $nums): void {
        $total += $cur; // ghi ở mọi nút, kể cả gốc (tập rỗng, XOR = 0)
        for ($i = $start; $i < count($nums); $i++) {
            $walk($i + 1, $cur ^ $nums[$i]); // $cur là số, truyền giá trị nên không cần gỡ
        }
    };
    $walk(0, 0);
    return $total;
}

// Cách 2: mặt nạ bit. Bit j của mask bật nghĩa là lấy nums[j].
function xorSumBitmask(array $nums): int {
    $n = count($nums);
    $total = 0;
    for ($mask = 0; $mask < (1 << $n); $mask++) {
        $x = 0;
        for ($j = 0; $j < $n; $j++) {
            if ($mask & (1 << $j)) $x ^= $nums[$j];
        }
        $total += $x;
    }
    return $total;
}

// Cách 3: đếm theo bit. Bit b xuất hiện trong OR của mảng thì nó bật
// ở đúng một nửa số tập con, tức 2^(n-1) tập. Đáp án = OR · 2^(n-1).
function subsetXORSum(array $nums): int {
    $or = 0;
    foreach ($nums as $x) $or |= $x;
    return $or << (count($nums) - 1);
}
// END SOLUTION

// ---- kiểm tra
$cases = [
    [[1, 3], 6],
    [[5, 1, 6], 28],
    [[3, 4, 5, 6, 7, 8], 480],
    [[7], 7],
    [[0, 0, 0], 0],
    [array_fill(0, 12, 20), 20 * 2048],
];
$ok = 0;
foreach ($cases as [$nums, $expected]) {
    $got = [xorSumBacktrack($nums), xorSumBitmask($nums), subsetXORSum($nums)];
    if ($got === [$expected, $expected, $expected]) $ok++;
    else echo "sai ở [" . implode(',', $nums) . "]: " . implode(' ', $got) . "\n";
}
// Ca 7: ba cách khớp nhau trên 12 mảng dựng sẵn, dài 1..12, giá trị 0..20.
$agree = true;
for ($n = 1; $n <= 12; $n++) {
    $nums = [];
    for ($i = 0; $i < $n; $i++) $nums[] = ($i * 7 + $n * 3) % 21;
    $a = xorSumBacktrack($nums);
    if (xorSumBitmask($nums) !== $a || subsetXORSum($nums) !== $a) $agree = false;
}
if ($agree) $ok++;
echo "$ok/" . (count($cases) + 1) . " ca đúng\n";
