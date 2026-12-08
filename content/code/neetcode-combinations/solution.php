<?php
// LeetCode 77: Combinations. Chạy: php solution.php
declare(strict_types=1);

// BEGIN SOLUTION
// Cách 1: mặt nạ bit. Duyệt mọi tập con của 1..n, giữ tập có đúng k phần tử.
function combineBitmask(int $n, int $k): array {
    $result = [];
    for ($mask = 0; $mask < (1 << $n); $mask++) {
        $pick = [];
        for ($j = 0; $j < $n; $j++) {
            if ($mask & (1 << $j)) $pick[] = $j + 1;
        }
        if (count($pick) === $k) $result[] = $pick;
    }
    return $result;
}

// Cách 2: quay lui. Ghi khi path đủ k số; nhánh con bắt đầu từ i + 1.
function combineBasic(int $n, int $k): array {
    $result = [];
    $path = [];
    $walk = function (int $start) use (&$walk, &$result, &$path, $n, $k): void {
        if (count($path) === $k) {
            $result[] = $path; // mảng PHP được chép khi gán, nên đây đã là bản chụp
            return;
        }
        for ($i = $start; $i <= $n; $i++) {
            $path[] = $i;     // chọn
            $walk($i + 1);    // đi sâu
            array_pop($path); // gỡ lựa chọn
        }
    };
    $walk(1);
    return $result;
}

// Cách 3: quay lui có cắt nhánh. Còn thiếu need = k - count(path) số,
// nên số đầu tiên chọn ở tầng này không được lớn hơn n - need + 1.
function combine(int $n, int $k): array {
    $result = [];
    $path = [];
    $walk = function (int $start) use (&$walk, &$result, &$path, $n, $k): void {
        $need = $k - count($path);
        if ($need === 0) {
            $result[] = $path;
            return;
        }
        for ($i = $start; $i <= $n - $need + 1; $i++) {
            $path[] = $i;
            $walk($i + 1);
            array_pop($path);
        }
    };
    $walk(1);
    return $result;
}
// END SOLUTION

// ---- kiểm tra
function comboKey(array $combos): string {
    $parts = array_map(fn($c) => implode(',', $c), $combos);
    sort($parts);
    return implode('|', $parts);
}

function binom(int $n, int $k): int {
    $r = 1;
    for ($i = 1; $i <= $k; $i++) $r = intdiv($r * ($n - $k + $i), $i);
    return $r;
}

$cases = [
    [4, 2, [[1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4]]],
    [1, 1, [[1]]],
    [5, 5, [[1, 2, 3, 4, 5]]],
    [4, 1, [[1], [2], [3], [4]]],
    [5, 3, [[1, 2, 3], [1, 2, 4], [1, 2, 5], [1, 3, 4], [1, 3, 5], [1, 4, 5], [2, 3, 4], [2, 3, 5], [2, 4, 5], [3, 4, 5]]],
];
$ok = 0;
foreach ($cases as [$n, $k, $expected]) {
    $want = comboKey($expected);
    if (comboKey(combineBitmask($n, $k)) === $want && comboKey(combineBasic($n, $k)) === $want && comboKey(combine($n, $k)) === $want) $ok++;
    else echo "sai ở n=$n, k=$k\n";
}
// Ca 6: n = 20, k = 10. Đúng C(20, 10) = 184756 tổ hợp, mỗi tổ hợp tăng dần, không trùng.
$all = combine(20, 10);
$seen = [];
$increasing = true;
foreach ($all as $c) {
    if (count($c) !== 10) $increasing = false;
    for ($i = 1; $i < count($c); $i++) if ($c[$i - 1] >= $c[$i]) $increasing = false;
    $seen[implode(',', $c)] = true;
}
if (count($all) === 184756 && count($seen) === 184756 && $increasing && count(combineBasic(20, 10)) === 184756) $ok++;
else echo "sai ở n=20, k=10\n";
// Ca 7: ba cách khớp nhau với mọi 1 ≤ k ≤ n ≤ 10, và số tổ hợp bằng C(n, k).
$agree = true;
for ($n = 1; $n <= 10; $n++) {
    for ($k = 1; $k <= $n; $k++) {
        $a = combine($n, $k);
        if (count($a) !== binom($n, $k) || comboKey(combineBasic($n, $k)) !== comboKey($a) || comboKey(combineBitmask($n, $k)) !== comboKey($a)) $agree = false;
    }
}
if ($agree) $ok++;
echo "$ok/" . (count($cases) + 2) . " ca đúng\n";
