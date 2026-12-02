<?php
declare(strict_types=1);

function check(bool $ok): void {
    if (!$ok) {
        throw new RuntimeException("Sai kết quả");
    }
}

function brute(int $k, int $w, array $profits, array $capital): int {
    $used = array_fill(0, count($profits), false);
    $visit = function (int $remaining, int $funds) use (&$visit, &$used, $profits, $capital): int {
        $best = $funds;
        if ($remaining === 0) {
            return $best;
        }
        foreach ($profits as $i => $profit) {
            if ($used[$i] || $capital[$i] > $funds) {
                continue;
            }
            $used[$i] = true;
            $best = max($best, $visit($remaining - 1, $funds + $profit));
            $used[$i] = false;
        }
        return $best;
    };
    return $visit(min($k, count($profits)), $w);
}

function byScan(int $k, int $w, array $profits, array $capital): int {
    $used = array_fill(0, count($profits), false);
    for ($round = 0; $round < $k; $round++) {
        $best = -1;
        foreach ($profits as $i => $profit) {
            if (!$used[$i] && $capital[$i] <= $w && ($best < 0 || $profit > $profits[$best])) {
                $best = $i;
            }
        }
        if ($best < 0 || $profits[$best] === 0) {
            break;
        }
        $used[$best] = true;
        $w += $profits[$best];
    }
    return $w;
}

function byHeap(int $k, int $w, array $profits, array $capital): int {
    $projects = [];
    foreach ($capital as $i => $required) {
        $projects[] = [$required, $profits[$i]];
    }
    usort($projects, fn(array $a, array $b): int => $a[0] <=> $b[0]);
    $ready = new SplPriorityQueue();
    $next = 0;
    $n = count($projects);
    for ($round = 0; $round < $k; $round++) {
        while ($next < $n && $projects[$next][0] <= $w) {
            $profit = $projects[$next][1];
            $ready->insert($profit, $profit);
            $next++;
        }
        if ($ready->isEmpty()) {
            break;
        }
        $profit = $ready->extract();
        if ($profit === 0) {
            break;
        }
        $w += $profit;
    }
    return $w;
}

$cases = [
    [2, 1, [2, 8, 4], [1, 3, 2], 11], [1, 3, [7, 4], [3, 0], 10],
    [4, 0, [2, 8], [1, 2], 0], [5, 0, [0, 8], [0, 1], 0],
    [5, 4, [1, 2], [4, 4], 7], [2, 0, [2, 2, 9], [0, 0, 2], 11],
    [1, 1000000000, [10000], [1000000000], 1000010000], [3, 2, [1, 1, 6, 10], [2, 3, 4, 9], 10],
];
foreach ($cases as [$k, $w, $profits, $capital, $expected]) {
    foreach (["brute", "byScan", "byHeap"] as $solve) {
        check($solve($k, $w, $profits, $capital) === $expected);
    }
}

printf("%d/%d ca đúng\n", count($cases), count($cases));
