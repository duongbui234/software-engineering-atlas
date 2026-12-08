<?php
// LeetCode 860: Lemonade Change. Chạy: php solution.php
declare(strict_types=1);

// BEGIN SOLUTION
// Cách 1: quay lui. Với tờ 20, thử cả hai cách thối: 10 + 5, hoặc 5 + 5 + 5.
function bruteForce(array $bills): bool {
    $go = function (int $i, int $fives, int $tens) use (&$go, $bills): bool {
        if ($i === count($bills)) return true;
        $b = $bills[$i];
        if ($b === 5) return $go($i + 1, $fives + 1, $tens);
        if ($b === 10) return $fives > 0 && $go($i + 1, $fives - 1, $tens + 1);
        return ($tens > 0 && $fives > 0 && $go($i + 1, $fives - 1, $tens - 1))
            || ($fives >= 3 && $go($i + 1, $fives - 3, $tens));
    };
    return $go(0, 0, 0);
}

// Cách 2: nhớ các trạng thái (số tờ 5, số tờ 10) có thể có sau mỗi khách.
function lemonadeChangeStates(array $bills): bool {
    $states = ["0,0" => [0, 0]]; // khóa chuỗi để gộp trạng thái trùng
    foreach ($bills as $b) {
        $next = [];
        foreach ($states as [$f, $t]) {
            if ($b === 5) $next[($f + 1) . ",$t"] = [$f + 1, $t];
            elseif ($b === 10) {
                if ($f > 0) $next[($f - 1) . "," . ($t + 1)] = [$f - 1, $t + 1];
            } else {
                if ($t > 0 && $f > 0) $next[($f - 1) . "," . ($t - 1)] = [$f - 1, $t - 1];
                if ($f >= 3) $next[($f - 3) . ",$t"] = [$f - 3, $t];
            }
        }
        if (count($next) === 0) return false;
        $states = $next;
    }
    return true;
}

// Cách 3: tham lam. Tờ 20 ưu tiên thối 10 + 5, vì tờ 5 làm được mọi việc của tờ 10.
function lemonadeChange(array $bills): bool {
    $fives = 0;
    $tens = 0; // tờ 20 không bao giờ dùng để thối, nên không cần đếm
    foreach ($bills as $b) {
        if ($b === 5) $fives++;
        elseif ($b === 10) {
            if ($fives === 0) return false;
            $fives--;
            $tens++;
        } elseif ($tens > 0 && $fives > 0) {
            $tens--;
            $fives--;
        } elseif ($fives >= 3) $fives -= 3;
        else return false;
    }
    return true;
}
// END SOLUTION

// ---- kiểm tra
$cases = [
    [[5, 5, 5, 10, 20], true],
    [[5, 5, 10, 10, 20], false], // tổng tiền đủ 20 nhưng không có tờ 5 nào
    [[10], false],
    [[20], false],
    [[5, 5, 5, 10, 5, 20, 10], true], // ưu tiên 5 + 5 + 5 sẽ ra false
    [[5, 5, 5, 5, 20, 20, 5, 5, 20, 5], false],
    [[5, 10, 5, 20], true],
];
$ok = 0;
foreach ($cases as [$bills, $expected]) {
    $got = [bruteForce($bills), lemonadeChangeStates($bills), lemonadeChange($bills)];
    if ($got === [$expected, $expected, $expected]) $ok++;
    else echo "sai ở " . json_encode($bills) . ": " . json_encode($got) . "\n";
}
// Ca 8: 300 dãy ngẫu nhiên nhỏ, ba cách khớp nhau.
mt_srand(11);
$pick = [5, 5, 10, 20];
$agree = true;
for ($t = 0; $t < 300; $t++) {
    $bills = [];
    $n = mt_rand(1, 14);
    for ($k = 0; $k < $n; $k++) $bills[] = $pick[mt_rand(0, 3)];
    $r = bruteForce($bills);
    if (lemonadeChangeStates($bills) !== $r || lemonadeChange($bills) !== $r) $agree = false;
}
if ($agree) $ok++;
// Ca 9: 100.000 khách theo mẫu 5, 5, 10, 20 lặp lại: luôn thối được.
$big = [];
for ($k = 0; $k < 25000; $k++) array_push($big, 5, 5, 10, 20);
if (lemonadeChange($big) && lemonadeChangeStates($big)) $ok++;
echo "$ok/" . (count($cases) + 2) . " ca đúng\n";
