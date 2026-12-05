<?php
// LC 953 Verifying an Alien Dictionary: hai cách, cùng chạy trên một bộ ca.

// BEGIN SOLUTION
// Cách 1: đổi mỗi từ sang bảng chữ thường rồi so bằng strcmp.
function isAlienSortedTranslate(array $words, string $order): bool
{
    $latin = 'abcdefghijklmnopqrstuvwxyz';
    $translated = array_map(fn($w) => strtr($w, $order, $latin), $words);
    for ($i = 0; $i + 1 < count($translated); $i++) {
        // strcmp so từng byte; tránh $a > $b vì PHP so chuỗi số theo giá trị số.
        if (strcmp($translated[$i], $translated[$i + 1]) > 0) return false;
    }
    return true;
}

// Cách 2: bảng hạng 26 ô, so từng cặp kề nhau tới chữ khác nhau đầu tiên.
function isAlienSorted(array $words, string $order): bool
{
    $rank = [];
    for ($i = 0; $i < 26; $i++) $rank[$order[$i]] = $i;
    for ($i = 0; $i + 1 < count($words); $i++) {
        $a = $words[$i];
        $b = $words[$i + 1];
        $la = strlen($a);
        $lb = strlen($b);
        $j = 0;
        while ($j < $la && $j < $lb && $a[$j] === $b[$j]) $j++;
        if ($j === $la) continue; // a là tiền tố của b (hoặc bằng b): đúng thứ tự
        if ($j === $lb) return false; // b là tiền tố thật của a: sai thứ tự
        if ($rank[$a[$j]] > $rank[$b[$j]]) return false;
    }
    return true;
}
// END SOLUTION

$latin = 'abcdefghijklmnopqrstuvwxyz';
$reversed = strrev($latin);
$swapYZ = 'abcdefghijklmnopqrstuvwxzy';
$cases = [
    [['zoo', 'yak', 'apple'], $reversed, true],
    [['yak', 'zoo'], $reversed, false],
    [['apple', 'app'], $latin, false],
    [['app', 'apple'], $latin, true],
    [['abcz', 'abcy'], $latin, false],
    [['abcz', 'abcy'], $swapYZ, true],
    [['same', 'same'], $latin, true],
];

$ok = 0;
foreach ($cases as [$words, $order, $expected]) {
    if (isAlienSortedTranslate($words, $order) === $expected && isAlienSorted($words, $order) === $expected) $ok++;
}

// Ca 8: 300 danh sách ngẫu nhiên, xếp theo một bảng chữ ngẫu nhiên.
$seed = 20261205;
function rnd(int $n): int
{
    global $seed;
    $seed = $seed * 48271 % 2147483647;
    return $seed % $n;
}

$randomOk = true;
for ($t = 0; $t < 300; $t++) {
    $letters = str_split($latin);
    for ($i = 25; $i > 0; $i--) {
        $j = rnd($i + 1);
        [$letters[$i], $letters[$j]] = [$letters[$j], $letters[$i]];
    }
    $order = implode('', $letters);
    $words = [];
    $count = 1 + rnd(8);
    for ($w = 0; $w < $count; $w++) {
        $len = 1 + rnd(4);
        $s = '';
        for ($k = 0; $k < $len; $k++) $s .= $order[rnd(3)];
        $words[] = $s;
    }
    usort($words, function ($a, $b) use ($order) {
        $n = min(strlen($a), strlen($b));
        for ($k = 0; $k < $n; $k++) {
            if ($a[$k] !== $b[$k]) return strpos($order, $a[$k]) - strpos($order, $b[$k]);
        }
        return strlen($a) - strlen($b);
    });
    $rev = array_reverse($words);
    $allEqual = count(array_unique($words)) === 1;
    foreach (['isAlienSortedTranslate', 'isAlienSorted'] as $solve) {
        if (!$solve($words, $order) || $solve($rev, $order) !== $allEqual) $randomOk = false;
    }
}
if ($randomOk) $ok++;

echo $ok . '/' . (count($cases) + 1) . " ca đúng\n";
