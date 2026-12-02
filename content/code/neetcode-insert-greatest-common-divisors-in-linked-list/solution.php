<?php
declare(strict_types=1);

final class ListNode {
    public function __construct(public int $val, public ?ListNode $next = null) {}
}

// BEGIN SOLUTION
function gcdByTrial(int $a, int $b): int {
    $divisor = min($a, $b);
    while ($a % $divisor !== 0 || $b % $divisor !== 0) $divisor--;
    return $divisor;
}

function gcdEuclid(int $a, int $b): int {
    while ($b !== 0) {
        $remainder = $a % $b;
        $a = $b;
        $b = $remainder;
    }
    return $a;
}

function insertGcds(ListNode $head, callable $gcd): ListNode {
    $current = $head;
    while ($current->next !== null) {
        $right = $current->next;
        $current->next = new ListNode($gcd($current->val, $right->val), $right);
        $current = $right;
    }
    return $head;
}
// END SOLUTION

$large = $expectedLarge = [];
for ($i = 0; $i < 5000; $i++) {
    $val = $i % 2 === 0 ? 610 : 987;
    $large[] = $val;
    $expectedLarge[] = $val;
    if ($i < 4999) $expectedLarge[] = 1;
}
$cases = [
    [[20, 12, 9], [20, 4, 12, 3, 9]],
    [[15, 35, 11], [15, 5, 35, 1, 11]],
    [[8, 8, 8], [8, 8, 8, 8, 8]],
    [[1, 1000], [1, 1, 1000]],
    [[23], [23]],
    [$large, $expectedLarge],
];
foreach ($cases as [$values, $expected]) {
    foreach (['gcdByTrial', 'gcdEuclid'] as $gcd) {
        $originals = array_map(fn (int $val) => new ListNode($val), $values);
        foreach ($originals as $i => $node) $node->next = $originals[$i + 1] ?? null;
        $node = insertGcds($originals[0], $gcd);
        foreach ($expected as $i => $val) {
            if ($node === null || $node->val !== $val || ($i % 2 === 0 && $node !== $originals[intdiv($i, 2)])) {
                throw new RuntimeException($gcd);
            }
            $node = $node->next;
        }
        if ($node !== null) throw new RuntimeException('Unexpected suffix');
    }
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
