import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

class Solution {
    static int[] collideByRescan(int[] asteroids) {
        List<Integer> alive = new ArrayList<>();
        for (int asteroid : asteroids) alive.add(asteroid);
        while (true) {
            int i = 0;
            while (i + 1 < alive.size() && !(alive.get(i) > 0 && alive.get(i + 1) < 0)) i++;
            if (i + 1 >= alive.size()) return alive.stream().mapToInt(Integer::intValue).toArray();
            int left = alive.get(i), right = -alive.get(i + 1);
            if (left == right) {
                alive.remove(i + 1);
                alive.remove(i);
            } else {
                alive.remove(left < right ? i : i + 1);
            }
        }
    }

    static int[] asteroidCollision(int[] asteroids) {
        int[] alive = new int[asteroids.length];
        int size = 0;
        for (int asteroid : asteroids) {
            while (asteroid < 0 && size > 0 && 0 < alive[size - 1] && alive[size - 1] < -asteroid) size--;
            int top = size == 0 ? 0 : alive[size - 1];
            if (asteroid > 0 || top <= 0) alive[size++] = asteroid;
            else if (top == -asteroid) size--;
        }
        return Arrays.copyOf(alive, size);
    }

    record Case(int[] input, int[] expected) {}

    public static void main(String[] args) {
        Case[] cases = {
            new Case(new int[]{4, 7, -7, -2}, new int[]{4}),
            new Case(new int[]{-8, 2, 3, -5}, new int[]{-8, -5}),
            new Case(new int[]{6, -4, 3}, new int[]{6, 3}),
            new Case(new int[]{-6, 5}, new int[]{-6, 5}),
            new Case(new int[]{90, 3, 5, -9}, new int[]{90}),
            new Case(new int[]{2, 4, -9}, new int[]{-9}),
            new Case(new int[]{12, -12}, new int[]{}),
            new Case(new int[]{-4, -2}, new int[]{-4, -2}),
            new Case(new int[]{1, 2, 3}, new int[]{1, 2, 3}),
        };
        for (Case c : cases) {
            if (!Arrays.equals(asteroidCollision(c.input()), c.expected()) || !Arrays.equals(collideByRescan(c.input()), c.expected())) throw new AssertionError(c);
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }
}
