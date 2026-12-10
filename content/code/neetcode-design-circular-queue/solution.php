<?php
// LeetCode 622: Design Circular Queue. Chạy: php -d xdebug.mode=off solution.php
// BEGIN SOLUTION
// Mỗi lớp có enQueue, deQueue, Front, Rear, isEmpty, isFull như đề; sức chứa k cố định.
// Front và Rear trả -1 khi hàng đợi rỗng.

// Cách 1: mảng thường, deQueue bỏ phần tử đầu và đánh lại chỉ số. O(k) mỗi deQueue.
class ShiftQueue {
    private array $items = [];
    function __construct(private int $k) {}
    function enQueue(int $value): bool {
        if (count($this->items) === $this->k) return false;
        $this->items[] = $value;
        return true;
    }
    function deQueue(): bool {
        if (!$this->items) return false;
        array_shift($this->items); // đánh lại chỉ số 0, 1, 2… cho mọi phần tử còn lại: O(n)
        return true;
    }
    function Front(): int { return $this->items ? $this->items[0] : -1; }
    function Rear(): int { return $this->items ? $this->items[count($this->items) - 1] : -1; }
    function isEmpty(): bool { return !$this->items; }
    function isFull(): bool { return count($this->items) === $this->k; }
}

// Cách 2: danh sách liên kết đơn có con trỏ đầu và đuôi. O(1), nhưng mỗi enQueue cấp một nút.
class QNode {
    public ?QNode $next = null;
    function __construct(public int $value) {}
}
class LinkedQueue {
    private ?QNode $head = null;
    private ?QNode $tail = null;
    private int $size = 0;
    function __construct(private int $k) {}
    function enQueue(int $value): bool {
        if ($this->size === $this->k) return false;
        $node = new QNode($value);
        if ($this->tail === null) $this->head = $node;
        else $this->tail->next = $node;
        $this->tail = $node;
        $this->size++;
        return true;
    }
    function deQueue(): bool {
        if ($this->head === null) return false;
        $this->head = $this->head->next;
        if ($this->head === null) $this->tail = null; // vừa lấy phần tử cuối cùng
        $this->size--;
        return true;
    }
    function Front(): int { return $this->head?->value ?? -1; }
    function Rear(): int { return $this->tail?->value ?? -1; }
    function isEmpty(): bool { return $this->size === 0; }
    function isFull(): bool { return $this->size === $this->k; }
}

// Cách 3: bộ đệm vòng, giữ chỉ số đầu và số phần tử. O(1), một mảng k ô cấp một lần.
class MyCircularQueue {
    private array $buf;
    private int $head = 0;  // ô của phần tử đầu
    private int $count = 0; // số phần tử đang có
    function __construct(private int $k) { $this->buf = array_fill(0, $k, 0); }
    function enQueue(int $value): bool {
        if ($this->count === $this->k) return false;
        $this->buf[($this->head + $this->count) % $this->k] = $value; // ô ngay sau phần tử cuối, quấn về 0
        $this->count++;
        return true;
    }
    function deQueue(): bool {
        if ($this->count === 0) return false;
        $this->head = ($this->head + 1) % $this->k;
        $this->count--;
        return true;
    }
    function Front(): int { return $this->count === 0 ? -1 : $this->buf[$this->head]; }
    function Rear(): int {
        return $this->count === 0 ? -1 : $this->buf[($this->head + $this->count - 1) % $this->k];
    }
    function isEmpty(): bool { return $this->count === 0; }
    function isFull(): bool { return $this->count === $this->k; }
}

// Cách 3b: chỉ giữ head và tail, mảng k + 1 ô, luôn bỏ trống một ô.
// head === tail nghĩa là rỗng; tail đứng ngay trước head nghĩa là đầy.
class SlackQueue {
    private array $buf;
    private int $n;        // k + 1 ô
    private int $head = 0; // ô của phần tử đầu
    private int $tail = 0; // ô sẽ ghi phần tử kế tiếp
    function __construct(int $k) {
        $this->n = $k + 1;
        $this->buf = array_fill(0, $this->n, 0);
    }
    function enQueue(int $value): bool {
        if ($this->isFull()) return false;
        $this->buf[$this->tail] = $value;
        $this->tail = ($this->tail + 1) % $this->n;
        return true;
    }
    function deQueue(): bool {
        if ($this->isEmpty()) return false;
        $this->head = ($this->head + 1) % $this->n;
        return true;
    }
    function Front(): int { return $this->isEmpty() ? -1 : $this->buf[$this->head]; }
    function Rear(): int {
        return $this->isEmpty() ? -1 : $this->buf[($this->tail - 1 + $this->n) % $this->n]; // + n: -1 % n là -1
    }
    function isEmpty(): bool { return $this->head === $this->tail; }
    function isFull(): bool { return ($this->tail + 1) % $this->n === $this->head; }
}
// END SOLUTION

// Mỗi thao tác là [tên, tham số]
function run(object $q, array $ops): array {
    $out = [];
    foreach ($ops as $op) {
        $out[] = match ($op[0]) {
            'en' => $q->enQueue($op[1]),
            'de' => $q->deQueue(),
            'front' => $q->Front(),
            'rear' => $q->Rear(),
            'empty' => $q->isEmpty(),
            default => $q->isFull(),
        };
    }
    return $out;
}

// Đáp án mẫu: mảng chỉ thêm vào cuối, cộng một chỉ số "đầu" chỉ tăng, không quấn vòng.
function reference(int $k, array $ops): array {
    $all = [];
    $start = 0;
    $out = [];
    foreach ($ops as $op) {
        $n = count($all) - $start;
        switch ($op[0]) {
            case 'en':
                if ($n === $k) { $out[] = false; } else { $all[] = $op[1]; $out[] = true; }
                break;
            case 'de':
                if ($n === 0) { $out[] = false; } else { $start++; $out[] = true; }
                break;
            case 'front': $out[] = $n === 0 ? -1 : $all[$start]; break;
            case 'rear': $out[] = $n === 0 ? -1 : $all[count($all) - 1]; break;
            case 'empty': $out[] = $n === 0; break;
            default: $out[] = $n === $k;
        }
    }
    return $out;
}

$seed = 622;
function rnd(int $n): int {
    global $seed;
    $seed = ($seed * 1103515245 + 12345) & 0xFFFFFFFF;
    return ($seed >> 8) % $n;
}

$makers = ['ShiftQueue', 'LinkedQueue', 'MyCircularQueue', 'SlackQueue'];
$hand = [
    [2,
        [['front'], ['rear'], ['empty'], ['de'], ['en', 7], ['en', 8], ['full'], ['en', 9], ['de'], ['en', 9],
         ['front'], ['rear'], ['de'], ['de'], ['empty'], ['front']],
        [-1, -1, true, false, true, true, true, false, true, true, 8, 9, true, true, true, -1]],
    [1,
        [['en', 0], ['full'], ['rear'], ['front'], ['en', 1], ['de'], ['empty'], ['rear']],
        [true, true, 0, 0, false, true, true, -1]],
];
$ok = 0;
$total = 0;
foreach ($hand as [$k, $ops, $want]) {
    $total++;
    $good = true;
    foreach ($makers as $cls) $good = $good && run(new $cls($k), $ops) === $want;
    if ($good) $ok++;
    else echo "sai ở ca viết tay $total\n";
}
$names = ['en', 'en', 'de', 'front', 'rear', 'empty', 'full'];
for ($t = 0; $t < 12; $t++) {
    $k = 1 + rnd(8);
    $ops = [];
    for ($i = 0; $i < 300; $i++) {
        $name = $names[rnd(count($names))];
        $ops[] = $name === 'en' ? [$name, rnd(1001)] : [$name];
    }
    $want = reference($k, $ops);
    $total++;
    $good = true;
    foreach ($makers as $cls) $good = $good && run(new $cls($k), $ops) === $want;
    if ($good) $ok++;
    else echo "sai ở ca ngẫu nhiên $t\n";
}
echo "$ok/$total ca đúng\n";
