// Ga ARR-10: thiết kế stack và queue. Bốn cấu trúc dựng trên mảng hoặc trên cấu trúc còn lại.
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Queue;
import java.util.function.IntSupplier;

public class station {
    // Ngăn xếp số nguyên trên mảng tự nới, để khỏi đóng gói int thành Integer.
    static final class IntStack {
        private int[] a = new int[8];
        private int size = 0;

        void push(int x) {
            if (size == a.length) a = java.util.Arrays.copyOf(a, size * 2);
            a[size++] = x;
        }
        int pop() { return a[--size]; }
        int peek() { return a[size - 1]; }
        boolean isEmpty() { return size == 0; }
    }

    // 232. Implement Queue using Stacks (bài neo): hai ngăn xếp, dời lười.
    // inbox nhận phần tử mới; outbox giữ phần tử theo thứ tự ra. Chỉ dời khi outbox rỗng.
    static class MyQueue {
        private final IntStack inbox = new IntStack();
        private final IntStack outbox = new IntStack();
        int moves = 0; // số lần một phần tử bị dời từ inbox sang outbox

        public void push(int x) {
            inbox.push(x);
        }

        public int pop() {
            refill();
            return outbox.pop();
        }

        public int peek() {
            refill();
            return outbox.peek();
        }

        public boolean empty() {
            return inbox.isEmpty() && outbox.isEmpty();
        }

        // Đổ inbox sang outbox làm đảo ngược thứ tự: phần tử vào sớm nhất lên đỉnh outbox.
        private void refill() {
            if (!outbox.isEmpty()) return; // còn hàng thì chưa dời, nếu không sẽ trộn thứ tự
            while (!inbox.isEmpty()) {
                outbox.push(inbox.pop());
                moves++;
            }
        }
    }

    // Bản ngây thơ để so: mỗi lần push đổ hết sang ngăn phụ rồi đổ ngược về, để đỉnh luôn là đầu hàng.
    static class EagerQueue {
        private final IntStack main = new IntStack();
        private final IntStack spare = new IntStack();
        int moves = 0;

        void push(int x) {
            while (!main.isEmpty()) { spare.push(main.pop()); moves++; }
            main.push(x);
            while (!spare.isEmpty()) { main.push(spare.pop()); moves++; }
        }

        int pop() { return main.pop(); }
    }

    // 225. Implement Stack using Queues: một queue, xoay sau mỗi lần push để phần tử mới lên đầu.
    // ArrayDeque chỉ được dùng qua giao diện Queue: offer (thêm cuối), poll (lấy đầu), peek, size.
    static class MyStack {
        private final Queue<Integer> q = new ArrayDeque<>();

        public void push(int x) {
            q.offer(x);
            for (int i = q.size() - 1; i > 0; i--) q.offer(q.poll()); // O(n)
        }
        public int pop() { return q.poll(); }
        public int top() { return q.peek(); }
        public boolean empty() { return q.isEmpty(); }
    }

    // 895. Maximum Frequency Stack: mỗi tần suất một ngăn xếp; bản sao ở tần suất thấp được giữ nguyên.
    static class FreqStack {
        private final Map<Integer, Integer> freq = new HashMap<>();
        private final List<IntStack> groups = new ArrayList<>(); // groups[f - 1]: các phần tử theo thứ tự đạt tần suất f

        public void push(int val) {
            int f = freq.merge(val, 1, Integer::sum);
            if (f > groups.size()) groups.add(new IntStack());
            groups.get(f - 1).push(val);
        }

        public int pop() {
            IntStack top = groups.get(groups.size() - 1); // ngăn của tần suất lớn nhất
            int val = top.pop();
            freq.merge(val, -1, Integer::sum);
            if (top.isEmpty()) groups.remove(groups.size() - 1); // tần suất lớn nhất giảm đúng 1
            return val;
        }
    }

    // 622. Design Circular Queue: mảng cố định k ô, nhớ đầu hàng và số phần tử.
    static class MyCircularQueue {
        private final int[] a;
        private int head = 0, count = 0;

        public MyCircularQueue(int k) { a = new int[k]; }

        public boolean enQueue(int value) {
            if (count == a.length) return false;
            a[(head + count) % a.length] = value;
            count++;
            return true;
        }

        public boolean deQueue() {
            if (count == 0) return false;
            head = (head + 1) % a.length;
            count--;
            return true;
        }

        public int Front() { return count == 0 ? -1 : a[head]; }
        public int Rear() { return count == 0 ? -1 : a[(head + count - 1) % a.length]; }
        public boolean isEmpty() { return count == 0; }
        public boolean isFull() { return count == a.length; }
    }

    // ---------- Kiểm tra ----------
    static IntSupplier rng(int seed) {
        int[] x = {seed};
        return () -> {
            x[0] = x[0] * 1103515245 + 12345; // tràn int là cố ý: giống mod 2^32
            return x[0] >>> 1;
        };
    }

    static void eq(Object got, Object want) {
        if (!got.equals(want)) throw new AssertionError(got + " != " + want);
    }

    static void randomQueueRun(int seed) {
        IntSupplier r = rng(seed);
        MyQueue mine = new MyQueue();
        ArrayDeque<Integer> model = new ArrayDeque<>();
        for (int step = 0; step < 20_000; step++) {
            int op = r.getAsInt() % 4;
            if (op <= 1 || model.isEmpty()) {
                int x = r.getAsInt() % 1000;
                mine.push(x);
                model.addLast(x);
            } else if (op == 2) {
                eq(mine.pop(), model.pollFirst());
            } else {
                eq(mine.peek(), model.peekFirst());
            }
            eq(mine.empty(), model.isEmpty());
        }
    }

    static void randomStackRun(int seed) {
        IntSupplier r = rng(seed);
        MyStack mine = new MyStack();
        ArrayList<Integer> model = new ArrayList<>();
        for (int step = 0; step < 5_000; step++) {
            int op = r.getAsInt() % 4;
            if (op <= 1 || model.isEmpty()) {
                int x = r.getAsInt() % 1000;
                mine.push(x);
                model.add(x);
            } else if (op == 2) {
                eq(mine.pop(), model.remove(model.size() - 1));
            } else {
                eq(mine.top(), model.get(model.size() - 1));
            }
            eq(mine.empty(), model.isEmpty());
        }
    }

    // Mô hình chậm cho 895: giữ cả dãy đã push, mỗi lần pop đếm lại tần suất.
    static int slowFreqPop(ArrayList<Integer> items) {
        Map<Integer, Integer> count = new HashMap<>();
        int best = 0;
        for (int x : items) best = Math.max(best, count.merge(x, 1, Integer::sum));
        for (int i = items.size() - 1; i >= 0; i--) {
            if (count.get(items.get(i)) == best) return items.remove(i); // gần đỉnh nhất trong số hòa
        }
        throw new AssertionError("rỗng");
    }

    static void randomFreqRun(int seed) {
        IntSupplier r = rng(seed);
        FreqStack mine = new FreqStack();
        ArrayList<Integer> items = new ArrayList<>();
        for (int step = 0; step < 3_000; step++) {
            if (r.getAsInt() % 3 != 0 || items.isEmpty()) {
                int x = r.getAsInt() % 10;
                mine.push(x);
                items.add(x);
            } else {
                eq(mine.pop(), slowFreqPop(items));
            }
        }
    }

    static void randomCircularRun(int seed) {
        IntSupplier r = rng(seed);
        int k = 1 + r.getAsInt() % 8;
        MyCircularQueue mine = new MyCircularQueue(k);
        ArrayDeque<Integer> model = new ArrayDeque<>();
        for (int step = 0; step < 20_000; step++) {
            int op = r.getAsInt() % 3;
            if (op == 0) {
                int x = r.getAsInt() % 1001;
                boolean fits = model.size() < k;
                eq(mine.enQueue(x), fits);
                if (fits) model.addLast(x);
            } else if (op == 1) {
                eq(mine.deQueue(), !model.isEmpty());
                model.pollFirst();
            }
            eq(mine.Front(), model.isEmpty() ? -1 : model.peekFirst());
            eq(mine.Rear(), model.isEmpty() ? -1 : model.peekLast());
            eq(mine.isEmpty(), model.isEmpty());
            eq(mine.isFull(), model.size() == k);
        }
    }

    record Case(String name, Runnable run) {}

    public static void main(String[] args) {
        List<Case> cases = new ArrayList<>(List.of(
            new Case("232 push, peek, pop", () -> {
                MyQueue q = new MyQueue();
                q.push(1);
                q.push(2);
                eq(q.peek(), 1);
                eq(q.pop(), 1);
                eq(q.empty(), false);
            }),
            new Case("232 push xen giữa các lần pop", () -> {
                MyQueue q = new MyQueue();
                q.push(1); q.push(2); q.push(3);
                eq(q.pop(), 1); // dời 3 phần tử sang outbox
                q.push(4); // nằm ở inbox, sau 2 và 3
                eq(q.pop(), 2);
                eq(q.pop(), 3);
                eq(q.pop(), 4);
                eq(q.empty(), true);
            }),
            new Case("232 mỗi phần tử bị dời đúng một lần", () -> {
                MyQueue q = new MyQueue();
                for (int i = 0; i < 1000; i++) { q.push(i); if (i % 3 == 0) q.pop(); }
                while (!q.empty()) q.pop();
                eq(q.moves, 1000);
            }),
            new Case("225 push, top, pop", () -> {
                MyStack s = new MyStack();
                s.push(1);
                s.push(2);
                eq(s.top(), 2);
                eq(s.pop(), 2);
                eq(s.empty(), false);
            }),
            new Case("225 rỗng rồi dùng lại", () -> {
                MyStack s = new MyStack();
                s.push(1);
                eq(s.pop(), 1);
                eq(s.empty(), true);
                s.push(3); s.push(4); s.push(5);
                eq(s.pop(), 5);
                eq(s.top(), 4);
            }),
            new Case("895 tần suất rồi tới gần đỉnh", () -> {
                FreqStack f = new FreqStack();
                for (int x : new int[] {2, 9, 2, 9, 3, 2}) f.push(x);
                eq(f.pop(), 2); // 2 xuất hiện 3 lần
                eq(f.pop(), 9); // 2 và 9 cùng 2 lần, 9 gần đỉnh hơn
                eq(f.pop(), 2);
                eq(f.pop(), 3); // mọi số còn 1 lần, 3 vào sau cùng
            }),
            new Case("895 toàn số khác nhau thì như stack thường", () -> {
                FreqStack f = new FreqStack();
                for (int x : new int[] {1, 2, 3}) f.push(x);
                eq(f.pop(), 3);
                eq(f.pop(), 2);
                eq(f.pop(), 1);
            }),
            new Case("622 đầy, từ chối, xoay vòng", () -> {
                MyCircularQueue q = new MyCircularQueue(3);
                eq(q.enQueue(1), true);
                eq(q.enQueue(2), true);
                eq(q.enQueue(3), true);
                eq(q.enQueue(4), false);
                eq(q.Rear(), 3);
                eq(q.isFull(), true);
                eq(q.deQueue(), true);
                eq(q.enQueue(4), true); // ghi vào ô 0, quay vòng
                eq(q.Rear(), 4);
                eq(q.Front(), 2);
            }),
            new Case("622 hàng rỗng", () -> {
                MyCircularQueue q = new MyCircularQueue(2);
                eq(q.Front(), -1);
                eq(q.Rear(), -1);
                eq(q.deQueue(), false);
                eq(q.isEmpty(), true);
            }),
            new Case("622 k = 1", () -> {
                MyCircularQueue q = new MyCircularQueue(1);
                eq(q.enQueue(7), true);
                eq(q.isFull(), true);
                eq(q.enQueue(8), false);
                eq(q.deQueue(), true);
                eq(q.isEmpty(), true);
                eq(q.enQueue(8), true);
                eq(q.Front(), 8);
                eq(q.Rear(), 8);
            })
        ));
        for (int seed = 1; seed <= 3; seed++) { int s = seed; cases.add(new Case("232 ngẫu nhiên, hạt " + s, () -> randomQueueRun(s))); }
        for (int seed = 1; seed <= 3; seed++) { int s = seed; cases.add(new Case("225 ngẫu nhiên, hạt " + s, () -> randomStackRun(s))); }
        for (int seed = 1; seed <= 3; seed++) { int s = seed; cases.add(new Case("895 ngẫu nhiên, hạt " + s, () -> randomFreqRun(s))); }
        for (int seed = 1; seed <= 3; seed++) { int s = seed; cases.add(new Case("622 ngẫu nhiên, hạt " + s, () -> randomCircularRun(s))); }

        int ok = 0;
        for (Case c : cases) {
            try { c.run().run(); ok++; } catch (RuntimeException | AssertionError e) { System.out.println("sai: " + c.name()); }
        }

        // Đo: 2000 lần push rồi 2000 lần pop. Đếm số lần dời phần tử giữa hai ngăn xếp.
        int n = 2000;
        EagerQueue eager = new EagerQueue();
        MyQueue lazy = new MyQueue();
        for (int i = 0; i < n; i++) { eager.push(i); lazy.push(i); }
        for (int i = 0; i < n; i++) { eq(eager.pop(), i); eq(lazy.pop(), i); }
        System.out.println(n + " push rồi " + n + " pop, dời ngay mỗi lần push: " + eager.moves + " lần dời");
        System.out.println(n + " push rồi " + n + " pop, dời lười khi outbox rỗng: " + lazy.moves + " lần dời");
        System.out.println(ok + "/" + cases.size() + " ca đúng");
    }
}
