<?php

function simplifyPath(string $path): string {
    $parts = [];
    foreach (explode("/", $path) as $part) {
        if ($part === "" || $part === ".") continue;
        if ($part === "..") array_pop($parts);
        else $parts[] = $part;
    }
    return "/" . implode("/", $parts);
}

$cases = [
    ["/map//rooms/./north/../", "/map/rooms"],
    ["/../../", "/"],
    ["/", "/"],
    ["/.../x/../....", "/.../...."],
    ["/cup/..hidden/_7", "/cup/..hidden/_7"],
    ["/a//b/../../c/../", "/"],
    ["/alpha/beta", "/alpha/beta"],
];
foreach ($cases as [$input, $expected]) {
    if (simplifyPath($input) !== $expected) {
        throw new RuntimeException(json_encode($input));
    }
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
