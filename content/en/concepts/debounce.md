---
title: "Debounce"
description: "Wait for a pause in input before sending a check."
tags: [caching, system-design]
type: note
region: API Region
lang: en
---

Each time I type another character, **debounce** resets the timer. When I pause long enough, the form sends the latest value. Thousands of people pausing can still send thousands of checks.

Read more in [[en/posts/2026-12-02-bloom-filter-username|Checking availability for 500 million usernames]].
