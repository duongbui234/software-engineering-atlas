import java.util.*;

public class solution {
    // Cách 1: ba lô không giới hạn, tìm số món ít nhất. best[i] = 1 + min(best[i - k²]).
    static int numSquaresDp(int n) {
        int[] best = new int[n + 1];
        for (int i = 1; i <= n; i++) {
            best[i] = Integer.MAX_VALUE;
            for (int k = 1; k * k <= i; k++) best[i] = Math.min(best[i], best[i - k * k] + 1);
        }
        return best[n];
    }

    // Cách 2: BFS trên phần còn thiếu. Tầng thứ d là các số còn lại sau d số chính phương.
    static int numSquaresBfs(int n) {
        boolean[] seen = new boolean[n + 1];
        seen[n] = true;
        ArrayDeque<Integer> level = new ArrayDeque<>(List.of(n));
        for (int depth = 1; ; depth++) {
            ArrayDeque<Integer> next = new ArrayDeque<>();
            for (int rest : level) {
                for (int k = 1; k * k <= rest; k++) {
                    int left = rest - k * k;
                    if (left == 0) return depth;
                    if (!seen[left]) {
                        seen[left] = true;
                        next.add(left);
                    }
                }
            }
            level = next;
        }
    }

    // Cách 3: toán. Lagrange: mọi số là tổng tối đa 4 số chính phương.
    // Legendre: cần đúng 4 khi và chỉ khi n = 4^a (8b + 7).
    static boolean isSquare(int x) {
        int r = (int) Math.sqrt(x);
        return r * r == x;
    }

    static int numSquaresMath(int n) {
        if (isSquare(n)) return 1;
        int m = n;
        while (m % 4 == 0) m /= 4;
        if (m % 8 == 7) return 4;
        for (int k = 1; k * k <= n; k++) if (isSquare(n - k * k)) return 2;
        return 3;
    }

    public static void main(String[] args) {
        int[][] cases = {{1, 1}, {2, 2}, {3, 3}, {4, 1}, {7, 4}, {12, 3}, {13, 2},
            {43, 3}, {9999, 4}, {10000, 1}, {9975, 4}, {7168, 4}};
        int ok = 0;
        for (int[] c : cases) {
            if (numSquaresDp(c[0]) == c[1] && numSquaresBfs(c[0]) == c[1] && numSquaresMath(c[0]) == c[1]) ok++;
            else System.out.println("sai: " + c[0]);
        }
        // Ca cuối: cách toán khớp với một bảng DP dùng chung cho mọi n từ 1 đến 10 000.
        int[] table = new int[10001];
        for (int i = 1; i <= 10000; i++) {
            table[i] = Integer.MAX_VALUE;
            for (int k = 1; k * k <= i; k++) table[i] = Math.min(table[i], table[i - k * k] + 1);
        }
        boolean all = true;
        for (int n = 1; n <= 10000; n++) if (numSquaresMath(n) != table[n]) all = false;
        if (all) ok++;
        System.out.println(ok + "/" + (cases.length + 1) + " ca đúng");
    }
}
