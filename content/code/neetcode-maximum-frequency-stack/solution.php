<?php
// LeetCode 895: Maximum Frequency Stack. Chạy: php -d xdebug.mode=off solution.php
// BEGIN SOLUTION
// Mỗi lớp có push($val) và pop() như đề: pop lấy ra giá trị xuất hiện nhiều nhất,
// hòa thì lấy giá trị được đẩy vào gần đây nhất.

// Cách 1: giữ nguyên ngăn xếp và bảng đếm, pop quét từ đỉnh xuống. O(n) mỗi pop.
class ScanFreqStack {
    private array $items = [];
    private array $count = [];
    function push(int $val): void {
        $this->items[] = $val;
        $this->count[$val] = ($this->count[$val] ?? 0) + 1;
    }
    function pop(): int {
        $maxF = max($this->count);
        // phần tử gần đỉnh nhất có tần suất maxF chính là đáp án
        $i = count($this->items) - 1;
        while ($this->count[$this->items[$i]] !== $maxF) $i--;
        $val = $this->items[$i];
        array_splice($this->items, $i, 1); // dời mọi phần tử phía sau và đánh lại chỉ số: O(n)
        if (--$this->count[$val] === 0) unset($this->count[$val]);
        return $val;
    }
}

// Cách 2: heap lớn nhất theo (tần suất lúc đẩy, thứ tự đẩy). O(log n) mỗi thao tác.
// SplPriorityQueue lấy ra phần tử có độ ưu tiên lớn nhất; gói hai số vào một số nguyên:
// tần suất * 10^6 + thứ tự đẩy (cả hai đều ≤ 2·10^4 nên không đụng nhau).
class HeapFreqStack {
    private SplPriorityQueue $heap;
    private array $count = [];
    private int $seq = 0;
    function __construct() {
        $this->heap = new SplPriorityQueue();
        $this->heap->setExtractFlags(SplPriorityQueue::EXTR_BOTH);
    }
    function push(int $val): void {
        $f = $this->count[$val] = ($this->count[$val] ?? 0) + 1;
        $this->heap->insert($val, $f * 1_000_000 + $this->seq++);
    }
    function pop(): int {
        ['data' => $val, 'priority' => $p] = $this->heap->extract();
        $this->count[$val] = intdiv($p, 1_000_000) - 1; // bản sao ở tần suất thấp hơn vẫn nằm trong heap
        return $val;
    }
}

// Cách 3: một ngăn xếp cho mỗi tần suất. O(1) mỗi thao tác.
// Giá trị có tần suất f nằm trong cả f ngăn xếp 1, 2, …, f.
class FreqStack {
    private array $freq = [];
    private array $group = [[]]; // $group[f]: các giá trị lúc chạm tần suất f, theo thứ tự đẩy
    private int $maxFreq = 0;
    function push(int $val): void {
        $f = $this->freq[$val] = ($this->freq[$val] ?? 0) + 1;
        if ($f > $this->maxFreq) {
            $this->maxFreq = $f;
            $this->group[$f] = [];
        }
        $this->group[$f][] = $val; // ghi thẳng vào $this->group, không qua biến tạm (biến tạm là bản sao)
    }
    function pop(): int {
        $val = array_pop($this->group[$this->maxFreq]);
        $this->freq[$val]--;
        // val vẫn còn một bản ở group[maxFreq - 1], nên maxFreq chỉ cần giảm 1
        if (!$this->group[$this->maxFreq]) {
            unset($this->group[$this->maxFreq]);
            $this->maxFreq--;
        }
        return $val;
    }
}
// END SOLUTION

const P = -1; // một lần pop (giá trị thật luôn ≥ 0)

// Đáp án mẫu: đếm lại từ đầu mỗi lần pop, viết thẳng theo định nghĩa.
function reference(array $ops): array {
    $items = [];
    $out = [];
    foreach ($ops as $op) {
        if ($op !== P) { $items[] = $op; continue; }
        $cnt = array_count_values($items);
        $best = -1;
        for ($i = count($items) - 1; $i >= 0; $i--) {
            if ($best < 0 || $cnt[$items[$i]] > $cnt[$items[$best]]) $best = $i;
        }
        $out[] = $items[$best];
        array_splice($items, $best, 1);
    }
    return $out;
}

function run(string $cls, array $ops): array {
    $s = new $cls();
    $out = [];
    foreach ($ops as $op) {
        if ($op === P) $out[] = $s->pop();
        else $s->push($op);
    }
    return $out;
}

$seed = 895;
function rnd(int $n): int {
    global $seed;
    $seed = ($seed * 1103515245 + 12345) & 0xFFFFFFFF;
    return ($seed >> 8) % $n;
}

$makers = ['ScanFreqStack', 'HeapFreqStack', 'FreqStack'];
$hand = [
    [[4, 7, 4, 9, 7, 4, P, P, P, P, P, P], [4, 7, 4, 9, 7, 4]],
    [[1, 1, P, 2, P, P], [1, 2, 1]],
    [[5, 5, 5, P, P, P], [5, 5, 5]],
    [[0, 1_000_000_000, 0, P, P, P], [0, 1_000_000_000, 0]],
];
$ok = 0;
$total = 0;
foreach ($hand as [$ops, $want]) {
    $total++;
    $good = true;
    foreach ($makers as $cls) $good = $good && run($cls, $ops) === $want;
    if ($good) $ok++;
    else echo "sai ở ca viết tay $total\n";
}
for ($t = 0; $t < 10; $t++) {
    $ops = [];
    $size = 0;
    for ($i = 0; $i < 2000; $i++) {
        if ($size > 0 && rnd(10) < 4) { $ops[] = P; $size--; }
        else { $ops[] = rnd(6); $size++; }
    }
    $want = reference($ops);
    $total++;
    $good = true;
    foreach ($makers as $cls) $good = $good && run($cls, $ops) === $want;
    if ($good) $ok++;
    else echo "sai ở ca ngẫu nhiên $t\n";
}
echo "$ok/$total ca đúng\n";
