// LeetCode 1071: Greatest Common Divisor of Strings. Chạy: java solution.java
public class solution {
    // BEGIN SOLUTION
    // Cách 1: vét cạn. Thử mọi độ dài k từ lớn tới nhỏ. k phải chia hết cả hai độ dài,
    // và lặp tiền tố dài k đúng số lần phải dựng lại được cả hai chuỗi.
    static String gcdOfStringsBrute(String str1, String str2) {
        for (int k = Math.min(str1.length(), str2.length()); k >= 1; k--) {
            if (str1.length() % k != 0 || str2.length() % k != 0) continue;
            String base = str1.substring(0, k);
            if (base.repeat(str1.length() / k).equals(str1) && base.repeat(str2.length() / k).equals(str2)) return base;
        }
        return "";
    }

    // Cách 2: Euclid trên chuỗi. Chuỗi dài phải bắt đầu bằng chuỗi ngắn;
    // cắt bỏ phần đầu đó rồi lặp lại, giống thay (a, b) bằng (a − b, b).
    static String gcdOfStringsEuclid(String str1, String str2) {
        String a = str1, b = str2;
        while (!a.isEmpty() && !b.isEmpty()) {
            if (a.length() < b.length()) {
                String t = a;
                a = b;
                b = t;
            }
            if (!a.startsWith(b)) return "";
            a = a.substring(b.length());
        }
        return a.isEmpty() ? b : a;
    }

    // Cách 3: hai chuỗi có ước chung khi và chỉ khi ghép hai chiều cho cùng kết quả.
    // Khi đó ước lớn nhất là tiền tố dài gcd(độ dài 1, độ dài 2).
    static String gcdOfStrings(String str1, String str2) {
        if (!(str1 + str2).equals(str2 + str1)) return ""; // == chỉ so địa chỉ hai đối tượng
        int x = str1.length(), y = str2.length();
        while (y != 0) {
            int t = x % y;
            x = y;
            y = t;
        }
        return str1.substring(0, x);
    }
    // END SOLUTION

    // ---- kiểm tra
    static long seed = 2024;

    static int rand(int m) {
        seed = seed * 48271 % 2147483647; // long: tích vượt int
        return (int) (seed % m);
    }

    public static void main(String[] args) {
        String[][] cases = {
            {"ABCABC", "ABC", "ABC"},
            {"ABABAB", "ABAB", "AB"},
            {"LEET", "CODE", ""},
            {"A", "A", "A"},
            {"AAAA", "AA", "AA"},
            {"ABAB", "ABA", ""},
            {"TAUXX".repeat(5), "TAUXX".repeat(9), "TAUXX"},
            {"ABCDEF", "ABC", ""},
            {"AB", "ABAB", "AB"},
            {"ABCABCABC", "ABCABC", "ABC"},
        };
        int ok = 0;
        for (String[] c : cases) {
            String a = gcdOfStringsBrute(c[0], c[1]), b = gcdOfStringsEuclid(c[0], c[1]), d = gcdOfStrings(c[0], c[1]);
            if (a.equals(c[2]) && b.equals(c[2]) && d.equals(c[2])) ok++;
            else System.out.println("sai ở " + c[0] + ", " + c[1] + ": " + a + " " + b + " " + d);
        }
        // Ca 11: 300 cặp ngẫu nhiên (bộ sinh Park-Miller cố định): lặp cùng một gốc,
        // một phần ba số cặp bị đổi một chữ trong chuỗi thứ hai. Ba cách phải khớp nhau.
        boolean agree = true;
        for (int t = 0; t < 300; t++) {
            int baseLen = 1 + rand(3);
            StringBuilder base = new StringBuilder();
            for (int k = 0; k < baseLen; k++) base.append("AB".charAt(rand(2)));
            String s1 = base.toString().repeat(1 + rand(6));
            StringBuilder s2b = new StringBuilder(base.toString().repeat(1 + rand(6)));
            if (rand(3) == 0) {
                int i = rand(s2b.length());
                s2b.setCharAt(i, s2b.charAt(i) == 'A' ? 'B' : 'A');
            }
            String s2 = s2b.toString();
            String a = gcdOfStringsBrute(s1, s2);
            if (!gcdOfStringsEuclid(s1, s2).equals(a) || !gcdOfStrings(s1, s2).equals(a)) {
                agree = false;
                System.out.println("lệch ở " + s1 + ", " + s2);
            }
        }
        if (agree) ok++;
        System.out.printf("%d/%d ca đúng%n", ok, cases.length + 1);
    }
}
