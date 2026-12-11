// Ga DP-08: DP trò chơi. Hai người chơi tối ưu, mình lưu HIỆU ĐIỂM (người đang đi trừ đối thủ)
// thay vì điểm của từng người, nên mỗi trạng thái chỉ cần một con số.
import java.util.HashMap;
import java.util.Map;

class Station {
    // 1406. Stone Game III (bài neo): mỗi lượt lấy 1, 2 hoặc 3 đống đầu dãy còn lại.
    // diff[i] = hiệu điểm tốt nhất mà người đang đi đạt được trên phần dãy từ i tới hết.
    static String stoneGameIII(int[] values) {
        int n = values.length;
        int[] diff = new int[n + 1]; // diff[n] = 0: hết đá, hòa
        for (int i = n - 1; i >= 0; i--) {
            int best = Integer.MIN_VALUE;
            int taken = 0;
            for (int k = 1; k <= 3 && i + k <= n; k++) {
                taken += values[i + k - 1];
                // mình lấy `taken`, rồi đổi vai: đối thủ đạt hiệu diff[i + k] trên phần còn lại
                best = Math.max(best, taken - diff[i + k]);
            }
            diff[i] = best;
        }
        if (diff[0] > 0) return "Alice";
        if (diff[0] < 0) return "Bob";
        return "Tie";
    }

    // 877. Stone Game: lấy một đống ở đầu hoặc ở cuối. Số đống chẵn, tổng lẻ.
    // Bảng khoảng: d[l][r] = hiệu điểm tốt nhất của người đang đi trên đoạn l..r.
    static int stoneGameDiff(int[] piles) {
        int n = piles.length;
        int[][] d = new int[n][n];
        for (int i = 0; i < n; i++) d[i][i] = piles[i];
        for (int len = 2; len <= n; len++) {
            for (int l = 0; l + len - 1 < n; l++) {
                int r = l + len - 1;
                d[l][r] = Math.max(piles[l] - d[l + 1][r], piles[r] - d[l][r - 1]);
            }
        }
        return d[0][n - 1];
    }

    // Chiến lược chẵn lẻ: người đi trước luôn lấy được mọi đống chỉ số chẵn, hoặc mọi đống chỉ số lẻ.
    // Tổng lẻ nên hai nhóm không bằng nhau, người đi trước chọn nhóm lớn hơn và luôn thắng.
    static boolean stoneGame(int[] piles) {
        return true;
    }

    // 1140. Stone Game II: trạng thái (i, M), được lấy X đống đầu với 1 ≤ X ≤ 2M, rồi M = max(M, X).
    // best(i, M) = số đá nhiều nhất người đang đi lấy được từ phần còn lại = suffix[i] − phần đối thủ lấy.
    static int stoneGameII(int[] piles) {
        int n = piles.length;
        int[] suffix = new int[n + 1];
        for (int i = n - 1; i >= 0; i--) suffix[i] = suffix[i + 1] + piles[i];
        Integer[][] memo = new Integer[n + 1][n + 1];
        return bestII(0, 1, suffix, memo, n);
    }

    static int bestII(int i, int m, int[] suffix, Integer[][] memo, int n) {
        if (i + 2 * m >= n) return suffix[i]; // lấy được hết phần còn lại
        if (memo[i][m] != null) return memo[i][m];
        int res = 0;
        for (int x = 1; x <= 2 * m; x++) {
            res = Math.max(res, suffix[i] - bestII(i + x, Math.max(m, x), suffix, memo, n));
        }
        memo[i][m] = res;
        return res;
    }

    // ---------- Đáp án mẫu: minimax đầy đủ, không nhớ gì, tính điểm của từng người ----------

    static int[] bruteIII(int[] values, int i) {
        if (i == values.length) return new int[] {0, 0};
        int[] best = null;
        int taken = 0;
        for (int k = 1; k <= 3 && i + k <= values.length; k++) {
            taken += values[i + k - 1];
            int[] opp = bruteIII(values, i + k);
            int me = taken + opp[1], other = opp[0];
            if (best == null || me - other > best[0] - best[1]) best = new int[] {me, other};
        }
        return best;
    }

    static int bruteI(int[] piles, int l, int r) {
        if (l > r) return 0;
        return Math.max(piles[l] - bruteI(piles, l + 1, r), piles[r] - bruteI(piles, l, r - 1));
    }

    static int[] bruteII(int[] piles, int i, int m) {
        if (i == piles.length) return new int[] {0, 0};
        int[] best = {-1, 0};
        int taken = 0;
        for (int x = 1; x <= 2 * m && i + x <= piles.length; x++) {
            taken += piles[i + x - 1];
            int[] opp = bruteII(piles, i + x, Math.max(m, x));
            if (taken + opp[1] > best[0]) best = new int[] {taken + opp[1], opp[0]};
        }
        return best;
    }

    // ---------- Đếm số lời gọi: đệ quy trơn so với có nhớ ----------

    static long calls = 0;

    static int plainIII(int[] values, int i) {
        calls++;
        if (i == values.length) return 0;
        int best = Integer.MIN_VALUE;
        int taken = 0;
        for (int k = 1; k <= 3 && i + k <= values.length; k++) {
            taken += values[i + k - 1];
            best = Math.max(best, taken - plainIII(values, i + k));
        }
        return best;
    }

    static int memoIII(int[] values, int i, Map<Integer, Integer> memo) {
        calls++;
        if (i == values.length) return 0;
        Integer hit = memo.get(i);
        if (hit != null) return hit;
        int best = Integer.MIN_VALUE;
        int taken = 0;
        for (int k = 1; k <= 3 && i + k <= values.length; k++) {
            taken += values[i + k - 1];
            best = Math.max(best, taken - memoIII(values, i + k, memo));
        }
        memo.put(i, best);
        return best;
    }

    // ---------- Bộ sinh số giả ngẫu nhiên cố định (giống nhau ở mọi ngôn ngữ) ----------

    static long seed = 12345;

    static int rnd(int mod) {
        seed = (seed * 48271) % 2147483647L; // Park–Miller
        return (int) (seed % mod);
    }

    static int ok = 0, total = 0;

    static void check(boolean cond, String label) {
        total++;
        if (cond) ok++;
        else System.out.println("SAI: " + label);
    }

    public static void main(String[] args) {
        // Ca viết tay
        check(stoneGameIII(new int[] {4, -2, 7, 1}).equals("Alice"), "III [4,-2,7,1]");
        check(stoneGameIII(new int[] {1, 2, 3, 7}).equals("Bob"), "III [1,2,3,7]");
        check(stoneGameIII(new int[] {-1, -2, -3}).equals("Tie"), "III [-1,-2,-3]");
        check(stoneGameIII(new int[] {-3}).equals("Bob"), "III [-3]");
        check(stoneGameIII(new int[] {6, 1, 1, 1, -9, 8}).equals("Alice"), "III [6,1,1,1,-9,8]");
        check(stoneGame(new int[] {3, 9, 1, 2}) && stoneGameDiff(new int[] {3, 9, 1, 2}) > 0, "I [3,9,1,2]");
        check(stoneGameDiff(new int[] {8, 1, 1, 7}) == 1, "I diff [8,1,1,7]");
        check(stoneGameII(new int[] {5, 3, 4, 8, 2}) == 15, "II [5,3,4,8,2]");
        check(stoneGameII(new int[] {7}) == 7, "II [7]");
        check(stoneGameII(new int[] {1, 1, 100}) == 2, "II [1,1,100]");

        // Ca ngẫu nhiên: so với minimax đầy đủ
        for (int round = 0; round < 4; round++) {
            boolean good = true;
            for (int t = 0; t < 200; t++) {
                int n = 1 + rnd(12);
                int[] v = new int[n];
                for (int i = 0; i < n; i++) v[i] = rnd(21) - 10;
                int[] ab = bruteIII(v, 0);
                String want = ab[0] > ab[1] ? "Alice" : ab[0] < ab[1] ? "Bob" : "Tie";
                if (!stoneGameIII(v).equals(want)) good = false;
            }
            check(good, "III ngẫu nhiên lượt " + round);
        }
        for (int round = 0; round < 4; round++) {
            boolean good = true;
            for (int t = 0; t < 200; t++) {
                int n = 2 * (1 + rnd(6));
                int[] p = new int[n];
                int sum = 0;
                for (int i = 0; i < n; i++) {
                    p[i] = 1 + rnd(20);
                    sum += p[i];
                }
                if (stoneGameDiff(p) != bruteI(p, 0, n - 1)) good = false;
                if (sum % 2 == 1 && stoneGameDiff(p) <= 0) good = false; // tổng lẻ thì người đi trước thắng
            }
            check(good, "I ngẫu nhiên lượt " + round);
        }
        for (int round = 0; round < 4; round++) {
            boolean good = true;
            for (int t = 0; t < 200; t++) {
                int n = 1 + rnd(12);
                int[] p = new int[n];
                for (int i = 0; i < n; i++) p[i] = 1 + rnd(30);
                if (stoneGameII(p) != bruteII(p, 0, 1)[0]) good = false;
            }
            check(good, "II ngẫu nhiên lượt " + round);
        }

        // Đếm lời gọi trên 24 đống
        int[] big = new int[24];
        for (int i = 0; i < 24; i++) big[i] = (i * 7) % 11 - 5;
        calls = 0;
        int plainAns = plainIII(big, 0);
        long plainCalls = calls;
        calls = 0;
        int memoAns = memoIII(big, 0, new HashMap<>());
        long memoCalls = calls;
        check(plainAns == memoAns, "đệ quy trơn và có nhớ cùng kết quả");
        System.out.println("24 đống, Stone Game III: đệ quy trơn " + plainCalls + " lời gọi, có nhớ " + memoCalls + " lời gọi");

        System.out.println(ok + "/" + total + " ca đúng");
    }
}
