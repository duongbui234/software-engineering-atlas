<?php
// LeetCode 232: Implement Queue using Stacks. Chạy: php solution.php
// BEGIN SOLUTION
// Đề chỉ cho dùng năm thao tác của ngăn xếp: đẩy lên đỉnh, xem đỉnh, lấy đỉnh, đếm, hỏi rỗng.
// Lớp Stack bọc một mảng PHP và chỉ thêm, xem, bớt ở cuối ($a[] = x, array_pop), đều O(1).
class Stack {
    private array $items = [];
    public function push(int $x): void { $this->items[] = $x; }
    public function peek(): int { return $this->items[count($this->items) - 1]; }
    public function pop(): int { return array_pop($this->items); }
    public function size(): int { return count($this->items); }
    public function isEmpty(): bool { return count($this->items) === 0; }
}

// Đổ hết $from sang $to: thứ tự bị lật ngược. Trả về số phần tử đã dời.
function pour(Stack $from, Stack $to): int {
    $k = 0;
    while (!$from->isEmpty()) { $to->push($from->pop()); $k++; }
    return $k;
}

// Cách 1: đổ qua rồi đổ về ở mỗi lần lấy. push O(1), pop và peek O(n).
class PourBackEveryTime {
    private Stack $s1; // phần tử mới nhất ở đỉnh
    private Stack $s2;
    public int $moved = 0; // số lần lấy một phần tử khỏi ngăn này rồi đẩy sang ngăn kia, để đo
    public function __construct() { $this->s1 = new Stack(); $this->s2 = new Stack(); }
    public function push(int $x): void { $this->s1->push($x); }
    public function pop(): int {
        $this->moved += pour($this->s1, $this->s2); // giờ phần tử cũ nhất ở đỉnh s2
        $x = $this->s2->pop();
        $this->moved += pour($this->s2, $this->s1); // đổ về như cũ
        return $x;
    }
    public function peek(): int {
        $this->moved += pour($this->s1, $this->s2);
        $x = $this->s2->peek();
        $this->moved += pour($this->s2, $this->s1);
        return $x;
    }
    public function empty(): bool { return $this->s1->isEmpty(); }
}

// Cách 2: luôn giữ s1 theo thứ tự hàng đợi (đỉnh là phần tử cũ nhất). push O(n), pop và peek O(1).
class PushCostly {
    private Stack $s1;
    private Stack $s2;
    public int $moved = 0;
    public function __construct() { $this->s1 = new Stack(); $this->s2 = new Stack(); }
    public function push(int $x): void {
        $this->moved += pour($this->s1, $this->s2);
        $this->s1->push($x); // phần tử mới nằm đáy
        $this->moved += pour($this->s2, $this->s1);
    }
    public function pop(): int { return $this->s1->pop(); }
    public function peek(): int { return $this->s1->peek(); }
    public function empty(): bool { return $this->s1->isEmpty(); }
}

// Cách 3: hai ngăn lười. Mọi push vào inbox; chỉ khi outbox rỗng mới đổ cả inbox sang.
// Mỗi phần tử vào và ra mỗi ngăn đúng một lần, nên n thao tác tốn O(n): O(1) khấu hao.
class LazyTwoStacks {
    private Stack $inbox;
    private Stack $outbox;
    public int $moved = 0;
    public function __construct() { $this->inbox = new Stack(); $this->outbox = new Stack(); }
    public function push(int $x): void { $this->inbox->push($x); }
    private function refill(): void {
        if ($this->outbox->isEmpty()) { // outbox còn hàng thì không được đổ thêm, sẽ sai thứ tự
            $this->moved += pour($this->inbox, $this->outbox);
        }
    }
    public function pop(): int { $this->refill(); return $this->outbox->pop(); }
    public function peek(): int { $this->refill(); return $this->outbox->peek(); }
    public function empty(): bool { return $this->inbox->isEmpty() && $this->outbox->isEmpty(); }
}
// END SOLUTION

// Chạy dãy thao tác trên hàng đợi mẫu (mảng cộng chỉ số đầu) để lấy đáp án.
function expected(array $ops): array {
    $ref = [];
    $head = 0;
    $out = [];
    foreach ($ops as [$name, $x]) {
        if ($name === 'push') { $ref[] = $x; $out[] = null; }
        elseif ($name === 'pop') $out[] = $ref[$head++];
        elseif ($name === 'peek') $out[] = $ref[$head];
        else $out[] = $head === count($ref);
    }
    return $out;
}

function run(object $q, array $ops): array {
    $out = [];
    foreach ($ops as [$name, $x]) {
        if ($name === 'push') { $q->push($x); $out[] = null; }
        else $out[] = $q->$name();
    }
    return $out;
}

$seed = 232;
function rnd(int $m): int {
    global $seed;
    $seed = $seed * 48271 % 2147483647;
    return $seed % $m;
}

// Dãy ngẫu nhiên hợp lệ: pop và peek chỉ gọi khi hàng có phần tử, x trong [1, 9] như đề.
function randomOps(int $length): array {
    $ops = [];
    $size = 0;
    for ($i = 0; $i < $length; $i++) {
        $r = rnd(10);
        if ($size === 0 || $r < 4) { $ops[] = ['push', 1 + rnd(9)]; $size++; }
        elseif ($r < 7) { $ops[] = ['pop', 0]; $size--; }
        elseif ($r < 9) $ops[] = ['peek', 0];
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
    parse('push1 push2 peek pop empty pop empty'),
    // đổ sang outbox giữa chừng, rồi đẩy thêm: phần tử mới phải chờ sau các phần tử đã ở outbox
    parse('push3 push1 pop push4 push1 peek pop pop push5 pop pop empty'),
    parse('push7 pop empty push8 push9 pop peek push6 peek'),
];
for ($i = 0; $i < 5; $i++) $cases[] = randomOps(2000);

$makers = [PourBackEveryTime::class, PushCostly::class, LazyTwoStacks::class];
$ok = 0;
foreach ($cases as $ops) {
    $want = expected($ops);
    $good = true;
    foreach ($makers as $cls) {
        if (run(new $cls(), $ops) !== $want) $good = false;
    }
    if ($good) $ok++;
}
echo "$ok/" . count($cases) . " ca đúng\n";
