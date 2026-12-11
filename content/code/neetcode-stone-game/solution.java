// LeetCode 877. Stone Game: ba cách tính hiệu điểm, cộng lập luận chẵn lẻ.
// Chạy: java solution.java
import java.util.Arrays;

class Solution {
    // BEGIN SOLUTION
    // Cách 1, minimax thuần: thử cả hai đầu ở mọi lượt, không nhớ gì. O(2^n).
    // Hàm trả về hiệu điểm của người đang đi trên đoạn piles[l..r].
    static int diffNaive(int[] piles, int l, int r) {
        if (l > r) return 0;
        int takeLeft = piles[l] - diffNaive(piles, l + 1, r);
        int takeRight = piles[r] - diffNaive(piles, l, r - 1);
        return Math.max(takeLeft, takeRight);
    }

    // Cách 2, DP khoảng: dp[l][r] là hiệu điểm của người đi trước trên đoạn [l, r].
    // Đoạn ngắn tính trước, đoạn dài dùng lại. O(n²) thời gian, O(n²) bộ nhớ.
    static int diffTable(int[] piles) {
        int n = piles.length;
        int[][] dp = new int[n][n];
        for (int i = 0; i < n; i++) dp[i][i] = piles[i];
        for (int len = 2; len <= n; len++) {
            for (int l = 0; l + len - 1 < n; l++) {
                int r = l + len - 1;
                dp[l][r] = Math.max(piles[l] - dp[l + 1][r], piles[r] - dp[l][r - 1]);
            }
        }
        return dp[0][n - 1];
    }

    // Cách 3, cùng công thức nhưng một hàng: khi xét độ dài len,
    // dp[l] đang giữ đáp án cho đoạn [l, l + len - 2] và dp[l + 1] cho [l + 1, l + len - 1].
    // O(n²) thời gian, O(n) bộ nhớ.
    static int diffRow(int[] piles) {
        int n = piles.length;
        int[] dp = piles.clone();
        for (int len = 2; len <= n; len++) {
            for (int l = 0; l + len - 1 < n; l++) {
                int r = l + len - 1;
                dp[l] = Math.max(piles[l] - dp[l + 1], piles[r] - dp[l]);
            }
        }
        return dp[0];
    }

    // Cách 4, chẵn lẻ: số đống chẵn và tổng lẻ thì người đi trước luôn thắng. O(1).
    static boolean stoneGame(int[] piles) {
        return true;
    }
    // END SOLUTION

    static int ok = 0, total = 0;
    static long seed = 877;

    static void check(boolean cond) {
        total++;
        if (cond) ok++;
    }

    static int rand(int k) {
        seed = seed * 48271 % 2147483647; // Park–Miller
        return (int) (seed % k);
    }

    static int[] randomPiles(int n, int maxV) {
        int[] p = new int[n];
        for (int i = 0; i < n; i++) p[i] = 1 + rand(maxV);
        if (Arrays.stream(p).sum() % 2 == 0) p[rand(n)]++; // ép tổng lẻ
        return p;
    }

    public static void main(String[] args) {
        // Ca viết tay: hiệu điểm mong đợi tính bằng tay.
        int[][] hand = {{1, 2}, {3, 7, 2, 4}, {2, 9, 4, 3}, {3, 3}, {1, 5, 1}};
        int[] want = {1, 6, 6, 0, -3}; // {3,3}: tổng chẵn, hòa; {1,5,1}: số đống lẻ, người đi trước thua
        for (int i = 0; i < hand.length; i++) {
            int[] p = hand[i];
            check(diffNaive(p, 0, p.length - 1) == want[i] && diffTable(p) == want[i] && diffRow(p) == want[i]);
        }
        // Ca ngẫu nhiên nhỏ: so ba cách với nhau, và kiểm hiệu điểm > 0 khi đúng điều kiện đề.
        for (int round = 0; round < 10; round++) {
            boolean good = true;
            for (int t = 0; t < 100; t++) {
                int n = 2 * (1 + rand(7));
                int[] p = randomPiles(n, 20);
                int d = diffNaive(p, 0, n - 1);
                if (d != diffTable(p) || d != diffRow(p) || (d > 0) != stoneGame(p)) good = false;
            }
            check(good);
        }
        // Ca ngẫu nhiên lớn, tới 500 đống: chỉ so hai bản DP.
        for (int round = 0; round < 4; round++) {
            boolean good = true;
            for (int t = 0; t < 20; t++) {
                int n = 2 * (1 + rand(250));
                int[] p = randomPiles(n, 500);
                int d = diffTable(p);
                if (d != diffRow(p) || d <= 0) good = false;
            }
            check(good);
        }
        // Ba ca cuối: minimax thuần với DP một hàng trên 10, 12, 14 đống.
        for (int n : new int[] {10, 12, 14}) {
            int[] p = randomPiles(n, 500);
            check(diffNaive(p, 0, n - 1) == diffRow(p));
        }
        System.out.println(ok + "/" + total + " ca đúng");
    }
}
