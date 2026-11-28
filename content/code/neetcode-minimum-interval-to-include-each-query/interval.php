<?php
// Minimum Interval to Include Each Query (LeetCode 1851): khoảng [left, right] đóng, trả lời offline theo truy vấn tăng dần
// Với mỗi truy vấn q, trả về kích thước (right - left + 1) của khoảng nhỏ nhất chứa q, hoặc -1 nếu không khoảng nào chứa q
// Chạy: php -d xdebug.mode=off interval.php

// Vét cạn: với mỗi truy vấn, quét hết khoảng, giữ kích thước nhỏ nhất trong số khoảng chứa truy vấn đó
function bruteMinInterval(array $intervals, array $queries): array {
    $out = [];
    foreach ($queries as $q) {
        $best = -1;
        foreach ($intervals as [$l, $r]) {
            if ($l <= $q && $q <= $r) { // đóng cả hai đầu: chạm biên vẫn tính là chứa
                $size = $r - $l + 1;
                if ($best === -1 || $size < $best) $best = $size;
            }
        }
        $out[] = $best;
    }
    return $out;
}

// PairMinHeap: SplHeap so theo cả cặp [khóa, giá trị kèm theo] như tuple (khóa trước, hòa thì so giá trị kèm theo)
// — giống cách Python so sánh tuple — để kết quả của biến thể sai không phụ thuộc cách mỗi ngôn ngữ phá hòa.
// SplMinHeap mặc định so sánh "giá trị nhỏ hơn thì lên trước"; SplHeap::compare trả > 0 khi $value1 lên trước $value2.
class PairMinHeap extends SplHeap {
    protected function compare($a, $b): int {
        if ($a[0] !== $b[0]) return $b[0] <=> $a[0];
        return $b[1] <=> $a[1];
    }
}

// Cách chính: sắp truy vấn tăng dần (nhớ chỉ số gốc để trả lời đúng thứ tự), sắp khoảng theo điểm trái,
// mở khoảng vào heap theo kích thước khi điểm trái của nó không vượt q, bỏ khoảng đã hết hạn (điểm phải < q)
function minInterval(array $intervals, array $queries): array {
    $n = count($queries);
    $order = range(0, $n - 1);
    usort($order, fn($a, $b) => $queries[$a] <=> $queries[$b]);
    $sorted = $intervals;
    usort($sorted, fn($a, $b) => $a[0] <=> $b[0]);
    $answer = array_fill(0, $n, -1);
    $heap = new PairMinHeap(); // mỗi phần tử [kích thước, điểm phải] của một khoảng đang mở
    $i = 0;
    $m = count($sorted);
    foreach ($order as $idx) {
        $q = $queries[$idx];
        while ($i < $m && $sorted[$i][0] <= $q) {
            [$l, $r] = $sorted[$i];
            $heap->insert([$r - $l + 1, $r]); // mở khoảng này: ghi kích thước (khóa so sánh) và điểm phải
            $i++;
        }
        while (!$heap->isEmpty() && $heap->top()[1] < $q) $heap->extract(); // hết hạn: điểm phải đã lùi lại sau truy vấn
        if (!$heap->isEmpty()) $answer[$idx] = $heap->top()[0];
    }
    return $answer;
}

// Biến thể sai: heap theo điểm phải (end) thay vì kích thước — đỉnh là khoảng hết hạn sớm nhất, không phải khoảng nhỏ nhất
function minIntervalWrongKey(array $intervals, array $queries): array {
    $n = count($queries);
    $order = range(0, $n - 1);
    usort($order, fn($a, $b) => $queries[$a] <=> $queries[$b]);
    $sorted = $intervals;
    usort($sorted, fn($a, $b) => $a[0] <=> $b[0]);
    $answer = array_fill(0, $n, -1);
    $heap = new PairMinHeap(); // giờ phần tử là [điểm phải, kích thước] -> so sai theo điểm phải
    $i = 0;
    $m = count($sorted);
    foreach ($order as $idx) {
        $q = $queries[$idx];
        while ($i < $m && $sorted[$i][0] <= $q) {
            [$l, $r] = $sorted[$i];
            $heap->insert([$r, $r - $l + 1]); // sai: khóa so sánh là điểm phải, không phải kích thước
            $i++;
        }
        while (!$heap->isEmpty() && $heap->top()[0] < $q) $heap->extract();
        if (!$heap->isEmpty()) $answer[$idx] = $heap->top()[1];
    }
    return $answer;
}

$casesIntervals = [
    [[1, 4], [2, 4], [3, 6], [4, 4]],
    [[2, 3], [2, 5], [1, 8], [20, 25]],
    [[5, 5]],
    [[1, 2], [8, 10]],
    [[1, 10], [1, 10], [1, 5]],
    [[1, 10]],
    [[1, 4], [4, 8]],
    [[1, 5], [2, 3]],
];
$casesQueries = [
    [2, 3, 4, 5],
    [2, 19, 5, 22],
    [5],
    [5],
    [3],
    [9, 1, 10, 11],
    [4],
    [2, 2, 2],
];
$casesWant = [
    [3, 3, 1, 4],
    [2, -1, 4, 6],
    [1],
    [-1],
    [5],
    [10, 10, 10, -1],
    [4],
    [2, 2, 2],
];
$ok = 0;
for ($c = 0; $c < count($casesIntervals); $c++) {
    $got = minInterval($casesIntervals[$c], $casesQueries[$c]);
    if ($got === $casesWant[$c]) $ok++;
    else echo 'sai ở ', json_encode($casesIntervals[$c]), ' ', json_encode($casesQueries[$c]), ' ', json_encode($got), "\n";
}
echo "$ok/" . count($casesIntervals) . " ca đúng\n";

// Đối chiếu: nhiều bộ (khoảng, truy vấn) nhỏ sinh ngẫu nhiên bằng một LCG (Park-Miller) để mọi ngôn ngữ ra cùng dữ liệu
$seed = 12345;
function rnd(): int {
    global $seed;
    $seed = ($seed * 48271) % 2147483647;
    return $seed;
}
function rndRange(int $n): int {
    return rnd() % $n;
}
$trials = 2000;
$good = 0;
$wrongKeyBad = 0;
for ($t = 0; $t < $trials; $t++) {
    $numIntervals = 1 + rndRange(30);
    $numQueries = 1 + rndRange(30);
    $intervals = [];
    for ($k = 0; $k < $numIntervals; $k++) {
        $l = 1 + rndRange(50);
        $sz = 1 + rndRange(20);
        $intervals[] = [$l, $l + $sz - 1];
    }
    $queries = [];
    for ($k = 0; $k < $numQueries; $k++) $queries[] = 1 + rndRange(70);
    $brute = bruteMinInterval($intervals, $queries);
    $got = minInterval($intervals, $queries);
    if ($got === $brute) $good++;
    $wrongGot = minIntervalWrongKey($intervals, $queries);
    if ($wrongGot !== $brute) $wrongKeyBad++;
}
echo "$good/$trials ca đúng (đối chiếu vét cạn)\n";
echo "Heap theo điểm phải thay vì kích thước: sai $wrongKeyBad/$trials ca\n";

// Đo: n = 100 000 khoảng, q = 100 000 truy vấn (đúng cỡ giới hạn đề), sinh có công thức để các ngôn ngữ ra cùng một ca
$n = 100000;
$qn = 100000;
$bigIntervals = [];
for ($i = 0; $i < $n; $i++) {
    $l = 1 + ($i * 9973) % 9000000;
    $sz = 1 + ($i * 7919) % 1000;
    $bigIntervals[] = [$l, $l + $sz - 1];
}
$bigQueries = [];
for ($j = 0; $j < $qn; $j++) $bigQueries[] = 1 + ($j * 15485) % 9500000;
$t0 = hrtime(true);
$bigAnswer = minInterval($bigIntervals, $bigQueries);
$ms = (hrtime(true) - $t0) / 1e6;
$unmatched = 0;
$sumValid = 0;
foreach ($bigAnswer as $a) {
    if ($a === -1) $unmatched++;
    else $sumValid += $a;
}
printf("n = %d, q = %d: heap %.2f ms (trên máy mình), %d truy vấn không khớp khoảng nào, tổng kích thước hợp lệ %d\n", $n, $qn, $ms, $unmatched, $sumValid);
