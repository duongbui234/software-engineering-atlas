<?php

function calPoints(array $operations): int {
    $scores = [];
    foreach ($operations as $op) {
        $n = count($scores);
        switch ($op) {
            case "C":
                array_pop($scores);
                break;
            case "D":
                $scores[] = 2 * $scores[$n - 1];
                break;
            case "+":
                $scores[] = $scores[$n - 2] + $scores[$n - 1];
                break;
            default:
                $scores[] = (int) $op;
        }
    }
    return array_sum($scores);
}

$cases = [
    [["-4", "6", "+", "D", "C", "+"], 12],
    [["7", "C"], 0],
    [["-3", "D", "+"], -18],
    [["1", "2", "+", "+"], 11],
    [["3", "C", "-8", "D"], -24],
    [["0", "D", "C", "0", "+"], 0],
    [["30000", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D"], 983010000],
];
foreach ($cases as [$input, $expected]) {
    if (calPoints($input) !== $expected) {
        throw new RuntimeException(json_encode($input));
    }
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
