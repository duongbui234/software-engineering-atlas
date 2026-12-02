<?php
declare(strict_types=1);

function check(bool $ok): void {
    if (!$ok) {
        throw new RuntimeException("Sai kết quả");
    }
}

function counts(string $s): array {
    $left = array_fill(0, 26, 0);
    foreach (str_split($s) as $ch) {
        $left[ord($ch) - 97]++;
    }
    return $left;
}

function brute(string $s): string {
    $left = counts($s);
    $path = "";
    $visit = function () use (&$visit, &$left, &$path, $s): bool {
        if (strlen($path) === strlen($s)) {
            return true;
        }
        foreach ($left as $i => $n) {
            $ch = chr(97 + $i);
            if (!$n || str_ends_with($path, $ch)) {
                continue;
            }
            $left[$i]--;
            $path .= $ch;
            if ($visit()) {
                return true;
            }
            $path = substr($path, 0, -1);
            $left[$i]++;
        }
        return false;
    };
    return $visit() ? $path : "";
}

function byHeap(string $s): string {
    $queue = new SplPriorityQueue();
    $queue->setExtractFlags(SplPriorityQueue::EXTR_BOTH);
    foreach (counts($s) as $i => $n) {
        if ($n > 0) {
            $queue->insert($i, $n);
        }
    }
    $out = "";
    $heldId = -1;
    $heldCount = 0;
    while (!$queue->isEmpty()) {
        $item = $queue->extract();
        $out .= chr(97 + $item["data"]);
        if ($heldCount > 0) {
            $queue->insert($heldId, $heldCount);
        }
        $heldId = $item["data"];
        $heldCount = $item["priority"] - 1;
    }
    return $heldCount === 0 ? $out : "";
}

function bySlots(string $s): string {
    $left = counts($s);
    $n = strlen($s);
    $max = max($left);
    $most = array_search($max, $left, true);
    if ($max > intdiv($n + 1, 2)) {
        return "";
    }
    $out = str_repeat(" ", $n);
    $slot = 0;
    $order = array_merge([$most], array_diff(range(0, 25), [$most]));
    foreach ($order as $i) {
        for ($copies = 0; $copies < $left[$i]; $copies++) {
            if ($slot >= $n) {
                $slot = 1;
            }
            $out[$slot] = chr(97 + $i);
            $slot += 2;
        }
    }
    return $out;
}

$cases = [
    ["g", true], ["kkjkj", true], ["vvvvx", false], ["aabbcc", true],
    ["bbbddd", true], ["xxxxxyyyyyz", true], [str_repeat("z", 251) . str_repeat("a", 249), false],
    [str_repeat("m", 250) . str_repeat("n", 250), true],
];
foreach ($cases as [$s, $possible]) {
    $outputs = [byHeap($s), bySlots($s)];
    if (strlen($s) <= 12) {
        $outputs[] = brute($s);
    }
    foreach ($outputs as $out) {
        check(($out !== "") === $possible);
        if ($possible) {
            check(counts($out) === counts($s));
            check(preg_match('/(.)\1/', $out) === 0);
        }
    }
}

printf("%d/%d ca đúng\n", count($cases), count($cases));
