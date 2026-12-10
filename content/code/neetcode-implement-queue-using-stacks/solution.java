// LeetCode 232: Implement Queue using Stacks. Chạy: java solution.java
import java.util.*;

public class solution {
    // BEGIN SOLUTION
    // Đề chỉ cho dùng năm thao tác của ngăn xếp: đẩy lên đỉnh, xem đỉnh, lấy đỉnh, đếm, hỏi rỗng.
    // Dùng ArrayDeque qua push, peek, pop, size, isEmpty (đều làm ở đầu deque, tức đỉnh ngăn xếp).
    // Không dùng lớp Stack: nó kế thừa Vector, có khóa đồng bộ ở mọi lời gọi và cho cả get(i), add(i, x).
    interface MyQueue {
        void push(int x);
        int pop();
        int peek();
        boolean empty();
        long moved(); // số lần lấy một phần tử khỏi ngăn này rồi đẩy sang ngăn kia, để đo
    }

    // Đổ hết from sang to: thứ tự bị lật ngược. Trả về số phần tử đã dời.
    static int pour(Deque<Integer> from, Deque<Integer> to) {
        int k = 0;
        while (!from.isEmpty()) { to.push(from.pop()); k++; }
        return k;
    }

    // Cách 1: đổ qua rồi đổ về ở mỗi lần lấy. push O(1), pop và peek O(n).
    static class PourBackEveryTime implements MyQueue {
        private final Deque<Integer> s1 = new ArrayDeque<>(), s2 = new ArrayDeque<>(); // s1: mới nhất ở đỉnh
        private long moved = 0;
        public void push(int x) { s1.push(x); }
        public int pop() {
            moved += pour(s1, s2); // giờ phần tử cũ nhất ở đỉnh s2
            int x = s2.pop();
            moved += pour(s2, s1); // đổ về như cũ
            return x;
        }
        public int peek() {
            moved += pour(s1, s2);
            int x = s2.peek();
            moved += pour(s2, s1);
            return x;
        }
        public boolean empty() { return s1.isEmpty(); }
        public long moved() { return moved; }
    }

    // Cách 2: luôn giữ s1 theo thứ tự hàng đợi (đỉnh là phần tử cũ nhất). push O(n), pop và peek O(1).
    static class PushCostly implements MyQueue {
        private final Deque<Integer> s1 = new ArrayDeque<>(), s2 = new ArrayDeque<>();
        private long moved = 0;
        public void push(int x) {
            moved += pour(s1, s2);
            s1.push(x); // phần tử mới nằm đáy
            moved += pour(s2, s1);
        }
        public int pop() { return s1.pop(); }
        public int peek() { return s1.peek(); }
        public boolean empty() { return s1.isEmpty(); }
        public long moved() { return moved; }
    }

    // Cách 3: hai ngăn lười. Mọi push vào inbox; chỉ khi outbox rỗng mới đổ cả inbox sang.
    // Mỗi phần tử vào và ra mỗi ngăn đúng một lần, nên n thao tác tốn O(n): O(1) khấu hao.
    static class LazyTwoStacks implements MyQueue {
        private final Deque<Integer> inbox = new ArrayDeque<>(), outbox = new ArrayDeque<>();
        private long moved = 0;
        public void push(int x) { inbox.push(x); }
        private void refill() {
            if (outbox.isEmpty()) moved += pour(inbox, outbox); // outbox còn hàng thì không đổ thêm
        }
        public int pop() { refill(); return outbox.pop(); }
        public int peek() { refill(); return outbox.peek(); }
        public boolean empty() { return inbox.isEmpty() && outbox.isEmpty(); }
        public long moved() { return moved; }
    }
    // END SOLUTION

    record Op(String name, int x) {}

    // Chạy dãy thao tác trên hàng đợi mẫu để lấy đáp án. -1 cho push, 0/1 cho empty.
    static List<Integer> expected(List<Op> ops) {
        Queue<Integer> ref = new ArrayDeque<>();
        List<Integer> out = new ArrayList<>();
        for (Op op : ops) {
            switch (op.name()) {
                case "push" -> { ref.offer(op.x()); out.add(-1); }
                case "pop" -> out.add(ref.poll());
                case "peek" -> out.add(ref.peek());
                default -> out.add(ref.isEmpty() ? 1 : 0);
            }
        }
        return out;
    }

    static List<Integer> run(MyQueue q, List<Op> ops) {
        List<Integer> out = new ArrayList<>();
        for (Op op : ops) {
            switch (op.name()) {
                case "push" -> { q.push(op.x()); out.add(-1); }
                case "pop" -> out.add(q.pop());
                case "peek" -> out.add(q.peek());
                default -> out.add(q.empty() ? 1 : 0);
            }
        }
        return out;
    }

    static long seed = 232;
    static int rand(int m) { seed = seed * 48271 % 2147483647; return (int) (seed % m); }

    // Dãy ngẫu nhiên hợp lệ: pop và peek chỉ gọi khi hàng có phần tử, x trong [1, 9] như đề.
    static List<Op> randomOps(int length) {
        List<Op> ops = new ArrayList<>();
        int size = 0;
        for (int i = 0; i < length; i++) {
            int r = rand(10);
            if (size == 0 || r < 4) { ops.add(new Op("push", 1 + rand(9))); size++; }
            else if (r < 7) { ops.add(new Op("pop", 0)); size--; }
            else if (r < 9) ops.add(new Op("peek", 0));
            else ops.add(new Op("empty", 0));
        }
        return ops;
    }

    static List<Op> parse(String s) {
        List<Op> ops = new ArrayList<>();
        for (String t : s.split(" ")) {
            if (t.startsWith("push")) ops.add(new Op("push", Integer.parseInt(t.substring(4))));
            else ops.add(new Op(t, 0));
        }
        return ops;
    }

    public static void main(String[] args) {
        List<List<Op>> cases = new ArrayList<>();
        cases.add(parse("push1 push2 peek pop empty pop empty"));
        // đổ sang outbox giữa chừng, rồi đẩy thêm: phần tử mới phải chờ sau các phần tử đã ở outbox
        cases.add(parse("push3 push1 pop push4 push1 peek pop pop push5 pop pop empty"));
        cases.add(parse("push7 pop empty push8 push9 pop peek push6 peek"));
        for (int i = 0; i < 5; i++) cases.add(randomOps(2000));
        List<java.util.function.Supplier<MyQueue>> makers = List.of(
            PourBackEveryTime::new, PushCostly::new, LazyTwoStacks::new);
        int ok = 0;
        for (List<Op> ops : cases) {
            List<Integer> want = expected(ops);
            boolean good = true;
            for (var make : makers) if (!run(make.get(), ops).equals(want)) good = false;
            if (good) ok++;
        }
        System.out.println(ok + "/" + cases.size() + " ca đúng");
    }
}
