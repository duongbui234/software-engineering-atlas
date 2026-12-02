<?php
declare(strict_types=1);

function mostUsed(array $counts): int {
    $best = 0;
    foreach ($counts as $room => $count) {
        if ($count > $counts[$best]) $best = $room;
    }
    return $best;
}

function scanRooms(int $n, array $meetings): int {
    usort($meetings, fn ($a, $b) => $a[0] <=> $b[0]);
    $finish = $counts = array_fill(0, $n, 0);
    foreach ($meetings as [$start, $end]) {
        $best = 0;
        for ($room = 0; $room < $n; $room++) {
            if ($finish[$room] <= $start) {
                $best = $room;
                break;
            }
            if ($finish[$room] < $finish[$best]) $best = $room;
        }
        $finish[$best] = max($start, $finish[$best]) + ($end - $start);
        $counts[$best]++;
    }
    return mostUsed($counts);
}

class BusyRooms extends SplPriorityQueue {
    public function compare(mixed $a, mixed $b): int {
        return ($b[0] <=> $a[0]) ?: ($b[1] <=> $a[1]);
    }
}

function heapRooms(int $n, array $meetings): int {
    usort($meetings, fn ($a, $b) => $a[0] <=> $b[0]);
    $free = new SplPriorityQueue();
    $busy = new BusyRooms();
    for ($room = 0; $room < $n; $room++) $free->insert($room, -$room);
    $counts = array_fill(0, $n, 0);
    foreach ($meetings as [$start, $end]) {
        while (!$busy->isEmpty() && $busy->top()[0] <= $start) {
            [, $room] = $busy->extract();
            $free->insert($room, -$room);
        }
        if ($free->isEmpty()) {
            [$availableAt, $room] = $busy->extract();
            $end = $availableAt + ($end - $start);
        } else {
            $room = $free->extract();
        }
        $busy->insert([$end, $room], [$end, $room]);
        $counts[$room]++;
    }
    return mostUsed($counts);
}

$longQueue = [];
for ($s = 0; $s < 11_000; $s++) $longQueue[] = [$s, $s + ($s === 0 ? 500_000 : 400_000)];
$cases = [
    [1, [[4, 6], [1, 3]], 0],
    [2, [[9, 19], [11, 17], [17, 18], [19, 32]], 0],
    [2, [[0, 12], [3, 6], [4, 9], [18, 19]], 0],
    [2, [[5, 18], [0, 13], [4, 11], [3, 6]], 0],
    [2, [[0, 15], [1, 3], [2, 4], [4, 6]], 1],
    [2, $longQueue, 0],
];
foreach ($cases as [$rooms, $meetings, $expected]) {
    if (scanRooms($rooms, $meetings) !== $expected || heapRooms($rooms, $meetings) !== $expected) {
        throw new RuntimeException("Kết quả sai");
    }
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
