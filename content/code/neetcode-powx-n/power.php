<?php
declare(strict_types=1);

function powerLinear(float $x, int $n): float {
    if ($n < 0) $x = 1 / $x;
    $answer = 1.0;
    for ($e = abs($n); $e > 0; $e--) $answer *= $x;
    return $answer;
}

function powerBinary(float $x, int $n): float {
    if ($n < 0) $x = 1 / $x;
    $answer = 1.0;
    for ($e = abs($n); $e > 0; $e = intdiv($e, 2)) {
        if ($e % 2 === 1) $answer *= $x;
        if ($e > 1) $x *= $x;
    }
    return $answer;
}

$cases = [
    [3, 5, 243], [2, -5, 0.03125], [-2, 3, -8],
    [0.5, -3, 8], [0, 7, 0], [4, 0, 1], [1.1, 3, 1.331],
    [-1, -2147483648, 1], [-1, 2147483647, -1],
];
foreach ($cases as [$x, $n, $expected]) {
    $solvers = abs($n) <= 10_000 ? ['powerBinary', 'powerLinear'] : ['powerBinary'];
    foreach ($solvers as $solve) {
        if (!(abs($solve($x, $n) - $expected) <= 1e-12 * abs($expected))) {
            throw new RuntimeException("$solve($x, $n)");
        }
    }
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
