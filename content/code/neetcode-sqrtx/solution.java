class Main {
    static int linearSqrt(int x) {
        int root = 0;
        while (root + 1 <= x / (root + 1)) {
            root++;
        }
        return root;
    }

    static int integerSqrt(int x) {
        int lo = 0;
        int hi = x;
        while (lo < hi) {
            int gap = hi - lo;
            int mid = lo + gap / 2 + gap % 2;
            if (mid <= x / mid) {
                lo = mid;
            } else {
                hi = mid - 1;
            }
        }
        return lo;
    }

    public static void main(String[] args) {
        int[][] cases = {
            {0, 0}, {1, 1}, {2, 1}, {15, 3}, {16, 4}, {17, 4},
            {123456789, 11111}, {2147395599, 46339}, {2147395600, 46340}, {2147483647, 46340},
        };
        for (int[] test : cases) {
            int x = test[0];
            int expected = test[1];
            if (linearSqrt(x) != expected || integerSqrt(x) != expected) {
                throw new AssertionError(x);
            }
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }
}
