<?php
// LeetCode 75: Sort Colors. Chạy: php -d xdebug.mode=off solution.php

// BEGIN SOLUTION
// Cách 1: đếm rồi ghi lại (hai lượt). Lượt một đếm số 0, 1, 2; lượt hai ghi đè mảng
// theo thứ tự đó. O(n) thời gian, O(1) bộ nhớ phụ.
function sortColorsCounting(array &$nums): void {
    $count = [0, 0, 0];
    foreach ($nums as $x) $count[$x]++;
    $k = 0;
    for ($color = 0; $color < 3; $color++) {
        for ($c = 0; $c < $count[$color]; $c++) $nums[$k++] = $color;
    }
}

// Cách 2: cờ Hà Lan (một lượt). Bất biến của ba con trỏ:
//   nums[0..lo) toàn 0, nums[lo..i) toàn 1, nums[i..hi] chưa xét, nums(hi..n) toàn 2.
// Gặp 0: đổi về đầu khúc 1 rồi tiến cả lo và i. Gặp 2: đổi ra cuối, lùi hi,
// KHÔNG tiến i vì ô vừa đổi về chưa xét. Gặp 1: chỉ tiến i.
// Tham số phải là &$nums: không có & thì PHP sửa một bản sao, mảng gốc giữ nguyên.
function sortColors(array &$nums): void {
    $lo = 0; $i = 0; $hi = count($nums) - 1;
    while ($i <= $hi) {
        if ($nums[$i] === 0) {
            [$nums[$lo], $nums[$i]] = [$nums[$i], $nums[$lo]];
            $lo++;
            $i++;
        } elseif ($nums[$i] === 2) {
            [$nums[$i], $nums[$hi]] = [$nums[$hi], $nums[$i]];
            $hi--;
        } else {
            $i++;
        }
    }
}
// END SOLUTION

// bản sai để minh họa bẫy: tiến i cả sau khi đổi với hi
function sortColorsBuggy(array &$nums): void {
    $lo = 0; $i = 0; $hi = count($nums) - 1;
    while ($i <= $hi) {
        if ($nums[$i] === 0) { [$nums[$lo], $nums[$i]] = [$nums[$i], $nums[$lo]]; $lo++; }
        elseif ($nums[$i] === 2) { [$nums[$i], $nums[$hi]] = [$nums[$hi], $nums[$i]]; $hi--; }
        $i++;
    }
}

$seed = 2024;
function rnd(int $m): int {
    global $seed;
    $seed = $seed * 48271 % 2147483647;
    return $seed % $m;
}

function check(array $c): bool {
    $want = $c;
    sort($want);
    foreach (['sortColorsCounting', 'sortColors'] as $f) {
        $a = $c;
        $f($a);
        if ($a !== $want) return false;
    }
    return true;
}

$cases = [
    [2, 0, 2, 1, 1, 0],
    [2, 0, 1],
    [0],
    [1],
    [2, 2, 2],
    [0, 0, 1, 1, 2, 2],
    [2, 1, 0],
    [1, 2, 0],
];
$ok = 0;
foreach ($cases as $c) {
    if (check($c)) $ok++;
    else echo "sai ở " . json_encode($c) . "\n";
}
// Ca 9: 300 mảng ngẫu nhiên dài 1..300 (bộ sinh Park-Miller cố định).
$agree = true;
for ($t = 0; $t < 300; $t++) {
    $n = 1 + rnd(300);
    $a = [];
    for ($i = 0; $i < $n; $i++) $a[] = rnd(3);
    if (!check($a)) {
        $agree = false;
        echo "lệch ở " . json_encode($a) . "\n";
    }
}
if ($agree) $ok++;
// Ca 10: bản sai cho [1, 0, 2] với [1, 2, 0], đúng như phân tích ở trang bài.
$trap = [1, 2, 0];
sortColorsBuggy($trap);
echo "bản tiến i sau khi đổi với hi: [1, 2, 0] thành " . json_encode($trap) . "\n";
if ($trap === [1, 0, 2]) $ok++;
echo $ok . "/" . (count($cases) + 2) . " ca đúng\n";
