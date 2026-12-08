<?php
// LeetCode 649: Dota2 Senate. Chạy: php solution.php
declare(strict_types=1);
// BEGIN SOLUTION
// Cách 1: mô phỏng thẳng. Đi vòng quanh bàn; ai còn quyền thì cấm
// đối thủ còn sống gần nhất phía sau mình (quét vòng tròn). O(n²).
function predictPartyVictoryBrute(string $senate): string {
    $n = strlen($senate);
    $alive = array_fill(0, $n, true);
    $radiant = substr_count($senate, 'R');
    $dire = $n - $radiant;
    for ($i = 0; ; $i = ($i + 1) % $n) {
        if (!$alive[$i]) continue;
        $mine = $senate[$i];
        if (($mine === 'R' ? $dire : $radiant) === 0) return $mine === 'R' ? 'Radiant' : 'Dire';
        $j = ($i + 1) % $n;
        while (!$alive[$j] || $senate[$j] === $mine) $j = ($j + 1) % $n;
        $alive[$j] = false;
        if ($mine === 'R') $dire--;
        else $radiant--;
    }
}

// Cách 2: hai hàng đợi chỉ số. Người có lượt sớm hơn cấm người kia,
// rồi xếp lại cuối hàng với chỉ số + n (lượt của vòng sau). O(n).
function predictPartyVictory(string $senate): string {
    $n = strlen($senate);
    $r = new SplQueue();
    $d = new SplQueue();
    for ($i = 0; $i < $n; $i++) ($senate[$i] === 'R' ? $r : $d)->enqueue($i);
    // SplQueue lấy đầu O(1); array_shift trên mảng thường đánh lại chỉ số, tốn O(n)
    while (!$r->isEmpty() && !$d->isEmpty()) {
        $a = $r->dequeue();
        $b = $d->dequeue();
        if ($a < $b) $r->enqueue($a + $n);
        else $d->enqueue($b + $n);
    }
    return $r->isEmpty() ? 'Dire' : 'Radiant';
}
// END SOLUTION

// ---- kiểm tra
$cases = [
    ['R', 'Radiant'],
    ['D', 'Dire'],
    ['RD', 'Radiant'],
    ['RDD', 'Dire'],
    ['RRDDD', 'Radiant'],
    ['DDRRR', 'Dire'],
    ['DRRDRDRDDRD', 'Dire'],
    [str_repeat('R', 5000) . str_repeat('D', 5000), 'Radiant'],
];
$ok = 0;
foreach ($cases as [$s, $expected]) {
    $a = predictPartyVictoryBrute($s);
    $b = predictPartyVictory($s);
    if ($a === $expected && $b === $expected) $ok++;
    else echo 'sai ở ' . substr($s, 0, 20) . ": $a $b\n";
}
// Ca 9: 300 chuỗi ngẫu nhiên (bộ sinh Park-Miller cố định), hai cách khớp nhau.
$seed = 2024;
function rnd(int $m): int {
    global $seed;
    $seed = $seed * 48271 % 2147483647;
    return $seed % $m;
}
$agree = true;
for ($t = 0; $t < 300; $t++) {
    $len = 1 + rnd(14);
    $s = '';
    for ($k = 0; $k < $len; $k++) $s .= rnd(2) === 0 ? 'R' : 'D';
    if (predictPartyVictoryBrute($s) !== predictPartyVictory($s)) {
        $agree = false;
        echo "lệch ở $s\n";
    }
}
if ($agree) $ok++;
echo "$ok/" . (count($cases) + 1) . " ca đúng\n";
