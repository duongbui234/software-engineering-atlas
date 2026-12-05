<?php

// BEGIN SOLUTION
// Cạnh a → b: phải học a trước b (chiều của LC 1462, ngược LC 207).
function graphOf(int $n, array $prerequisites): array {
    $next = array_fill(0, $n, []);
    foreach ($prerequisites as [$a, $b]) $next[$a][] = $b;
    return $next;
}

// Cách 1: mỗi câu hỏi một lượt DFS từ u, xem có tới được v không.
function checkByDfs(int $n, array $prerequisites, array $queries): array {
    $next = graphOf($n, $prerequisites);
    $ans = [];
    foreach ($queries as [$u, $v]) {
        $found = false;
        $seen = array_fill(0, $n, false);
        $seen[$u] = true;
        $stack = [$u];
        while ($stack && !$found) {
            $x = array_pop($stack);
            foreach ($next[$x] as $y) {
                if ($y === $v) { $found = true; break; }
                if (!$seen[$y]) { $seen[$y] = true; $stack[] = $y; }
            }
        }
        $ans[] = $found;
    }
    return $ans;
}

// Cách 2: Floyd–Warshall trên bảng đúng/sai. Vòng k phải nằm ngoài cùng.
function checkByFloyd(int $n, array $prerequisites, array $queries): array {
    $reach = array_fill(0, $n, array_fill(0, $n, false));
    foreach ($prerequisites as [$a, $b]) $reach[$a][$b] = true;
    for ($k = 0; $k < $n; $k++) {
        for ($i = 0; $i < $n; $i++) {
            if (!$reach[$i][$k]) continue;
            for ($j = 0; $j < $n; $j++) {
                if ($reach[$k][$j]) $reach[$i][$j] = true;
            }
        }
    }
    return array_map(fn($q) => $reach[$q[0]][$q[1]], $queries);
}

// Cách 3: đi theo thứ tự topo (Kahn), mỗi môn chuyển cả tập môn tiên quyết cho môn sau nó.
function checkIfPrerequisite(int $n, array $prerequisites, array $queries): array {
    $next = graphOf($n, $prerequisites);
    $indegree = array_fill(0, $n, 0);
    foreach ($prerequisites as [, $b]) $indegree[$b]++;
    // $before[b][a] = true khi a là môn tiên quyết (trực tiếp hoặc gián tiếp) của b.
    $before = array_fill(0, $n, array_fill(0, $n, false));
    $queue = [];
    for ($i = 0; $i < $n; $i++) if ($indegree[$i] === 0) $queue[] = $i;
    for ($head = 0; $head < count($queue); $head++) {
        $a = $queue[$head];
        foreach ($next[$a] as $b) {
            $before[$b][$a] = true;
            for ($c = 0; $c < $n; $c++) if ($before[$a][$c]) $before[$b][$c] = true;
            if (--$indegree[$b] === 0) $queue[] = $b;
        }
    }
    return array_map(fn($q) => $before[$q[1]][$q[0]], $queries);
}
// END SOLUTION

function randomDag(int $n, float $p): array {
    $label = range(0, $n - 1);
    shuffle($label);
    $edges = [];
    for ($i = 0; $i < $n; $i++)
        for ($j = $i + 1; $j < $n; $j++)
            if (mt_rand() / mt_getrandmax() < $p) $edges[] = [$label[$i], $label[$j]];
    return $edges;
}

$solvers = ['checkByDfs', 'checkByFloyd', 'checkIfPrerequisite'];
$cases = [
    [2, [[1, 0]], [[0, 1], [1, 0]], [false, true]],
    [2, [], [[1, 0], [0, 1]], [false, false]],
    [3, [[1, 2], [1, 0], [2, 0]], [[1, 0], [1, 2]], [true, true]],
    [4, [[0, 1], [1, 2], [2, 3]], [[0, 3], [3, 0], [1, 3]], [true, false, true]],
    [5, [[0, 1], [0, 2], [3, 4]], [[0, 4], [3, 4], [1, 2], [0, 2]], [false, true, false, true]],
];
$ok = 0;
$total = count($cases) + 1;
foreach ($cases as [$n, $pre, $qs, $expected]) {
    $good = true;
    foreach ($solvers as $solve) if ($solve($n, $pre, $qs) !== $expected) $good = false;
    if ($good) $ok++;
}
mt_srand(1462);
$agree = true;
for ($t = 0; $t < 200; $t++) {
    $n = mt_rand(2, 31);
    $pre = randomDag($n, mt_rand() / mt_getrandmax() * 0.4);
    $qs = [];
    for ($i = 0; $i < 40; $i++) {
        $u = mt_rand(0, $n - 1);
        $v = mt_rand(0, $n - 2);
        $qs[] = [$u, $v >= $u ? $v + 1 : $v];
    }
    $a = checkByDfs($n, $pre, $qs);
    if ($a !== checkByFloyd($n, $pre, $qs) || $a !== checkIfPrerequisite($n, $pre, $qs)) $agree = false;
}
if ($agree) $ok++;
echo "$ok/$total ca đúng\n";
