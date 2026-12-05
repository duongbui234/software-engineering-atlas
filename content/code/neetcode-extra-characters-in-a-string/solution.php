<?php
// LeetCode 2707: Extra Characters in a String.
// dp[i] = số ký tự thừa ít nhất của hậu tố s[i..].

function minExtraSet(string $s, array $dictionary): int {
    $words = array_fill_keys($dictionary, true);
    $n = strlen($s);
    $dp = array_fill(0, $n + 1, 0);
    for ($i = $n - 1; $i >= 0; $i--) {
        $dp[$i] = 1 + $dp[$i + 1]; // bỏ s[i], tính là thừa
        for ($j = $i + 1; $j <= $n; $j++) {
            if (isset($words[substr($s, $i, $j - $i)])) $dp[$i] = min($dp[$i], $dp[$j]);
        }
    }
    return $dp[0];
}

function minExtraTrie(string $s, array $dictionary): int {
    // Mảng lồng nhau làm trie: khóa là ký tự, "$" là dấu hết từ.
    $root = [];
    foreach ($dictionary as $word) {
        $node = &$root;
        foreach (str_split($word) as $ch) {
            $node[$ch] ??= [];
            $node = &$node[$ch];
        }
        $node['$'] = true;
        unset($node); // cắt tham chiếu trước khi dùng lại biến
    }
    $n = strlen($s);
    $dp = array_fill(0, $n + 1, 0);
    for ($i = $n - 1; $i >= 0; $i--) {
        $dp[$i] = 1 + $dp[$i + 1];
        $node = $root;
        for ($j = $i; $j < $n; $j++) {
            if (!isset($node[$s[$j]])) break; // không từ nào bắt đầu bằng s[i..j]
            $node = $node[$s[$j]];
            if (isset($node['$'])) $dp[$i] = min($dp[$i], $dp[$j + 1]);
        }
    }
    return $dp[0];
}

$cases = [
    ['catsanddog', ['cat', 'cats', 'and', 'dog'], 0],
    ['xcatyz', ['cat'], 3],
    ['abc', ['zzz'], 3],
    ['abcde', ['ab', 'bcde'], 1],
    ['carts', ['cart', 'car', 'ts'], 0],
    ['aaaa', ['a', 'aa'], 0],
    [str_repeat('b', 50), ['bb', 'bbb', 'a'], 0],
];

$ok = 0;
foreach ($cases as [$s, $dict, $want]) {
    $a = minExtraSet($s, $dict);
    $b = minExtraTrie($s, $dict);
    if ($a === $want && $b === $want) $ok++;
    else echo "sai: $s $a $b mong đợi $want\n";
}
echo "$ok/" . count($cases) . " ca đúng\n";
