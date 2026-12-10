<?php
// Ga ARR-11: quét mảng và chuỗi. Hai bài, một cách nghĩ: biết trước mỗi ô kết quả lấy từ đâu, và dừng đọc ngay khi đã đủ.

$compares = 0; // số lần so hai ký tự

// 14. Longest Common Prefix (bài neo): quét dọc, đọc từng cột của mọi chuỗi.
// Dừng ở cột đầu tiên có một chuỗi đã hết ký tự hoặc mang ký tự khác chuỗi đầu.
// Chuỗi PHP là dãy byte; đề chỉ có chữ thường tiếng Anh nên mỗi byte là một ký tự.
function longestCommonPrefix(array $strs): string
{
    global $compares;
    $first = $strs[0];
    $len = strlen($first);
    $n = count($strs);
    for ($c = 0; $c < $len; $c++) {
        for ($i = 1; $i < $n; $i++) {
            if ($c === strlen($strs[$i])) return substr($first, 0, $c); // chuỗi i đã hết
            $compares++;
            if ($strs[$i][$c] !== $first[$c]) return substr($first, 0, $c); // vị trí khác nhau đầu tiên
        }
    }
    return $first; // chuỗi đầu là tiền tố của mọi chuỗi
}

// Quét ngang: giữ một tiền tố ứng viên, thu hẹp nó với từng chuỗi lần lượt.
function lcpHorizontal(array $strs): string
{
    global $compares;
    $prefix = $strs[0];
    for ($i = 1; $i < count($strs) && $prefix !== ''; $i++) {
        $s = $strs[$i];
        $j = 0;
        while ($j < strlen($prefix) && $j < strlen($s)) {
            $compares++;
            if ($prefix[$j] !== $s[$j]) break;
            $j++;
        }
        $prefix = substr($prefix, 0, $j);
    }
    return $prefix;
}

// Sắp xếp rồi chỉ so chuỗi nhỏ nhất với chuỗi lớn nhất theo thứ tự từ điển.
function lcpSorted(array $strs): string
{
    sort($strs, SORT_STRING); // SORT_STRING: so như chuỗi, kể cả khi chuỗi trông giống số
    $a = $strs[0];
    $b = $strs[count($strs) - 1];
    $j = 0;
    while ($j < strlen($a) && $j < strlen($b) && $a[$j] === $b[$j]) $j++;
    return substr($a, 0, $j);
}

// 1929. Concatenation of Array: ánh xạ chỉ số. Cấp phát trước 2n ô, ô i và ô i + n đều lấy nums[i].
function getConcatenation(array $nums): array
{
    $n = count($nums);
    $ans = array_fill(0, 2 * $n, 0);
    foreach ($nums as $i => $x) {
        $ans[$i] = $x;
        $ans[$i + $n] = $x;
    }
    return $ans;
}

// Đáp án mẫu: thử từng độ dài L, kiểm mọi chuỗi có bắt đầu bằng L ký tự đầu của chuỗi đầu không.
function lcpBrute(array $strs): string
{
    $best = '';
    for ($L = 0; $L <= strlen($strs[0]); $L++) {
        $p = substr($strs[0], 0, $L);
        foreach ($strs as $s) {
            if (!str_starts_with($s, $p)) return $best;
        }
        $best = $p;
    }
    return $best;
}

$ok = 0;
$total = 0;
function check(bool $cond, string $name): void
{
    global $ok, $total;
    $total++;
    if ($cond) $ok++;
    else echo "SAI: $name\n";
}

function lcpAll(array $strs, string $want): bool
{
    foreach (['longestCommonPrefix', 'lcpHorizontal', 'lcpSorted', 'lcpBrute'] as $f) {
        if ($f($strs) !== $want) return false;
    }
    return true;
}

// Ca viết tay cho bài 14.
check(lcpAll(['interview', 'internet', 'interval'], 'inter'), 'inter');
check(lcpAll(['mango', 'melon', 'mint'], 'm'), 'm');
check(lcpAll(['solo'], 'solo'), 'một chuỗi');
check(lcpAll(['', 'abc'], ''), 'chuỗi rỗng');
check(lcpAll(['abc', 'abc'], 'abc'), 'hai chuỗi giống nhau');
check(lcpAll(['ab', 'a'], 'a'), 'chuỗi ngắn nhất hết trước');
check(lcpAll(['xyz', 'abc'], ''), 'khác ngay ký tự đầu');

// Ca viết tay cho bài 1929.
check(getConcatenation([4, 9]) === [4, 9, 4, 9], '[4, 9]');
check(getConcatenation([7]) === [7, 7], 'một phần tử');
check(getConcatenation([3, 3, 1000, 1]) === [3, 3, 1000, 1, 3, 3, 1000, 1], 'có số trùng');

// 10 lượt ngẫu nhiên cho bài 14: mỗi lượt 200 bộ chuỗi trên bảng chữ {a, b}, so với đáp án mẫu.
for ($t = 0; $t < 10; $t++) {
    $good = true;
    for ($r = 0; $r < 200; $r++) {
        $strs = [];
        for ($i = 1 + random_int(0, 4); $i > 0; $i--) {
            $s = '';
            for ($k = random_int(0, 6); $k > 0; $k--) $s .= 'ab'[random_int(0, 1)];
            $strs[] = $s;
        }
        if (!lcpAll($strs, lcpBrute($strs))) $good = false;
    }
    check($good, 'ngẫu nhiên bài 14, lượt ' . ($t + 1));
}
// 5 lượt ngẫu nhiên cho bài 1929, so với array_merge($nums, $nums).
for ($t = 0; $t < 5; $t++) {
    $good = true;
    for ($r = 0; $r < 200; $r++) {
        $nums = [];
        for ($i = 1 + random_int(0, 49); $i > 0; $i--) $nums[] = random_int(1, 1000);
        if (getConcatenation($nums) !== array_merge($nums, $nums)) $good = false;
    }
    check($good, 'ngẫu nhiên bài 1929, lượt ' . ($t + 1));
}

// Đếm số lần so ký tự: 1000 chuỗi dài 1000, 999 chuỗi đầu giống hệt nhau, chuỗi cuối khác ngay ký tự đầu.
$strs = array_fill(0, 999, str_repeat('a', 1000));
$strs[] = 'b' . str_repeat('a', 999);
$compares = 0;
longestCommonPrefix($strs);
$vertical = $compares;
$compares = 0;
lcpHorizontal($strs);
$horizontal = $compares;
echo "1000 chuỗi dài 1000, chỉ chuỗi cuối khác ở ký tự đầu:\n";
echo "quét dọc: $vertical lần so ký tự\n";
echo "quét ngang: $horizontal lần so ký tự\n";
check($vertical === 999 && $horizontal === 998001, 'đếm số lần so');

echo "$ok/$total ca đúng\n";
