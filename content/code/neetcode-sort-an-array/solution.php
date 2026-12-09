<?php
// LeetCode 912: Sort an Array. Chạy: php -d xdebug.mode=off solution.php

// BEGIN SOLUTION
// Cách 1: merge sort. Chia đôi tới đoạn 1 phần tử, rồi trộn hai nửa đã sắp.
// Dùng chung một mảng phụ $buf cho mọi lần trộn: O(n) bộ nhớ phụ, ổn định.
function mergeSort(array $nums): array {
    $buf = $nums;
    mergeSortRange($nums, $buf, 0, count($nums));
    return $nums;
}

function mergeSortRange(array &$nums, array &$buf, int $lo, int $hi): void { // sắp nums[lo..hi)
    if ($hi - $lo < 2) return;
    $mid = intdiv($lo + $hi, 2);
    mergeSortRange($nums, $buf, $lo, $mid);
    mergeSortRange($nums, $buf, $mid, $hi);
    $i = $lo; $j = $mid; $k = $lo;
    while ($i < $mid && $j < $hi) $buf[$k++] = $nums[$i] <= $nums[$j] ? $nums[$i++] : $nums[$j++]; // <= giữ ổn định
    while ($i < $mid) $buf[$k++] = $nums[$i++];
    while ($j < $hi) $buf[$k++] = $nums[$j++];
    for ($k = $lo; $k < $hi; $k++) $nums[$k] = $buf[$k];
}

// Cách 2: heap sort. Dựng max-heap ngay trên mảng, rồi lần lượt đổi đỉnh (lớn nhất)
// về cuối và vun lại phần còn lại. O(n log n) trong mọi trường hợp, O(1) bộ nhớ phụ.
function heapSort(array $nums): array {
    $n = count($nums);
    for ($i = intdiv($n, 2) - 1; $i >= 0; $i--) siftDown($nums, $i, $n); // heapify O(n)
    for ($end = $n - 1; $end > 0; $end--) {
        [$nums[0], $nums[$end]] = [$nums[$end], $nums[0]];
        siftDown($nums, 0, $end);
    }
    return $nums;
}

function siftDown(array &$nums, int $i, int $size): void {
    while (true) {
        $l = 2 * $i + 1; $r = $l + 1; $big = $i;
        if ($l < $size && $nums[$l] > $nums[$big]) $big = $l;
        if ($r < $size && $nums[$r] > $nums[$big]) $big = $r;
        if ($big === $i) return;
        [$nums[$i], $nums[$big]] = [$nums[$big], $nums[$i]];
        $i = $big;
    }
}

// Cách 3: quicksort chốt ngẫu nhiên, phân hoạch ba phần (< chốt | = chốt | > chốt).
// Chốt ngẫu nhiên chặn input đã sắp; khúc "= chốt" chặn input toàn số trùng.
// Đệ quy vào khúc nhỏ, vòng lặp cho khúc lớn: ngăn xếp gọi sâu tối đa O(log n).
function quickSort(array $nums): array {
    quickSortRange($nums, 0, count($nums) - 1);
    return $nums;
}

function quickSortRange(array &$nums, int $lo, int $hi): void { // sắp nums[lo..hi]
    while ($lo < $hi) {
        $pivot = $nums[random_int($lo, $hi)];
        $lt = $lo; $i = $lo; $gt = $hi;
        while ($i <= $gt) {
            $x = $nums[$i];
            if ($x < $pivot) { $nums[$i] = $nums[$lt]; $nums[$lt] = $x; $lt++; $i++; }
            elseif ($x > $pivot) { $nums[$i] = $nums[$gt]; $nums[$gt] = $x; $gt--; } // i đứng yên: ô vừa đổi về chưa xét
            else $i++;
        }
        // [lo, lt) < chốt, [lt, gt] = chốt, (gt, hi] > chốt
        if ($lt - $lo < $hi - $gt) { quickSortRange($nums, $lo, $lt - 1); $lo = $gt + 1; }
        else { quickSortRange($nums, $gt + 1, $hi); $hi = $lt - 1; }
    }
}

// Cách 4: counting sort. Giá trị chỉ từ -50000 tới 50000, nên đếm số lần mỗi giá trị
// xuất hiện rồi ghi lại theo thứ tự. O(n + K) với K = 100001, không so sánh nào.
function countingSort(array $nums): array {
    $OFFSET = 50000;
    $count = array_fill(0, 2 * $OFFSET + 1, 0);
    foreach ($nums as $x) $count[$x + $OFFSET]++;
    $k = 0;
    foreach ($count as $v => $c) {
        for (; $c > 0; $c--) $nums[$k++] = $v - $OFFSET;
    }
    return $nums;
}
// END SOLUTION

$seed = 2024;
function rnd(int $m): int {
    global $seed;
    $seed = $seed * 48271 % 2147483647;
    return $seed % $m;
}

function allMatch(array $a): bool {
    $want = $a;
    sort($want);
    foreach (['mergeSort', 'heapSort', 'quickSort', 'countingSort'] as $f) {
        if ($f($a) !== $want) return false; // mảng được truyền theo giá trị: mỗi cách nhận bản sao
    }
    return true;
}

$cases = [
    [5, 2, 3, 1],
    [5, 1, 1, 2, 0, 0],
    [7],
    [3, 3, 3, 3, 3],
    [1, 2, 3, 4, 5, 6],
    [6, 5, 4, 3, 2, 1],
    [50000, -50000, 0, -1, 1, 50000, -50000],
    [2, 1],
];
$ok = 0;
foreach ($cases as $c) {
    if (allMatch($c)) $ok++;
    else echo "sai ở " . json_encode($c) . "\n";
}
// Ca 9: 300 mảng ngẫu nhiên (bộ sinh Park-Miller cố định), cả bốn cách khớp với sort().
$agree = true;
for ($t = 0; $t < 300; $t++) {
    $n = 1 + rnd(60);
    $range = 1 + rnd(100001);
    $a = [];
    for ($i = 0; $i < $n; $i++) $a[] = rnd($range) - intdiv($range, 2);
    if (!allMatch($a)) {
        $agree = false;
        echo "lệch ở " . json_encode($a) . "\n";
    }
}
if ($agree) $ok++;
echo $ok . "/" . (count($cases) + 1) . " ca đúng\n";
