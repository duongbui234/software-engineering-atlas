class Main {
    static int reverseText(int x) {
        String text = Integer.toString(x);
        boolean negative = x < 0;
        String digits = new StringBuilder(negative ? text.substring(1) : text)
            .reverse().toString().replaceFirst("^0+", "");
        String limit = negative ? "2147483648" : "2147483647";
        if (digits.isEmpty() || (digits.length() == limit.length() && digits.compareTo(limit) > 0)) {
            return 0;
        }
        return Integer.parseInt((negative ? "-" : "") + digits);
    }

    static int reverseDigits(int x) {
        int acc = 0;
        while (x != 0) {
            int digit = x % 10;
            x /= 10;
            if (acc > 214748364 || (acc == 214748364 && digit > 7)) return 0;
            if (acc < -214748364 || (acc == -214748364 && digit < -8)) return 0;
            acc = acc * 10 + digit;
        }
        return acc;
    }

    public static void main(String[] args) {
        int[][] cases = {
            {72, 27},
            {-907, -709},
            {32000, 23},
            {-4600, -64},
            {0, 0},
            {-2147483648, 0},
            {2147483647, 0},
            {1463847412, 2147483641},
            {-1463847412, -2147483641},
            {1563847412, 0},
            {-1563847412, 0},
            {1000000003, 0},
        };
        for (int[] pair : cases) {
            int x = pair[0], want = pair[1];
            if (reverseText(x) != want || reverseDigits(x) != want) {
                throw new AssertionError("Sai ở đầu vào " + x);
            }
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }
}
