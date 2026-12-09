---
title: "Tombstone Deletion"
description: "Delete from an open-addressing table by marking the slot 'deleted' rather than 'empty', so searches still probe past it to the keys stored further along."
tags: [algorithms, hashing]
type: note
region: Algorithms Region
lang: en
---

In an [[en/concepts/open-addressing|open-addressing]] table, a search stops at the first empty slot. If you delete a key by writing "empty" into its slot, every key that had to probe *past* that slot when it was inserted becomes invisible: the search stops early and reports "absent". A **tombstone** is a third state for a slot, different from "empty" and from a real key: a search that meets a tombstone keeps probing, while an insert may overwrite the first tombstone on its probe path.

Tombstones do not free space: they still lengthen probe sequences, and a table that keeps inserting and deleting can fill up with tombstones while holding almost no live keys. So the resize threshold must count tombstones too (slots that are "no longer empty"), and rebuilding the table drops them all. CPython marks deleted keys in `dict` this way. With linear probing there is also a tombstone-free method: after a delete, shift the later keys of the same run backwards to fill the gap (Algorithm R in Knuth's book).

Read more in [[en/posts/2026-12-09-neetcode-hash-table-design|Hash Table Design]] and [[en/problems/design-hashset|Design HashSet]].
