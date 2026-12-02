class Main {
    static int scan(int target, int[] a) {
        int best = a.length + 1;
        for (int left = 0; left < a.length; left++) {
            int sum = 0;
            for (int right = left; right < a.length; right++) {
                sum += a[right];
                if (sum >= target) {
                    best = Math.min(best, right - left + 1);
                    break;
                }
            }
        }
        return best <= a.length ? best : 0;
    }

    static int prefixSearch(int target, int[] a) {
        int n = a.length;
        int[] prefix = new int[n + 1];
        for (int i = 0; i < n; i++) prefix[i + 1] = prefix[i] + a[i];
        int best = n + 1;
        for (int left = 0; left < n; left++) {
            int lo = left + 1, hi = n + 1;
            int need = prefix[left] + target;
            while (lo < hi) {
                int mid = lo + (hi - lo) / 2;
                if (prefix[mid] < need) lo = mid + 1;
                else hi = mid;
            }
            if (lo <= n) best = Math.min(best, lo - left);
        }
        return best <= n ? best : 0;
    }

    static int window(int target, int[] a) {
        int left = 0, sum = 0, best = a.length + 1;
        for (int right = 0; right < a.length; right++) {
            sum += a[right];
            while (sum >= target) {
                best = Math.min(best, right - left + 1);
                sum -= a[left++];
            }
        }
        return best <= a.length ? best : 0;
    }

    record Case(int target, int[] a, int expected) {}

    public static void main(String[] args) {
        Case[] cases = {
            new Case(7, new int[]{2, 1, 5, 2, 3, 2}, 2),
            new Case(15, new int[]{5, 5, 5}, 3),
            new Case(16, new int[]{5, 5, 5}, 0),
            new Case(9, new int[]{1, 9, 1}, 1),
            new Case(5, new int[]{1, 1, 1, 1, 1, 1}, 5),
            new Case(6, new int[]{1, 2, 3, 4, 5}, 2),
            new Case(1000000000, new int[]{10000, 10000, 10000}, 0),
            new Case(3, new int[]{1, 1, 1, 4}, 1),
        };
        for (var c : cases) {
            if (scan(c.target(), c.a()) != c.expected() || prefixSearch(c.target(), c.a()) != c.expected() || window(c.target(), c.a()) != c.expected()) throw new AssertionError(c);
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }
}
