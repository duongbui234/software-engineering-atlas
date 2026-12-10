// LeetCode 225: Implement Stack using Queues. Chạy: java solution.java
import java.util.*;

public class solution {
    // BEGIN SOLUTION
    // Đề chỉ cho dùng năm thao tác của hàng đợi: thêm vào cuối, xem đầu, lấy đầu, đếm, hỏi rỗng.
    // Khai báo biến kiểu Queue<Integer> (không phải ArrayDeque) để trình biên dịch chỉ cho gọi
    // offer, peek, poll, size, isEmpty; ArrayDeque bên dưới làm cả năm việc trong O(1).
    interface MyStack {
        void push(int x);
        int pop();
        int top();
        boolean empty();
        long moved(); // số lần lấy một phần tử ra rồi xếp lại vào hàng, để đo
    }

    // Cách 1: hai hàng đợi, đẩy tốn O(n). q1 luôn xếp theo thứ tự ngăn xếp: đầu hàng là đỉnh.
    static class PushCostlyTwoQueues implements MyStack {
        private Queue<Integer> q1 = new ArrayDeque<>(), q2 = new ArrayDeque<>();
        private long moved = 0;
        public void push(int x) {
            q2.offer(x); // phần tử mới đứng đầu q2
            while (!q1.isEmpty()) { // xếp mọi phần tử cũ vào sau nó
                q2.offer(q1.poll());
                moved++;
            }
            Queue<Integer> t = q1; q1 = q2; q2 = t;
        }
        public int pop() { return q1.poll(); }
        public int top() { return q1.peek(); }
        public boolean empty() { return q1.isEmpty(); }
        public long moved() { return moved; }
    }

    // Cách 2: hai hàng đợi, lấy tốn O(n). push O(1); pop dời n − 1 phần tử sang q2, phần tử còn lại là đỉnh.
    static class PopCostlyTwoQueues implements MyStack {
        private Queue<Integer> q1 = new ArrayDeque<>(), q2 = new ArrayDeque<>();
        private int topValue = 0; // nhớ phần tử vào sau cùng để top() là O(1)
        private long moved = 0;
        public void push(int x) {
            q1.offer(x);
            topValue = x;
        }
        public int pop() {
            while (q1.size() > 1) {
                topValue = q1.poll(); // phần tử dời sau cùng sẽ là đỉnh mới
                q2.offer(topValue);
                moved++;
            }
            int x = q1.poll();
            Queue<Integer> t = q1; q1 = q2; q2 = t;
            return x;
        }
        public int top() { return topValue; }
        public boolean empty() { return q1.isEmpty(); }
        public long moved() { return moved; }
    }

    // Cách 3: một hàng đợi, xoay khi đẩy. Thêm x vào cuối rồi xoay size − 1 phần tử đứng trước nó ra sau.
    static class RotateOnPush implements MyStack {
        private final Queue<Integer> q = new ArrayDeque<>();
        private long moved = 0;
        public void push(int x) {
            q.offer(x);
            for (int i = q.size() - 1; i > 0; i--) {
                q.offer(q.poll());
                moved++;
            }
        }
        public int pop() { return q.poll(); }
        public int top() { return q.peek(); }
        public boolean empty() { return q.isEmpty(); }
        public long moved() { return moved; }
    }

    // Cách 4: một hàng đợi, xoay khi lấy. push O(1); pop xoay size − 1 phần tử ra sau rồi lấy đầu hàng.
    static class RotateOnPop implements MyStack {
        private final Queue<Integer> q = new ArrayDeque<>();
        private int topValue = 0;
        private long moved = 0;
        public void push(int x) {
            q.offer(x);
            topValue = x;
        }
        public int pop() {
            for (int i = q.size() - 1; i > 0; i--) {
                topValue = q.poll();
                q.offer(topValue);
                moved++;
            }
            return q.poll();
        }
        public int top() { return topValue; }
        public boolean empty() { return q.isEmpty(); }
        public long moved() { return moved; }
    }
    // END SOLUTION

    record Op(String name, int x) {}

    // Chạy dãy thao tác trên ngăn xếp mẫu để lấy đáp án. -1 cho push, 0/1 cho empty.
    static List<Integer> expected(List<Op> ops) {
        Deque<Integer> ref = new ArrayDeque<>();
        List<Integer> out = new ArrayList<>();
        for (Op op : ops) {
            switch (op.name()) {
                case "push" -> { ref.push(op.x()); out.add(-1); }
                case "pop" -> out.add(ref.pop());
                case "top" -> out.add(ref.peek());
                default -> out.add(ref.isEmpty() ? 1 : 0);
            }
        }
        return out;
    }

    static List<Integer> run(MyStack s, List<Op> ops) {
        List<Integer> out = new ArrayList<>();
        for (Op op : ops) {
            switch (op.name()) {
                case "push" -> { s.push(op.x()); out.add(-1); }
                case "pop" -> out.add(s.pop());
                case "top" -> out.add(s.top());
                default -> out.add(s.empty() ? 1 : 0);
            }
        }
        return out;
    }

    static long seed = 225;
    static int rand(int m) { seed = seed * 48271 % 2147483647; return (int) (seed % m); }

    // Dãy ngẫu nhiên hợp lệ: pop và top chỉ gọi khi ngăn xếp có phần tử, x trong [1, 9] như đề.
    static List<Op> randomOps(int length) {
        List<Op> ops = new ArrayList<>();
        int size = 0;
        for (int i = 0; i < length; i++) {
            int r = rand(10);
            if (size == 0 || r < 4) { ops.add(new Op("push", 1 + rand(9))); size++; }
            else if (r < 7) { ops.add(new Op("pop", 0)); size--; }
            else if (r < 9) ops.add(new Op("top", 0));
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
        cases.add(parse("push1 push2 top pop empty pop empty"));
        cases.add(parse("push3 push1 push4 push1 push5 top pop pop top pop pop pop empty"));
        cases.add(parse("push7 pop empty push8 push9 pop top push6 top"));
        for (int i = 0; i < 5; i++) cases.add(randomOps(2000));
        List<java.util.function.Supplier<MyStack>> makers = List.of(
            PushCostlyTwoQueues::new, PopCostlyTwoQueues::new, RotateOnPush::new, RotateOnPop::new);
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
