import java.util.ArrayList;
import java.util.List;

class Solution {
    static int calPoints(String[] operations) {
        List<Integer> scores = new ArrayList<>();
        for (String op : operations) {
            int n = scores.size();
            switch (op) {
                case "C" -> scores.remove(n - 1);
                case "D" -> scores.add(2 * scores.get(n - 1));
                case "+" -> scores.add(scores.get(n - 2) + scores.get(n - 1));
                default -> scores.add(Integer.parseInt(op));
            }
        }
        int sum = 0;
        for (int score : scores) sum += score;
        return sum;
    }

    record Case(String[] input, int expected) {}

    public static void main(String[] args) {
        Case[] cases = {
            new Case(new String[]{"-4", "6", "+", "D", "C", "+"}, 12),
            new Case(new String[]{"7", "C"}, 0),
            new Case(new String[]{"-3", "D", "+"}, -18),
            new Case(new String[]{"1", "2", "+", "+"}, 11),
            new Case(new String[]{"3", "C", "-8", "D"}, -24),
            new Case(new String[]{"0", "D", "C", "0", "+"}, 0),
            new Case(new String[]{"30000", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D"}, 983010000),
        };
        for (Case c : cases) {
            if (calPoints(c.input()) != c.expected()) throw new AssertionError(c);
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }
}
