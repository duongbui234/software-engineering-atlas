---
title: "Unique Constraint"
description: "A database constraint that lets a key such as a username appear only once."
tags: [database, system-design]
type: note
region: Database Region
lang: en
---

Two people can see the same username available and click Sign up at the same time. With a **UNIQUE** constraint on the normalized username key, the database accepts only one write that claims it. The form check reports what was available when it ran.

Read more in [[en/posts/2026-12-02-bloom-filter-username|Checking availability for 500 million usernames]].
