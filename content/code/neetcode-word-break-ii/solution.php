<?php
// LeetCode 140: Word Break II. Chạy: php solution.php
declare(strict_types=1);

// BEGIN SOLUTION
// Cách 1: quay lui thuần, thử mọi từ ở đầu phần còn lại.
function wordBreakBacktrack(string $s, array $wordDict): array
{
    $words = array_fill_keys($wordDict, true);
    $sentences = [];
    $picked = [];
    $go = function (int $start) use (&$go, $s, $words, &$sentences, &$picked): void {
        if ($start === strlen($s)) {
            $sentences[] = implode(' ', $picked);
            return;
        }
        for ($end = $start + 1; $end <= strlen($s); $end++) {
            $word = substr($s, $start, $end - $start);
            if (!isset($words[$word])) continue;
            $picked[] = $word;
            $go($end);
            array_pop($picked); // gỡ lựa chọn trước khi thử từ khác
        }
    };
    $go(0);
    return $sentences;
}

// Cách 2: tính trước mốc nào còn cắt trọn được tới cuối, rồi chỉ đi vào các mốc đó.
function wordBreakPruned(string $s, array $wordDict): array
{
    $words = array_fill_keys($wordDict, true);
    $maxLen = max(array_map('strlen', $wordDict));
    $n = strlen($s);
    $canFinish = array_fill(0, $n + 1, false);
    $canFinish[$n] = true;
    for ($i = $n - 1; $i >= 0; $i--) {
        for ($end = $i + 1; $end <= min($n, $i + $maxLen); $end++) {
            if ($canFinish[$end] && isset($words[substr($s, $i, $end - $i)])) {
                $canFinish[$i] = true;
                break;
            }
        }
    }
    $sentences = [];
    $picked = [];
    $go = function (int $start) use (&$go, $s, $n, $maxLen, $words, $canFinish, &$sentences, &$picked): void {
        if ($start === $n) {
            $sentences[] = implode(' ', $picked);
            return;
        }
        for ($end = $start + 1; $end <= min($n, $start + $maxLen); $end++) {
            if (!$canFinish[$end]) continue; // nhánh này chắc chắn cụt
            $word = substr($s, $start, $end - $start);
            if (!isset($words[$word])) continue;
            $picked[] = $word;
            $go($end);
            array_pop($picked);
        }
    };
    if ($canFinish[0]) $go(0);
    return $sentences;
}

// Cách 3: DFS có ghi nhớ, mỗi mốc trả về mọi câu cho phần còn lại.
function wordBreakMemo(string $s, array $wordDict): array
{
    $words = array_fill_keys($wordDict, true);
    $memo = [];
    $from = function (int $start) use (&$from, $s, $words, &$memo): array {
        if ($start === strlen($s)) return [''];
        if (array_key_exists($start, $memo)) return $memo[$start]; // [] cũng là một đáp án đã lưu
        $result = [];
        for ($end = $start + 1; $end <= strlen($s); $end++) {
            $word = substr($s, $start, $end - $start);
            if (!isset($words[$word])) continue;
            foreach ($from($end) as $rest) {
                $result[] = $rest === '' ? $word : "$word $rest";
            }
        }
        $memo[$start] = $result;
        return $result;
    };
    return $from(0);
}
// END SOLUTION

// ---- kiểm tra
function same(array $a, array $b): bool
{
    sort($a);
    sort($b);
    return $a === $b;
}

$seed = 2026;
function rnd(int $k): int
{
    global $seed;
    $seed = $seed * 48271 % 2147483647;
    return $seed % $k;
}

$runs = ['wordBreakBacktrack', 'wordBreakPruned', 'wordBreakMemo'];
$aWords = [];
for ($k = 1; $k <= 10; $k++) $aWords[] = str_repeat('a', $k);
$cases = [
    ['sunrise', ['sun', 'sunr', 'rise', 'sunrise'], ['sun rise', 'sunrise']],
    ['icecream', ['i', 'ice', 'ce', 'cream', 'icecream'], ['ice cream', 'icecream', 'i ce cream']],
    ['bookx', ['book', 'boo', 'k'], []],
    ['a', ['a'], ['a']],
    ['aaaa', ['a', 'aa'], ['a a a a', 'a a aa', 'a aa a', 'aa a a', 'aa aa']],
    [str_repeat('a', 19) . 'b', $aWords, []],
];
$ok = 0;
foreach ($cases as [$s, $dict, $expected]) {
    $good = true;
    foreach ($runs as $run) if (!same($run($s, $dict), $expected)) $good = false;
    if ($good) $ok++;
    else echo "sai: $s\n";
}
// Đối chiếu ba cách trên 300 bộ ngẫu nhiên (Park–Miller).
$agree = true;
for ($t = 0; $t < 300; $t++) {
    $s = '';
    $length = 1 + rnd(14);
    for ($i = 0; $i < $length; $i++) $s .= 'ab'[rnd(2)];
    $size = 1 + rnd(6);
    $dict = [];
    while (count($dict) < $size) {
        $w = '';
        $wordLen = 1 + rnd(4);
        for ($i = 0; $i < $wordLen; $i++) $w .= 'ab'[rnd(2)];
        if (!in_array($w, $dict, true)) $dict[] = $w;
    }
    $want = wordBreakBacktrack($s, $dict);
    if (!same(wordBreakPruned($s, $dict), $want) || !same(wordBreakMemo($s, $dict), $want)) $agree = false;
}
if ($agree) $ok++;
else echo "sai: ngẫu nhiên\n";
echo "$ok/" . (count($cases) + 1) . " ca đúng\n";
