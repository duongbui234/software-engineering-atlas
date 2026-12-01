<?php
// Rotate Image (LeetCode 48): ma trận vuông n x n, xoay 90° theo chiều kim đồng hồ, tại chỗ
// Quy ước của đề: 1 <= n <= 20, -1000 <= matrix[i][j] <= 1000, không được cấp phát ma trận thứ hai
// Chạy: php -d xdebug.mode=off rotate.php

$swaps = 0;
$writes = 0;

// Cách chính: lật qua đường chéo chính (transpose, chỉ nửa trên tam giác), rồi đảo từng hàng — O(n²) thời gian, O(1) bộ nhớ phụ
// PHP truyền mảng theo giá trị, nên hàm nhận tham chiếu &$matrix mới sửa được ma trận của người gọi
function rotate(array &$matrix): void {
    global $swaps;
    $n = count($matrix);
    for ($i = 0; $i < $n; $i++) {
        for ($j = $i + 1; $j < $n; $j++) {
            [$matrix[$i][$j], $matrix[$j][$i]] = [$matrix[$j][$i], $matrix[$i][$j]]; // tráo a[i][j] và a[j][i], chỉ nửa tam giác trên
            $swaps++;
        }
    }
    for ($i = 0; $i < $n; $i++) {
        $lo = 0;
        $hi = $n - 1;
        while ($lo < $hi) {
            [$matrix[$i][$lo], $matrix[$i][$hi]] = [$matrix[$i][$hi], $matrix[$i][$lo]]; // đảo hàng i
            $swaps++;
            $lo++;
            $hi--;
        }
    }
}

// Vét cạn: dựng ma trận mới theo new[j][n-1-i] = old[i][j], rồi copy lại vào matrix — O(n²) thời gian, O(n²) bộ nhớ phụ
function rotateBrute(array &$matrix): void {
    global $writes;
    $n = count($matrix);
    $out = array_fill(0, $n, array_fill(0, $n, 0));
    for ($i = 0; $i < $n; $i++) {
        for ($j = 0; $j < $n; $j++) {
            $out[$j][$n - 1 - $i] = $matrix[$i][$j];
            $writes++;
        }
    }
    for ($i = 0; $i < $n; $i++) {
        for ($j = 0; $j < $n; $j++) {
            $matrix[$i][$j] = $out[$i][$j];
            $writes++;
        }
    }
}

// Bộ sinh ngẫu nhiên Park-Miller (MINSTD): cùng công thức ở cả bảy ngôn ngữ nên số ca đối chiếu ra giống nhau
class Rng {
    private int $state;

    public function __construct(int $seed) {
        $this->state = $seed;
    }

    public function next(): int {
        $this->state = ($this->state * 48271) % 2147483647;
        return $this->state;
    }

    public function range(int $lo, int $hi): int {
        $v = $this->next() / 2147483647;
        return $lo + (int) floor($v * ($hi - $lo + 1));
    }
}

function randomMat(Rng $rng, int $n): array {
    $m = [];
    for ($i = 0; $i < $n; $i++) {
        $row = [];
        for ($j = 0; $j < $n; $j++) $row[] = $rng->range(-1000, 1000);
        $m[] = $row;
    }
    return $m;
}

function cases(): array {
    return [
        [[[7]], [[7]]],
        [[[1, 2], [3, 4]], [[3, 1], [4, 2]]],
        [[[2, 4, 6], [8, 10, 12], [14, 16, 18]], [[14, 8, 2], [16, 10, 4], [18, 12, 6]]],
        [
            [[-5, 0, 3, 10], [2, -8, 7, 1], [9, 4, -1, 6], [0, 5, 8, -3]],
            [[0, 9, 2, -5], [5, 4, -8, 0], [8, -1, 7, 3], [-3, 6, 1, 10]],
        ],
        [[[1, 1], [1, 1]], [[1, 1], [1, 1]]],
        [
            [[-1000, 1, 2, 3, 4], [5, 6, 7, 8, 9], [10, 11, 12, 13, 14], [15, 16, 17, 18, 1000], [19, 20, 21, 22, 23]],
            [[19, 15, 10, 5, -1000], [20, 16, 11, 6, 1], [21, 17, 12, 7, 2], [22, 18, 13, 8, 3], [23, 1000, 14, 9, 4]],
        ],
    ];
}

function runCases(): array {
    $ok = 0;
    $total = 0;

    foreach (cases() as [$input, $expected]) {
        $total++;
        $m = $input;
        rotate($m);
        if ($m === $expected) $ok++;
    }

    // xoay 90° bốn lần phải quay lại đúng ma trận gốc (360°)
    $total++;
    $original = [[-5, 0, 3, 10], [2, -8, 7, 1], [9, 4, -1, 6], [0, 5, 8, -3]];
    $m = $original;
    for ($k = 0; $k < 4; $k++) rotate($m);
    if ($m === $original) $ok++;

    // cách chính và vét cạn phải khớp nhau trên một ma trận 6x6 không nằm trong các ca trên
    $total++;
    $m6 = [];
    for ($i = 0; $i < 6; $i++) {
        $row = [];
        for ($j = 0; $j < 6; $j++) $row[] = $i * 6 + $j - 18;
        $m6[] = $row;
    }
    $a = $m6;
    $b = $m6;
    rotate($a);
    rotateBrute($b);
    if ($a === $b) $ok++;

    return [$ok, $total];
}

function crossCheck(int $trials): array {
    $rng = new Rng(20261128);
    $ok = 0;
    for ($t = 0; $t < $trials; $t++) {
        $n = $rng->range(1, 8);
        $m = randomMat($rng, $n);
        $a = $m;
        $b = $m;
        rotate($a);
        rotateBrute($b);
        if ($a === $b) $ok++;
    }
    return [$ok, $trials];
}

function measure(int $n): array {
    global $swaps, $writes;
    $m = [];
    for ($i = 0; $i < $n; $i++) {
        $row = [];
        for ($j = 0; $j < $n; $j++) $row[] = ($i * $n + $j) % 2001 - 1000;
        $m[] = $row;
    }
    $a = $m;
    $b = $m;
    $swaps = 0;
    $writes = 0;
    rotate($a);
    $s = $swaps;
    rotateBrute($b);
    $w = $writes;
    if ($a !== $b) throw new AssertionError('rotate và rotateBrute lệch nhau ở phép đo');
    return [$s, $w, $n * $n];
}

[$ok, $total] = runCases();
echo "$ok/$total ca đúng\n";

[$okCross, $totalCross] = crossCheck(3000);
echo "$okCross/$totalCross ca đúng (đối chiếu vét cạn)\n";

[$s, $w, $cells] = measure(50);
echo "n = 50: tại chỗ $s phép tráo, bộ nhớ phụ 0 ô; vét cạn $w lần viết, bộ nhớ phụ $cells ô (ma trận mới)\n";
