// LeetCode 3133: Minimum Array End. Chạy: java solution.java
public class solution {
    // BEGIN SOLUTION
    // Cách 1: dò từng số. Mỗi phần tử mới là số nhỏ nhất lớn hơn số trước và chứa đủ mọi bit 1 của x.
    static long minEndScan(int n, int x) {
        long cur = x;
        for (int k = 1; k < n; k++) {
            cur++;
            while ((cur & x) != x) cur++;
        }
        return cur;
    }

    // Cách 2: nhảy thẳng. (cur + 1) | x là số nhỏ nhất lớn hơn cur mà vẫn chứa x.
    static long minEndJump(int n, int x) {
        long cur = x;
        for (int k = 1; k < n; k++) cur = (cur + 1) | x;
        return cur;
    }

    // Cách 3: ghi bit. Phần tử thứ k (đếm từ 0) là x với k ghi vào các ô bit 0 của x.
    // Phần tử cuối là k = n − 1: đi từ bit thấp, ô nào của x là 0 thì lấy bit kế tiếp của n − 1.
    // bit phải là long: 1 << 40 với int sẽ thành 1 << 8.
    static long minEnd(int n, int x) {
        long rest = n - 1;
        long result = x;
        for (long bit = 1L; rest > 0; bit <<= 1) {
            if ((result & bit) == 0) {
                if ((rest & 1) == 1) result |= bit;
                rest >>= 1;
            }
        }
        return result;
    }
    // END SOLUTION

    static long seed = 2024;
    static int rand(int m) { seed = seed * 48271 % 2147483647; return (int) (seed % m); }

    public static void main(String[] args) {
        long[][] cases = {
            {3, 4, 6},
            {2, 7, 15},
            {1, 5, 5},
            {1, 1, 1},
            {5, 1, 9},
            {4, 2, 7},
            {100, 67108863, 6710886399L},
            {100000000, 100000000, 409632367103L},
        };
        int ok = 0;
        for (long[] c : cases) {
            int n = (int) c[0], x = (int) c[1];
            long expected = c[2];
            boolean good = minEnd(n, x) == expected;
            // dò từng số chỉ chạy trên ca nhỏ
            if ((long) n * x <= 1_000_000) good = good && minEndScan(n, x) == expected && minEndJump(n, x) == expected;
            if (good) ok++;
            else System.out.printf("sai ở (%d, %d)%n", n, x);
        }
        // Ca 9: 300 cặp ngẫu nhiên (bộ sinh Park-Miller cố định), ba cách khớp nhau.
        boolean agree = true;
        for (int t = 0; t < 300; t++) {
            int n = 1 + rand(60), x = 1 + rand(300);
            long a = minEndScan(n, x);
            if (minEndJump(n, x) != a || minEnd(n, x) != a) {
                agree = false;
                System.out.printf("lệch ở (%d, %d)%n", n, x);
            }
        }
        if (agree) ok++;
        System.out.printf("%d/%d ca đúng%n", ok, cases.length + 1);
    }
}
