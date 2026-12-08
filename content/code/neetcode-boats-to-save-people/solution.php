<?php
// LeetCode 881: Boats to Save People. Chạy: php solution.php
declare(strict_types=1);

// BEGIN SOLUTION
// Cách 1: vét cạn. Người đầu danh sách đi một mình, hoặc đi chung với một người vừa tải.
function bruteForce(array $people, int $limit): int {
    if (count($people) === 0) return 0;
    $first = $people[0];
    $rest = array_slice($people, 1);
    $best = 1 + bruteForce($rest, $limit); // đi một mình
    foreach ($rest as $j => $w) {
        if ($first + $w <= $limit) {
            $others = $rest;
            array_splice($others, $j, 1); // mảng PHP truyền theo giá trị: $rest không đổi
            $best = min($best, 1 + bruteForce($others, $limit));
        }
    }
    return $best;
}

// Cách 2: sắp xếp rồi hai con trỏ. Người nặng nhất luôn xuống thuyền,
// và kéo theo người nhẹ nhất nếu vừa tải.
function numRescueBoats(array $people, int $limit): int {
    sort($people); // sắp bản sao: mảng được truyền theo giá trị
    $i = 0;
    $j = count($people) - 1;
    $boats = 0;
    while ($i <= $j) {
        if ($people[$i] + $people[$j] <= $limit) $i++; // người nhẹ nhất đi chung
        $j--; // người nặng nhất luôn đi
        $boats++;
    }
    return $boats;
}

// Cách 3: đếm theo cân nặng (1 ≤ cân nặng ≤ limit), rồi hai con trỏ trên các cân nặng.
function numRescueBoatsCounting(array $people, int $limit): int {
    $count = array_fill(0, $limit + 1, 0);
    foreach ($people as $w) $count[$w]++;
    $lo = 1;
    $hi = $limit;
    $left = count($people);
    $boats = 0;
    while ($left > 0) {
        while ($count[$hi] === 0) $hi--;
        $count[$hi]--; // người nặng nhất còn lại
        $left--;
        $boats++;
        if ($left === 0) break;
        while ($count[$lo] === 0) $lo++;
        if ($lo + $hi <= $limit) { // người nhẹ nhất còn lại đi chung
            $count[$lo]--;
            $left--;
        }
    }
    return $boats;
}
// END SOLUTION

// ---- kiểm tra
$cases = [
    [[1, 2], 3, 1],
    [[3, 2, 2, 1], 3, 3],
    [[3, 5, 3, 4], 5, 4],
    [[5], 5, 1],
    [[1, 1, 2, 2], 3, 2], // ghép hai người nhẹ liền nhau thì ra 3
    [[2, 2, 2, 2], 4, 2],
    [[10, 9, 2, 1], 11, 2],
];
$ok = 0;
foreach ($cases as [$people, $limit, $expected]) {
    $got = [bruteForce($people, $limit), numRescueBoats($people, $limit), numRescueBoatsCounting($people, $limit)];
    if ($got === [$expected, $expected, $expected]) $ok++;
    else echo "sai ở " . json_encode($people) . ": " . json_encode($got) . "\n";
}
// Ca 8: 300 mảng ngẫu nhiên nhỏ, ba cách khớp nhau.
mt_srand(7);
$agree = true;
for ($t = 0; $t < 300; $t++) {
    $limit = mt_rand(1, 12);
    $people = [];
    $n = mt_rand(1, 8);
    for ($k = 0; $k < $n; $k++) $people[] = mt_rand(1, $limit);
    $r = bruteForce($people, $limit);
    if (numRescueBoats($people, $limit) !== $r || numRescueBoatsCounting($people, $limit) !== $r) $agree = false;
}
if ($agree) $ok++;
// Ca 9: 50.000 người, limit 30.000: cách 2 và cách 3 khớp nhau.
$big = [];
for ($k = 0; $k < 50000; $k++) $big[] = mt_rand(1, 30000);
if (numRescueBoats($big, 30000) === numRescueBoatsCounting($big, 30000)) $ok++;
echo "$ok/" . (count($cases) + 2) . " ca đúng\n";
