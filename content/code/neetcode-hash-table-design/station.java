// Ga ARR-09: thiết kế bảng băm. Bảng tự dựng trên mảng, không dùng HashMap hay HashSet có sẵn cho chính bảng.
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.function.BooleanSupplier;
import java.util.function.IntSupplier;

public class station {
    // Băm Fibonacci: nhân với 0x9E3779B1 ≈ 2^32 / φ trên int (tràn số là cố ý), rồi lấy `bits` bit cao bằng >>>.
    // Dùng >> thay vì >>> thì bit dấu bị kéo theo và chỉ số ô thành số âm.
    static int fibSlot(int key, int bits) {
        return (key * 0x9E3779B1) >>> (32 - bits);
    }

    static final class ChainNode {
        final int key;
        int value;
        ChainNode next;

        ChainNode(int key, int value, ChainNode next) {
            this.key = key;
            this.value = value;
            this.next = next;
        }
    }

    // 706. Design HashMap (bài neo): mỗi ô giữ một chuỗi nút (separate chaining).
    static class MyHashMap {
        int bits = 3; // 2^3 = 8 ô lúc đầu
        ChainNode[] heads = new ChainNode[8];
        int size = 0;

        int slot(int key) {
            return fibSlot(key, bits);
        }

        void put(int key, int value) {
            int i = slot(key);
            for (ChainNode n = heads[i]; n != null; n = n.next) {
                if (n.key == key) { // khóa đã có: ghi đè
                    n.value = value;
                    return;
                }
            }
            heads[i] = new ChainNode(key, value, heads[i]); // thêm vào đầu chuỗi
            size++;
            if (size * 4 > heads.length * 3) grow(); // load factor > 0,75
        }

        int get(int key) {
            for (ChainNode n = heads[slot(key)]; n != null; n = n.next) {
                if (n.key == key) return n.value;
            }
            return -1;
        }

        void remove(int key) {
            int i = slot(key);
            ChainNode prev = null;
            for (ChainNode n = heads[i]; n != null; prev = n, n = n.next) {
                if (n.key != key) continue;
                if (prev == null) heads[i] = n.next;
                else prev.next = n.next;
                size--;
                return;
            }
        }

        // Gấp đôi số ô rồi băm lại mọi nút: chỉ số ô phụ thuộc vào bits nên không giữ nguyên chỗ cũ được.
        void grow() {
            ChainNode[] old = heads;
            bits++;
            heads = new ChainNode[1 << bits];
            for (ChainNode n : old) {
                while (n != null) {
                    ChainNode next = n.next;
                    int j = slot(n.key);
                    n.next = heads[j];
                    heads[j] = n;
                    n = next;
                }
            }
        }

        int longestChain() {
            int best = 0;
            for (ChainNode n : heads) {
                int len = 0;
                for (; n != null; n = n.next) len++;
                best = Math.max(best, len);
            }
            return best;
        }
    }

    static final int EMPTY = -1; // ô chưa từng dùng: dừng dò
    static final int TOMB = -2; // ô từng có khóa đã xóa: dò tiếp, nhưng được phép ghi đè

    // 705. Design HashSet: địa chỉ mở, dò tuyến tính, xóa bằng bia mộ.
    static class MyHashSet {
        int bits = 3;
        int[] keys = filled(8);
        int used = 0; // khóa sống + bia mộ: số ô không còn EMPTY
        int size = 0; // chỉ khóa sống

        static int[] filled(int n) {
            int[] a = new int[n];
            Arrays.fill(a, EMPTY);
            return a;
        }

        void add(int key) {
            int mask = keys.length - 1;
            int i = fibSlot(key, bits);
            int tomb = -1;
            while (keys[i] != EMPTY) {
                if (keys[i] == key) return;
                if (keys[i] == TOMB && tomb < 0) tomb = i;
                i = (i + 1) & mask;
            }
            if (tomb >= 0) i = tomb; // dùng lại bia mộ đầu tiên, used không đổi
            else used++;
            keys[i] = key;
            size++;
            if (used * 2 > keys.length) rebuild(); // giữ ít nhất một nửa số ô EMPTY
        }

        boolean contains(int key) {
            return find(key) >= 0;
        }

        void remove(int key) {
            int i = find(key);
            if (i < 0) return;
            keys[i] = TOMB; // không ghi EMPTY: sẽ cắt đứt đường dò của các khóa phía sau
            size--;
        }

        int find(int key) {
            int mask = keys.length - 1;
            for (int i = fibSlot(key, bits); keys[i] != EMPTY; i = (i + 1) & mask) {
                if (keys[i] == key) return i;
            }
            return -1;
        }

        // Dựng lại bảng với số ô ít nhất gấp 4 lần số khóa sống; bia mộ biến mất.
        void rebuild() {
            int[] old = keys;
            bits = 3;
            while ((1 << bits) < 4 * size) bits++;
            keys = filled(1 << bits);
            used = size;
            int mask = keys.length - 1;
            for (int k : old) {
                if (k < 0) continue;
                int i = fibSlot(k, bits);
                while (keys[i] != EMPTY) i = (i + 1) & mask;
                keys[i] = k;
            }
        }
    }

    // Bản sai để đo: lấy bit THẤP của khóa làm chỉ số ô.
    static class MaskHashMap extends MyHashMap {
        @Override
        int slot(int key) {
            return key & ((1 << bits) - 1);
        }
    }

    // Sinh số giả ngẫu nhiên có hạt giống để mỗi lần chạy giống nhau.
    static IntSupplier rng(int seed) {
        int[] x = {seed};
        return () -> {
            x[0] = x[0] * 1103515245 + 12345;
            return x[0] >>> 1;
        };
    }

    // Khóa trong [0, 10^6]: nửa nhỏ để đụng nhau nhiều, nửa là bội của 1024.
    static int randomKey(IntSupplier r) {
        return r.getAsInt() % 2 == 0 ? r.getAsInt() % 3000 : (r.getAsInt() % 977) * 1024;
    }

    static boolean randomMapRun(int seed) {
        IntSupplier r = rng(seed);
        MyHashMap mine = new MyHashMap();
        HashMap<Integer, Integer> oracle = new HashMap<>();
        for (int step = 0; step < 20_000; step++) {
            int key = randomKey(r);
            int op = r.getAsInt() % 3;
            if (op == 0) {
                int v = r.getAsInt() % 1_000_001;
                mine.put(key, v);
                oracle.put(key, v);
            } else if (op == 1) {
                mine.remove(key);
                oracle.remove(key);
            } else if (mine.get(key) != oracle.getOrDefault(key, -1)) {
                return false;
            }
        }
        return mine.size == oracle.size();
    }

    static boolean randomSetRun(int seed) {
        IntSupplier r = rng(seed);
        MyHashSet mine = new MyHashSet();
        HashSet<Integer> oracle = new HashSet<>();
        for (int step = 0; step < 20_000; step++) {
            int key = randomKey(r);
            int op = r.getAsInt() % 3;
            if (op == 0) {
                mine.add(key);
                oracle.add(key);
            } else if (op == 1) {
                mine.remove(key);
                oracle.remove(key);
            } else if (mine.contains(key) != oracle.contains(key)) {
                return false;
            }
        }
        return mine.size == oracle.size();
    }

    record Case(String name, BooleanSupplier run) {}

    static void measure(String name, MyHashMap m) {
        long start = System.nanoTime();
        for (int k = 0; k < 20_000; k++) m.put(k * 1024, k);
        for (int k = 0; k < 20_000; k++) m.get(k * 1024);
        double ms = (System.nanoTime() - start) / 1e6;
        System.out.printf("%s: %.1f ms, chuỗi dài nhất %d%n", name, ms, m.longestChain());
    }

    public static void main(String[] args) {
        List<Case> cases = new ArrayList<>(List.of(
            new Case("706 ghi, đọc, ghi đè, xóa", () -> {
                MyHashMap m = new MyHashMap();
                m.put(5, 50);
                m.put(13, 130);
                boolean ok = m.get(5) == 50 && m.get(7) == -1;
                m.put(13, 7);
                ok = ok && m.get(13) == 7;
                m.remove(13);
                return ok && m.get(13) == -1;
            }),
            new Case("706 khóa 0, khóa 10^6, giá trị 0", () -> {
                MyHashMap m = new MyHashMap();
                m.put(0, 0);
                m.put(1_000_000, 1_000_000);
                return m.get(0) == 0 && m.get(1_000_000) == 1_000_000;
            }),
            new Case("706 xóa khóa không có", () -> {
                MyHashMap m = new MyHashMap();
                m.put(1, 1);
                m.remove(2);
                return m.get(1) == 1 && m.size == 1;
            }),
            new Case("706 nới bảng 1000 khóa", () -> {
                MyHashMap m = new MyHashMap();
                for (int k = 0; k < 1000; k++) m.put(k * 7, k);
                for (int k = 0; k < 1000; k++) if (m.get(k * 7) != k) return false;
                return m.size == 1000;
            }),
            new Case("705 thêm, hỏi, xóa", () -> {
                MyHashSet s = new MyHashSet();
                s.add(4);
                s.add(9);
                boolean ok = s.contains(4) && !s.contains(3);
                s.add(9);
                s.remove(9);
                return ok && !s.contains(9) && s.size == 1;
            }),
            new Case("705 xóa giữa một cụm rồi thêm lại", () -> {
                // Sáu khóa này cùng rơi vào ô 0 khi bảng có 32 ô, nên nằm liền nhau thành một cụm.
                int[] cluster = {0, 34, 68, 89, 123, 178};
                MyHashSet s = new MyHashSet();
                for (int k : cluster) s.add(k);
                s.remove(68);
                for (int k : cluster) if (s.contains(k) != (k != 68)) return false; // dò phải vượt qua bia mộ
                s.add(68);
                return s.contains(68) && s.size == 6;
            }),
            new Case("705 nhiều bia mộ", () -> {
                MyHashSet s = new MyHashSet();
                for (int round = 0; round < 50; round++) {
                    for (int k = 0; k < 100; k++) s.add(round * 100 + k);
                    for (int k = 0; k < 100; k++) s.remove(round * 100 + k);
                }
                return !s.contains(123) && s.size == 0;
            })
        ));
        for (int seed = 1; seed <= 5; seed++) {
            int sd = seed;
            cases.add(new Case("706 ngẫu nhiên, hạt " + seed, () -> randomMapRun(sd)));
        }
        for (int seed = 1; seed <= 5; seed++) {
            int sd = seed;
            cases.add(new Case("705 ngẫu nhiên, hạt " + seed, () -> randomSetRun(sd)));
        }

        int ok = 0;
        for (Case c : cases) {
            if (c.run().getAsBoolean()) ok++;
            else System.out.println("sai: " + c.name());
        }

        // Đo: 20 000 khóa đều là bội của 1024. Bit thấp của chúng toàn 0.
        measure("20000 khóa bội 1024, lấy bit thấp", new MaskHashMap());
        measure("20000 khóa bội 1024, băm Fibonacci", new MyHashMap());
        System.out.println(ok + "/" + cases.size() + " ca đúng");
    }
}
