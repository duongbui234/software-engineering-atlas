---
title: "Accounts Merge"
description: "Gộp các tài khoản có chung email thành từng người, bằng DSU trên chỉ số tài khoản hoặc DFS trên đồ thị email."
date: 2026-12-05
tags: [algorithms, neetcode, graph, union-find]
type: problem
level: intermediate
draft: false
lc: 721
sources:
  - https://leetcode.com/problems/accounts-merge/
  - https://doi.org/10.1145/321879.321884
  - https://www.php.net/manual/en/language.types.array.php
---

> [!tldr] Đọc nhanh
> - Hai tài khoản thuộc cùng một người khi chúng có chung **ít nhất một email**. Quan hệ này bắc cầu: A chung email với B, B chung email với C thì A, B, C là một người, dù A và C không có email nào chung.
> - Trùng **tên** không nói lên gì. Hai tài khoản cùng tên "An" mà không chung email vẫn là hai người.
> - Mỗi người là một [[concepts/connected-component|thành phần liên thông]]. [[concepts/disjoint-set-union|DSU]] trên chỉ số tài khoản gộp hai tài khoản mỗi khi một email xuất hiện lần thứ hai. DFS trên đồ thị email cho cùng kết quả.
> - Cách thẳng (gộp từng cặp tới khi không đổi) tốn O(n²) phép so cặp mỗi lượt. Trên 1 000 người riêng, mỗi người 9 email, nó mất khoảng 122 ms so với 4 ms của DSU.

> [!info] Bối cảnh
> Bài LeetCode 721, thuộc [[posts/2026-11-27-neetcode-union-find|ga 4: Union-Find]] trên [[series/neetcode-grph|tuyến NeetCode: Đồ thị]]. Ga dùng DSU trên đỉnh có sẵn số thứ tự. Ở bài này, "đỉnh" là tài khoản hoặc email, nên việc đầu tiên là chọn đỉnh và cạnh. Bạn cần biết mảng, hash map và sắp xếp chuỗi.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Tài khoản** là một dòng `[tên, email1, email2, …]`. Một người có thể có nhiều tài khoản.
> - [[concepts/hash-map|Hash map]] ở đây là sổ `email → tài khoản đầu tiên chứa nó`, tra trong O(1) trung bình.
> - [[concepts/disjoint-set-union|DSU]] giữ các nhóm rời nhau; `find` trả về đại diện của nhóm, gộp hai nhóm là đổi con trỏ cha của một gốc.
> - [[concepts/path-compression|Nén đường]] sửa con trỏ trên đường tra để lần sau lên gốc ít bước hơn.
> - **Thứ tự ASCII** là thứ tự so từng ký tự theo mã số. Trong đó `@` (64) đứng trước `_` (95), nên `a@k` đứng trước `a_2@k`.

## Hình dung trước: ghép hồ sơ khách hàng

Một cửa hàng có nhiều phiếu khách hàng ghi tay. Mỗi phiếu có tên và vài email. Nhân viên muốn gom phiếu thành từng khách. Họ không tin tên, vì nhiều người trùng tên. Họ chỉ tin email: hai phiếu cùng một email chắc chắn là một khách. Nhân viên giữ một cuốn sổ, mỗi email ghi số phiếu đầu tiên có nó. Gặp lại email đó trên phiếu khác, họ kẹp hai phiếu vào chung một kẹp.

| Đời thường | Khái niệm |
|---|---|
| Một phiếu khách hàng | Một tài khoản `accounts[i]` |
| Sổ "email này thấy ở phiếu nào" | `owner: email → i` |
| Kẹp hai phiếu vào chung một kẹp | `union(i, owner[email])` |
| Tờ đầu tiên của một kẹp | Gốc DSU, `find(i)` |
| Một kẹp sau khi xếp xong | Một thành phần liên thông, tức một người |
| Chép lại email của cả kẹp theo thứ tự | Gom email theo gốc rồi sắp xếp |

```mermaid
flowchart TB
    A["Phiếu 0: Lan, lan@a, lan@b"] --> S["Sổ ghi: lan@a → 0<br/>lan@b → 0"]
    S --> C["Phiếu 1: Lan, lan@c<br/>không email nào lặp: kẹp riêng"]
    C --> B["Phiếu 2: Lan, lan@b, lan@d"]
    B --> T["lan@b đã có ở phiếu 0<br/>kẹp phiếu 2 vào phiếu 0"]
```

## Vấn đề: tên trùng không đủ, email chung mới đủ

Đầu vào có từ 1 đến 1 000 tài khoản. Mỗi tài khoản là một danh sách dài 2 đến 10. Phần tử đầu là tên, chỉ gồm chữ cái tiếng Anh, các phần tử sau là email hợp lệ. Mỗi chuỗi dài 1 đến 30 ký tự. Đề bảo đảm hai tài khoản chung email thì cùng tên.

Cần trả về các người sau khi gộp. Mỗi người là một danh sách `[tên, các email không trùng, sắp xếp tăng dần]`. Thứ tự giữa các người không quan trọng.

Ví dụ của mình: `[Lan, lan@a, lan@b]`, `[Lan, lan@c]`, `[Lan, lan@b, lan@d]`, `[Minh, minh@a]`. Tài khoản 0 và 2 chung `lan@b` nên gộp thành `[Lan, lan@a, lan@b, lan@d]`. Tài khoản 1 cùng tên Lan nhưng không chung email nên đứng riêng. Kết quả có ba người.

Mình từng nghĩ chỉ cần so mỗi tài khoản với các tài khoản khác một lần. Hóa ra không đủ. Với `[Ha, a@h, b@h]`, `[Ha, c@h, d@h]`, `[Ha, b@h, c@h]`, tài khoản đầu và tài khoản thứ hai không chung email nào. Chúng chỉ nối với nhau qua tài khoản thứ ba. Cần một cấu trúc nhớ được quan hệ bắc cầu đó.

Đề gốc: [Accounts Merge (LeetCode 721)](https://leetcode.com/problems/accounts-merge/).

## Cơ chế

Gọi n là số tài khoản, S là tổng số email trên mọi tài khoản (S ≤ 9n ≤ 9 000).

### Cách 1: gộp từng cặp tới khi không đổi

Biến mỗi tài khoản thành một nhóm `(tên, tập email)`. Với mọi cặp nhóm `i < j`, nếu hai tập giao nhau thì đổ nhóm j vào nhóm i và xóa nhóm j. Lặp lại toàn bộ cho tới khi một lượt không gộp gì. Cách này đúng vì nó chỉ dừng khi không còn hai nhóm nào chung email.

Mỗi lượt so O(n²) cặp, mỗi lần so tốn tới O(kích thước tập). Số lượt phụ thuộc thứ tự đầu vào. Khi không có gì để gộp, một lượt vẫn phải so đủ n(n−1)/2 cặp.

### Cách 2: DSU trên chỉ số tài khoản

Đỉnh là tài khoản `0 … n−1`. Đọc lần lượt từng email:

- email chưa có trong sổ `owner`: ghi `owner[email] = i`;
- email đã có: tài khoản `i` và tài khoản `owner[email]` là một người, nên `union` hai gốc.

Đọc xong, mỗi email thuộc nhóm của `find(owner[email])`. Gom email theo gốc, sắp xếp, gắn tên của tài khoản gốc. Sổ `owner` giữ mỗi email đúng một lần, nên email trùng trong cùng một tài khoản tự biến mất.

```mermaid
flowchart TB
    A["i = 0: lan@a, lan@b<br/>ghi vào sổ, chủ là 0"] --> B["i = 1: lan@c<br/>ghi vào sổ, chủ là 1"]
    B --> C["i = 2: lan@b đã có chủ 0<br/>gộp 2 vào nhóm của 0"]
    C --> D["i = 2: lan@d<br/>ghi vào sổ, chủ là 2"]
    D --> E["i = 3: minh@a<br/>ghi vào sổ, chủ là 3"]
    E --> F["Gom theo gốc:<br/>gốc 0 có lan@a, lan@b, lan@d<br/>gốc 1 có lan@c, gốc 3 có minh@a"]
```

`lan@d` được ghi với chủ là 2, không phải 0. Lúc gom, `find(2)` trả về gốc 0, nên nó vẫn về đúng nhóm. Đó là lý do phải gom theo `find`, không theo `owner` trực tiếp.

Có tối đa S lần `find` và `union`. Với [[concepts/path-compression|nén đường]] (bản halving như ga 4), tổng chi phí DSU là O(S log n) trong trường hợp xấu và thường gần tuyến tính. Thêm [[concepts/union-by-size|gộp theo kích thước]] sẽ đưa về O(S α(n)), nhưng phần đắt nhất là sắp xếp email: O(S log S). Bộ nhớ O(S) cho sổ và các nhóm.

### Cách 3: DFS trên đồ thị email

Đỉnh là email. Với mỗi tài khoản, nối email đầu tiên với từng email còn lại. Một tài khoản k email chỉ cần k − 1 cạnh hình sao, không cần nối mọi cặp. Rồi duyệt DFS từ mỗi email chưa thăm. Mỗi lượt DFS thu được một người. Tên lấy từ sổ `email → tên`.

DFS tốn O(S) để dựng và duyệt, cộng O(S log S) để sắp xếp. Bộ nhớ O(S) cho danh sách kề. Cách này tự nhiên khi bạn đã quen [[concepts/adjacency-list|danh sách kề]] từ ga 2. DSU gọn hơn vì không cần dựng đồ thị.

### Đo trên giới hạn của đề

Bản TypeScript đo cả ba cách trên hai đầu vào 1 000 tài khoản, mỗi cách chạy một lần:

| Đầu vào | Gộp từng cặp | DSU | DFS |
|---|---|---|---|
| 1 000 người riêng, mỗi người 9 email | 122 ms | 4 ms | 7 ms |
| Một chuỗi 1 000 tài khoản đã xáo, cùng một người | 16 ms | 0,6 ms | 0,3 ms |

Cách 1 chậm nhất khi **không có gì để gộp**: nó vẫn phải so đủ khoảng 500 000 cặp tập. Trong giới hạn 1 000 tài khoản, 122 ms vẫn qua. Nhưng chi phí tăng theo n², còn DSU tăng gần tuyến tính theo S. Con số dao động vài ms giữa các lần chạy.

## Ví dụ chạy được

[TypeScript](../code/neetcode-accounts-merge/solution.ts) · [Python](../code/neetcode-accounts-merge/solution.py) · [Go](../code/neetcode-accounts-merge/solution.go) · [Java](../code/neetcode-accounts-merge/solution.java) · [JavaScript](../code/neetcode-accounts-merge/solution.js) · [PHP](../code/neetcode-accounts-merge/solution.php) · [Rust](../code/neetcode-accounts-merge/solution.rs)

Mỗi file chạy cả ba cách trên bảy ca và đòi ba cách cho cùng kết quả sau khi chuẩn hóa thứ tự các người. Bảy ca gồm: ví dụ ở trên, hai tài khoản trùng tên không chung email, nối bắc cầu qua tài khoản thứ ba, email lặp trong cùng một tài khoản, một tài khoản, thứ tự ASCII của `a@k` và `a_2@k`, và 300 tài khoản xếp thành 7 chuỗi. Bản TypeScript còn in số đo ở trên.

```ts
type Account = string[]

// Cách 1: gộp từng cặp tài khoản có chung email, lặp lại tới khi không còn gì để gộp.
function mergeByRescan(accounts: Account[]): Account[] {
  const groups = accounts.map((acc) => ({ name: acc[0], emails: new Set(acc.slice(1)) }))
  let changed = true
  while (changed) {
    changed = false
    for (let i = 0; i < groups.length; i++) {
      for (let j = i + 1; j < groups.length; j++) {
        if ([...groups[j].emails].some((e) => groups[i].emails.has(e))) {
          for (const e of groups[j].emails) groups[i].emails.add(e)
          groups.splice(j, 1)
          j--
          changed = true
        }
      }
    }
  }
  return groups.map((g) => [g.name, ...[...g.emails].sort()])
}

// Cách 2: DSU trên chỉ số tài khoản; email gặp lại thì gộp hai tài khoản.
function mergeByDsu(accounts: Account[]): Account[] {
  const parent = accounts.map((_, i) => i)
  const find = (x: number): number => {
    while (x !== parent[x]) {
      parent[x] = parent[parent[x]]
      x = parent[x]
    }
    return x
  }
  const owner = new Map<string, number>()
  accounts.forEach((acc, i) => {
    for (let k = 1; k < acc.length; k++) {
      const j = owner.get(acc[k])
      if (j === undefined) owner.set(acc[k], i)
      else parent[find(i)] = find(j)
    }
  })
  const byRoot = new Map<number, string[]>()
  for (const [email, i] of owner) {
    const root = find(i)
    if (!byRoot.has(root)) byRoot.set(root, [])
    byRoot.get(root)!.push(email)
  }
  return [...byRoot].map(([root, emails]) => [accounts[root][0], ...emails.sort()])
}

// Cách 3: đồ thị email; nối email đầu của mỗi tài khoản với các email còn lại, rồi DFS.
function mergeByDfs(accounts: Account[]): Account[] {
  const adj = new Map<string, string[]>()
  const nameOf = new Map<string, string>()
  for (const acc of accounts) {
    for (let k = 1; k < acc.length; k++) {
      nameOf.set(acc[k], acc[0])
      if (!adj.has(acc[k])) adj.set(acc[k], [])
      if (k > 1) {
        adj.get(acc[1])!.push(acc[k])
        adj.get(acc[k])!.push(acc[1])
      }
    }
  }
  const seen = new Set<string>()
  const out: Account[] = []
  for (const start of adj.keys()) {
    if (seen.has(start)) continue
    seen.add(start)
    const stack = [start]
    const group: string[] = []
    while (stack.length > 0) {
      const email = stack.pop()!
      group.push(email)
      for (const next of adj.get(email)!) {
        if (!seen.has(next)) {
          seen.add(next)
          stack.push(next)
        }
      }
    }
    out.push([nameOf.get(start)!, ...group.sort()])
  }
  return out
}
```

```python
def merge_by_rescan(accounts):
    """Gộp từng cặp có chung email, lặp lại tới khi không còn gì để gộp."""
    groups = [[acc[0], set(acc[1:])] for acc in accounts]
    changed = True
    while changed:
        changed = False
        i = 0
        while i < len(groups):
            j = i + 1
            while j < len(groups):
                if groups[i][1] & groups[j][1]:
                    groups[i][1] |= groups[j][1]
                    groups.pop(j)
                    changed = True
                else:
                    j += 1
            i += 1
    return [[name] + sorted(emails) for name, emails in groups]


def merge_by_dsu(accounts):
    """DSU trên chỉ số tài khoản; email gặp lại thì gộp hai tài khoản."""
    parent = list(range(len(accounts)))

    def find(x):
        while x != parent[x]:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    owner = {}
    for i, acc in enumerate(accounts):
        for email in acc[1:]:
            if email in owner:
                parent[find(i)] = find(owner[email])
            else:
                owner[email] = i
    by_root = {}
    for email, i in owner.items():
        by_root.setdefault(find(i), []).append(email)
    return [[accounts[root][0]] + sorted(emails) for root, emails in by_root.items()]


def merge_by_dfs(accounts):
    """Đồ thị email: nối email đầu của mỗi tài khoản với các email còn lại, rồi DFS."""
    adj, name_of = {}, {}
    for acc in accounts:
        for k, email in enumerate(acc[1:], start=1):
            name_of[email] = acc[0]
            adj.setdefault(email, [])
            if k > 1:
                adj[acc[1]].append(email)
                adj[email].append(acc[1])
    seen, out = set(), []
    for start in adj:
        if start in seen:
            continue
        seen.add(start)
        stack, group = [start], []
        while stack:
            email = stack.pop()
            group.append(email)
            for nxt in adj[email]:
                if nxt not in seen:
                    seen.add(nxt)
                    stack.append(nxt)
        out.append([name_of[start]] + sorted(group))
    return out
```

```go
package main

import (
	"fmt"
	"sort"
	"strings"
)

// Cách 1: gộp từng cặp có chung email, lặp lại tới khi không còn gì để gộp.
func mergeByRescan(accounts [][]string) [][]string {
	type group struct {
		name   string
		emails map[string]bool
	}
	groups := []group{}
	for _, acc := range accounts {
		g := group{acc[0], map[string]bool{}}
		for _, e := range acc[1:] {
			g.emails[e] = true
		}
		groups = append(groups, g)
	}
	for changed := true; changed; {
		changed = false
		for i := 0; i < len(groups); i++ {
			for j := i + 1; j < len(groups); j++ {
				shared := false
				for e := range groups[j].emails {
					if groups[i].emails[e] {
						shared = true
						break
					}
				}
				if shared {
					for e := range groups[j].emails {
						groups[i].emails[e] = true
					}
					groups = append(groups[:j], groups[j+1:]...)
					j--
					changed = true
				}
			}
		}
	}
	out := [][]string{}
	for _, g := range groups {
		emails := []string{}
		for e := range g.emails {
			emails = append(emails, e)
		}
		sort.Strings(emails)
		out = append(out, append([]string{g.name}, emails...))
	}
	return out
}

// Cách 2: DSU trên chỉ số tài khoản; email gặp lại thì gộp hai tài khoản.
func mergeByDsu(accounts [][]string) [][]string {
	parent := make([]int, len(accounts))
	for i := range parent {
		parent[i] = i
	}
	find := func(x int) int {
		for x != parent[x] {
			parent[x] = parent[parent[x]]
			x = parent[x]
		}
		return x
	}
	owner := map[string]int{}
	for i, acc := range accounts {
		for _, e := range acc[1:] {
			if j, ok := owner[e]; ok {
				parent[find(i)] = find(j)
			} else {
				owner[e] = i
			}
		}
	}
	byRoot := map[int][]string{}
	for e, i := range owner {
		r := find(i)
		byRoot[r] = append(byRoot[r], e)
	}
	out := [][]string{}
	for r, emails := range byRoot {
		sort.Strings(emails)
		out = append(out, append([]string{accounts[r][0]}, emails...))
	}
	return out
}

// Cách 3: đồ thị email; nối email đầu của mỗi tài khoản với các email còn lại, rồi DFS.
func mergeByDfs(accounts [][]string) [][]string {
	adj := map[string][]string{}
	nameOf := map[string]string{}
	order := []string{}
	for _, acc := range accounts {
		for k := 1; k < len(acc); k++ {
			nameOf[acc[k]] = acc[0]
			if _, ok := adj[acc[k]]; !ok {
				adj[acc[k]] = []string{}
				order = append(order, acc[k])
			}
			if k > 1 {
				adj[acc[1]] = append(adj[acc[1]], acc[k])
				adj[acc[k]] = append(adj[acc[k]], acc[1])
			}
		}
	}
	seen := map[string]bool{}
	out := [][]string{}
	for _, start := range order {
		if seen[start] {
			continue
		}
		seen[start] = true
		stack := []string{start}
		group := []string{}
		for len(stack) > 0 {
			e := stack[len(stack)-1]
			stack = stack[:len(stack)-1]
			group = append(group, e)
			for _, nxt := range adj[e] {
				if !seen[nxt] {
					seen[nxt] = true
					stack = append(stack, nxt)
				}
			}
		}
		sort.Strings(group)
		out = append(out, append([]string{nameOf[start]}, group...))
	}
	return out
}
```

```java
// Cách 1: gộp từng cặp có chung email, lặp lại tới khi không còn gì để gộp.
static List<List<String>> mergeByRescan(List<List<String>> accounts) {
    List<String> names = new ArrayList<>();
    List<Set<String>> groups = new ArrayList<>();
    for (List<String> acc : accounts) {
        names.add(acc.get(0));
        groups.add(new HashSet<>(acc.subList(1, acc.size())));
    }
    boolean changed = true;
    while (changed) {
        changed = false;
        for (int i = 0; i < groups.size(); i++) {
            for (int j = i + 1; j < groups.size(); j++) {
                if (!Collections.disjoint(groups.get(i), groups.get(j))) {
                    groups.get(i).addAll(groups.get(j));
                    groups.remove(j);
                    names.remove(j);
                    j--;
                    changed = true;
                }
            }
        }
    }
    List<List<String>> out = new ArrayList<>();
    for (int i = 0; i < groups.size(); i++) {
        List<String> emails = new ArrayList<>(groups.get(i));
        Collections.sort(emails);
        emails.add(0, names.get(i));
        out.add(emails);
    }
    return out;
}

// Cách 2: DSU trên chỉ số tài khoản; email gặp lại thì gộp hai tài khoản.
static int[] parent;

static int find(int x) {
    while (x != parent[x]) {
        parent[x] = parent[parent[x]];
        x = parent[x];
    }
    return x;
}

static List<List<String>> mergeByDsu(List<List<String>> accounts) {
    parent = new int[accounts.size()];
    for (int i = 0; i < parent.length; i++) parent[i] = i;
    Map<String, Integer> owner = new HashMap<>();
    for (int i = 0; i < accounts.size(); i++) {
        List<String> acc = accounts.get(i);
        for (int k = 1; k < acc.size(); k++) {
            Integer j = owner.putIfAbsent(acc.get(k), i);
            if (j != null) parent[find(i)] = find(j);
        }
    }
    Map<Integer, List<String>> byRoot = new HashMap<>();
    for (Map.Entry<String, Integer> e : owner.entrySet()) {
        byRoot.computeIfAbsent(find(e.getValue()), r -> new ArrayList<>()).add(e.getKey());
    }
    List<List<String>> out = new ArrayList<>();
    for (Map.Entry<Integer, List<String>> e : byRoot.entrySet()) {
        List<String> emails = e.getValue();
        Collections.sort(emails);
        emails.add(0, accounts.get(e.getKey()).get(0));
        out.add(emails);
    }
    return out;
}

// Cách 3: đồ thị email; nối email đầu của mỗi tài khoản với các email còn lại, rồi DFS.
static List<List<String>> mergeByDfs(List<List<String>> accounts) {
    Map<String, List<String>> adj = new LinkedHashMap<>();
    Map<String, String> nameOf = new HashMap<>();
    for (List<String> acc : accounts) {
        for (int k = 1; k < acc.size(); k++) {
            String e = acc.get(k);
            nameOf.put(e, acc.get(0));
            adj.computeIfAbsent(e, x -> new ArrayList<>());
            if (k > 1) {
                adj.get(acc.get(1)).add(e);
                adj.get(e).add(acc.get(1));
            }
        }
    }
    Set<String> seen = new HashSet<>();
    List<List<String>> out = new ArrayList<>();
    for (String start : adj.keySet()) {
        if (!seen.add(start)) continue;
        Deque<String> stack = new ArrayDeque<>(List.of(start));
        List<String> group = new ArrayList<>();
        while (!stack.isEmpty()) {
            String e = stack.pop();
            group.add(e);
            for (String next : adj.get(e)) {
                if (seen.add(next)) stack.push(next);
            }
        }
        Collections.sort(group);
        group.add(0, nameOf.get(start));
        out.add(group);
    }
    return out;
}
```

```javascript
// Cách 1: gộp từng cặp có chung email, lặp lại tới khi không còn gì để gộp.
function mergeByRescan(accounts) {
  const groups = accounts.map((acc) => ({ name: acc[0], emails: new Set(acc.slice(1)) }))
  let changed = true
  while (changed) {
    changed = false
    for (let i = 0; i < groups.length; i++) {
      for (let j = i + 1; j < groups.length; j++) {
        if ([...groups[j].emails].some((e) => groups[i].emails.has(e))) {
          for (const e of groups[j].emails) groups[i].emails.add(e)
          groups.splice(j, 1)
          j--
          changed = true
        }
      }
    }
  }
  return groups.map((g) => [g.name, ...[...g.emails].sort()])
}

// Cách 2: DSU trên chỉ số tài khoản; email gặp lại thì gộp hai tài khoản.
function mergeByDsu(accounts) {
  const parent = accounts.map((_, i) => i)
  const find = (x) => {
    while (x !== parent[x]) {
      parent[x] = parent[parent[x]]
      x = parent[x]
    }
    return x
  }
  const owner = new Map()
  accounts.forEach((acc, i) => {
    for (let k = 1; k < acc.length; k++) {
      const j = owner.get(acc[k])
      if (j === undefined) owner.set(acc[k], i)
      else parent[find(i)] = find(j)
    }
  })
  const byRoot = new Map()
  for (const [email, i] of owner) {
    const root = find(i)
    if (!byRoot.has(root)) byRoot.set(root, [])
    byRoot.get(root).push(email)
  }
  return [...byRoot].map(([root, emails]) => [accounts[root][0], ...emails.sort()])
}

// Cách 3: đồ thị email; nối email đầu của mỗi tài khoản với các email còn lại, rồi DFS.
function mergeByDfs(accounts) {
  const adj = new Map()
  const nameOf = new Map()
  for (const acc of accounts) {
    for (let k = 1; k < acc.length; k++) {
      nameOf.set(acc[k], acc[0])
      if (!adj.has(acc[k])) adj.set(acc[k], [])
      if (k > 1) {
        adj.get(acc[1]).push(acc[k])
        adj.get(acc[k]).push(acc[1])
      }
    }
  }
  const seen = new Set()
  const out = []
  for (const start of adj.keys()) {
    if (seen.has(start)) continue
    seen.add(start)
    const stack = [start]
    const group = []
    while (stack.length > 0) {
      const email = stack.pop()
      group.push(email)
      for (const next of adj.get(email)) {
        if (!seen.has(next)) {
          seen.add(next)
          stack.push(next)
        }
      }
    }
    out.push([nameOf.get(start), ...group.sort()])
  }
  return out
}
```

```php
<?php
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
```

```rust
use std::collections::{HashMap, HashSet};

type Account = Vec<String>;

// Cách 1: gộp từng cặp có chung email, lặp lại tới khi không còn gì để gộp.
fn merge_by_rescan(accounts: &[Account]) -> Vec<Account> {
    let mut groups: Vec<(String, HashSet<String>)> = accounts
        .iter()
        .map(|acc| (acc[0].clone(), acc[1..].iter().cloned().collect()))
        .collect();
    let mut changed = true;
    while changed {
        changed = false;
        let mut i = 0;
        while i < groups.len() {
            let mut j = i + 1;
            while j < groups.len() {
                if groups[i].1.is_disjoint(&groups[j].1) {
                    j += 1;
                } else {
                    let (_, other) = groups.remove(j);
                    groups[i].1.extend(other);
                    changed = true;
                }
            }
            i += 1;
        }
    }
    groups
        .into_iter()
        .map(|(name, set)| {
            let mut emails: Vec<String> = set.into_iter().collect();
            emails.sort();
            std::iter::once(name).chain(emails).collect()
        })
        .collect()
}

// Cách 2: DSU trên chỉ số tài khoản; email gặp lại thì gộp hai tài khoản.
fn find(parent: &mut [usize], mut x: usize) -> usize {
    while x != parent[x] {
        parent[x] = parent[parent[x]];
        x = parent[x];
    }
    x
}

fn merge_by_dsu(accounts: &[Account]) -> Vec<Account> {
    let mut parent: Vec<usize> = (0..accounts.len()).collect();
    let mut owner: HashMap<&str, usize> = HashMap::new();
    for (i, acc) in accounts.iter().enumerate() {
        for email in &acc[1..] {
            match owner.get(email.as_str()) {
                Some(&j) => {
                    let (ri, rj) = (find(&mut parent, i), find(&mut parent, j));
                    parent[ri] = rj;
                }
                None => {
                    owner.insert(email, i);
                }
            }
        }
    }
    let mut by_root: HashMap<usize, Vec<String>> = HashMap::new();
    for (email, &i) in &owner {
        let root = find(&mut parent, i);
        by_root.entry(root).or_default().push(email.to_string());
    }
    by_root
        .into_iter()
        .map(|(root, mut emails)| {
            emails.sort();
            std::iter::once(accounts[root][0].clone()).chain(emails).collect()
        })
        .collect()
}

// Cách 3: đồ thị email; nối email đầu của mỗi tài khoản với các email còn lại, rồi DFS.
fn merge_by_dfs(accounts: &[Account]) -> Vec<Account> {
    let mut adj: HashMap<&str, Vec<&str>> = HashMap::new();
    let mut name_of: HashMap<&str, &str> = HashMap::new();
    let mut order: Vec<&str> = Vec::new();
    for acc in accounts {
        for k in 1..acc.len() {
            name_of.insert(&acc[k], &acc[0]);
            if !adj.contains_key(acc[k].as_str()) {
                adj.insert(&acc[k], Vec::new());
                order.push(&acc[k]);
            }
            if k > 1 {
                adj.get_mut(acc[1].as_str()).unwrap().push(&acc[k]);
                adj.get_mut(acc[k].as_str()).unwrap().push(&acc[1]);
            }
        }
    }
    let mut seen: HashSet<&str> = HashSet::new();
    let mut out = Vec::new();
    for start in order {
        if !seen.insert(start) {
            continue;
        }
        let mut stack = vec![start];
        let mut group: Vec<String> = Vec::new();
        while let Some(email) = stack.pop() {
            group.push(email.to_string());
            for &next in &adj[email] {
                if seen.insert(next) {
                    stack.push(next);
                }
            }
        }
        group.sort();
        out.push(std::iter::once(name_of[start].to_string()).chain(group).collect());
    }
    out
}
```

```text
7/7 ca đúng
1 000 người riêng: gộp từng cặp 121.7 ms (1000), DSU 3.6 ms (1000), DFS 6.5 ms (1000)
chuỗi đã xáo: gộp từng cặp 16.2 ms (1), DSU 0.6 ms (1), DFS 0.3 ms (1)
```

Sáu file còn lại in `7/7 ca đúng`.

## Hiểu lầm và bẫy hay gặp

- **Gộp theo tên.** Hai tài khoản trùng tên chưa chắc là một người. Chỉ email chung mới là bằng chứng.
- **So mỗi cặp một lần rồi dừng.** Quan hệ "chung email" phải lấy bao đóng bắc cầu. Cách 1 phải lặp tới khi một lượt không gộp gì. DSU và DFS tự xử lý bắc cầu.
- **Gom email theo `owner` thay vì theo `find`.** Chủ ghi trong sổ chỉ là tài khoản đầu tiên thấy email đó, không phải gốc của nhóm. Phải gọi `find` lúc gom.
- **Nối mọi cặp email trong một tài khoản.** Với 9 email, cách đó tạo 36 cạnh, trong khi nối hình sao chỉ cần 8 cạnh và cho cùng thành phần.
- **Quên bỏ email trùng.** Một tài khoản có thể ghi một email hai lần. Sổ `owner` hoặc tập `seen` loại trùng; nếu gom bằng mảng thô, kết quả sẽ có email lặp.
- **Sắp xếp theo locale.** Đề cần thứ tự ASCII. `sort()` của JavaScript, `sorted` của Python, `sort.Strings` của Go, `Collections.sort` của Java và `sort` của Rust đều so theo mã ký tự. Đừng dùng `localeCompare` hay `Collator`: mình chạy `localeCompare` trên `a@k` và `a_2@k`, nó xếp `a_2@k` lên trước.
- **PHP: khóa mảng là chuỗi số.** PHP đổi khóa `"123"` thành số nguyên `123`. Email luôn có `@` nên bài này an toàn, nhưng mình vẫn ép `(string)` khi đọc khóa và gọi `sort($emails, SORT_STRING)` để PHP không so hai chuỗi như hai số.
- **Rust: mượn chuỗi.** Bản Rust dùng `&str` mượn từ `accounts` làm khóa của `HashMap`, nên không phải sao chép chuỗi khi dựng sổ. Chỉ lúc xuất kết quả mới tạo `String` mới.

## Câu hỏi tự kiểm tra

> [!question]- Hai tài khoản `[An, x@1]` và `[An, y@1]` cho ra mấy người?
> Hai người. Trùng tên nhưng không chung email nào, nên không có bằng chứng để gộp.

> [!question]- Vì sao DSU không cần lặp nhiều lượt như cách 1?
> Mỗi lần `union` gộp hẳn hai nhóm, và `find` luôn trả về gốc hiện tại. Quan hệ bắc cầu được giữ trong cây cha, nên một lượt đọc mọi email là đủ.

> [!question]- Trong cách 3, một tài khoản 5 email cần bao nhiêu cạnh?
> 4 cạnh, nối email đầu với bốn email còn lại. Năm email đã nằm trong một thành phần, nên các cạnh còn lại giữa từng cặp là thừa.

> [!question]- `lan@d` được ghi với chủ là tài khoản 2. Tại sao kết quả vẫn xếp nó cùng `lan@a`?
> Vì lúc gom, mình dùng `find(2)`, và tài khoản 2 đã bị gộp vào nhóm có gốc 0. Chủ trong sổ không cần là gốc.

## Tham khảo

- [Accounts Merge (LeetCode 721)](https://leetcode.com/problems/accounts-merge/)
- [Robert Tarjan, Efficiency of a Good But Not Linear Set Union Algorithm](https://doi.org/10.1145/321879.321884)
- [PHP manual: Arrays (ép kiểu khóa)](https://www.php.net/manual/en/language.types.array.php)
