<?php
declare(strict_types=1);

// Cách chính (axis-aligned-square-counting): bảng tần suất $freq theo tọa độ, cộng một chỉ mục
// $cols theo cột x -> (y -> số lần). Một điểm cùng cột x với điểm truy vấn đã cố định cạnh
// d = |y2 - y|; hai góc còn lại là (x±d, y) và (x±d, y2), tra tần suất rồi NHÂN ba số lại
// (không cộng), vì trùng tọa độ là những cách chọn khác nhau.
final class DetectSquares
{
    private array $freq = [];
    private array $cols = []; // x -> [y => số lần]

    public function add(array $point): void
    {
        [$x, $y] = $point;
        $key = "$x,$y";
        $this->freq[$key] = ($this->freq[$key] ?? 0) + 1;
        $this->cols[$x][$y] = ($this->cols[$x][$y] ?? 0) + 1;
    }

    public function count(array $point, ?array &$steps = null): int
    {
        [$x, $y] = $point;
        if (!isset($this->cols[$x])) {
            return 0;
        }
        $total = 0;
        foreach ($this->cols[$x] as $y2 => $c2) {
            if ($steps !== null) {
                $steps[0]++;
            }
            if ($y2 === $y) {
                continue; // chính cột của điểm truy vấn: không có cạnh
            }
            $d = $y2 - $y;
            foreach ([$x + $d, $x - $d] as $cx) {
                $total += $c2 * ($this->freq["$cx,$y"] ?? 0) * ($this->freq["$cx,$y2"] ?? 0);
            }
        }
        return $total;
    }
}

// So sánh: cùng công thức, nhưng KHÔNG có chỉ mục theo cột. Mỗi lần count phải quét toàn bộ các
// tọa độ khác nhau đã thêm để tìm những điểm cùng cột — bản năng đầu tiên khi chỉ có một bảng
// tần suất phẳng. Đúng như cách chính, nhưng mỗi lần count tốn O(số tọa độ khác nhau) thay vì
// O(số điểm trong đúng cột đó).
final class FullScanSquares
{
    private array $freq = [];
    private array $distinct = []; // mọi tọa độ khác nhau đã gặp, theo thứ tự thêm lần đầu

    public function add(array $point): void
    {
        [$x, $y] = $point;
        $key = "$x,$y";
        if (!isset($this->freq[$key])) {
            $this->distinct[] = [$x, $y];
        }
        $this->freq[$key] = ($this->freq[$key] ?? 0) + 1;
    }

    public function count(array $point, ?array &$steps = null): int
    {
        [$x, $y] = $point;
        $total = 0;
        foreach ($this->distinct as [$px, $y2]) {
            if ($steps !== null) {
                $steps[0]++;
            }
            if ($px !== $x || $y2 === $y) {
                continue; // phải lọc từng điểm, không có cột để tra sẵn
            }
            $d = $y2 - $y;
            $c2 = $this->freq["$x,$y2"] ?? 0;
            foreach ([$x + $d, $x - $d] as $cx) {
                $total += $c2 * ($this->freq["$cx,$y"] ?? 0) * ($this->freq["$cx,$y2"] ?? 0);
            }
        }
        return $total;
    }
}

// Một lệnh: ["add", điểm] | ["count", điểm, kỳ vọng]
$cases = [
    ["ví dụ của đề", [
        ["add", [3, 10]], ["add", [11, 2]], ["add", [3, 2]],
        ["count", [11, 10], 1], ["count", [14, 8], 0],
        ["add", [11, 2]], ["count", [11, 10], 2],
    ]],
    ["chưa thêm điểm nào", [["count", [5, 5], 0]]],
    ["mới có hai điểm, chưa đủ ba góc", [["add", [0, 0]], ["add", [0, 5]], ["count", [0, 2], 0]]],
    ["điểm trùng tọa độ nhân tần suất", [
        ["add", [0, 0]], ["add", [0, 0]],
        ["add", [0, 4]], ["add", [0, 4]], ["add", [0, 4]],
        ["add", [4, 0]], ["add", [4, 0]], ["add", [4, 0]], ["add", [4, 0]], ["add", [4, 0]],
        ["add", [4, 4]],
        ["count", [0, 0], 15],
    ]],
    ["hình chữ nhật không phải hình vuông", [
        ["add", [0, 0]], ["add", [0, 5]], ["add", [3, 0]], ["add", [3, 5]], ["count", [0, 0], 0],
    ]],
    ["hai hình vuông khác cỡ chung một góc", [
        ["add", [5, 7]], ["add", [7, 5]], ["add", [7, 7]],
        ["add", [5, 9]], ["add", [9, 5]], ["add", [9, 9]],
        ["count", [5, 5], 2],
    ]],
    ["góc tại biên 0 và 1000", [
        ["add", [0, 1000]], ["add", [1000, 0]], ["add", [1000, 1000]], ["count", [0, 0], 1],
    ]],
    ["thiếu một góc thì không tính", [
        ["add", [2, 2]], ["add", [2, 6]], ["add", [6, 2]], ["count", [2, 2], 0],
    ]],
    ["điểm truy vấn cũng được thêm trùng, không tự nhân với chính nó", [
        ["add", [1, 1]], ["add", [1, 1]], ["add", [1, 4]], ["add", [4, 1]], ["add", [4, 4]],
        ["count", [1, 1], 1],
    ]],
];

function checkImpl(string $name, callable $make, array $cases): void
{
    $bad = [];
    foreach ($cases as [$label, $ops]) {
        $sq = $make();
        $got = [];
        $ok = true;
        foreach ($ops as $op) {
            if ($op[0] === "add") {
                $sq->add($op[1]);
            } else {
                $r = $sq->count($op[1]);
                $got[] = $r;
                if ($r !== $op[2]) {
                    $ok = false;
                }
            }
        }
        if (!$ok) {
            $bad[] = "$label → [" . implode(", ", $got) . "]";
        }
    }
    $total = count($cases);
    $okCount = $total - count($bad);
    $msg = $bad ? "; sai ở: " . implode("; ", $bad) : "";
    printf("%-16s %d/%d ca đúng%s\n", $name, $okCount, $total, $msg);
}

checkImpl("DetectSquares", fn() => new DetectSquares(), $cases);
checkImpl("FullScanSquares", fn() => new FullScanSquares(), $cases);

// Đo: 3 000 điểm theo công thức cố định, rồi 3 000 lần count. So bản chính (chỉ mục theo cột)
// với quét toàn bộ. x chỉ nhận 50 giá trị, y chỉ nhận 60 giá trị: các cột dùng lại đúng những y
// giống nhau và nhiều hình vuông thật sự khớp nhau (một công thức rải đều cả x, y làm mỗi cột
// chỉ có một điểm và không hình vuông nào khớp).
$n = 3000;
$pts = [];
for ($i = 0; $i < $n; $i++) {
    $pts[] = [$i % 50, $i % 60];
}
$main = new DetectSquares();
$scan = new FullScanSquares();
foreach ($pts as $p) {
    $main->add($p);
    $scan->add($p);
}

$mainSteps = [0];
$mainTotal = 0;
$t0 = microtime(true);
foreach ($pts as $p) {
    $mainTotal += $main->count($p, $mainSteps);
}
$tMain = (microtime(true) - $t0) * 1000;

$scanSteps = [0];
$scanTotal = 0;
$t0 = microtime(true);
foreach ($pts as $p) {
    $scanTotal += $scan->count($p, $scanSteps);
}
$tScan = (microtime(true) - $t0) * 1000;

$match = $mainTotal === $scanTotal ? " (khớp)" : " (LỆCH!)";
printf(
    "\nn = %d điểm, %d lần count: chỉ mục theo cột %d bước (%.2f ms), quét toàn bộ %d bước (%.2f ms), cùng ra %d hình vuông%s\n",
    $n, $n, $mainSteps[0], $tMain, $scanSteps[0], $tScan, $mainTotal, $match
);
