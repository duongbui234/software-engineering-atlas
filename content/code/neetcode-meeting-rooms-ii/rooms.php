<?php
// Meeting Rooms II (LeetCode 253): vét cạn, min-heap giờ kết thúc, hai mảng đã sắp (quét), danh sách sự kiện +1/−1
// Cuộc họp là khoảng nửa mở [start, end): họp xong lúc 10 thì cuộc bắt đầu lúc 10 dùng lại được phòng đó
// Chạy: php -d xdebug.mode=off rooms.php

$steps = 0;

// Vét cạn: lúc đông nhất luôn rơi vào giờ bắt đầu của một cuộc họp, nên đếm số cuộc đang diễn ra ở từng giờ bắt đầu
function roomsBrute(array $meetings): int {
    global $steps;
    $best = 0;
    foreach ($meetings as [$t]) {
        $live = 0;
        foreach ($meetings as [$s, $e]) {
            if ($s <= $t && $t < $e) $live++; // nửa mở: cuộc kết thúc đúng lúc t không còn chiếm phòng
            $steps++;
        }
        $best = max($best, $live);
    }
    return $best;
}

// Heap: sắp theo giờ bắt đầu, heap giữ giờ kết thúc của các phòng đang dùng; phòng rảnh sớm nhất nằm ở đỉnh
function roomsHeap(array $meetings): int {
    usort($meetings, fn($a, $b) => $a[0] <=> $b[0]); // mảng truyền theo giá trị: không đụng mảng của người gọi
    $ends = new SplMinHeap();
    foreach ($meetings as [$s, $e]) {
        if (!$ends->isEmpty() && $ends->top() <= $s) $ends->extract(); // phòng đó đã trống: dùng lại
        $ends->insert($e);
    }
    return count($ends); // mỗi cuộc pop tối đa một lần nên heap không bao giờ co lại: cỡ cuối là cỡ lớn nhất
}

// Cách chính: hai mảng giờ bắt đầu và giờ kết thúc đã sắp, quét bằng hai con trỏ
function minMeetingRooms(array $meetings): int {
    $starts = array_column($meetings, 0);
    $ends = array_column($meetings, 1);
    sort($starts);
    sort($ends);
    $rooms = 0;
    $j = 0; // $ends[$j] là cuộc họp sớm kết thúc nhất chưa trả phòng
    foreach ($starts as $s) {
        if ($s >= $ends[$j]) $j++; // có cuộc đã xong trước hoặc đúng lúc s: lấy lại phòng của nó
        else $rooms++; // mọi phòng đều bận: mở thêm một phòng
    }
    return $rooms;
}

// Sự kiện: +1 ở giờ bắt đầu, −1 ở giờ kết thúc; cùng giờ thì kết thúc trước
function roomsEvents(array $meetings, bool $endFirst = true): int {
    $ev = [];
    foreach ($meetings as [$s, $e]) {
        $ev[] = [$s, 1];
        $ev[] = [$e, -1];
    }
    usort($ev, fn($a, $b) => ($a[0] <=> $b[0]) ?: ($endFirst ? $a[1] <=> $b[1] : $b[1] <=> $a[1]));
    $live = 0;
    $best = 0;
    foreach ($ev as [, $d]) {
        $live += $d;
        $best = max($best, $live);
    }
    return $best;
}

$cases = [
    [[[3, 8]], 1],
    [[[1, 4], [4, 6]], 1],
    [[[1, 5], [2, 6], [3, 7]], 3],
    [[[1, 3], [5, 8], [10, 12]], 1],
    [[[9, 12], [1, 4], [2, 10], [5, 7]], 2],
    [[[0, 10], [1, 2], [3, 4], [5, 6], [7, 8]], 2],
    [[[2, 5], [2, 5], [2, 5]], 3],
    [[[1, 10], [2, 3], [3, 4], [4, 5], [9, 12], [10, 11]], 2],
];
$ok = 0;
foreach ($cases as [$ms, $want]) {
    $got = [roomsBrute($ms), roomsHeap($ms), minMeetingRooms($ms), roomsEvents($ms)];
    if (count(array_filter($got, fn($x) => $x !== $want)) === 0) $ok++;
    else echo 'sai ở ', json_encode($ms), ' ', json_encode($got), "\n";
}
echo "$ok/" . count($cases) . " ca đúng\n";

// Đối chiếu: mọi danh sách 1–4 cuộc họp lấy từ 10 khoảng [s, e) với 0 ≤ s < e ≤ 4
$spans = [];
for ($s = 0; $s <= 4; $s++) for ($e = $s + 1; $e <= 4; $e++) $spans[] = [$s, $e];
$total = 0;
$good = 0;
$wrong = 0;
function walk(array $ms): void {
    global $spans, $total, $good, $wrong;
    if ($ms) {
        $total++;
        $b = roomsBrute($ms);
        if ($b === roomsHeap($ms) && $b === minMeetingRooms($ms) && $b === roomsEvents($ms)) $good++;
        if ($b !== roomsEvents($ms, false)) $wrong++;
    }
    if (count($ms) === 4) return;
    foreach ($spans as $sp) walk([...$ms, $sp]);
}
walk([]);
echo "$good/$total ca đúng (đối chiếu vét cạn)\n";
echo "Cùng giờ mà xếp bắt đầu trước kết thúc: sai $wrong/$total ca\n";

// Đo: n = 5000 cuộc họp, start = (i·7919) mod 100000, dài 1 + (i·104729) mod 2000
$n = 5000;
$big = [];
for ($i = 0; $i < $n; $i++) {
    $s = ($i * 7919) % 100000;
    $big[] = [$s, $s + 1 + ($i * 104729) % 2000];
}
$steps = 0;
$t0 = hrtime(true);
$rb = roomsBrute($big);
$bruteMs = (hrtime(true) - $t0) / 1e6;
$t0 = hrtime(true);
$rh = roomsHeap($big);
$heapMs = (hrtime(true) - $t0) / 1e6;
$t0 = hrtime(true);
$rs = minMeetingRooms($big);
$sweepMs = (hrtime(true) - $t0) / 1e6;
$match = $rb === $rh && $rh === $rs ? 'khớp' : 'lệch';
printf("n = %d, %d phòng (%s): vét cạn %d phép so (%.1f ms), heap %.2f ms, quét %.2f ms\n", $n, $rs, $match, $steps, $bruteMs, $heapMs, $sweepMs);
