// Ga MISC-09: Quay lui chia nhóm.
// 698. Partition to K Equal Sum Subsets (bài neo) và 473. Matchsticks to Square (k = 4).
// Chạy: java station.java
import java.util.Arrays;

public class station {
    // BEGIN SOLUTION
    // 698. Partition to K Equal Sum Subsets: đổ từng vật vào một trong k giỏ.
    static boolean canPartitionKSubsets(int[] nums, int k) {
        int total = Arrays.stream(nums).sum();
        if (total % k != 0) return false; // tổng không chia hết cho k: loại ngay
        int target = total / k;
        int[] items = nums.clone();
        Arrays.sort(items); // tăng dần; place đi từ cuối mảng để lấy vật lớn trước
        if (items[items.length - 1] > target) return false; // một vật đã lớn hơn mục tiêu mỗi giỏ
        return place(items, items.length - 1, new int[k], target);
    }

    static boolean place(int[] items, int i, int[] loads, int target) {
        // Đặt hết vật mà không giỏ nào vượt target, tổng lại bằng k * target: mọi giỏ đều đầy.
        if (i < 0) return true;
        int x = items[i];
        for (int b = 0; b < loads.length; b++) {
            if (loads[b] + x > target) continue; // giỏ này sẽ tràn
            if (firstIndex(loads, loads[b]) < b) continue; // một giỏ trước có cùng tải: nhánh này đã thử rồi
            loads[b] += x;
            if (place(items, i - 1, loads, target)) return true;
            loads[b] -= x;
            if (loads[b] == 0) break; // giỏ rỗng đầu tiên thất bại thì mọi giỏ rỗng khác cũng vậy
        }
        return false;
    }

    static int firstIndex(int[] a, int v) {
        for (int j = 0; j < a.length; j++) if (a[j] == v) return j;
        return -1;
    }

    // 473. Matchsticks to Square: bốn cạnh bằng nhau là bốn giỏ, mục tiêu = chu vi / 4.
    static boolean makesquare(int[] matchsticks) {
        return canPartitionKSubsets(matchsticks, 4);
    }
    // END SOLUTION

    // Cùng phép tìm, bật tắt từng cách cắt nhánh để đếm số nút (số lần gọi place).
    static long nodes;

    static boolean countPlace(int[] items, int i, int[] loads, int target, boolean empty, boolean same) {
        nodes++;
        if (i == items.length) return true;
        for (int b = 0; b < loads.length; b++) {
            if (loads[b] + items[i] > target) continue;
            if (same && firstIndex(loads, loads[b]) < b) continue;
            loads[b] += items[i];
            if (countPlace(items, i + 1, loads, target, empty, same)) return true;
            loads[b] -= items[i];
            if (empty && loads[b] == 0) break;
        }
        return false;
    }

    static boolean countNodes(int[] nums, int k, boolean[] o) {
        int target = Arrays.stream(nums).sum() / k;
        int[] items = nums.clone();
        if (o[0]) {
            Arrays.sort(items);
            for (int a = 0, z = items.length - 1; a < z; a++, z--) {
                int t = items[a];
                items[a] = items[z];
                items[z] = t;
            }
        }
        nodes = 0;
        return countPlace(items, 0, new int[k], target, o[1], o[2]);
    }

    static boolean withRejects(int[] nums, int k, boolean[] o) {
        int total = Arrays.stream(nums).sum();
        if (total % k != 0 || Arrays.stream(nums).max().getAsInt() > total / k) return false;
        return countNodes(nums, k, o);
    }

    // DP trên tập con: dp[mask] = tải của giỏ đang đổ dở sau khi đã dùng các vật trong mask, -1 nếu không tới được.
    static boolean bitmaskDP(int[] nums, int k) {
        int total = Arrays.stream(nums).sum();
        if (total % k != 0) return false;
        int target = total / k;
        int n = nums.length;
        int[] dp = new int[1 << n];
        Arrays.fill(dp, -1);
        dp[0] = 0;
        for (int mask = 0; mask < 1 << n; mask++) {
            if (dp[mask] < 0) continue;
            for (int i = 0; i < n; i++) {
                if ((mask & (1 << i)) != 0 || dp[mask] + nums[i] > target) continue;
                dp[mask | (1 << i)] = (dp[mask] + nums[i]) % target;
            }
        }
        return dp[(1 << n) - 1] == 0;
    }

    // Đáp án mẫu: thử mọi cách gán mỗi vật vào một trong k giỏ (k^n cách), chỉ dùng cho n nhỏ.
    static boolean brute(int[] nums, int i, int[] loads) {
        if (i == nums.length) {
            for (int x : loads) if (x != loads[0]) return false;
            return true;
        }
        for (int b = 0; b < loads.length; b++) {
            loads[b] += nums[i];
            if (brute(nums, i + 1, loads)) return true;
            loads[b] -= nums[i];
        }
        return false;
    }

    static final boolean[][] VARIANTS = {
        {false, false, false}, {true, false, false}, {true, true, false}, {true, true, true}
    };

    static boolean allAgree(int[] nums, int k, boolean want) {
        if (canPartitionKSubsets(nums, k) != want || bitmaskDP(nums, k) != want) return false;
        for (boolean[] o : VARIANTS) if (withRejects(nums, k, o) != want) return false;
        return true;
    }

    static int ok = 0, total = 0;

    static void check(boolean cond) {
        total++;
        if (cond) ok++;
    }

    static int[] repeat(int v, int n) {
        int[] a = new int[n];
        Arrays.fill(a, v);
        return a;
    }

    static long seed = 2026;

    // Ngẫu nhiên: minstd (seed * 48271 mod 2^31 - 1), giống nhau ở cả bảy ngôn ngữ.
    static int rnd(int m) {
        seed = seed * 48271 % 2147483647L;
        return (int) (seed % m);
    }

    public static void main(String[] args) {
        Object[][] hand698 = {
            {new int[] {6, 1, 5, 2, 4, 3}, 3, true},
            {new int[] {5, 2, 5, 2, 5, 2, 5, 2}, 4, true},
            {new int[] {8, 1, 1, 1, 1}, 2, false}, // 8 lớn hơn mục tiêu 6
            {new int[] {3, 3, 3, 4}, 2, false}, // tổng 13 lẻ
            {new int[] {3, 3, 3, 3, 4, 4}, 4, false}, // mục tiêu 5, không vật nào ghép được với 3
            {new int[] {7, 2, 9}, 1, true},
            {repeat(1, 16), 16, true},
            {new int[] {9, 2, 4, 3, 3, 3, 3, 2, 5, 3, 6, 9}, 4, false},
        };
        for (Object[] c : hand698) check(allAgree((int[]) c[0], (int) c[1], (boolean) c[2]));

        Object[][] hand473 = {
            {new int[] {1, 1, 2, 2, 2}, true},
            {new int[] {3, 3, 3, 3, 4}, false},
            {repeat(100000000, 4), true},
            {new int[] {5, 5, 5, 5, 4, 4, 4, 4, 3, 3, 3, 3}, true},
            {repeat(1, 15), false}, // chu vi 15 không chia hết cho 4
        };
        for (Object[] c : hand473) {
            int[] sticks = (int[]) c[0];
            boolean want = (boolean) c[1];
            check(makesquare(sticks) == want && allAgree(sticks, 4, want));
        }

        for (int round = 0; round < 12; round++) {
            boolean good = true;
            for (int t = 0; t < 200; t++) {
                int n = 1 + rnd(7);
                int k = 1 + rnd(Math.min(4, n));
                int[] nums = new int[n];
                for (int i = 0; i < n; i++) nums[i] = 1 + rnd(6);
                if (!allAgree(nums, k, brute(nums, 0, new int[k]))) good = false;
            }
            check(good);
        }

        int[] fixed = {9, 2, 4, 3, 3, 3, 3, 2, 5, 3, 6, 9};
        long[] counts = new long[VARIANTS.length];
        for (int v = 0; v < VARIANTS.length; v++) {
            countNodes(fixed, 4, VARIANTS[v]);
            counts[v] = nodes;
        }
        System.out.println("nums cố định 12 số, k = 4, mục tiêu 13, không chia được:");
        System.out.println("không sắp xếp, không cắt nhánh: " + counts[0] + " nút");
        System.out.println("xếp vật lớn trước: " + counts[1] + " nút");
        System.out.println("+ cắt nhánh giỏ rỗng: " + counts[2] + " nút");
        System.out.println("+ bỏ giỏ cùng tải: " + counts[3] + " nút");
        check(Arrays.equals(counts, new long[] {447777, 18713, 782, 295}));

        System.out.println(ok + "/" + total + " ca đúng");
    }
}
