import java.util.*;

public class solution {
    // BEGIN SOLUTION
    // Cách 1: mỗi key nhớ tần suất và lần dùng cuối; đầy thì quét tìm nạn nhân.
    static class ScanLFU {
        final int capacity;
        int clock = 0;
        final Map<Integer, int[]> entries = new HashMap<>(); // key -> {value, freq, tick}

        ScanLFU(int capacity) { this.capacity = capacity; }

        int get(int key) {
            int[] e = entries.get(key);
            if (e == null) return -1;
            e[1]++;
            e[2] = ++clock;
            return e[0];
        }

        void put(int key, int value) {
            int[] e = entries.get(key);
            if (e != null) {
                e[0] = value;
                e[1]++;
                e[2] = ++clock;
                return;
            }
            if (entries.size() == capacity) {
                int victim = -1;
                int[] best = null;
                for (var it : entries.entrySet()) {
                    int[] c = it.getValue();
                    if (best == null || c[1] < best[1] || (c[1] == best[1] && c[2] < best[2])) {
                        victim = it.getKey();
                        best = c;
                    }
                }
                entries.remove(victim);
            }
            entries.put(key, new int[] {value, 1, ++clock});
        }
    }

    // Cách 2: mỗi tần suất một danh sách hai chiều (mới dùng ở đầu), cộng minFreq.
    static class Node {
        int key, value, freq = 1;
        Node prev = this, next = this;
        Node(int key, int value) { this.key = key; this.value = value; }
    }

    static class Bucket {
        final Node head = new Node(0, 0); // nút canh: head.next mới nhất, head.prev cũ nhất
        int size = 0;

        void pushFront(Node n) {
            n.next = head.next;
            n.prev = head;
            head.next.prev = n;
            head.next = n;
            size++;
        }

        void remove(Node n) {
            n.prev.next = n.next;
            n.next.prev = n.prev;
            size--;
        }
    }

    static class LFUCache {
        final int capacity;
        int minFreq = 0;
        final Map<Integer, Node> nodes = new HashMap<>();
        final Map<Integer, Bucket> buckets = new HashMap<>();

        LFUCache(int capacity) { this.capacity = capacity; }

        private void touch(Node n) {
            Bucket from = buckets.get(n.freq);
            from.remove(n);
            if (from.size == 0) {
                buckets.remove(n.freq);
                if (minFreq == n.freq) minFreq++;
            }
            n.freq++;
            buckets.computeIfAbsent(n.freq, f -> new Bucket()).pushFront(n);
        }

        int get(int key) {
            Node n = nodes.get(key);
            if (n == null) return -1;
            touch(n);
            return n.value;
        }

        void put(int key, int value) {
            Node n = nodes.get(key);
            if (n != null) {
                n.value = value;
                touch(n);
                return;
            }
            if (nodes.size() == capacity) {
                Bucket b = buckets.get(minFreq);
                Node victim = b.head.prev;
                b.remove(victim);
                if (b.size == 0) buckets.remove(minFreq);
                nodes.remove(victim.key);
            }
            Node fresh = new Node(key, value);
            nodes.put(key, fresh);
            buckets.computeIfAbsent(1, f -> new Bucket()).pushFront(fresh);
            minFreq = 1;
        }
    }
    // END SOLUTION

    static long seed = 42;

    static int next() {
        seed = seed * 48271 % 2147483647;
        return (int) seed;
    }

    public static void main(String[] args) {
        // Mỗi thao tác: {0, key, value} là put, {1, key, kỳ vọng} là get.
        int[] caps = {3, 1, 2, 2, 2};
        int[][][] cases = {
            {{0, 1, 10}, {0, 2, 20}, {0, 3, 30}, {1, 1, 10}, {1, 2, 20}, {0, 4, 40}, {1, 3, -1},
             {0, 2, 25}, {0, 5, 50}, {1, 4, -1}, {1, 2, 25}, {1, 5, 50}, {1, 1, 10}},
            {{0, 1, 1}, {0, 2, 2}, {1, 1, -1}, {1, 2, 2}, {0, 3, 3}, {1, 2, -1}, {1, 3, 3}},
            {{0, 1, 1}, {0, 2, 2}, {1, 2, 2}, {1, 1, 1}, {0, 3, 3}, {1, 2, -1}, {1, 1, 1}, {1, 3, 3}},
            {{0, 1, 1}, {0, 2, 2}, {0, 1, 100}, {0, 2, 200}, {1, 1, 100}, {1, 2, 200}},
            {{0, 1, 1}, {1, 1, 1}, {1, 1, 1}, {0, 2, 2}, {1, 2, 2}, {0, 3, 3}, {0, 4, 4},
             {1, 3, -1}, {1, 4, 4}, {1, 1, 1}, {1, 2, -1}},
        };
        int ok = 0;
        for (int i = 0; i < cases.length; i++) {
            var a = new ScanLFU(caps[i]);
            var b = new LFUCache(caps[i]);
            boolean good = true;
            for (int[] op : cases[i]) {
                if (op[0] == 0) {
                    a.put(op[1], op[2]);
                    b.put(op[1], op[2]);
                } else if (a.get(op[1]) != op[2] | b.get(op[1]) != op[2]) {
                    good = false; // dùng | để cả hai cache đều được gọi get
                }
            }
            if (good) ok++;
        }

        // Ca ngẫu nhiên: hai cách phải trả cùng kết quả (MINSTD, seed 42).
        boolean same = true;
        for (int cap = 1; cap <= 4; cap++) {
            var a = new ScanLFU(cap);
            var b = new LFUCache(cap);
            for (int i = 0; i < 500; i++) {
                int key = next() % 8;
                int r = next();
                if (r % 2 == 0) {
                    if (a.get(key) != b.get(key)) same = false;
                } else {
                    a.put(key, r % 1000);
                    b.put(key, r % 1000);
                }
            }
        }
        if (same) ok++;
        System.out.println(ok + "/" + (cases.length + 1) + " ca đúng");
    }
}
