<?php
// LeetCode 135: Candy. Chạy: php solution.php
declare(strict_types=1);
// BEGIN SOLUTION
// Cách 1: vét cạn. Bắt đầu mỗi em 1 kẹo, quét trái sang phải và sửa mọi chỗ sai
// cho tới khi một lượt quét không đổi gì. Mỗi lượt chỉ nâng lên mức tối thiểu.
function candyBrute(array $ratings): int {
    $n = count($ratings);
    $c = array_fill(0, $n, 1);
    $changed = true;
    while ($changed) {
        $changed = false;
        for ($i = 0; $i < $n; $i++) {
            if ($i > 0 && $ratings[$i] > $ratings[$i - 1] && $c[$i] <= $c[$i - 1]) {
                $c[$i] = $c[$i - 1] + 1;
                $changed = true;
            }
            if ($i < $n - 1 && $ratings[$i] > $ratings[$i + 1] && $c[$i] <= $c[$i + 1]) {
                $c[$i] = $c[$i + 1] + 1;
                $changed = true;
            }
        }
    }
    return array_sum($c);
}

// Cách 2: hai lượt. Lượt trái → phải lo luật với hàng xóm trái,
// lượt phải → trái lo luật với hàng xóm phải, giữ max của hai đòi hỏi.
function candy(array $ratings): int {
    $n = count($ratings);
    $c = array_fill(0, $n, 1);
    for ($i = 1; $i < $n; $i++) {
        if ($ratings[$i] > $ratings[$i - 1]) $c[$i] = $c[$i - 1] + 1;
    }
    for ($i = $n - 2; $i >= 0; $i--) {
        if ($ratings[$i] > $ratings[$i + 1]) $c[$i] = max($c[$i], $c[$i + 1] + 1);
    }
    return array_sum($c);
}

// Cách 3: một lượt, O(1) bộ nhớ. Đếm độ dài dốc lên (up) và dốc xuống (down);
// peak nhớ độ cao đỉnh, để biết khi nào dốc xuống dài tới mức phải nâng đỉnh.
function candyOnePass(array $ratings): int {
    $n = count($ratings);
    if ($n === 0) return 0;
    $total = 1; $up = 0; $down = 0; $peak = 0;
    for ($i = 1; $i < $n; $i++) {
        if ($ratings[$i] > $ratings[$i - 1]) {
            $up++; $peak = $up; $down = 0;
            $total += 1 + $up;
        } elseif ($ratings[$i] === $ratings[$i - 1]) {
            $up = 0; $down = 0; $peak = 0;
            $total += 1;
        } else {
            $up = 0; $down++;
            // cả dốc xuống được nâng thêm 1; đỉnh chỉ phải nâng khi down vượt peak
            $total += 1 + $down - ($peak >= $down ? 1 : 0);
        }
    }
    return $total;
}
// END SOLUTION

// ---- kiểm tra
$cases = [
    [[7], 1],
    [[2, 2], 2],
    [[1, 3, 2], 4],
    [[5, 4, 3, 2, 1], 15],
    [[1, 2, 3, 4, 5], 15],
    [[1, 3, 4, 5, 2], 11],
    [[4, 2, 6, 6, 1], 8],
    [[1, 6, 10, 8, 7, 3, 2], 18],
];
$ok = 0;
foreach ($cases as [$r, $expected]) {
    $got = [candyBrute($r), candy($r), candyOnePass($r)];
    if ($got === [$expected, $expected, $expected]) $ok++;
    else echo "sai ở [" . implode(',', $r) . "]: " . implode(' ', $got) . "\n";
}
// Ca 9: 300 mảng ngẫu nhiên (bộ sinh Park-Miller cố định), ba cách khớp nhau.
$seed = 2024;
function rnd(int $m): int {
    global $seed;
    $seed = $seed * 48271 % 2147483647;
    return $seed % $m;
}
$agree = true;
for ($t = 0; $t < 300; $t++) {
    $len = 1 + rnd(12);
    $r = [];
    for ($k = 0; $k < $len; $k++) $r[] = rnd(5);
    $a = candyBrute($r);
    if (candy($r) !== $a || candyOnePass($r) !== $a) {
        $agree = false;
        echo "lệch ở [" . implode(',', $r) . "]\n";
    }
}
if ($agree) $ok++;
echo "$ok/" . (count($cases) + 1) . " ca đúng\n";
