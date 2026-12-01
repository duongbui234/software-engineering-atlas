<?php
// Spiral Matrix (LeetCode 54): ma trận m×n, không nhất thiết vuông, đi theo chiều kim đồng hồ
// Quy ước: hàng trên → cột phải → hàng dưới → cột trái, mỗi lần đi hết một cạnh thì co biên đó vào
// Chạy: php -d xdebug.mode=off spiral.php

// Trọng tài: mô phỏng bốn hướng phải/xuống/trái/lên bằng ma trận visited, đổi hướng khi ô kế tiếp
// ra ngoài biên hoặc đã đi qua. Cách viết độc lập với cách chính, dùng để đối chiếu.
function spiralOrderSim(array $matrix): array {
    $m = count($matrix);
    $n = count($matrix[0]);
    $visited = array_fill(0, $m, array_fill(0, $n, false));
    $dirs = [[0, 1], [1, 0], [0, -1], [-1, 0]]; // phải, xuống, trái, lên
    $res = [];
    $row = 0; $col = 0; $d = 0;
    for ($step = 0; $step < $m * $n; $step++) {
        $res[] = $matrix[$row][$col];
        $visited[$row][$col] = true;
        $nr = $row + $dirs[$d][0];
        $nc = $col + $dirs[$d][1];
        if ($nr < 0 || $nr >= $m || $nc < 0 || $nc >= $n || $visited[$nr][$nc]) {
            $d = ($d + 1) % 4;
        }
        $row += $dirs[$d][0];
        $col += $dirs[$d][1];
    }
    return $res;
}

// Cách chính: bốn biên top/bottom/left/right, không cần ma trận phụ nào
function spiralOrder(array $matrix): array {
    $res = [];
    $top = 0; $bottom = count($matrix) - 1;
    $left = 0; $right = count($matrix[0]) - 1;
    while ($top <= $bottom && $left <= $right) {
        for ($col = $left; $col <= $right; $col++) $res[] = $matrix[$top][$col];
        $top++;
        if ($top > $bottom) break; // ma trận chỉ còn 1 hàng: đừng đi lại hàng đó theo cột phải
        for ($row = $top; $row <= $bottom; $row++) $res[] = $matrix[$row][$right];
        $right--;
        if ($left > $right) break; // chỉ còn 1 cột: đừng đi lại theo hàng dưới
        for ($col = $right; $col >= $left; $col--) $res[] = $matrix[$bottom][$col];
        $bottom--;
        if ($top > $bottom) break;
        for ($row = $bottom; $row >= $top; $row--) $res[] = $matrix[$row][$left];
        $left++;
    }
    return $res;
}

// Sai lầm A: giả định ma trận vuông, lấy luôn số hàng làm số cột
function spiralOrderSquareBug(array $matrix): array {
    $res = [];
    $size = count($matrix); // BUG: bỏ qua số cột thật của matrix[0]
    $get = function ($r, $c) use ($matrix) {
        if ($r >= 0 && $r < count($matrix) && $c >= 0 && $c < count($matrix[$r])) return $matrix[$r][$c];
        return NAN;
    };
    $top = 0; $bottom = $size - 1;
    $left = 0; $right = $size - 1;
    while ($top <= $bottom && $left <= $right) {
        for ($col = $left; $col <= $right; $col++) $res[] = $get($top, $col);
        $top++;
        if ($top > $bottom) break;
        for ($row = $top; $row <= $bottom; $row++) $res[] = $get($row, $right);
        $right--;
        if ($left > $right) break;
        for ($col = $right; $col >= $left; $col--) $res[] = $get($bottom, $col);
        $bottom--;
        if ($top > $bottom) break;
        for ($row = $bottom; $row >= $top; $row--) $res[] = $get($row, $left);
        $left++;
    }
    return $res;
}

// Sai lầm B: thiếu hai lần kiểm tra biên giữa các cạnh
function spiralOrderNoCheckBug(array $matrix): array {
    $res = [];
    $top = 0; $bottom = count($matrix) - 1;
    $left = 0; $right = count($matrix[0]) - 1;
    while ($top <= $bottom && $left <= $right) {
        for ($col = $left; $col <= $right; $col++) $res[] = $matrix[$top][$col];
        $top++;
        for ($row = $top; $row <= $bottom; $row++) $res[] = $matrix[$row][$right];
        $right--;
        for ($col = $right; $col >= $left; $col--) $res[] = $matrix[$bottom][$col];
        $bottom--;
        for ($row = $bottom; $row >= $top; $row--) $res[] = $matrix[$row][$left];
        $left++;
    }
    return $res;
}

function eq(array $a, array $b): bool {
    if (count($a) !== count($b)) return false;
    foreach ($a as $i => $v) if ($v !== $b[$i]) return false;
    return true;
}

// so sánh có cho phép NaN (kết quả sai lầm A) với số nguyên: NaN !== bất cứ gì nên luôn lệch
function eqLoose(array $a, array $b): bool {
    if (count($a) !== count($b)) return false;
    foreach ($a as $i => $v) {
        if (is_float($v) && is_nan($v)) return false;
        if ($v != $b[$i]) return false;
    }
    return true;
}

function buildMatrix(int $m, int $n, int $v): array {
    $res = [];
    for ($i = 0; $i < $m; $i++) {
        $row = [];
        for ($j = 0; $j < $n; $j++) {
            $row[] = (($v * 97 + $m * 31 + $n * 19 + $i * 13 + $j * 7) % 201) - 100;
        }
        $res[] = $row;
    }
    return $res;
}

function main(): void {
    $hardCases = [
        [[[1, 2, 3], [4, 5, 6], [7, 8, 9]], [1, 2, 3, 6, 9, 8, 7, 4, 5]],
        [[[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]], [1, 2, 3, 4, 8, 12, 11, 10, 9, 5, 6, 7]],
        [[[7]], [7]],
        [[[1, 2, 3, 4, 5]], [1, 2, 3, 4, 5]],
        [[[1], [2], [3], [4]], [1, 2, 3, 4]],
        [[[1, 2], [3, 4]], [1, 2, 4, 3]],
        [[[1, 2, 3], [4, 5, 6]], [1, 2, 3, 6, 5, 4]],
        [[[1, 2], [3, 4], [5, 6]], [1, 2, 4, 6, 5, 3]],
        [[[-1, -2], [-3, -4]], [-1, -2, -4, -3]],
    ];
    $ok = 0;
    foreach ($hardCases as [$matrix, $expected]) {
        if (eq(spiralOrder($matrix), $expected)) $ok++;
    }
    echo "$ok/" . count($hardCases) . " ca đúng\n";

    $total = 0; $okMain = 0; $failSquare = 0; $failNoCheck = 0;
    for ($m = 1; $m <= 8; $m++) {
        for ($n = 1; $n <= 8; $n++) {
            for ($v = 0; $v < 3; $v++) {
                $matrix = buildMatrix($m, $n, $v);
                $total++;
                $ref = spiralOrderSim($matrix);
                if (eq(spiralOrder($matrix), $ref)) $okMain++;
                if (!eqLoose(spiralOrderSquareBug($matrix), $ref)) $failSquare++;
                if (!eq(spiralOrderNoCheckBug($matrix), $ref)) $failNoCheck++;
            }
        }
    }
    echo "$okMain/$total ca đúng (đối chiếu mô phỏng bốn hướng)\n";
    echo "Giả định ma trận vuông: sai $failSquare/$total ca\n";
    echo "Thiếu kiểm tra biên giữa các cạnh: sai $failNoCheck/$total ca\n";
}

main();
