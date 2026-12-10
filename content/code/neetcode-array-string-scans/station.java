// Ga ARR-11: quét mảng và chuỗi. Hai bài, một cách nghĩ: biết trước mỗi ô kết quả lấy từ đâu, và dừng đọc ngay khi đã đủ.
import java.util.Arrays;
import java.util.Random;
import java.util.function.Function;

public class station {
    static int compares = 0; // số lần so hai ký tự

    // 14. Longest Common Prefix (bài neo): quét dọc, đọc từng cột của mọi chuỗi.
    // Dừng ở cột đầu tiên có một chuỗi đã hết ký tự hoặc mang ký tự khác chuỗi đầu.
    static String longestCommonPrefix(String[] strs) {
        String first = strs[0];
        for (int c = 0; c < first.length(); c++) {
            char ch = first.charAt(c);
            for (int i = 1; i < strs.length; i++) {
                if (c == strs[i].length()) return first.substring(0, c); // chuỗi i đã hết
                compares++;
                if (strs[i].charAt(c) != ch) return first.substring(0, c); // vị trí khác nhau đầu tiên
            }
        }
        return first; // chuỗi đầu là tiền tố của mọi chuỗi
    }

    // Quét ngang: giữ một tiền tố ứng viên, thu hẹp nó với từng chuỗi lần lượt.
    static String lcpHorizontal(String[] strs) {
        String prefix = strs[0];
        for (int i = 1; i < strs.length && !prefix.isEmpty(); i++) {
            String s = strs[i];
            int j = 0;
            while (j < prefix.length() && j < s.length()) {
                compares++;
                if (prefix.charAt(j) != s.charAt(j)) break;
                j++;
            }
            prefix = prefix.substring(0, j);
        }
        return prefix;
    }

    // Sắp xếp rồi chỉ so chuỗi nhỏ nhất với chuỗi lớn nhất theo thứ tự từ điển.
    static String lcpSorted(String[] strs) {
        String[] sorted = strs.clone();
        Arrays.sort(sorted);
        String a = sorted[0], b = sorted[sorted.length - 1];
        int j = 0;
        while (j < a.length() && j < b.length() && a.charAt(j) == b.charAt(j)) j++;
        return a.substring(0, j);
    }

    // 1929. Concatenation of Array: ánh xạ chỉ số. Cấp phát trước 2n ô, ô i và ô i + n đều lấy nums[i].
    static int[] getConcatenation(int[] nums) {
        int n = nums.length;
        int[] ans = new int[2 * n];
        for (int i = 0; i < n; i++) {
            ans[i] = nums[i];
            ans[i + n] = nums[i];
        }
        return ans;
    }

    // Đáp án mẫu: thử từng độ dài L, kiểm mọi chuỗi có bắt đầu bằng L ký tự đầu của chuỗi đầu không.
    static String lcpBrute(String[] strs) {
        String best = "";
        for (int L = 0; L <= strs[0].length(); L++) {
            String p = strs[0].substring(0, L);
            if (Arrays.stream(strs).allMatch(s -> s.startsWith(p))) best = p;
            else break;
        }
        return best;
    }

    static int ok = 0, total = 0;

    static void check(boolean cond, String name) {
        total++;
        if (cond) ok++;
        else System.out.println("SAI: " + name);
    }

    static boolean lcpAll(String[] strs, String want) {
        for (Function<String[], String> f : java.util.List.<Function<String[], String>>of(
                station::longestCommonPrefix, station::lcpHorizontal, station::lcpSorted, station::lcpBrute)) {
            if (!f.apply(strs).equals(want)) return false; // so nội dung chuỗi bằng equals, không dùng ==
        }
        return true;
    }

    public static void main(String[] args) {
        // Ca viết tay cho bài 14.
        check(lcpAll(new String[] {"interview", "internet", "interval"}, "inter"), "inter");
        check(lcpAll(new String[] {"mango", "melon", "mint"}, "m"), "m");
        check(lcpAll(new String[] {"solo"}, "solo"), "một chuỗi");
        check(lcpAll(new String[] {"", "abc"}, ""), "chuỗi rỗng");
        check(lcpAll(new String[] {"abc", "abc"}, "abc"), "hai chuỗi giống nhau");
        check(lcpAll(new String[] {"ab", "a"}, "a"), "chuỗi ngắn nhất hết trước");
        check(lcpAll(new String[] {"xyz", "abc"}, ""), "khác ngay ký tự đầu");

        // Ca viết tay cho bài 1929.
        check(Arrays.equals(getConcatenation(new int[] {4, 9}), new int[] {4, 9, 4, 9}), "[4, 9]");
        check(Arrays.equals(getConcatenation(new int[] {7}), new int[] {7, 7}), "một phần tử");
        check(Arrays.equals(getConcatenation(new int[] {3, 3, 1000, 1}), new int[] {3, 3, 1000, 1, 3, 3, 1000, 1}), "có số trùng");

        Random rnd = new Random();
        // 10 lượt ngẫu nhiên cho bài 14: mỗi lượt 200 bộ chuỗi trên bảng chữ {a, b}, so với đáp án mẫu.
        for (int t = 0; t < 10; t++) {
            boolean good = true;
            for (int r = 0; r < 200; r++) {
                String[] strs = new String[1 + rnd.nextInt(5)];
                for (int i = 0; i < strs.length; i++) {
                    StringBuilder sb = new StringBuilder();
                    for (int k = rnd.nextInt(7); k > 0; k--) sb.append("ab".charAt(rnd.nextInt(2)));
                    strs[i] = sb.toString();
                }
                if (!lcpAll(strs, lcpBrute(strs))) good = false;
            }
            check(good, "ngẫu nhiên bài 14, lượt " + (t + 1));
        }
        // 5 lượt ngẫu nhiên cho bài 1929, so với hai lần chép nums nối nhau.
        for (int t = 0; t < 5; t++) {
            boolean good = true;
            for (int r = 0; r < 200; r++) {
                int[] nums = new int[1 + rnd.nextInt(50)];
                for (int i = 0; i < nums.length; i++) nums[i] = 1 + rnd.nextInt(1000);
                int[] want = Arrays.copyOf(nums, 2 * nums.length);
                System.arraycopy(nums, 0, want, nums.length, nums.length);
                if (!Arrays.equals(getConcatenation(nums), want)) good = false;
            }
            check(good, "ngẫu nhiên bài 1929, lượt " + (t + 1));
        }

        // Đếm số lần so ký tự: 1000 chuỗi dài 1000, 999 chuỗi đầu giống hệt nhau, chuỗi cuối khác ngay ký tự đầu.
        String[] strs = new String[1000];
        Arrays.fill(strs, "a".repeat(1000));
        strs[999] = "b" + "a".repeat(999);
        compares = 0;
        longestCommonPrefix(strs);
        int vertical = compares;
        compares = 0;
        lcpHorizontal(strs);
        int horizontal = compares;
        System.out.println("1000 chuỗi dài 1000, chỉ chuỗi cuối khác ở ký tự đầu:");
        System.out.println("quét dọc: " + vertical + " lần so ký tự");
        System.out.println("quét ngang: " + horizontal + " lần so ký tự");
        check(vertical == 999 && horizontal == 998001, "đếm số lần so");

        System.out.println(ok + "/" + total + " ca đúng");
    }
}
