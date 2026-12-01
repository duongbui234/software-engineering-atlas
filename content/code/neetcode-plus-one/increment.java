import java.util.Arrays;

class Increment {
    static int[] plusOneFull(int[] digits) {
        int[] result = new int[digits.length + 1];
        int carry = 1;
        for (int i = digits.length - 1; i >= 0; i--) {
            int sum = digits[i] + carry;
            result[i + 1] = sum % 10;
            carry = sum / 10;
        }
        result[0] = carry;
        return carry == 0 ? Arrays.copyOfRange(result, 1, result.length) : result;
    }

    static int[] plusOne(int[] digits) {
        for (int i = digits.length - 1; i >= 0; i--) {
            if (digits[i] < 9) {
                digits[i]++;
                return digits;
            }
            digits[i] = 0;
        }
        int[] result = new int[digits.length + 1];
        result[0] = 1;
        return result;
    }

    record Test(int[] digits, int[] want) {}

    public static void main(String[] args) {
        int[] allNines = new int[100];
        Arrays.fill(allNines, 9);
        int[] nextPower = new int[101];
        nextPower[0] = 1;
        int[] powerOfTen = new int[100];
        powerOfTen[0] = 1;
        int[] afterPower = powerOfTen.clone();
        afterPower[99] = 1;
        var cases = new Test[]{
            new Test(new int[]{0}, new int[]{1}),
            new Test(new int[]{8}, new int[]{9}),
            new Test(new int[]{1, 2, 9, 9}, new int[]{1, 3, 0, 0}),
            new Test(new int[]{9, 0, 9}, new int[]{9, 1, 0}),
            new Test(new int[]{9}, new int[]{1, 0}),
            new Test(allNines, nextPower),
            new Test(powerOfTen, afterPower)
        };
        for (var test : cases) {
            if (!Arrays.equals(plusOneFull(test.digits().clone()), test.want())
                    || !Arrays.equals(plusOne(test.digits().clone()), test.want())) {
                throw new AssertionError(Arrays.toString(test.digits()));
            }
        }
        System.out.println(cases.length + "/" + cases.length + " ca đúng");
    }
}
