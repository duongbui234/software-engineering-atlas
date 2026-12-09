<?php
// LeetCode 706: Design HashMap. Chạy: php solution.php
// BEGIN SOLUTION
// Cách 1: mảng địa chỉ trực tiếp. Khóa và giá trị nằm trong [0, 10⁶], nên ô thứ key
// giữ luôn giá trị, và -1 (không bao giờ là giá trị thật) nghĩa là "chưa có".
// SplFixedArray là mảng có chỉ số liền, không phải bảng băm như array của PHP.
class DirectMap {
    private SplFixedArray $slots;

    function __construct() {
        $this->slots = new SplFixedArray(1000001);
        for ($i = 0; $i <= 1000000; $i++) $this->slots[$i] = -1;
    }

    function put(int $key, int $value): void { $this->slots[$key] = $value; }
    function get(int $key): int { return $this->slots[$key]; }
    function remove(int $key): void { $this->slots[$key] = -1; }
}

// Cách 2 và 3: separate chaining. Mỗi ô là một danh sách liên kết có nút giả ở đầu,
// nên xóa nút đầu chuỗi cũng giống xóa nút giữa: luôn sửa $prev->next.
class ChainNode {
    function __construct(public int $key, public int $value, public ?ChainNode $next) {}
}

class ChainMap {
    private array $buckets;
    private int $size = 0;
    public int $moved = 0; // số nút đã chuyển khi rehash, để đo chi phí khấu hao

    // $resize = false giữ nguyên số ô (cách 2); true thì gấp đôi khi tải vượt 0,75 (cách 3).
    function __construct(private int $capacity = 16, private bool $resize = true) {
        $this->buckets = self::heads($capacity);
    }

    private static function heads(int $n): array {
        $b = [];
        for ($i = 0; $i < $n; $i++) $b[] = new ChainNode(-1, -1, null);
        return $b;
    }

    // Trả về nút đứng ngay trước nút có key, hoặc nút cuối chuỗi nếu không có key.
    private function findPrev(int $key): ChainNode {
        $prev = $this->buckets[$key % $this->capacity];
        while ($prev->next !== null && $prev->next->key !== $key) $prev = $prev->next;
        return $prev;
    }

    function put(int $key, int $value): void {
        $prev = $this->findPrev($key);
        if ($prev->next !== null) {
            $prev->next->value = $value; // khóa đã có: sửa giá trị, không nối thêm nút trùng
            return;
        }
        $prev->next = new ChainNode($key, $value, null);
        $this->size++;
        if ($this->resize && $this->size > 0.75 * $this->capacity) $this->grow();
    }

    function get(int $key): int {
        $node = $this->findPrev($key)->next;
        return $node === null ? -1 : $node->value;
    }

    function remove(int $key): void {
        $prev = $this->findPrev($key);
        if ($prev->next !== null) {
            $prev->next = $prev->next->next;
            $this->size--;
        }
    }

    // Gấp đôi số ô rồi chuyển từng nút sang ô mới của nó (key % capacity mới).
    private function grow(): void {
        $old = $this->buckets;
        $this->capacity *= 2;
        $this->buckets = self::heads($this->capacity);
        foreach ($old as $head) {
            $node = $head->next;
            while ($node !== null) {
                $next = $node->next;
                $dst = $this->buckets[$node->key % $this->capacity];
                $node->next = $dst->next;
                $dst->next = $node;
                $this->moved++;
                $node = $next;
            }
        }
    }
}

// Cách 4: open addressing, dò tuyến tính. Ô bị xóa được đánh dấu bia mộ (TOMB)
// để chuỗi dò đi qua nó không bị đứt; lần ghi sau có thể dùng lại ô đó.
// Ô chưa từng dùng là FREE: PHP không cho đặt hằng tên EMPTY vì trùng từ khóa empty.
const FREE = -1;
const TOMB = -2;

class ProbeMap {
    private array $keys;
    private array $vals;
    private int $size = 0; // số khóa đang sống
    private int $used = 0; // khóa sống + bia mộ, tức số ô không còn FREE

    function __construct(private int $capacity = 16) { // capacity luôn là lũy thừa của 2
        $this->keys = array_fill(0, $capacity, FREE);
        $this->vals = array_fill(0, $capacity, 0);
    }

    private function find(int $key): int {
        $mask = $this->capacity - 1;
        for ($i = $key & $mask; $this->keys[$i] !== FREE; $i = ($i + 1) & $mask) {
            if ($this->keys[$i] === $key) return $i;
        }
        return -1;
    }

    function put(int $key, int $value): void {
        $mask = $this->capacity - 1;
        $i = $key & $mask;
        $tomb = -1;
        for (; $this->keys[$i] !== FREE; $i = ($i + 1) & $mask) {
            if ($this->keys[$i] === $key) {
                $this->vals[$i] = $value;
                return;
            }
            if ($this->keys[$i] === TOMB && $tomb < 0) $tomb = $i;
        }
        if ($tomb >= 0) $i = $tomb; // dùng lại bia mộ đầu tiên trên đường dò
        else $this->used++;
        $this->keys[$i] = $key;
        $this->vals[$i] = $value;
        $this->size++;
        // Giữ ít nhất một nửa số ô FREE để mọi vòng dò đều dừng.
        if ($this->used * 2 > $this->capacity) {
            $this->rehash($this->size * 4 > $this->capacity ? $this->capacity * 2 : $this->capacity);
        }
    }

    function get(int $key): int {
        $i = $this->find($key);
        return $i < 0 ? -1 : $this->vals[$i];
    }

    function remove(int $key): void {
        $i = $this->find($key);
        if ($i >= 0) {
            $this->keys[$i] = TOMB; // không đặt FREE: sẽ cắt đứt chuỗi dò của khóa phía sau
            $this->size--;
        }
    }

    // Xây lại bảng chỉ với khóa sống; bia mộ biến mất.
    private function rehash(int $newCap): void {
        $oldKeys = $this->keys;
        $oldVals = $this->vals;
        $this->capacity = $newCap;
        $this->keys = array_fill(0, $newCap, FREE);
        $this->vals = array_fill(0, $newCap, 0);
        $this->size = $this->used = 0;
        foreach ($oldKeys as $i => $k) {
            if ($k >= 0) $this->put($k, $oldVals[$i]);
        }
    }
}
// END SOLUTION

$makers = [
    "mảng trực tiếp" => fn() => new DirectMap(),
    "chaining 1009 ô cố định" => fn() => new ChainMap(1009, false),
    "chaining tự giãn" => fn() => new ChainMap(),
    "dò tuyến tính" => fn() => new ProbeMap(),
];

// Mỗi ca là một chuỗi thao tác; ["get", k, x] nghĩa là get(k) phải trả về x.
$many = [];
for ($k = 0; $k < 1000; $k++) $many[] = ["put", $k, 2 * $k];
for ($k = 0; $k < 1000; $k += 2) $many[] = ["remove", $k];
for ($k = 0; $k < 1000; $k++) $many[] = ["get", $k, $k % 2 === 0 ? -1 : 2 * $k];

$cases = [
    // thêm, đọc, sửa, xóa
    [["put", 5, 50], ["put", 7, 70], ["get", 5, 50], ["get", 9, -1], ["put", 7, 71], ["get", 7, 71], ["remove", 7], ["get", 7, -1]],
    // put cùng khóa hai lần rồi xóa: nếu nối thêm nút trùng, bản cũ sẽ hiện lại
    [["put", 3, 1], ["put", 3, 2], ["get", 3, 2], ["remove", 3], ["get", 3, -1]],
    // các khóa cùng ô (bội của 16 và của 1009), xóa nút giữa chuỗi
    [["put", 0, 1], ["put", 16, 2], ["put", 32, 3], ["put", 1009, 4], ["put", 2018, 5],
     ["remove", 16], ["get", 0, 1], ["get", 16, -1], ["get", 32, 3], ["remove", 0], ["get", 32, 3], ["get", 2018, 5]],
    // xóa khóa không có, xóa hai lần
    [["remove", 42], ["get", 42, -1], ["put", 42, 0], ["remove", 42], ["remove", 42], ["get", 42, -1]],
    // biên: khóa 0, giá trị 0, khóa và giá trị 10⁶
    [["put", 0, 0], ["get", 0, 0], ["put", 1000000, 1000000], ["get", 1000000, 1000000], ["get", 999999, -1]],
    // bia mộ: xóa khóa đứng giữa chuỗi dò, khóa phía sau vẫn tìm được, rồi ghi lại khóa đã xóa
    [["put", 1, 10], ["put", 17, 20], ["put", 33, 30], ["remove", 17], ["get", 33, 30], ["put", 17, 21], ["get", 17, 21], ["get", 1, 10]],
    // 1000 khóa, đủ để giãn nhiều lần, rồi xóa các khóa chẵn
    $many,
];

$ok = 0;
foreach ($cases as $ops) {
    $pass = true;
    foreach ($makers as $name => $make) {
        $m = $make();
        foreach ($ops as $op) {
            if ($op[0] === "put") $m->put($op[1], $op[2]);
            elseif ($op[0] === "remove") $m->remove($op[1]);
            elseif ($m->get($op[1]) !== $op[2]) {
                $pass = false;
                echo "$name: get({$op[1]}) = {$m->get($op[1])}, cần {$op[2]}\n";
            }
        }
    }
    if ($pass) $ok++;
}

// Ca cuối: 20 000 thao tác ngẫu nhiên (bộ sinh Park-Miller cố định), so với array có sẵn.
$seed = 706;
$rand = function (int $m) use (&$seed): int {
    $seed = $seed * 48271 % 2147483647;
    return $seed % $m;
};
$impls = array_map(fn($make) => $make(), array_values($makers));
$oracle = [];
$agree = true;
for ($t = 0; $t < 20000; $t++) {
    $kind = $rand(3);
    $key = $rand(2000);
    if ($kind === 0) {
        $value = $rand(1000001);
        $oracle[$key] = $value;
        foreach ($impls as $m) $m->put($key, $value);
    } elseif ($kind === 1) {
        unset($oracle[$key]);
        foreach ($impls as $m) $m->remove($key);
    } else {
        $want = $oracle[$key] ?? -1;
        foreach ($impls as $m) if ($m->get($key) !== $want) $agree = false;
    }
}
if ($agree) $ok++;
else echo "lệch với array ở chuỗi ngẫu nhiên\n";
echo "$ok/" . (count($cases) + 1) . " ca đúng\n";
