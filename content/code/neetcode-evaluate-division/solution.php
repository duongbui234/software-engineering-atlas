<?php
// LeetCode 399. Evaluate Division: DFS mỗi truy vấn và union-find có trọng số.
// Chạy: php solution.php
declare(strict_types=1);

// Cách 1: đồ thị có trọng số a → b nặng a/b, b → a nặng b/a; mỗi truy vấn là một lượt DFS.
function calcByDfs(array $equations, array $values, array $queries): array
{
    $adj = [];
    foreach ($equations as $i => [$a, $b]) {
        $adj[$a][] = [$b, (float) $values[$i]];
        $adj[$b][] = [$a, 1 / $values[$i]];
    }
    $out = [];
    foreach ($queries as [$c, $d]) {
        $answer = -1.0;
        if (isset($adj[$c], $adj[$d])) {
            $seen = [$c => true];
            $stack = [[$c, 1.0]];
            while ($stack) {
                [$x, $product] = array_pop($stack);
                if ((string) $x === (string) $d) {
                    $answer = $product;
                    break;
                }
                foreach ($adj[$x] as [$y, $w]) {
                    if (!isset($seen[$y])) {
                        $seen[$y] = true;
                        $stack[] = [$y, $product * $w];
                    }
                }
            }
        }
        $out[] = $answer;
    }
    return $out;
}

// Cách 2: union-find có trọng số. ratio[x] = x / parent[x]; sau find thì ratio[x] = x / gốc.
final class WeightedDsu
{
    public array $parent = [];
    public array $ratio = [];

    public function add(string $x): void
    {
        if (!isset($this->parent[$x])) {
            $this->parent[$x] = $x;
            $this->ratio[$x] = 1.0;
        }
    }

    public function find(string $x): string
    {
        $p = (string) $this->parent[$x];
        if ($p === $x) {
            return $x;
        }
        $root = $this->find($p);
        $this->ratio[$x] *= $this->ratio[$p];
        $this->parent[$x] = $root;
        return $root;
    }
}

function calcByWeightedDsu(array $equations, array $values, array $queries): array
{
    $dsu = new WeightedDsu();
    foreach ($equations as $i => [$a, $b]) {
        $dsu->add($a);
        $dsu->add($b);
        $ra = $dsu->find($a);
        $rb = $dsu->find($b);
        if ($ra !== $rb) {
            $dsu->parent[$ra] = $rb;
            $dsu->ratio[$ra] = $values[$i] * $dsu->ratio[$b] / $dsu->ratio[$a];
        }
    }
    $out = [];
    foreach ($queries as [$c, $d]) {
        if (!isset($dsu->parent[$c], $dsu->parent[$d]) || $dsu->find($c) !== $dsu->find($d)) {
            $out[] = -1.0;
        } else {
            $out[] = $dsu->ratio[$c] / $dsu->ratio[$d];
        }
    }
    return $out;
}

// ---- kiểm tra ----
function h(int $i): float
{
    return $i % 5 + 1 + $i / 10;
}

function generated(): array
{
    $equations = [];
    $values = [];
    for ($i = 1; $i < 30; $i++) {
        $j = ($i * 7 + 3) % $i;
        $equations[] = ["v$i", "v$j"];
        $values[] = h($i) / h($j);
    }
    $queries = [];
    $want = [];
    for ($i = 0; $i < 30; $i += 3) {
        for ($j = 0; $j < 30; $j += 4) {
            $queries[] = ["v$i", "v$j"];
            $want[] = h($i) / h($j);
        }
    }
    $queries[] = ['v1', 'zz'];
    $want[] = -1.0;
    return [$equations, $values, $queries, $want];
}

$cases = [
    [
        [['x', 'y'], ['y', 'z']],
        [3.0, 4.0],
        [['x', 'z'], ['z', 'x'], ['y', 'x'], ['x', 'x'], ['w', 'w'], ['x', 'w']],
        [12, 1 / 12, 1 / 3, 1, -1, -1],
    ],
    [[['p', 'q'], ['r', 's']], [2.0, 5.0], [['p', 's'], ['q', 'p'], ['s', 'r']], [-1, 0.5, 0.2]],
    [[['a', 'b'], ['b', 'c'], ['a', 'c']], [2.0, 3.0, 6.0], [['c', 'a'], ['b', 'b']], [1 / 6, 1]],
    [
        [['a', 'b'], ['c', 'd'], ['b', 'd']],
        [2.0, 3.0, 5.0],
        [['a', 'c'], ['d', 'a'], ['c', 'b']],
        [10 / 3, 1 / 10, 3 / 5],
    ],
    [[['k1', 'k2']], [1.5], [['k2', 'k1'], ['k1', 'k3']], [2 / 3, -1]],
    [[['1', '01'], ['01', '10']], [2.0, 3.0], [['1', '10'], ['10', '1'], ['01', '01'], ['1', '2']], [6, 1 / 6, 1, -1]],
    generated(),
];

function close(float $got, float $want): bool
{
    return abs($got - $want) <= 1e-9 * max(1, abs($want));
}

$ok = 0;
foreach ($cases as [$equations, $values, $queries, $want]) {
    $a = calcByDfs($equations, $values, $queries);
    $b = calcByWeightedDsu($equations, $values, $queries);
    $good = true;
    foreach ($want as $i => $w) {
        if (!close($a[$i], (float) $w) || !close($b[$i], (float) $w)) {
            $good = false;
        }
    }
    if ($good) {
        $ok++;
    } else {
        echo 'sai: ', json_encode([$a, $b]), "\n";
    }
}
echo "$ok/" . count($cases) . " ca đúng\n";
