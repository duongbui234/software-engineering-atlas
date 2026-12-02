<?php

function collideByRescan(array $asteroids): array {
    $alive = $asteroids;
    while (true) {
        $i = 0;
        while ($i + 1 < count($alive) && !($alive[$i] > 0 && $alive[$i + 1] < 0)) $i++;
        if ($i + 1 >= count($alive)) return $alive;
        $left = $alive[$i];
        $right = -$alive[$i + 1];
        if ($left === $right) array_splice($alive, $i, 2);
        else array_splice($alive, $left < $right ? $i : $i + 1, 1);
    }
}

function asteroidCollision(array $asteroids): array {
    $alive = [];
    foreach ($asteroids as $asteroid) {
        while ($asteroid < 0 && $alive && end($alive) > 0 && end($alive) < -$asteroid) {
            array_pop($alive);
        }
        $top = $alive ? end($alive) : 0;
        if ($asteroid > 0 || $top <= 0) $alive[] = $asteroid;
        elseif ($top === -$asteroid) array_pop($alive);
    }
    return $alive;
}

$cases = [
    [[4, 7, -7, -2], [4]],
    [[-8, 2, 3, -5], [-8, -5]],
    [[6, -4, 3], [6, 3]],
    [[-6, 5], [-6, 5]],
    [[90, 3, 5, -9], [90]],
    [[2, 4, -9], [-9]],
    [[12, -12], []],
    [[-4, -2], [-4, -2]],
    [[1, 2, 3], [1, 2, 3]],
];
foreach ($cases as [$input, $expected]) {
    if (asteroidCollision($input) !== $expected || collideByRescan($input) !== $expected) {
        throw new RuntimeException(json_encode($input));
    }
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
