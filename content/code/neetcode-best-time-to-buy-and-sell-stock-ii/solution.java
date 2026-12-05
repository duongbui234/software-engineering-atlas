// LeetCode 122: Best Time to Buy and Sell Stock II. Chạy: java solution.java
import java.util.*;
import java.util.function.ToIntFunction;

public class solution {
    // BEGIN SOLUTION
    // Cách 1: vét cạn, mỗi ngày chọn làm (mua hoặc bán) hay bỏ qua.
    static int maxProfitBrute(int[] prices) {
        return go(prices, 0, false);
    }

    static int go(int[] prices, int day, boolean holding) {
        if (day == prices.length) return 0;
        int skip = go(prices, day + 1, holding);
        int act = holding ? prices[day] + go(prices, day + 1, false)
                          : -prices[day] + go(prices, day + 1, true);
        return Math.max(skip, act);
    }

    // Cách 2: máy trạng thái hai nhãn, đang giữ cổ phiếu hoặc tay không.
    static int maxProfitStates(int[] prices) {
        int hold = -prices[0]; // lời tốt nhất nếu cuối ngày đang giữ một cổ phiếu
        int cash = 0;          // lời tốt nhất nếu cuối ngày tay không
        for (int price : prices) {
            int prevHold = hold;
            hold = Math.max(hold, cash - price);
            cash = Math.max(cash, prevHold + price);
        }
        return cash;
    }

    // Cách 3: tham lam, cộng mọi bước tăng giữa hai ngày liền nhau.
    static int maxProfitGreedy(int[] prices) {
        int profit = 0;
        for (int i = 1; i < prices.length; i++) {
            if (prices[i] > prices[i - 1]) profit += prices[i] - prices[i - 1];
        }
        return profit;
    }
    // END SOLUTION

    // ---- kiểm tra
    static long seed = 2026;

    static int rand(int k) {
        seed = seed * 48271 % 2147483647;
        return (int) (seed % k);
    }

    public static void main(String[] args) {
        List<ToIntFunction<int[]>> runs =
            List.of(solution::maxProfitBrute, solution::maxProfitStates, solution::maxProfitGreedy);
        int[][] inputs = {{3, 8, 2, 6, 7, 1}, {9, 7, 4, 1}, {1, 2, 3, 4, 5, 6}, {5}, {0, 0, 0}, {2, 1, 2, 0, 1}};
        int[] expected = {10, 0, 5, 0, 0, 2};
        int ok = 0;
        for (int c = 0; c < inputs.length; c++) {
            boolean good = true;
            for (var run : runs) if (run.applyAsInt(inputs[c]) != expected[c]) good = false;
            if (good) ok++;
            else System.out.println("sai: " + Arrays.toString(inputs[c]));
        }
        // Đối chiếu ba cách trên 300 mảng ngẫu nhiên (Park–Miller).
        boolean agree = true;
        for (int t = 0; t < 300; t++) {
            int[] prices = new int[1 + rand(12)];
            for (int i = 0; i < prices.length; i++) prices[i] = rand(21);
            int want = maxProfitBrute(prices);
            if (maxProfitStates(prices) != want || maxProfitGreedy(prices) != want) agree = false;
        }
        if (agree) ok++;
        else System.out.println("sai: ngẫu nhiên");
        // 30 000 ngày xen kẽ 0 và 10 000: lời lớn nhất 15 000 · 10 000.
        int[] zigzag = new int[30000];
        for (int i = 1; i < zigzag.length; i += 2) zigzag[i] = 10000;
        if (maxProfitStates(zigzag) == 150000000 && maxProfitGreedy(zigzag) == 150000000) ok++;
        else System.out.println("sai: 30 000 ngày");
        System.out.println(ok + "/" + (inputs.length + 2) + " ca đúng");
    }
}
