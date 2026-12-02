import java.util.Arrays;

class Main {
    static boolean fits(int[] weights, int days, int capacity) {
        int used = 1;
        int load = 0;
        for (int weight : weights) {
            if (load + weight > capacity) {
                if (++used > days) {
                    return false;
                }
                load = 0;
            }
            load += weight;
        }
        return true;
    }

    static int linearShip(int[] weights, int days) {
        int capacity = 0;
        for (int weight : weights) {
            capacity = Math.max(capacity, weight);
        }
        while (!fits(weights, days, capacity)) {
            capacity++;
        }
        return capacity;
    }

    static int shipWithinDays(int[] weights, int days) {
        int lo = 0;
        int hi = 0;
        for (int weight : weights) {
            lo = Math.max(lo, weight);
            hi += weight;
        }
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (fits(weights, days, mid)) {
                hi = mid;
            } else {
                lo = mid + 1;
            }
        }
        return lo;
    }

    record Case(int[] weights, int days, int expected) {}

    public static void main(String[] args) {
        Case[] cases = {
            new Case(new int[]{9}, 1, 9),
            new Case(new int[]{8, 2, 5, 3}, 2, 10),
            new Case(new int[]{7, 4, 1, 8}, 3, 8),
            new Case(new int[]{7, 4, 1, 8}, 1, 20),
            new Case(new int[]{7, 4, 1, 8}, 4, 8),
            new Case(new int[]{3, 3, 3, 3, 3}, 2, 9),
            new Case(new int[]{1, 1, 1, 40}, 2, 40),
        };
        for (Case test : cases) {
            if (linearShip(test.weights(), test.days()) != test.expected()
                    || shipWithinDays(test.weights(), test.days()) != test.expected()) {
                throw new AssertionError(Arrays.toString(test.weights()));
            }
        }
        int[] large = new int[50_000];
        Arrays.fill(large, 500);
        if (shipWithinDays(large, 1) != 25_000_000) {
            throw new AssertionError("wrong maximum total");
        }
        int count = cases.length + 1;
        System.out.printf("%d/%d ca đúng%n", count, count);
    }
}
