<?php
// LeetCode 705: Design HashSet. Chạy: php solution.php
// BEGIN SOLUTION
// Khóa nằm trong [0, 10^6]. Mảng PHP vốn đã là bảng băm có thứ tự, nên bốn lớp dưới
// chỉ dùng mảng như một dãy chỉ số 0..n−1, để tự làm phần băm.

// Cách 1: một danh sách, quét từng phần tử. O(n) mỗi thao tác.
class ListSet {
    private array $items = [];
    public function add(int $key): void {
        if (!$this->contains($key)) $this->items[] = $key;
    }
    public function remove(int $key): void {
        $i = array_search($key, $this->items, true); // true: so sánh chặt ===
        if ($i !== false) {                          // !== false: vị trí 0 cũng là "có"
            $this->items[$i] = $this->items[count($this->items) - 1];
            array_pop($this->items);
        }
    }
    public function contains(int $key): bool {
        return in_array($key, $this->items, true);
    }
}

// Cách 2: địa chỉ trực tiếp. Một chuỗi 10^6 + 1 byte, mỗi byte là "0" hoặc "1".
// (array_fill(0, 10**6 + 1, false) tốn khoảng 16 MB vì mỗi ô là một zval.)
class BoolSet {
    private string $seen;
    public function __construct() { $this->seen = str_repeat("0", 1_000_001); }
    public function add(int $key): void { $this->seen[$key] = "1"; }
    public function remove(int $key): void { $this->seen[$key] = "0"; }
    public function contains(int $key): bool { return $this->seen[$key] === "1"; }
}

// Cách 2b: mỗi khóa 1 bit, 15 626 số nguyên 64 bit.
class BitSet {
    private array $words;
    public function __construct() { $this->words = array_fill(0, intdiv(1_000_001 + 63, 64), 0); }
    public function add(int $key): void { $this->words[$key >> 6] |= 1 << ($key & 63); }
    public function remove(int $key): void { $this->words[$key >> 6] &= ~(1 << ($key & 63)); }
    public function contains(int $key): bool { return (($this->words[$key >> 6] >> ($key & 63)) & 1) === 1; }
}

// Cách 3: xâu chuỗi. Mỗi ô là một mảng các khóa có cùng key % m. Bắt đầu m = 769
// (số nguyên tố); khi số khóa vượt 0,75 · m thì đổi sang 2m + 1 ô và rải lại.
class ChainSet {
    private array $buckets;
    private int $size = 0;
    public function __construct() { $this->buckets = array_fill(0, 769, []); }
    public function add(int $key): void {
        $h = $key % count($this->buckets);
        if (in_array($key, $this->buckets[$h], true)) return;
        $this->buckets[$h][] = $key; // ghi thẳng vào $this->buckets[$h]; $b = $this->buckets[$h] là bản sao
        if (++$this->size * 4 > 3 * count($this->buckets)) $this->grow();
    }
    public function remove(int $key): void {
        $h = $key % count($this->buckets);
        $i = array_search($key, $this->buckets[$h], true);
        if ($i === false) return;
        $b = &$this->buckets[$h]; // tham chiếu, để sửa đúng ô gốc
        $b[$i] = $b[count($b) - 1];
        array_pop($b);
        unset($b);
        $this->size--;
    }
    public function contains(int $key): bool {
        return in_array($key, $this->buckets[$key % count($this->buckets)], true);
    }
    private function grow(): void {
        $old = $this->buckets;
        $m = 2 * count($old) + 1;
        $this->buckets = array_fill(0, $m, []);
        foreach ($old as $b) foreach ($b as $key) $this->buckets[$key % $m][] = $key;
    }
}

// Cách 4: địa chỉ mở, dò tuyến tính, xóa bằng bia mộ TOMBSTONE.
// Giữ (khóa + bia mộ) ≤ nửa mảng; khi vượt thì dựng lại mảng và bỏ hết bia mộ.
const FREE = -1;  // không đặt tên EMPTY: empty là từ khóa của PHP
const TOMBSTONE = -2;

class ProbeSet {
    private array $slots;
    private int $size = 0;
    private int $tombs = 0;
    public function __construct() { $this->slots = array_fill(0, 17, FREE); }
    private function find(int $key): int {
        $n = count($this->slots);
        for ($i = $key % $n; $this->slots[$i] !== FREE; $i = ($i + 1) % $n) { // bia mộ không dừng vòng dò
            if ($this->slots[$i] === $key) return $i;
        }
        return -1;
    }
    public function add(int $key): void {
        if ($this->find($key) >= 0) return;
        $n = count($this->slots);
        if (($this->size + $this->tombs + 1) * 2 > $n) {
            $this->rebuild($this->size * 4 > $n ? 2 * $n + 1 : $n);
            $n = count($this->slots);
        }
        $i = $key % $n;
        while ($this->slots[$i] !== FREE && $this->slots[$i] !== TOMBSTONE) $i = ($i + 1) % $n;
        if ($this->slots[$i] === TOMBSTONE) $this->tombs--; // tái dùng bia mộ đầu tiên gặp
        $this->slots[$i] = $key;
        $this->size++;
    }
    public function remove(int $key): void {
        $i = $this->find($key);
        if ($i >= 0) {
            $this->slots[$i] = TOMBSTONE;
            $this->size--;
            $this->tombs++;
        }
    }
    public function contains(int $key): bool { return $this->find($key) >= 0; }
    private function rebuild(int $n): void {
        $old = $this->slots;
        $this->slots = array_fill(0, $n, FREE);
        $this->size = $this->tombs = 0;
        foreach ($old as $key) if ($key >= 0) $this->add($key);
    }
}
// END SOLUTION

$names = ["danh sách", "mảng bool", "mảng bit", "xâu chuỗi", "dò tuyến tính"];
$makeAll = fn() => [new ListSet(), new BoolSet(), new BitSet(), new ChainSet(), new ProbeSet()];
$big = [];
for ($i = 0; $i < 1000; $i++) $big[] = ["a", $i * 7];
for ($i = 0; $i < 500; $i++) $big[] = ["r", $i * 14];
array_push($big, ["c", 7, true], ["c", 14, false], ["c", 6993, true], ["c", 6986, false]);
$cases = [
    [["a", 1], ["a", 2], ["c", 1, true], ["c", 3, false], ["a", 2], ["c", 2, true], ["r", 2], ["c", 2, false]],
    [["a", 0], ["a", 1_000_000], ["c", 0, true], ["c", 1_000_000, true], ["c", 999_999, false]],
    [["r", 5], ["c", 5, false], ["a", 5], ["a", 5], ["a", 5], ["r", 5], ["c", 5, false]],
    [["a", 3], ["a", 3 + 769], ["a", 3 + 2 * 769], ["a", 3 + 17], ["r", 3 + 769], ["c", 3, true],
        ["c", 3 + 2 * 769, true], ["c", 3 + 769, false], ["c", 3 + 17, true]],
    [["a", 4], ["a", 21], ["a", 38], ["r", 4], ["c", 21, true], ["c", 38, true], ["a", 4], ["c", 4, true]],
    $big,
];
$ok = 0;
$total = 0;
foreach ($cases as $ops) {
    $total++;
    $good = true;
    foreach ($makeAll() as $s => $set) {
        foreach ($ops as $op) {
            if ($op[0] === "a") $set->add($op[1]);
            elseif ($op[0] === "r") $set->remove($op[1]);
            elseif ($set->contains($op[1]) !== $op[2]) {
                $good = false;
                echo "sai ở {$names[$s]}: contains({$op[1]})\n";
            }
        }
    }
    if ($good) $ok++;
}
$seed = 705;
$rand = function (int $m) use (&$seed): int { $seed = $seed * 48271 % 2147483647; return $seed % $m; };
foreach ([300, 1_000_001] as $range) {
    $total++;
    $sets = $makeAll();
    $oracle = []; // mảng PHP dùng làm tập: khóa là phần tử
    $good = true;
    for ($t = 0; $t < 20000 && $good; $t++) {
        $kind = $rand(3);
        $key = $rand($range);
        if ($kind === 0) { $oracle[$key] = true; foreach ($sets as $s) $s->add($key); }
        elseif ($kind === 1) { unset($oracle[$key]); foreach ($sets as $s) $s->remove($key); }
        else {
            $want = isset($oracle[$key]);
            foreach ($sets as $i => $s) {
                if ($s->contains($key) !== $want) { $good = false; echo "lệch ở {$names[$i]}, khóa $key\n"; }
            }
        }
    }
    if ($good) $ok++;
}
echo "$ok/$total ca đúng\n";
