<?php
// LeetCode 1071: Greatest Common Divisor of Strings. Chạy: php solution.php
// BEGIN SOLUTION
// Cách 1: vét cạn. Thử mọi độ dài k từ lớn tới nhỏ. k phải chia hết cả hai độ dài,
// và lặp tiền tố dài k đúng số lần phải dựng lại được cả hai chuỗi.
function gcdOfStringsBrute(string $str1, string $str2): string {
    $m = strlen($str1);
    $n = strlen($str2);
    for ($k = min($m, $n); $k >= 1; $k--) {
        if ($m % $k !== 0 || $n % $k !== 0) continue;
        $base = substr($str1, 0, $k);
        if (str_repeat($base, intdiv($m, $k)) === $str1 && str_repeat($base, intdiv($n, $k)) === $str2) return $base;
    }
    return "";
}

// Cách 2: Euclid trên chuỗi. Chuỗi dài phải bắt đầu bằng chuỗi ngắn;
// cắt bỏ phần đầu đó rồi lặp lại, giống thay (a, b) bằng (a − b, b).
function gcdOfStringsEuclid(string $str1, string $str2): string {
    $a = $str1;
    $b = $str2;
    while ($a !== "" && $b !== "") {
        if (strlen($a) < strlen($b)) [$a, $b] = [$b, $a];
        if (!str_starts_with($a, $b)) return "";
        $a = substr($a, strlen($b));
    }
    return $a !== "" ? $a : $b; // so với "" chứ không viết if ($a): chuỗi "0" bị coi là false
}

// Cách 3: hai chuỗi có ước chung khi và chỉ khi ghép hai chiều cho cùng kết quả.
// Khi đó ước lớn nhất là tiền tố dài gcd(độ dài 1, độ dài 2).
function gcdOfStrings(string $str1, string $str2): string {
    if ($str1 . $str2 !== $str2 . $str1) return "";
    $x = strlen($str1);
    $y = strlen($str2);
    while ($y !== 0) [$x, $y] = [$y, $x % $y];
    return substr($str1, 0, $x);
}
// END SOLUTION

// ---- kiểm tra
$cases = [
    ["ABCABC", "ABC", "ABC"],
    ["ABABAB", "ABAB", "AB"],
    ["LEET", "CODE", ""],
    ["A", "A", "A"],
    ["AAAA", "AA", "AA"],
    ["ABAB", "ABA", ""],
    [str_repeat("TAUXX", 5), str_repeat("TAUXX", 9), "TAUXX"],
    ["ABCDEF", "ABC", ""],
    ["AB", "ABAB", "AB"],
    ["ABCABCABC", "ABCABC", "ABC"],
];
$ok = 0;
foreach ($cases as [$s1, $s2, $expected]) {
    $got = [gcdOfStringsBrute($s1, $s2), gcdOfStringsEuclid($s1, $s2), gcdOfStrings($s1, $s2)];
    if ($got === [$expected, $expected, $expected]) $ok++;
    else echo "sai ở $s1, $s2: " . json_encode($got) . "\n";
}
// Ca 11: 300 cặp ngẫu nhiên (bộ sinh Park-Miller cố định): lặp cùng một gốc,
// một phần ba số cặp bị đổi một chữ trong chuỗi thứ hai. Ba cách phải khớp nhau.
$seed = 2024;
function rnd(int $m): int {
    global $seed;
    $seed = $seed * 48271 % 2147483647;
    return $seed % $m;
}
$agree = true;
for ($t = 0; $t < 300; $t++) {
    $baseLen = 1 + rnd(3);
    $base = "";
    for ($k = 0; $k < $baseLen; $k++) $base .= "AB"[rnd(2)];
    $s1 = str_repeat($base, 1 + rnd(6));
    $s2 = str_repeat($base, 1 + rnd(6));
    if (rnd(3) === 0) {
        $i = rnd(strlen($s2));
        $s2[$i] = $s2[$i] === "A" ? "B" : "A";
    }
    $a = gcdOfStringsBrute($s1, $s2);
    if (gcdOfStringsEuclid($s1, $s2) !== $a || gcdOfStrings($s1, $s2) !== $a) { $agree = false; echo "lệch ở $s1, $s2\n"; }
}
if ($agree) $ok++;
printf("%d/%d ca đúng\n", $ok, count($cases) + 1);
