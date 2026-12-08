// LeetCode 201: Bitwise AND of Numbers Range. Chạy: java solution.java
public class solution {
    // BEGIN SOLUTION
    // Cách 1: vét cạn. AND lần lượt mọi số từ left tới right, dừng sớm khi kết quả về 0.
    // Dừng bằng i == right thay vì i <= right: right + 1 tràn thành số âm khi right = Integer.MAX_VALUE.
    static int rangeBitwiseAndBrute(int left, int right) {
        int acc = left;
        for (int i = left; i != right && acc != 0; ) {
            i++;
            acc &= i;
        }
        return acc;
    }

    // Cách 2: tiền tố chung. Dịch cả hai số sang phải tới khi bằng nhau,
    // đếm số lần dịch, rồi dịch phần chung trở lại chỗ cũ.
    static int rangeBitwiseAnd(int left, int right) {
        int shift = 0;
        while (left != right) {
            left >>= 1;
            right >>= 1;
            shift++;
        }
        return left << shift;
    }

    // Cách 3: xóa bit 1 thấp nhất của right cho tới khi right không còn lớn hơn left.
    static int rangeBitwiseAndKernighan(int left, int right) {
        while (right > left) right &= right - 1;
        return right;
    }
    // END SOLUTION

    static long seed = 2024;
    static int rand(int m) { seed = seed * 48271 % 2147483647; return (int) (seed % m); }

    public static void main(String[] args) {
        final int MAX = Integer.MAX_VALUE;
        int[][] cases = {
            {5, 7, 4},
            {0, 0, 0},
            {1, MAX, 0},
            {MAX, MAX, MAX},
            {12, 15, 12},
            {16, 31, 16},
            {6, 7, 6},
            {1073741824, MAX, 1073741824},
            {MAX - 2, MAX, MAX - 3},
        };
        int ok = 0;
        for (int[] c : cases) {
            int l = c[0], r = c[1], expected = c[2];
            boolean good = rangeBitwiseAnd(l, r) == expected && rangeBitwiseAndKernighan(l, r) == expected;
            // vét cạn chỉ chạy trên khoảng ngắn hơn 2^28 số
            if ((long) r - l < (1L << 28)) good = good && rangeBitwiseAndBrute(l, r) == expected;
            if (good) ok++;
            else System.out.printf("sai ở (%d, %d)%n", l, r);
        }
        // Ca 10: 300 khoảng ngẫu nhiên (bộ sinh Park-Miller cố định), ba cách khớp nhau.
        boolean agree = true;
        for (int t = 0; t < 300; t++) {
            int l = rand(5000);
            int r = l + rand(3000);
            int a = rangeBitwiseAndBrute(l, r);
            if (rangeBitwiseAnd(l, r) != a || rangeBitwiseAndKernighan(l, r) != a) {
                agree = false;
                System.out.printf("lệch ở (%d, %d)%n", l, r);
            }
        }
        if (agree) ok++;
        System.out.printf("%d/%d ca đúng%n", ok, cases.length + 1);
    }
}
