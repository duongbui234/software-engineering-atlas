<?php
// LeetCode 47: Permutations II. Chạy: php solution.php
declare(strict_types=1);

// BEGIN SOLUTION
// Cách 1: vét cạn. Sinh mọi hoán vị như bài Permutations, rồi bỏ trùng bằng một tập khóa.
function permuteUniqueBrute(array $nums): array {
    $seen = [];
    $result = [];
    $path = [];
    $used = array_fill(0, count($nums), false);
    $walk = function () use (&$walk, &$seen, &$result, &$path, &$used, $nums): void {
        if (count($path) === count($nums)) {
            $key = implode(',', $path);
            if (!isset($seen[$key])) {
                $seen[$key] = true;
                $result[] = $path; // mảng PHP được chép khi gán, không cần chép tay
            }
            return;
        }
        for ($i = 0; $i < count($nums); $i++) {
            if ($used[$i]) continue;
            $used[$i] = true;
            $path[] = $nums[$i];
            $walk();
            array_pop($path);
            $used[$i] = false;
        }
    };
    $walk();
    return $result;
}

// Cách 2: sắp xếp, rồi trong một nhóm số bằng nhau chỉ dùng theo thứ tự trái sang phải.
function permuteUnique(array $nums): array {
    $a = $nums;
    sort($a); // sort sửa tại chỗ và đánh lại chỉ số 0..n-1
    $result = [];
    $path = [];
    $used = array_fill(0, count($a), false);
    $walk = function () use (&$walk, &$result, &$path, &$used, $a): void {
        if (count($path) === count($a)) {
            $result[] = $path;
            return;
        }
        for ($i = 0; $i < count($a); $i++) {
            if ($used[$i]) continue;
            // Bản sao bên trái chưa dùng: đặt a[i] ở đây sẽ lặp lại nhánh của nó.
            if ($i > 0 && $a[$i] === $a[$i - 1] && !$used[$i - 1]) continue;
            $used[$i] = true;
            $path[] = $a[$i];
            $walk();
            array_pop($path);
            $used[$i] = false;
        }
    };
    $walk();
    return $result;
}

// Cách 3: đếm số lần xuất hiện. Mỗi tầng thử mỗi giá trị khác nhau đúng một lần.
function permuteUniqueCount(array $nums): array {
    $count = array_count_values($nums);
    $values = array_keys($count);
    $n = count($nums);
    $result = [];
    $path = [];
    $walk = function () use (&$walk, &$count, &$result, &$path, $values, $n): void {
        if (count($path) === $n) {
            $result[] = $path;
            return;
        }
        foreach ($values as $v) {
            if ($count[$v] === 0) continue;
            $count[$v]--;
            $path[] = $v;
            $walk();
            array_pop($path);
            $count[$v]++; // trả lại một bản
        }
    };
    $walk();
    return $result;
}
// END SOLUTION

function canon(array $perms): string {
    $keys = array_map(fn($p) => implode(',', $p), $perms);
    sort($keys);
    return implode(' | ', $keys);
}

$cases = [
    [[1, 1, 2], [[1, 1, 2], [1, 2, 1], [2, 1, 1]]],
    [[1, 2, 3], [[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]]],
    [[1], [[1]]],
    [[2, 2, 2], [[2, 2, 2]]],
    [[1, 1, 2, 2], [[1, 1, 2, 2], [1, 2, 1, 2], [1, 2, 2, 1], [2, 1, 1, 2], [2, 1, 2, 1], [2, 2, 1, 1]]],
    [[3, 3, 0, 3], [[0, 3, 3, 3], [3, 0, 3, 3], [3, 3, 0, 3], [3, 3, 3, 0]]],
    [[10, -10, 2], [[-10, 10, 2], [-10, 2, 10], [10, -10, 2], [10, 2, -10], [2, -10, 10], [2, 10, -10]]],
];
$ok = 0;
foreach ($cases as [$nums, $expected]) {
    $want = canon($expected);
    if (canon(permuteUnique($nums)) === $want && canon(permuteUniqueCount($nums)) === $want
        && canon(permuteUniqueBrute($nums)) === $want) {
        $ok++;
    } else {
        echo "sai ở [" . implode(',', $nums) . "]\n";
    }
}
// Ca 8: mảng 8 số có lặp: 8!/(3!·3!·2!) = 560 hoán vị, ba cách khớp nhau và không có hoán vị nào lặp.
$big = [-1, 2, -1, 2, 1, -1, 2, 1];
$r2 = permuteUnique($big);
$distinct = count(array_unique(array_map(fn($p) => implode(',', $p), $r2)));
if (count($r2) === 560 && $distinct === 560 && canon($r2) === canon(permuteUniqueCount($big))
    && canon($r2) === canon(permuteUniqueBrute($big))) {
    $ok++;
} else {
    echo "sai ở ca 8: " . count($r2) . " hoán vị\n";
}
echo $ok . "/" . (count($cases) + 1) . " ca đúng\n";
