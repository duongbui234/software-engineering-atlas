class Power {
    static double powerLinear(double x, int n) {
        if (n < 0) x = 1 / x;
        double answer = 1;
        for (long e = Math.abs((long) n); e > 0; e--) answer *= x;
        return answer;
    }

    static double powerBinary(double x, int n) {
        if (n < 0) x = 1 / x;
        double answer = 1;
        for (long e = Math.abs((long) n); e > 0; e /= 2) {
            if (e % 2 == 1) answer *= x;
            if (e > 1) x *= x;
        }
        return answer;
    }

    record Case(double x, int n, double want) {}

    public static void main(String[] args) {
        Case[] cases = {
            new Case(3, 5, 243), new Case(2, -5, 0.03125), new Case(-2, 3, -8),
            new Case(0.5, -3, 8), new Case(0, 7, 0), new Case(4, 0, 1),
            new Case(1.1, 3, 1.331),
            new Case(-1, Integer.MIN_VALUE, 1), new Case(-1, Integer.MAX_VALUE, -1)
        };
        for (Case c : cases) {
            double tolerance = 1e-12 * Math.abs(c.want());
            if (!(Math.abs(powerBinary(c.x(), c.n()) - c.want()) <= tolerance)
                || (Math.abs((long) c.n()) <= 10_000
                    && !(Math.abs(powerLinear(c.x(), c.n()) - c.want()) <= tolerance))) {
                throw new AssertionError(c);
            }
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }
}
