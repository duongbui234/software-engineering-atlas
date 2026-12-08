// LeetCode 168: Excel Sheet Column Title. Chạy: java solution.java
public class solution {
    // BEGIN SOLUTION
    // Cách 1: đếm như đồng hồ công-tơ-mét. Bắt đầu ở "A", tăng tên cột n − 1 lần.
    // Mỗi lần tăng: chữ cuối khác Z thì lên một chữ; là Z thì về A và nhớ sang trái.
    static String convertToTitleCount(int n) {
        StringBuilder s = new StringBuilder("A");
        for (int step = 1; step < n; step++) {
            int i = s.length() - 1;
            while (i >= 0 && s.charAt(i) == 'Z') {
                s.setCharAt(i, 'A');
                i--;
            }
            if (i < 0) s.insert(0, 'A'); // ZZ…Z → AA…A, thêm một chữ ở đầu
            else s.setCharAt(i, (char) (s.charAt(i) + 1));
        }
        return s.toString();
    }

    // Cách 2: hệ cơ số 26 không có chữ số 0 (chữ số từ 1 tới 26).
    // Trừ 1 trước khi lấy dư để đưa chữ số về 0..25, rồi chia 26.
    static String convertToTitle(int n) {
        StringBuilder out = new StringBuilder();
        while (n > 0) {
            n--; // Z là 26: (26 − 1) % 26 = 25 → "Z", và 25 / 26 = 0, dừng
            out.append((char) ('A' + n % 26)); // thiếu (char) thì append in ra số
            n /= 26;
        }
        return out.reverse().toString();
    }

    // Chiều ngược (LeetCode 171), dùng để kiểm tra khứ hồi.
    static int titleToNumber(String title) {
        int n = 0;
        for (char ch : title.toCharArray()) n = n * 26 + (ch - 'A' + 1);
        return n;
    }
    // END SOLUTION

    // ---- kiểm tra
    static long seed = 2024;

    static int rand(int m) {
        seed = seed * 48271 % 2147483647; // long: tích vượt int
        return (int) (seed % m);
    }

    public static void main(String[] args) {
        int[] inputs = {1, 26, 27, 28, 52, 701, 702, 703, 18278, 2147483647};
        String[] expected = {"A", "Z", "AA", "AB", "AZ", "ZY", "ZZ", "AAA", "ZZZ", "FXSHRXW"};
        int ok = 0;
        for (int k = 0; k < inputs.length; k++) {
            int n = inputs[k];
            String got = convertToTitle(n);
            String count = n <= 20000 ? convertToTitleCount(n) : got; // cách 1 quá chậm với n lớn
            if (got.equals(expected[k]) && count.equals(expected[k])) ok++;
            else System.out.println("sai ở " + n + ": " + got + " " + count);
        }
        // Ca 11: với n = 1..5000, cách 1 và cách 2 cho cùng tên cột.
        boolean agree = true;
        for (int n = 1; n <= 5000; n++) {
            if (!convertToTitleCount(n).equals(convertToTitle(n))) {
                agree = false;
                System.out.println("lệch ở " + n);
            }
        }
        if (agree) ok++;
        // Ca 12: 300 số ngẫu nhiên (bộ sinh Park-Miller cố định), đổi đi rồi đổi về.
        boolean roundTrip = true;
        for (int t = 0; t < 300; t++) {
            int n = 1 + rand(2147483647);
            if (titleToNumber(convertToTitle(n)) != n) {
                roundTrip = false;
                System.out.println("khứ hồi sai ở " + n);
            }
        }
        if (roundTrip) ok++;
        System.out.printf("%d/%d ca đúng%n", ok, inputs.length + 2);
    }
}
