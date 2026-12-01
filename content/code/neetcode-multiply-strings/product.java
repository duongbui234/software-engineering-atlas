class Product {
    static String render(int[] digits) {
        int end = digits.length - 1;
        while (end > 0 && digits[end] == 0) end--;
        StringBuilder answer = new StringBuilder(end + 1);
        for (int k = end; k >= 0; k--) answer.append((char) ('0' + digits[k]));
        return answer.toString();
    }

    static String multiplyRows(String x, String y) {
        if (x.length() < y.length()) {
            String temp = x;
            x = y;
            y = temp;
        }
        int[] total = new int[x.length() + y.length()];
        for (int i = 0; i < y.length(); i++) {
            int[] row = new int[total.length];
            int factor = y.charAt(y.length() - 1 - i) - '0';
            int carry = 0;
            for (int j = 0; j < x.length(); j++) {
                int value = (x.charAt(x.length() - 1 - j) - '0') * factor + carry;
                row[i + j] = value % 10;
                carry = value / 10;
            }
            row[i + x.length()] = carry;

            carry = 0;
            for (int k = 0; k < total.length; k++) {
                int value = total[k] + row[k] + carry;
                total[k] = value % 10;
                carry = value / 10;
            }
        }
        return render(total);
    }

    static String multiplyColumns(String a, String b) {
        int[] digits = new int[a.length() + b.length()];
        for (int i = 0; i < a.length(); i++) {
            int left = a.charAt(a.length() - 1 - i) - '0';
            for (int j = 0; j < b.length(); j++) {
                digits[i + j] += left * (b.charAt(b.length() - 1 - j) - '0');
            }
        }
        for (int k = 0; k < digits.length - 1; k++) {
            digits[k + 1] += digits[k] / 10;
            digits[k] %= 10;
        }
        return render(digits);
    }

    public static void main(String[] args) {
        String nines = "9".repeat(200);
        String[][] cases = {
            {"41", "27", "1107"}, {"56", "9", "504"}, {"9", "56", "504"},
            {"0", "300", "0"}, {"1", "7000", "7000"}, {"98", "97", "9506"},
            {nines, nines, "9".repeat(199) + "8" + "0".repeat(199) + "1"}
        };
        for (String[] c : cases) {
            if (!multiplyRows(c[0], c[1]).equals(c[2]) || !multiplyColumns(c[0], c[1]).equals(c[2])) {
                throw new AssertionError(c[0] + " × " + c[1]);
            }
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }
}
