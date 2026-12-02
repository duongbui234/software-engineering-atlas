<?php
declare(strict_types=1);

function check(bool $ok): void {
    if (!$ok) {
        throw new RuntimeException("Sai kết quả");
    }
}

function blocked(string $out, int $i): bool {
    return str_ends_with($out, str_repeat(chr(97 + $i), 2));
}

function bruteLength(array $left): int {
    $path = "";
    $visit = function () use (&$visit, &$left, &$path): int {
        $best = strlen($path);
        for ($i = 0; $i < 3; $i++) {
            if (!$left[$i] || blocked($path, $i)) {
                continue;
            }
            $left[$i]--;
            $path .= chr(97 + $i);
            $best = max($best, $visit());
            $path = substr($path, 0, -1);
            $left[$i]++;
        }
        return $best;
    };
    return $visit();
}

function byScan(array $left): string {
    $out = "";
    while (true) {
        $best = -1;
        for ($i = 0; $i < 3; $i++) {
            if ($left[$i] && !blocked($out, $i) && ($best < 0 || $left[$i] > $left[$best])) {
                $best = $i;
            }
        }
        if ($best < 0) {
            return $out;
        }
        $out .= chr(97 + $best);
        $left[$best]--;
    }
}

function byHeap(array $inventory): string {
    $queue = new SplPriorityQueue();
    $queue->setExtractFlags(SplPriorityQueue::EXTR_BOTH);
    foreach ($inventory as $i => $n) {
        if ($n > 0) {
            $queue->insert($i, $n);
        }
    }
    $out = "";
    while (!$queue->isEmpty()) {
        $first = $queue->extract();
        $chosen = $first;
        if (blocked($out, $first["data"])) {
            if ($queue->isEmpty()) {
                break;
            }
            $chosen = $queue->extract();
            $queue->insert($first["data"], $first["priority"]);
        }
        $out .= chr(97 + $chosen["data"]);
        if ($chosen["priority"] > 1) {
            $queue->insert($chosen["data"], $chosen["priority"] - 1);
        }
    }
    return $out;
}

$cases = [
    [[0, 0, 4], 2], [[5, 0, 1], 5], [[2, 2, 2], 6], [[8, 1, 2], 11],
    [[12, 2, 1], 11], [[1, 3, 5], 9], [[100, 0, 0], 2], [[100, 100, 100], 300],
];
foreach ($cases as [$inventory, $expected]) {
    if (array_sum($inventory) <= 15) {
        check(bruteLength($inventory) === $expected);
    }
    foreach ([byScan($inventory), byHeap($inventory)] as $out) {
        check(strlen($out) === $expected);
        check(preg_match('/(.)\1\1/', $out) === 0);
        foreach ($inventory as $i => $n) {
            check(substr_count($out, chr(97 + $i)) <= $n);
        }
    }
}

printf("%d/%d ca đúng\n", count($cases), count($cases));
