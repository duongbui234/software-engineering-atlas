<?php
// LeetCode 721. Accounts Merge: ba cách, kiểm trên cùng bộ ca.
// Chạy: php solution.php
declare(strict_types=1);

// Cách 1: gộp từng cặp có chung email, lặp lại tới khi không còn gì để gộp.
function mergeByRescan(array $accounts): array
{
    $groups = [];
    foreach ($accounts as $acc) {
        $groups[] = [$acc[0], array_fill_keys(array_slice($acc, 1), true)];
    }
    $changed = true;
    while ($changed) {
        $changed = false;
        for ($i = 0; $i < count($groups); $i++) {
            for ($j = $i + 1; $j < count($groups); $j++) {
                if (array_intersect_key($groups[$i][1], $groups[$j][1])) {
                    $groups[$i][1] += $groups[$j][1];
                    array_splice($groups, $j, 1);
                    $j--;
                    $changed = true;
                }
            }
        }
    }
    $out = [];
    foreach ($groups as [$name, $set]) {
        $emails = array_map('strval', array_keys($set));
        sort($emails, SORT_STRING);
        $out[] = array_merge([$name], $emails);
    }
    return $out;
}

// Cách 2: DSU trên chỉ số tài khoản; email gặp lại thì gộp hai tài khoản.
function mergeByDsu(array $accounts): array
{
    $parent = array_keys($accounts);
    $find = function (int $x) use (&$parent): int {
        while ($x !== $parent[$x]) {
            $parent[$x] = $parent[$parent[$x]];
            $x = $parent[$x];
        }
        return $x;
    };
    $owner = [];
    foreach ($accounts as $i => $acc) {
        for ($k = 1; $k < count($acc); $k++) {
            if (isset($owner[$acc[$k]])) {
                $parent[$find($i)] = $find($owner[$acc[$k]]);
            } else {
                $owner[$acc[$k]] = $i;
            }
        }
    }
    $byRoot = [];
    foreach ($owner as $email => $i) {
        $byRoot[$find($i)][] = (string) $email;
    }
    $out = [];
    foreach ($byRoot as $root => $emails) {
        sort($emails, SORT_STRING);
        $out[] = array_merge([$accounts[$root][0]], $emails);
    }
    return $out;
}

// Cách 3: đồ thị email; nối email đầu của mỗi tài khoản với các email còn lại, rồi DFS.
function mergeByDfs(array $accounts): array
{
    $adj = [];
    $nameOf = [];
    foreach ($accounts as $acc) {
        for ($k = 1; $k < count($acc); $k++) {
            $nameOf[$acc[$k]] = $acc[0];
            $adj[$acc[$k]] ??= [];
            if ($k > 1) {
                $adj[$acc[1]][] = $acc[$k];
                $adj[$acc[$k]][] = $acc[1];
            }
        }
    }
    $seen = [];
    $out = [];
    foreach (array_keys($adj) as $start) {
        $start = (string) $start;
        if (isset($seen[$start])) {
            continue;
        }
        $seen[$start] = true;
        $stack = [$start];
        $group = [];
        while ($stack) {
            $email = array_pop($stack);
            $group[] = $email;
            foreach ($adj[$email] as $next) {
                if (!isset($seen[$next])) {
                    $seen[$next] = true;
                    $stack[] = $next;
                }
            }
        }
        sort($group, SORT_STRING);
        $out[] = array_merge([$nameOf[$start]], $group);
    }
    return $out;
}

// ---- kiểm tra ----
function canon(array $accs): string
{
    $rows = array_map(fn($a) => implode(',', $a), $accs);
    sort($rows, SORT_STRING);
    return implode(' | ', $rows);
}

function chained(int $n, int $groups): array
{
    $accs = [];
    for ($i = 0; $i < $n; $i++) {
        $accs[] = ['G' . ($i % $groups), "m{$i}@g", 'm' . ($i + $groups) . '@g'];
    }
    return $accs;
}

$cases = [
    [
        [['Lan', 'lan@a', 'lan@b'], ['Lan', 'lan@c'], ['Lan', 'lan@b', 'lan@d'], ['Minh', 'minh@a']],
        [['Lan', 'lan@a', 'lan@b', 'lan@d'], ['Lan', 'lan@c'], ['Minh', 'minh@a']],
    ],
    [[['An', 'x@1'], ['An', 'y@1']], [['An', 'x@1'], ['An', 'y@1']]],
    [
        [['Ha', 'a@h', 'b@h'], ['Ha', 'c@h', 'd@h'], ['Ha', 'b@h', 'c@h']],
        [['Ha', 'a@h', 'b@h', 'c@h', 'd@h']],
    ],
    [[['Tu', 't@x', 't@x', 't@y']], [['Tu', 't@x', 't@y']]],
    [[['Vy', 'vy@z']], [['Vy', 'vy@z']]],
    [[['Kim', 'z@k', 'a_2@k', 'a@k']], [['Kim', 'a@k', 'a_2@k', 'z@k']]],
    [chained(300, 7), 7],
];

$ok = 0;
foreach ($cases as [$input, $want]) {
    $results = array_map(fn($f) => canon($f($input)), ['mergeByRescan', 'mergeByDsu', 'mergeByDfs']);
    $same = count(array_unique($results)) === 1;
    $right = is_int($want) ? count(mergeByDsu($input)) === $want : $results[0] === canon($want);
    if ($same && $right) {
        $ok++;
    } else {
        echo "sai: ", json_encode($results), "\n";
    }
}
echo "$ok/" . count($cases) . " ca đúng\n";
