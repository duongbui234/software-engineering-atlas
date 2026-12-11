<?php
// LeetCode 473: Matchsticks to Square. Chạy: php -d xdebug.mode=off solution.php
// BEGIN SOLUTION
// Ba phép loại sớm chung: ít hơn 4 que, chu vi không chia hết cho 4, có que dài hơn một cạnh.
function sideLength(array $sticks): int {
    if (count($sticks) < 4) return -1;
    $perimeter = array_sum($sticks);
    if ($perimeter % 4 !== 0) return -1;
    $side = intdiv($perimeter, 4);
    return max($sticks) > $side ? -1 : $side;
}

// Cách 1, đổ que vào 4 cạnh, ngây thơ: mỗi que thử cả 4 cạnh còn chỗ. Tệ nhất 4^n nhánh.
function naive(array $sticks): bool {
    $side = sideLength($sticks);
    if ($side < 0) return false;
    $len = [0, 0, 0, 0];
    $place = function (int $i) use (&$place, &$len, $sticks, $side): bool {
        if ($i === count($sticks)) return true; // chu vi = 4·side và không cạnh nào vượt: cả 4 cạnh đều đủ
        for ($s = 0; $s < 4; $s++) {
            if ($len[$s] + $sticks[$i] > $side) continue;
            $len[$s] += $sticks[$i];
            if ($place($i + 1)) return true;
            $len[$s] -= $sticks[$i]; // gỡ lựa chọn
        }
        return false;
    };
    return $place(0);
}

// Cách 2, có cắt nhánh: que dài trước, bỏ cạnh trùng độ dài với cạnh trước, chỉ thử một cạnh rỗng.
function pruned(array $sticks): bool {
    $side = sideLength($sticks);
    if ($side < 0) return false;
    rsort($sticks); // mảng PHP truyền theo giá trị, sắp ở đây không đụng mảng của người gọi
    $len = [0, 0, 0, 0];
    $place = function (int $i) use (&$place, &$len, $sticks, $side): bool {
        if ($i === count($sticks)) return true;
        for ($s = 0; $s < 4; $s++) {
            if ($len[$s] + $sticks[$i] > $side) continue;
            if ($s > 0 && $len[$s] === $len[$s - 1]) continue; // cùng độ dài với cạnh trước: nhánh y hệt
            $len[$s] += $sticks[$i];
            if ($place($i + 1)) return true;
            $len[$s] -= $sticks[$i];
            if ($len[$s] === 0) break; // một cạnh rỗng hỏng thì mọi cạnh rỗng khác cũng hỏng
        }
        return false;
    };
    return $place(0);
}

// Cách 3, ghép xong từng cạnh một trên mặt nạ "que nào đã dùng", nhớ các mặt nạ bế tắc.
function byMask(array $sticks): bool {
    $side = sideLength($sticks);
    if ($side < 0) return false;
    $n = count($sticks);
    $full = (1 << $n) - 1;
    $dead = [];
    // cur luôn bằng tổng(mask) % side nên mask đủ làm khóa nhớ.
    $fill = function (int $mask, int $cur) use (&$fill, &$dead, $sticks, $n, $full, $side): bool {
        if ($mask === $full) return true;
        if (isset($dead[$mask])) return false;
        for ($i = 0; $i < $n; $i++) {
            if (($mask & (1 << $i)) || $cur + $sticks[$i] > $side) continue;
            $next = $cur + $sticks[$i] === $side ? 0 : $cur + $sticks[$i]; // đủ cạnh thì sang cạnh mới
            if ($fill($mask | (1 << $i), $next)) return true;
        }
        $dead[$mask] = true;
        return false;
    };
    return $fill(0, 0);
}

// Cách 4, DP trên tập con: dp[mask] = độ dài cạnh đang ghép dở, -1 nếu không ghép được.
function subsetDp(array $sticks): bool {
    $side = sideLength($sticks);
    if ($side < 0) return false;
    $n = count($sticks);
    $dp = array_fill(0, 1 << $n, -1);
    $dp[0] = 0;
    for ($mask = 0; $mask < (1 << $n); $mask++) {
        if ($dp[$mask] < 0) continue;
        for ($i = 0; $i < $n; $i++) {
            if ($mask & (1 << $i)) continue;
            $s = $dp[$mask] + $sticks[$i];
            if ($s <= $side) $dp[$mask | (1 << $i)] = $s % $side;
        }
    }
    return $dp[(1 << $n) - 1] === 0;
}
// END SOLUTION

// Đáp án mẫu: thử mọi cách gán mỗi que vào một trong 4 cạnh, chỉ dùng cho n nhỏ.
function reference(array $sticks): bool {
    $perimeter = array_sum($sticks);
    if (count($sticks) < 4 || $perimeter % 4 !== 0) return false;
    $q = intdiv($perimeter, 4);
    for ($code = 0; $code < (1 << (2 * count($sticks))); $code++) {
        $len = [0, 0, 0, 0];
        $c = $code;
        foreach ($sticks as $x) { $len[$c % 4] += $x; $c = intdiv($c, 4); }
        if ($len[0] === $q && $len[1] === $q && $len[2] === $q) return true;
    }
    return false;
}

// Cắt một cạnh dài total thành parts que, mỗi que dài ít nhất 1.
function cut(int $total, int $parts): array {
    $pieces = [];
    $left = $total;
    for ($p = 1; $p < $parts; $p++) { $x = random_int(1, $left - ($parts - $p)); $pieces[] = $x; $left -= $x; }
    $pieces[] = $left;
    return $pieces;
}

$methods = ['naive', 'pruned', 'byMask', 'subsetDp'];
$ok = 0;
$total = 0;
$hand = [
    [[3, 3, 2, 2, 2, 2, 1, 1], true],
    [[4, 4, 4], false],
    [[5, 5, 5, 5, 1], false],
    [[8, 1, 1, 1, 1, 4, 4], false],
    [[2, 2, 2, 2, 2, 2], false],
    [[100000000, 100000000, 100000000, 100000000], true],
];
foreach ($hand as [$sticks, $want]) {
    $total++;
    $good = reference($sticks) === $want;
    foreach ($methods as $m) if ($m($sticks) !== $want) $good = false;
    if ($good) $ok++; else echo "sai: ", json_encode($sticks), "\n";
}
for ($round = 0; $round < 10; $round++) { // 10 lượt x 300 bộ nhỏ, so với đáp án mẫu
    $total++;
    $good = true;
    for ($t = 0; $t < 300 && $good; $t++) {
        $sticks = [];
        $n = random_int(1, 8);
        for ($i = 0; $i < $n; $i++) $sticks[] = random_int(1, 6);
        $want = reference($sticks);
        foreach ($methods as $m) if ($m($sticks) !== $want) { $good = false; echo "sai: ", json_encode($sticks), "\n"; break; }
    }
    if ($good) $ok++;
}
for ($round = 0; $round < 2; $round++) { // 2 lượt bộ lớn n = 15: ba cách nhanh phải khớp nhau
    $total++;
    $good = true;
    for ($t = 0; $t < 20 && $good; $t++) {
        $built = $t % 2 === 0;
        $sticks = [];
        if ($built) {
            foreach ([4, 4, 4, 3] as $parts) $sticks = array_merge($sticks, cut(60, $parts));
            shuffle($sticks);
        } else {
            while (count($sticks) < 15) $sticks[] = random_int(1, 100);
        }
        $a = pruned($sticks); $b = byMask($sticks); $c = subsetDp($sticks);
        if ($a !== $b || $b !== $c || ($built && !$a)) { $good = false; echo "sai: ", json_encode($sticks), "\n"; }
    }
    if ($good) $ok++;
}
echo "$ok/$total ca đúng\n";
