<?php
// LeetCode 67: Add Binary. Chạy: php solution.php
declare(strict_types=1);
// BEGIN SOLUTION
// Cách 1: cộng bằng XOR và AND theo lượt, như Sum of Two Integers nhưng trên mảng bit.
// Mỗi lượt: tổng tạm = x XOR y, số nhớ = (x AND y) dịch sang trái một cột.
// Lặp tới khi hết số nhớ. Chuỗi số nhớ dài thì cần tới n lượt, mỗi lượt O(n).
function addBinaryRounds(string $a, string $b): string {
    $la = strlen($a);
    $lb = strlen($b);
    $size = max($la, $lb) + 1; // tổng dài thêm tối đa một bit
    // mảng bit đảo ngược: ô 0 là bit thấp nhất (ký tự cuối chuỗi)
    $x = array_fill(0, $size, 0);
    $y = array_fill(0, $size, 0);
    for ($i = 0; $i < $la; $i++) $x[$i] = (int) $a[$la - 1 - $i];
    for ($i = 0; $i < $lb; $i++) $y[$i] = (int) $b[$lb - 1 - $i];
    while (in_array(1, $y, true)) {
        $sum = array_fill(0, $size, 0);
        $carry = array_fill(0, $size, 0);
        for ($i = 0; $i < $size; $i++) {
            $sum[$i] = $x[$i] ^ $y[$i];
            if ($i + 1 < $size) $carry[$i + 1] = $x[$i] & $y[$i];
        }
        $x = $sum;
        $y = $carry;
    }
    $top = $size - 1;
    while ($top > 0 && $x[$top] === 0) $top--; // bỏ số 0 thừa ở đầu, giữ lại ít nhất "0"
    $out = '';
    for ($i = $top; $i >= 0; $i--) $out .= $x[$i];
    return $out;
}

// Cách 2: đặt tính cột. Đi từ cuối hai chuỗi, cộng hai chữ số và số nhớ,
// ghi bit thấp của tổng, mang bit cao sang cột kế. Một lượt O(max(m, n)).
function addBinary(string $a, string $b): string {
    $out = '';
    $i = strlen($a) - 1;
    $j = strlen($b) - 1;
    $carry = 0;
    while ($i >= 0 || $j >= 0 || $carry > 0) {
        $sum = $carry;
        if ($i >= 0) $sum += (int) $a[$i--]; // $a[$i] là chuỗi một ký tự, phải ép sang int
        if ($j >= 0) $sum += (int) $b[$j--];
        $out .= ($sum & 1) ? '1' : '0';
        $carry = $sum >> 1;
    }
    return strrev($out);
}
// END SOLUTION

// ---- kiểm tra
$ones70 = str_repeat('1', 70);
$cases = [
    ['0', '0', '0'],
    ['1', '1', '10'],
    ['110', '11', '1001'],
    ['1', '111', '1000'],
    ['1111', '1111', '11110'],
    ['100', '1', '101'],
    ['0', '1011', '1011'],
    [$ones70, '1', '1' . str_repeat('0', 70)], // 71 bit: vượt mọi kiểu số nguyên 64 bit
];
$ok = 0;
foreach ($cases as [$a, $b, $expected]) {
    $r = addBinaryRounds($a, $b);
    $c = addBinary($a, $b);
    if ($r === $expected && $c === $expected) $ok++;
    else echo "sai ở $a + $b: $r $c\n";
}
// Ca 9: 300 cặp ngẫu nhiên dài tới 80 bit (bộ sinh Park-Miller cố định), hai cách khớp nhau.
$seed = 2024;
function rnd(int $m): int {
    global $seed;
    $seed = $seed * 48271 % 2147483647;
    return $seed % $m;
}
function randomBinary(): string {
    $length = 1 + rnd(80);
    if ($length === 1) return (string) rnd(2);
    $s = '1'; // không có số 0 ở đầu
    for ($k = 1; $k < $length; $k++) $s .= (string) rnd(2);
    return $s;
}
$agree = true;
for ($t = 0; $t < 300; $t++) {
    $a = randomBinary();
    $b = randomBinary();
    if (addBinaryRounds($a, $b) !== addBinary($a, $b)) {
        $agree = false;
        echo "lệch ở $a + $b\n";
    }
}
if ($agree) $ok++;
echo $ok . '/' . (count($cases) + 1) . " ca đúng\n";
