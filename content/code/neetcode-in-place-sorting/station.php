<?php
// Ga ARR-08: sắp xếp và đổi chỗ tại chỗ. Bốn bài, mỗi bài chỉ dùng O(1) bộ nhớ phụ ngoài mảng đầu vào.
// Mảng PHP truyền theo giá trị (copy-on-write): muốn sửa tại chỗ phải nhận tham chiếu &$a.

function swapAt(array &$a, int $i, int $j): void
{
    [$a[$i], $a[$j]] = [$a[$j], $a[$i]];
}

// 75. Sort Colors (bài neo): [0, lo) là 0, [lo, mid) là 1, [mid, hi] chưa xét, (hi, n) là 2.
function sortColors(array &$a): void
{
    $lo = 0;
    $mid = 0;
    $hi = count($a) - 1;
    while ($mid <= $hi) {
        if ($a[$mid] === 0) {
            swapAt($a, $lo++, $mid++);
        } elseif ($a[$mid] === 1) {
            $mid++;
        } else {
            swapAt($a, $mid, $hi--); // không tăng mid: số vừa đổi về chưa được xét
        }
    }
}

function siftDown(array &$a, int $i, int $size): void
{
    while (true) {
        $big = $i;
        $l = 2 * $i + 1;
        $r = $l + 1;
        if ($l < $size && $a[$l] > $a[$big]) $big = $l;
        if ($r < $size && $a[$r] > $a[$big]) $big = $r;
        if ($big === $i) return;
        swapAt($a, $i, $big);
        $i = $big;
    }
}

// 912. Sort an Array: heap sort.
function sortArray(array $a): array
{
    $n = count($a);
    for ($i = intdiv($n, 2) - 1; $i >= 0; $i--) siftDown($a, $i, $n);
    for ($end = $n - 1; $end > 0; $end--) {
        swapAt($a, 0, $end);
        siftDown($a, 0, $end);
    }
    return $a;
}

// 41. First Missing Positive: giá trị v trong [1, n] thuộc về ô v − 1.
function firstMissingPositive(array $a): int
{
    $n = count($a);
    for ($i = 0; $i < $n; $i++) {
        while ($a[$i] >= 1 && $a[$i] <= $n && $a[$a[$i] - 1] !== $a[$i]) {
            swapAt($a, $i, $a[$i] - 1);
        }
    }
    for ($i = 0; $i < $n; $i++) {
        if ($a[$i] !== $i + 1) return $i + 1;
    }
    return $n + 1;
}

function reverseRange(array &$a, int $i, int $j): void
{
    while ($i < $j) swapAt($a, $i++, $j--);
}

// 189. Rotate Array: ba lần đảo.
function rotate(array &$a, int $k): void
{
    $n = count($a);
    $k %= $n;
    reverseRange($a, 0, $n - 1);
    reverseRange($a, 0, $k - 1);
    reverseRange($a, $k, $n - 1);
}

function colors(array $a): array
{
    sortColors($a);
    return $a;
}

function rot(array $a, int $k): array
{
    rotate($a, $k);
    return $a;
}

$cases = [
    [colors([2, 0, 2, 1, 1, 0]), [0, 0, 1, 1, 2, 2]],
    [colors([2, 0, 1]), [0, 1, 2]],
    [colors([0]), [0]],
    [colors([1, 1, 1]), [1, 1, 1]],
    [colors([2, 2, 0, 0]), [0, 0, 2, 2]],
    [sortArray([5, 2, 3, 1]), [1, 2, 3, 5]],
    [sortArray([5, 1, 1, 2, 0, 0]), [0, 0, 1, 1, 2, 5]],
    [sortArray([-3, 7, -3, 0]), [-3, -3, 0, 7]],
    [sortArray([1]), [1]],
    [firstMissingPositive([1, 2, 0]), 3],
    [firstMissingPositive([3, 4, -1, 1]), 2],
    [firstMissingPositive([7, 8, 9, 11, 12]), 1],
    [firstMissingPositive([1, 1]), 2],
    [firstMissingPositive([2, 1]), 3],
    [rot([1, 2, 3, 4, 5, 6, 7], 3), [5, 6, 7, 1, 2, 3, 4]],
    [rot([-1, -100, 3, 99], 2), [3, 99, -1, -100]],
    [rot([1, 2], 5), [2, 1]],
    [rot([1], 0), [1]],
];
$ok = 0;
foreach ($cases as [$got, $want]) {
    if ($got === $want) $ok++;
}
echo "$ok/" . count($cases) . " ca đúng\n";
