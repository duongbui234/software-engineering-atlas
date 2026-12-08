// LeetCode 860: Lemonade Change. Chạy: java solution.java
import java.util.Arrays;
import java.util.HashSet;
import java.util.Random;
import java.util.Set;

public class solution {
    // BEGIN SOLUTION
    // Cách 1: quay lui. Với tờ 20, thử cả hai cách thối: 10 + 5, hoặc 5 + 5 + 5.
    static boolean bruteForce(int[] bills) {
        return go(bills, 0, 0, 0);
    }

    static boolean go(int[] bills, int i, int fives, int tens) {
        if (i == bills.length) return true;
        int b = bills[i];
        if (b == 5) return go(bills, i + 1, fives + 1, tens);
        if (b == 10) return fives > 0 && go(bills, i + 1, fives - 1, tens + 1);
        return (tens > 0 && fives > 0 && go(bills, i + 1, fives - 1, tens - 1))
            || (fives >= 3 && go(bills, i + 1, fives - 3, tens));
    }

    // Cách 2: nhớ các trạng thái (số tờ 5, số tờ 10) có thể có sau mỗi khách.
    record State(int f, int t) {} // record có sẵn equals và hashCode theo giá trị

    static boolean lemonadeChangeStates(int[] bills) {
        Set<State> states = new HashSet<>(Set.of(new State(0, 0)));
        for (int b : bills) {
            Set<State> next = new HashSet<>();
            for (State s : states) {
                if (b == 5) next.add(new State(s.f() + 1, s.t()));
                else if (b == 10) {
                    if (s.f() > 0) next.add(new State(s.f() - 1, s.t() + 1));
                } else {
                    if (s.t() > 0 && s.f() > 0) next.add(new State(s.f() - 1, s.t() - 1));
                    if (s.f() >= 3) next.add(new State(s.f() - 3, s.t()));
                }
            }
            if (next.isEmpty()) return false;
            states = next;
        }
        return true;
    }

    // Cách 3: tham lam. Tờ 20 ưu tiên thối 10 + 5, vì tờ 5 làm được mọi việc của tờ 10.
    static boolean lemonadeChange(int[] bills) {
        int fives = 0, tens = 0; // tờ 20 không bao giờ dùng để thối, nên không cần đếm
        for (int b : bills) {
            if (b == 5) fives++;
            else if (b == 10) {
                if (fives == 0) return false;
                fives--;
                tens++;
            } else if (tens > 0 && fives > 0) {
                tens--;
                fives--;
            } else if (fives >= 3) fives -= 3;
            else return false;
        }
        return true;
    }
    // END SOLUTION

    public static void main(String[] args) {
        int[][] billsList = {
            {5, 5, 5, 10, 20},
            {5, 5, 10, 10, 20}, // tổng tiền đủ 20 nhưng không có tờ 5 nào
            {10},
            {20},
            {5, 5, 5, 10, 5, 20, 10}, // ưu tiên 5 + 5 + 5 sẽ ra false
            {5, 5, 5, 5, 20, 20, 5, 5, 20, 5},
            {5, 10, 5, 20},
        };
        boolean[] expected = {true, false, false, false, true, false, true};
        int ok = 0;
        for (int c = 0; c < billsList.length; c++) {
            boolean a = bruteForce(billsList[c]), b = lemonadeChangeStates(billsList[c]), d = lemonadeChange(billsList[c]);
            if (a == expected[c] && b == expected[c] && d == expected[c]) ok++;
            else System.out.println("sai ở " + Arrays.toString(billsList[c]) + ": " + a + " " + b + " " + d);
        }
        // Ca 8: 300 dãy ngẫu nhiên nhỏ, ba cách khớp nhau.
        Random rng = new Random(11);
        int[] pick = {5, 5, 10, 20};
        boolean agree = true;
        for (int t = 0; t < 300; t++) {
            int[] bills = new int[1 + rng.nextInt(14)];
            for (int k = 0; k < bills.length; k++) bills[k] = pick[rng.nextInt(4)];
            boolean r = bruteForce(bills);
            if (lemonadeChangeStates(bills) != r || lemonadeChange(bills) != r) agree = false;
        }
        if (agree) ok++;
        // Ca 9: 100.000 khách theo mẫu 5, 5, 10, 20 lặp lại: luôn thối được.
        int[] big = new int[100000];
        for (int k = 0; k < big.length; k++) big[k] = pick[k % 4];
        if (lemonadeChange(big) && lemonadeChangeStates(big)) ok++;
        System.out.println(ok + "/" + (billsList.length + 2) + " ca đúng");
    }
}
