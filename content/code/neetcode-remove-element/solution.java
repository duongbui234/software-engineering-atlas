import java.util.Arrays;

class Solution {
  static int removeByShift(int[] nums, int val) {
    int read = 0;
    int end = nums.length;
    while (read < end) {
      if (nums[read] != val) {
        read++;
        continue;
      }
      for (int i = read + 1; i < end; i++) nums[i - 1] = nums[i];
      end--;
    }
    return end;
  }

  static int removeElement(int[] nums, int val) {
    int write = 0;
    for (int value : nums) {
      if (value != val) nums[write++] = value;
    }
    return write;
  }

  static int removeByTail(int[] nums, int val) {
    int read = 0;
    int end = nums.length;
    while (read < end) {
      if (nums[read] == val) nums[read] = nums[--end];
      else read++;
    }
    return end;
  }

  interface Solver { int run(int[] nums, int val); }
  record Case(int[] input, int val, int[] want) {}

  public static void main(String[] args) {
    Case[] cases = {
        new Case(new int[]{}, 3, new int[]{}),
        new Case(new int[]{4, 2, 4, 6, 4}, 4, new int[]{2, 6}),
        new Case(new int[]{5, 5, 5}, 5, new int[]{}),
        new Case(new int[]{3, 1, 3}, 100, new int[]{3, 1, 3}),
        new Case(new int[]{7, 4, 4}, 4, new int[]{7}),
        new Case(new int[]{4, 9, 9}, 4, new int[]{9, 9}),
        new Case(new int[]{2, 4, 4, 1}, 4, new int[]{2, 1}),
    };
    Solver[] methods = { Solution::removeByShift, Solution::removeElement, Solution::removeByTail };
    for (int method = 0; method < methods.length; method++) {
      for (Case tc : cases) {
        int[] nums = tc.input().clone();
        int k = methods[method].run(nums, tc.val());
        int[] got = Arrays.copyOf(nums, k);
        int[] want = tc.want().clone();
        if (method == 2) {
          Arrays.sort(got);
          Arrays.sort(want);
        }
        if (k != want.length || !Arrays.equals(got, want)) throw new AssertionError(Arrays.toString(got));
      }
    }
    int checks = cases.length * methods.length;
    System.out.printf("%d/%d ca đúng%n", checks, checks);
  }
}
