import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;

class MajorityCheck {
    static List<Integer> brute(int[] nums) {
        List<Integer> result = new ArrayList<>();
        for (int candidate : nums) {
            if (result.contains(candidate)) continue;
            int count = 0;
            for (int value : nums) if (value == candidate) count++;
            if (count * 3 > nums.length) result.add(candidate);
        }
        return result;
    }

    static List<Integer> frequency(int[] nums) {
        var counts = new HashMap<Integer, Integer>();
        for (int value : nums) counts.merge(value, 1, Integer::sum);
        List<Integer> result = new ArrayList<>();
        for (var entry : counts.entrySet()) {
            if (entry.getValue() * 3 > nums.length) result.add(entry.getKey());
        }
        return result;
    }

    static List<Integer> vote(int[] nums) {
        int first = 0, second = 0, a = 0, b = 0;
        for (int value : nums) {
            if (a > 0 && value == first) {
                a++;
            } else if (b > 0 && value == second) {
                b++;
            } else if (a == 0) {
                first = value;
                a = 1;
            } else if (b == 0) {
                second = value;
                b = 1;
            } else {
                a--;
                b--;
            }
        }

        int firstCount = 0, secondCount = 0;
        for (int value : nums) {
            if (a > 0 && value == first) firstCount++;
            else if (b > 0 && value == second) secondCount++;
        }
        List<Integer> result = new ArrayList<>();
        if (firstCount * 3 > nums.length) result.add(first);
        if (secondCount * 3 > nums.length) result.add(second);
        return result;
    }

record Case(int[] value, List<Integer> expected) {}

    public static void main(String[] args) {
        Case[] cases = {
            new Case(new int[]{0}, List.of(0)),
            new Case(new int[]{0, -4}, List.of(-4, 0)),
            new Case(new int[]{5, 6, 7}, List.of()),
            new Case(new int[]{1, 2, 3, 4, 5, 6, 7}, List.of()),
            new Case(new int[]{2, 2, 1, 7, 8, 9}, List.of()),
            new Case(new int[]{0, 1, 3, 0, 1, 0, 1}, List.of(0, 1)),
            new Case(new int[]{-6, -6, 8, 3, 4, 1, 2, -6}, List.of(-6)),
            new Case(new int[]{5, 5, 6, 7, 6, 8}, List.of()),
        };
        for (Case c : cases) {
            for (var result : List.of(brute(c.value()), frequency(c.value()), vote(c.value()))) {
                result.sort(null);
                if (!result.equals(c.expected())) throw new AssertionError(result);
            }
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }
}
