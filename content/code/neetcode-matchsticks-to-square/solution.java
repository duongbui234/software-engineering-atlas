// LeetCode 473: Matchsticks to Square. Chạy: java solution.java
import java.util.*;

public class solution {
    // BEGIN SOLUTION
    // Ba phép loại sớm chung: ít hơn 4 que, chu vi không chia hết cho 4, có que dài hơn một cạnh.
    // Chu vi tối đa 15 · 10^8 = 1,5 · 10^9 vẫn vừa int 32 bit có dấu (tới khoảng 2,1 · 10^9).
    static int sideLength(int[] sticks) {
        if (sticks.length < 4) return -1;
        int perimeter = Arrays.stream(sticks).sum();
        if (perimeter % 4 != 0) return -1;
        int side = perimeter / 4;
        return Arrays.stream(sticks).max().getAsInt() > side ? -1 : side;
    }

    // Cách 1, đổ que vào 4 cạnh, ngây thơ: mỗi que thử cả 4 cạnh còn chỗ. Tệ nhất 4^n nhánh.
    static boolean naive(int[] sticks) {
        int side = sideLength(sticks);
        return side >= 0 && place(sticks, 0, new int[4], side);
    }

    static boolean place(int[] sticks, int i, int[] len, int side) {
        if (i == sticks.length) return true; // chu vi = 4·side và không cạnh nào vượt: cả 4 cạnh đều đủ
        for (int s = 0; s < 4; s++) {
            if (len[s] + sticks[i] > side) continue;
            len[s] += sticks[i];
            if (place(sticks, i + 1, len, side)) return true;
            len[s] -= sticks[i]; // gỡ lựa chọn
        }
        return false;
    }

    // Cách 2, có cắt nhánh: que dài trước, bỏ cạnh trùng độ dài với cạnh trước, chỉ thử một cạnh rỗng.
    static boolean pruned(int[] sticks) {
        int side = sideLength(sticks);
        if (side < 0) return false;
        int[] xs = sticks.clone();
        Arrays.sort(xs); // int[] chỉ sắp tăng dần, nên đảo lại tại chỗ
        for (int l = 0, r = xs.length - 1; l < r; l++, r--) { int t = xs[l]; xs[l] = xs[r]; xs[r] = t; }
        return placePruned(xs, 0, new int[4], side);
    }

    static boolean placePruned(int[] xs, int i, int[] len, int side) {
        if (i == xs.length) return true;
        for (int s = 0; s < 4; s++) {
            if (len[s] + xs[i] > side) continue;
            if (s > 0 && len[s] == len[s - 1]) continue; // cùng độ dài với cạnh trước: nhánh y hệt
            len[s] += xs[i];
            if (placePruned(xs, i + 1, len, side)) return true;
            len[s] -= xs[i];
            if (len[s] == 0) break; // một cạnh rỗng hỏng thì mọi cạnh rỗng khác cũng hỏng
        }
        return false;
    }

    // Cách 3, ghép xong từng cạnh một trên mặt nạ "que nào đã dùng", nhớ các mặt nạ bế tắc.
    static boolean byMask(int[] sticks) {
        int side = sideLength(sticks);
        return side >= 0 && fill(sticks, 0, 0, side, new boolean[1 << sticks.length]);
    }

    // cur luôn bằng tổng(mask) % side nên mask đủ làm khóa nhớ.
    static boolean fill(int[] sticks, int mask, int cur, int side, boolean[] dead) {
        int n = sticks.length;
        if (mask == (1 << n) - 1) return true;
        if (dead[mask]) return false;
        for (int i = 0; i < n; i++) {
            if ((mask & (1 << i)) != 0 || cur + sticks[i] > side) continue;
            int next = cur + sticks[i] == side ? 0 : cur + sticks[i]; // đủ cạnh thì sang cạnh mới
            if (fill(sticks, mask | (1 << i), next, side, dead)) return true;
        }
        dead[mask] = true;
        return false;
    }

    // Cách 4, DP trên tập con: dp[mask] = độ dài cạnh đang ghép dở, -1 nếu không ghép được.
    static boolean subsetDp(int[] sticks) {
        int side = sideLength(sticks);
        if (side < 0) return false;
        int n = sticks.length;
        int[] dp = new int[1 << n];
        Arrays.fill(dp, -1);
        dp[0] = 0;
        for (int mask = 0; mask < (1 << n); mask++) {
            if (dp[mask] < 0) continue;
            for (int i = 0; i < n; i++) {
                if ((mask & (1 << i)) != 0) continue;
                int s = dp[mask] + sticks[i];
                if (s <= side) dp[mask | (1 << i)] = s % side;
            }
        }
        return dp[(1 << n) - 1] == 0;
    }
    // END SOLUTION

    // Đáp án mẫu: thử mọi cách gán mỗi que vào một trong 4 cạnh, chỉ dùng cho n nhỏ.
    static boolean reference(int[] sticks) {
        long perimeter = Arrays.stream(sticks).asLongStream().sum();
        if (sticks.length < 4 || perimeter % 4 != 0) return false;
        for (int code = 0; code < (1 << (2 * sticks.length)); code++) {
            long[] len = new long[4];
            int c = code;
            for (int x : sticks) { len[c % 4] += x; c /= 4; }
            if (len[0] == perimeter / 4 && len[1] == perimeter / 4 && len[2] == perimeter / 4) return true;
        }
        return false;
    }

    static final Random RND = new Random();

    // Cắt một cạnh dài total thành parts que, mỗi que dài ít nhất 1.
    static List<Integer> cut(int total, int parts) {
        List<Integer> pieces = new ArrayList<>();
        int left = total;
        for (int p = 1; p < parts; p++) { int x = 1 + RND.nextInt(left - (parts - p)); pieces.add(x); left -= x; }
        pieces.add(left);
        return pieces;
    }

    interface Method { boolean run(int[] sticks); }

    public static void main(String[] args) {
        Method[] methods = {solution::naive, solution::pruned, solution::byMask, solution::subsetDp};
        int ok = 0, total = 0;
        Object[][] hand = {
            {new int[]{3, 3, 2, 2, 2, 2, 1, 1}, true},
            {new int[]{4, 4, 4}, false},
            {new int[]{5, 5, 5, 5, 1}, false},
            {new int[]{8, 1, 1, 1, 1, 4, 4}, false},
            {new int[]{2, 2, 2, 2, 2, 2}, false},
            {new int[]{100000000, 100000000, 100000000, 100000000}, true},
        };
        for (Object[] h : hand) {
            total++;
            int[] sticks = (int[]) h[0];
            boolean want = (boolean) h[1];
            boolean good = reference(sticks) == want;
            for (Method m : methods) if (m.run(sticks) != want) good = false;
            if (good) ok++; else System.out.println("sai: " + Arrays.toString(sticks));
        }
        for (int round = 0; round < 10; round++) { // 10 lượt x 300 bộ nhỏ, so với đáp án mẫu
            total++;
            boolean good = true;
            for (int t = 0; t < 300 && good; t++) {
                int[] sticks = new int[1 + RND.nextInt(8)];
                for (int i = 0; i < sticks.length; i++) sticks[i] = 1 + RND.nextInt(6);
                boolean want = reference(sticks);
                for (Method m : methods) if (m.run(sticks) != want) { good = false; System.out.println("sai: " + Arrays.toString(sticks)); break; }
            }
            if (good) ok++;
        }
        for (int round = 0; round < 2; round++) { // 2 lượt bộ lớn n = 15: ba cách nhanh phải khớp nhau
            total++;
            boolean good = true;
            for (int t = 0; t < 20 && good; t++) {
                boolean built = t % 2 == 0;
                List<Integer> list = new ArrayList<>();
                if (built) {
                    for (int parts : new int[]{4, 4, 4, 3}) list.addAll(cut(60, parts));
                    Collections.shuffle(list, RND);
                } else {
                    while (list.size() < 15) list.add(1 + RND.nextInt(100));
                }
                int[] sticks = list.stream().mapToInt(Integer::intValue).toArray();
                boolean a = pruned(sticks), b = byMask(sticks), c = subsetDp(sticks);
                if (a != b || b != c || (built && !a)) { good = false; System.out.println("sai: " + Arrays.toString(sticks)); }
            }
            if (good) ok++;
        }
        System.out.println(ok + "/" + total + " ca đúng");
    }
}
