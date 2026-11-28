<?php
// Merge Intervals (LeetCode 56): vét cạn gộp từng cặp, sắp theo đầu trái rồi quét, đếm theo đầu trái
// Chạy: php merge.php

$steps = 0;

// Khoảng đóng [a, b] và [c, d] chồng nhau khi a <= d và c <= b (chạm nhau ở một đầu cũng tính)
function overlap(array $x, array $y): bool {
    return $x[0] <= $y[1] && $y[0] <= $x[1];
}

function byStart(array $a, array $b): int {
    return [$a[0], $a[1]] <=> [$b[0], $b[1]];
}

// Vét cạn: còn cặp nào chồng nhau thì gộp cặp đó rồi quét lại từ đầu, O(n³) trường hợp xấu
function mergeBrute(array $intervals): array {
    global $steps;
    $list = $intervals; // mảng PHP được chép khi gán
    $changed = true;
    while ($changed) {
        $changed = false;
        $n = count($list);
        for ($i = 0; $i < $n && !$changed; $i++) {
            for ($j = $i + 1; $j < $n; $j++) {
                $steps++;
                if (overlap($list[$i], $list[$j])) {
                    $list[$i] = [min($list[$i][0], $list[$j][0]), max($list[$i][1], $list[$j][1])];
                    array_splice($list, $j, 1);
                    $changed = true;
                    break;
                }
            }
        }
    }
    usort($list, 'byStart');
    return $list;
}

// Cách chính: sắp theo đầu trái, mỗi khoảng chỉ cần so với khoảng vừa gộp cuối cùng
function mergeIntervals(array $intervals): array {
    usort($intervals, fn($a, $b) => $a[0] <=> $b[0]); // usort đánh lại chỉ số 0..n-1
    $out = [$intervals[0]];
    $n = count($intervals);
    for ($i = 1; $i < $n; $i++) {
        $last = count($out) - 1;
        if ($intervals[$i][0] <= $out[$last][1]) {
            $out[$last][1] = max($out[$last][1], $intervals[$i][1]); // khoảng sau có thể nằm gọn trong khoảng trước
        } else {
            $out[] = $intervals[$i]; // có khe hở: khoảng đang gộp đã xong
        }
    }
    return $out;
}

// Đếm theo đầu trái: far[v] = đầu phải xa nhất của các khoảng bắt đầu ở v, O(n + V)
function mergeBucket(array $intervals): array {
    $maxV = 0;
    foreach ($intervals as [, $e]) $maxV = max($maxV, $e);
    $far = array_fill(0, $maxV + 1, -1);
    foreach ($intervals as [$s, $e]) if ($e > $far[$s]) $far[$s] = $e;
    $out = [];
    for ($v = 0; $v <= $maxV; $v++) {
        if ($far[$v] < 0) continue;
        $last = count($out) - 1;
        if ($last >= 0 && $v <= $out[$last][1]) $out[$last][1] = max($out[$last][1], $far[$v]);
        else $out[] = [$v, $far[$v]];
    }
    return $out;
}

// Bản sai 1: không sắp xếp, vẫn chỉ so với khoảng cuối
function mergeNoSort(array $intervals): array {
    $out = [$intervals[0]];
    for ($i = 1; $i < count($intervals); $i++) {
        [$s, $e] = $intervals[$i];
        $last = count($out) - 1;
        if ($s <= $out[$last][1] && $out[$last][0] <= $e) {
            $out[$last] = [min($out[$last][0], $s), max($out[$last][1], $e)];
        } else $out[] = [$s, $e];
    }
    usort($out, 'byStart');
    return $out;
}

// Bản sai 2: bỏ max, gán thẳng end của khoảng sau
function mergeNoMax(array $intervals): array {
    usort($intervals, fn($a, $b) => $a[0] <=> $b[0]);
    $out = [$intervals[0]];
    for ($i = 1; $i < count($intervals); $i++) {
        $last = count($out) - 1;
        if ($intervals[$i][0] <= $out[$last][1]) $out[$last][1] = $intervals[$i][1];
        else $out[] = $intervals[$i];
    }
    return $out;
}

// Bản sai 3: so bằng <, hai khoảng chỉ chạm nhau ở một đầu không được gộp
function mergeStrict(array $intervals): array {
    usort($intervals, fn($a, $b) => $a[0] <=> $b[0]);
    $out = [$intervals[0]];
    for ($i = 1; $i < count($intervals); $i++) {
        $last = count($out) - 1;
        if ($intervals[$i][0] < $out[$last][1]) $out[$last][1] = max($out[$last][1], $intervals[$i][1]);
        else $out[] = $intervals[$i];
    }
    return $out;
}

$cases = [
    [[[5, 5]], [[5, 5]]],
    [[[1, 2], [3, 4]], [[1, 2], [3, 4]]],
    [[[2, 5], [5, 9]], [[2, 9]]],
    [[[1, 10], [2, 3], [4, 5]], [[1, 10]]],
    [[[6, 8], [1, 3], [2, 4]], [[1, 4], [6, 8]]],
    [[[3, 3], [3, 3]], [[3, 3]]],
    [[[0, 0], [1, 1]], [[0, 0], [1, 1]]],
    [[[1, 3], [7, 9], [2, 8]], [[1, 9]]],
    [[[0, 10000], [5000, 5000]], [[0, 10000]]],
    [[[4, 6], [1, 2], [9, 12], [5, 7], [11, 11]], [[1, 2], [4, 7], [9, 12]]],
];
$ok = 0;
foreach ($cases as [$in, $want]) {
    if (mergeBrute($in) === $want && mergeIntervals($in) === $want && mergeBucket($in) === $want) $ok++;
    else echo "sai ở ", json_encode($in), "\n";
}
echo "$ok/" . count($cases) . " ca đúng\n";

// Đối chiếu: mọi danh sách 1–4 khoảng [s, e] với 0 <= s <= e <= 3
$pool = [];
for ($s = 0; $s <= 3; $s++) for ($e = $s; $e <= 3; $e++) $pool[] = [$s, $e];
$total = 0;
$good = 0;
$wrong = [0, 0, 0];
function walk(array $list): void {
    global $pool, $total, $good, $wrong;
    if ($list) {
        $total++;
        $b = mergeBrute($list);
        if ($b === mergeIntervals($list) && $b === mergeBucket($list)) $good++;
        foreach (['mergeNoSort', 'mergeNoMax', 'mergeStrict'] as $k => $f) {
            if ($f($list) !== $b) $wrong[$k]++;
        }
    }
    if (count($list) === 4) return;
    foreach ($pool as $iv) walk([...$list, $iv]);
}
walk([]);
echo "$good/$total ca đúng (đối chiếu vét cạn)\n";
echo "Không sắp xếp: sai {$wrong[0]}/$total ca\n";
echo "Bỏ max (gán end của khoảng sau): sai {$wrong[1]}/$total ca\n";
echo "So bằng < (khoảng chạm nhau không gộp): sai {$wrong[2]}/$total ca\n";

// Đo: n = 5000 khoảng rời [2k, 2k + 1], xáo theo k = i * 2003 mod 5000
$n = 5000;
$big = [];
for ($i = 0; $i < $n; $i++) {
    $k = ($i * 2003) % $n;
    $big[] = [2 * $k, 2 * $k + 1];
}
$steps = 0;
$t0 = hrtime(true);
$b = mergeBrute($big);
$bruteMs = (hrtime(true) - $t0) / 1e6;
$t0 = hrtime(true);
$m = mergeIntervals($big);
$sortMs = (hrtime(true) - $t0) / 1e6;
$t0 = hrtime(true);
$k = mergeBucket($big);
$bucketMs = (hrtime(true) - $t0) / 1e6;
$match = ($b === $m && $b === $k) ? 'khớp' : 'lệch';
printf("n = %d, %d khoảng (%s): vét cạn %d lần so cặp (%.1f ms), sắp + quét %.2f ms, đếm theo đầu trái %.2f ms\n",
    $n, count($m), $match, $steps, $bruteMs, $sortMs, $bucketMs);
