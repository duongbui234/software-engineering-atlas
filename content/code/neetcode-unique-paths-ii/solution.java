// LeetCode 63. Unique Paths II: đếm đường đi qua lưới có vật cản.
import java.util.Arrays;

class Solution {
    // ---- lời giải
    static int pathsMemo(int[][] grid) {
        int m = grid.length, n = grid[0].length;
        int[] cache = new int[m * n];
        Arrays.fill(cache, -1);
        return walk(grid, 0, 0, cache);
    }

    static int walk(int[][] grid, int r, int c, int[] cache) {
        int m = grid.length, n = grid[0].length;
        if (r >= m || c >= n || grid[r][c] == 1) return 0;
        if (r == m - 1 && c == n - 1) return 1;
        if (cache[r * n + c] >= 0) return cache[r * n + c];
        return cache[r * n + c] = walk(grid, r + 1, c, cache) + walk(grid, r, c + 1, cache);
    }

    static int pathsRow(int[][] grid) {
        int n = grid[0].length;
        int[] row = new int[n];
        row[0] = 1;
        for (int[] line : grid) {
            for (int c = 0; c < n; c++) {
                if (line[c] == 1) row[c] = 0;
                else if (c > 0) row[c] += row[c - 1];
            }
        }
        return row[n - 1];
    }
    // ---- hết lời giải

    static int pathsTable(int[][] grid) {
        int m = grid.length, n = grid[0].length;
        int[][] ways = new int[m][n];
        for (int r = 0; r < m; r++) {
            for (int c = 0; c < n; c++) {
                if (grid[r][c] == 1) continue;
                if (r == 0 && c == 0) ways[r][c] = 1;
                else ways[r][c] = (r > 0 ? ways[r - 1][c] : 0) + (c > 0 ? ways[r][c - 1] : 0);
            }
        }
        return ways[m - 1][n - 1];
    }

    static int pathsBrute(int[][] grid, int r, int c) {
        int m = grid.length, n = grid[0].length;
        if (r >= m || c >= n || grid[r][c] == 1) return 0;
        if (r == m - 1 && c == n - 1) return 1;
        return pathsBrute(grid, r + 1, c) + pathsBrute(grid, r, c + 1);
    }

    // ---- kiểm tra
    static long seed = 20261205;

    static double rand() {
        seed = seed * 48271 % 2147483647;
        return seed / 2147483647.0;
    }

    public static void main(String[] args) {
        int[][] walled = new int[100][100];
        for (int r = 1; r < 100; r++) walled[r][98] = 1;
        int[][][] grids = {
            {{0, 0, 0}, {0, 1, 0}, {0, 0, 0}},
            {{0, 1}, {0, 0}},
            {{1}},
            {{0}},
            {{0, 0}, {0, 1}},
            {{0, 1, 0, 0}},
            {{0}, {0}, {1}, {0}},
            new int[17][18],
            walled,
        };
        int[] wants = {2, 1, 0, 1, 0, 0, 0, 1166803110, 1};
        int ok = 0;
        for (int i = 0; i < grids.length; i++) {
            if (pathsMemo(grids[i]) == wants[i] && pathsRow(grids[i]) == wants[i] && pathsTable(grids[i]) == wants[i]) ok++;
        }
        boolean agree = true;
        for (int t = 0; t < 300; t++) {
            int m = 1 + (int) (rand() * 8), n = 1 + (int) (rand() * 8);
            int[][] g = new int[m][n];
            for (int r = 0; r < m; r++) for (int c = 0; c < n; c++) if (rand() < 0.25) g[r][c] = 1;
            int want = pathsBrute(g, 0, 0);
            if (pathsMemo(g) != want || pathsRow(g) != want || pathsTable(g) != want) agree = false;
        }
        if (agree) ok++;
        System.out.println(ok + "/" + (grids.length + 1) + " ca đúng");
    }
}
