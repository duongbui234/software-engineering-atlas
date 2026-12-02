import java.util.Arrays;
import java.util.Comparator;
import java.util.PriorityQueue;

class Main {
    record Booking(long end, int room) {}
    record Case(int n, int[][] meetings, int want) {}

    static int[][] sortedMeetings(int[][] meetings) {
        var ordered = meetings.clone();
        Arrays.sort(ordered, Comparator.comparingInt(meeting -> meeting[0]));
        return ordered;
    }

    static int mostUsed(int[] counts) {
        int best = 0;
        for (int room = 1; room < counts.length; room++) {
            if (counts[room] > counts[best]) best = room;
        }
        return best;
    }

    static int scanRooms(int n, int[][] meetings) {
        var finish = new long[n];
        var counts = new int[n];
        for (int[] meeting : sortedMeetings(meetings)) {
            int start = meeting[0], end = meeting[1];
            int best = 0;
            for (int room = 0; room < n; room++) {
                if (finish[room] <= start) {
                    best = room;
                    break;
                }
                if (finish[room] < finish[best]) best = room;
            }
            finish[best] = Math.max(start, finish[best]) + (end - start);
            counts[best]++;
        }
        return mostUsed(counts);
    }

    static int heapRooms(int n, int[][] meetings) {
        var free = new PriorityQueue<Integer>();
        var busy = new PriorityQueue<>(
            Comparator.comparingLong(Booking::end).thenComparingInt(Booking::room)
        );
        for (int room = 0; room < n; room++) free.add(room);
        var counts = new int[n];
        for (int[] meeting : sortedMeetings(meetings)) {
            int start = meeting[0];
            long end = meeting[1];
            while (!busy.isEmpty() && busy.peek().end() <= start) {
                free.add(busy.remove().room());
            }
            int room;
            if (free.isEmpty()) {
                Booking booking = busy.remove();
                room = booking.room();
                end = booking.end() + (end - start);
            } else {
                room = free.remove();
            }
            busy.add(new Booking(end, room));
            counts[room]++;
        }
        return mostUsed(counts);
    }

    public static void main(String[] args) {
        var longQueue = new int[11_000][2];
        for (int s = 0; s < longQueue.length; s++) {
            longQueue[s][0] = s;
            longQueue[s][1] = s + (s == 0 ? 500_000 : 400_000);
        }
        Case[] cases = {
            new Case(1, new int[][]{{4, 6}, {1, 3}}, 0),
            new Case(2, new int[][]{{9, 19}, {11, 17}, {17, 18}, {19, 32}}, 0),
            new Case(2, new int[][]{{0, 12}, {3, 6}, {4, 9}, {18, 19}}, 0),
            new Case(2, new int[][]{{5, 18}, {0, 13}, {4, 11}, {3, 6}}, 0),
            new Case(2, new int[][]{{0, 15}, {1, 3}, {2, 4}, {4, 6}}, 1),
            new Case(2, longQueue, 0),
        };
        for (Case c : cases) {
            if (scanRooms(c.n(), c.meetings()) != c.want() || heapRooms(c.n(), c.meetings()) != c.want()) {
                throw new IllegalStateException("Kết quả sai");
            }
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }
}
