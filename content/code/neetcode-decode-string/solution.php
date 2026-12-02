<?php

function decodeString(string $s): string {
    $frames = [];
    $text = [];
    $count = 0;
    for ($i = 0; $i < strlen($s); $i++) {
        $ch = $s[$i];
        if ("0" <= $ch && $ch <= "9") {
            $count = $count * 10 + (int) $ch;
        } elseif ($ch === "[") {
            $frames[] = [$text, $count];
            $text = [];
            $count = 0;
        } elseif ($ch === "]") {
            $inner = implode("", $text);
            [$text, $repeat] = array_pop($frames);
            $text[] = str_repeat($inner, $repeat);
        } else {
            $text[] = $ch;
        }
    }
    return implode("", $text);
}

$cases = [
    ["2[x3[y]]z", "xyyyxyyyz"],
    ["a12[b]c", "abbbbbbbbbbbbc"],
    ["3[ab]2[z]m", "abababzzm"],
    ["leaf", "leaf"],
    ["1[1[x]]", "x"],
    ["2[a2[b]c]", "abbcabbc"],
    ["10[10[z]]", "zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzz"],
];
foreach ($cases as [$input, $expected]) {
    if (decodeString($input) !== $expected) {
        throw new RuntimeException(json_encode($input));
    }
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
