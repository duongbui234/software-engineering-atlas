class SumOfTwoIntegers {
    static int sumOneBitAtATime(int a, int b) {
        int out = 0;
        int carry = 0;
        for (int flag = 1; flag != 0; flag <<= 1) {
            int left = (a & flag) == 0 ? 0 : 1;
            int right = (b & flag) == 0 ? 0 : 1;
            int different = left ^ right;
            if ((different ^ carry) != 0) out |= flag;
            carry = (left & right) | (different & carry);
        }
        return out;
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
        int[][] cases = {
            {0, 0, 0}, {5, 3, 8}, {18, 9, 27}, {-1, 1, 0},
            {-9, 4, -5}, {-6, -13, -19}, {-1000, -1000, -2000},
            {1000, 1000, 2000}, {511, 1, 512}, {0, -23, -23}
        };
        for (int[] c : cases) {
            if (sumOneBitAtATime(c[0], c[1]) != c[2] || getSum(c[0], c[1]) != c[2]) {
                throw new AssertionError(java.util.Arrays.toString(c));
            }
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }
}
