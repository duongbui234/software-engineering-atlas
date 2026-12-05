<?php
// BEGIN SOLUTION
// Cách 1: mỗi key nhớ tần suất và lần dùng cuối; đầy thì quét tìm nạn nhân.
class ScanLFU {
    private array $entries = []; // key => [value, freq, tick]
    private int $clock = 0;

    function __construct(private int $capacity) {}

    function get(int $key): int {
        if (!isset($this->entries[$key])) return -1;
        $e = &$this->entries[$key];
        $e[1]++;
        $e[2] = ++$this->clock;
        return $e[0];
    }

    function put(int $key, int $value): void {
        if (isset($this->entries[$key])) {
            $e = &$this->entries[$key];
            $e[0] = $value;
            $e[1]++;
            $e[2] = ++$this->clock;
            return;
        }
        if (count($this->entries) === $this->capacity) {
            $victim = null;
            foreach ($this->entries as $k => $c) {
                if ($victim === null || [$c[1], $c[2]] < [$this->entries[$victim][1], $this->entries[$victim][2]]) {
                    $victim = $k;
                }
            }
            unset($this->entries[$victim]);
        }
        $this->entries[$key] = [$value, 1, ++$this->clock];
    }
}

// Cách 2: mỗi tần suất một danh sách hai chiều (mới dùng ở đầu), cộng minFreq.
class Node {
    public int $freq = 1;
    public Node $prev;
    public Node $next;
    function __construct(public int $key, public int $value) {
        $this->prev = $this;
        $this->next = $this;
    }
}

class Bucket {
    public Node $head; // nút canh: head->next mới nhất, head->prev cũ nhất
    public int $size = 0;
    function __construct() { $this->head = new Node(0, 0); }

    function pushFront(Node $n): void {
        $n->next = $this->head->next;
        $n->prev = $this->head;
        $this->head->next->prev = $n;
        $this->head->next = $n;
        $this->size++;
    }

    function remove(Node $n): void {
        $n->prev->next = $n->next;
        $n->next->prev = $n->prev;
        $this->size--;
    }
}

class LFUCache {
    private array $nodes = [];
    private array $buckets = [];
    private int $minFreq = 0;

    function __construct(private int $capacity) {}

    private function touch(Node $n): void {
        $from = $this->buckets[$n->freq];
        $from->remove($n);
        if ($from->size === 0) {
            unset($this->buckets[$n->freq]);
            if ($this->minFreq === $n->freq) $this->minFreq++;
        }
        $n->freq++;
        ($this->buckets[$n->freq] ??= new Bucket())->pushFront($n);
    }

    function get(int $key): int {
        $n = $this->nodes[$key] ?? null;
        if ($n === null) return -1;
        $this->touch($n);
        return $n->value;
    }

    function put(int $key, int $value): void {
        $n = $this->nodes[$key] ?? null;
        if ($n !== null) {
            $n->value = $value;
            $this->touch($n);
            return;
        }
        if (count($this->nodes) === $this->capacity) {
            $b = $this->buckets[$this->minFreq];
            $victim = $b->head->prev;
            $b->remove($victim);
            if ($b->size === 0) unset($this->buckets[$this->minFreq]);
            unset($this->nodes[$victim->key]);
        }
        $fresh = new Node($key, $value);
        $this->nodes[$key] = $fresh;
        ($this->buckets[1] ??= new Bucket())->pushFront($fresh);
        $this->minFreq = 1;
    }
}
// END SOLUTION

// Mỗi thao tác: [0, key, value] là put, [1, key, kỳ vọng] là get.
$cases = [
    [3, [[0, 1, 10], [0, 2, 20], [0, 3, 30], [1, 1, 10], [1, 2, 20], [0, 4, 40], [1, 3, -1],
         [0, 2, 25], [0, 5, 50], [1, 4, -1], [1, 2, 25], [1, 5, 50], [1, 1, 10]]],
    [1, [[0, 1, 1], [0, 2, 2], [1, 1, -1], [1, 2, 2], [0, 3, 3], [1, 2, -1], [1, 3, 3]]],
    [2, [[0, 1, 1], [0, 2, 2], [1, 2, 2], [1, 1, 1], [0, 3, 3], [1, 2, -1], [1, 1, 1], [1, 3, 3]]],
    [2, [[0, 1, 1], [0, 2, 2], [0, 1, 100], [0, 2, 200], [1, 1, 100], [1, 2, 200]]],
    [2, [[0, 1, 1], [1, 1, 1], [1, 1, 1], [0, 2, 2], [1, 2, 2], [0, 3, 3], [0, 4, 4],
         [1, 3, -1], [1, 4, 4], [1, 1, 1], [1, 2, -1]]],
];

$ok = 0;
foreach ($cases as [$cap, $ops]) {
    $caches = [new ScanLFU($cap), new LFUCache($cap)];
    $good = true;
    foreach ($ops as [$kind, $key, $x]) {
        foreach ($caches as $c) {
            if ($kind === 0) $c->put($key, $x);
            elseif ($c->get($key) !== $x) $good = false;
        }
    }
    if ($good) $ok++;
}

// Ca ngẫu nhiên: hai cách phải trả cùng kết quả (MINSTD, seed 42).
$seed = 42;
$next = function () use (&$seed) { return $seed = $seed * 48271 % 2147483647; };
$same = true;
for ($cap = 1; $cap <= 4; $cap++) {
    $a = new ScanLFU($cap);
    $b = new LFUCache($cap);
    for ($i = 0; $i < 500; $i++) {
        $key = $next() % 8;
        $r = $next();
        if ($r % 2 === 0) {
            if ($a->get($key) !== $b->get($key)) $same = false;
        } else {
            $a->put($key, $r % 1000);
            $b->put($key, $r % 1000);
        }
    }
}
if ($same) $ok++;
echo "$ok/" . (count($cases) + 1) . " ca đúng\n";
