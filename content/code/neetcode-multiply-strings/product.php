<?php
declare(strict_types=1);

function render(array $digits): string {
    while (count($digits) > 1 && $digits[count($digits) - 1] === 0) array_pop($digits);
    return implode('', array_reverse($digits));
}

function multiplyRows(string $x, string $y): string {
    if (strlen($x) < strlen($y)) [$x, $y] = [$y, $x];
    $total = array_fill(0, strlen($x) + strlen($y), 0);
    for ($i = 0; $i < strlen($y); $i++) {
        $row = array_fill(0, count($total), 0);
        $factor = (int) $y[strlen($y) - 1 - $i];
        $carry = 0;
        for ($j = 0; $j < strlen($x); $j++) {
            $value = (int) $x[strlen($x) - 1 - $j] * $factor + $carry;
            $row[$i + $j] = $value % 10;
            $carry = intdiv($value, 10);
        }
        $row[$i + strlen($x)] = $carry;

        $carry = 0;
        foreach ($row as $k => $digit) {
            $value = $total[$k] + $digit + $carry;
            $total[$k] = $value % 10;
            $carry = intdiv($value, 10);
        }
    }
    return render($total);
}

function multiplyColumns(string $a, string $b): string {
    $digits = array_fill(0, strlen($a) + strlen($b), 0);
    for ($i = 0; $i < strlen($a); $i++) {
        $left = (int) $a[strlen($a) - 1 - $i];
        for ($j = 0; $j < strlen($b); $j++) {
            $digits[$i + $j] += $left * (int) $b[strlen($b) - 1 - $j];
        }
    }
    for ($k = 0; $k < count($digits) - 1; $k++) {
        $digits[$k + 1] += intdiv($digits[$k], 10);
        $digits[$k] %= 10;
    }
    return render($digits);
}

$nines = str_repeat('9', 200);
$cases = [
    ['41', '27', '1107'], ['56', '9', '504'], ['9', '56', '504'],
    ['0', '300', '0'], ['1', '7000', '7000'], ['98', '97', '9506'],
    [$nines, $nines, str_repeat('9', 199) . '8' . str_repeat('0', 199) . '1'],
];
foreach ($cases as [$a, $b, $expected]) {
    foreach (['multiplyRows', 'multiplyColumns'] as $solve) {
        if ($solve($a, $b) !== $expected) throw new RuntimeException("$solve($a, $b)");
    }
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
