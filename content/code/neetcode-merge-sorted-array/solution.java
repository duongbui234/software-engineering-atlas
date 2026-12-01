import java.util.Arrays;

class Solution {
  static void mergeBySorting(int[] a, int m, int[] b, int n) {
    for (int j = 0; j < n; j++) a[m + j] = b[j];
    Arrays.sort(a);
  }

  static void mergeWithBuffer(int[] a, int m, int[] b, int n) {
    int[] left = Arrays.copyOf(a, m);
    int i = 0;
    int j = 0;
    for (int write = 0; write < m + n; write++) {
      if (i < m && (j == n || left[i] <= b[j])) a[write] = left[i++];
      else a[write] = b[j++];
    }
  }

  static void merge(int[] a, int m, int[] b, int n) {
    int i = m;
    int j = n;
    int write = m + n;
    while (j > 0) {
      write--;
      if (i > 0 && a[i - 1] > b[j - 1]) a[write] = a[--i];
      else a[write] = b[--j];
    }
  }

  interface Solver { void run(int[] a, int m, int[] b, int n); }
  record Case(int[] input, int m, int[] b, int[] want) {}

  public static void main(String[] args) {
    Case[] cases = {
        new Case(new int[]{3, 8, 0, 0}, 2, new int[]{1, 10}, new int[]{1, 3, 8, 10}),
        new Case(new int[]{0, 0}, 0, new int[]{-2, 0}, new int[]{-2, 0}),
        new Case(new int[]{-2, 8}, 2, new int[]{}, new int[]{-2, 8}),
        new Case(new int[]{-6, 0, 0, 0}, 2, new int[]{-5, 0}, new int[]{-6, -5, 0, 0}),
        new Case(new int[]{9, 12, 0, 0}, 2, new int[]{-2, 3}, new int[]{-2, 3, 9, 12}),
        new Case(new int[]{1, 2, 0, 0}, 2, new int[]{3, 4}, new int[]{1, 2, 3, 4}),
        new Case(new int[]{-1000000000, 0, 0}, 1, new int[]{2, 1000000000}, new int[]{-1000000000, 2, 1000000000}),
    };
    Solver[] methods = { Solution::mergeBySorting, Solution::mergeWithBuffer, Solution::merge };
    for (Solver solve : methods) {
      for (Case tc : cases) {
        int[] a = tc.input().clone();
        solve.run(a, tc.m(), tc.b(), tc.b().length);
        if (!Arrays.equals(a, tc.want())) throw new AssertionError(Arrays.toString(a));
      }
    }
    int checks = cases.length * methods.length;
    System.out.printf("%d/%d ca đúng%n", checks, checks);
  }
}
