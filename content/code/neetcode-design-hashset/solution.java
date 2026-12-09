// LeetCode 705: Design HashSet. Chạy: java solution.java
import java.util.*;

public class solution {
    // BEGIN SOLUTION
    // Khóa nằm trong [0, 10^6]. Mỗi lớp có add, remove, contains như đề.
    interface IntSet {
        void add(int key);
        void remove(int key);
        boolean contains(int key);
    }

    // Cách 1: một danh sách, quét từng phần tử. O(n) mỗi thao tác.
    static class ListSet implements IntSet {
        private final ArrayList<Integer> items = new ArrayList<>();
        public void add(int key) { if (!contains(key)) items.add(key); }
        public void remove(int key) {
            int i = items.indexOf(key); // indexOf so bằng equals, không phải ==
            if (i >= 0) {
                items.set(i, items.get(items.size() - 1)); // đổi với phần tử cuối rồi bỏ cuối
                items.remove(items.size() - 1);
            }
        }
        public boolean contains(int key) { return items.indexOf(key) >= 0; }
    }

    // Cách 2: địa chỉ trực tiếp, 1 byte mỗi ô (boolean[] dùng 1 byte mỗi phần tử trên HotSpot).
    static class BoolSet implements IntSet {
        private final boolean[] seen = new boolean[1_000_001];
        public void add(int key) { seen[key] = true; }
        public void remove(int key) { seen[key] = false; }
        public boolean contains(int key) { return seen[key]; }
    }

    // Cách 2b: mỗi khóa 1 bit, 15 626 từ long.
    static class BitSet implements IntSet {
        private final long[] words = new long[(1_000_001 + 63) / 64];
        public void add(int key) { words[key >>> 6] |= 1L << (key & 63); } // 1L, không phải 1
        public void remove(int key) { words[key >>> 6] &= ~(1L << (key & 63)); }
        public boolean contains(int key) { return (words[key >>> 6] >>> (key & 63) & 1L) == 1L; }
    }

    // Cách 3: xâu chuỗi. Mỗi ô là một danh sách các khóa có cùng key % m. Bắt đầu m = 769
    // (số nguyên tố); khi số khóa vượt 0,75 · m thì đổi sang 2m + 1 ô và rải lại.
    static class ChainSet implements IntSet {
        private ArrayList<Integer>[] buckets = newBuckets(769);
        private int size = 0;

        @SuppressWarnings("unchecked")
        private static ArrayList<Integer>[] newBuckets(int m) {
            ArrayList<Integer>[] b = new ArrayList[m];
            for (int i = 0; i < m; i++) b[i] = new ArrayList<>();
            return b;
        }
        private ArrayList<Integer> slot(int key) { return buckets[key % buckets.length]; }
        public void add(int key) {
            ArrayList<Integer> b = slot(key);
            if (b.contains(key)) return;
            b.add(key);
            if (++size * 4 > 3 * buckets.length) grow();
        }
        public void remove(int key) {
            // b.remove(key) với int là xóa theo VỊ TRÍ key; phải bọc thành Integer.
            if (slot(key).remove(Integer.valueOf(key))) size--;
        }
        public boolean contains(int key) { return slot(key).contains(key); }
        private void grow() {
            ArrayList<Integer>[] old = buckets;
            buckets = newBuckets(2 * old.length + 1);
            for (ArrayList<Integer> b : old) for (int key : b) slot(key).add(key);
        }
    }

    // Cách 4: địa chỉ mở, dò tuyến tính, xóa bằng bia mộ TOMB.
    // Giữ (khóa + bia mộ) ≤ nửa mảng; khi vượt thì dựng lại mảng và bỏ hết bia mộ.
    static final int EMPTY = -1, TOMB = -2;

    static class ProbeSet implements IntSet {
        private int[] slots = filled(17);
        private int size = 0, tombs = 0;

        private static int[] filled(int n) {
            int[] a = new int[n];
            Arrays.fill(a, EMPTY);
            return a;
        }
        private int find(int key) {
            int n = slots.length;
            for (int i = key % n; slots[i] != EMPTY; i = (i + 1) % n) { // bia mộ không dừng vòng dò
                if (slots[i] == key) return i;
            }
            return -1;
        }
        public void add(int key) {
            if (find(key) >= 0) return;
            if ((size + tombs + 1) * 2 > slots.length) {
                rebuild(size * 4 > slots.length ? 2 * slots.length + 1 : slots.length);
            }
            int n = slots.length, i = key % n;
            while (slots[i] != EMPTY && slots[i] != TOMB) i = (i + 1) % n;
            if (slots[i] == TOMB) tombs--; // tái dùng bia mộ đầu tiên gặp
            slots[i] = key;
            size++;
        }
        public void remove(int key) {
            int i = find(key);
            if (i >= 0) { slots[i] = TOMB; size--; tombs++; }
        }
        public boolean contains(int key) { return find(key) >= 0; }
        private void rebuild(int n) {
            int[] old = slots;
            slots = filled(n);
            size = 0;
            tombs = 0;
            for (int key : old) if (key >= 0) add(key);
        }
    }
    // END SOLUTION

    static long seed = 705;
    static int rand(int m) { seed = seed * 48271 % 2147483647; return (int) (seed % m); }

    static IntSet[] makeAll() {
        return new IntSet[] { new ListSet(), new BoolSet(), new BitSet(), new ChainSet(), new ProbeSet() };
    }

    public static void main(String[] args) {
        String[] names = { "danh sách", "mảng bool", "mảng bit", "xâu chuỗi", "dò tuyến tính" };
        // Mỗi thao tác là {loại, khóa, mong đợi}: loại 0 thêm, 1 xóa, 2 tra (mong đợi 1 là có).
        List<int[][]> cases = new ArrayList<>();
        cases.add(new int[][] { {0, 1}, {0, 2}, {2, 1, 1}, {2, 3, 0}, {0, 2}, {2, 2, 1}, {1, 2}, {2, 2, 0} });
        cases.add(new int[][] { {0, 0}, {0, 1_000_000}, {2, 0, 1}, {2, 1_000_000, 1}, {2, 999_999, 0} });
        cases.add(new int[][] { {1, 5}, {2, 5, 0}, {0, 5}, {0, 5}, {0, 5}, {1, 5}, {2, 5, 0} });
        cases.add(new int[][] { {0, 3}, {0, 3 + 769}, {0, 3 + 2 * 769}, {0, 3 + 17}, {1, 3 + 769}, {2, 3, 1},
                {2, 3 + 2 * 769, 1}, {2, 3 + 769, 0}, {2, 3 + 17, 1} });
        cases.add(new int[][] { {0, 4}, {0, 21}, {0, 38}, {1, 4}, {2, 21, 1}, {2, 38, 1}, {0, 4}, {2, 4, 1} });
        List<int[]> big = new ArrayList<>();
        for (int i = 0; i < 1000; i++) big.add(new int[] { 0, i * 7 });
        for (int i = 0; i < 500; i++) big.add(new int[] { 1, i * 14 });
        big.add(new int[] { 2, 7, 1 });
        big.add(new int[] { 2, 14, 0 });
        big.add(new int[] { 2, 6993, 1 });
        big.add(new int[] { 2, 6986, 0 });
        cases.add(big.toArray(new int[0][]));

        int ok = 0, total = 0;
        for (int[][] ops : cases) {
            total++;
            boolean good = true;
            IntSet[] sets = makeAll();
            for (int s = 0; s < sets.length; s++) {
                for (int[] op : ops) {
                    if (op[0] == 0) sets[s].add(op[1]);
                    else if (op[0] == 1) sets[s].remove(op[1]);
                    else if (sets[s].contains(op[1]) != (op[2] == 1)) {
                        good = false;
                        System.out.println("sai ở " + names[s] + ": contains(" + op[1] + ")");
                    }
                }
            }
            if (good) ok++;
        }
        for (int range : new int[] { 300, 1_000_001 }) {
            total++;
            IntSet[] sets = makeAll();
            HashSet<Integer> oracle = new HashSet<>();
            boolean good = true;
            for (int t = 0; t < 20000 && good; t++) {
                int kind = rand(3), key = rand(range);
                if (kind == 0) { oracle.add(key); for (IntSet s : sets) s.add(key); }
                else if (kind == 1) { oracle.remove(key); for (IntSet s : sets) s.remove(key); }
                else {
                    boolean want = oracle.contains(key);
                    for (int s = 0; s < sets.length; s++) {
                        if (sets[s].contains(key) != want) {
                            good = false;
                            System.out.println("lệch ở " + names[s] + ", khóa " + key);
                        }
                    }
                }
            }
            if (good) ok++;
        }
        System.out.println(ok + "/" + total + " ca đúng");
    }
}
