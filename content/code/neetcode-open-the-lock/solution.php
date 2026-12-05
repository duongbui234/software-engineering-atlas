<?php
// LeetCode 752. Open the Lock: BFS trên đồ thị ẩn 10 000 trạng thái.
// Chạy: php solution.php

// Trạng thái "0429" được mã hóa thành số 429; vòng thứ p ứng với lũy thừa 10^p.
const POW = [1, 10, 100, 1000];

// Tám hàng xóm: mỗi vòng xoay lên hoặc xuống một nấc, 9 lên thành 0, 0 xuống thành 9.
function neighbors(int $state): array {
    $out = [];
    foreach (POW as $pw) {
        $d = intdiv($state, $pw) % 10;
        $base = $state - $d * $pw;
        $out[] = $base + ($d + 1) % 10 * $pw;
        $out[] = $base + ($d + 9) % 10 * $pw;
    }
    return $out;
}

// Ép "0042" thành số 42. Khóa mảng PHP kiểu "0042" vẫn là chuỗi, không phải số 42.
function blockedOf(array $deadends): array {
    $blocked = [];
    foreach ($deadends as $d) $blocked[(int) $d] = true;
    return $blocked;
}

// Cách 1: BFS một chiều từ "0000"; đánh dấu khi đưa vào hàng.
function openLockBfs(array $deadends, string $target): int {
    $blocked = blockedOf($deadends);
    $goal = (int) $target;
    if (isset($blocked[0])) return -1;
    if ($goal === 0) return 0;
    $dist = [0 => 0];
    $queue = new SplQueue();
    $queue->enqueue(0);
    while (!$queue->isEmpty()) {
        $state = $queue->dequeue();
        foreach (neighbors($state) as $next) {
            if (isset($blocked[$next]) || isset($dist[$next])) continue;
            $dist[$next] = $dist[$state] + 1;
            if ($next === $goal) return $dist[$next];
            $queue->enqueue($next);
        }
    }
    return -1;
}

// Cách 2: BFS hai đầu. Mỗi vòng mở rộng trọn một tầng của phía đang nhỏ hơn.
function openLockBidirectional(array $deadends, string $target): int {
    $blocked = blockedOf($deadends);
    $goal = (int) $target;
    if (isset($blocked[0])) return -1;
    if ($goal === 0) return 0;
    $side = [0 => 1, $goal => 2]; // 1: phía 0000 đã gặp, 2: phía đích đã gặp
    $front = [0];
    $back = [$goal];
    $frontSide = 1;
    $steps = 0;
    while ($front && $back) {
        if (count($front) > count($back)) {
            [$front, $back] = [$back, $front];
            $frontSide = 3 - $frontSide;
        }
        $steps++;
        $layer = [];
        foreach ($front as $state) {
            foreach (neighbors($state) as $next) {
                if (isset($blocked[$next])) continue;
                $seenBy = $side[$next] ?? 0;
                if ($seenBy === 3 - $frontSide) return $steps; // hai phía chạm nhau
                if ($seenBy === 0) {
                    $side[$next] = $frontSide;
                    $layer[] = $next;
                }
            }
        }
        $front = $layer;
    }
    return -1;
}

function ring(string $s): array {
    return array_map(fn ($n) => sprintf('%04d', $n), neighbors((int) $s));
}

$cases = [
    ['đích là 0000', [], '0000', 0],
    ['9 nằm cạnh 0', [], '0009', 1],
    ['xa nhất có thể', [], '5555', 20],
    ['0000 bị chặn', ['0000'], '8888', -1],
    ['đích bị vây kín', ring('3456'), '3456', -1],
    ['chỉ còn một lối ra', ['1000', '9000', '0100', '0900', '0010', '0090', '0001'], '0011', 6],
];

$ok = 0;
$total = count($cases) + 1;
foreach ($cases as [$name, $deadends, $target, $want]) {
    $a = openLockBfs($deadends, $target);
    $b = openLockBidirectional($deadends, $target);
    if ($a === $want && $b === $want) $ok++;
    else echo "SAI $name: muốn $want, được $a, $b\n";
}

$seed = 752;
function nextRand(): int {
    global $seed;
    $seed = $seed * 48271 % 2147483647;
    return $seed;
}

$randomOk = true;
for ($t = 0; $t < 300; $t++) {
    $deadends = [];
    for ($i = 0; $i < 300; $i++) $deadends[] = sprintf('%04d', nextRand() % 10000);
    $dead = array_flip($deadends);
    $target = sprintf('%04d', nextRand() % 10000);
    while (isset($dead[$target])) $target = sprintf('%04d', nextRand() % 10000);
    if (openLockBfs($deadends, $target) !== openLockBidirectional($deadends, $target)) $randomOk = false;
}
if ($randomOk) $ok++;
else echo "SAI: 300 bộ ngẫu nhiên\n";

echo "$ok/$total ca đúng\n";
