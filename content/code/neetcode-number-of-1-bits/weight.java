class Weight {
    static int countByShift(int n) {
        int count = 0;
        while (n != 0) {
            count += n & 1;
            n >>>= 1;
        }
        return count;
    }

    static int hammingWeight(int n) {
        int count = 0;
        while (n != 0) {
            n &= n - 1;
            count++;
        }
        return count;
    }

    public static void main(String[] args) {
        int[][] cases = {{0, 0}, {1, 1}, {3, 2}, {21, 3}, {42, 3},
                         {1023, 10}, {1 << 30, 1}, {Integer.MAX_VALUE, 31}};
        for (int[] test : cases) {
            int n = test[0], expected = test[1];
            if (countByShift(n) != expected || hammingWeight(n) != expected) {
                throw new AssertionError("n = " + n);
            }
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }
}
