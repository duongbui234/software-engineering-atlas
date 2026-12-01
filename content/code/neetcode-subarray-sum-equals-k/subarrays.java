import java.util.HashMap;

class Subarrays {
    static int scan(int[] nums, int k) {
        int count = 0;
        for (int lo = 0; lo < nums.length; lo++) {
            int sum = 0;
            for (int hi = lo; hi < nums.length; hi++) {
                sum += nums[hi];
                if (sum == k) count++;
            }
        }
        return count;
    }

    static int subarraySum(int[] nums, int k) {
        var freq = new HashMap<Integer, Integer>();
        freq.put(0, 1);
        int prefix = 0, count = 0;
        for (int value : nums) {
            prefix += value;
            count += freq.getOrDefault(prefix - k, 0);
            freq.merge(prefix, 1, Integer::sum);
        }
        return count;
    }

    record Test(int[] nums, int k, int expected) {}

    public static void main(String[] args) {
        Test[] tests = {
            new Test(new int[]{2,-2,2},2,3), new Test(new int[]{0,0,0},0,6), new Test(new int[]{7},0,0),
            new Test(new int[]{-2,0,-2},-2,4), new Test(new int[]{7},7,1), new Test(new int[]{0,1,0,1},1,6),
        };
        for (Test t : tests) {
            if (scan(t.nums(), t.k()) != t.expected() || subarraySum(t.nums(), t.k()) != t.expected())
                throw new AssertionError();
        }
        System.out.printf("%d/%d ca đúng%n", tests.length, tests.length);
    }
}
