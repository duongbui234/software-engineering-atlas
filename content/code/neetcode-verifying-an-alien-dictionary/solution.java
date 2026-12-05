// LC 953 Verifying an Alien Dictionary: hai cách, cùng chạy trên một bộ ca.
import java.util.*;
import java.util.function.BiPredicate;

public class Main {
    // BEGIN SOLUTION
    // Cách 1: đổi mỗi từ sang bảng chữ thường rồi so bằng compareTo có sẵn.
    static boolean isAlienSortedTranslate(String[] words, String order) {
        char[] toLatin = new char[26];
        for (int i = 0; i < 26; i++) toLatin[order.charAt(i) - 'a'] = (char) ('a' + i);
        String prev = null;
        for (String w : words) {
            char[] b = w.toCharArray();
            for (int k = 0; k < b.length; k++) b[k] = toLatin[b[k] - 'a'];
            String cur = new String(b);
            if (prev != null && prev.compareTo(cur) > 0) return false;
            prev = cur;
        }
        return true;
    }

    // Cách 2: bảng hạng 26 ô, so từng cặp kề nhau tới chữ khác nhau đầu tiên.
    static boolean isAlienSorted(String[] words, String order) {
        int[] rank = new int[26];
        for (int i = 0; i < 26; i++) rank[order.charAt(i) - 'a'] = i;
        for (int i = 0; i + 1 < words.length; i++) {
            String a = words[i], b = words[i + 1];
            int j = 0;
            while (j < a.length() && j < b.length() && a.charAt(j) == b.charAt(j)) j++;
            if (j == a.length()) continue; // a là tiền tố của b (hoặc bằng b): đúng thứ tự
            if (j == b.length()) return false; // b là tiền tố thật của a: sai thứ tự
            if (rank[a.charAt(j) - 'a'] > rank[b.charAt(j) - 'a']) return false;
        }
        return true;
    }
    // END SOLUTION

    static long seed = 20261205L;

    static int rand(int n) {
        seed = seed * 48271L % 2147483647L;
        return (int) (seed % n);
    }

    public static void main(String[] args) {
        String latin = "abcdefghijklmnopqrstuvwxyz";
        String reversed = new StringBuilder(latin).reverse().toString();
        String swapYZ = "abcdefghijklmnopqrstuvwxzy";
        Object[][] cases = {
            {new String[] {"zoo", "yak", "apple"}, reversed, true},
            {new String[] {"yak", "zoo"}, reversed, false},
            {new String[] {"apple", "app"}, latin, false},
            {new String[] {"app", "apple"}, latin, true},
            {new String[] {"abcz", "abcy"}, latin, false},
            {new String[] {"abcz", "abcy"}, swapYZ, true},
            {new String[] {"same", "same"}, latin, true},
        };
        int ok = 0;
        for (Object[] c : cases) {
            String[] words = (String[]) c[0];
            String order = (String) c[1];
            boolean expected = (Boolean) c[2];
            if (isAlienSortedTranslate(words, order) == expected && isAlienSorted(words, order) == expected) ok++;
        }

        // Ca 8: 300 danh sách ngẫu nhiên, xếp theo một bảng chữ ngẫu nhiên.
        List<BiPredicate<String[], String>> solvers =
            List.of(Main::isAlienSortedTranslate, Main::isAlienSorted);
        boolean randomOk = true;
        for (int t = 0; t < 300; t++) {
            char[] letters = latin.toCharArray();
            for (int i = 25; i > 0; i--) {
                int j = rand(i + 1);
                char tmp = letters[i];
                letters[i] = letters[j];
                letters[j] = tmp;
            }
            String order = new String(letters);
            String[] words = new String[1 + rand(8)];
            for (int w = 0; w < words.length; w++) {
                char[] b = new char[1 + rand(4)];
                for (int k = 0; k < b.length; k++) b[k] = order.charAt(rand(3));
                words[w] = new String(b);
            }
            Arrays.sort(words, (a, b) -> {
                for (int k = 0; k < Math.min(a.length(), b.length()); k++) {
                    if (a.charAt(k) != b.charAt(k)) return order.indexOf(a.charAt(k)) - order.indexOf(b.charAt(k));
                }
                return a.length() - b.length();
            });
            String[] rev = new String[words.length];
            boolean allEqual = true;
            for (int i = 0; i < words.length; i++) {
                rev[words.length - 1 - i] = words[i];
                if (!words[i].equals(words[0])) allEqual = false;
            }
            for (BiPredicate<String[], String> solve : solvers) {
                if (!solve.test(words, order) || solve.test(rev, order) != allEqual) randomOk = false;
            }
        }
        if (randomOk) ok++;
        System.out.println(ok + "/" + (cases.length + 1) + " ca đúng");
    }
}
