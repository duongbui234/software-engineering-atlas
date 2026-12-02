import java.util.Arrays;
import java.util.Comparator;
import java.util.PriorityQueue;

class Main {
    record Task(int enqueue, int duration, int id) {}
    record Case(int[][] tasks, int[] want) {}

    static int[] scanOrder(int[][] tasks) {
        var done = new boolean[tasks.length];
        var order = new int[tasks.length];
        long now = 0;
        int count = 0;
        while (count < tasks.length) {
            int best = -1;
            long nextArrival = Long.MAX_VALUE;
            for (int id = 0; id < tasks.length; id++) {
                if (done[id]) continue;
                if (tasks[id][0] > now) {
                    nextArrival = Math.min(nextArrival, tasks[id][0]);
                } else if (best < 0 || tasks[id][1] < tasks[best][1]) {
                    best = id;
                }
            }
            if (best < 0) {
                now = nextArrival;
                continue;
            }
            done[best] = true;
            order[count++] = best;
            now += tasks[best][1];
        }
        return order;
    }

    static int[] heapOrder(int[][] tasks) {
        var arrivals = new Task[tasks.length];
        for (int id = 0; id < tasks.length; id++) {
            arrivals[id] = new Task(tasks[id][0], tasks[id][1], id);
        }
        Arrays.sort(arrivals, Comparator.comparingInt(Task::enqueue));
        var ready = new PriorityQueue<>(
            Comparator.comparingInt(Task::duration).thenComparingInt(Task::id)
        );
        var order = new int[tasks.length];
        long now = 0;
        int next = 0;
        for (int i = 0; i < tasks.length; i++) {
            if (ready.isEmpty()) now = Math.max(now, arrivals[next].enqueue());
            while (next < arrivals.length && arrivals[next].enqueue() <= now) {
                ready.add(arrivals[next++]);
            }
            Task task = ready.remove();
            order[i] = task.id();
            now += task.duration();
        }
        return order;
    }

    public static void main(String[] args) {
        Case[] cases = {
            new Case(new int[][]{{4, 6}}, new int[]{0}),
            new Case(new int[][]{{8, 2}, {1, 3}, {1, 3}, {4, 1}, {3, 4}}, new int[]{1, 3, 2, 0, 4}),
            new Case(new int[][]{{2, 5}, {3, 1}, {7, 1}, {1, 1}}, new int[]{3, 0, 1, 2}),
            new Case(new int[][]{{50, 1}, {1, 1}, {20, 2}}, new int[]{1, 2, 0}),
            new Case(new int[][]{{1, 1_000_000_000}, {2, 1_000_000_000}, {3, 1_000_000_000}, {1_000_000_000, 1}},
                new int[]{0, 3, 1, 2}),
            new Case(new int[][]{{6, 4}, {6, 2}, {6, 2}, {6, 1}}, new int[]{3, 1, 2, 0})
        };
        for (Case c : cases) {
            if (!Arrays.equals(scanOrder(c.tasks()), c.want()) ||
                !Arrays.equals(heapOrder(c.tasks()), c.want())) {
                throw new IllegalStateException("Kết quả sai");
            }
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }
}
