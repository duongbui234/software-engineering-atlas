// LeetCode 698: Partition to K Equal Sum Subsets. Chạy: java solution.java
import java.util.*;

public class solution {
    // BEGIN SOLUTION
    // Cách 1, đổ vào giỏ ngây thơ: lần lượt từng số, thử bỏ vào mọi giỏ còn chỗ. Tệ nhất k^n nhánh.
    static boolean naive(int[] nums, int k) {
        int total = Arrays.stream(nums).sum();
        if (total % k != 0) return false;
        return place(nums, 0, new int[k], total / k);
    }

    static boolean place(int[] nums, int i, int[] load, int target) {
        // Hết số mà không giỏ nào vượt target: tổng là k·target nên mọi giỏ đều bằng target.
        if (i == nums.length) return true;
        for (int b = 0; b < load.length; b++) {
            if (load[b] + nums[i] > target) continue;
            load[b] += nums[i];
            if (place(nums, i + 1, load, target)) return true;
            load[b] -= nums[i]; // gỡ lựa chọn
        }
        return false;
    }

    // Cách 2, đổ vào giỏ có cắt nhánh: số lớn trước, bỏ giỏ trùng tải, chỉ thử một giỏ rỗng.
    static boolean pruned(int[] nums, int k) {
        int total = Arrays.stream(nums).sum();
        if (total % k != 0) return false;
        int target = total / k;
        int[] xs = nums.clone();
        Arrays.sort(xs); // int[] chỉ sắp tăng dần, nên đảo lại tại chỗ
        for (int l = 0, r = xs.length - 1; l < r; l++, r--) { int t = xs[l]; xs[l] = xs[r]; xs[r] = t; }
        if (xs[0] > target) return false;
        return placePruned(xs, 0, new int[k], target);
    }

    static boolean placePruned(int[] xs, int i, int[] load, int target) {
        if (i == xs.length) return true;
        int x = xs[i];
        for (int b = 0; b < load.length; b++) {
            if (load[b] + x > target) continue;
            if (b > 0 && load[b] == load[b - 1]) continue; // cùng tải với giỏ trước: nhánh y hệt đã thử
            load[b] += x;
            if (placePruned(xs, i + 1, load, target)) return true;
            load[b] -= x;
            if (load[b] == 0) break; // vừa thử một giỏ rỗng mà hỏng: mọi giỏ rỗng khác cũng hỏng
        }
        return false;
    }

    // Cách 3, lấp từng giỏ một trên mặt nạ "số nào đã dùng", nhớ các mặt nạ đã biết là bế tắc.
    static boolean byMask(int[] nums, int k) {
        int total = Arrays.stream(nums).sum();
        if (total % k != 0) return false;
        int target = total / k;
        if (Arrays.stream(nums).max().getAsInt() > target) return false;
        return fill(nums, 0, 0, target, new boolean[1 << nums.length]);
    }

    // cur luôn bằng tổng(mask) % target nên mask đủ làm khóa nhớ.
    static boolean fill(int[] nums, int mask, int cur, int target, boolean[] dead) {
        int n = nums.length;
        if (mask == (1 << n) - 1) return true;
        if (dead[mask]) return false;
        for (int i = 0; i < n; i++) {
            if ((mask & (1 << i)) != 0 || cur + nums[i] > target) continue;
            int next = cur + nums[i] == target ? 0 : cur + nums[i]; // giỏ đầy thì mở giỏ mới
            if (fill(nums, mask | (1 << i), next, target, dead)) return true;
        }
        dead[mask] = true;
        return false;
    }

    // Cách 4, DP trên tập con: dp[mask] = tải giỏ đang mở, -1 nếu không xếp được.
    static boolean subsetDp(int[] nums, int k) {
        int total = Arrays.stream(nums).sum();
        if (total % k != 0) return false;
        int target = total / k, n = nums.length;
        int[] dp = new int[1 << n];
        Arrays.fill(dp, -1);
        dp[0] = 0;
        for (int mask = 0; mask < (1 << n); mask++) {
            if (dp[mask] < 0) continue;
            for (int i = 0; i < n; i++) {
                if ((mask & (1 << i)) != 0) continue;
                int s = dp[mask] + nums[i];
                if (s <= target) dp[mask | (1 << i)] = s % target;
            }
        }
        return dp[(1 << n) - 1] == 0;
    }
    // END SOLUTION

    // Đáp án mẫu: thử mọi cách gán mỗi số vào một trong k giỏ, chỉ dùng cho n nhỏ.
    static boolean reference(int[] nums, int k) {
        int total = Arrays.stream(nums).sum();
        if (total % k != 0) return false;
        int ways = 1;
        for (int i = 0; i < nums.length; i++) ways *= k;
        for (int code = 0; code < ways; code++) {
            int[] load = new int[k];
            int c = code;
            for (int x : nums) { load[c % k] += x; c /= k; }
            boolean all = true;
            for (int l : load) if (l != total / k) all = false;
            if (all) return true;
        }
        return false;
    }

    interface Method { boolean run(int[] nums, int k); }

    public static void main(String[] args) {
        Method[] methods = {solution::naive, solution::pruned, solution::byMask, solution::subsetDp};
        Random rnd = new Random();
        int ok = 0, total = 0;
        Object[][] hand = {
            {new int[]{5, 3, 2, 4, 1, 5}, 4, true},
            {new int[]{6, 6, 6, 2}, 2, false},
            {new int[]{2, 2, 3}, 2, false},
            {new int[]{10, 1, 1}, 2, false},
            {new int[]{9}, 1, true},
            {new int[]{1, 1, 1, 1}, 4, true},
        };
        for (Object[] h : hand) {
            total++;
            int[] nums = (int[]) h[0];
            int k = (int) h[1];
            boolean want = (boolean) h[2];
            boolean good = reference(nums, k) == want;
            for (Method m : methods) if (m.run(nums, k) != want) good = false;
            if (good) ok++; else System.out.println("sai: " + Arrays.toString(nums) + " " + k);
        }
        for (int round = 0; round < 10; round++) { // 10 lượt x 300 bộ nhỏ, so với đáp án mẫu
            total++;
            boolean good = true;
            for (int t = 0; t < 300 && good; t++) {
                int n = 1 + rnd.nextInt(8), k = 1 + rnd.nextInt(Math.min(n, 4));
                int[] nums = new int[n];
                for (int i = 0; i < n; i++) nums[i] = 1 + rnd.nextInt(6);
                boolean want = reference(nums, k);
                for (Method m : methods) if (m.run(nums, k) != want) { good = false; System.out.println("sai: " + Arrays.toString(nums) + " " + k); break; }
            }
            if (good) ok++;
        }
        for (int round = 0; round < 2; round++) { // 2 lượt bộ lớn n = 16: ba cách nhanh phải khớp nhau
            total++;
            boolean good = true;
            for (int t = 0; t < 20 && good; t++) {
                int k = 2 + rnd.nextInt(4);
                List<Integer> list = new ArrayList<>();
                if (t % 2 == 0) { // dựng sẵn từ k giỏ tổng 40
                    for (int b = 0; b < k; b++) {
                        int left = 40;
                        while (left > 0 && list.size() < 16) { int x = Math.min(left, 1 + rnd.nextInt(15)); list.add(x); left -= x; }
                        if (left > 0) { list.clear(); break; }
                    }
                }
                boolean built = !list.isEmpty();
                while (!built && list.size() < 16) list.add(1 + rnd.nextInt(30));
                int[] nums = list.stream().mapToInt(Integer::intValue).toArray();
                boolean a = pruned(nums, k), b = byMask(nums, k), c = subsetDp(nums, k);
                if (a != b || b != c || (built && !a)) { good = false; System.out.println("sai: " + Arrays.toString(nums) + " " + k); }
            }
            if (good) ok++;
        }
        System.out.println(ok + "/" + total + " ca đúng");
    }
}
