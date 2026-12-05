// LeetCode 1137: N-th Tribonacci Number. Chạy: java solution.java
import java.util.HashMap;
import java.util.Map;

public class solution {
    // BEGIN SOLUTION
    // Cách 1: vét cạn, gọi thẳng theo công thức. Số lời gọi tăng theo cấp số mũ.
    static int bruteForce(int n) {
        if (n == 0) return 0;
        if (n <= 2) return 1;
        return bruteForce(n - 1) + bruteForce(n - 2) + bruteForce(n - 3);
    }

    // Cách 2: memoization, mỗi n chỉ tính một lần.
    static int memoized(int n, Map<Integer, Integer> memo) {
        if (n == 0) return 0;
        if (n <= 2) return 1;
        Integer saved = memo.get(n);
        if (saved != null) return saved;
        int answer = memoized(n - 1, memo) + memoized(n - 2, memo) + memoized(n - 3, memo);
        memo.put(n, answer);
        return answer;
    }

    // Cách 3: điền bảng từ dưới lên.
    static int tabulated(int n) {
        int[] t = new int[Math.max(3, n + 1)];
        t[1] = t[2] = 1;
        for (int i = 3; i <= n; i++) t[i] = t[i - 1] + t[i - 2] + t[i - 3];
        return t[n];
    }

    // Cách 4: giữ ba số gần nhất. O(n) thời gian, O(1) bộ nhớ.
    static int tribonacci(int n) {
        if (n == 0) return 0;
        int a = 0, b = 1, c = 1; // T(i-3), T(i-2), T(i-1) trước lượt i
        for (int i = 3; i <= n; i++) {
            int next = a + b + c; // tính trước, rồi mới dịch cửa sổ
            a = b;
            b = c;
            c = next;
        }
        return c;
    }
    // END SOLUTION

    // ---- kiểm tra
    public static void main(String[] args) {
        int[][] cases = {{0, 0}, {1, 1}, {2, 1}, {4, 4}, {25, 1389537}, {37, 2082876103}};
        int ok = 0;
        for (int[] cs : cases) {
            int n = cs[0], expected = cs[1];
            boolean good = memoized(n, new HashMap<>()) == expected && tabulated(n) == expected && tribonacci(n) == expected;
            if (n <= 25 && bruteForce(n) != expected) good = false;
            if (good) ok++;
            else System.out.println("sai ở n=" + n);
        }
        // Ca 7: mọi cách khớp nhau trên toàn bộ miền 0..37 (vét cạn tới 25).
        boolean agree = true;
        for (int n = 0; n <= 37; n++) {
            int r = tribonacci(n);
            if (memoized(n, new HashMap<>()) != r || tabulated(n) != r || (n <= 25 && bruteForce(n) != r)) agree = false;
        }
        if (agree) ok++;
        System.out.println(ok + "/" + (cases.length + 1) + " ca đúng");
    }
}
