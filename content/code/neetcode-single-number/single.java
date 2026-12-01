import java.util.HashSet;
import java.util.Set;

class Single {
    static int singleByScan(int[] nums) {
        for (int i = 0; i < nums.length; i++) {
            boolean paired = false;
            for (int j = 0; j < nums.length; j++) {
                if (i != j && nums[i] == nums[j]) {
                    paired = true;
                    break;
                }
            }
            if (!paired) return nums[i];
        }
        throw new IllegalArgumentException("Expected one unpaired value");
    }

    static int singleBySet(int[] nums) {
        Set<Integer> unpaired = new HashSet<>();
        for (int value : nums) {
            if (!unpaired.remove(value)) unpaired.add(value);
        }
        return unpaired.iterator().next();
    }

    static int singleNumber(int[] nums) {
        int remaining = 0;
        for (int value : nums) remaining ^= value;
        return remaining;
    }

    public static void main(String[] args) {
        int[][] inputs = {
            {-7},
            {0, 6, 6},
            {11, -4, 11, 5, 5},
            {-2, -2, 9, 3, 3},
            {1, -30000, 1},
            {-30000, 0, 30000, 0, -30000},
        };
        int[] expected = {-7, 0, -4, 9, -30000, 30000};
        for (int i = 0; i < inputs.length; i++) {
            if (singleByScan(inputs[i]) != expected[i] ||
                singleBySet(inputs[i]) != expected[i] ||
                singleNumber(inputs[i]) != expected[i]) {
                throw new AssertionError("Case failed: " + i);
            }
        }
        System.out.printf("%d/%d ca đúng%n", inputs.length, inputs.length);
    }
}
