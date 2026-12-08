// LeetCode 649: Dota2 Senate. Chạy: java solution.java
import java.util.ArrayDeque;

public class solution {
    // BEGIN SOLUTION
    // Cách 1: mô phỏng thẳng. Đi vòng quanh bàn; ai còn quyền thì cấm
    // đối thủ còn sống gần nhất phía sau mình (quét vòng tròn). O(n²).
    static String predictPartyVictoryBrute(String senate) {
        int n = senate.length();
        boolean[] alive = new boolean[n];
        java.util.Arrays.fill(alive, true);
        int radiant = 0;
        for (char ch : senate.toCharArray()) if (ch == 'R') radiant++;
        int dire = n - radiant;
        for (int i = 0; ; i = (i + 1) % n) {
            if (!alive[i]) continue;
            char mine = senate.charAt(i);
            if (mine == 'R' ? dire == 0 : radiant == 0) return mine == 'R' ? "Radiant" : "Dire";
            int j = (i + 1) % n;
            while (!alive[j] || senate.charAt(j) == mine) j = (j + 1) % n;
            alive[j] = false;
            if (mine == 'R') dire--;
            else radiant--;
        }
    }

    // Cách 2: hai hàng đợi chỉ số. Người có lượt sớm hơn cấm người kia,
    // rồi xếp lại cuối hàng với chỉ số + n (lượt của vòng sau). O(n).
    static String predictPartyVictory(String senate) {
        int n = senate.length();
        ArrayDeque<Integer> r = new ArrayDeque<>(), d = new ArrayDeque<>();
        for (int i = 0; i < n; i++) (senate.charAt(i) == 'R' ? r : d).add(i);
        while (!r.isEmpty() && !d.isEmpty()) {
            int a = r.poll(), b = d.poll(); // gỡ hộp Integer về int trước khi so
            if (a < b) r.add(a + n);
            else d.add(b + n);
        }
        return r.isEmpty() ? "Dire" : "Radiant";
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
            {"R", "Radiant"}, {"D", "Dire"}, {"RD", "Radiant"}, {"RDD", "Dire"},
            {"RRDDD", "Radiant"}, {"DDRRR", "Dire"}, {"DRRDRDRDDRD", "Dire"},
            {"R".repeat(5000) + "D".repeat(5000), "Radiant"},
        };
        int ok = 0;
        for (String[] cs : cases) {
            String a = predictPartyVictoryBrute(cs[0]), b = predictPartyVictory(cs[0]);
            if (a.equals(cs[1]) && b.equals(cs[1])) ok++;
            else System.out.println("sai ở " + cs[0].substring(0, Math.min(20, cs[0].length())) + ": " + a + " " + b);
        }
        // Ca 9: 300 chuỗi ngẫu nhiên (bộ sinh Park-Miller cố định), hai cách khớp nhau.
        boolean agree = true;
        for (int t = 0; t < 300; t++) {
            StringBuilder sb = new StringBuilder();
            int len = 1 + rand(14);
            for (int k = 0; k < len; k++) sb.append(rand(2) == 0 ? 'R' : 'D');
            String s = sb.toString();
            if (!predictPartyVictoryBrute(s).equals(predictPartyVictory(s))) {
                agree = false;
                System.out.println("lệch ở " + s);
            }
        }
        if (agree) ok++;
        System.out.println(ok + "/" + (cases.length + 1) + " ca đúng");
    }
}
