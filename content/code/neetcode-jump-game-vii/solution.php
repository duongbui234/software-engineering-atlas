<?php

function scan(string $s, int $low, int $high): bool {
    $n = strlen($s);
    $reachable = array_fill(0, $n, false);
    $reachable[0] = true;
    for ($i = 1; $i < $n; $i++) {
        if ($s[$i] === '1') continue;
        for ($j = max(0, $i - $high); $j <= $i - $low; $j++) {
            if ($reachable[$j]) {
                $reachable[$i] = true;
                break;
            }
        }
    }
    return $reachable[$n - 1];
}

function frontier(string $s, int $low, int $high): bool {
    $last = strlen($s) - 1;
    $queue = [0];
    $scanned = 0;
    for ($head = 0; $head < count($queue); $head++) {
        $i = $queue[$head];
        if ($i === $last) return true;
        $end = min($last, $i + $high);
        for ($j = max($i + $low, $scanned + 1); $j <= $end; $j++) {
            if ($s[$j] === '0') $queue[] = $j;
        }
        $scanned = $end;
    }
    return false;
}

function window(string $s, int $low, int $high): bool {
    $n = strlen($s);
    $reachable = array_fill(0, $n, false);
    $reachable[0] = true;
    $count = 0;
    for ($i = 1; $i < $n; $i++) {
        $enter = $i - $low;
        $leave = $i - $high - 1;
        if ($enter >= 0 && $reachable[$enter]) $count++;
        if ($leave >= 0 && $reachable[$leave]) $count--;
        $reachable[$i] = $s[$i] === '0' && $count > 0;
    }
    return $reachable[$n - 1];
}

$cases = [
    ["0010010", 2, 3, true],
    ["0011110", 2, 3, false],
    ["00", 1, 1, true],
    ["01", 1, 1, false],
    ["000100", 2, 2, false],
    ["00100", 1, 2, true],
    ["0101000", 2, 3, true],
    ["0000001", 1, 5, false],
    ["0000000", 4, 4, false],
];
foreach ($cases as [$s, $low, $high, $expected]) {
    foreach (['scan', 'frontier', 'window'] as $solve) {
        if ($solve($s, $low, $high) !== $expected) throw new RuntimeException('unexpected result');
    }
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
