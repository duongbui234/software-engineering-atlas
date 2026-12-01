---
title: "500 million usernames: how does the form check availability as you type?"
date: 2026-12-02
description: "Follow two username checks to see how a Bloom filter saves database reads and how frequent renames change the way you operate it."
tags: [caching, data-structures, system-design]
draft: false
type: learn
level: intermediate
code: NOTE-001
lang: en
---

> [!tldr] Quick read
> - A form can [[en/concepts/debounce|debounce]] its checks by waiting for a pause before sending the current name. Thousands of people pausing can still generate thousands of checks a second.
> - A [[en/concepts/bloom-filter|Bloom filter]] lets the API skip the DB for `alan` if it finds a zero bit. For `mike`, all ones mean “possibly taken,” so the DB still has to check.
> - Five billion bits take **625 MB**. With 500 million names and seven hash positions, the filter skips about **99.18% of lookups for names never added**. The overall reduction depends on how many requests ask for names already taken.
> - As old names pile up, I can [[en/concepts/bloom-filter-rebuild|rebuild the filter]] or use a [[en/concepts/counting-bloom-filter|counting Bloom filter]] to decrement counters on deletion. At signup, the DB uses a [[en/concepts/unique-constraint|UNIQUE constraint]] to grant the name to one person.

> [!info] Context
> Imagine an app with 500 million usernames already held. John types into the signup form and waits for “Available” to appear under the field. Thousands of other people are trying names at the same time. All you need to picture is a form, a server that checks names, and a database that stores them.

> [!abstract]- Quick glossary for this post (click to open)
> - The **availability API** is where the form sends its current username to ask whether it can be used.
> - A **hash** turns a string into a number in a repeatable way. The same name gives the same positions in the array.
> - A **snapshot** captures a consistent view of the data at a point in time. A **change log** records additions, deletions, and renames in order.
> - **Held names** include claimed names and any names that the app's policy reserves from reuse.

## Picture it first: the library card desk

The desk has a main register of names and a board with marked boxes. Each name maps to a few boxes by a fixed rule. One unmarked box tells the clerk the board has no record of the name. When all the boxes are marked, the clerk opens the register to see who holds the name.

| Everyday life | Concept |
|---|---|
| Wait until you finish saying the name | Debounce |
| A name points to a few boxes | Hashing and the Bloom filter |
| Other names left marks in every box | [[en/concepts/bloom-filter-false-positive\|False positive]] |
| Make a new board from the register when old marks pile up | Rebuild |
| Count how many people share each box so you can remove one when they leave | Counting Bloom filter |
| The register grants each name to one person | UNIQUE constraint |

```mermaid
flowchart TB
  A["Finish saying the name"] --> B["Look at the boxes"]
  B -->|A box is empty| C["Report available"]
  B -->|All marked| D["Check the register"]
  D --> E["Report what it says"]
```

## The problem: thousands of people are trying names

I open the form and type `a` → `al` → `ala` → `alan`. If I type straight through, a debounced form might only send `alan`. If I pause long enough after `al`, it might check that value too. GitLab's signup form, for example, waits one second and sends a request only if the name has at least two characters and passes form validation. Debouncing cuts requests from each person. With thousands of people trying names, the backend still handles every check the form actually sends. [GitLab signup form source](https://github.com/gitlabhq/gitlabhq/blob/master/app/assets/javascripts/pages/sessions/new/username_validator.js#L9-L41)

I'll use **10,000 checks a second after debouncing**. If each check runs an indexed username lookup, the DB gets 10,000 reads a second. That's our baseline. The actual cost depends on the index, what is cached, latency, and database capacity. Keeping an exact copy in RAM is also an option, but 500 million names averaging 20 bytes would take 10 GB for the strings alone, before the lookup structure. I want to try a smaller board that can skip some of those reads.

## How it works

### A single zero bit sends `alan` down the short path

A Bloom filter starts as an array of zeros. When `john` is added, the three hash positions in this example are `4`, `19`, and `42`. All three are set to 1. The array keeps the marks at those positions.

| Candidate | Hash positions | Bits | What the API does |
|---|---|---|---|
| `alan` | 8, 19, 42 | 0, 1, 1 | If `alan` had been added, box 8 would be marked. If the filter covers every held name, the API reports available. |
| `mike` | 4, 27, 61 | 1, 1, 1 | John, Ross, and Sarah set these bits when they signed up. The API checks the DB and finds that `mike` is available. |

The `mike` case is a **false positive**. The filter says “possibly present” even though the name is free. The database lookup lets the check return the right result. A check reads at most `k` positions and can stop at the first zero.

<figure class="figure-map" style="--ar: 1 / 1">
<div class="frame"><iframe data-archify="../../diagrams/bloom-filter-username/availability.en.html" title="Two username checks for alan and mike" loading="lazy"></iframe></div>
<figcaption><span><b>Figure 1.</b> Both names are available. Only mike's check opens the main register.</span><a href="../diagrams/bloom-filter-username/availability.en.html" target="_blank" rel="noopener">Open full screen</a></figcaption>
</figure>

### From three example boxes to 625 MB

With 500 million names and 10 bits per name, the array holds **five billion bits**. Divide by eight to get **625 million bytes**, or **625 MB**, about **596 MiB**. Four-bit counters across the same number of positions take **2.50 GB** when packed two per byte. If the budget is exactly **600 MB**, the array has 4.8 billion positions and the counting version takes **2.40 GB**. These are array sizes for one copy of the filter.

With uniform hashing, the chance that a position is still zero after `k × n` bit placements is about `e^(−k × n / m)`. For a name never added to reach the DB, all `k` of its positions must be 1. That gives this approximation for the false positive rate.

```text
p ≈ (1 − e^(−k × n / m))^k

m = 5,000,000,000 positions
n =   500,000,000 names
k = 7 positions per name
p ≈ 0.82%
```

The 600 MB version gives about **0.997%** with the same seven hash positions. I'll use 625 MB for the rest of the calculations. [*Network Applications of Bloom Filters*, §2.1](https://graphics.stanford.edu/courses/cs321/Private/Readings/bloomfilters.pdf#page=3)

### The names people try determine how many reads we save

With a freshly built filter, taken names always go to the DB. For names never added, about 0.82% go through under the model. Let `h` be the fraction of lookups for names already taken. If each lookup that reaches the DB reads once, the estimated reads per second are `10,000 × (h + (1 − h) × p)`.

| Requests for names already taken | DB reads per second | Reduction versus checking every request |
|---:|---:|---:|
| 0% | ~82 | 99.18% |
| 10% | ~1,074 | 89.26% |
| 50% | ~5,041 | 49.59% |
| 90% | ~9,008 | 9.92% |

Take the 10% row. The DB gets **1,000** checks for taken names, plus about **74** false positives among the other 9,000 lookups. If people mostly try popular names, the numbers may be closer to the 90% row. The backend still receives and answers all 10,000 requests per second in either case.

### Renames leave more marks on the old board

John changes `john` to `john2026`. With a regular Bloom filter, I set the new name's bits and keep the old marks. Clearing bit 19 could make the filter miss another name that uses it. When someone tries `john` again after it has been released, the old filter **always sends that check to the DB** because all the original marks are still there. The DB can report the name available on that check.

| Approach | What happens when a name is released | Cost to account for |
|---|---|---|
| Regular Bloom filter + rebuild | Keep the old marks. Rebuild the board from the names still held. | 625 MB for one copy or about 1.25 GB for both arrays during a side-by-side rebuild, plus scanning and replaying changes. |
| Counting Bloom filter | Increment counters when adding a name and decrement them when releasing it. If a counter drops from 2 to 1, the other name still has its mark. | 2.50 GB with packed four-bit counters. Handle replayed events and counters reaching their limit of 15. |

Suppose **50 million distinct new names** have been added since the build, while 500 million are still active. The old array has seen 550 million names. Its false positive rate for **names never added** rises to about **1.29%**. In the 10% row above, estimated load rises to about **1,116 DB reads per second**, before counting checks for recently released names. With an illustrative budget of **1,100 reads per second**, 50 million additions already exceed the budget. I'd schedule rebuilds based on measured load before a switch. If the scans became too frequent, I'd consider paying for the extra RAM of counting. [Fan et al., *Summary Cache*, §V](https://www.cs.princeton.edu/courses/archive/spr05/cos598E/bib/p254-fan.pdf#page=6)

One way to rebuild while the app is serving requests is to take a snapshot with a known replay point, build the new array, and replay name additions after that point. Coordinate the switch with writes so any name the DB has granted is in the copy the API reads. Setting a bit to 1 again has the same effect in the regular filter. Replaying a decrement in the counting filter can drop a counter from 1 to 0 while another name still needs it. With four-bit counters, the implementation also has to handle counts beyond 15 so later decrements give the right result. [PostgreSQL on snapshots and replay](https://www.postgresql.org/docs/18/logicaldecoding-explanation.html) · [Counter overflow analysis in *Summary Cache*](https://www.cs.princeton.edu/courses/archive/spr05/cos598E/bib/p254-fan.pdf#page=6)

## Runnable example

[Open the TypeScript file](../code/bloom-filter-username/username-demo.ts). Run it with Node 24 from the repository root.

```bash
node content/code/bloom-filter-username/username-demo.ts
```

Here's the decision code. `positionsByName` gives fixed hash positions so I can trace `alan` and `mike`. `bits` holds 64 bits in eight bytes. The `reads` variable counts lookups in the `taken` set, which stands in for the main register.

```ts
function isAvailable(name: string) {
  const maybeTaken = positionsByName[name].every(
    (slot) => (bits[Math.floor(slot / 8)] & (1 << (slot % 8))) !== 0,
  )
  if (!maybeTaken) return true
  reads++
  return !taken.has(name)
}
```

The second half uses 20,000 names, 10 positions per name, and seven hash positions per check. I rename 2,000 names and probe 100,000 names that have never appeared. This simulation uses one byte per position for readability and counts **lookups**. The memory estimates above use packed arrays.

```text
alan: available, 0 DB reads
mike: available, 1 DB read
Initial: 850/100000 checks for new names go to the DB
Keep old bits: 1300/100000 checks for new names go to the DB
Counting after renames: 815/100000 checks for new names go to the DB
Retry released names: keep old bits 2000/2000, counting 17/2000
```

*(Output labels translated; the files themselves print Vietnamese.)*

The last line is easy to miss when I look only at the average rate. The array that kept the old bits still sends all 2,000 released names to the DB. With counting, 17 names still point to positive counters shared with other names. Both paths can report the right result by looking it up.

## Misconceptions and common traps

- **“Zero DB queries” is a property of a particular check.** `alan` takes the shortcut. `mike` needs the DB. Checking RAM accounts for one part of the delay the user sees, along with debounce, the network, and API load.
- **Missing one addition can make the API report an occupied name as free.** If the DB grants `alan` while the filter still hasn't received the change, bit 8 might still be zero. Normalize names the same way in both places, apply the same reservation policy, and look up the name in the DB when you can't guarantee the filter is complete.
- **Someone else can claim a name after you check it.** When the user clicks Sign up, let a `UNIQUE` constraint on the normalized username decide. If two people try to write `alan`, only one can claim it. [PostgreSQL on uniqueness checks during concurrent writes](https://www.postgresql.org/docs/18/index-unique-checks.html)

## Self-check questions

> [!question]- I type al, pause, and then finish typing alan. How many checks can debounce send?
> Two if I pause long enough both times and both values pass form validation.

> [!question]- Why do alan and mike both see “Available” with a different number of DB reads?
> A zero bit rules out alan having been inserted. Other names set mike's bits, so the API has to check the main register.

> [!question]- There are 10,000 checks per second and 50% ask for taken names. At about 0.82% false positives, how many reads does the DB get?
> About 5,041. Of those, 5,000 are taken names and about 41 are false positives.

> [!question]- John just released his old name. Does someone else have to wait until tonight to see it available?
> They'll see it available if the DB has released it. The old marks force the lookup to reach the DB. Rebuilding updates the board to save those reads.

> [!question]- Another account claims alan during a rebuild. How do you avoid missing it in the new array?
> Take a snapshot with a replay point, apply the changes to the new copy, and coordinate the switch with writes. Use the DB for checks if you can't confirm coverage yet.

> [!question]- Two names share a counter at 2. What happens if the release event for one name is processed twice?
> The first decrement leaves 1. The repeat takes it to 0, so the filter can miss the remaining name. Apply the decrement once per release.

> [!question]- Two people just saw “Available.” What keeps them from creating the same username?
> The UNIQUE constraint applies at write time, even if both people ran the check at the same time.

## References

- [Burton Bloom (1970), *Space/Time Trade-offs in Hash Coding with Allowable Errors*](https://doi.org/10.1145/362686.362692)
- [Broder and Mitzenmacher, *Network Applications of Bloom Filters: A Survey*](https://graphics.stanford.edu/courses/cs321/Private/Readings/bloomfilters.pdf)
- [Fan, Cao, Almeida, and Broder, *Summary Cache*, §V](https://www.cs.princeton.edu/courses/archive/spr05/cos598E/bib/p254-fan.pdf#page=6)
- [GitLab source: username checks on the form](https://github.com/gitlabhq/gitlabhq/blob/master/app/assets/javascripts/pages/sessions/new/username_validator.js#L9-L64)
- [PostgreSQL: logical decoding](https://www.postgresql.org/docs/18/logicaldecoding-explanation.html) and [uniqueness checks](https://www.postgresql.org/docs/18/index-unique-checks.html)
- [[en/posts/2026-11-22-caching-under-load|Caching under heavy load in the Atlas]]
