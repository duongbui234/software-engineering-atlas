<?php
// Insert Interval (LeetCode 57): thêm rồi sắp lại, quét một lượt ba pha, tìm nhị phân cửa sổ chồng
// Chạy: php -d xdebug.mode=off insert.php
// Quy ước: khoảng đóng [start, end]; hai khoảng chồng nhau khi có chung ít nhất một điểm

$cmp = 0;
$copy = 0;

// Cách 1: thêm khoảng mới vào cuối, sắp lại theo đầu trái, rồi gộp như Merge Intervals
function insertResort(array $intervals, array $nw): array {
    $all = $intervals; // mảng PHP chép theo giá trị: không sửa mảng của người gọi
    $all[] = $nw;
    usort($all, function ($a, $b) {
        global $cmp;
        $cmp++;
        return $a[0] <=> $b[0];
    });
    $out = [];
    foreach ($all as [$s, $e]) {
        $k = count($out) - 1;
        if ($k >= 0 && $s <= $out[$k][1]) $out[$k][1] = max($out[$k][1], $e); // chạm một điểm cũng là chồng
        else $out[] = [$s, $e];
    }
    return $out;
}

// Cách chính: một lượt, ba pha (trước, chồng, sau)
function insertScan(array $intervals, array $nw): array {
    global $cmp;
    $out = [];
    $n = count($intervals);
    $i = 0;
    [$s, $e] = $nw;
    // Pha 1: kết thúc trước khi khoảng mới bắt đầu, không chạm: chép nguyên
    while ($i < $n && $intervals[$i][1] < $s) {
        $out[] = $intervals[$i];
        $i++;
        $cmp++;
    }
    // Pha 2: bắt đầu không muộn hơn e, tức có chung điểm: nuốt vào bằng min/max
    while ($i < $n && $intervals[$i][0] <= $e) {
        $s = min($s, $intervals[$i][0]);
        $e = max($e, $intervals[$i][1]);
        $i++;
        $cmp++;
    }
    $out[] = [$s, $e];
    // Pha 3: bắt đầu sau e, nằm hẳn bên phải: chép nguyên
    while ($i < $n) {
        $out[] = $intervals[$i];
        $i++;
        $cmp++;
    }
    return $out;
}

// Cách 3: tìm nhị phân hai mép cửa sổ chồng; vẫn O(n) vì phải chép phần còn lại ra mảng mới
function insertBinary(array $intervals, array $nw): array {
    global $cmp, $copy;
    $n = count($intervals);
    // left: khoảng đầu tiên có end >= start mới (end tăng dần vì các khoảng rời nhau và đã sắp)
    $lo = 0;
    $hi = $n;
    while ($lo < $hi) {
        $mid = intdiv($lo + $hi, 2);
        $cmp++;
        if ($intervals[$mid][1] < $nw[0]) $lo = $mid + 1;
        else $hi = $mid;
    }
    $left = $lo;
    // right: khoảng đầu tiên có start > end mới
    $hi = $n;
    while ($lo < $hi) {
        $mid = intdiv($lo + $hi, 2);
        $cmp++;
        if ($intervals[$mid][0] <= $nw[1]) $lo = $mid + 1;
        else $hi = $mid;
    }
    $right = $lo;
    [$s, $e] = $nw;
    if ($left < $right) {
        $s = min($s, $intervals[$left][0]);
        $e = max($e, $intervals[$right - 1][1]);
    }
    $out = array_merge(array_slice($intervals, 0, $left), [[$s, $e]], array_slice($intervals, $right));
    $copy += $n - ($right - $left);
    return $out;
}

// Bản sai: so sánh chặt ở cả hai pha, nên hai khoảng chỉ chạm nhau một điểm không được gộp
function insertStrict(array $intervals, array $nw): array {
    $out = [];
    $n = count($intervals);
    $i = 0;
    [$s, $e] = $nw;
    while ($i < $n && $intervals[$i][1] <= $s) $out[] = $intervals[$i++];
    while ($i < $n && $intervals[$i][0] < $e) {
        $s = min($s, $intervals[$i][0]);
        $e = max($e, $intervals[$i][1]);
        $i++;
    }
    $out[] = [$s, $e];
    while ($i < $n) $out[] = $intervals[$i++];
    return $out;
}

// Trọng tài: tô từng điểm trên trục số nhân đôi (ô 2x là điểm x, ô 2x+1 là đoạn giữa x và x+1)
function referee(array $intervals, array $nw): array {
    $all = $intervals;
    $all[] = $nw;
    $mx = 0;
    foreach ($all as [, $e]) $mx = max($mx, $e);
    $cov = array_fill(0, 2 * $mx + 2, false);
    foreach ($all as [$s, $e]) for ($x = 2 * $s; $x <= 2 * $e; $x++) $cov[$x] = true;
    $out = [];
    $len = count($cov);
    for ($x = 0; $x < $len; $x++) {
        if ($cov[$x] && ($x === 0 || !$cov[$x - 1])) {
            $y = $x;
            while ($cov[$y + 1]) $y++;
            $out[] = [intdiv($x, 2), intdiv($y, 2)];
        }
    }
    return $out;
}

function same(array $a, array $b): bool {
    return $a === $b;
}

$cases = [
    [[], [4, 7], [[4, 7]]], // danh sách rỗng
    [[[5, 6]], [1, 2], [[1, 2], [5, 6]]], // trước tất cả
    [[[1, 2]], [5, 6], [[1, 2], [5, 6]]], // sau tất cả
    [[[2, 3], [5, 6], [8, 9]], [1, 10], [[1, 10]]], // phủ tất cả
    [[[1, 3], [6, 8]], [3, 6], [[1, 8]]], // chạm đầu mút ở cả hai bên
    [[[1, 2], [7, 9]], [4, 5], [[1, 2], [4, 5], [7, 9]]], // lọt vào khe
    [[[1, 4], [6, 7], [9, 12]], [5, 10], [[1, 4], [5, 12]]], // nuốt hai khoảng
    [[[2, 5]], [3, 4], [[2, 5]]], // nằm gọn bên trong
    [[[1, 1], [3, 3]], [2, 2], [[1, 1], [2, 2], [3, 3]]], // số nguyên kề nhau vẫn không chồng
];
$ok = 0;
foreach ($cases as [$ivs, $nw, $want]) {
    $got = [insertResort($ivs, $nw), insertScan($ivs, $nw), insertBinary($ivs, $nw), referee($ivs, $nw)];
    $all = true;
    foreach ($got as $g) $all = $all && same($g, $want);
    if ($all) $ok++;
    else echo "sai ở " . json_encode($ivs) . " " . json_encode($nw) . " " . json_encode($got) . "\n";
}
echo "$ok/" . count($cases) . " ca đúng\n";

// Đối chiếu: 20000 bộ ngẫu nhiên (MINSTD, hạt giống 1, giống hệt ở cả bảy ngôn ngữ)
$seed = 1;
function rnd(int $m): int {
    global $seed;
    $seed = $seed * 48271 % 2147483647;
    return $seed % $m;
}
function gen(): array {
    $k = rnd(6);
    $ivs = [];
    $pos = rnd(3);
    for ($j = 0; $j < $k; $j++) {
        $s = $pos;
        $e = $s + rnd(3);
        $ivs[] = [$s, $e];
        $pos = $e + 1 + rnd(3);
    }
    $s = rnd(18);
    return [$ivs, [$s, $s + rnd(6)]];
}
$trials = 20000;
$good = 0;
$wrong = 0;
for ($t = 0; $t < $trials; $t++) {
    [$ivs, $nw] = gen();
    $want = referee($ivs, $nw);
    if (same(insertResort($ivs, $nw), $want) && same(insertScan($ivs, $nw), $want) && same(insertBinary($ivs, $nw), $want)) $good++;
    if (!same(insertStrict($ivs, $nw), $want)) $wrong++;
}
echo "$good/$trials ca đúng (đối chiếu trọng tài)\n";
echo "So sánh chặt (chạm một điểm không gộp): sai $wrong/$trials ca\n";

// Đo: n = 200000 khoảng [3i, 3i+1], khoảng mới phủ 40000 khoảng ở giữa
ini_set('memory_limit', '1G');
$n = 200000;
$big = [];
for ($i = 0; $i < $n; $i++) $big[] = [3 * $i, 3 * $i + 1];
$nw = [3 * 80000 + 2, 3 * 120000];
$cmp = 0;
$t0 = hrtime(true);
$r1 = insertResort($big, $nw);
$ms1 = (hrtime(true) - $t0) / 1e6;
$cmp1 = $cmp;
$cmp = 0;
$t0 = hrtime(true);
$r2 = insertScan($big, $nw);
$ms2 = (hrtime(true) - $t0) / 1e6;
$cmp2 = $cmp;
$cmp = 0;
$copy = 0;
$t0 = hrtime(true);
$r3 = insertBinary($big, $nw);
$ms3 = (hrtime(true) - $t0) / 1e6;
$match = same($r1, $r2) && same($r2, $r3) ? 'khớp' : 'lệch';
printf("n = %d, %d khoảng (%s): sắp lại %d lần so sánh (%.1f ms), một lượt %d bước (%.1f ms), nhị phân %d lần dò + %d lần chép (%.1f ms)\n",
    $n, count($r2), $match, $cmp1, $ms1, $cmp2, $ms2, $cmp, $copy, $ms3);
