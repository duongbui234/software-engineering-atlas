<?php
// LeetCode 1137: N-th Tribonacci Number. Chạy: php solution.php
declare(strict_types=1);

// BEGIN SOLUTION
// Cách 1: vét cạn, gọi thẳng theo công thức. Số lời gọi tăng theo cấp số mũ.
function bruteForce(int $n): int {
    if ($n === 0) return 0;
    if ($n <= 2) return 1;
    return bruteForce($n - 1) + bruteForce($n - 2) + bruteForce($n - 3);
}

// Cách 2: memoization, mỗi n chỉ tính một lần. $memo truyền theo tham chiếu.
function memoized(int $n, array &$memo): int {
    if ($n === 0) return 0;
    if ($n <= 2) return 1;
    if (isset($memo[$n])) return $memo[$n];
    return $memo[$n] = memoized($n - 1, $memo) + memoized($n - 2, $memo) + memoized($n - 3, $memo);
}

// Cách 3: điền bảng từ dưới lên.
function tabulated(int $n): int {
    $t = [0, 1, 1];
    for ($i = 3; $i <= $n; $i++) $t[$i] = $t[$i - 1] + $t[$i - 2] + $t[$i - 3];
    return $t[$n];
}

// Cách 4: giữ ba số gần nhất. O(n) thời gian, O(1) bộ nhớ.
function tribonacci(int $n): int {
    if ($n === 0) return 0;
    [$a, $b, $c] = [0, 1, 1]; // T(i-3), T(i-2), T(i-1) trước lượt i
    for ($i = 3; $i <= $n; $i++) {
        [$a, $b, $c] = [$b, $c, $a + $b + $c]; // vế phải tính xong mới gán
    }
    return $c;
}
// END SOLUTION

// ---- kiểm tra
$cases = [[0, 0], [1, 1], [2, 1], [4, 4], [25, 1389537], [37, 2082876103]];
$ok = 0;
foreach ($cases as [$n, $expected]) {
    $memo = [];
    $good = memoized($n, $memo) === $expected && tabulated($n) === $expected && tribonacci($n) === $expected;
    if ($n <= 22 && bruteForce($n) !== $expected) $good = false;
    if ($good) $ok++;
    else echo "sai ở n=$n\n";
}
// Ca 7: mọi cách khớp nhau trên toàn bộ miền 0..37 (vét cạn tới 20).
$agree = true;
for ($n = 0; $n <= 37; $n++) {
    $memo = [];
    $r = tribonacci($n);
    if (memoized($n, $memo) !== $r || tabulated($n) !== $r || ($n <= 20 && bruteForce($n) !== $r)) $agree = false;
}
if ($agree) $ok++;
echo "$ok/" . (count($cases) + 1) . " ca đúng\n";
