import java.util.Arrays;

class Solution {
  static int deduplicateByShift(int[] nums) {
    int end = nums.length;
    int read = 1;
    while (read < end) {
      if (nums[read] != nums[read - 1]) {
        read++;
        continue;
      }
      for (int i = read + 1; i < end; i++) nums[i - 1] = nums[i];
      end--;
    }
    return end;
  }

  static int removeDuplicates(int[] nums) {
    int write = 0;
    for (int value : nums) {
      if (write == 0 || value != nums[write - 1]) nums[write++] = value;
    }
    return write;
  }

  interface Solver { int run(int[] nums); }
  record Case(int[] input, int[] want) {}

  public static void main(String[] args) {
    Case[] cases = {
        new Case(new int[]{7}, new int[]{7}),
        new Case(new int[]{-8, -8, -5, -5, 6}, new int[]{-8, -5, 6}),
        new Case(new int[]{7, 7, 7, 7}, new int[]{7}),
        new Case(new int[]{-2, -1, 0, 1}, new int[]{-2, -1, 0, 1}),
        new Case(new int[]{-100, -100, 0, 100, 100}, new int[]{-100, 0, 100}),
        new Case(new int[]{1, 1, 1, 2, 2, 3}, new int[]{1, 2, 3}),
    };
    Solver[] methods = { Solution::deduplicateByShift, Solution::removeDuplicates };
    for (Solver solve : methods) {
      for (Case tc : cases) {
        int[] nums = tc.input().clone();
        int k = solve.run(nums);
        if (k != tc.want().length || !Arrays.equals(Arrays.copyOf(nums, k), tc.want())) {
          throw new AssertionError(Arrays.toString(nums));
        }
      }
    }
    int checks = cases.length * methods.length;
    System.out.printf("%d/%d ca đúng%n", checks, checks);
  }
}
