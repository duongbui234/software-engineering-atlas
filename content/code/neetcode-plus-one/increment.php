<?php

function plusOneFull(array $digits): array {
    $result = array_fill(0, count($digits) + 1, 0);
    $carry = 1;
    for ($i = count($digits) - 1; $i >= 0; --$i) {
        $sum = $digits[$i] + $carry;
        $result[$i + 1] = $sum % 10;
        $carry = intdiv($sum, 10);
    }
    $result[0] = $carry;
    return $carry === 0 ? array_slice($result, 1) : $result;
}

function plusOne(array $digits): array {
    for ($i = count($digits) - 1; $i >= 0; --$i) {
        if ($digits[$i] < 9) {
            ++$digits[$i];
            return $digits;
        }
        $digits[$i] = 0;
    }
    return [1, ...$digits];
}

$cases = [
    [[0], [1]],
    [[8], [9]],
    [[1, 2, 9, 9], [1, 3, 0, 0]],
    [[9, 0, 9], [9, 1, 0]],
    [[9], [1, 0]],
    [array_fill(0, 100, 9), [1, ...array_fill(0, 100, 0)]],
    [[1, ...array_fill(0, 99, 0)], [1, ...array_fill(0, 98, 0), 1]],
];
foreach ($cases as [$digits, $want]) {
    if (plusOneFull($digits) !== $want || plusOne($digits) !== $want) {
        throw new RuntimeException(implode('', $digits));
    }
}
echo count($cases), '/', count($cases), " ca đúng", PHP_EOL;
