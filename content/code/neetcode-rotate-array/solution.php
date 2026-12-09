<?php
// LeetCode 189: Rotate Array. Chạy: php solution.php
// BEGIN SOLUTION
// Mảng PHP truyền theo giá trị: muốn sửa mảng của người gọi thì tham số phải là &$nums.

// Cách 1: xoay từng bước, k lần. Mỗi bước nhấc số cuối, dời cả mảng sang phải một ô
// rồi đặt số đó vào đầu. O(n · k) thời gian, O(1) bộ nhớ phụ.
function rotateStep(array &$nums, int $k): void {
    $n = count($nums);
    $k %= $n;
    for ($s = 0; $s < $k; $s++) {
        $last = $nums[$n - 1];
        for ($i = $n - 1; $i > 0; $i--) $nums[$i] = $nums[$i - 1];
        $nums[0] = $last;
    }
}

// Cách 2: mảng phụ. Số ở ô i đi tới ô (i + k) % n.
// O(n) thời gian, O(n) bộ nhớ phụ.
function rotateCopy(array &$nums, int $k): void {
    $n = count($nums);
    $out = array_fill(0, $n, 0); // tạo đủ ô trước để khóa đi theo thứ tự 0..n−1
    foreach ($nums as $i => $v) $out[($i + $k) % $n] = $v;
    $nums = $out; // với &$nums, gán này sửa mảng của người gọi
}

// Cách 3: ba lần đảo. Đảo cả mảng, rồi đảo k số đầu, rồi đảo n − k số còn lại.
// O(n) thời gian, O(1) bộ nhớ phụ.
function reverseRange(array &$nums, int $lo, int $hi): void {
    while ($lo < $hi) {
        [$nums[$lo], $nums[$hi]] = [$nums[$hi], $nums[$lo]];
        $lo++;
        $hi--;
    }
}

function rotate(array &$nums, int $k): void {
    $n = count($nums);
    $k %= $n; // k có thể lớn hơn n; xoay n bước là về chỗ cũ
    reverseRange($nums, 0, $n - 1);
    reverseRange($nums, 0, $k - 1);
    reverseRange($nums, $k, $n - 1);
}

// Cách 4: đi theo vòng. Cầm số ở ô start, đặt nó vào ô (start + k) % n, cầm số bị đẩy ra,
// cứ thế tới khi về lại start. Có gcd(n, k) vòng như vậy; đếm đủ n lần đặt là xong.
function rotateCycles(array &$nums, int $k): void {
    $n = count($nums);
    $k %= $n;
    $moved = 0;
    for ($start = 0; $moved < $n; $start++) {
        $cur = $start;
        $carry = $nums[$start];
        do {
            $next = ($cur + $k) % $n;
            [$nums[$next], $carry] = [$carry, $nums[$next]];
            $cur = $next;
            $moved++;
        } while ($cur !== $start);
    }
}
// END SOLUTION

// ---- kiểm tra
$cases = [
    [[1, 2, 3, 4, 5, 6, 7], 3, [5, 6, 7, 1, 2, 3, 4]],
    [[-1, -100, 3, 99], 2, [3, 99, -1, -100]],
    [[1], 0, [1]],
    [[1], 5, [1]],
    [[1, 2], 3, [2, 1]],
    [[1, 2, 3, 4, 5, 6], 6, [1, 2, 3, 4, 5, 6]],
    [[1, 2, 3, 4, 5, 6], 2, [5, 6, 1, 2, 3, 4]],
    [[1, 2, 3, 4, 5, 6], 4, [3, 4, 5, 6, 1, 2]],
    [[1, 2, 3, 4, 5, 6, 7, 8, 9], 100000, [9, 1, 2, 3, 4, 5, 6, 7, 8]],
];
$fns = ['rotateStep', 'rotateCopy', 'rotate', 'rotateCycles'];
function runOne(string $f, array $nums, int $k): array {
    $f($nums, $k); // $nums ở đây là bản sao cục bộ, hàm sửa bản sao đó
    return $nums;
}
$ok = 0;
foreach ($cases as [$nums, $k, $expected]) {
    $good = true;
    foreach ($fns as $f) {
        if (runOne($f, $nums, $k) !== $expected) $good = false;
    }
    if ($good) $ok++;
    else echo "sai ở " . json_encode($nums) . ", k=$k\n";
}
// Ca 10: 500 mảng ngẫu nhiên (bộ sinh Park-Miller cố định), bốn cách khớp nhau.
$seed = 2024;
function rnd(int $m): int {
    global $seed;
    $seed = $seed * 48271 % 2147483647;
    return $seed % $m;
}
$agree = true;
for ($t = 0; $t < 500; $t++) {
    $n = 1 + rnd(15);
    $nums = [];
    for ($i = 0; $i < $n; $i++) $nums[] = rnd(100);
    $k = rnd(40);
    $first = runOne($fns[0], $nums, $k);
    foreach (array_slice($fns, 1) as $f) {
        if (runOne($f, $nums, $k) !== $first) {
            $agree = false;
            echo "lệch ở " . json_encode($nums) . ", k=$k\n";
        }
    }
}
if ($agree) $ok++;
echo "$ok/" . (count($cases) + 1) . " ca đúng\n";
