<?php
declare(strict_types=1);

final class ListNode {
    public function __construct(public int $val, public ?ListNode $next = null) {}
}

// BEGIN SOLUTION
function reverseWithArray(ListNode $head, int $left, int $right): ListNode {
    $nodes = [];
    for ($node = $head; $node !== null; $node = $node->next) $nodes[] = $node;
    for ($a = $left - 1, $b = $right - 1; $a < $b; $a++, $b--) {
        [$nodes[$a], $nodes[$b]] = [$nodes[$b], $nodes[$a]];
    }
    foreach ($nodes as $i => $node) $node->next = $nodes[$i + 1] ?? null;
    return $nodes[0];
}

function reverseBetween(ListNode $head, int $left, int $right): ListNode {
    $dummy = new ListNode(0, $head);
    $before = $dummy;
    for ($pos = 1; $pos < $left; $pos++) $before = $before->next;
    $tail = $before->next;
    for ($pos = $left; $pos < $right; $pos++) {
        $moved = $tail->next;
        $tail->next = $moved->next;
        $moved->next = $before->next;
        $before->next = $moved;
    }
    return $dummy->next;
}
// END SOLUTION

$cases = [
    [[9, 2, 7, 5, 8], 2, 4, [9, 5, 7, 2, 8]],
    [[4, -2, 9, 6], 1, 3, [9, -2, 4, 6]],
    [[6, 3, 8, 2], 3, 4, [6, 3, 2, 8]],
    [[5, 5, -4], 1, 3, [-4, 5, 5]],
    [[-6], 1, 1, [-6]],
    [range(-250, 249), 2, 499, [-250, ...range(248, -249), 249]],
];
foreach ($cases as [$values, $left, $right, $expected]) {
    foreach (['reverseWithArray', 'reverseBetween'] as $solve) {
        $nodes = array_map(fn (int $val) => new ListNode($val), $values);
        foreach ($nodes as $i => $node) $node->next = $nodes[$i + 1] ?? null;
        $node = $solve($nodes[0], $left, $right);
        foreach ($expected as $i => $value) {
            $original = $left - 1 <= $i && $i < $right ? $left + $right - 2 - $i : $i;
            if ($node !== $nodes[$original] || $node->val !== $value) throw new RuntimeException($solve);
            $node = $node->next;
        }
        if ($node !== null) throw new RuntimeException('Unexpected suffix');
    }
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
