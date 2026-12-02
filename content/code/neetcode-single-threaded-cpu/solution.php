<?php
declare(strict_types=1);

function scanOrder(array $tasks): array {
    $done = array_fill(0, count($tasks), false);
    $order = [];
    $now = 0;
    while (count($order) < count($tasks)) {
        $best = -1;
        $nextArrival = PHP_INT_MAX;
        foreach ($tasks as $id => [$enqueue, $duration]) {
            if ($done[$id]) continue;
            if ($enqueue > $now) {
                $nextArrival = min($nextArrival, $enqueue);
            } elseif ($best < 0 || $duration < $tasks[$best][1]) {
                $best = $id;
            }
        }
        if ($best < 0) {
            $now = $nextArrival;
            continue;
        }
        $now += $tasks[$best][1];
        $done[$best] = true;
        $order[] = $best;
    }
    return $order;
}

class ReadyTasks extends SplPriorityQueue {
    public function compare(mixed $a, mixed $b): int {
        return ($b[0] <=> $a[0]) ?: ($b[1] <=> $a[1]);
    }
}

function heapOrder(array $tasks): array {
    $arrivals = [];
    foreach ($tasks as $id => [$enqueue, $duration]) {
        $arrivals[] = [$enqueue, $duration, $id];
    }
    usort($arrivals, fn ($a, $b) => $a[0] <=> $b[0]);
    $ready = new ReadyTasks();
    $order = [];
    $now = $next = 0;
    while (count($order) < count($tasks)) {
        if ($ready->isEmpty()) $now = max($now, $arrivals[$next][0]);
        while ($next < count($arrivals) && $arrivals[$next][0] <= $now) {
            [, $duration, $id] = $arrivals[$next++];
            $ready->insert([$duration, $id], [$duration, $id]);
        }
        [$duration, $id] = $ready->extract();
        $order[] = $id;
        $now += $duration;
    }
    return $order;
}

$cases = [
    [[[4, 6]], [0]],
    [[[8, 2], [1, 3], [1, 3], [4, 1], [3, 4]], [1, 3, 2, 0, 4]],
    [[[2, 5], [3, 1], [7, 1], [1, 1]], [3, 0, 1, 2]],
    [[[50, 1], [1, 1], [20, 2]], [1, 2, 0]],
    [[[1, 1_000_000_000], [2, 1_000_000_000], [3, 1_000_000_000], [1_000_000_000, 1]], [0, 3, 1, 2]],
    [[[6, 4], [6, 2], [6, 2], [6, 1]], [3, 1, 2, 0]],
];
foreach ($cases as [$tasks, $expected]) {
    if (scanOrder($tasks) !== $expected || heapOrder($tasks) !== $expected) {
        throw new RuntimeException("Kết quả sai");
    }
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
