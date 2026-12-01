class Region {
    static int scan(int[][] matrix, int top, int left, int bottom, int right) {
        int total = 0;
        for (int r = top; r <= bottom; r++) {
            for (int c = left; c <= right; c++) total += matrix[r][c];
        }
        return total;
    }

    static class NumMatrix {
        private final int[][] prefix;

        NumMatrix(int[][] matrix) {
            int rows = matrix.length, cols = matrix[0].length;
            prefix = new int[rows + 1][cols + 1];
            for (int r = 1; r <= rows; r++) {
                int rowSum = 0;
                for (int c = 1; c <= cols; c++) {
                    rowSum += matrix[r - 1][c - 1];
                    prefix[r][c] = prefix[r - 1][c] + rowSum;
                }
            }
        }

        int sumRegion(int top, int left, int bottom, int right) {
            return prefix[bottom + 1][right + 1] - prefix[top][right + 1]
                - prefix[bottom + 1][left] + prefix[top][left];
        }
    }

    public static void main(String[] args) {
        int[][] matrix = {{2, -1, 4}, {3, 5, -2}, {-4, 6, 1}};
        int[][] tests = {{1, 1, 2, 2, 10}, {0, 0, 2, 2, 14}, {0, 0, 0, 2, 5},
                         {0, 2, 2, 2, 3}, {2, 0, 2, 0, -4}, {1, 0, 1, 1, 8}};
        NumMatrix table = new NumMatrix(matrix);
        for (int[] t : tests) {
            if (scan(matrix, t[0], t[1], t[2], t[3]) != t[4] ||
                table.sumRegion(t[0], t[1], t[2], t[3]) != t[4]) throw new AssertionError();
        }
        System.out.printf("%d/%d ca đúng%n", tests.length, tests.length);
    }
}
