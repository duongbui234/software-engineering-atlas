<?php
// LC 997 Find the Town Judge: ba cách, cùng chạy trên một bộ ca.

// BEGIN SOLUTION
// Cách 1: thử từng người làm thẩm phán, mỗi lần quét cả danh sách tin. O(n·T).
function findJudgeBrute(int $n, array $trust): int
{
    for ($p = 1; $p <= $n; $p++) {
        $trustsSomeone = false;
        $trustedBy = 0;
        foreach ($trust as [$a, $b]) {
            if ($a === $p) $trustsSomeone = true;
            if ($b === $p) $trustedBy++;
        }
        if (!$trustsSomeone && $trustedBy === $n - 1) return $p;
    }
    return -1;
}

// Cách 2: đếm bậc vào (được tin) và bậc ra (tin người khác). O(n + T).
function findJudgeDegrees(int $n, array $trust): int
{
    $inDeg = array_fill(0, $n + 1, 0);
    $outDeg = array_fill(0, $n + 1, 0);
    foreach ($trust as [$a, $b]) {
        $outDeg[$a]++;
        $inDeg[$b]++;
    }
    for ($p = 1; $p <= $n; $p++) {
        if ($outDeg[$p] === 0 && $inDeg[$p] === $n - 1) return $p;
    }
    return -1;
}

// Cách 3: một mảng điểm = bậc vào − bậc ra. Chỉ thẩm phán đạt n − 1.
function findJudge(int $n, array $trust): int
{
    $score = array_fill(0, $n + 1, 0);
    foreach ($trust as [$a, $b]) {
        $score[$a]--;
        $score[$b]++;
    }
    for ($p = 1; $p <= $n; $p++) {
        if ($score[$p] === $n - 1) return $p;
    }
    return -1;
}
// END SOLUTION

$seed = 20261205;
function rnd(int $n): int
{
    global $seed;
    $seed = $seed * 48271 % 2147483647;
    return $seed % $n;
}

// Thị trấn n người: thẩm phán 777, mọi người khác tin 777, thêm cạnh ngẫu nhiên tới đủ 10⁴ cạnh.
function bigTown(int $n, int $judge, int $edges): array
{
    $seen = [];
    $trust = [];
    for ($p = 1; $p <= $n; $p++) {
        if ($p !== $judge) {
            $seen[$p * 2000 + $judge] = true;
            $trust[] = [$p, $judge];
        }
    }
    while (count($trust) < $edges) {
        $a = 1 + rnd($n);
        if ($a === $judge) continue;
        $b = 1 + rnd($n);
        if ($a !== $b && !isset($seen[$a * 2000 + $b])) {
            $seen[$a * 2000 + $b] = true;
            $trust[] = [$a, $b];
        }
    }
    return $trust;
}

$solvers = ['findJudgeBrute', 'findJudgeDegrees', 'findJudge'];
$cases = [
    [1, [], 1],
    [2, [], -1],
    [4, [[1, 3], [2, 3], [4, 3]], 3],
    [4, [[1, 3], [2, 3], [4, 3], [3, 2]], -1],
    [4, [[1, 3], [2, 3]], -1],
    [3, [[1, 2], [2, 1], [3, 1], [3, 2]], -1],
    [5, [[1, 5], [2, 5], [3, 5], [4, 5], [5, 1]], -1],
    [1000, bigTown(1000, 777, 10000), 777],
];

$ok = 0;
foreach ($cases as [$n, $trust, $expected]) {
    $good = true;
    foreach ($solvers as $solve) {
        if ($solve($n, $trust) !== $expected) $good = false;
    }
    if ($good) $ok++;
}

// Ca 9: 300 thị trấn ngẫu nhiên (nửa số có cài sẵn thẩm phán), ba cách phải ra cùng đáp án.
$randomOk = true;
for ($t = 0; $t < 300; $t++) {
    $n = 1 + rnd(8);
    $trust = [];
    for ($a = 1; $a <= $n; $a++) {
        for ($b = 1; $b <= $n; $b++) {
            if ($a !== $b && rnd(3) === 0) $trust[] = [$a, $b];
        }
    }
    if ($t % 2 === 0) {
        $judge = 1 + rnd($n);
        $trust = array_values(array_filter($trust, fn($e) => $e[0] !== $judge));
        $has = [];
        foreach ($trust as [$a, $b]) if ($b === $judge) $has[$a] = true;
        for ($p = 1; $p <= $n; $p++) if ($p !== $judge && !isset($has[$p])) $trust[] = [$p, $judge];
        if (findJudge($n, $trust) !== $judge) $randomOk = false;
    }
    $first = findJudgeBrute($n, $trust);
    foreach ($solvers as $solve) {
        if ($solve($n, $trust) !== $first) $randomOk = false;
    }
}
if ($randomOk) $ok++;

echo $ok . '/' . (count($cases) + 1) . " ca đúng\n";
