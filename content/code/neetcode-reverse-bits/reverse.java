class ReverseBits {
    static int reverseString(int n) {
        String word = Integer.toBinaryString(n);
        word = "0".repeat(32 - word.length()) + word;
        return Integer.parseUnsignedInt(new StringBuilder(word).reverse().toString(), 2);
    }

    static int reverseBits(int n) {
        int reversed = 0;
        for (int step = 0; step < 32; step++) {
            reversed = (reversed << 1) | (n & 1);
            n >>>= 1;
        }
        return reversed;
    }

    static int reverseGroups(int word) {
        word = ((word >>> 1) & 0x55555555) | ((word & 0x55555555) << 1);
        word = ((word >>> 2) & 0x33333333) | ((word & 0x33333333) << 2);
        word = ((word >>> 4) & 0x0f0f0f0f) | ((word & 0x0f0f0f0f) << 4);
        word = ((word >>> 8) & 0x00ff00ff) | ((word & 0x00ff00ff) << 8);
        return (word >>> 16) | (word << 16);
    }

    public static void main(String[] args) {
        int[][] cases = {
            {0, 0}, {2, 0x40000000}, {6, 0x60000000},
            {0x40000000, 2}, {0x7ffffffe, 0x7ffffffe},
            {0x01020304, 0x20c04080}, {0x55555554, 0x2aaaaaaa}
        };
        for (int[] c : cases) {
            if (reverseString(c[0]) != c[1] || reverseBits(c[0]) != c[1] ||
                reverseGroups(c[0]) != c[1]) {
                throw new AssertionError(c[0]);
            }
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }
}
