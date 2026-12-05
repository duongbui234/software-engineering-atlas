// LeetCode 343: Integer Break. Chạy: java solution.java
public class solution {
    // BEGIN SOLUTION
    // Cách 1: vét cạn. Chọn mảnh đầu j, phần còn lại n-j giữ nguyên hoặc cắt tiếp.
    static int bruteForce(int n) {
        int best = 0;
        for (int j = 1; j < n; j++) {
            best = Math.max(best, j * Math.max(n - j, bruteForce(n - j)));
        }
        return best;
    }

    // Cách 2: DP. dp[i] = tích lớn nhất khi cắt i thành ít nhất hai mảnh.
    // Phần còn lại i-j được giữ nguyên (i-j) hoặc cắt tiếp (dp[i-j]).
    static int integerBreakDp(int n) {
        int[] dp = new int[n + 1];
        for (int i = 2; i <= n; i++) {
            for (int j = 1; j < i; j++) {
                dp[i] = Math.max(dp[i], j * Math.max(i - j, dp[i - j]));
            }
        }
        return dp[n];
    }

    // Cách 3: toán. Chỉ dùng mảnh 2 và 3, càng nhiều 3 càng tốt, không quá hai mảnh 2.
    static int integerBreak(int n) {
        if (n <= 3) return n - 1; // bắt buộc cắt ít nhất một lần
        int q = n / 3, r = n % 3;
        int power = 1;
        for (int k = 0; k < (r == 1 ? q - 1 : q); k++) power *= 3; // tránh Math.pow trả về double
        if (r == 0) return power;
        if (r == 1) return power * 4; // đổi 3 + 1 thành 2 + 2
        return power * 2;
    }
    // END SOLUTION

    // ---- kiểm tra
    public static void main(String[] args) {
        int[][] cases = {{2, 1}, {3, 2}, {4, 4}, {8, 18}, {10, 36}, {58, 1549681956}};
        int ok = 0;
        for (int[] cs : cases) {
            int n = cs[0], expected = cs[1];
            boolean good = integerBreakDp(n) == expected && integerBreak(n) == expected;
            if (n <= 20 && bruteForce(n) != expected) good = false;
            if (good) ok++;
            else System.out.println("sai ở n=" + n);
        }
        // Ca 7: DP và công thức khớp nhau trên cả miền 2..58, vét cạn khớp tới 20.
        boolean agree = true;
        for (int n = 2; n <= 58; n++) {
            int r = integerBreakDp(n);
            if (integerBreak(n) != r || (n <= 20 && bruteForce(n) != r)) agree = false;
        }
        if (agree) ok++;
        System.out.println(ok + "/" + (cases.length + 1) + " ca đúng");
    }
}
