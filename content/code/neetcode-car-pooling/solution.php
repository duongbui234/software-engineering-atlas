<?php
// LeetCode 1094: Car Pooling. Chạy: php solution.php
declare(strict_types=1);

// BEGIN SOLUTION
// Cách 1: vét cạn. Ở mỗi cây số từ 0 tới điểm xa nhất, cộng số khách của mọi chuyến
// đang ngồi trên xe (from ≤ km < to). Khách xuống ở `to` nên không tính ở cây số đó.
function carPoolingBrute(array $trips, int $capacity): bool {
    $far = max(array_column($trips, 2));
    for ($km = 0; $km < $far; $km++) {
        $load = 0;
        foreach ($trips as [$p, $from, $to]) {
            if ($from <= $km && $km < $to) $load += $p;
        }
        if ($load > $capacity) return false;
    }
    return true;
}

// Cách 2: đường quét. Mỗi chuyến thành hai sự kiện (from, +p) và (to, −p),
// sắp theo (vị trí, thay đổi) để ở cùng vị trí khách xuống trước, khách lên sau.
function carPoolingSweep(array $trips, int $capacity): bool {
    $events = [];
    foreach ($trips as [$p, $from, $to]) {
        $events[] = [$from, $p];
        $events[] = [$to, -$p];
    }
    // toán tử <=> trên hai mảng so từng phần tử theo thứ tự: vị trí trước, thay đổi sau
    usort($events, fn($a, $b) => $a <=> $b);
    $load = 0;
    foreach ($events as [, $delta]) {
        $load += $delta;
        if ($load > $capacity) return false;
    }
    return true;
}

// Cách 3: mảng hiệu. Vị trí chỉ từ 0 tới 1000, nên ghi +p ở from, −p ở to,
// rồi cộng dồn từ trái sang: tổng dồn ở km chính là số khách đang ngồi.
function carPooling(array $trips, int $capacity): bool {
    $diff = array_fill(0, 1001, 0);
    foreach ($trips as [$p, $from, $to]) {
        $diff[$from] += $p;
        $diff[$to] -= $p;
    }
    $load = 0;
    foreach ($diff as $d) {
        $load += $d;
        if ($load > $capacity) return false;
    }
    return true;
}
// END SOLUTION

// ---- kiểm tra
$cases = [
    [[[2, 1, 5], [3, 5, 7]], 3, true],
    [[[2, 1, 5], [3, 4, 7]], 4, false],
    [[[2, 1, 5], [3, 4, 7]], 5, true],
    [[[5, 0, 1000]], 5, true],
    [[[5, 0, 1000]], 4, false],
    [[[3, 2, 7], [3, 7, 9], [8, 3, 9]], 11, true],
    [[[9, 0, 1], [3, 3, 7]], 4, false],
    [[[1, 1, 2], [1, 1, 2], [1, 1, 2]], 3, true],
    [[[1, 1, 2], [1, 1, 2], [1, 1, 2]], 2, false],
];
$ok = 0;
foreach ($cases as [$trips, $cap, $expected]) {
    $got = [carPoolingBrute($trips, $cap), carPoolingSweep($trips, $cap), carPooling($trips, $cap)];
    if ($got === [$expected, $expected, $expected]) $ok++;
    else echo "sai ở " . json_encode($trips) . ", cap=$cap\n";
}
// Ca 10: 300 bộ chuyến ngẫu nhiên (bộ sinh Park-Miller cố định), ba cách khớp nhau.
$seed = 2024;
function rnd(int $m): int {
    global $seed;
    $seed = $seed * 48271 % 2147483647;
    return $seed % $m;
}
$agree = true;
for ($t = 0; $t < 300; $t++) {
    $k = 1 + rnd(6);
    $trips = [];
    for ($i = 0; $i < $k; $i++) {
        $from = rnd(20);
        $p = 1 + rnd(5);
        $trips[] = [$p, $from, $from + 1 + rnd(10)];
    }
    $cap = 1 + rnd(12);
    $a = carPoolingBrute($trips, $cap);
    if (carPoolingSweep($trips, $cap) !== $a || carPooling($trips, $cap) !== $a) {
        $agree = false;
        echo "lệch ở " . json_encode($trips) . ", cap=$cap\n";
    }
}
if ($agree) $ok++;
echo "$ok/" . (count($cases) + 1) . " ca đúng\n";
