import java.util.*;

class Quadruplets {
    static List<List<Integer>> brute(int[] nums, int target) {
        int[] a = nums.clone();
        Arrays.sort(a);
        var distinct = new HashSet<List<Integer>>();
        for (int i = 0; i < a.length - 3; i++)
            for (int j = i + 1; j < a.length - 2; j++)
                for (int lo = j + 1; lo < a.length - 1; lo++)
                    for (int hi = lo + 1; hi < a.length; hi++)
                        if ((long) a[i] + a[j] + a[lo] + a[hi] == target)
                            distinct.add(List.of(a[i], a[j], a[lo], a[hi]));
        return new ArrayList<>(distinct);
    }

    static List<List<Integer>> fourSum(int[] nums, int target) {
        int[] a = nums.clone();
        Arrays.sort(a);
        var out = new ArrayList<List<Integer>>();
        for (int i = 0; i < a.length - 3; i++) {
            if (i > 0 && a[i] == a[i - 1]) continue;
            for (int j = i + 1; j < a.length - 2; j++) {
                if (j > i + 1 && a[j] == a[j - 1]) continue;
                int lo = j + 1, hi = a.length - 1;
                while (lo < hi) {
                    long sum = (long) a[i] + a[j] + a[lo] + a[hi];
                    if (sum < target) lo++;
                    else if (sum > target) hi--;
                    else {
                        out.add(List.of(a[i], a[j], a[lo], a[hi]));
                        lo++;
                        hi--;
                        while (lo < hi && a[lo] == a[lo - 1]) lo++;
                        while (lo < hi && a[hi] == a[hi + 1]) hi--;
                    }
                }
            }
        }
        return out;
    }

    record Test(int[] nums, int target, List<List<Integer>> expected) {}

    static boolean same(List<List<Integer>> got, List<List<Integer>> expected) {
        return got.size() == expected.size() && new HashSet<>(got).containsAll(expected);
    }

    public static void main(String[] args) {
        Test[] tests = {
            new Test(new int[]{3, 0, 1, -1, 2, -2}, 2, List.of(List.of(-2, -1, 2, 3), List.of(-2, 0, 1, 3), List.of(-1, 0, 1, 2))),
            new Test(new int[]{1, 1, 1, 1, 1}, 4, List.of(List.of(1, 1, 1, 1))),
            new Test(new int[]{1, 2, 3}, 6, List.of()),
            new Test(new int[]{1000000000, 1000000000, 1000000000, 1000000000}, -294967296, List.of()),
            new Test(new int[]{-1000000000, -1000000000, -1000000000, -1000000000}, 294967296, List.of()),
            new Test(new int[]{-1000000000, 1000000000, -1000000000, 1000000000}, 0, List.of(List.of(-1000000000, -1000000000, 1000000000, 1000000000))),
            new Test(new int[]{1, 1, 2, 2, 3, 3}, 8, List.of(List.of(1, 1, 3, 3), List.of(1, 2, 2, 3))),
        };
        for (Test t : tests) {
            if (!same(brute(t.nums(), t.target()), t.expected()) ||
                !same(fourSum(t.nums(), t.target()), t.expected())) throw new AssertionError();
        }
        System.out.printf("%d/%d ca đúng%n", tests.length, tests.length);
    }
}
