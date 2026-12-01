class Missing {
    static int missingByScan(int[] nums) {
        for (int candidate = 0; candidate <= nums.length; candidate++) {
            boolean found = false;
            for (int value : nums) {
                if (candidate == value) {
                    found = true;
                    break;
                }
            }
            if (!found) return candidate;
        }
        throw new IllegalArgumentException("Expected one missing value");
    }

    static int missingByMarker(int[] nums) {
        boolean[] seen = new boolean[nums.length + 1];
        for (int value : nums) seen[value] = true;
        for (int i = 0; i < seen.length; i++) {
            if (!seen[i]) return i;
        }
        throw new IllegalArgumentException("Expected one missing value");
    }

    static int missingBySum(int[] nums) {
        int n = nums.length;
        int remaining = n * (n + 1) / 2;
        for (int value : nums) remaining -= value;
        return remaining;
    }

    static int missingNumber(int[] nums) {
        int remaining = nums.length;
        for (int i = 0; i < nums.length; i++) remaining ^= i ^ nums[i];
        return remaining;
    }

    public static void main(String[] args) {
        int[][] inputs = {
            {0},
            {1},
            {4, 2, 1, 0},
            {3, 2, 1},
            {4, 2, 0, 1, 3},
            {5, 6, 0, 2, 1, 4},
            {2, 0},
        };
        int[] expected = {1, 0, 3, 0, 5, 3, 1};
        for (int i = 0; i < inputs.length; i++) {
            if (missingByScan(inputs[i]) != expected[i] ||
                missingByMarker(inputs[i]) != expected[i] ||
                missingBySum(inputs[i]) != expected[i] ||
                missingNumber(inputs[i]) != expected[i]) {
                throw new AssertionError("Case failed: " + i);
            }
        }
        System.out.printf("%d/%d ca đúng%n", inputs.length, inputs.length);
    }
}
