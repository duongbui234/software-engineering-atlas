// LeetCode 14: Longest Common Prefix. Chạy: node solution.ts
// BEGIN SOLUTION
// Cách 1, quét ngang: giữ độ dài k của tiền tố chung, đi qua từng chuỗi và thu hẹp k.
function horizontal(strs: string[]): string {
  const first = strs[0];
  let k = first.length;
  for (let j = 1; j < strs.length && k > 0; j++) {
    const s = strs[j];
    let i = 0;
    while (i < k && i < s.length && s[i] === first[i]) i++;
    k = i;
  }
  return first.slice(0, k);
}

// Cách 2, quét dọc: đi từng cột i, so ký tự cột i của mọi chuỗi, dừng ở chỗ khác đầu tiên.
function vertical(strs: string[]): string {
  const first = strs[0];
  for (let i = 0; i < first.length; i++) {
    const c = first[i];
    for (let j = 1; j < strs.length; j++) {
      // i === độ dài: chuỗi j đã hết, không đọc ra ngoài chuỗi.
      if (i === strs[j].length || strs[j][i] !== c) return first.slice(0, i);
    }
  }
  return first;
}

function commonOfTwo(a: string, b: string): string {
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  return a.slice(0, i);
}

// Cách 3, sắp xếp: sau khi sắp theo thứ tự từ điển, chuỗi đầu và chuỗi cuối khác nhau nhiều nhất.
function bySorting(strs: string[]): string {
  const sorted = [...strs].sort(); // sort() mặc định so theo đơn vị mã UTF-16
  return commonOfTwo(sorted[0], sorted[sorted.length - 1]);
}

// Cách 4, chia để trị: tiền tố chung của cả đoạn = tiền tố chung của hai nửa.
function divideConquer(strs: string[], lo = 0, hi = strs.length - 1): string {
  if (lo === hi) return strs[lo];
  const mid = (lo + hi) >> 1;
  return commonOfTwo(divideConquer(strs, lo, mid), divideConquer(strs, mid + 1, hi));
}

// Cách 5, tìm nhị phân trên độ dài L: "mọi chuỗi có chung L ký tự đầu" đúng tới một điểm rồi sai mãi.
function allSharePrefix(strs: string[], len: number): boolean {
  const first = strs[0];
  for (const s of strs) {
    for (let i = 0; i < len; i++) if (s[i] !== first[i]) return false;
  }
  return true;
}

function binarySearch(strs: string[]): string {
  let hi = Infinity;
  for (const s of strs) hi = Math.min(hi, s.length); // độ dài chuỗi ngắn nhất
  let lo = 0; // đáp án luôn nằm trong [lo, hi]
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (allSharePrefix(strs, mid)) lo = mid;
    else hi = mid - 1;
  }
  return strs[0].slice(0, lo);
}

// Cách 6, trie: chèn mọi chuỗi, rồi đi từ gốc khi nút chỉ có một con và chưa là cuối chuỗi nào.
type TrieNode = { next: Map<string, TrieNode>; end: boolean };

function byTrie(strs: string[]): string {
  const root: TrieNode = { next: new Map(), end: false };
  for (const s of strs) {
    let node = root;
    for (const c of s) {
      let child = node.next.get(c);
      if (!child) {
        child = { next: new Map(), end: false };
        node.next.set(c, child);
      }
      node = child;
    }
    node.end = true;
  }
  let out = "";
  let node = root;
  while (!node.end && node.next.size === 1) {
    const [c, child] = node.next.entries().next().value!;
    out += c;
    node = child;
  }
  return out;
}
// END SOLUTION

// Đáp án mẫu: thử mọi độ dài từ chuỗi ngắn nhất trở xuống, dùng startsWith có sẵn.
function reference(strs: string[]): string {
  let len = Math.min(...strs.map((s) => s.length));
  for (; len > 0; len--) {
    const p = strs[0].slice(0, len);
    if (strs.every((s) => s.startsWith(p))) return p;
  }
  return "";
}

const methods: [string, (s: string[]) => string][] = [
  ["quét ngang", horizontal],
  ["quét dọc", vertical],
  ["sắp xếp", bySorting],
  ["chia để trị", (s) => divideConquer(s)],
  ["tìm nhị phân", binarySearch],
  ["trie", byTrie],
];

const cases: [string[], string][] = [
  [["interview", "internet", "interval"], "inter"],
  [["apple", "banana", "cherry"], ""],
  [["solo"], "solo"],
  [["", "abc"], ""],
  [["prefix", "pre", "prepare"], "pre"], // chuỗi đầu dài hơn đáp án và dài hơn "pre"
  [["same", "same", "same"], "same"],
  [["a", "b"], ""],
  [["", ""], ""],
];

let seed = 14;
function rand(n: number): number {
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return seed % n;
}
function word(alphabet: string, len: number): string {
  let s = "";
  for (let i = 0; i < len; i++) s += alphabet[rand(alphabet.length)];
  return s;
}
for (let t = 0; t < 12; t++) {
  const prefix = word("ab", rand(7));
  const strs: string[] = [];
  const n = 1 + rand(8);
  for (let j = 0; j < n; j++) strs.push(prefix + word("abc", rand(6)));
  cases.push([strs, reference(strs)]);
}

let ok = 0;
for (const [strs, want] of cases) {
  const bad = methods.filter(([, f]) => f(strs) !== want);
  if (bad.length === 0 && reference(strs) === want) ok++;
  else console.log("sai:", JSON.stringify(strs), bad.map(([name]) => name).join(", "));
}

// Đo: 20 000 chuỗi dài 1000. Thứ đọc nhiều hay ít phụ thuộc vào chỗ khác nhau đầu tiên nằm ở đâu.
function measure(label: string, strs: string[]): void {
  const parts: string[] = [];
  for (const [name, f] of methods) {
    if (name === "trie") continue; // trie tạo một nút cho mỗi ký tự: 2·10^7 nút, không đo ở đây
    f(strs); // chạy nháp một lần để JIT biên dịch xong
    const t0 = performance.now();
    f(strs);
    parts.push(`${name} ${(performance.now() - t0).toFixed(1)} ms`);
  }
  console.log(`${label}: ${parts.join("; ")}`);
}
// Dựng chuỗi bằng join để mỗi chuỗi là một khối liền trong bộ nhớ, không phải chuỗi ghép dở.
const flat = (s: string): string => s.split("").join("");
const base = word("abc", 1000);
const lastDiffers: string[] = [];
for (let j = 0; j < 19999; j++) lastDiffers.push(flat(base)); // chuỗi riêng, cùng nội dung
lastDiffers.push(flat("z" + base.slice(1)));
measure("19 999 chuỗi giống hệt, chuỗi cuối khác ở ký tự đầu", lastDiffers);
const shortPrefix: string[] = [];
for (let j = 0; j < 20000; j++) shortPrefix.push(flat("ab" + word("abc", 998)));
measure("20 000 chuỗi chung \"ab\", phần sau ngẫu nhiên", shortPrefix);

console.log(`${ok}/${cases.length} ca đúng`);
