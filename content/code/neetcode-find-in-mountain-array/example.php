<?php

final class MountainArray {
    public int $calls = 0;

    function __construct(private array $values) {}

    function length(): int {
        return count($this->values);
    }

    function get(int $i): int {
        if ($i < 0 || $i >= $this->length()) throw new OutOfBoundsException((string) $i);
        $this->calls++;
        return $this->values[$i];
    }
}

function scan(MountainArray $a, int $x): int {
    for ($i = 0; $i < $a->length(); $i++) if ($a->get($i) === $x) return $i;
    return -1;
}

function searchSide(MountainArray $a, int $x, int $lo, int $hi, bool $ascending): int {
    while ($lo < $hi) {
        $mid = $lo + intdiv($hi - $lo, 2);
        $value = $a->get($mid);
        if ($value === $x) return $mid;
        if ($ascending ? $value < $x : $value > $x) $lo = $mid + 1;
        else $hi = $mid;
    }
    return -1;
}

function find(MountainArray $a, int $x): int {
    $lo = 0;
    $hi = $a->length() - 1;
    while ($lo < $hi) {
        $mid = $lo + intdiv($hi - $lo, 2);
        if ($a->get($mid) < $a->get($mid + 1)) $lo = $mid + 1;
        else $hi = $mid;
    }
    $left = searchSide($a, $x, 0, $lo + 1, true);
    return $left === -1 ? searchSide($a, $x, $lo + 1, $a->length(), false) : $left;
}

$cases = [
    [[1, 4, 1], 1, 0],
    [[1, 4, 1], 4, 1],
    [[1, 4, 1], 0, -1],
    [[2, 6, 9, 7, 3], 7, 3],
    [[1, 5, 8, 12, 10, 8, 3], 8, 2],
    [[3, 11, 6, 4], 3, 0],
    [[5, 12, 9, 2], 2, 3],
    [array_map(fn($i) => 2 * min($i, 10000 - $i), range(0, 9999)), 9999, -1],
];
foreach ($cases as $i => [$values, $x, $expected]) {
    $baseline = new MountainArray($values);
    $candidate = new MountainArray($values);
    if (scan($baseline, $x) !== $expected || find($candidate, $x) !== $expected
            || $candidate->calls > 100) {
        throw new RuntimeException("case " . ($i + 1));
    }
    if (count($values) === 10000) {
        printf("get(10000): scan=%d, binary=%d\n", $baseline->calls, $candidate->calls);
    }
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
