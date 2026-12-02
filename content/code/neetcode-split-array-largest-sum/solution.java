import java.util.Arrays;

class Main {
    static int[] prefixSums(int[] nums) {
        int[] prefix = new int[nums.length + 1];
        for (int i = 0; i < nums.length; i++) {
            prefix[i + 1] = prefix[i] + nums[i];
        }
        return prefix;
    }

    static int splitBrute(int[] nums, int k) {
        return firstCut(prefixSums(nums), 0, k);
    }

    static int firstCut(int[] prefix, int start, int groups) {
        int n = prefix.length - 1;
        if (groups == 1) {
            return prefix[n] - prefix[start];
        }
        int best = Integer.MAX_VALUE;
        for (int end = start + 1; end <= n - groups + 1; end++) {
            int head = prefix[end] - prefix[start];
            best = Math.min(best, Math.max(head, firstCut(prefix, end, groups - 1)));
        }
        return best;
    }

    static int splitDp(int[] nums, int k) {
        int n = nums.length;
        int[] prefix = prefixSums(nums);
        int[] previous = prefix;
        for (int groups = 2; groups <= k; groups++) {
            int[] current = new int[n + 1];
            for (int end = groups; end <= n; end++) {
                current[end] = Integer.MAX_VALUE;
                for (int cut = groups - 1; cut < end; cut++) {
                    int last = prefix[end] - prefix[cut];
                    current[end] = Math.min(current[end], Math.max(previous[cut], last));
                }
            }
            previous = current;
        }
        return previous[n];
    }

    static boolean fits(int[] nums, int k, int limit) {
        int groups = 1;
        int sum = 0;
        for (int value : nums) {
            if (sum + value > limit) {
                if (++groups > k) {
                    return false;
                }
                sum = 0;
            }
            sum += value;
        }
        return true;
    }

    static int splitArray(int[] nums, int k) {
        int lo = 0;
        int hi = 0;
        for (int value : nums) {
            lo = Math.max(lo, value);
            hi += value;
        }
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (fits(nums, k, mid)) {
                hi = mid;
            } else {
                lo = mid + 1;
            }
        }
        return lo;
    }

    record Case(int[] nums, int k, int expected) {}

    public static void main(String[] args) {
        Case[] cases = {
            new Case(new int[]{7, 0, 4, 5, 2}, 4, 7),
            new Case(new int[]{8, 2, 5, 3}, 2, 10),
            new Case(new int[]{0, 0, 0}, 3, 0),
            new Case(new int[]{7}, 1, 7),
            new Case(new int[]{1, 2, 6, 1}, 2, 7),
            new Case(new int[]{5, 1, 0, 4, 2}, 1, 12),
            new Case(new int[]{5, 1, 0, 4, 2}, 5, 5),
            new Case(new int[]{2, 2, 2, 2, 2}, 2, 6),
        };
        for (Case test : cases) {
            if (splitBrute(test.nums(), test.k()) != test.expected()
                    || splitDp(test.nums(), test.k()) != test.expected()
                    || splitArray(test.nums(), test.k()) != test.expected()) {
                throw new AssertionError(Arrays.toString(test.nums()));
            }
        }
        int[] large = new int[1000];
        Arrays.fill(large, 1_000_000);
        if (splitArray(large, 50) != 20_000_000) {
            throw new AssertionError("wrong maximum-length split");
        }
        int count = cases.length + 1;
        System.out.printf("%d/%d ca đúng%n", count, count);
    }
}
