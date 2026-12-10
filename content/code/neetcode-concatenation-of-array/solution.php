<?php
// LeetCode 1929: Concatenation of Array. Chạy: php solution.php
// BEGIN SOLUTION
// Đề: trả về mảng ans dài 2n, ans[i] = nums[i] và ans[i + n] = nums[i].

// Cách 1: array_merge đánh số lại khóa số từ 0, nên nửa sau nối tiếp nửa đầu.
function concatBuiltin(array $nums): array {
    return array_merge($nums, $nums);
}

// Cách 2: thêm từng phần tử vào mảng đang lớn dần, hai lượt.
function concatPush(array $nums): array {
    $ans = [];
    for ($pass = 0; $pass < 2; $pass++) {
        foreach ($nums as $x) $ans[] = $x;
    }
    return $ans;
}

// Cách 3: cấp phát trước 2n ô, một vòng lặp ghi hai ô cùng lúc.
function concatIndex(array $nums): array {
    $n = count($nums);
    $ans = array_fill(0, 2 * $n, 0); // tạo đủ khóa 0..2n-1 theo thứ tự
    for ($i = 0; $i < $n; $i++) {
        $ans[$i] = $nums[$i];
        $ans[$i + $n] = $nums[$i];
    }
    return $ans;
}

// Tổng quát: k bản sao. Ô j của kết quả lấy từ nums[j % n].
function repeatK(array $nums, int $k): array {
    $n = count($nums);
    $ans = [];
    for ($j = 0; $j < $k * $n; $j++) $ans[] = $nums[$j % $n];
    return $ans;
}
// END SOLUTION

function isConcat(array $nums, array $ans, int $k): bool {
    $n = count($nums);
    if (array_keys($ans) !== range(0, $k * $n - 1)) return false; // khóa đúng 0..kn-1, đúng thứ tự
    for ($r = 0; $r < $k; $r++)
        for ($i = 0; $i < $n; $i++)
            if ($ans[$r * $n + $i] !== $nums[$i]) return false;
    return true;
}

$seed = 1929;
function rnd(int $lo, int $hi): int {
    global $seed;
    $seed = ($seed * 1103515245 + 12345) % 2147483648;
    return $lo + $seed % ($hi - $lo + 1);
}

$cases = [[1, 2, 1], [1, 3, 2, 1], [7], [1000, 1, 1000]];
for ($t = 0; $t < 10; $t++) {
    $n = rnd(1, 1000);
    $a = [];
    for ($i = 0; $i < $n; $i++) $a[] = rnd(1, 1000);
    $cases[] = $a;
}

$ok = 0;
foreach ($cases as $nums) {
    $before = $nums;
    if (isConcat($nums, concatBuiltin($nums), 2)
        && isConcat($nums, concatPush($nums), 2)
        && isConcat($nums, concatIndex($nums), 2)
        && isConcat($nums, repeatK($nums, 2), 2)
        && isConcat($nums, repeatK($nums, 3), 3)
        && $before === $nums) $ok++;
}

// Bẫy: toán tử + của mảng là phép hợp theo khóa, không phải phép nối.
$x = [1, 2, 1];
echo "[1, 2, 1] + [1, 2, 1] = [" . implode(", ", $x + $x) . "]\n";
// Bẫy: gán ô 1 trước ô 0 thì thứ tự duyệt theo thứ tự gán, không theo khóa.
$y = [];
$y[1] = 'b';
$y[0] = 'a';
echo "gán ô 1 rồi ô 0, implode cho: " . implode(",", $y) . "\n";

echo "$ok/" . count($cases) . " ca đúng\n";
