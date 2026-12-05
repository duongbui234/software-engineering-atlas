import java.util.*;

public class Solution {
    // BEGIN SOLUTION
    // Cách 1: thử mọi dãy dấu. Viên đầu cố định dấu +, vì đảo hết dấu không đổi |tổng|.
    static int best;

    static int bySigns(int[] stones) {
        best = Integer.MAX_VALUE;
        go(stones, 1, stones[0]);
        return best;
    }

    static void go(int[] stones, int i, int sum) {
        if (i == stones.length) {
            best = Math.min(best, Math.abs(sum));
            return;
        }
        go(stones, i + 1, sum + stones[i]);
        go(stones, i + 1, sum - stones[i]);
    }

    // Cách 2: ba lô 0/1. can[s] = có nhóm con nào tổng đúng s, với s ≤ ⌊S/2⌋.
    static int byKnapsack(int[] stones) {
        int total = Arrays.stream(stones).sum();
        int half = total / 2;
        boolean[] can = new boolean[half + 1];
        can[0] = true;
        for (int x : stones) {
            for (int s = half; s >= x; s--) { // đi từ lớn xuống: mỗi viên chỉ dùng một lần
                if (can[s - x]) can[s] = true;
            }
        }
        int b = half;
        while (!can[b]) b--;
        return total - 2 * b;
    }

    // Cách 3: mảng long 64 bit. Bit s bật khi có tổng s; chỉ giữ các tổng ≤ half.
    static int byBitset(int[] stones) {
        int total = Arrays.stream(stones).sum();
        int half = total / 2;
        long[] bits = new long[half / 64 + 1];
        bits[0] = 1L;
        for (int x : stones) {
            int q = x / 64, r = x % 64;
            // Duyệt từ khối cao xuống để mỗi khối nguồn vẫn là giá trị trước khi thêm x.
            for (int i = bits.length - 1; i >= q; i--) {
                long v = bits[i - q] << r;
                // r = 0 thì bỏ qua: Java lấy số bước dịch mod 64, nên >>> 64 bằng >>> 0.
                if (r > 0 && i - q - 1 >= 0) v |= bits[i - q - 1] >>> (64 - r);
                bits[i] |= v;
            }
        }
        int b = half;
        while (((bits[b / 64] >>> (b % 64)) & 1L) == 0) b--;
        return total - 2 * b;
    }
    // END SOLUTION

    // ---- kiểm tra
    static long seed = 20491;

    static int rnd(int n) {
        seed = seed * 48271 % 2147483647;
        return (int) (seed % n);
    }

    static int[] randomStones(int len) {
        int[] s = new int[len];
        for (int i = 0; i < len; i++) s[i] = 1 + rnd(100);
        return s;
    }

    public static void main(String[] args) {
        int[] hundred = new int[30];
        Arrays.fill(hundred, 100);
        int[][] stonesList = {
            {1}, {5, 5}, {1, 2}, {10, 4, 3}, {7, 1, 1}, {3, 3, 2, 2, 2}, {99, 100, 1, 2, 3}, hundred
        };
        int[] wants = {1, 0, 1, 3, 5, 0, 1, 0};
        int ok = 0, n = 0;
        for (int c = 0; c < stonesList.length; c++) {
            n++;
            int[] s = stonesList[c];
            List<Integer> got = new ArrayList<>(List.of(byKnapsack(s), byBitset(s)));
            if (s.length <= 20) got.add(bySigns(s));
            final int want = wants[c];
            if (got.stream().allMatch(g -> g == want)) ok++;
            else System.out.println("sai " + Arrays.toString(s) + " " + got + " mong " + want);
        }
        // 300 mảng ngẫu nhiên n ≤ 16: cả ba cách phải trùng nhau
        n++;
        boolean agree = true;
        for (int t = 0; t < 300; t++) {
            int[] s = randomStones(1 + rnd(16));
            int a = bySigns(s);
            if (byKnapsack(s) != a || byBitset(s) != a) agree = false;
        }
        if (agree) ok++;
        // 200 mảng ngẫu nhiên đủ 30 viên: ba lô và bit phải trùng nhau
        n++;
        agree = true;
        for (int t = 0; t < 200; t++) {
            int[] s = randomStones(30);
            if (byKnapsack(s) != byBitset(s)) agree = false;
        }
        if (agree) ok++;
        System.out.println(ok + "/" + n + " ca đúng");
    }
}
