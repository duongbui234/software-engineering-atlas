// LeetCode 1406: Stone Game III. Chạy: java solution.java
import java.util.*;
import java.util.function.BooleanSupplier;

public class solution {
    // BEGIN SOLUTION
    // Hiệu điểm khi còn các viên từ i trở đi: điểm người sắp đi trừ điểm đối thủ, cả hai chơi tối ưu.
    // Tổng tuyệt đối tối đa 5·10⁴ · 1000 = 5·10⁷, vừa trong int.

    // Cách 1, minimax đầy đủ, không nhớ gì: thử lấy 1, 2 hoặc 3 viên rồi đổi vai. O(3^n).
    static int diffBrute(int[] v, int i) {
        if (i >= v.length) return 0;
        int best = Integer.MIN_VALUE; // phải là âm vô cùng: có thể mọi lựa chọn đều âm
        int taken = 0;
        for (int k = 0; k < 3 && i + k < v.length; k++) {
            taken += v[i + k];
            best = Math.max(best, taken - diffBrute(v, i + k + 1));
        }
        return best;
    }

    // Cách 2, đệ quy có nhớ: mỗi i chỉ tính một lần. O(n) thời gian, O(n) bộ nhớ và độ sâu đệ quy n.
    static int diffMemo(int[] v) {
        Integer[] memo = new Integer[v.length]; // null nghĩa là chưa tính
        return memoFrom(v, 0, memo);
    }

    static int memoFrom(int[] v, int i, Integer[] memo) {
        if (i >= v.length) return 0;
        if (memo[i] != null) return memo[i];
        int best = Integer.MIN_VALUE;
        int taken = 0;
        for (int k = 0; k < 3 && i + k < v.length; k++) {
            taken += v[i + k];
            best = Math.max(best, taken - memoFrom(v, i + k + 1, memo));
        }
        memo[i] = best;
        return best;
    }

    // Cách 3, lập bảng từ cuối lên: dp[i] chỉ cần dp[i + 1..i + 3]. O(n) thời gian, O(n) bộ nhớ.
    static int diffTable(int[] v) {
        int n = v.length;
        int[] dp = new int[n + 1]; // dp[n] = 0: hết đá, hiệu điểm 0
        for (int i = n - 1; i >= 0; i--) {
            int best = Integer.MIN_VALUE;
            int taken = 0;
            for (int k = 0; k < 3 && i + k < n; k++) {
                taken += v[i + k];
                best = Math.max(best, taken - dp[i + k + 1]);
            }
            dp[i] = best;
        }
        return dp[0];
    }

    // Cách 4, chỉ giữ 4 ô: dp[i] nằm ở ô i % 4. O(n) thời gian, O(1) bộ nhớ.
    static int diffRolling(int[] v) {
        int n = v.length;
        int[] dp = new int[4];
        for (int i = n - 1; i >= 0; i--) {
            int best = Integer.MIN_VALUE;
            int taken = 0;
            for (int k = 0; k < 3 && i + k < n; k++) {
                taken += v[i + k];
                best = Math.max(best, taken - dp[(i + k + 1) % 4]);
            }
            dp[i % 4] = best;
        }
        return dp[0];
    }

    static String stoneGameIII(int[] stoneValue) {
        int d = diffRolling(stoneValue);
        return d > 0 ? "Alice" : d < 0 ? "Bob" : "Tie";
    }
    // END SOLUTION

    // Đáp án mẫu viết theo kiểu khác hẳn: theo dõi điểm thật của Alice.
    // Alice chọn để điểm mình lớn nhất, Bob chọn để điểm Alice nhỏ nhất (tổng điểm cố định).
    static int aliceScore(int[] v, int i, boolean aliceTurn) {
        if (i >= v.length) return 0;
        int best = aliceTurn ? Integer.MIN_VALUE : Integer.MAX_VALUE;
        int taken = 0;
        for (int k = 0; k < 3 && i + k < v.length; k++) {
            taken += v[i + k];
            int rest = aliceScore(v, i + k + 1, !aliceTurn);
            best = aliceTurn ? Math.max(best, taken + rest) : Math.min(best, rest);
        }
        return best;
    }

    static int referenceDiff(int[] v) {
        int total = Arrays.stream(v).sum();
        int a = aliceScore(v, 0, true);
        return a - (total - a);
    }

    // Hai bản sai để thấy bẫy.
    static int diffZeroInit(int[] v) {
        int n = v.length;
        int[] dp = new int[n + 1];
        for (int i = n - 1; i >= 0; i--) {
            int best = 0; // SAI: bỏ qua trường hợp mọi lựa chọn đều âm
            int taken = 0;
            for (int k = 0; k < 3 && i + k < n; k++) {
                taken += v[i + k];
                best = Math.max(best, taken - dp[i + k + 1]);
            }
            dp[i] = best;
        }
        return dp[0];
    }

    static int diffGreedy(int[] v) {
        // SAI: mỗi lượt lấy phần đầu (1 tới 3 viên) có tổng lớn nhất, không nhìn trước.
        int i = 0, turn = 1, diff = 0;
        while (i < v.length) {
            int bestK = 0, bestSum = Integer.MIN_VALUE, s = 0;
            for (int k = 0; k < 3 && i + k < v.length; k++) {
                s += v[i + k];
                if (s > bestSum) { bestSum = s; bestK = k + 1; }
            }
            diff += turn * bestSum;
            turn = -turn;
            i += bestK;
        }
        return diff;
    }

    static String label(int d) { return d > 0 ? "Alice" : d < 0 ? "Bob" : "Tie"; }

    static long seed = 1406;
    static double rand() {
        seed = (seed * 1103515245L + 12345L) % 2147483648L;
        return seed / 2147483648.0;
    }
    static int[] randomStones(int n, int lo, int hi) {
        int[] v = new int[n];
        for (int i = 0; i < n; i++) v[i] = lo + (int) Math.floor(rand() * (hi - lo + 1));
        return v;
    }

    public static void main(String[] args) {
        List<String> names = new ArrayList<>();
        List<BooleanSupplier> runs = new ArrayList<>();
        Object[][] hand = {
            {new int[]{5}, "Alice"},
            {new int[]{-2}, "Bob"},
            {new int[]{0}, "Tie"},
            {new int[]{1, 1, 1, 9}, "Bob"},
            {new int[]{2, -10, 5}, "Alice"},
            {new int[]{-1, -2, -3}, "Tie"},
        };
        for (Object[] h : hand) {
            int[] v = (int[]) h[0];
            String want = (String) h[1];
            names.add(Arrays.toString(v));
            runs.add(() -> {
                int[] ds = {diffBrute(v, 0), diffMemo(v), diffTable(v), diffRolling(v), referenceDiff(v)};
                for (int d : ds) if (d != ds[0]) return false;
                return stoneGameIII(v).equals(want);
            });
        }
        for (int r = 0; r < 12; r++) {
            names.add("ngẫu nhiên " + r);
            runs.add(() -> {
                for (int t = 0; t < 300; t++) {
                    int[] v = randomStones(1 + (int) Math.floor(rand() * 12), -5, 5);
                    int want = referenceDiff(v);
                    if (diffBrute(v, 0) != want || diffMemo(v) != want || diffTable(v) != want || diffRolling(v) != want) return false;
                    if (!stoneGameIII(v).equals(label(want))) return false;
                }
                return true;
            });
        }
        names.add("n = 50000");
        runs.add(() -> {
            int[] v = randomStones(50000, -1000, 1000);
            return diffTable(v) == diffRolling(v);
        });

        System.out.println("khởi tạo best = 0 với [-2]: " + label(diffZeroInit(new int[]{-2})) + " (đúng là " + label(diffTable(new int[]{-2})) + ")");
        int[] greedyCase = {-3, 4, -2, -3};
        System.out.println("tham lam với " + Arrays.toString(greedyCase) + ": " + label(diffGreedy(greedyCase)) + " (đúng là " + label(diffTable(greedyCase)) + ")");
        try {
            diffMemo(randomStones(50000, -1000, 1000));
            System.out.println("n=50000: đệ quy có nhớ chạy xong");
        } catch (StackOverflowError e) {
            System.out.println("n=50000: đệ quy có nhớ lỗi StackOverflowError");
        }

        int ok = 0;
        for (int i = 0; i < runs.size(); i++) {
            if (runs.get(i).getAsBoolean()) ok++;
            else System.out.println("SAI: " + names.get(i));
        }
        System.out.println(ok + "/" + runs.size() + " ca đúng");
    }
}
