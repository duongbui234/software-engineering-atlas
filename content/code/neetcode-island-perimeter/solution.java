// LeetCode 463. Island Perimeter: ba cách đếm chu vi của một hòn đảo.
// Chạy: java solution.java

import java.util.ArrayDeque;

public class solution {
    static final int[][] DIRS = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};

    // Cách 1: mỗi ô đất góp 4 cạnh, mỗi cặp ô đất kề nhau xóa 2 cạnh.
    static int perimeterByCount(int[][] grid) {
        int perimeter = 0;
        for (int r = 0; r < grid.length; r++) {
            for (int c = 0; c < grid[r].length; c++) {
                if (grid[r][c] != 1) continue;
                perimeter += 4;
                if (r > 0 && grid[r - 1][c] == 1) perimeter -= 2; // cặp với ô phía trên
                if (c > 0 && grid[r][c - 1] == 1) perimeter -= 2; // cặp với ô bên trái
            }
        }
        return perimeter;
    }

    static boolean isWater(int[][] grid, int r, int c) {
        return r < 0 || r >= grid.length || c < 0 || c >= grid[0].length || grid[r][c] == 0;
    }

    // Cách 2: với mỗi ô đất, đếm mặt nhìn ra nước hoặc ra ngoài lưới.
    static int perimeterBySides(int[][] grid) {
        int perimeter = 0;
        for (int r = 0; r < grid.length; r++) {
            for (int c = 0; c < grid[r].length; c++) {
                if (grid[r][c] != 1) continue;
                for (int[] d : DIRS) if (isWater(grid, r + d[0], c + d[1])) perimeter++;
            }
        }
        return perimeter;
    }

    // Cách 3: tô vùng từ ô đất đầu tiên bằng ngăn xếp tự quản lý.
    static int perimeterByDfs(int[][] grid) {
        int rows = grid.length, cols = grid[0].length;
        boolean[] seen = new boolean[rows * cols];
        int start = -1;
        for (int i = 0; i < rows * cols && start < 0; i++) {
            if (grid[i / cols][i % cols] == 1) start = i;
        }
        if (start < 0) return 0;
        ArrayDeque<Integer> stack = new ArrayDeque<>();
        stack.push(start);
        seen[start] = true;
        int perimeter = 0;
        while (!stack.isEmpty()) {
            int cell = stack.pop();
            int r = cell / cols, c = cell % cols;
            for (int[] d : DIRS) {
                int nr = r + d[0], nc = c + d[1];
                if (isWater(grid, nr, nc)) {
                    perimeter++;
                } else if (!seen[nr * cols + nc]) {
                    seen[nr * cols + nc] = true; // đánh dấu khi đưa vào ngăn xếp
                    stack.push(nr * cols + nc);
                }
            }
        }
        return perimeter;
    }

    // Hàng chẵn toàn đất, hàng lẻ chỉ một ô nối ở hai mép xen kẽ.
    static int[][] snakeGrid(int n) {
        int[][] grid = new int[n][n];
        for (int r = 0; r < n; r++) {
            if (r % 2 == 0) java.util.Arrays.fill(grid[r], 1);
            else grid[r][r % 4 == 1 ? n - 1 : 0] = 1;
        }
        return grid;
    }

    static long seed = 463;

    static long nextRand() {
        seed = seed * 48271 % 2147483647L;
        return seed;
    }

    record Case(String name, int[][] grid, int want) {}

    public static void main(String[] args) {
        Case[] cases = {
            new Case("một ô", new int[][] {{1}}, 4),
            new Case("một ô cạnh nước", new int[][] {{1, 0}}, 4),
            new Case("khối 2 × 2", new int[][] {{1, 1}, {1, 1}}, 8),
            new Case("dấu cộng", new int[][] {{0, 1, 0}, {1, 1, 1}, {0, 1, 0}}, 12),
            new Case("một hàng 4 ô", new int[][] {{1, 1, 1, 1}}, 10),
            new Case("chữ L", new int[][] {{1, 0}, {1, 0}, {1, 1}}, 10),
            new Case("rắn 100 × 100", snakeGrid(100), 10102),
        };
        int ok = 0, total = cases.length + 1;
        for (Case t : cases) {
            int a = perimeterByCount(t.grid()), b = perimeterBySides(t.grid()), c = perimeterByDfs(t.grid());
            if (a == t.want() && b == t.want() && c == t.want()) ok++;
            else System.out.printf("SAI %s: muốn %d, được %d, %d, %d%n", t.name(), t.want(), a, b, c);
        }
        boolean randomOk = true;
        for (int t = 0; t < 200; t++) {
            int rows = 1 + (int) (nextRand() % 12), cols = 1 + (int) (nextRand() % 12);
            int[][] grid = new int[rows][cols];
            for (int r = 0; r < rows; r++)
                for (int c = 0; c < cols; c++) grid[r][c] = nextRand() % 100 < 45 ? 1 : 0;
            if (perimeterByCount(grid) != perimeterBySides(grid)) randomOk = false;
        }
        if (randomOk) ok++;
        else System.out.println("SAI: 200 lưới ngẫu nhiên");
        System.out.printf("%d/%d ca đúng%n", ok, total);
    }
}
