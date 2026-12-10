<?php
// LeetCode 14: Longest Common Prefix. Chạy: php solution.php
// BEGIN SOLUTION
// Cách 1, quét ngang: giữ độ dài k của tiền tố chung, đi qua từng chuỗi và thu hẹp k.
function horizontal(array $strs): string {
    $first = $strs[0];
    $k = strlen($first);
    for ($j = 1; $j < count($strs) && $k > 0; $j++) {
        $s = $strs[$j];
        $i = 0;
        while ($i < $k && $i < strlen($s) && $s[$i] === $first[$i]) $i++;
        $k = $i;
    }
    return substr($first, 0, $k);
}

// Cách 2, quét dọc: đi từng cột i, so ký tự cột i của mọi chuỗi, dừng ở chỗ khác đầu tiên.
function vertical(array $strs): string {
    $first = $strs[0];
    $n = strlen($first);
    for ($i = 0; $i < $n; $i++) {
        for ($j = 1; $j < count($strs); $j++) {
            // $i === strlen: chuỗi j đã hết; đọc $s[$i] lúc đó chỉ cho cảnh báo và chuỗi rỗng.
            if ($i === strlen($strs[$j]) || $strs[$j][$i] !== $first[$i]) return substr($first, 0, $i);
        }
    }
    return $first;
}

function commonOfTwo(string $a, string $b): string {
    $i = 0;
    $n = min(strlen($a), strlen($b));
    while ($i < $n && $a[$i] === $b[$i]) $i++;
    return substr($a, 0, $i);
}

// Cách 3, sắp xếp: sau khi sắp theo thứ tự từ điển, chuỗi đầu và chuỗi cuối khác nhau nhiều nhất.
function bySorting(array $strs): string {
    sort($strs, SORT_STRING); // mảng PHP truyền theo giá trị: đây là bản sao. SORT_STRING để "10" không bị so như số
    return commonOfTwo($strs[0], $strs[count($strs) - 1]);
}

// Cách 4, chia để trị: tiền tố chung của cả đoạn = tiền tố chung của hai nửa.
function divideConquer(array $strs, int $lo, int $hi): string {
    if ($lo === $hi) return $strs[$lo];
    $mid = intdiv($lo + $hi, 2);
    return commonOfTwo(divideConquer($strs, $lo, $mid), divideConquer($strs, $mid + 1, $hi));
}

// Cách 5, tìm nhị phân trên độ dài L: "mọi chuỗi có chung L ký tự đầu" đúng tới một điểm rồi sai mãi.
function binarySearch(array $strs): string {
    $hi = min(array_map('strlen', $strs)); // độ dài chuỗi ngắn nhất
    $lo = 0; // đáp án luôn nằm trong [lo, hi]
    while ($lo < $hi) {
        $mid = intdiv($lo + $hi + 1, 2);
        $all = true;
        foreach ($strs as $s) {
            // strncmp so mid byte đầu, không tạo chuỗi con
            if (strncmp($s, $strs[0], $mid) !== 0) { $all = false; break; }
        }
        if ($all) $lo = $mid; else $hi = $mid - 1;
    }
    return substr($strs[0], 0, $lo);
}

// Cách 6, trie: chèn mọi chuỗi, rồi đi từ gốc khi nút chỉ có một con và chưa là cuối chuỗi nào.
// Nút là mảng [ký tự => chỉ số nút con]; $end[nút] = true nếu có chuỗi kết thúc ở đó.
function byTrie(array $strs): string {
    $next = [[]];
    $end = [false];
    foreach ($strs as $s) {
        $node = 0;
        for ($i = 0; $i < strlen($s); $i++) {
            $c = $s[$i];
            if (!isset($next[$node][$c])) {
                $next[] = [];
                $end[] = false;
                $next[$node][$c] = count($next) - 1;
            }
            $node = $next[$node][$c];
        }
        $end[$node] = true;
    }
    $out = '';
    $node = 0;
    while (!$end[$node] && count($next[$node]) === 1) {
        $c = array_key_first($next[$node]);
        $out .= $c;
        $node = $next[$node][$c];
    }
    return $out;
}
// END SOLUTION

// Đáp án mẫu: thử mọi độ dài từ chuỗi ngắn nhất trở xuống.
function reference(array $strs): string {
    for ($len = min(array_map('strlen', $strs)); $len > 0; $len--) {
        $p = substr($strs[0], 0, $len);
        $all = true;
        foreach ($strs as $s) if (!str_starts_with($s, $p)) $all = false;
        if ($all) return $p;
    }
    return '';
}

$seed = 14;
function rnd(int $n): int {
    global $seed;
    $seed = ($seed * 1103515245 + 12345) % 2147483648;
    return $seed % $n;
}
function word(string $alphabet, int $len): string {
    $s = '';
    for ($i = 0; $i < $len; $i++) $s .= $alphabet[rnd(strlen($alphabet))];
    return $s;
}

$methods = [
    'quét ngang' => 'horizontal',
    'quét dọc' => 'vertical',
    'sắp xếp' => 'bySorting',
    'chia để trị' => fn($s) => divideConquer($s, 0, count($s) - 1),
    'tìm nhị phân' => 'binarySearch',
    'trie' => 'byTrie',
];

$cases = [
    [['interview', 'internet', 'interval'], 'inter'],
    [['apple', 'banana', 'cherry'], ''],
    [['solo'], 'solo'],
    [['', 'abc'], ''],
    [['prefix', 'pre', 'prepare'], 'pre'], // chuỗi đầu dài hơn đáp án và dài hơn "pre"
    [['same', 'same', 'same'], 'same'],
    [['a', 'b'], ''],
    [['', ''], ''],
];
for ($t = 0; $t < 12; $t++) {
    $prefix = word('ab', rnd(7));
    $n = 1 + rnd(8);
    $strs = [];
    for ($j = 0; $j < $n; $j++) $strs[] = $prefix . word('abc', rnd(6));
    $cases[] = [$strs, reference($strs)];
}

$ok = 0;
foreach ($cases as [$strs, $want]) {
    $bad = [];
    foreach ($methods as $name => $f) if ($f($strs) !== $want) $bad[] = $name;
    if (!$bad && reference($strs) === $want) $ok++;
    else echo 'sai: ', json_encode($strs), ' ', implode(', ', $bad), "\n";
}
echo "$ok/" . count($cases) . " ca đúng\n";
