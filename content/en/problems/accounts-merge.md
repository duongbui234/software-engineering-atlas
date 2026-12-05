---
title: "Accounts Merge"
description: "Merge accounts that share an email into one person each, with DSU over account indices or DFS over an email graph."
date: 2026-12-05
tags: [algorithms, neetcode, graph, union-find]
type: problem
level: intermediate
draft: false
lc: 721
lang: en
sources:
  - https://leetcode.com/problems/accounts-merge/
  - https://doi.org/10.1145/321879.321884
  - https://www.php.net/manual/en/language.types.array.php
---

> [!tldr] Quick read
> - Two accounts belong to the same person when they share **at least one email**. The relation is transitive: if A shares an email with B and B shares one with C, then A, B and C are one person, even if A and C share nothing.
> - A matching **name** proves nothing. Two accounts named "An" with no shared email are still two people.
> - Each person is a [[en/concepts/connected-component|connected component]]. A [[en/concepts/disjoint-set-union|DSU]] over account indices merges two accounts whenever an email shows up a second time. DFS over an email graph gives the same result.
> - The direct approach (merge pairs until nothing changes) costs O(n²) pair checks per pass. On 1,000 separate people with 9 emails each, it takes about 122 ms against 4 ms for DSU.

> [!info] Context
> LeetCode 721, from [[en/posts/2026-11-27-neetcode-union-find|station 4: Union-Find]] on [[en/series/neetcode-grph|the NeetCode Graphs line]]. The station runs DSU on vertices that already have numbers. Here a "vertex" is an account or an email, so the first job is choosing vertices and edges. You need arrays, hash maps and string sorting.

> [!abstract]- Quick glossary for this post (click to open)
> - An **account** is one row `[name, email1, email2, …]`. One person may own several accounts.
> - The [[en/concepts/hash-map|hash map]] here is a registry `email → first account that holds it`, with O(1) average lookups.
> - A [[en/concepts/disjoint-set-union|DSU]] keeps disjoint groups; `find` returns a group's representative, and merging two groups means changing one root's parent pointer.
> - [[en/concepts/path-compression|Path compression]] rewrites pointers along a lookup path so later lookups reach the root in fewer steps.
> - **ASCII order** compares character by character by code number. `@` (64) comes before `_` (95), so `a@k` sorts before `a_2@k`.

## Picture it first: matching customer cards

A shop keeps many handwritten customer cards. Each card has a name and a few emails. A clerk wants to group the cards by customer. They don't trust names, because many people share a name. They trust only emails: two cards with the same email are certainly one customer. The clerk keeps a notebook that records, for each email, the first card where it appeared. When the email shows up on another card, they clip the two cards together.

| Everyday life | Concept |
|---|---|
| One customer card | One account `accounts[i]` |
| Notebook "which card did I see this email on" | `owner: email → i` |
| Clipping two cards together | `union(i, owner[email])` |
| The top card of a clip | DSU root, `find(i)` |
| A finished clip | A connected component, that is, one person |
| Copying out a clip's emails in order | Grouping emails by root, then sorting |

```mermaid
flowchart TB
    A["Card 0: Lan, lan@a, lan@b"] --> S["Notebook: lan@a → 0<br/>lan@b → 0"]
    S --> C["Card 1: Lan, lan@c<br/>no repeated email: own clip"]
    C --> B["Card 2: Lan, lan@b, lan@d"]
    B --> T["lan@b already on card 0<br/>clip card 2 to card 0"]
```

## The problem: a shared name is not enough, a shared email is

The input has 1 to 1,000 accounts. Each account is a list of length 2 to 10. The first element is a name made of English letters; the rest are valid emails. Each string has 1 to 30 characters. The problem guarantees that two accounts sharing an email share a name.

Return the people after merging. Each person is a list `[name, distinct emails in ascending order]`. The order of the people doesn't matter.

My example: `[Lan, lan@a, lan@b]`, `[Lan, lan@c]`, `[Lan, lan@b, lan@d]`, `[Minh, minh@a]`. Accounts 0 and 2 share `lan@b`, so they merge into `[Lan, lan@a, lan@b, lan@d]`. Account 1 is also named Lan but shares no email, so it stays separate. The result has three people.

I used to think comparing each account with the others once was enough. It isn't. With `[Ha, a@h, b@h]`, `[Ha, c@h, d@h]`, `[Ha, b@h, c@h]`, the first and second accounts share no email. They connect only through the third. I need a structure that remembers that transitive link.

Original problem: [Accounts Merge (LeetCode 721)](https://leetcode.com/problems/accounts-merge/).

## How it works

Let n be the number of accounts and S the total number of emails across all accounts (S ≤ 9n ≤ 9,000).

### Approach 1: merge pairs until nothing changes

Turn each account into a group `(name, set of emails)`. For every pair of groups `i < j`, if the two sets intersect, pour group j into group i and delete group j. Repeat the whole thing until a pass merges nothing. This is correct because it stops only when no two groups share an email.

Each pass checks O(n²) pairs, and each check costs up to O(set size). The number of passes depends on the input order. When nothing needs merging, one pass still checks all n(n−1)/2 pairs.

### Approach 2: DSU over account indices

The vertices are accounts `0 … n−1`. Read every email in turn:

- an email not yet in the `owner` registry: record `owner[email] = i`;
- an email already there: account `i` and account `owner[email]` are one person, so `union` their roots.

Afterwards, each email belongs to the group of `find(owner[email])`. Group the emails by root, sort them, and attach the name of the root account. The `owner` registry holds each email once, so an email repeated inside one account disappears on its own.

```mermaid
flowchart TB
    A["i = 0: lan@a, lan@b<br/>record both, owner 0"] --> B["i = 1: lan@c<br/>record, owner 1"]
    B --> C["i = 2: lan@b has owner 0<br/>merge 2 into 0's group"]
    C --> D["i = 2: lan@d<br/>record, owner 2"]
    D --> E["i = 3: minh@a<br/>record, owner 3"]
    E --> F["Group by root:<br/>root 0 has lan@a, lan@b, lan@d<br/>root 1 has lan@c, root 3 has minh@a"]
```

`lan@d` is recorded with owner 2, not 0. When grouping, `find(2)` returns root 0, so it still lands in the right group. That is why grouping must go through `find`, not through `owner` directly.

There are at most S calls to `find` and `union`. With [[en/concepts/path-compression|path compression]] (the halving version from station 4), the DSU work is O(S log n) in the worst case and usually close to linear. Adding [[en/concepts/union-by-size|union by size]] brings it to O(S α(n)), but the most expensive part is sorting the emails: O(S log S). Memory is O(S) for the registry and the groups.

### Approach 3: DFS over an email graph

The vertices are emails. For each account, connect the first email to each of the others. An account with k emails needs only k − 1 star edges, not an edge for every pair. Then run DFS from each unvisited email. Each DFS collects one person. The name comes from an `email → name` registry.

DFS takes O(S) to build and traverse, plus O(S log S) to sort. Memory is O(S) for the [[en/concepts/adjacency-list|adjacency list]]. This approach feels natural once you know adjacency lists from station 2. DSU is shorter because it builds no graph.

### Measured at the problem's limits

The TypeScript version times all three approaches on two inputs of 1,000 accounts, one run each:

| Input | Merge pairs | DSU | DFS |
|---|---|---|---|
| 1,000 separate people, 9 emails each | 122 ms | 4 ms | 7 ms |
| One shuffled chain of 1,000 accounts, all one person | 16 ms | 0.6 ms | 0.3 ms |

Approach 1 is slowest when **there is nothing to merge**: it still checks about 500,000 pairs of sets. Within the 1,000-account limit, 122 ms still passes. But its cost grows with n², while DSU grows almost linearly with S. The numbers move by a few ms between runs.

## Runnable example

[TypeScript](../code/neetcode-accounts-merge/solution.ts) · [Python](../code/neetcode-accounts-merge/solution.py) · [Go](../code/neetcode-accounts-merge/solution.go) · [Java](../code/neetcode-accounts-merge/solution.java) · [JavaScript](../code/neetcode-accounts-merge/solution.js) · [PHP](../code/neetcode-accounts-merge/solution.php) · [Rust](../code/neetcode-accounts-merge/solution.rs)

Each file runs all three approaches on seven cases and requires the three to agree once the order of people is normalized. The seven cases are: the example above, two same-name accounts with no shared email, a transitive link through a third account, an email repeated inside one account, a single account, the ASCII order of `a@k` and `a_2@k`, and 300 accounts arranged in 7 chains. The TypeScript version also prints the timings above. Comments and printed strings in the code stay in Vietnamese: "Cách" means approach, "gộp từng cặp" means merging pairs, "người riêng" means separate people, "chuỗi đã xáo" means shuffled chain, and "ca đúng" means cases passed.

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

The other six files print `7/7 ca đúng`.

## Misconceptions and common traps

- **Merging by name.** Two accounts with the same name are not necessarily one person. Only a shared email is evidence.
- **Comparing each pair once and stopping.** "Shares an email" needs its transitive closure. Approach 1 must repeat until a pass merges nothing. DSU and DFS handle transitivity on their own.
- **Grouping emails by `owner` instead of by `find`.** The owner in the registry is only the first account that showed the email, not the group's root. Call `find` when grouping.
- **Connecting every pair of emails in an account.** With 9 emails that makes 36 edges, while a star needs only 8 and gives the same components.
- **Forgetting to drop duplicate emails.** An account may list an email twice. The `owner` registry or the `seen` set removes duplicates; collecting into a raw array leaves repeated emails in the output.
- **Locale-aware sorting.** The problem wants ASCII order. JavaScript's `sort()`, Python's `sorted`, Go's `sort.Strings`, Java's `Collections.sort` and Rust's `sort` all compare by character code. Avoid `localeCompare` or a `Collator`: I ran `localeCompare` on `a@k` and `a_2@k` and it put `a_2@k` first.
- **PHP: numeric-string array keys.** PHP turns the key `"123"` into the integer `123`. Emails always contain `@`, so this problem is safe, but I still cast keys with `(string)` and call `sort($emails, SORT_STRING)` so PHP never compares two strings as numbers.
- **Rust: borrowed strings.** The Rust version uses `&str` borrowed from `accounts` as `HashMap` keys, so building the registry copies no strings. It creates new `String`s only for the output.

## Self-check questions

> [!question]- How many people do `[An, x@1]` and `[An, y@1]` produce?
> Two. Same name but no shared email, so there is no evidence to merge.

> [!question]- Why doesn't DSU need repeated passes like approach 1?
> Each `union` merges two groups for good, and `find` always returns the current root. The transitive relation lives in the parent tree, so one pass over all emails is enough.

> [!question]- In approach 3, how many edges does an account with 5 emails need?
> 4 edges, from the first email to the other four. The five emails are already in one component, so edges between the remaining pairs are redundant.

> [!question]- `lan@d` is recorded with owner account 2. Why does the result still put it with `lan@a`?
> Because grouping calls `find(2)`, and account 2 was already merged into the group with root 0. The owner in the registry doesn't need to be the root.

## References

- [Accounts Merge (LeetCode 721)](https://leetcode.com/problems/accounts-merge/)
- [Robert Tarjan, Efficiency of a Good But Not Linear Set Union Algorithm](https://doi.org/10.1145/321879.321884)
- [PHP manual: Arrays (key casting)](https://www.php.net/manual/en/language.types.array.php)
