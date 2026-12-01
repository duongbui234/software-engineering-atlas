import java.util.HashMap;

class MajorityCheck {
    static int brute(int[] nums) {
        for (int candidate : nums) {
            int count = 0;
            for (int value : nums) if (value == candidate) count++;
            if (count * 2 > nums.length) return candidate;
        }
        throw new IllegalArgumentException("missing majority");
    }

    static int frequency(int[] nums) {
        var counts = new HashMap<Integer, Integer>();
        for (int value : nums) counts.merge(value, 1, Integer::sum);
        for (var entry : counts.entrySet()) {
            if (entry.getValue() * 2 > nums.length) return entry.getKey();
        }
        throw new IllegalArgumentException("missing majority");
    }

    static int vote(int[] nums) {
        int candidate = 0, balance = 0;
        for (int value : nums) {
            if (balance == 0) candidate = value;
            balance += value == candidate ? 1 : -1;
        }
        return candidate;
    }

record Case(int[] value, int expected) {}

    public static void main(String[] args) {
        Case[] cases = {
            new Case(new int[]{7}, 7),
            new Case(new int[]{0, -1, 0, -1, -1}, -1),
            new Case(new int[]{9, 8, 7, 9, 9}, 9),
            new Case(new int[]{2, 1, 1, 2, 2, 2}, 2),
            new Case(new int[]{1000000000, -1000000000, 1000000000}, 1000000000),
        };
        for (Case c : cases) {
            if (brute(c.value()) != c.expected() ||
                    frequency(c.value()) != c.expected() ||
                    vote(c.value()) != c.expected()) {
                throw new AssertionError(c);
            }
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }
}
