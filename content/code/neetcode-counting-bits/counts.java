import java.util.Arrays;

class Counts {
    static int[] countBitsByShift(int n) {
        int[] counts = new int[n + 1];
        for (int i = 1; i <= n; i++) {
            for (int bits = i; bits != 0; bits >>>= 1) {
                counts[i] += bits & 1;
            }
        }
        return counts;
    }

    static int[] countBits(int n) {
        int[] counts = new int[n + 1];
        for (int i = 1; i <= n; i++) {
            counts[i] = counts[i >>> 1] + (i & 1);
        }
        return counts;
    }

    public static void main(String[] args) {
        int[] cases = {0, 1, 3, 6, 7, 8, 16, 100000};
        for (int n : cases) {
            int[] expected = new int[n + 1];
            for (int i = 0; i <= n; i++) {
                expected[i] = Integer.bitCount(i);
            }
            if (!Arrays.equals(countBitsByShift(n), expected) ||
                !Arrays.equals(countBits(n), expected)) {
                throw new AssertionError("n = " + n);
            }
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }
}
