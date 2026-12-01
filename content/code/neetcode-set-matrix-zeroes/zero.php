<?php
// Set Matrix Zeroes (LeetCode 73): vét cạn O(mn·(m+n)), cờ hàng/cột O(m+n), marker hàng 0/cột 0 O(1)
// Quy ước: nếu matrix[i][j] == 0 thì cả hàng i và cả cột j phải hoá 0, làm tại chỗ (in place)
// Chạy: php -d xdebug.mode=off zero.php

// Mảng PHP truyền vào hàm theo giá trị (copy-on-write), nên không cần hàm clone riêng như Go/Java.
function cloneMat(array $m): array { return $m; }

// Vét cạn: dò lại cả hàng và cột của ma trận GỐC cho từng ô. O(mn·(m+n)) thời gian, O(mn) bộ nhớ cho bản sao để đọc.
function zeroesBrute(array $matrix): array {
    $src = $matrix;
    $m = count($src);
    $n = count($src[0]);
    $out = $src;
    for ($i = 0; $i < $m; $i++) {
        for ($j = 0; $j < $n; $j++) {
            $zero = false;
            for ($k = 0; $k < $n && !$zero; $k++) if ($src[$i][$k] === 0) $zero = true;
            for ($k = 0; $k < $m && !$zero; $k++) if ($src[$k][$j] === 0) $zero = true;
            if ($zero) $out[$i][$j] = 0;
        }
    }
    return $out;
}

// Cờ hàng/cột: quét lượt 1 ghi nhớ hàng/cột nào có 0, quét lượt 2 áp dụng. O(mn) thời gian, O(m + n) bộ nhớ.
function zeroesFlags(array $matrix): array {
    $m = count($matrix);
    $n = count($matrix[0]);
    $zeroRow = array_fill(0, $m, false);
    $zeroCol = array_fill(0, $n, false);
    for ($i = 0; $i < $m; $i++)
        for ($j = 0; $j < $n; $j++)
            if ($matrix[$i][$j] === 0) { $zeroRow[$i] = true; $zeroCol[$j] = true; }
    for ($i = 0; $i < $m; $i++)
        for ($j = 0; $j < $n; $j++)
            if ($zeroRow[$i] || $zeroCol[$j]) $matrix[$i][$j] = 0;
    return $matrix;
}

// Cách chính: dùng hàng 0 và cột 0 của chính ma trận làm nơi ghi dấu, O(1) bộ nhớ phụ.
// - Chụp $firstRowZero trước khi hàng 0 bị ghi đè.
// - Chỉ quét từ hàng 1 để ghi dấu (hàng 0 không phải nguồn đánh dấu, chỉ là nơi chứa dấu cho các cột).
// - Ô (0,0) cuối cùng mang nghĩa "cột 0 có cần hoá 0 không", KHÔNG mang nghĩa "hàng 0 có 0 không" — hai việc đó
//   phải tách bằng firstRowZero, nếu không cột 0 sẽ bị hoá 0 sai khi chỉ hàng 0 có số 0 (xem Hiểu lầm và bẫy).
function setZeroes(array $matrix): array {
    $m = count($matrix);
    $n = count($matrix[0]);
    $firstRowZero = false;
    for ($j = 0; $j < $n; $j++) if ($matrix[0][$j] === 0) $firstRowZero = true;
    for ($i = 1; $i < $m; $i++)
        for ($j = 0; $j < $n; $j++)
            if ($matrix[$i][$j] === 0) { $matrix[$i][0] = 0; $matrix[0][$j] = 0; } // j = 0: tự ghi dấu cột 0 vào góc (0,0)
    for ($i = 1; $i < $m; $i++)
        for ($j = 1; $j < $n; $j++)
            if ($matrix[$i][0] === 0 || $matrix[0][$j] === 0) $matrix[$i][$j] = 0;
    if ($matrix[0][0] === 0) for ($i = 0; $i < $m; $i++) $matrix[$i][0] = 0; // góc (0,0) báo cột 0 cần hoá 0
    if ($firstRowZero) for ($j = 0; $j < $n; $j++) $matrix[0][$j] = 0;
    return $matrix;
}

// Bản sai thường gặp: quét một lượt, hễ gặp 0 thì HOÁ 0 NGAY cả hàng cả cột. Số 0 mới tạo ra lại bị coi là 0 "gốc"
// ở các bước sau trong CÙNG lượt quét, nên lan rộng hơn đáp án đúng.
function zeroesNaiveBug(array $matrix): array {
    $m = count($matrix);
    $n = count($matrix[0]);
    for ($i = 0; $i < $m; $i++)
        for ($j = 0; $j < $n; $j++)
            if ($matrix[$i][$j] === 0) {
                for ($k = 0; $k < $n; $k++) $matrix[$i][$k] = 0;
                for ($k = 0; $k < $m; $k++) $matrix[$k][$j] = 0;
            }
    return $matrix;
}

$cases = [
    [[[0]], [[0]]],
    [[[5]], [[5]]],
    [[[1, 0, 3]], [[0, 0, 0]]],
    [[[1], [0], [3]], [[0], [0], [0]]],
    [[[0, 2, 3], [4, 5, 6], [7, 8, 9]], [[0, 0, 0], [0, 5, 6], [0, 8, 9]]],
    [[[1, 2], [3, 4]], [[1, 2], [3, 4]]],
    [[[0, 0], [0, 0]], [[0, 0], [0, 0]]],
    [[[1, 2, 3, 4], [5, 0, 7, 8]], [[1, 0, 3, 4], [0, 0, 0, 0]]],
    [[[-1, 0, -3], [4, 5, 6]], [[0, 0, 0], [4, 0, 6]]],
    [[[1, 2, 3], [4, 5, 6], [7, 8, 0]], [[1, 2, 0], [4, 5, 0], [0, 0, 0]]],
    [[[1, 0, 1], [1, 1, 1], [1, 1, 1]], [[0, 0, 0], [1, 0, 1], [1, 0, 1]]],
    [[[1, 1, 1], [0, 1, 1], [1, 1, 1]], [[0, 1, 1], [0, 0, 0], [0, 1, 1]]],
];
$ok = 0;
foreach ($cases as [$input, $want]) {
    $brute = zeroesBrute($input);
    $flags = zeroesFlags($input);
    $opt = setZeroes($input);
    if ($brute === $want && $flags === $want && $opt === $want) $ok++;
    else echo "sai ở " . json_encode($input) . "\n";
}
echo "$ok/" . count($cases) . " ca đúng\n";

// Đối chiếu vét cạn: mọi ma trận nhị phân (0/1) với m, n từ 1 đến 4
$total = 0; $good = 0; $wrongNaive = 0;
for ($m = 1; $m <= 4; $m++) {
    for ($n = 1; $n <= 4; $n++) {
        $cells = $m * $n;
        for ($mask = 0; $mask < (1 << $cells); $mask++) {
            $mat = [];
            for ($i = 0; $i < $m; $i++) {
                $row = [];
                for ($j = 0; $j < $n; $j++) $row[] = ($mask >> ($i * $n + $j)) & 1;
                $mat[] = $row;
            }
            $total++;
            $ref = zeroesBrute($mat);
            $flags = zeroesFlags($mat);
            $opt = setZeroes($mat);
            if ($flags === $ref && $opt === $ref) $good++;
            $naive = zeroesNaiveBug($mat);
            if ($naive !== $ref) $wrongNaive++;
        }
    }
}
echo "$good/$total ca đúng (đối chiếu vét cạn)\n";
echo "Quét một lượt, hoá 0 ngay khi gặp: sai $wrongNaive/$total ca\n";

// Đo: m = n = 200 (biên trên của đề), rắc 0 theo công thức cố định
$M = 200; $N = 200;
$big = [];
for ($i = 0; $i < $M; $i++) {
    $row = [];
    for ($j = 0; $j < $N; $j++) $row[] = ($i * 37 + $j * 11) % 23 === 0 ? 0 : $i * $N + $j + 1;
    $big[] = $row;
}
$t0 = microtime(true);
$rb = zeroesBrute($big);
$bruteMs = (microtime(true) - $t0) * 1000;
$t0 = microtime(true);
$rf = zeroesFlags($big);
$flagsMs = (microtime(true) - $t0) * 1000;
$t0 = microtime(true);
$ro = setZeroes($big);
$optMs = (microtime(true) - $t0) * 1000;
$match = ($rb === $rf && $rf === $ro) ? "khớp" : "lệch";
printf("m = n = %d, ba cách %s: vét cạn %.2f ms, cờ hàng/cột %.2f ms, marker %.2f ms\n", $M, $match, $bruteMs, $flagsMs, $optMs);
