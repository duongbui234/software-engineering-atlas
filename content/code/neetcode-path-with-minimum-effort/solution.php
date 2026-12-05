<?php
// LeetCode 1631 · Path With Minimum Effort
// Ba cách: Dijkstra minimax, tìm nhị phân trên ngưỡng + BFS, Kruskal + Union-Find.
// Chạy: php -d xdebug.mode=off solution.php

const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

// BEGIN SOLUTION
function minimumEffortDijkstra(array $heights): int {
    $rows = count($heights); $cols = count($heights[0]);
    $best = array_fill(0, $rows * $cols, PHP_INT_MAX);
    $best[0] = 0;
    $heap = new SplPriorityQueue();
    $heap->setExtractFlags(SplPriorityQueue::EXTR_BOTH);
    $heap->insert(0, 0); // SplPriorityQueue lấy ưu tiên lớn nhất, nên lưu -effort
    while (!$heap->isEmpty()) {
        ['data' => $cell, 'priority' => $neg] = $heap->extract();
        $effort = -$neg;
        if ($effort > $best[$cell]) continue; // bản ghi cũ
        if ($cell === $rows * $cols - 1) return $effort;
        $r = intdiv($cell, $cols); $c = $cell % $cols;
        foreach (DIRS as [$dr, $dc]) {
            $nr = $r + $dr; $nc = $c + $dc;
            if ($nr < 0 || $nr >= $rows || $nc < 0 || $nc >= $cols) continue;
            $next = max($effort, abs($heights[$nr][$nc] - $heights[$r][$c]));
            if ($next < $best[$nr * $cols + $nc]) {
                $best[$nr * $cols + $nc] = $next;
                $heap->insert($nr * $cols + $nc, -$next);
            }
        }
    }
    return 0;
}

function minimumEffortBinarySearch(array $heights): int {
    $lo = 0; $hi = 1_000_000;
    while ($lo < $hi) {
        $mid = intdiv($lo + $hi, 2);
        if (reachable($heights, $mid)) $hi = $mid;
        else $lo = $mid + 1;
    }
    return $lo;
}

function reachable(array $heights, int $limit): bool {
    $rows = count($heights); $cols = count($heights[0]);
    $seen = array_fill(0, $rows * $cols, false);
    $seen[0] = true;
    $queue = [0];
    for ($head = 0; $head < count($queue); $head++) {
        $cell = $queue[$head];
        if ($cell === $rows * $cols - 1) return true;
        $r = intdiv($cell, $cols); $c = $cell % $cols;
        foreach (DIRS as [$dr, $dc]) {
            $nr = $r + $dr; $nc = $c + $dc;
            if ($nr < 0 || $nr >= $rows || $nc < 0 || $nc >= $cols) continue;
            $id = $nr * $cols + $nc;
            if ($seen[$id] || abs($heights[$nr][$nc] - $heights[$r][$c]) > $limit) continue;
            $seen[$id] = true;
            $queue[] = $id;
        }
    }
    return false;
}

function minimumEffortKruskal(array $heights): int {
    $rows = count($heights); $cols = count($heights[0]);
    $last = $rows * $cols - 1;
    if ($last === 0) return 0;
    $edges = [];
    for ($r = 0; $r < $rows; $r++) {
        for ($c = 0; $c < $cols; $c++) {
            if ($c + 1 < $cols) $edges[] = [abs($heights[$r][$c] - $heights[$r][$c + 1]), $r * $cols + $c, $r * $cols + $c + 1];
            if ($r + 1 < $rows) $edges[] = [abs($heights[$r][$c] - $heights[$r + 1][$c]), $r * $cols + $c, ($r + 1) * $cols + $c];
        }
    }
    usort($edges, fn($a, $b) => $a[0] <=> $b[0]);
    $parent = range(0, $rows * $cols - 1);
    $find = function (int $x) use (&$parent): int {
        while ($parent[$x] !== $x) {
            $parent[$x] = $parent[$parent[$x]];
            $x = $parent[$x];
        }
        return $x;
    };
    foreach ($edges as [$w, $a, $b]) {
        $parent[$find($a)] = $find($b);
        if ($find(0) === $find($last)) return $w;
    }
    return 0;
}
// END SOLUTION

$seed = 2026;
function rnd(int $n): int {
    global $seed;
    $seed = $seed * 48271 % 2147483647;
    return $seed % $n;
}

$cases = [
    [[[5]], 0],
    [[[1, 10, 1], [1, 10, 1], [1, 1, 1]], 0],
    [[[1, 3], [6, 2]], 2],
    [[[1, 9, 1, 2, 3], [2, 9, 2, 9, 4], [3, 4, 3, 9, 5]], 1],
    [[[1, 4, 2, 8]], 6],
    [[[3], [3], [10]], 7],
];
$solvers = ['minimumEffortDijkstra', 'minimumEffortBinarySearch', 'minimumEffortKruskal'];
$ok = 0;
foreach ($cases as [$grid, $want]) {
    $good = true;
    foreach ($solvers as $f) if ($f($grid) !== $want) $good = false;
    if ($good) $ok++;
    else echo "sai: " . json_encode($grid) . "\n";
}
$agree = true;
for ($t = 0; $t < 300; $t++) {
    $rows = 1 + rnd(6); $cols = 1 + rnd(6);
    $grid = [];
    for ($r = 0; $r < $rows; $r++) for ($c = 0; $c < $cols; $c++) $grid[$r][$c] = 1 + rnd(20);
    $a = minimumEffortDijkstra($grid);
    if (minimumEffortBinarySearch($grid) !== $a || minimumEffortKruskal($grid) !== $a) $agree = false;
}
if ($agree) $ok++;
echo $ok . "/" . (count($cases) + 1) . " ca đúng\n";
