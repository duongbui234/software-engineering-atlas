// Ga ARR-11: quét mảng và chuỗi. Hai bài, một cách nghĩ: biết trước mỗi ô kết quả lấy từ đâu, và dừng đọc ngay khi đã đủ.

// 14. Longest Common Prefix (bài neo): quét dọc, đọc từng cột của mọi chuỗi.
// Dừng ở cột đầu tiên có một chuỗi đã hết ký tự hoặc mang ký tự khác chuỗi đầu.
function longestCommonPrefix(strs: string[]): string {
  const first = strs[0];
  for (let c = 0; c < first.length; c++) {
    const ch = first[c];
    for (let i = 1; i < strs.length; i++) {
      if (c === strs[i].length) return first.slice(0, c); // chuỗi i đã hết
      compares++;
      if (strs[i][c] !== ch) return first.slice(0, c); // vị trí khác nhau đầu tiên
    }
  }
  return first; // chuỗi đầu là tiền tố của mọi chuỗi
}

// Quét ngang: giữ một tiền tố ứng viên, thu hẹp nó với từng chuỗi lần lượt.
function lcpHorizontal(strs: string[]): string {
  let prefix = strs[0];
  for (let i = 1; i < strs.length && prefix.length > 0; i++) {
    const s = strs[i];
    let j = 0;
    while (j < prefix.length && j < s.length) {
      compares++;
      if (prefix[j] !== s[j]) break;
      j++;
    }
    prefix = prefix.slice(0, j);
  }
  return prefix;
}

// Sắp xếp rồi chỉ so chuỗi nhỏ nhất với chuỗi lớn nhất theo thứ tự từ điển.
function lcpSorted(strs: string[]): string {
  const sorted = [...strs].sort();
  const a = sorted[0];
  const b = sorted[sorted.length - 1];
  let j = 0;
  while (j < a.length && j < b.length && a[j] === b[j]) j++;
  return a.slice(0, j);
}

// 1929. Concatenation of Array: ánh xạ chỉ số. Cấp phát trước 2n ô, ô i và ô i + n đều lấy nums[i].
function getConcatenation(nums: number[]): number[] {
  const n = nums.length;
  const ans = new Array<number>(2 * n);
  for (let i = 0; i < n; i++) {
    ans[i] = nums[i];
    ans[i + n] = nums[i];
  }
  return ans;
}

let compares = 0; // số lần so hai ký tự

// Đáp án mẫu: thử từng độ dài L, kiểm mọi chuỗi có bắt đầu bằng L ký tự đầu của chuỗi đầu không.
function lcpBrute(strs: string[]): string {
  let best = "";
  for (let L = 0; L <= strs[0].length; L++) {
    const p = strs[0].slice(0, L);
    if (strs.every((s) => s.startsWith(p))) best = p;
    else break;
  }
  return best;
}

let ok = 0;
let total = 0;
function check(cond: boolean, name: string): void {
  total++;
  if (cond) ok++;
  else console.log("SAI:", name);
}

function lcpAll(strs: string[], want: string): boolean {
  return [longestCommonPrefix, lcpHorizontal, lcpSorted, lcpBrute].every((f) => f(strs) === want);
}

// Ca viết tay cho bài 14.
check(lcpAll(["interview", "internet", "interval"], "inter"), "inter");
check(lcpAll(["mango", "melon", "mint"], "m"), "m");
check(lcpAll(["solo"], "solo"), "một chuỗi");
check(lcpAll(["", "abc"], ""), "chuỗi rỗng");
check(lcpAll(["abc", "abc"], "abc"), "hai chuỗi giống nhau");
check(lcpAll(["ab", "a"], "a"), "chuỗi ngắn nhất hết trước");
check(lcpAll(["xyz", "abc"], ""), "khác ngay ký tự đầu");

// Ca viết tay cho bài 1929.
const same = (a: number[], b: number[]) => a.length === b.length && a.every((x, i) => x === b[i]);
check(same(getConcatenation([4, 9]), [4, 9, 4, 9]), "[4, 9]");
check(same(getConcatenation([7]), [7, 7]), "một phần tử");
check(same(getConcatenation([3, 3, 1000, 1]), [3, 3, 1000, 1, 3, 3, 1000, 1]), "có số trùng");

const rnd = (k: number) => Math.floor(Math.random() * k);
// 10 lượt ngẫu nhiên cho bài 14: mỗi lượt 200 bộ chuỗi trên bảng chữ {a, b}, so với đáp án mẫu.
for (let t = 0; t < 10; t++) {
  let good = true;
  for (let r = 0; r < 200; r++) {
    const strs = Array.from({ length: 1 + rnd(5) }, () =>
      Array.from({ length: rnd(7) }, () => "ab"[rnd(2)]).join(""),
    );
    if (!lcpAll(strs, lcpBrute(strs))) good = false;
  }
  check(good, `ngẫu nhiên bài 14, lượt ${t + 1}`);
}
// 5 lượt ngẫu nhiên cho bài 1929, so với nums.concat(nums).
for (let t = 0; t < 5; t++) {
  let good = true;
  for (let r = 0; r < 200; r++) {
    const nums = Array.from({ length: 1 + rnd(50) }, () => 1 + rnd(1000));
    if (!same(getConcatenation(nums), nums.concat(nums))) good = false;
  }
  check(good, `ngẫu nhiên bài 1929, lượt ${t + 1}`);
}

// Đếm số lần so ký tự: 1000 chuỗi dài 1000, 999 chuỗi đầu giống hệt nhau, chuỗi cuối khác ngay ký tự đầu.
const long = "a".repeat(1000);
const strs = [...Array(999).fill(long), "b" + "a".repeat(999)];
compares = 0;
longestCommonPrefix(strs);
const vertical = compares;
compares = 0;
lcpHorizontal(strs);
const horizontal = compares;
console.log("1000 chuỗi dài 1000, chỉ chuỗi cuối khác ở ký tự đầu:");
console.log(`quét dọc: ${vertical} lần so ký tự`);
console.log(`quét ngang: ${horizontal} lần so ký tự`);
check(vertical === 999 && horizontal === 998001, "đếm số lần so");

console.log(`${ok}/${total} ca đúng`);
