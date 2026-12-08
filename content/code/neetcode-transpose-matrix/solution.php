<?php
// LeetCode 867: Transpose Matrix. Chạy: php solution.php
declare(strict_types=1);

// BEGIN SOLUTION
// Cách 1: ma trận mới n × m. Ô (i, j) của bản gốc sang ô (j, i) của bản mới.
function transpose(array $matrix): array {
    $m = count($matrix);
    $n = count($matrix[0]);
    $res = array_fill(0, $n, array_fill(0, $m, 0)); // mảng PHP chép theo giá trị, không dùng chung hàng
    for ($i = 0; $i < $m; $i++) {
        for ($j = 0; $j < $n; $j++) $res[$j][$i] = $matrix[$i][$j];
    }
    return $res;
}

// Cách 2: chỉ khi m = n. Tráo a[i][j] với a[j][i] ở nửa trên đường chéo, ngay trên bản gốc.
function transposeSquareInPlace(array &$a): void {
    $n = count($a);
    for ($i = 0; $i < $n; $i++) {
        for ($j = $i + 1; $j < $n; $j++) {
            [$a[$i][$j], $a[$j][$i]] = [$a[$j][$i], $a[$i][$j]];
        }
    }
}

// Cách 3: ma trận chữ nhật nằm phẳng trong một mảng (hàng nối hàng).
// Ô ở vị trí p = i·n + j phải sang vị trí j·m + i. Phép chuyển chỗ này tách thành
// các vòng; đi hết từng vòng, mỗi bước đặt phần tử đang cầm vào chỗ mới.
function transposeFlatInPlace(array &$buf, int $m, int $n): void {
    $size = $m * $n;
    $done = array_fill(0, $size, false);
    for ($start = 1; $start < $size - 1; $start++) { // ô đầu và ô cuối không đổi chỗ
        if ($done[$start]) continue;
        $p = $start;
        $carry = $buf[$start];
        do {
            $next = ($p % $n) * $m + intdiv($p, $n);
            [$buf[$next], $carry] = [$carry, $buf[$next]];
            $done[$next] = true;
            $p = $next;
        } while ($p !== $start);
    }
}
// END SOLUTION

// ---- kiểm tra
function allAgree(array $a, array $expected): bool {
    $m = count($a);
    $n = count($a[0]);
    if (transpose($a) !== $expected) return false;
    $buf = array_merge(...$a);
    transposeFlatInPlace($buf, $m, $n);
    if (array_chunk($buf, $m) !== $expected) return false;
    if ($m === $n) {
        $copy = $a; // gán mảng trong PHP là chép
        transposeSquareInPlace($copy);
        if ($copy !== $expected) return false;
    }
    return true;
}
$cases = [
    [[[1, 2, 3], [4, 5, 6]], [[1, 4], [2, 5], [3, 6]]],
    [[[1, 2], [3, 4]], [[1, 3], [2, 4]]],
    [[[7]], [[7]]],
    [[[1, 2, 3, 4]], [[1], [2], [3], [4]]],
    [[[1], [2], [3]], [[1, 2, 3]]],
    [[[-1000000000, 5], [0, 1000000000], [3, -3]], [[-1000000000, 0, 3], [5, 1000000000, -3]]],
    [[[1, 2, 3], [4, 5, 6], [7, 8, 9]], [[1, 4, 7], [2, 5, 8], [3, 6, 9]]],
];
$ok = 0;
foreach ($cases as [$a, $expected]) {
    if (allAgree($a, $expected)) $ok++;
    else echo "sai ở " . json_encode($a) . "\n";
}
// Ca 8: 200 ma trận ngẫu nhiên tới 7 × 7 (bộ sinh Park-Miller cố định):
// ba cách khớp với định nghĩa, và transpose hai lần trả lại bản gốc.
$seed = 2024;
function rnd(int $k): int {
    global $seed;
    $seed = $seed * 48271 % 2147483647;
    return $seed % $k;
}
$agree = true;
for ($t = 0; $t < 200; $t++) {
    $m = 1 + rnd(7);
    $n = 1 + rnd(7);
    $a = [];
    for ($i = 0; $i < $m; $i++) {
        $row = [];
        for ($j = 0; $j < $n; $j++) $row[] = rnd(100) - 50;
        $a[] = $row;
    }
    $expected = [];
    for ($j = 0; $j < $n; $j++) {
        $col = [];
        for ($i = 0; $i < $m; $i++) $col[] = $a[$i][$j];
        $expected[] = $col;
    }
    if (!allAgree($a, $expected) || transpose(transpose($a)) !== $a) {
        $agree = false;
        echo "lệch ở " . json_encode($a) . "\n";
    }
}
if ($agree) $ok++;
// Bẫy: array_map(null, ...$a) gặp ma trận một hàng thì trả lại đúng hàng đó, không xoay.
$trap = array_map(null, ...[[1, 2, 3, 4]]);
if ($trap !== [[1], [2], [3], [4]]) echo "array_map(null, ...) với một hàng cho " . json_encode($trap) . "\n";
echo "$ok/" . (count($cases) + 1) . " ca đúng\n";
