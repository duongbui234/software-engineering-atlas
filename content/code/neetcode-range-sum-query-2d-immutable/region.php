<?php

function scan(array $matrix, int $top, int $left, int $bottom, int $right): int {
    $total = 0;
    for ($r = $top; $r <= $bottom; $r++) {
        for ($c = $left; $c <= $right; $c++) $total += $matrix[$r][$c];
    }
    return $total;
}

class NumMatrix {
    private array $prefix;

    function __construct(array $matrix) {
        $rows = count($matrix);
        $cols = count($matrix[0]);
        $this->prefix = [array_fill(0, $cols + 1, 0)];
        for ($r = 1; $r <= $rows; $r++) {
            $row = [0];
            $rowSum = 0;
            for ($c = 1; $c <= $cols; $c++) {
                $rowSum += $matrix[$r - 1][$c - 1];
                $row[] = $this->prefix[$r - 1][$c] + $rowSum;
            }
            $this->prefix[] = $row;
        }
    }

    function sumRegion(int $top, int $left, int $bottom, int $right): int {
        $p = $this->prefix;
        return $p[$bottom + 1][$right + 1] - $p[$top][$right + 1]
            - $p[$bottom + 1][$left] + $p[$top][$left];
    }
}

$matrix = [[2, -1, 4], [3, 5, -2], [-4, 6, 1]];
$tests = [[1, 1, 2, 2, 10], [0, 0, 2, 2, 14], [0, 0, 0, 2, 5],
          [0, 2, 2, 2, 3], [2, 0, 2, 0, -4], [1, 0, 1, 1, 8]];
$table = new NumMatrix($matrix);
foreach ($tests as [$top, $left, $bottom, $right, $expected]) {
    if (scan($matrix, $top, $left, $bottom, $right) !== $expected ||
        $table->sumRegion($top, $left, $bottom, $right) !== $expected) throw new RuntimeException("failed");
}
printf("%d/%d ca đúng\n", count($tests), count($tests));
