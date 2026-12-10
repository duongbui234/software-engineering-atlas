// LeetCode 895: Maximum Frequency Stack. Chạy: java solution.java
import java.util.*;
import java.util.function.Supplier;

public class solution {
    static final int P = -1; // một lần pop (giá trị thật luôn ≥ 0)
    static long seed = 895;

    static int rnd(int n) {
        seed = (seed * 1103515245L + 12345) & 0xFFFFFFFFL;
        return (int) ((seed >>> 8) % n);
    }

    // Đáp án mẫu: đếm lại từ đầu mỗi lần pop, viết thẳng theo định nghĩa.
    static List<Integer> reference(int[] ops) {
        List<Integer> items = new ArrayList<>(), out = new ArrayList<>();
        for (int op : ops) {
            if (op != P) { items.add(op); continue; }
            Map<Integer, Integer> cnt = new HashMap<>();
            for (int v : items) cnt.merge(v, 1, Integer::sum);
            int best = -1;
            for (int i = items.size() - 1; i >= 0; i--) {
                if (best < 0 || cnt.get(items.get(i)) > cnt.get(items.get(best))) best = i;
            }
            out.add(items.remove(best));
        }
        return out;
    }

    static List<Integer> run(Supplier<FS> make, int[] ops) {
        FS s = make.get();
        List<Integer> out = new ArrayList<>();
        for (int op : ops) {
            if (op == P) out.add(s.pop());
            else s.push(op);
        }
        return out;
    }

    public static void main(String[] args) {
        List<Supplier<FS>> makers = List.of(ScanFreqStack::new, HeapFreqStack::new, FreqStack::new);
        int[][][] hand = {
            {{4, 7, 4, 9, 7, 4, P, P, P, P, P, P}, {4, 7, 4, 9, 7, 4}},
            {{1, 1, P, 2, P, P}, {1, 2, 1}},
            {{5, 5, 5, P, P, P}, {5, 5, 5}},
            {{0, 1_000_000_000, 0, P, P, P}, {0, 1_000_000_000, 0}},
        };
        int ok = 0, total = 0;
        for (int[][] c : hand) {
            total++;
            List<Integer> want = Arrays.stream(c[1]).boxed().toList();
            if (makers.stream().allMatch(mk -> run(mk, c[0]).equals(want))) ok++;
            else System.out.println("sai ở ca viết tay " + total);
        }
        for (int t = 0; t < 10; t++) {
            int[] ops = new int[2000];
            int size = 0;
            for (int i = 0; i < ops.length; i++) {
                if (size > 0 && rnd(10) < 4) { ops[i] = P; size--; }
                else { ops[i] = rnd(6); size++; }
            }
            List<Integer> want = reference(ops);
            total++;
            if (makers.stream().allMatch(mk -> run(mk, ops).equals(want))) ok++;
            else System.out.println("sai ở ca ngẫu nhiên " + t);
        }
        System.out.println(ok + "/" + total + " ca đúng");
    }
}

// BEGIN SOLUTION
// Mỗi lớp có push(val) và pop() như đề: pop lấy ra giá trị xuất hiện nhiều nhất,
// hòa thì lấy giá trị được đẩy vào gần đây nhất.
interface FS { void push(int val); int pop(); }

// Cách 1: giữ nguyên ngăn xếp và bảng đếm, pop quét từ đỉnh xuống. O(n) mỗi pop.
class ScanFreqStack implements FS {
    private final ArrayList<Integer> items = new ArrayList<>();
    private final HashMap<Integer, Integer> count = new HashMap<>();
    public void push(int val) {
        items.add(val);
        count.merge(val, 1, Integer::sum);
    }
    public int pop() {
        int maxF = 0;
        for (int c : count.values()) maxF = Math.max(maxF, c);
        // phần tử gần đỉnh nhất có tần suất maxF chính là đáp án
        int i = items.size() - 1;
        while (count.get(items.get(i)) != maxF) i--; // get trả Integer, so với int nên tự mở hộp
        int val = items.remove(i); // remove(int index): dời mọi phần tử phía sau, O(n)
        if (count.merge(val, -1, Integer::sum) == 0) count.remove(val);
        return val;
    }
}

// Cách 2: heap lớn nhất theo (tần suất lúc đẩy, thứ tự đẩy). O(log n) mỗi thao tác.
class HeapFreqStack implements FS {
    // mỗi phần tử: {tần suất, thứ tự đẩy, giá trị}
    private final PriorityQueue<int[]> heap = new PriorityQueue<>(
        (a, b) -> a[0] != b[0] ? Integer.compare(b[0], a[0]) : Integer.compare(b[1], a[1]));
    private final HashMap<Integer, Integer> count = new HashMap<>();
    private int seq = 0;
    public void push(int val) {
        int f = count.merge(val, 1, Integer::sum);
        heap.add(new int[] {f, seq++, val});
    }
    public int pop() {
        int[] top = heap.poll();
        count.put(top[2], top[0] - 1); // bản sao ở tần suất thấp hơn vẫn nằm trong heap
        return top[2];
    }
}

// Cách 3: một ngăn xếp cho mỗi tần suất. O(1) mỗi thao tác.
// Giá trị có tần suất f nằm trong cả f ngăn xếp 1, 2, …, f.
class FreqStack implements FS {
    private final HashMap<Integer, Integer> freq = new HashMap<>();
    // group.get(f): các giá trị lúc chạm tần suất f, theo thứ tự đẩy
    private final ArrayList<ArrayDeque<Integer>> group = new ArrayList<>(List.of(new ArrayDeque<>()));
    private int maxFreq = 0;
    public void push(int val) {
        int f = freq.merge(val, 1, Integer::sum);
        if (f > maxFreq) {
            maxFreq = f;
            group.add(new ArrayDeque<>());
        }
        group.get(f).push(val);
    }
    public int pop() {
        ArrayDeque<Integer> top = group.get(maxFreq);
        int val = top.pop();
        freq.merge(val, -1, Integer::sum);
        // val vẫn còn một bản ở group[maxFreq - 1], nên maxFreq chỉ cần giảm 1
        if (top.isEmpty()) group.remove(maxFreq--);
        return val;
    }
}
// END SOLUTION
