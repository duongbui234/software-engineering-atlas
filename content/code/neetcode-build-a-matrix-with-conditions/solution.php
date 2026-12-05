<?php

// BEGIN SOLUTION
// Kahn: trả về thứ tự topo của 1..k, hoặc null nếu điều kiện tạo vòng.
function orderByKahn(int $k, array $conditions): ?array {
    $next = array_fill(1, $k, []);
    $indegree = array_fill(1, $k, 0);
    foreach ($conditions as [$a, $b]) {
        $next[$a][] = $b;
        $indegree[$b]++;
    }
    $order = [];
    for ($x = 1; $x <= $k; $x++) if ($indegree[$x] === 0) $order[] = $x;
    for ($head = 0; $head < count($order); $head++) {
        foreach ($next[$order[$head]] as $y) {
            if (--$indegree[$y] === 0) $order[] = $y;
        }
    }
    return count($order) === $k ? $order : null;
}

// DFS ba màu: ghi số lúc nó xong, rồi đảo danh sách. Gặp màu xám là có vòng.
function orderByDfs(int $k, array $conditions): ?array {
    $next = array_fill(1, $k, []);
    foreach ($conditions as [$a, $b]) $next[$a][] = $b;
    $color = array_fill(1, $k, 0); // 0 trắng, 1 xám, 2 đen
    $done = [];
    // Tự giữ ngăn xếp: mỗi phần tử là [đỉnh, chỉ số hàng xóm kế tiếp].
    for ($s = 1; $s <= $k; $s++) {
        if ($color[$s] !== 0) continue;
        $color[$s] = 1;
        $stack = [[$s, 0]];
        while ($stack) {
            $top = count($stack) - 1;
            [$x, $i] = $stack[$top];
            if ($i < count($next[$x])) {
                $stack[$top][1]++; // sửa thẳng trong mảng: $stack[$top] là bản sao nếu gán ra biến
                $y = $next[$x][$i];
                if ($color[$y] === 1) return null;
                if ($color[$y] === 0) {
                    $color[$y] = 1;
                    $stack[] = [$y, 0];
                }
            } else {
                $color[$x] = 2;
                $done[] = $x;
                array_pop($stack);
            }
        }
    }
    return array_reverse($done);
}

function buildWith(callable $order, int $k, array $rowConditions, array $colConditions): array {
    $rows = $order($k, $rowConditions);
    $cols = $order($k, $colConditions);
    if ($rows === null || $cols === null) return [];
    $row = array_flip($rows);
    $col = array_flip($cols);
    $matrix = array_fill(0, $k, array_fill(0, $k, 0));
    for ($x = 1; $x <= $k; $x++) $matrix[$row[$x]][$col[$x]] = $x;
    return $matrix;
}

function buildMatrix(int $k, array $rowConditions, array $colConditions): array {
    return buildWith('orderByKahn', $k, $rowConditions, $colConditions);
}

function buildMatrixByDfs(int $k, array $rowConditions, array $colConditions): array {
    return buildWith('orderByDfs', $k, $rowConditions, $colConditions);
}
// END SOLUTION

// Đáp án không duy nhất: kiểm từng điều kiện thay vì so với một ma trận cố định.
function valid(int $k, array $rc, array $cc, array $m): bool {
    if (count($m) !== $k) return false;
    $row = [];
    $col = [];
    foreach ($m as $i => $r) {
        if (count($r) !== $k) return false;
        foreach ($r as $j => $x) {
            if ($x === 0) continue;
            if ($x < 1 || $x > $k || isset($row[$x])) return false;
            $row[$x] = $i;
            $col[$x] = $j;
        }
    }
    if (count($row) !== $k) return false;
    foreach ($rc as [$a, $b]) if ($row[$a] >= $row[$b]) return false;
    foreach ($cc as [$a, $b]) if ($col[$a] >= $col[$b]) return false;
    return true;
}

function chain(int $k): array {
    $out = [];
    for ($i = 1; $i < $k; $i++) $out[] = [$i, $i + 1];
    return $out;
}

$many = [];
for ($i = 0; $i < 10000; $i++) $many[] = [1 + $i % 399, 2 + $i % 399];
$cases = [
    [3, [[1, 2], [3, 2]], [[2, 1], [3, 2]], true],
    [3, [[1, 2], [2, 3], [3, 1], [2, 3]], [[2, 1]], false],
    [3, [[1, 2]], [[2, 3], [3, 2]], false],
    [2, [[1, 2], [1, 2], [1, 2]], [[2, 1]], true],
    [4, [[4, 1]], [[1, 4]], true],
    [400, $many, array_reverse(chain(400)), true],
    [400, chain(400), [...chain(400), [400, 1]], false],
];
$ok = 0;
foreach ($cases as [$k, $rc, $cc, $possible]) {
    $good = true;
    foreach (['buildMatrix', 'buildMatrixByDfs'] as $build) {
        $m = $build($k, $rc, $cc);
        if ($possible ? !valid($k, $rc, $cc, $m) : $m !== []) $good = false;
    }
    if ($good) $ok++;
}
echo "$ok/" . count($cases) . " ca đúng\n";
