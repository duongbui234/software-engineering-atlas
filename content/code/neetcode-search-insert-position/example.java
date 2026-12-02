class Demo {
    static int scan(int[] a, int x) {
        for (int i = 0; i < a.length; i++) if (a[i] >= x) return i;
        return a.length;
    }

    static int lowerBound(int[] a, int x) {
        int lo = 0, hi = a.length;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (a[mid] < x) lo = mid + 1;
            else hi = mid;
        }
        return lo;
    }

    record Case(int[] a, int x, int expected) {}

    public static void main(String[] args) {
        Case[] cases = {
            new Case(new int[]{-8, -2, 4, 11}, 4, 2),
            new Case(new int[]{-8, -2, 4, 11}, 0, 2),
            new Case(new int[]{-8, -2, 4, 11}, -10, 0),
            new Case(new int[]{-8, -2, 4, 11}, 20, 4),
            new Case(new int[]{3}, 2, 0),
            new Case(new int[]{3}, 4, 1),
        };
        for (int i = 0; i < cases.length; i++) {
            Case c = cases[i];
            if (scan(c.a(), c.x()) != c.expected() || lowerBound(c.a(), c.x()) != c.expected()) {
                throw new AssertionError("case " + (i + 1));
            }
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }
}
