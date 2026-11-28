<?php
// Non-overlapping Intervals (LeetCode 435): vét cạn mọi tập con, DP chuỗi dài nhất, tham lam theo đầu phải
// Quy ước: khoảng đóng [đầu, cuối], hai khoảng chỉ chạm nhau ([1,2] và [2,3]) KHÔNG tính là chồng
// Chạy: php -d xdebug.mode=off erase.php

$steps = 0;

// Chồng nhau khi mỗi khoảng bắt đầu trước khi khoảng kia kết thúc (dấu <, nên chạm nhau không tính)
function overlap(array $a, array $b): bool {
    return $a[0] < $b[1] && $b[0] < $a[1];
}

function byStart(array $x, array $y): int {
    return [$x[0], $x[1]] <=> [$y[0], $y[1]];
}

// Vét cạn: thử mọi tập con, giữ tập lớn nhất không có cặp nào chồng nhau
function eraseBrute(array $iv): int {
    $n = count($iv);
    $best = 0;
    for ($mask = 0; $mask < (1 << $n); $mask++) {
        $pick = [];
        for ($i = 0; $i < $n; $i++) if (($mask >> $i) & 1) $pick[] = $iv[$i];
        $fine = true;
        $m = count($pick);
        for ($i = 0; $i < $m && $fine; $i++)
            for ($j = $i + 1; $j < $m; $j++) if (overlap($pick[$i], $pick[$j])) $fine = false;
        if ($fine) $best = max($best, $m);
    }
    return $n - $best;
}

// DP: sắp theo đầu trái, keep[i] = chuỗi dài nhất kết thúc ở khoảng i (giống LIS), O(n²)
function eraseDP(array $a): int {
    global $steps;
    usort($a, 'byStart'); // mảng PHP truyền theo giá trị: sắp bản sao
    $n = count($a);
    $keep = array_fill(0, $n, 1);
    $best = 0;
    for ($i = 0; $i < $n; $i++) {
        $si = $a[$i][0];
        for ($j = 0; $j < $i; $j++) {
            if ($a[$j][1] <= $si) $keep[$i] = max($keep[$i], $keep[$j] + 1); // j xong trước khi i bắt đầu
        }
        $steps += $i;
        $best = max($best, $keep[$i]);
    }
    return $n - $best;
}

// Cách chính: sắp theo đầu phải, giữ khoảng nào bắt đầu không sớm hơn đầu phải của khoảng vừa giữ
function eraseOverlapIntervals(array $a): int {
    global $steps;
    usort($a, fn($x, $y) => [$x[1], $x[0]] <=> [$y[1], $y[0]]);
    $kept = 0;
    $lastEnd = PHP_INT_MIN; // đầu phải của khoảng giữ gần nhất
    foreach ($a as [$s, $e]) {
        $steps++;
        if ($s >= $lastEnd) {
            $kept++; // kết thúc sớm nhất trong số còn chọn được: giữ
            $lastEnd = $e;
        }
    }
    return count($a) - $kept;
}

// Biến thể tương đương: sắp theo đầu trái, gặp chồng thì bỏ khoảng có đầu phải lớn hơn
function eraseByStart(array $a): int {
    usort($a, 'byStart');
    $removed = 0;
    $prevEnd = $a[0][1];
    for ($i = 1; $i < count($a); $i++) {
        if ($a[$i][0] < $prevEnd) {
            $removed++;
            $prevEnd = min($prevEnd, $a[$i][1]); // giữ khoảng kết thúc sớm hơn
        } else $prevEnd = $a[$i][1];
    }
    return $removed;
}

// Bản sai 1: sắp theo đầu trái, gặp chồng thì luôn giữ khoảng đến trước
function eraseKeepFirst(array $a): int {
    usort($a, 'byStart');
    $removed = 0;
    $prevEnd = $a[0][1];
    for ($i = 1; $i < count($a); $i++) {
        if ($a[$i][0] < $prevEnd) $removed++;
        else $prevEnd = $a[$i][1];
    }
    return $removed;
}

// Bản sai 2: giữ khoảng ngắn nhất trước, miễn không chồng khoảng nào đã giữ
function eraseShortest(array $a): int {
    usort($a, fn($x, $y) => [$x[1] - $x[0], $x[0]] <=> [$y[1] - $y[0], $y[0]]);
    $kept = [];
    foreach ($a as $x) {
        $fine = true;
        foreach ($kept as $k) if (overlap($k, $x)) $fine = false;
        if ($fine) $kept[] = $x;
    }
    return count($a) - count($kept);
}

$cases = [
    [[[1, 2]], 0],
    [[[1, 3], [3, 5]], 0],
    [[[5, 8], [5, 8], [5, 8], [5, 8]], 3],
    [[[1, 10], [2, 3], [4, 5]], 1],
    [[[1, 5], [4, 7], [6, 10]], 1],
    [[[0, 2], [1, 3], [2, 4], [3, 5]], 2],
    [[[-5, -1], [-3, 2], [0, 4]], 1],
    [[[1, 100], [10, 20], [30, 40], [50, 60]], 1],
    [[[7, 9], [1, 3], [2, 8], [3, 6]], 1],
];
$ok = 0;
foreach ($cases as [$iv, $want]) {
    $got = [eraseBrute($iv), eraseDP($iv), eraseOverlapIntervals($iv), eraseByStart($iv)];
    if ($got === [$want, $want, $want, $want]) $ok++;
    else echo "sai ở " . json_encode($iv) . " " . json_encode($got) . "\n";
}
echo "$ok/" . count($cases) . " ca đúng\n";

// Đối chiếu: mọi dãy 1–4 khoảng có hai đầu trong 0..5 (15 khoảng khác nhau)
$pool = [];
for ($s = 0; $s <= 5; $s++) for ($e = $s + 1; $e <= 5; $e++) $pool[] = [$s, $e];
$total = $good = $wrongFirst = $wrongShort = 0;
function walk(array $cur): void {
    global $pool, $total, $good, $wrongFirst, $wrongShort;
    if ($cur) {
        $total++;
        $b = eraseBrute($cur);
        if ($b === eraseDP($cur) && $b === eraseOverlapIntervals($cur) && $b === eraseByStart($cur)) $good++;
        if ($b !== eraseKeepFirst($cur)) $wrongFirst++;
        if ($b !== eraseShortest($cur)) $wrongShort++;
    }
    if (count($cur) === 4) return;
    foreach ($pool as $p) walk([...$cur, $p]);
}
walk([]);
echo "$good/$total ca đúng (đối chiếu vét cạn)\n";
echo "Sắp theo đầu trái, giữ khoảng đến trước: sai $wrongFirst/$total ca\n";
echo "Giữ khoảng ngắn nhất trước: sai $wrongShort/$total ca\n";

// Đo: n = 10000 khoảng dựng theo công thức cố định
$n = 10000;
$big = [];
for ($i = 0; $i < $n; $i++) {
    $s = ($i * 37) % 10007;
    $big[] = [$s, $s + 1 + ($i * 13) % 50];
}
$steps = 0;
$t0 = hrtime(true);
$d = eraseDP($big);
$dpMs = (hrtime(true) - $t0) / 1e6;
$ds = $steps;
$steps = 0;
$t0 = hrtime(true);
$g = eraseOverlapIntervals($big);
$greedyMs = (hrtime(true) - $t0) / 1e6;
printf("n = %d, bỏ %d khoảng (%s): DP %d bước (%.1f ms), tham lam %d bước (%.2f ms)\n",
    $n, $g, $d === $g ? 'khớp' : 'lệch', $ds, $dpMs, $steps, $greedyMs);
