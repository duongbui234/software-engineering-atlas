<?php
// LeetCode 225: Implement Stack using Queues. Chạy: php solution.php
// BEGIN SOLUTION
// Đề chỉ cho dùng năm thao tác của hàng đợi: thêm vào cuối, xem đầu, lấy đầu, đếm, hỏi rỗng.
// SplQueue là danh sách liên kết hai chiều: enqueue (thêm vào cuối), dequeue (lấy đầu),
// bottom() (xem đầu), count(), isEmpty() đều O(1). Không dùng array_shift: nó đánh lại chỉ số
// mọi phần tử còn lại nên tốn O(n).

// Cách 1: hai hàng đợi, đẩy tốn O(n). q1 luôn xếp theo thứ tự ngăn xếp: đầu hàng là đỉnh.
class PushCostlyTwoQueues {
    private SplQueue $q1;
    private SplQueue $q2;
    public int $moved = 0; // số lần lấy một phần tử ra rồi xếp lại vào hàng, để đo
    public function __construct() { $this->q1 = new SplQueue(); $this->q2 = new SplQueue(); }
    public function push(int $x): void {
        $this->q2->enqueue($x); // phần tử mới đứng đầu q2
        while (!$this->q1->isEmpty()) { // xếp mọi phần tử cũ vào sau nó
            $this->q2->enqueue($this->q1->dequeue());
            $this->moved++;
        }
        [$this->q1, $this->q2] = [$this->q2, $this->q1];
    }
    public function pop(): int { return $this->q1->dequeue(); }
    public function top(): int { return $this->q1->bottom(); }
    public function empty(): bool { return $this->q1->isEmpty(); }
}

// Cách 2: hai hàng đợi, lấy tốn O(n). push O(1); pop dời n − 1 phần tử sang q2, phần tử còn lại là đỉnh.
class PopCostlyTwoQueues {
    private SplQueue $q1;
    private SplQueue $q2;
    private int $topValue = 0; // nhớ phần tử vào sau cùng để top() là O(1)
    public int $moved = 0;
    public function __construct() { $this->q1 = new SplQueue(); $this->q2 = new SplQueue(); }
    public function push(int $x): void {
        $this->q1->enqueue($x);
        $this->topValue = $x;
    }
    public function pop(): int {
        while ($this->q1->count() > 1) {
            $this->topValue = $this->q1->dequeue(); // phần tử dời sau cùng sẽ là đỉnh mới
            $this->q2->enqueue($this->topValue);
            $this->moved++;
        }
        $x = $this->q1->dequeue();
        [$this->q1, $this->q2] = [$this->q2, $this->q1];
        return $x;
    }
    public function top(): int { return $this->topValue; }
    public function empty(): bool { return $this->q1->isEmpty(); }
}

// Cách 3: một hàng đợi, xoay khi đẩy. Thêm x vào cuối rồi xoay count − 1 phần tử đứng trước nó ra sau.
class RotateOnPush {
    private SplQueue $q;
    public int $moved = 0;
    public function __construct() { $this->q = new SplQueue(); }
    public function push(int $x): void {
        $this->q->enqueue($x);
        for ($i = $this->q->count() - 1; $i > 0; $i--) {
            $this->q->enqueue($this->q->dequeue());
            $this->moved++;
        }
    }
    public function pop(): int { return $this->q->dequeue(); }
    public function top(): int { return $this->q->bottom(); }
    public function empty(): bool { return $this->q->isEmpty(); }
}

// Cách 4: một hàng đợi, xoay khi lấy. push O(1); pop xoay count − 1 phần tử ra sau rồi lấy đầu hàng.
class RotateOnPop {
    private SplQueue $q;
    private int $topValue = 0;
    public int $moved = 0;
    public function __construct() { $this->q = new SplQueue(); }
    public function push(int $x): void {
        $this->q->enqueue($x);
        $this->topValue = $x;
    }
    public function pop(): int {
        for ($i = $this->q->count() - 1; $i > 0; $i--) {
            $this->topValue = $this->q->dequeue();
            $this->q->enqueue($this->topValue);
            $this->moved++;
        }
        return $this->q->dequeue();
    }
    public function top(): int { return $this->topValue; }
    public function empty(): bool { return $this->q->isEmpty(); }
}
// END SOLUTION

// Chạy dãy thao tác trên ngăn xếp mẫu (mảng) để lấy đáp án.
function expected(array $ops): array {
    $ref = [];
    $out = [];
    foreach ($ops as [$name, $x]) {
        if ($name === 'push') { $ref[] = $x; $out[] = null; }
        elseif ($name === 'pop') $out[] = array_pop($ref);
        elseif ($name === 'top') $out[] = $ref[count($ref) - 1];
        else $out[] = count($ref) === 0;
    }
    return $out;
}

function run(object $s, array $ops): array {
    $out = [];
    foreach ($ops as [$name, $x]) {
        if ($name === 'push') { $s->push($x); $out[] = null; }
        else $out[] = $s->$name();
    }
    return $out;
}

$seed = 225;
function rnd(int $m): int {
    global $seed;
    $seed = $seed * 48271 % 2147483647;
    return $seed % $m;
}

// Dãy ngẫu nhiên hợp lệ: pop và top chỉ gọi khi ngăn xếp có phần tử, x trong [1, 9] như đề.
function randomOps(int $length): array {
    $ops = [];
    $size = 0;
    for ($i = 0; $i < $length; $i++) {
        $r = rnd(10);
        if ($size === 0 || $r < 4) { $ops[] = ['push', 1 + rnd(9)]; $size++; }
        elseif ($r < 7) { $ops[] = ['pop', 0]; $size--; }
        elseif ($r < 9) $ops[] = ['top', 0];
        else $ops[] = ['empty', 0];
    }
    return $ops;
}

function parse(string $s): array {
    $ops = [];
    foreach (explode(' ', $s) as $t) {
        $ops[] = str_starts_with($t, 'push') ? ['push', (int) substr($t, 4)] : [$t, 0];
    }
    return $ops;
}

$cases = [
    parse('push1 push2 top pop empty pop empty'),
    parse('push3 push1 push4 push1 push5 top pop pop top pop pop pop empty'),
    parse('push7 pop empty push8 push9 pop top push6 top'),
];
for ($i = 0; $i < 5; $i++) $cases[] = randomOps(2000);

$makers = [PushCostlyTwoQueues::class, PopCostlyTwoQueues::class, RotateOnPush::class, RotateOnPop::class];
$ok = 0;
foreach ($cases as $ops) {
    $want = expected($ops);
    $good = true;
    foreach ($makers as $cls) {
        if (run(new $cls(), $ops) !== $want) $good = false;
    }
    if ($good) $ok++;
}
// Bẫy array_shift: lấy hết m phần tử khỏi đầu một mảng, so với SplQueue::dequeue().
foreach ([10000, 50000] as $m) {
    $arr = range(0, $m - 1);
    $t0 = hrtime(true);
    while ($arr) array_shift($arr);
    $shiftMs = (hrtime(true) - $t0) / 1e6;
    $q = new SplQueue();
    for ($i = 0; $i < $m; $i++) $q->enqueue($i);
    $t0 = hrtime(true);
    while (!$q->isEmpty()) $q->dequeue();
    printf("lấy hết %d phần tử: array_shift %.1f ms, SplQueue %.1f ms\n", $m, $shiftMs, (hrtime(true) - $t0) / 1e6);
}
echo "$ok/" . count($cases) . " ca đúng\n";
