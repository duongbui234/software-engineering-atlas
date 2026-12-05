// LeetCode 64. Minimum Path Sum: tổng nhỏ nhất từ góc trên trái tới góc dưới phải.
import java.util.Arrays;

class Solution {
    // ---- lời giải
    static int minMemo(int[][] grid) {
        int[] cache = new int[grid.length * grid[0].length];
        Arrays.fill(cache, -1);
        return cost(grid, 0, 0, cache);
    }

    static int cost(int[][] grid, int r, int c, int[] cache) {
        int m = grid.length, n = grid[0].length;
        if (r == m - 1 && c == n - 1) return grid[r][c];
        if (cache[r * n + c] >= 0) return cache[r * n + c];
        int best = Integer.MAX_VALUE;
        if (r + 1 < m) best = Math.min(best, cost(grid, r + 1, c, cache));
        if (c + 1 < n) best = Math.min(best, cost(grid, r, c + 1, cache));
        return cache[r * n + c] = grid[r][c] + best;
    }

    static int minRow(int[][] grid) {
        int n = grid[0].length;
        int[] row = new int[n];
        Arrays.fill(row, 1, n, Integer.MAX_VALUE);
        for (int[] line : grid) {
            row[0] += line[0];
            for (int c = 1; c < n; c++) row[c] = Math.min(row[c], row[c - 1]) + line[c];
        }
        return row[n - 1];
    }
    // ---- hết lời giải

    static int minInPlace(int[][] grid) {
        int m = grid.length, n = grid[0].length;
        for (int r = 0; r < m; r++) {
            for (int c = 0; c < n; c++) {
                if (r == 0 && c == 0) continue;
                if (r == 0) grid[r][c] += grid[r][c - 1];
                else if (c == 0) grid[r][c] += grid[r - 1][c];
                else grid[r][c] += Math.min(grid[r - 1][c], grid[r][c - 1]);
            }
        }
        return grid[m - 1][n - 1];
    }

    static int minBrute(int[][] grid, int r, int c) {
        int m = grid.length, n = grid[0].length;
        if (r == m - 1 && c == n - 1) return grid[r][c];
        int best = Integer.MAX_VALUE;
        if (r + 1 < m) best = Math.min(best, minBrute(grid, r + 1, c));
        if (c + 1 < n) best = Math.min(best, minBrute(grid, r, c + 1));
        return grid[r][c] + best;
    }

    // ---- kiểm tra
    static long seed = 20261205;

    static double rand() {
        seed = seed * 48271 % 2147483647;
        return seed / 2147483647.0;
    }

    static int[][] filled(int m, int n, int v) {
        int[][] g = new int[m][n];
        for (int[] line : g) Arrays.fill(line, v);
        return g;
    }

    static int[][] copy(int[][] g) {
        return Arrays.stream(g).map(int[]::clone).toArray(int[][]::new);
    }

    public static void main(String[] args) {
        int[][][] grids = {
            {{2, 4, 1}, {1, 7, 3}, {5, 1, 2}},
            {{1, 2, 9}, {5, 9, 9}, {1, 1, 1}},
            {{0}},
            {{3, 1, 4, 1, 5}},
            {{3}, {1}, {4}},
            filled(200, 200, 200),
            filled(200, 200, 0),
            {{1, 9, 9, 9}, {1, 9, 1, 1}, {1, 1, 1, 9}, {9, 9, 1, 1}},
        };
        int[] wants = {11, 9, 0, 14, 8, 79800, 0, 7};
        int ok = 0;
        for (int i = 0; i < grids.length; i++) {
            int[][] before = copy(grids[i]);
            if (minMemo(grids[i]) == wants[i] && minRow(grids[i]) == wants[i] && minInPlace(copy(grids[i])) == wants[i]
                    && Arrays.deepEquals(grids[i], before)) ok++;
        }
        boolean agree = true;
        for (int t = 0; t < 300; t++) {
            int m = 1 + (int) (rand() * 7), n = 1 + (int) (rand() * 7);
            int[][] g = new int[m][n];
            for (int r = 0; r < m; r++) for (int c = 0; c < n; c++) g[r][c] = (int) (rand() * 10);
            int want = minBrute(g, 0, 0);
            if (minMemo(g) != want || minRow(g) != want || minInPlace(copy(g)) != want) agree = false;
        }
        if (agree) ok++;
        System.out.println(ok + "/" + (grids.length + 1) + " ca đúng");
    }
}
