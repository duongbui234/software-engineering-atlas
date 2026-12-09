<?php
// LeetCode 41: First Missing Positive. Chạy: php solution.php
// BEGIN SOLUTION
// Cách 1: sắp xếp rồi đếm lên. `want` là số dương nhỏ nhất chưa gặp;
// gặp đúng `want` thì tăng, số trùng hoặc số khác thì bỏ qua.
function firstMissingSort(array $nums): int {
    sort($nums); // mảng PHP truyền theo giá trị, nên bản gốc bên ngoài không đổi
    $want = 1;
    foreach ($nums as $v) {
        if ($v === $want) $want++;
    }
    return $want;
}

// Cách 2: tập băm. Dùng khóa của mảng PHP làm tập, rồi hỏi 1, 2, 3… tới n + 1.
function firstMissingSet(array $nums): int {
    $seen = array_flip($nums);
    $want = 1;
    while (isset($seen[$want])) $want++;
    return $want;
}

// Cách 3: đặt mỗi số v vào ô v − 1 (cyclic sort), O(n) thời gian, O(1) bộ nhớ phụ.
// Điều kiện dừng phải so với ô đích, không so với chỉ số i: nếu ô đích đã giữ đúng v
// (số trùng) mà vẫn đổi chỗ thì vòng while quay mãi.
function firstMissingPositive(array $nums): int {
    $n = count($nums);
    for ($i = 0; $i < $n; $i++) {
        while ($nums[$i] >= 1 && $nums[$i] <= $n && $nums[$nums[$i] - 1] !== $nums[$i]) {
            $j = $nums[$i] - 1;
            [$nums[$i], $nums[$j]] = [$nums[$j], $nums[$i]];
        }
    }
    for ($i = 0; $i < $n; $i++) {
        if ($nums[$i] !== $i + 1) return $i + 1;
    }
    return $n + 1;
}

// Cách 4: đánh dấu bằng dấu âm. Đổi mọi số ngoài [1, n] thành n + 1,
// rồi với mỗi v trong [1, n], làm âm ô v − 1. Ô dương đầu tiên là số thiếu.
function firstMissingSign(array $nums): int {
    $n = count($nums);
    for ($i = 0; $i < $n; $i++) {
        if ($nums[$i] <= 0 || $nums[$i] > $n) $nums[$i] = $n + 1;
    }
    for ($i = 0; $i < $n; $i++) {
        $v = abs($nums[$i]);
        if ($v <= $n) $nums[$v - 1] = -abs($nums[$v - 1]);
    }
    for ($i = 0; $i < $n; $i++) {
        if ($nums[$i] > 0) return $i + 1;
    }
    return $n + 1;
}
// END SOLUTION

// ---- kiểm tra
$cases = [
    [[1, 2, 0], 3],
    [[3, 4, -1, 1], 2],
    [[7, 8, 9, 11, 12], 1],
    [[1], 2],
    [[2], 1],
    [[1, 1], 2],
    [[2, 2, 2, 1], 3],
    [[-5, -3, 0], 1],
    [[5, 4, 3, 2, 1], 6],
    [[2147483647, -2147483648, 1], 2],
];
$fns = ['firstMissingSort', 'firstMissingSet', 'firstMissingPositive', 'firstMissingSign'];
$ok = 0;
foreach ($cases as [$nums, $expected]) {
    $got = array_map(fn($f) => $f($nums), $fns);
    if (count(array_filter($got, fn($g) => $g === $expected)) === count($fns)) $ok++;
    else echo "sai ở " . json_encode($nums) . ": " . json_encode($got) . "\n";
}
// Ca 11: 500 mảng ngẫu nhiên (bộ sinh Park-Miller cố định), bốn cách khớp nhau.
$seed = 2024;
function rnd(int $m): int {
    global $seed;
    $seed = $seed * 48271 % 2147483647;
    return $seed % $m;
}
$agree = true;
for ($t = 0; $t < 500; $t++) {
    $n = 1 + rnd(12);
    $nums = [];
    for ($i = 0; $i < $n; $i++) $nums[] = rnd(16) - 3;
    $got = array_map(fn($f) => $f($nums), $fns);
    if (count(array_unique($got)) !== 1) {
        $agree = false;
        echo "lệch ở " . json_encode($nums) . "\n";
    }
}
if ($agree) $ok++;
echo "$ok/" . (count($cases) + 1) . " ca đúng\n";
