<?php
// LeetCode 343: Integer Break. Chạy: php solution.php
declare(strict_types=1);

// BEGIN SOLUTION
// Cách 1: vét cạn. Chọn mảnh đầu j, phần còn lại n-j giữ nguyên hoặc cắt tiếp.
function bruteForce(int $n): int {
    $best = 0;
    for ($j = 1; $j < $n; $j++) {
        $best = max($best, $j * max($n - $j, bruteForce($n - $j)));
    }
    return $best;
}

// Cách 2: DP. dp[i] = tích lớn nhất khi cắt i thành ít nhất hai mảnh.
// Phần còn lại i-j được giữ nguyên (i-j) hoặc cắt tiếp (dp[i-j]).
function integerBreakDp(int $n): int {
    $dp = array_fill(0, $n + 1, 0);
    for ($i = 2; $i <= $n; $i++) {
        for ($j = 1; $j < $i; $j++) {
            $dp[$i] = max($dp[$i], $j * max($i - $j, $dp[$i - $j]));
        }
    }
    return $dp[$n];
}

// Cách 3: toán. Chỉ dùng mảnh 2 và 3, càng nhiều 3 càng tốt, không quá hai mảnh 2.
function integerBreak(int $n): int {
    if ($n <= 3) return $n - 1; // bắt buộc cắt ít nhất một lần
    $q = intdiv($n, 3);
    $r = $n % 3;
    // Dùng intdiv: $n / 3 ra float, và 3 ** float trả float, trái với kiểu trả về int.
    if ($r === 0) return 3 ** $q;
    if ($r === 1) return 3 ** ($q - 1) * 4; // đổi 3 + 1 thành 2 + 2
    return 3 ** $q * 2;
}
// END SOLUTION

// ---- kiểm tra
$cases = [[2, 1], [3, 2], [4, 4], [8, 18], [10, 36], [58, 1549681956]];
$ok = 0;
foreach ($cases as [$n, $expected]) {
    $good = integerBreakDp($n) === $expected && integerBreak($n) === $expected;
    if ($n <= 16 && bruteForce($n) !== $expected) $good = false;
    if ($good) $ok++;
    else echo "sai ở n=$n\n";
}
// Ca 7: DP và công thức khớp nhau trên cả miền 2..58, vét cạn khớp tới 16.
$agree = true;
for ($n = 2; $n <= 58; $n++) {
    $r = integerBreakDp($n);
    if (integerBreak($n) !== $r || ($n <= 16 && bruteForce($n) !== $r)) $agree = false;
}
if ($agree) $ok++;
echo "$ok/" . (count($cases) + 1) . " ca đúng\n";
