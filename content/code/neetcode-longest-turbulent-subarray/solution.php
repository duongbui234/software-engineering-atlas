<?php
// LeetCode 978: Longest Turbulent Subarray. Chạy: php solution.php
declare(strict_types=1);

// BEGIN SOLUTION
// So sánh hai số bằng toán tử <=>: 1 nếu a > b, -1 nếu a < b, 0 nếu bằng.
function cmp(int $a, int $b): int {
    return $a <=> $b;
}

// Cách 1: vét cạn. Từ mỗi điểm đầu, kéo dài tới khi chiều so sánh không còn đổi dấu.
function bruteForce(array $arr): int {
    $n = count($arr);
    $best = 1;
    for ($i = 0; $i < $n; $i++) {
        for ($j = $i + 1; $j < $n; $j++) {
            $c = cmp($arr[$j], $arr[$j - 1]);
            if ($c === 0) break; // hai số bằng nhau thì không có chiều nào
            if ($j >= $i + 2 && $c === cmp($arr[$j - 1], $arr[$j - 2])) break; // cùng chiều với cặp trước
            $best = max($best, $j - $i + 1);
        }
    }
    return $best;
}

// Cách 2: hai bộ đếm. up = đoạn dài nhất kết thúc ở i với bước cuối đi lên, down = đi xuống.
function upDown(array $arr): int {
    $up = $down = $best = 1;
    for ($i = 1; $i < count($arr); $i++) {
        if ($arr[$i] > $arr[$i - 1]) {
            $up = $down + 1; // bước lên nối sau một đoạn kết thúc bằng bước xuống
            $down = 1;
        } elseif ($arr[$i] < $arr[$i - 1]) {
            $down = $up + 1;
            $up = 1;
        } else {
            $up = $down = 1; // bằng nhau: không đoạn nào vượt qua được chỗ này
        }
        $best = max($best, $up, $down);
    }
    return $best;
}

// Cách 3: cửa sổ khởi động lại. start là đầu đoạn đang sống; gãy thì dời start.
function maxTurbulenceSize(array $arr): int {
    $start = 0;
    $best = 1;
    for ($i = 1; $i < count($arr); $i++) {
        $c = cmp($arr[$i], $arr[$i - 1]);
        if ($c === 0) $start = $i; // gãy ở chính i: đoạn mới chỉ có arr[i]
        elseif ($i >= 2 && $c === cmp($arr[$i - 1], $arr[$i - 2])) $start = $i - 1; // cùng chiều: giữ cặp cuối
        $best = max($best, $i - $start + 1);
    }
    return $best;
}
// END SOLUTION

// ---- kiểm tra
$cases = [
    [[9, 4, 2, 10, 7, 8, 8, 1, 9], 5],
    [[4, 8, 12, 16], 2],
    [[100], 1],
    [[5, 5, 5], 1],
    [[2, 2, 1], 2],
    [[0, 1, 0, 1, 0, 1], 6],
    [[1000000000, 0, 1000000000, 0], 4],
];
$ok = 0;
foreach ($cases as [$arr, $expected]) {
    $got = [bruteForce($arr), upDown($arr), maxTurbulenceSize($arr)];
    if ($got === [$expected, $expected, $expected]) $ok++;
    else echo "sai ở [" . implode(',', $arr) . "]: " . implode(' ', $got) . "\n";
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
    $arr = [];
    for ($i = 0; $i < $n; $i++) $arr[] = $rand() % 4;
    $r = bruteForce($arr);
    if (upDown($arr) !== $r || maxTurbulenceSize($arr) !== $r) $agree = false;
}
if ($agree) $ok++;
echo $ok . "/" . (count($cases) + 1) . " ca đúng\n";
