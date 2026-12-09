<?php
// Ga ARR-09: thiết kế bảng băm. Bảng tự dựng trên mảng đánh số 0..n-1, không dùng mảng PHP theo khóa cho chính bảng.
// (Mảng PHP thật ra đã là một bảng băm; ở đây mình chỉ dùng nó như một dãy ô có chỉ số liên tục.)

// Băm Fibonacci: nhân với 0x9E3779B1 ≈ 2^32 / φ, giữ 32 bit thấp của tích, rồi lấy `bits` bit cao của 32 bit đó.
// Số nguyên PHP 64 bit: với khóa tới 10^6 tích chưa tràn, nhưng phải tự cắt về 32 bit.
function fibSlot(int $key, int $bits): int
{
    return (($key * 0x9E3779B1) & 0xFFFFFFFF) >> (32 - $bits);
}

final class ChainNode
{
    public function __construct(public int $key, public int $value, public ?ChainNode $next) {}
}

// 706. Design HashMap (bài neo): mỗi ô giữ một chuỗi nút (separate chaining).
class MyHashMap
{
    protected int $bits = 3; // 2^3 = 8 ô lúc đầu
    protected array $heads;
    public int $size = 0;

    public function __construct()
    {
        $this->heads = array_fill(0, 8, null);
    }

    protected function slot(int $key): int
    {
        return fibSlot($key, $this->bits);
    }

    public function put(int $key, int $value): void
    {
        $i = $this->slot($key);
        for ($n = $this->heads[$i]; $n !== null; $n = $n->next) {
            if ($n->key === $key) { // khóa đã có: ghi đè
                $n->value = $value;
                return;
            }
        }
        $this->heads[$i] = new ChainNode($key, $value, $this->heads[$i]); // thêm vào đầu chuỗi
        $this->size++;
        if ($this->size * 4 > count($this->heads) * 3) { // load factor > 0,75
            $this->grow();
        }
    }

    public function get(int $key): int
    {
        for ($n = $this->heads[$this->slot($key)]; $n !== null; $n = $n->next) {
            if ($n->key === $key) {
                return $n->value;
            }
        }
        return -1;
    }

    public function remove(int $key): void
    {
        $i = $this->slot($key);
        $prev = null;
        for ($n = $this->heads[$i]; $n !== null; $prev = $n, $n = $n->next) {
            if ($n->key !== $key) {
                continue;
            }
            if ($prev === null) {
                $this->heads[$i] = $n->next;
            } else {
                $prev->next = $n->next;
            }
            $this->size--;
            return;
        }
    }

    // Gấp đôi số ô rồi băm lại mọi nút: chỉ số ô phụ thuộc vào bits nên không giữ nguyên chỗ cũ được.
    protected function grow(): void
    {
        $old = $this->heads;
        $this->bits++;
        $this->heads = array_fill(0, 1 << $this->bits, null);
        foreach ($old as $n) {
            while ($n !== null) {
                $next = $n->next;
                $j = $this->slot($n->key);
                $n->next = $this->heads[$j];
                $this->heads[$j] = $n;
                $n = $next;
            }
        }
    }

    public function longestChain(): int
    {
        $best = 0;
        foreach ($this->heads as $n) {
            $len = 0;
            for (; $n !== null; $n = $n->next) {
                $len++;
            }
            $best = max($best, $len);
        }
        return $best;
    }
}

const SLOT_EMPTY = -1; // ô chưa từng dùng: dừng dò (tên EMPTY trùng từ khóa empty của PHP)
const SLOT_TOMB = -2; // ô từng có khóa đã xóa: dò tiếp, nhưng được phép ghi đè

// 705. Design HashSet: địa chỉ mở, dò tuyến tính, xóa bằng bia mộ.
class MyHashSet
{
    private int $bits = 3;
    private array $keys;
    private int $used = 0; // khóa sống + bia mộ: số ô không còn SLOT_EMPTY
    public int $size = 0; // chỉ khóa sống

    public function __construct()
    {
        $this->keys = array_fill(0, 8, SLOT_EMPTY);
    }

    public function add(int $key): void
    {
        $mask = count($this->keys) - 1;
        $i = fibSlot($key, $this->bits);
        $tomb = -1;
        while ($this->keys[$i] !== SLOT_EMPTY) {
            if ($this->keys[$i] === $key) {
                return;
            }
            if ($this->keys[$i] === SLOT_TOMB && $tomb < 0) {
                $tomb = $i;
            }
            $i = ($i + 1) & $mask;
        }
        if ($tomb >= 0) {
            $i = $tomb; // dùng lại bia mộ đầu tiên, used không đổi
        } else {
            $this->used++;
        }
        $this->keys[$i] = $key;
        $this->size++;
        if ($this->used * 2 > count($this->keys)) { // giữ ít nhất một nửa số ô SLOT_EMPTY
            $this->rebuild();
        }
    }

    public function contains(int $key): bool
    {
        return $this->find($key) >= 0;
    }

    public function remove(int $key): void
    {
        $i = $this->find($key);
        if ($i < 0) {
            return;
        }
        $this->keys[$i] = SLOT_TOMB; // không ghi SLOT_EMPTY: sẽ cắt đứt đường dò của các khóa phía sau
        $this->size--;
    }

    private function find(int $key): int
    {
        $mask = count($this->keys) - 1;
        for ($i = fibSlot($key, $this->bits); $this->keys[$i] !== SLOT_EMPTY; $i = ($i + 1) & $mask) {
            if ($this->keys[$i] === $key) {
                return $i;
            }
        }
        return -1;
    }

    // Dựng lại bảng với số ô ít nhất gấp 4 lần số khóa sống; bia mộ biến mất.
    private function rebuild(): void
    {
        $old = $this->keys;
        $this->bits = 3;
        while ((1 << $this->bits) < 4 * $this->size) {
            $this->bits++;
        }
        $this->keys = array_fill(0, 1 << $this->bits, SLOT_EMPTY);
        $this->used = $this->size;
        $mask = count($this->keys) - 1;
        foreach ($old as $k) {
            if ($k < 0) {
                continue;
            }
            $i = fibSlot($k, $this->bits);
            while ($this->keys[$i] !== SLOT_EMPTY) {
                $i = ($i + 1) & $mask;
            }
            $this->keys[$i] = $k;
        }
    }
}

// Sinh số giả ngẫu nhiên có hạt giống để mỗi lần chạy giống nhau.
function rng(int $seed): Closure
{
    $x = $seed;
    return function () use (&$x): int {
        $x = ($x * 1103515245 + 12345) & 0xFFFFFFFF;
        return $x >> 1;
    };
}

// Khóa trong [0, 10^6]: nửa nhỏ để đụng nhau nhiều, nửa là bội của 1024.
function randomKey(Closure $r): int
{
    return $r() % 2 === 0 ? $r() % 3000 : ($r() % 977) * 1024;
}

function randomMapRun(int $seed): bool
{
    $r = rng($seed);
    $mine = new MyHashMap();
    $oracle = [];
    for ($step = 0; $step < 20000; $step++) {
        $key = randomKey($r);
        $op = $r() % 3;
        if ($op === 0) {
            $v = $r() % 1000001;
            $mine->put($key, $v);
            $oracle[$key] = $v;
        } elseif ($op === 1) {
            $mine->remove($key);
            unset($oracle[$key]);
        } elseif ($mine->get($key) !== ($oracle[$key] ?? -1)) {
            return false;
        }
    }
    return $mine->size === count($oracle);
}

function randomSetRun(int $seed): bool
{
    $r = rng($seed);
    $mine = new MyHashSet();
    $oracle = [];
    for ($step = 0; $step < 20000; $step++) {
        $key = randomKey($r);
        $op = $r() % 3;
        if ($op === 0) {
            $mine->add($key);
            $oracle[$key] = true;
        } elseif ($op === 1) {
            $mine->remove($key);
            unset($oracle[$key]);
        } elseif ($mine->contains($key) !== isset($oracle[$key])) {
            return false;
        }
    }
    return $mine->size === count($oracle);
}

$cases = [
    ['706 ghi, đọc, ghi đè, xóa', function (): bool {
        $m = new MyHashMap();
        $m->put(5, 50);
        $m->put(13, 130);
        $ok = $m->get(5) === 50 && $m->get(7) === -1;
        $m->put(13, 7);
        $ok = $ok && $m->get(13) === 7;
        $m->remove(13);
        return $ok && $m->get(13) === -1;
    }],
    ['706 khóa 0, khóa 10^6, giá trị 0', function (): bool {
        $m = new MyHashMap();
        $m->put(0, 0);
        $m->put(1000000, 1000000);
        return $m->get(0) === 0 && $m->get(1000000) === 1000000;
    }],
    ['706 xóa khóa không có', function (): bool {
        $m = new MyHashMap();
        $m->put(1, 1);
        $m->remove(2);
        return $m->get(1) === 1 && $m->size === 1;
    }],
    ['706 nới bảng 1000 khóa', function (): bool {
        $m = new MyHashMap();
        for ($k = 0; $k < 1000; $k++) {
            $m->put($k * 7, $k);
        }
        for ($k = 0; $k < 1000; $k++) {
            if ($m->get($k * 7) !== $k) {
                return false;
            }
        }
        return $m->size === 1000;
    }],
    ['705 thêm, hỏi, xóa', function (): bool {
        $s = new MyHashSet();
        $s->add(4);
        $s->add(9);
        $ok = $s->contains(4) && !$s->contains(3);
        $s->add(9);
        $s->remove(9);
        return $ok && !$s->contains(9) && $s->size === 1;
    }],
    ['705 xóa giữa một cụm rồi thêm lại', function (): bool {
        // Sáu khóa này cùng rơi vào ô 0 khi bảng có 32 ô, nên nằm liền nhau thành một cụm.
        $cluster = [0, 34, 68, 89, 123, 178];
        $s = new MyHashSet();
        foreach ($cluster as $k) {
            $s->add($k);
        }
        $s->remove(68);
        foreach ($cluster as $k) {
            if ($s->contains($k) !== ($k !== 68)) { // dò phải vượt qua bia mộ
                return false;
            }
        }
        $s->add(68);
        return $s->contains(68) && $s->size === 6;
    }],
    ['705 nhiều bia mộ', function (): bool {
        $s = new MyHashSet();
        for ($round = 0; $round < 50; $round++) {
            for ($k = 0; $k < 100; $k++) {
                $s->add($round * 100 + $k);
            }
            for ($k = 0; $k < 100; $k++) {
                $s->remove($round * 100 + $k);
            }
        }
        return !$s->contains(123) && $s->size === 0;
    }],
];
for ($seed = 1; $seed <= 5; $seed++) {
    $cases[] = ["706 ngẫu nhiên, hạt $seed", fn(): bool => randomMapRun($seed)];
}
for ($seed = 1; $seed <= 5; $seed++) {
    $cases[] = ["705 ngẫu nhiên, hạt $seed", fn(): bool => randomSetRun($seed)];
}

$ok = 0;
foreach ($cases as [$name, $run]) {
    if ($run()) {
        $ok++;
    } else {
        echo "sai: $name\n";
    }
}
echo "$ok/" . count($cases) . " ca đúng\n";
