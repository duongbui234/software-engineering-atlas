import java.util.Arrays;

class Station {
    static int digitSquareSum(int n) {
        int sum = 0;
        while (n > 0) {
            int digit = n % 10;
            sum += digit * digit;
            n /= 10;
        }
        return sum;
    }

    static boolean isHappy(int n) {
        int slow = n, fast = n;
        do {
            slow = digitSquareSum(slow);
            fast = digitSquareSum(digitSquareSum(fast));
        } while (slow != fast);
        return slow == 1;
    }

    static int[] plusOne(int[] digits) {
        for (int i = digits.length - 1; i >= 0; i--) {
            if (digits[i] < 9) {
                digits[i]++;
                return digits;
            }
            digits[i] = 0;
        }
        int[] longer = new int[digits.length + 1];
        longer[0] = 1;
        return longer;
    }

    static double power(double base, int n) {
        long exponent = n;
        if (exponent < 0) {
            base = 1 / base;
            exponent = -exponent;
        }
        double result = 1;
        while (exponent > 0) {
            if (exponent % 2 == 1) result *= base;
            exponent /= 2;
            if (exponent > 0) base *= base;
        }
        return result;
    }

    static String multiply(String a, String b) {
        int[] columns = new int[a.length() + b.length()];
        for (int i = 0; i < a.length(); i++) {
            for (int j = 0; j < b.length(); j++) {
                columns[i + j + 1] += (a.charAt(i) - '0') * (b.charAt(j) - '0');
            }
        }
        for (int i = columns.length - 1; i > 0; i--) {
            columns[i - 1] += columns[i] / 10;
            columns[i] %= 10;
        }
        StringBuilder result = new StringBuilder();
        for (int digit : columns) {
            if (digit != 0 || result.length() > 0) result.append(digit);
        }
        return result.length() == 0 ? "0" : result.toString();
    }

    static int reverse(int n) {
        int result = 0;
        while (n != 0) {
            int digit = n % 10;
            n /= 10;
            if (result > 214748364 || (result == 214748364 && digit > 7) ||
                result < -214748364 || (result == -214748364 && digit < -8)) return 0;
            result = result * 10 + digit;
        }
        return result;
    }

    public static void main(String[] args) {
        boolean[] cases = {
            isHappy(7),
            !isHappy(2),
            Arrays.equals(plusOne(new int[]{2, 9, 9}), new int[]{3, 0, 0}),
            Arrays.equals(plusOne(new int[]{9, 9}), new int[]{1, 0, 0}),
            power(2, -3) == 0.125,
            power(-1, Integer.MIN_VALUE) == 1,
            multiply("23", "47").equals("1081"),
            multiply("0", "88").equals("0"),
            reverse(-1200) == -21,
            reverse(1534236469) == 0,
            reverse(-2147483412) == -2143847412
        };
        for (int i = 0; i < cases.length; i++) {
            if (!cases[i]) throw new AssertionError("case " + (i + 1));
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }
}
