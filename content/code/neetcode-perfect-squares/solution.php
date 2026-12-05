<?php
declare(strict_types=1);

// Cách 1: ba lô không giới hạn, tìm số món ít nhất. best[i] = 1 + min(best[i - k²]).
function numSquaresDp(int $n): int
{
    $best = array_fill(0, $n + 1, PHP_INT_MAX);
    $best[0] = 0;
    for ($i = 1; $i <= $n; $i++) {
        for ($k = 1; $k * $k <= $i; $k++) $best[$i] = min($best[$i], $best[$i - $k * $k] + 1);
    }
    return $best[$n];
}

// Cách 2: BFS trên phần còn thiếu. Tầng thứ d là các số còn lại sau d số chính phương.
function numSquaresBfs(int $n): int
{
    $seen = [$n => true];
    $level = [$n];
    for ($depth = 1; ; $depth++) {
        $next = [];
        foreach ($level as $rest) {
            for ($k = 1; $k * $k <= $rest; $k++) {
                $left = $rest - $k * $k;
                if ($left === 0) return $depth;
                if (!isset($seen[$left])) {
                    $seen[$left] = true;
                    $next[] = $left;
                }
            }
        }
        $level = $next;
    }
}

// Cách 3: toán. Lagrange: mọi số là tổng tối đa 4 số chính phương.
// Legendre: cần đúng 4 khi và chỉ khi n = 4^a (8b + 7).
function isSquare(int $x): bool
{
    $r = (int) sqrt($x);
    return $r * $r === $x;
}

function numSquaresMath(int $n): int
{
    if (isSquare($n)) return 1;
    $m = $n;
    while ($m % 4 === 0) $m = intdiv($m, 4);
    if ($m % 8 === 7) return 4;
    for ($k = 1; $k * $k <= $n; $k++) if (isSquare($n - $k * $k)) return 2;
    return 3;
}

$cases = [[1, 1], [2, 2], [3, 3], [4, 1], [7, 4], [12, 3], [13, 2],
    [43, 3], [9999, 4], [10000, 1], [9975, 4], [7168, 4]];
$ok = 0;
foreach ($cases as [$n, $expected]) {
    if (numSquaresDp($n) === $expected && numSquaresBfs($n) === $expected && numSquaresMath($n) === $expected) $ok++;
    else echo "sai: $n\n";
}
// Ca cuối: cách toán khớp với một bảng DP dùng chung cho mọi n từ 1 đến 10 000.
$table = array_fill(0, 10001, PHP_INT_MAX);
$table[0] = 0;
for ($i = 1; $i <= 10000; $i++)
    for ($k = 1; $k * $k <= $i; $k++) $table[$i] = min($table[$i], $table[$i - $k * $k] + 1);
$all = true;
for ($n = 1; $n <= 10000; $n++) if (numSquaresMath($n) !== $table[$n]) $all = false;
if ($all) $ok++;
echo "$ok/" . (count($cases) + 1) . " ca đúng\n";
