<?php
// Ga ARR-10: thiết kế stack và queue. Bốn cấu trúc dựng trên mảng hoặc trên cấu trúc còn lại.
// Mảng PHP ở đây chỉ dùng như ngăn xếp: [] = thêm cuối, array_pop = lấy cuối.

// 232. Implement Queue using Stacks (bài neo): hai ngăn xếp, dời lười.
// inbox nhận phần tử mới; outbox giữ phần tử theo thứ tự ra. Chỉ dời khi outbox rỗng.
class MyQueue
{
    private array $inbox = [];
    private array $outbox = [];
    public int $moves = 0; // số lần một phần tử bị dời từ inbox sang outbox

    function push(int $x): void
    {
        $this->inbox[] = $x;
    }

    function pop(): int
    {
        $this->refill();
        return array_pop($this->outbox);
    }

    function peek(): int
    {
        $this->refill();
        return $this->outbox[count($this->outbox) - 1];
    }

    function empty(): bool
    {
        return !$this->inbox && !$this->outbox;
    }

    // Đổ inbox sang outbox làm đảo ngược thứ tự: phần tử vào sớm nhất lên đỉnh outbox.
    private function refill(): void
    {
        if ($this->outbox) {
            return; // còn hàng thì chưa dời, nếu không sẽ trộn thứ tự
        }
        while ($this->inbox) {
            $this->outbox[] = array_pop($this->inbox);
            $this->moves++;
        }
    }
}

// Bản ngây thơ để so: mỗi lần push đổ hết sang ngăn phụ rồi đổ ngược về, để đỉnh luôn là đầu hàng.
class EagerQueue
{
    private array $main = [];
    private array $spare = [];
    public int $moves = 0;

    function push(int $x): void
    {
        while ($this->main) {
            $this->spare[] = array_pop($this->main);
            $this->moves++;
        }
        $this->main[] = $x;
        while ($this->spare) {
            $this->main[] = array_pop($this->spare);
            $this->moves++;
        }
    }

    function pop(): int
    {
        return array_pop($this->main);
    }
}

// 225. Implement Stack using Queues: một queue, xoay sau mỗi lần push để phần tử mới lên đầu.
// SplQueue chỉ dùng thao tác của queue: enqueue (thêm cuối), dequeue (lấy đầu), bottom (xem đầu), count.
class MyStack
{
    private SplQueue $q;

    function __construct()
    {
        $this->q = new SplQueue();
    }

    function push(int $x): void
    {
        $this->q->enqueue($x);
        for ($i = count($this->q) - 1; $i > 0; $i--) {
            $this->q->enqueue($this->q->dequeue()); // O(n)
        }
    }

    function pop(): int
    {
        return $this->q->dequeue();
    }

    function top(): int
    {
        return $this->q->bottom(); // trong SplQueue, "bottom" là đầu hàng
    }

    function empty(): bool
    {
        return $this->q->isEmpty();
    }
}

// 895. Maximum Frequency Stack: mỗi tần suất một ngăn xếp; bản sao ở tần suất thấp được giữ nguyên.
class FreqStack
{
    private array $freq = [];
    private array $groups = []; // $groups[f - 1]: các phần tử theo thứ tự đạt tần suất f

    function push(int $val): void
    {
        $f = ($this->freq[$val] ?? 0) + 1;
        $this->freq[$val] = $f;
        if ($f > count($this->groups)) {
            $this->groups[] = [];
        }
        $this->groups[$f - 1][] = $val;
    }

    function pop(): int
    {
        $t = count($this->groups) - 1; // ngăn của tần suất lớn nhất
        $val = array_pop($this->groups[$t]);
        $this->freq[$val]--;
        if (!$this->groups[$t]) {
            array_pop($this->groups); // tần suất lớn nhất giảm đúng 1
        }
        return $val;
    }
}

// 622. Design Circular Queue: mảng cố định k ô, nhớ đầu hàng và số phần tử.
class MyCircularQueue
{
    private array $a;
    private int $k;
    private int $head = 0;
    private int $count = 0;

    function __construct(int $k)
    {
        $this->k = $k;
        $this->a = array_fill(0, $k, 0);
    }

    function enQueue(int $value): bool
    {
        if ($this->count === $this->k) {
            return false;
        }
        $this->a[($this->head + $this->count) % $this->k] = $value;
        $this->count++;
        return true;
    }

    function deQueue(): bool
    {
        if ($this->count === 0) {
            return false;
        }
        $this->head = ($this->head + 1) % $this->k;
        $this->count--;
        return true;
    }

    function Front(): int
    {
        return $this->count === 0 ? -1 : $this->a[$this->head];
    }

    function Rear(): int
    {
        return $this->count === 0 ? -1 : $this->a[($this->head + $this->count - 1) % $this->k];
    }

    function isEmpty(): bool
    {
        return $this->count === 0;
    }

    function isFull(): bool
    {
        return $this->count === $this->k;
    }
}

// ---------- Kiểm tra ----------
function rng(int $seed): Closure
{
    $x = $seed & 0xFFFFFFFF;
    return function () use (&$x): int {
        $x = ($x * 1103515245 + 12345) & 0xFFFFFFFF;
        return $x >> 1;
    };
}

function eq($got, $want): void
{
    if ($got !== $want) {
        throw new Exception(var_export($got, true) . " != " . var_export($want, true));
    }
}

function randomQueueRun(int $seed): void
{
    $r = rng($seed);
    $mine = new MyQueue();
    $model = [];
    $head = 0; // mô hình: mảng + chỉ số đầu, tránh array_shift O(n)
    for ($step = 0; $step < 20000; $step++) {
        $op = $r() % 4;
        if ($op <= 1 || $head === count($model)) {
            $x = $r() % 1000;
            $mine->push($x);
            $model[] = $x;
        } elseif ($op === 2) {
            eq($mine->pop(), $model[$head++]);
        } else {
            eq($mine->peek(), $model[$head]);
        }
        eq($mine->empty(), $head === count($model));
    }
}

function randomStackRun(int $seed): void
{
    $r = rng($seed);
    $mine = new MyStack();
    $model = [];
    for ($step = 0; $step < 5000; $step++) {
        $op = $r() % 4;
        if ($op <= 1 || !$model) {
            $x = $r() % 1000;
            $mine->push($x);
            $model[] = $x;
        } elseif ($op === 2) {
            eq($mine->pop(), array_pop($model));
        } else {
            eq($mine->top(), $model[count($model) - 1]);
        }
        eq($mine->empty(), !$model);
    }
}

// Mô hình chậm cho 895: giữ cả dãy đã push, mỗi lần pop đếm lại tần suất.
function slowFreqPop(array &$items): int
{
    $count = array_count_values($items);
    $best = max($count);
    for ($i = count($items) - 1; $i >= 0; $i--) {
        if ($count[$items[$i]] === $best) { // gần đỉnh nhất trong số hòa
            return array_splice($items, $i, 1)[0];
        }
    }
    throw new Exception("rỗng");
}

function randomFreqRun(int $seed): void
{
    $r = rng($seed);
    $mine = new FreqStack();
    $items = [];
    for ($step = 0; $step < 3000; $step++) {
        if ($r() % 3 !== 0 || !$items) {
            $x = $r() % 10;
            $mine->push($x);
            $items[] = $x;
        } else {
            eq($mine->pop(), slowFreqPop($items));
        }
    }
}

function randomCircularRun(int $seed): void
{
    $r = rng($seed);
    $k = 1 + $r() % 8;
    $mine = new MyCircularQueue($k);
    $model = [];
    for ($step = 0; $step < 20000; $step++) {
        $op = $r() % 3;
        if ($op === 0) {
            $x = $r() % 1001;
            $fits = count($model) < $k;
            eq($mine->enQueue($x), $fits);
            if ($fits) {
                $model[] = $x;
            }
        } elseif ($op === 1) {
            eq($mine->deQueue(), count($model) > 0);
            array_shift($model); // mô hình dài tối đa 8 nên shift rẻ
        }
        eq($mine->Front(), $model ? $model[0] : -1);
        eq($mine->Rear(), $model ? $model[count($model) - 1] : -1);
        eq($mine->isEmpty(), !$model);
        eq($mine->isFull(), count($model) === $k);
    }
}

$cases = [
    ["232 push, peek, pop", function () {
        $q = new MyQueue();
        $q->push(1);
        $q->push(2);
        eq($q->peek(), 1);
        eq($q->pop(), 1);
        eq($q->empty(), false);
    }],
    ["232 push xen giữa các lần pop", function () {
        $q = new MyQueue();
        $q->push(1);
        $q->push(2);
        $q->push(3);
        eq($q->pop(), 1); // dời 3 phần tử sang outbox
        $q->push(4); // nằm ở inbox, sau 2 và 3
        eq($q->pop(), 2);
        eq($q->pop(), 3);
        eq($q->pop(), 4);
        eq($q->empty(), true);
    }],
    ["232 mỗi phần tử bị dời đúng một lần", function () {
        $q = new MyQueue();
        for ($i = 0; $i < 1000; $i++) {
            $q->push($i);
            if ($i % 3 === 0) {
                $q->pop();
            }
        }
        while (!$q->empty()) {
            $q->pop();
        }
        eq($q->moves, 1000);
    }],
    ["225 push, top, pop", function () {
        $s = new MyStack();
        $s->push(1);
        $s->push(2);
        eq($s->top(), 2);
        eq($s->pop(), 2);
        eq($s->empty(), false);
    }],
    ["225 rỗng rồi dùng lại", function () {
        $s = new MyStack();
        $s->push(1);
        eq($s->pop(), 1);
        eq($s->empty(), true);
        $s->push(3);
        $s->push(4);
        $s->push(5);
        eq($s->pop(), 5);
        eq($s->top(), 4);
    }],
    ["895 tần suất rồi tới gần đỉnh", function () {
        $f = new FreqStack();
        foreach ([2, 9, 2, 9, 3, 2] as $x) {
            $f->push($x);
        }
        eq($f->pop(), 2); // 2 xuất hiện 3 lần
        eq($f->pop(), 9); // 2 và 9 cùng 2 lần, 9 gần đỉnh hơn
        eq($f->pop(), 2);
        eq($f->pop(), 3); // mọi số còn 1 lần, 3 vào sau cùng
    }],
    ["895 toàn số khác nhau thì như stack thường", function () {
        $f = new FreqStack();
        foreach ([1, 2, 3] as $x) {
            $f->push($x);
        }
        eq($f->pop(), 3);
        eq($f->pop(), 2);
        eq($f->pop(), 1);
    }],
    ["622 đầy, từ chối, xoay vòng", function () {
        $q = new MyCircularQueue(3);
        eq($q->enQueue(1), true);
        eq($q->enQueue(2), true);
        eq($q->enQueue(3), true);
        eq($q->enQueue(4), false);
        eq($q->Rear(), 3);
        eq($q->isFull(), true);
        eq($q->deQueue(), true);
        eq($q->enQueue(4), true); // ghi vào ô 0, quay vòng
        eq($q->Rear(), 4);
        eq($q->Front(), 2);
    }],
    ["622 hàng rỗng", function () {
        $q = new MyCircularQueue(2);
        eq($q->Front(), -1);
        eq($q->Rear(), -1);
        eq($q->deQueue(), false);
        eq($q->isEmpty(), true);
    }],
    ["622 k = 1", function () {
        $q = new MyCircularQueue(1);
        eq($q->enQueue(7), true);
        eq($q->isFull(), true);
        eq($q->enQueue(8), false);
        eq($q->deQueue(), true);
        eq($q->isEmpty(), true);
        eq($q->enQueue(8), true);
        eq($q->Front(), 8);
        eq($q->Rear(), 8);
    }],
];
for ($seed = 1; $seed <= 3; $seed++) {
    $cases[] = ["232 ngẫu nhiên, hạt $seed", fn() => randomQueueRun($seed)];
}
for ($seed = 1; $seed <= 3; $seed++) {
    $cases[] = ["225 ngẫu nhiên, hạt $seed", fn() => randomStackRun($seed)];
}
for ($seed = 1; $seed <= 3; $seed++) {
    $cases[] = ["895 ngẫu nhiên, hạt $seed", fn() => randomFreqRun($seed)];
}
for ($seed = 1; $seed <= 3; $seed++) {
    $cases[] = ["622 ngẫu nhiên, hạt $seed", fn() => randomCircularRun($seed)];
}

$ok = 0;
foreach ($cases as [$name, $run]) {
    try {
        $run();
        $ok++;
    } catch (Throwable $e) {
        echo "sai: $name\n";
    }
}

// Đo: 2000 lần push rồi 2000 lần pop. Đếm số lần dời phần tử giữa hai ngăn xếp.
$n = 2000;
$eager = new EagerQueue();
$lazy = new MyQueue();
for ($i = 0; $i < $n; $i++) {
    $eager->push($i);
    $lazy->push($i);
}
for ($i = 0; $i < $n; $i++) {
    eq($eager->pop(), $i);
    eq($lazy->pop(), $i);
}
echo "$n push rồi $n pop, dời ngay mỗi lần push: {$eager->moves} lần dời\n";
echo "$n push rồi $n pop, dời lười khi outbox rỗng: {$lazy->moves} lần dời\n";
echo "$ok/" . count($cases) . " ca đúng\n";
