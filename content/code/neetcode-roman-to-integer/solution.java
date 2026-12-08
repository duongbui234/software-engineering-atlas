// LeetCode 13: Roman to Integer. Chạy: java solution.java
import java.util.HashMap;
import java.util.Map;

public class solution {
    // BEGIN SOLUTION
    // Bảng 128 ô theo mã ASCII: tra bằng chỉ số mảng, không phải đóng hộp như HashMap.
    static final int[] VALUE = new int[128];
    static {
        VALUE['I'] = 1; VALUE['V'] = 5; VALUE['X'] = 10; VALUE['L'] = 50;
        VALUE['C'] = 100; VALUE['D'] = 500; VALUE['M'] = 1000;
    }

    // Cách 1: vét cạn. Viết sẵn mọi số từ 1 tới 3999 sang chữ La Mã, rồi tra ngược.
    // Chỉ làm được vì đề chặn giá trị ở 3999.
    static final int[] PAIR_VALS = {1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1};
    static final String[] PAIR_SYMS = {"M", "CM", "D", "CD", "C", "XC", "L", "XL", "X", "IX", "V", "IV", "I"};

    static String intToRoman(int n) {
        StringBuilder sb = new StringBuilder();
        for (int k = 0; k < PAIR_VALS.length; k++) {
            while (n >= PAIR_VALS[k]) {
                sb.append(PAIR_SYMS[k]);
                n -= PAIR_VALS[k];
            }
        }
        return sb.toString();
    }

    static Map<String, Integer> table = null;

    static int romanToIntTable(String s) {
        if (table == null) {
            table = new HashMap<>();
            for (int n = 1; n <= 3999; n++) table.put(intToRoman(n), n);
        }
        return table.getOrDefault(s, -1);
    }

    // Cách 2: nhìn trước hai ký tự. Gặp một trong sáu cặp trừ (IV, IX, XL, XC, CD, CM)
    // thì cộng giá trị cả cặp và nhảy hai bước, ngược lại cộng một ký hiệu.
    static final Map<String, Integer> SUBTRACTIVE = Map.of(
        "IV", 4, "IX", 9, "XL", 40, "XC", 90, "CD", 400, "CM", 900);

    static int romanToIntPairs(String s) {
        int total = 0, i = 0;
        while (i < s.length()) {
            if (i + 1 < s.length()) {
                Integer pair = SUBTRACTIVE.get(s.substring(i, i + 2));
                if (pair != null) {
                    total += pair;
                    i += 2;
                    continue;
                }
            }
            total += VALUE[s.charAt(i)];
            i++;
        }
        return total;
    }

    // Cách 3: so với ký hiệu kế bên phải. Nhỏ hơn ký hiệu kế thì trừ, ngược lại cộng.
    static int romanToInt(String s) {
        int total = 0;
        for (int i = 0; i < s.length(); i++) {
            int v = VALUE[s.charAt(i)];
            if (i + 1 < s.length() && v < VALUE[s.charAt(i + 1)]) total -= v;
            else total += v;
        }
        return total;
    }
    // END SOLUTION

    public static void main(String[] args) {
        String[] inputs = {"I", "IV", "IX", "XLII", "CDXLIV", "DCCCXC", "MMXXVI", "MMMCMXCIX"};
        int[] expected = {1, 4, 9, 42, 444, 890, 2026, 3999};
        int ok = 0;
        for (int k = 0; k < inputs.length; k++) {
            String s = inputs[k];
            int a = romanToIntTable(s), b = romanToIntPairs(s), c = romanToInt(s);
            if (a == expected[k] && b == expected[k] && c == expected[k]) ok++;
            else System.out.println("sai ở " + s + ": " + a + " " + b + " " + c);
        }
        // Ca 9: mọi số từ 1 tới 3999, viết sang La Mã rồi đọc lại bằng cả ba cách.
        boolean roundTrip = true;
        for (int n = 1; n <= 3999; n++) {
            String s = intToRoman(n);
            if (romanToIntTable(s) != n || romanToIntPairs(s) != n || romanToInt(s) != n) {
                roundTrip = false;
                System.out.println("lệch ở " + n + " = " + s);
            }
        }
        if (roundTrip) ok++;
        System.out.println(ok + "/" + (inputs.length + 1) + " ca đúng");
    }
}
