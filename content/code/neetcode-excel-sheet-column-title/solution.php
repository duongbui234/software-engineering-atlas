<?php
// LeetCode 168: Excel Sheet Column Title. Chạy: php solution.php
// BEGIN SOLUTION
// Cách 1: đếm như đồng hồ công-tơ-mét. Bắt đầu ở "A", tăng tên cột n − 1 lần.
// Mỗi lần tăng: chữ cuối khác Z thì lên một chữ; là Z thì về A và nhớ sang trái.
function convertToTitleCount(int $n): string {
    $s = [0]; // 0 là A, 25 là Z
    for ($step = 1; $step < $n; $step++) {
        $i = count($s) - 1;
        while ($i >= 0 && $s[$i] === 25) {
            $s[$i] = 0;
            $i--;
        }
        if ($i < 0) array_unshift($s, 0); // ZZ…Z → AA…A, thêm một chữ ở đầu
        else $s[$i]++;
    }
    return implode('', array_map(fn($d) => chr(65 + $d), $s));
}

// Cách 2: hệ cơ số 26 không có chữ số 0 (chữ số từ 1 tới 26).
// Trừ 1 trước khi lấy dư để đưa chữ số về 0..25, rồi chia 26.
function convertToTitle(int $n): string {
    $out = '';
    while ($n > 0) {
        $n--; // Z là 26: (26 − 1) % 26 = 25 → "Z", và intdiv(25, 26) = 0, dừng
        $out = chr(65 + $n % 26) . $out;
        $n = intdiv($n, 26); // $n / 26 cho số thực, vòng lặp sẽ không dừng đúng lúc
    }
    return $out;
}

// Chiều ngược (LeetCode 171), dùng để kiểm tra khứ hồi.
function titleToNumber(string $title): int {
    $n = 0;
    foreach (str_split($title) as $ch) $n = $n * 26 + (ord($ch) - 64);
    return $n;
}
// END SOLUTION

// ---- kiểm tra
$cases = [
    [1, "A"],
    [26, "Z"],
    [27, "AA"],
    [28, "AB"],
    [52, "AZ"],
    [701, "ZY"],
    [702, "ZZ"],
    [703, "AAA"],
    [18278, "ZZZ"],
    [2147483647, "FXSHRXW"],
];
$ok = 0;
foreach ($cases as [$n, $expected]) {
    $got = convertToTitle($n);
    $cnt = $n <= 20000 ? convertToTitleCount($n) : $got; // cách 1 quá chậm với n lớn
    if ($got === $expected && $cnt === $expected) $ok++;
    else echo "sai ở $n: $got $cnt\n";
}
// Ca 11: với n = 1..5000, cách 1 và cách 2 cho cùng tên cột.
$agree = true;
for ($n = 1; $n <= 5000; $n++) {
    if (convertToTitleCount($n) !== convertToTitle($n)) { $agree = false; echo "lệch ở $n\n"; }
}
if ($agree) $ok++;
// Ca 12: 300 số ngẫu nhiên (bộ sinh Park-Miller cố định), đổi đi rồi đổi về.
$seed = 2024;
function rnd(int $m): int {
    global $seed;
    $seed = $seed * 48271 % 2147483647;
    return $seed % $m;
}
$roundTrip = true;
for ($t = 0; $t < 300; $t++) {
    $n = 1 + rnd(2147483647);
    if (titleToNumber(convertToTitle($n)) !== $n) { $roundTrip = false; echo "khứ hồi sai ở $n\n"; }
}
if ($roundTrip) $ok++;
printf("%d/%d ca đúng\n", $ok, count($cases) + 2);
