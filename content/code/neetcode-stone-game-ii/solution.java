// LeetCode 1140. Stone Game II: đệ quy trên trạng thái (i, M), nhớ kết quả, và bảng tính từ cuối.
// Chạy: java solution.java
import java.util.Arrays;

class Solution {
    // BEGIN SOLUTION
    // suffix[i] = tổng số đá từ đống i tới hết. Người đang đi ở vị trí i, khi đối thủ
    // chơi tối ưu, lấy được suffix[i] trừ đi phần tốt nhất mà đối thủ lấy từ chỗ còn lại.
    static int[] suffixSums(int[] piles) {
        int[] suffix = new int[piles.length + 1];
        for (int i = piles.length - 1; i >= 0; i--) suffix[i] = suffix[i + 1] + piles[i];
        return suffix;
    }

    // Cách 1, đệ quy thuần: thử mọi X từ 1 tới 2M, không nhớ gì. Số lần gọi tăng theo hàm mũ.
    static int naive(int[] suffix, int n, int i, int m) {
        if (i + 2 * m >= n) return suffix[i]; // lấy hết phần còn lại được thì lấy hết
        int res = 0;
        for (int x = 1; x <= 2 * m; x++) res = Math.max(res, suffix[i] - naive(suffix, n, i + x, Math.max(m, x)));
        return res;
    }

    static int stonesNaive(int[] piles) {
        return naive(suffixSums(piles), piles.length, 0, 1);
    }

    // Cách 2, đệ quy có nhớ: trạng thái (i, M) chỉ có n · n giá trị vì i + 2M ≥ n thì lấy hết được.
    // memo là int[][], 0 nghĩa là chưa tính (đáp án ở đây luôn ≥ 1).
    // O(n²) trạng thái, mỗi trạng thái thử tới 2M lựa chọn: O(n³) thời gian, O(n²) bộ nhớ.
    static int memoBest(int[] suffix, int[][] memo, int n, int i, int m) {
        if (i + 2 * m >= n) return suffix[i];
        if (memo[i][m] != 0) return memo[i][m];
        int res = 0;
        for (int x = 1; x <= 2 * m; x++) res = Math.max(res, suffix[i] - memoBest(suffix, memo, n, i + x, Math.max(m, x)));
        return memo[i][m] = res;
    }

    static int stonesMemo(int[] piles) {
        int n = piles.length;
        return memoBest(suffixSums(piles), new int[n][n + 1], n, 0, 1);
    }

    // Cách 3, bảng tính từ cuối: dp[i][m] chỉ cần các dp[j][·] với j > i, nên đi i từ n - 1 về 0.
    // Không đệ quy. O(n³) thời gian, O(n²) bộ nhớ.
    static int stonesTable(int[] piles) {
        int n = piles.length;
        int[] suffix = suffixSums(piles);
        int[][] dp = new int[n + 1][n + 1];
        for (int i = n - 1; i >= 0; i--) {
            for (int m = 1; m <= n; m++) {
                if (i + 2 * m >= n) {
                    dp[i][m] = suffix[i];
                    continue;
                }
                int res = 0;
                for (int x = 1; x <= 2 * m; x++) res = Math.max(res, suffix[i] - dp[i + x][Math.max(m, x)]);
                dp[i][m] = res;
            }
        }
        return dp[0][1];
    }

    // Cách 4, viết theo hiệu điểm: diff(i, M) = lợi thế của người đang đi so với đối thủ.
    // Alice lấy (tổng + hiệu) / 2. Hiệu có thể âm hoặc 0, nên "chưa tính" là Integer.MIN_VALUE.
    static int diff(int[] suffix, int[][] memo, int n, int i, int m) {
        if (i >= n) return 0;
        if (memo[i][m] != Integer.MIN_VALUE) return memo[i][m];
        int res = Integer.MIN_VALUE;
        for (int x = 1; x <= 2 * m && i + x <= n; x++) {
            res = Math.max(res, suffix[i] - suffix[i + x] - diff(suffix, memo, n, i + x, Math.max(m, x)));
        }
        return memo[i][m] = res;
    }

    static int stonesByDiff(int[] piles) {
        int n = piles.length;
        int[] suffix = suffixSums(piles);
        int[][] memo = new int[n][n + 1];
        for (int[] row : memo) Arrays.fill(row, Integer.MIN_VALUE);
        return (suffix[0] + diff(suffix, memo, n, 0, 1)) / 2;
    }
    // END SOLUTION

    static int ok = 0, total = 0;
    static long seed = 1140;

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
        return p;
    }

    public static void main(String[] args) {
        // Ca viết tay: số đá Alice lấy được, tính bằng tay. {3, 1}: M = 1 cho phép lấy tới 2 đống.
        int[][] hand = {{1}, {3, 1}, {1, 2, 3}, {10, 1, 1, 10}, {4, 6, 2, 8, 5}};
        int[] want = {1, 4, 3, 20, 14};
        for (int k = 0; k < hand.length; k++) {
            int[] p = hand[k];
            check(stonesNaive(p) == want[k] && stonesMemo(p) == want[k] && stonesTable(p) == want[k] && stonesByDiff(p) == want[k]);
        }
        // Ca ngẫu nhiên nhỏ: bốn cách phải cùng kết quả.
        for (int round = 0; round < 10; round++) {
            boolean good = true;
            for (int t = 0; t < 100; t++) {
                int[] p = randomPiles(1 + rand(12), 50);
                int a = stonesNaive(p);
                if (a != stonesMemo(p) || a != stonesTable(p) || a != stonesByDiff(p)) good = false;
            }
            check(good);
        }
        // Ca ngẫu nhiên lớn, tới 100 đống và 10^4 đá mỗi đống: ba cách có nhớ.
        for (int round = 0; round < 4; round++) {
            boolean good = true;
            for (int t = 0; t < 10; t++) {
                int[] p = randomPiles(1 + rand(100), 10000);
                int a = stonesMemo(p);
                if (a != stonesTable(p) || a != stonesByDiff(p)) good = false;
            }
            check(good);
        }
        // Ba ca cuối: đệ quy thuần với đệ quy có nhớ trên 14, 16, 18 đống.
        for (int n : new int[] {14, 16, 18}) {
            int[] p = randomPiles(n, 10000);
            check(stonesNaive(p) == stonesMemo(p));
        }
        System.out.println(ok + "/" + total + " ca đúng");
    }
}
