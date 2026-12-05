import java.util.*;

public class solution {
    static final int LIMIT = Integer.MAX_VALUE;

    // Cách 1: vét cạn. Thử từng số làm số hạng đầu, rồi đếm phần còn lại.
    static long countBrute(int[] nums, int target) {
        if (target == 0) return 1;
        long ways = 0;
        for (int x : nums) if (x <= target) ways += countBrute(nums, target - x);
        return ways;
    }

    // Cách 2: đệ quy có nhớ, chỉ đi qua các ô mà đích thật sự cần.
    static int countMemo(int[] nums, int target, Map<Integer, Integer> seen) {
        if (target == 0) return 1;
        Integer cached = seen.get(target);
        if (cached != null) return cached;
        int ways = 0;
        for (int x : nums) if (x <= target) ways += countMemo(nums, target - x, seen);
        seen.put(target, ways);
        return ways;
    }

    // Cách 3: điền bảng từ tổng 0 lên. Vòng tổng ở ngoài, vì số cuối của dãy có thể là bất kỳ số nào.
    static int combinationSum4(int[] nums, int target) {
        int[] ways = new int[target + 1];
        ways[0] = 1;
        for (int total = 1; total <= target; total++) {
            for (int x : nums) {
                if (x <= total) {
                    ways[total] = (int) Math.min(LIMIT, (long) ways[total] + ways[total - x]);
                }
            }
        }
        return ways[target];
    }

    public static void main(String[] args) {
        int[] tens = new int[100];
        for (int i = 0; i < 99; i++) tens[i] = 10 * (i + 1);
        tens[99] = 111;
        Object[][] cases = {
            {new int[]{1, 2, 3}, 4, 7},
            {new int[]{9}, 3, 0},
            {new int[]{3, 4}, 12, 2},
            {new int[]{2, 5, 7}, 10, 2},
            {new int[]{1}, 1, 1},
            {new int[]{5, 1, 8}, 20, 270},
            {new int[]{4, 2, 1}, 32, 39882198},
            {tens, 999, 1},
        };
        int ok = 0;
        for (Object[] c : cases) {
            int[] nums = (int[]) c[0];
            int target = (int) c[1], expected = (int) c[2];
            boolean good = combinationSum4(nums, target) == expected
                && countMemo(nums, target, new HashMap<>()) == expected;
            if (target <= 20) good = good && countBrute(nums, target) == expected;
            if (good) ok++;
            else System.out.println("sai: " + Arrays.toString(nums) + " " + target);
        }
        System.out.println(ok + "/" + cases.length + " ca đúng");
    }
}
