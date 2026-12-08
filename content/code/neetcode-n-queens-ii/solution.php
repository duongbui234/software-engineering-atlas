<?php
// LeetCode 52: N-Queens II. Chạy: php solution.php
declare(strict_types=1);

// BEGIN SOLUTION
// Cách 1: vét cạn. Mỗi hàng một hậu ở một cột khác nhau là một hoán vị cột;
// sinh hết rồi mới kiểm tra đường chéo ở lá.
function totalNQueensBrute(int $n): int {
    $cols = [];
    $used = array_fill(0, $n, false);
    $count = 0;
    $walk = function () use (&$walk, &$cols, &$used, &$count, $n): void {
        if (count($cols) === $n) {
            if (diagonalsOk($cols)) $count++;
            return;
        }
        for ($c = 0; $c < $n; $c++) {
            if ($used[$c]) continue;
            $used[$c] = true;
            $cols[] = $c;
            $walk();
            array_pop($cols);
            $used[$c] = false;
        }
    };
    $walk();
    return $count;
}

function diagonalsOk(array $cols): bool {
    $n = count($cols);
    for ($a = 0; $a < $n; $a++) {
        for ($b = $a + 1; $b < $n; $b++) {
            if (abs($cols[$a] - $cols[$b]) === $b - $a) return false;
        }
    }
    return true;
}

// Cách 2: đặt từng hàng, ba mảng đánh dấu cột, chéo r-c và chéo r+c. Chỉ đếm, không dựng bàn.
function totalNQueensSets(int $n): int {
    $col = array_fill(0, $n, false);
    $diag = array_fill(0, 2 * $n - 1, false); // r - c + n - 1
    $anti = array_fill(0, 2 * $n - 1, false); // r + c
    $place = function (int $r) use (&$place, &$col, &$diag, &$anti, $n): int {
        if ($r === $n) return 1; // đặt đủ n hàng: một cách
        $total = 0;
        for ($c = 0; $c < $n; $c++) {
            $d = $r - $c + $n - 1;
            if ($col[$c] || $diag[$d] || $anti[$r + $c]) continue;
            $col[$c] = $diag[$d] = $anti[$r + $c] = true;
            $total += $place($r + 1);
            $col[$c] = $diag[$d] = $anti[$r + $c] = false;
        }
        return $total;
    };
    return $place(0);
}

// Cách 3: bitmask. Ba tập là ba số nguyên, truyền theo giá trị nên không cần gỡ dấu.
function queenBits(int $full, int $cols, int $left, int $right): int {
    if ($cols === $full) return 1;
    $total = 0;
    $free = $full & ~($cols | $left | $right);
    while ($free !== 0) {
        $bit = $free & -$free; // cột trống thấp nhất
        $free ^= $bit;
        $total += queenBits($full, $cols | $bit, (($left | $bit) << 1) & $full, ($right | $bit) >> 1);
    }
    return $total;
}

function totalNQueens(int $n): int {
    return queenBits((1 << $n) - 1, 0, 0, 0);
}

// Cách 4: bitmask + đối xứng gương. Hàng 0 chỉ thử nửa trái rồi nhân đôi;
// n lẻ thì cộng riêng cột giữa.
function totalNQueensMirror(int $n): int {
    $full = (1 << $n) - 1;
    $half = intdiv($n, 2); // $n / 2 ra số thực khi n lẻ
    $total = 0;
    for ($c = 0; $c < $half; $c++) {
        $bit = 1 << $c;
        $total += queenBits($full, $bit, ($bit << 1) & $full, $bit >> 1);
    }
    $total *= 2;
    if ($n % 2 === 1) {
        $bit = 1 << $half;
        $total += queenBits($full, $bit, ($bit << 1) & $full, $bit >> 1);
    }
    return $total;
}
// END SOLUTION

$expected = [1, 0, 0, 2, 10, 4, 40, 92, 352]; // n = 1..9, OEIS A000170
$ok = 0;
for ($n = 1; $n <= 9; $n++) {
    $want = $expected[$n - 1];
    $good = totalNQueens($n) === $want && totalNQueensSets($n) === $want && totalNQueensMirror($n) === $want
        && ($n > 8 || totalNQueensBrute($n) === $want);
    if ($good) $ok++;
    else echo "sai ở n=$n\n";
}
// Ca 10: ngoài giới hạn đề, n = 10 và 11 vẫn khớp OEIS ở cả ba cách nhanh.
$agree = true;
foreach ([10 => 724, 11 => 2680] as $n => $want) {
    if (totalNQueens($n) !== $want || totalNQueensSets($n) !== $want || totalNQueensMirror($n) !== $want) $agree = false;
}
if ($agree) $ok++;
echo "$ok/10 ca đúng\n";
