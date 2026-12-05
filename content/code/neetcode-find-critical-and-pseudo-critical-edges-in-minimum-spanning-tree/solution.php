<?php
// LeetCode 1489 · Find Critical and Pseudo-Critical Edges in Minimum Spanning Tree
// Kruskal một lần lấy giá MST, rồi với từng cạnh chạy lại Kruskal khi bỏ nó và khi ép nó.
// Đối chiếu với định nghĩa: duyệt mọi tập n - 1 cạnh trên đồ thị nhỏ.
// Chạy: php -d xdebug.mode=off solution.php

class DSU {
    public array $parent;
    public array $size;

    function __construct(int $n) {
        $this->parent = range(0, $n - 1);
        $this->size = array_fill(0, $n, 1);
    }

    function find(int $x): int {
        while ($this->parent[$x] !== $x) {
            $this->parent[$x] = $this->parent[$this->parent[$x]];
            $x = $this->parent[$x];
        }
        return $x;
    }

    function union(int $a, int $b): bool {
        $a = $this->find($a); $b = $this->find($b);
        if ($a === $b) return false;
        if ($this->size[$a] < $this->size[$b]) [$a, $b] = [$b, $a];
        $this->parent[$b] = $a;
        $this->size[$a] += $this->size[$b];
        return true;
    }
}

// BEGIN SOLUTION
function findCriticalAndPseudoCriticalEdges(int $n, array $edges): array {
    $order = array_keys($edges);
    usort($order, fn($a, $b) => $edges[$a][2] <=> $edges[$b][2]);

    $mstWeight = function (int $skip, int $force) use ($n, $edges, $order): float {
        $dsu = new DSU($n);
        $weight = 0; $used = 0;
        if ($force >= 0) {
            [$a, $b, $w] = $edges[$force];
            $dsu->union($a, $b);
            $weight = $w; $used = 1;
        }
        foreach ($order as $i) {
            if ($i === $skip) continue;
            [$a, $b, $w] = $edges[$i];
            if ($dsu->union($a, $b)) {
                $weight += $w;
                $used++;
            }
        }
        return $used === $n - 1 ? $weight : INF;
    };

    $base = $mstWeight(-1, -1);
    $critical = []; $pseudo = [];
    foreach ($edges as $i => $_) {
        if ($mstWeight($i, -1) > $base) $critical[] = $i; // thiếu nó thì đắt hơn hoặc đứt
        elseif ($mstWeight(-1, $i) == $base) $pseudo[] = $i; // có nó vẫn đạt giá tốt nhất
    }
    return [$critical, $pseudo];
}
// END SOLUTION

function bruteForce(int $n, array $edges): array {
    $m = count($edges);
    $best = INF;
    $inAll = array_fill(0, $m, false); $inSome = array_fill(0, $m, false);
    $pick = [];
    $choose = function (int $start) use (&$choose, &$pick, &$best, &$inAll, &$inSome, $n, $m, $edges) {
        if (count($pick) === $n - 1) {
            $dsu = new DSU($n);
            $w = 0;
            foreach ($pick as $i) {
                if (!$dsu->union($edges[$i][0], $edges[$i][1])) return;
                $w += $edges[$i][2];
            }
            if ($w < $best) {
                $best = $w;
                for ($i = 0; $i < $m; $i++) $inAll[$i] = $inSome[$i] = in_array($i, $pick, true);
            } elseif ($w == $best) {
                for ($i = 0; $i < $m; $i++) {
                    if (in_array($i, $pick, true)) $inSome[$i] = true;
                    else $inAll[$i] = false;
                }
            }
            return;
        }
        for ($i = $start; $i < $m; $i++) {
            $pick[] = $i;
            $choose($i + 1);
            array_pop($pick);
        }
    };
    $choose(0);
    $critical = []; $pseudo = [];
    for ($i = 0; $i < $m; $i++) {
        if ($inAll[$i]) $critical[] = $i;
        elseif ($inSome[$i]) $pseudo[] = $i;
    }
    return [$critical, $pseudo];
}

$seed = 2026;
function rnd(int $n): int {
    global $seed;
    $seed = $seed * 48271 % 2147483647;
    return $seed % $n;
}

function randomGraph(int $n, int $extraOneIn, int $maxW): array {
    $edges = []; $has = [];
    for ($v = 1; $v < $n; $v++) {
        $u = rnd($v);
        $edges[] = [$u, $v, 1 + rnd($maxW)];
        $has[$u * $n + $v] = true;
    }
    for ($a = 0; $a < $n; $a++)
        for ($b = $a + 1; $b < $n; $b++)
            if (!isset($has[$a * $n + $b]) && rnd($extraOneIn) === 0) $edges[] = [$a, $b, 1 + rnd($maxW)];
    return $edges;
}

function same(array $got, array $want): bool {
    foreach ($got as &$l) sort($l);
    unset($l); // tham chiếu của foreach còn sống sau vòng lặp
    return $got === $want;
}

$cases = [
    [3, [[0, 1, 1], [1, 2, 2], [0, 2, 3]], [[0, 1], []]],
    [3, [[0, 1, 1], [1, 2, 1], [0, 2, 1]], [[], [0, 1, 2]]],
    [4, [[0, 1, 5], [1, 2, 3], [2, 3, 7]], [[0, 1, 2], []]],
    [4, [[0, 1, 1], [1, 2, 1], [2, 3, 1], [3, 0, 1], [0, 2, 2]], [[], [0, 1, 2, 3]]],
    [5, [[0, 1, 1], [1, 2, 1], [2, 0, 1], [2, 3, 4], [3, 4, 2], [2, 4, 2]], [[4, 5], [0, 1, 2]]],
    [2, [[0, 1, 1000]], [[0], []]],
];
$ok = 0;
foreach ($cases as [$n, $edges, $want]) {
    if (same(findCriticalAndPseudoCriticalEdges($n, $edges), $want)) $ok++;
    else echo "sai: $n " . json_encode($edges) . "\n";
}
$agree = true;
for ($t = 0; $t < 200; $t++) {
    $n = 2 + rnd(5);
    $edges = randomGraph($n, 2, 3);
    if (!same(findCriticalAndPseudoCriticalEdges($n, $edges), bruteForce($n, $edges))) $agree = false;
}
if ($agree) $ok++;
echo $ok . "/" . (count($cases) + 1) . " ca đúng\n";
