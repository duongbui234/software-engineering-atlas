import java.util.Arrays;

class Station {
    static int singleNumber(int[] nums) {
        int result = 0;
        for (int n : nums) result ^= n;
        return result;
    }

    static int missingNumber(int[] nums) {
        int result = nums.length;
        for (int i = 0; i < nums.length; i++) result ^= i ^ nums[i];
        return result;
    }

    static int hammingWeight(int n) {
        int count = 0;
        while (n != 0) {
            n &= n - 1;
            count++;
        }
        return count;
    }

    static int[] countBits(int n) {
        int[] counts = new int[n + 1];
        for (int i = 1; i <= n; i++) counts[i] = 1 + counts[i & (i - 1)];
        return counts;
    }

    static int reverseBits(int n) {
        int result = 0;
        for (int i = 0; i < 32; i++) {
            result = (result << 1) | (n & 1);
            n >>>= 1;
        }
        return result;
    }

    static int getSum(int a, int b) {
        while (b != 0) {
            int carry = (a & b) << 1;
            a ^= b;
            b = carry;
        }
        return a;
    }

    public static void main(String[] args) {
        boolean[] cases = {
            singleNumber(new int[]{4, -7, 8, 4, 8}) == -7,
            singleNumber(new int[]{0, 6, 6}) == 0,
            missingNumber(new int[]{4, 1, 0, 3}) == 2,
            missingNumber(new int[]{1}) == 0,
            missingNumber(new int[]{0}) == 1,
            hammingWeight(44) == 3,
            hammingWeight(2147483647) == 31,
            hammingWeight(0) == 0,
            Arrays.equals(countBits(5), new int[]{0, 1, 1, 2, 1, 2}),
            Arrays.equals(countBits(0), new int[]{0}),
            reverseBits(6) == 1610612736,
            Integer.toUnsignedLong(reverseBits(1)) == 2147483648L,
            reverseBits(0) == 0,
            getSum(7, 1) == 8,
            getSum(-1, 1) == 0,
            getSum(-28, -3) == -31
        };
        for (int i = 0; i < cases.length; i++) {
            if (!cases[i]) throw new AssertionError("case " + (i + 1));
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }
}
