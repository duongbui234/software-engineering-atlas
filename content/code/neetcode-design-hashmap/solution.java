// LeetCode 706: Design HashMap. Chạy: java solution.java
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.function.Supplier;

public class solution {
    interface IntMap {
        void put(int key, int value);
        int get(int key);
        void remove(int key);
    }

    // BEGIN SOLUTION
    // Cách 1: mảng địa chỉ trực tiếp. Khóa và giá trị nằm trong [0, 10⁶], nên ô thứ key
    // giữ luôn giá trị, và -1 (không bao giờ là giá trị thật) nghĩa là "chưa có".
    static class DirectMap implements IntMap {
        private final int[] slots = new int[1_000_001];

        DirectMap() { Arrays.fill(slots, -1); } // new int[] cho toàn số 0, mà 0 là giá trị hợp lệ

        public void put(int key, int value) { slots[key] = value; }
        public int get(int key) { return slots[key]; }
        public void remove(int key) { slots[key] = -1; }
    }

    // Cách 2 và 3: separate chaining. Mỗi ô là một danh sách liên kết có nút giả ở đầu,
    // nên xóa nút đầu chuỗi cũng giống xóa nút giữa: luôn sửa prev.next.
    static class Node {
        int key, value;
        Node next;
        Node(int key, int value, Node next) { this.key = key; this.value = value; this.next = next; }
    }

    static class ChainMap implements IntMap {
        private Node[] buckets;
        private int capacity, size;
        private final boolean resize; // false giữ nguyên số ô (cách 2); true gấp đôi khi tải vượt 0,75 (cách 3)
        long moved = 0; // số nút đã chuyển khi rehash, để đo chi phí khấu hao

        ChainMap(int capacity, boolean resize) {
            this.capacity = capacity;
            this.resize = resize;
            this.buckets = heads(capacity);
        }

        private static Node[] heads(int n) {
            Node[] b = new Node[n];
            for (int i = 0; i < n; i++) b[i] = new Node(-1, -1, null);
            return b;
        }

        // Trả về nút đứng ngay trước nút có key, hoặc nút cuối chuỗi nếu không có key.
        private Node findPrev(int key) {
            Node prev = buckets[key % capacity];
            while (prev.next != null && prev.next.key != key) prev = prev.next;
            return prev;
        }

        public void put(int key, int value) {
            Node prev = findPrev(key);
            if (prev.next != null) {
                prev.next.value = value; // khóa đã có: sửa giá trị, không nối thêm nút trùng
                return;
            }
            prev.next = new Node(key, value, null);
            size++;
            if (resize && size > 0.75 * capacity) grow();
        }

        public int get(int key) {
            Node node = findPrev(key).next;
            return node == null ? -1 : node.value;
        }

        public void remove(int key) {
            Node prev = findPrev(key);
            if (prev.next != null) {
                prev.next = prev.next.next;
                size--;
            }
        }

        // Gấp đôi số ô rồi chuyển từng nút sang ô mới của nó (key % capacity mới).
        private void grow() {
            Node[] old = buckets;
            capacity *= 2;
            buckets = heads(capacity);
            for (Node head : old) {
                Node node = head.next;
                while (node != null) {
                    Node next = node.next;
                    Node dst = buckets[node.key % capacity];
                    node.next = dst.next;
                    dst.next = node;
                    moved++;
                    node = next;
                }
            }
        }
    }

    // Cách 4: open addressing, dò tuyến tính. Ô bị xóa được đánh dấu bia mộ (TOMB)
    // để chuỗi dò đi qua nó không bị đứt; lần ghi sau có thể dùng lại ô đó.
    static final int EMPTY = -1, TOMB = -2;

    static class ProbeMap implements IntMap {
        private int[] keys, vals;
        private int capacity; // luôn là lũy thừa của 2
        private int size = 0; // số khóa đang sống
        private int used = 0; // khóa sống + bia mộ, tức số ô không còn EMPTY

        ProbeMap(int capacity) {
            this.capacity = capacity;
            keys = new int[capacity];
            vals = new int[capacity];
            Arrays.fill(keys, EMPTY);
        }

        private int find(int key) {
            int mask = capacity - 1;
            for (int i = key & mask; keys[i] != EMPTY; i = (i + 1) & mask) {
                if (keys[i] == key) return i;
            }
            return -1;
        }

        public void put(int key, int value) {
            int mask = capacity - 1, i = key & mask, tomb = -1;
            for (; keys[i] != EMPTY; i = (i + 1) & mask) {
                if (keys[i] == key) {
                    vals[i] = value;
                    return;
                }
                if (keys[i] == TOMB && tomb < 0) tomb = i;
            }
            if (tomb >= 0) i = tomb; // dùng lại bia mộ đầu tiên trên đường dò
            else used++;
            keys[i] = key;
            vals[i] = value;
            size++;
            // Giữ ít nhất một nửa số ô EMPTY để mọi vòng dò đều dừng.
            if (used * 2 > capacity) rehash(size * 4 > capacity ? capacity * 2 : capacity);
        }

        public int get(int key) {
            int i = find(key);
            return i < 0 ? -1 : vals[i];
        }

        public void remove(int key) {
            int i = find(key);
            if (i >= 0) {
                keys[i] = TOMB; // không đặt EMPTY: sẽ cắt đứt chuỗi dò của khóa phía sau
                size--;
            }
        }

        // Xây lại bảng chỉ với khóa sống; bia mộ biến mất.
        private void rehash(int newCap) {
            int[] oldKeys = keys, oldVals = vals;
            capacity = newCap;
            keys = new int[newCap];
            vals = new int[newCap];
            Arrays.fill(keys, EMPTY);
            size = used = 0;
            for (int i = 0; i < oldKeys.length; i++) {
                if (oldKeys[i] >= 0) put(oldKeys[i], oldVals[i]);
            }
        }
    }
    // END SOLUTION

    static long seed = 706;

    static int rnd(int m) {
        seed = seed * 48271 % 2147483647;
        return (int) (seed % m);
    }

    // op: {0, k, v} = put, {1, k} = remove, {2, k, x} = get(k) phải trả về x
    public static void main(String[] args) {
        List<Supplier<IntMap>> makers = List.of(
            DirectMap::new,
            () -> new ChainMap(1009, false),
            () -> new ChainMap(16, true),
            () -> new ProbeMap(16));
        String[] names = {"mảng trực tiếp", "chaining 1009 ô cố định", "chaining tự giãn", "dò tuyến tính"};

        int[][] many = new int[2500][];
        int p = 0;
        for (int k = 0; k < 1000; k++) many[p++] = new int[] {0, k, 2 * k};
        for (int k = 0; k < 1000; k += 2) many[p++] = new int[] {1, k};
        for (int k = 0; k < 1000; k++) many[p++] = new int[] {2, k, k % 2 == 0 ? -1 : 2 * k};

        int[][][] cases = {
            // thêm, đọc, sửa, xóa
            {{0, 5, 50}, {0, 7, 70}, {2, 5, 50}, {2, 9, -1}, {0, 7, 71}, {2, 7, 71}, {1, 7}, {2, 7, -1}},
            // put cùng khóa hai lần rồi xóa: nếu nối thêm nút trùng, bản cũ sẽ hiện lại
            {{0, 3, 1}, {0, 3, 2}, {2, 3, 2}, {1, 3}, {2, 3, -1}},
            // các khóa cùng ô (bội của 16 và của 1009), xóa nút giữa chuỗi
            {{0, 0, 1}, {0, 16, 2}, {0, 32, 3}, {0, 1009, 4}, {0, 2018, 5},
             {1, 16}, {2, 0, 1}, {2, 16, -1}, {2, 32, 3}, {1, 0}, {2, 32, 3}, {2, 2018, 5}},
            // xóa khóa không có, xóa hai lần
            {{1, 42}, {2, 42, -1}, {0, 42, 0}, {1, 42}, {1, 42}, {2, 42, -1}},
            // biên: khóa 0, giá trị 0, khóa và giá trị 10⁶
            {{0, 0, 0}, {2, 0, 0}, {0, 1000000, 1000000}, {2, 1000000, 1000000}, {2, 999999, -1}},
            // bia mộ: xóa khóa đứng giữa chuỗi dò, khóa phía sau vẫn tìm được, rồi ghi lại khóa đã xóa
            {{0, 1, 10}, {0, 17, 20}, {0, 33, 30}, {1, 17}, {2, 33, 30}, {0, 17, 21}, {2, 17, 21}, {2, 1, 10}},
            // 1000 khóa, đủ để giãn nhiều lần, rồi xóa các khóa chẵn
            many,
        };

        int ok = 0;
        for (int[][] ops : cases) {
            boolean pass = true;
            for (int j = 0; j < makers.size(); j++) {
                IntMap m = makers.get(j).get();
                for (int[] o : ops) {
                    if (o[0] == 0) m.put(o[1], o[2]);
                    else if (o[0] == 1) m.remove(o[1]);
                    else if (m.get(o[1]) != o[2]) {
                        pass = false;
                        System.out.printf("%s: get(%d) = %d, cần %d%n", names[j], o[1], m.get(o[1]), o[2]);
                    }
                }
            }
            if (pass) ok++;
        }

        // Ca cuối: 20 000 thao tác ngẫu nhiên (bộ sinh Park-Miller cố định), so với HashMap có sẵn.
        IntMap[] impls = makers.stream().map(Supplier::get).toArray(IntMap[]::new);
        HashMap<Integer, Integer> oracle = new HashMap<>();
        boolean agree = true;
        for (int t = 0; t < 20000; t++) {
            int kind = rnd(3), key = rnd(2000);
            if (kind == 0) {
                int value = rnd(1000001);
                oracle.put(key, value);
                for (IntMap m : impls) m.put(key, value);
            } else if (kind == 1) {
                oracle.remove(key);
                for (IntMap m : impls) m.remove(key);
            } else {
                int want = oracle.getOrDefault(key, -1);
                for (IntMap m : impls) if (m.get(key) != want) agree = false;
            }
        }
        if (agree) ok++;
        else System.out.println("lệch với HashMap ở chuỗi ngẫu nhiên");
        System.out.printf("%d/%d ca đúng%n", ok, cases.length + 1);
    }
}
