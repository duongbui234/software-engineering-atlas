import { deepStrictEqual } from "node:assert";

function simplifyPath(path) {
  const parts = [];
  for (const part of path.split("/")) {
    if (part === "" || part === ".") continue;
    if (part === "..") parts.pop();
    else parts.push(part);
  }
  return "/" + parts.join("/");
}

const cases = [
  ["/map//rooms/./north/../", "/map/rooms"],
  ["/../../", "/"],
  ["/", "/"],
  ["/.../x/../....", "/.../...."],
  ["/cup/..hidden/_7", "/cup/..hidden/_7"],
  ["/a//b/../../c/../", "/"],
  ["/alpha/beta", "/alpha/beta"],
];
for (const [input, expected] of cases) {
  deepStrictEqual(simplifyPath(input), expected);
}
console.log(`${cases.length}/${cases.length} ca đúng`);
