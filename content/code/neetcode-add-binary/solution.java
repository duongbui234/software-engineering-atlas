// LeetCode 67: Add Binary. Chạy: java solution.java
import java.math.BigInteger;

public class solution {
    // BEGIN SOLUTION
    // Cách 1: cộng bằng XOR và AND theo lượt, như Sum of Two Integers nhưng trên mảng bit.
    // Mỗi lượt: tổng tạm = x XOR y, số nhớ = (x AND y) dịch sang trái một cột.
    // Lặp tới khi hết số nhớ. Chuỗi số nhớ dài thì cần tới n lượt, mỗi lượt O(n).
    static String addBinaryRounds(String a, String b) {
        int size = Math.max(a.length(), b.length()) + 1; // tổng dài thêm tối đa một bit
        // mảng bit đảo ngược: ô 0 là bit thấp nhất (ký tự cuối chuỗi)
        int[] x = new int[size], y = new int[size];
        for (int i = 0; i < a.length(); i++) x[i] = a.charAt(a.length() - 1 - i) - '0';
        for (int i = 0; i < b.length(); i++) y[i] = b.charAt(b.length() - 1 - i) - '0';
        while (hasOne(y)) {
            int[] sum = new int[size], carry = new int[size];
            for (int i = 0; i < size; i++) {
                sum[i] = x[i] ^ y[i];
                if (i + 1 < size) carry[i + 1] = x[i] & y[i];
            }
            x = sum;
            y = carry;
        }
        int top = size - 1;
        while (top > 0 && x[top] == 0) top--; // bỏ số 0 thừa ở đầu, giữ lại ít nhất "0"
        StringBuilder sb = new StringBuilder();
        for (int i = top; i >= 0; i--) sb.append(x[i]);
        return sb.toString();
    }

    static boolean hasOne(int[] bits) {
        for (int bit : bits) if (bit == 1) return true;
        return false;
    }

    // Cách 2: đặt tính cột. Đi từ cuối hai chuỗi, cộng hai chữ số và số nhớ,
    // ghi bit thấp của tổng, mang bit cao sang cột kế. Một lượt O(max(m, n)).
    static String addBinary(String a, String b) {
        StringBuilder sb = new StringBuilder(); // không dùng String += trong vòng lặp
        int i = a.length() - 1, j = b.length() - 1, carry = 0;
        while (i >= 0 || j >= 0 || carry > 0) {
            int sum = carry;
            if (i >= 0) sum += a.charAt(i--) - '0';
            if (j >= 0) sum += b.charAt(j--) - '0';
            sb.append((char) ('0' + (sum & 1)));
            carry = sum >> 1;
        }
        return sb.reverse().toString();
    }
    // END SOLUTION

    static long seed = 2024;

    static int rand(int m) {
        seed = seed * 48271 % 2147483647; // long: tích vượt int
        return (int) (seed % m);
    }

    static String randomBinary() {
        int length = 1 + rand(80);
        if (length == 1) return String.valueOf(rand(2));
        StringBuilder sb = new StringBuilder("1"); // không có số 0 ở đầu
        for (int k = 1; k < length; k++) sb.append(rand(2));
        return sb.toString();
    }

    public static void main(String[] args) {
        String ones70 = "1".repeat(70);
        String[][] cases = {
            {"0", "0", "0"},
            {"1", "1", "10"},
            {"110", "11", "1001"},
            {"1", "111", "1000"},
            {"1111", "1111", "11110"},
            {"100", "1", "101"},
            {"0", "1011", "1011"},
            {ones70, "1", "1" + "0".repeat(70)}, // 71 bit: vượt mọi kiểu số nguyên 64 bit
        };
        int ok = 0;
        for (String[] c : cases) {
            String r = addBinaryRounds(c[0], c[1]), col = addBinary(c[0], c[1]);
            if (r.equals(c[2]) && col.equals(c[2])) ok++;
            else System.out.println("sai ở " + c[0] + " + " + c[1] + ": " + r + " " + col);
        }
        // Ca 9: 300 cặp ngẫu nhiên dài tới 80 bit (bộ sinh Park-Miller cố định).
        // Hai cách phải khớp nhau và khớp BigInteger.
        boolean agree = true;
        for (int t = 0; t < 300; t++) {
            String a = randomBinary(), b = randomBinary();
            String want = new BigInteger(a, 2).add(new BigInteger(b, 2)).toString(2);
            if (!addBinaryRounds(a, b).equals(want) || !addBinary(a, b).equals(want)) {
                agree = false;
                System.out.println("lệch ở " + a + " + " + b);
            }
        }
        if (agree) ok++;
        System.out.println(ok + "/" + (cases.length + 1) + " ca đúng");
    }
}
