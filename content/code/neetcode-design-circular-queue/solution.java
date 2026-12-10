// LeetCode 622: Design Circular Queue. Chạy: java solution.java
import java.util.*;
import java.util.function.IntFunction;

public class solution {
    static long seed = 622;

    static int rnd(int n) {
        seed = (seed * 1103515245L + 12345) & 0xFFFFFFFFL;
        return (int) ((seed >>> 8) % n);
    }

    // Mỗi thao tác: {mã, tham số}; mã 0 = enQueue, 1 = deQueue, 2 = Front, 3 = Rear, 4 = isEmpty, 5 = isFull.
    // Kết quả viết thành số: true = 1, false = 0, còn Front/Rear giữ nguyên.
    static List<Integer> run(CQ q, int[][] ops) {
        List<Integer> out = new ArrayList<>();
        for (int[] o : ops) {
            out.add(switch (o[0]) {
                case 0 -> q.enQueue(o[1]) ? 1 : 0;
                case 1 -> q.deQueue() ? 1 : 0;
                case 2 -> q.Front();
                case 3 -> q.Rear();
                case 4 -> q.isEmpty() ? 1 : 0;
                default -> q.isFull() ? 1 : 0;
            });
        }
        return out;
    }

    // Đáp án mẫu: danh sách chỉ thêm vào cuối, cộng một chỉ số "đầu" chỉ tăng, không quấn vòng.
    static List<Integer> reference(int k, int[][] ops) {
        List<Integer> all = new ArrayList<>(), out = new ArrayList<>();
        int start = 0;
        for (int[] o : ops) {
            int n = all.size() - start;
            switch (o[0]) {
                case 0 -> { if (n == k) out.add(0); else { all.add(o[1]); out.add(1); } }
                case 1 -> { if (n == 0) out.add(0); else { start++; out.add(1); } }
                case 2 -> out.add(n == 0 ? -1 : all.get(start));
                case 3 -> out.add(n == 0 ? -1 : all.get(all.size() - 1));
                case 4 -> out.add(n == 0 ? 1 : 0);
                default -> out.add(n == k ? 1 : 0);
            }
        }
        return out;
    }

    public static void main(String[] args) {
        List<IntFunction<CQ>> makers = List.of(ShiftQueue::new, LinkedQueue::new, MyCircularQueue::new, SlackQueue::new);
        final int EN = 0, DE = 1, FRONT = 2, REAR = 3, EMPTY = 4, FULL = 5;
        Object[][] hand = {
            {2, new int[][] {{FRONT, 0}, {REAR, 0}, {EMPTY, 0}, {DE, 0}, {EN, 7}, {EN, 8}, {FULL, 0}, {EN, 9},
                {DE, 0}, {EN, 9}, {FRONT, 0}, {REAR, 0}, {DE, 0}, {DE, 0}, {EMPTY, 0}, {FRONT, 0}},
                List.of(-1, -1, 1, 0, 1, 1, 1, 0, 1, 1, 8, 9, 1, 1, 1, -1)},
            {1, new int[][] {{EN, 0}, {FULL, 0}, {REAR, 0}, {FRONT, 0}, {EN, 1}, {DE, 0}, {EMPTY, 0}, {REAR, 0}},
                List.of(1, 1, 0, 0, 0, 1, 1, -1)},
        };
        int ok = 0, total = 0;
        for (Object[] c : hand) {
            total++;
            int k = (int) c[0];
            int[][] ops = (int[][]) c[1];
            if (makers.stream().allMatch(mk -> run(mk.apply(k), ops).equals(c[2]))) ok++;
            else System.out.println("sai ở ca viết tay " + total);
        }
        int[] codes = {EN, EN, DE, FRONT, REAR, EMPTY, FULL};
        for (int t = 0; t < 12; t++) {
            int k = 1 + rnd(8);
            int[][] ops = new int[300][];
            for (int i = 0; i < ops.length; i++) {
                int code = codes[rnd(codes.length)];
                ops[i] = new int[] {code, code == EN ? rnd(1001) : 0};
            }
            List<Integer> want = reference(k, ops);
            total++;
            if (makers.stream().allMatch(mk -> run(mk.apply(k), ops).equals(want))) ok++;
            else System.out.println("sai ở ca ngẫu nhiên " + t);
        }
        System.out.println(ok + "/" + total + " ca đúng");
    }
}

// BEGIN SOLUTION
// Mỗi lớp có enQueue, deQueue, Front, Rear, isEmpty, isFull như đề; sức chứa k cố định.
// Front và Rear trả -1 khi hàng đợi rỗng.
interface CQ {
    boolean enQueue(int value);
    boolean deQueue();
    int Front();
    int Rear();
    boolean isEmpty();
    boolean isFull();
}

// Cách 1: ArrayList, deQueue bỏ phần tử đầu và dời mọi phần tử còn lại lên một ô. O(k) mỗi deQueue.
class ShiftQueue implements CQ {
    private final ArrayList<Integer> items = new ArrayList<>();
    private final int k;
    ShiftQueue(int k) { this.k = k; }
    public boolean enQueue(int value) {
        if (items.size() == k) return false;
        items.add(value);
        return true;
    }
    public boolean deQueue() {
        if (items.isEmpty()) return false;
        items.remove(0); // remove(int index): dời mọi phần tử phía sau, O(n)
        return true;
    }
    public int Front() { return items.isEmpty() ? -1 : items.get(0); }
    public int Rear() { return items.isEmpty() ? -1 : items.get(items.size() - 1); }
    public boolean isEmpty() { return items.isEmpty(); }
    public boolean isFull() { return items.size() == k; }
}

// Cách 2: danh sách liên kết đơn có con trỏ đầu và đuôi. O(1), nhưng mỗi enQueue cấp một nút.
class LinkedQueue implements CQ {
    private static final class Node {
        final int value;
        Node next;
        Node(int value) { this.value = value; }
    }
    private Node head, tail;
    private int size;
    private final int k;
    LinkedQueue(int k) { this.k = k; }
    public boolean enQueue(int value) {
        if (size == k) return false;
        Node node = new Node(value);
        if (tail == null) head = node;
        else tail.next = node;
        tail = node;
        size++;
        return true;
    }
    public boolean deQueue() {
        if (head == null) return false;
        head = head.next;
        if (head == null) tail = null; // vừa lấy phần tử cuối cùng
        size--;
        return true;
    }
    public int Front() { return head == null ? -1 : head.value; }
    public int Rear() { return tail == null ? -1 : tail.value; }
    public boolean isEmpty() { return size == 0; }
    public boolean isFull() { return size == k; }
}

// Cách 3: bộ đệm vòng, giữ chỉ số đầu và số phần tử. O(1), một mảng int k ô cấp một lần.
class MyCircularQueue implements CQ {
    private final int[] buf;
    private int head = 0;  // ô của phần tử đầu
    private int count = 0; // số phần tử đang có
    MyCircularQueue(int k) { buf = new int[k]; }
    public boolean enQueue(int value) {
        if (count == buf.length) return false;
        buf[(head + count) % buf.length] = value; // ô ngay sau phần tử cuối, quấn về 0
        count++;
        return true;
    }
    public boolean deQueue() {
        if (count == 0) return false;
        head = (head + 1) % buf.length;
        count--;
        return true;
    }
    public int Front() { return count == 0 ? -1 : buf[head]; }
    public int Rear() { return count == 0 ? -1 : buf[(head + count - 1) % buf.length]; }
    public boolean isEmpty() { return count == 0; }
    public boolean isFull() { return count == buf.length; }
}

// Cách 3b: chỉ giữ head và tail, mảng k + 1 ô, luôn bỏ trống một ô.
// head == tail nghĩa là rỗng; tail đứng ngay trước head nghĩa là đầy.
class SlackQueue implements CQ {
    private final int[] buf;
    private int head = 0; // ô của phần tử đầu
    private int tail = 0; // ô sẽ ghi phần tử kế tiếp
    SlackQueue(int k) { buf = new int[k + 1]; }
    public boolean enQueue(int value) {
        if (isFull()) return false;
        buf[tail] = value;
        tail = (tail + 1) % buf.length;
        return true;
    }
    public boolean deQueue() {
        if (isEmpty()) return false;
        head = (head + 1) % buf.length;
        return true;
    }
    public int Front() { return isEmpty() ? -1 : buf[head]; }
    public int Rear() { return isEmpty() ? -1 : buf[Math.floorMod(tail - 1, buf.length)]; } // (-1) % n là -1 trong Java
    public boolean isEmpty() { return head == tail; }
    public boolean isFull() { return (tail + 1) % buf.length == head; }
}
// END SOLUTION
