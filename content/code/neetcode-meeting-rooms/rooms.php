<?php
// Meeting Rooms (LeetCode 252): vét cạn so mọi cặp, và cách chính sắp theo điểm đầu rồi so mỗi khoảng với khoảng liền trước
// Cuộc họp là khoảng nửa mở [start, end): chạm nhau ở một điểm không tính là chồng
// Chạy: php -d xdebug.mode=off rooms.php

// Vét cạn: so mọi cặp khoảng, chồng khi a.start < b.end và b.start < a.end (nửa mở)
function canAttendBrute(array $meetings): bool {
    $n = count($meetings);
    for ($i = 0; $i < $n; $i++) {
        for ($j = $i + 1; $j < $n; $j++) {
            [$aS, $aE] = $meetings[$i];
            [$bS, $bE] = $meetings[$j];
            if ($aS < $bE && $bS < $aE) return false; // hai cuộc chồng nhau: một người không dự hết được
        }
    }
    return true;
}

// Cách chính: sắp theo điểm đầu, mỗi cuộc chỉ cần so với cuộc liền trước trong thứ tự đã sắp
function canAttendMeetings(array $meetings): bool {
    usort($meetings, fn($a, $b) => $a[0] <=> $b[0]);
    for ($i = 1; $i < count($meetings); $i++) {
        if ($meetings[$i][0] < $meetings[$i - 1][1]) return false; // bắt đầu trước khi cuộc liền trước kết thúc: chồng
    }
    return true;
}

// Bản sai: dùng <= thay vì < nên chạm nhau cũng bị tính là chồng
function canAttendTouchIsOverlap(array $meetings): bool {
    usort($meetings, fn($a, $b) => $a[0] <=> $b[0]);
    for ($i = 1; $i < count($meetings); $i++) {
        if ($meetings[$i][0] <= $meetings[$i - 1][1]) return false; // sai: chạm đúng lúc cuộc trước kết thúc vẫn coi là chồng
    }
    return true;
}

$cases = [
    [[[3, 8]], true],
    [[[1, 4], [4, 6]], true],
    [[[1, 5], [2, 6], [3, 7]], false],
    [[[1, 3], [5, 8], [10, 12]], true],
    [[[9, 12], [1, 4], [2, 10], [5, 7]], false],
    [[[0, 10], [1, 2], [3, 4]], false],
    [[[2, 5], [2, 5], [2, 5]], false],
    [[[1, 2], [2, 3], [3, 4], [4, 5]], true],
];
$ok = 0;
foreach ($cases as [$ms, $want]) {
    $got = [canAttendBrute($ms), canAttendMeetings($ms)];
    if ($got[0] === $want && $got[1] === $want) $ok++;
    else echo "sai ở " . json_encode($ms) . " " . json_encode($got) . "\n";
}
echo "$ok/" . count($cases) . " ca đúng\n";

// Đối chiếu: mọi danh sách 1–4 cuộc họp lấy từ 10 khoảng [s, e) với 0 ≤ s < e ≤ 4
$spans = [];
for ($s = 0; $s <= 4; $s++) for ($e = $s + 1; $e <= 4; $e++) $spans[] = [$s, $e];
$total = 0;
$good = 0;
$wrong = 0;
function walk(array $ms, array $spans, array &$counters): void {
    if (count($ms) > 0) {
        $counters['total']++;
        $b = canAttendBrute($ms);
        if ($b === canAttendMeetings($ms)) $counters['good']++;
        if ($b !== canAttendTouchIsOverlap($ms)) $counters['wrong']++;
    }
    if (count($ms) === 4) return;
    foreach ($spans as $sp) {
        walk([...$ms, $sp], $spans, $counters);
    }
}
$counters = ['total' => 0, 'good' => 0, 'wrong' => 0];
walk([], $spans, $counters);
echo "{$counters['good']}/{$counters['total']} ca đúng (đối chiếu vét cạn)\n";
echo "Chạm nhau mà tính là chồng (dùng <= thay vì <): sai {$counters['wrong']}/{$counters['total']} ca\n";
