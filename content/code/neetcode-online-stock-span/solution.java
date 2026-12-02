import java.util.ArrayDeque;
import java.util.Arrays;

class Solution {
    static int[] scanSpans(int[] prices) {
        int[] spans = new int[prices.length];
        for (int day = 0; day < prices.length; day++) {
            int start = day;
            while (start > 0 && prices[start - 1] <= prices[day]) start--;
            spans[day] = day - start + 1;
        }
        return spans;
    }

    static class StockSpanner {
        private record Block(int price, int span) {}
        private final ArrayDeque<Block> stack = new ArrayDeque<>();

        int next(int price) {
            int span = 1;
            while (!stack.isEmpty() && stack.peek().price() <= price) span += stack.pop().span();
            stack.push(new Block(price, span));
            return span;
        }
    }

    public static void main(String[] args) {
        int[] descending = new int[10000], ones = new int[10000];
        for (int i = 0; i < descending.length; i++) descending[i] = 10000 - i;
        Arrays.fill(ones, 1);
        int[][] prices = {{43}, {15,12,9,5}, {5,9,12,15}, {25,25,25}, {40,32,30,34,33,38}, {100000,1,100000}, descending};
        int[][] expected = {{1}, {1,1,1,1}, {1,2,3,4}, {1,2,3}, {1,1,1,3,1,5}, {1,1,3}, ones};
        for (int i = 0; i < prices.length; i++) {
            StockSpanner s = new StockSpanner();
            if (!Arrays.equals(scanSpans(prices[i]), expected[i])) throw new AssertionError(i);
            for (int j = 0; j < prices[i].length; j++) {
                if (s.next(prices[i][j]) != expected[i][j]) throw new AssertionError(i);
            }
        }
        System.out.printf("%d/%d ca đúng%n", prices.length, prices.length);
    }
}
