<?php
// LeetCode 698: Partition to K Equal Sum Subsets. Chạy: php -d xdebug.mode=off solution.php
// BEGIN SOLUTION
// Cách 1, đổ vào giỏ ngây thơ: lần lượt từng số, thử bỏ vào mọi giỏ còn chỗ. Tệ nhất k^n nhánh.
function naive(array $nums, int $k): bool {
    $total = array_sum($nums);
    if ($total % $k !== 0) return false;
    $target = intdiv($total, $k);
    $load = array_fill(0, $k, 0);
    $place = function (int $i) use (&$place, &$load, $nums, $k, $target): bool {
        // Hết số mà không giỏ nào vượt target: tổng là k·target nên mọi giỏ đều bằng target.
        if ($i === count($nums)) return true;
        for ($b = 0; $b < $k; $b++) {
            if ($load[$b] + $nums[$i] > $target) continue;
            $load[$b] += $nums[$i];
            if ($place($i + 1)) return true;
            $load[$b] -= $nums[$i]; // gỡ lựa chọn
        }
        return false;
    };
    return $place(0);
}

// Cách 2, đổ vào giỏ có cắt nhánh: số lớn trước, bỏ giỏ trùng tải, chỉ thử một giỏ rỗng.
function pruned(array $nums, int $k): bool {
    $total = array_sum($nums);
    if ($total % $k !== 0) return false;
    $target = intdiv($total, $k);
    rsort($nums); // mảng PHP truyền theo giá trị, sắp ở đây không đụng mảng của người gọi
    if ($nums[0] > $target) return false;
    $load = array_fill(0, $k, 0);
    $place = function (int $i) use (&$place, &$load, $nums, $k, $target): bool {
        if ($i === count($nums)) return true;
        $x = $nums[$i];
        for ($b = 0; $b < $k; $b++) {
            if ($load[$b] + $x > $target) continue;
            if ($b > 0 && $load[$b] === $load[$b - 1]) continue; // cùng tải với giỏ trước: nhánh y hệt đã thử
            $load[$b] += $x;
            if ($place($i + 1)) return true;
            $load[$b] -= $x;
            if ($load[$b] === 0) break; // vừa thử một giỏ rỗng mà hỏng: mọi giỏ rỗng khác cũng hỏng
        }
        return false;
    };
    return $place(0);
}

// Cách 3, lấp từng giỏ một trên mặt nạ "số nào đã dùng", nhớ các mặt nạ đã biết là bế tắc.
function byMask(array $nums, int $k): bool {
    $total = array_sum($nums);
    if ($total % $k !== 0) return false;
    $target = intdiv($total, $k);
    if (max($nums) > $target) return false;
    $n = count($nums);
    $full = (1 << $n) - 1;
    $dead = [];
    // cur luôn bằng tổng(mask) % target nên mask đủ làm khóa nhớ.
    $fill = function (int $mask, int $cur) use (&$fill, &$dead, $nums, $n, $full, $target): bool {
        if ($mask === $full) return true;
        if (isset($dead[$mask])) return false;
        for ($i = 0; $i < $n; $i++) {
            if (($mask & (1 << $i)) || $cur + $nums[$i] > $target) continue;
            $next = $cur + $nums[$i] === $target ? 0 : $cur + $nums[$i]; // giỏ đầy thì mở giỏ mới
            if ($fill($mask | (1 << $i), $next)) return true;
        }
        $dead[$mask] = true;
        return false;
    };
    return $fill(0, 0);
}

// Cách 4, DP trên tập con: dp[mask] = tải giỏ đang mở, -1 nếu không xếp được.
function subsetDp(array $nums, int $k): bool {
    $total = array_sum($nums);
    if ($total % $k !== 0) return false;
    $target = intdiv($total, $k);
    $n = count($nums);
    $dp = array_fill(0, 1 << $n, -1);
    $dp[0] = 0;
    for ($mask = 0; $mask < (1 << $n); $mask++) {
        if ($dp[$mask] < 0) continue;
        for ($i = 0; $i < $n; $i++) {
            if ($mask & (1 << $i)) continue;
            $s = $dp[$mask] + $nums[$i];
            if ($s <= $target) $dp[$mask | (1 << $i)] = $s % $target;
        }
    }
    return $dp[(1 << $n) - 1] === 0;
}
// END SOLUTION

// Đáp án mẫu: thử mọi cách gán mỗi số vào một trong k giỏ, chỉ dùng cho n nhỏ.
function reference(array $nums, int $k): bool {
    $total = array_sum($nums);
    if ($total % $k !== 0) return false;
    $ways = $k ** count($nums);
    for ($code = 0; $code < $ways; $code++) {
        $load = array_fill(0, $k, 0);
        $c = $code;
        foreach ($nums as $x) { $load[$c % $k] += $x; $c = intdiv($c, $k); }
        $all = true;
        foreach ($load as $l) if ($l !== intdiv($total, $k)) $all = false;
        if ($all) return true;
    }
    return false;
}

$methods = ['naive', 'pruned', 'byMask', 'subsetDp'];
$ok = 0;
$total = 0;
$hand = [
    [[5, 3, 2, 4, 1, 5], 4, true],
    [[6, 6, 6, 2], 2, false],
    [[2, 2, 3], 2, false],
    [[10, 1, 1], 2, false],
    [[9], 1, true],
    [[1, 1, 1, 1], 4, true],
];
foreach ($hand as [$nums, $k, $want]) {
    $total++;
    $good = reference($nums, $k) === $want;
    foreach ($methods as $m) if ($m($nums, $k) !== $want) $good = false;
    if ($good) $ok++; else echo "sai: ", json_encode($nums), " $k\n";
}
for ($round = 0; $round < 10; $round++) { // 10 lượt x 300 bộ nhỏ, so với đáp án mẫu
    $total++;
    $good = true;
    for ($t = 0; $t < 300 && $good; $t++) {
        $n = random_int(1, 8);
        $k = random_int(1, min($n, 4));
        $nums = [];
        for ($i = 0; $i < $n; $i++) $nums[] = random_int(1, 6);
        $want = reference($nums, $k);
        foreach ($methods as $m) if ($m($nums, $k) !== $want) { $good = false; echo "sai: ", json_encode($nums), " $k\n"; break; }
    }
    if ($good) $ok++;
}
for ($round = 0; $round < 2; $round++) { // 2 lượt bộ lớn n = 16: ba cách nhanh phải khớp nhau
    $total++;
    $good = true;
    for ($t = 0; $t < 20 && $good; $t++) {
        $k = random_int(2, 5);
        $nums = [];
        if ($t % 2 === 0) { // dựng sẵn từ k giỏ tổng 40
            for ($b = 0; $b < $k; $b++) {
                $left = 40;
                while ($left > 0 && count($nums) < 16) { $x = min($left, random_int(1, 15)); $nums[] = $x; $left -= $x; }
                if ($left > 0) { $nums = []; break; }
            }
        }
        $built = count($nums) > 0;
        while (!$built && count($nums) < 16) $nums[] = random_int(1, 30);
        $a = pruned($nums, $k); $b = byMask($nums, $k); $c = subsetDp($nums, $k);
        if ($a !== $b || $b !== $c || ($built && !$a)) { $good = false; echo "sai: ", json_encode($nums), " $k\n"; }
    }
    if ($good) $ok++;
}
echo "$ok/$total ca đúng\n";
