---
title: "Alerts, Runbooks and Postmortems"
description: "Alert on the symptoms users see, bundle notifications so on-call is not buried, and turn every incident into fixes with owners."
date: 2026-12-12
tags: ["observability", "alerting", "sre", "incident-response"]
type: learn
level: advanced
series: observability
part: 7
draft: false
lang: en
sources:
  - https://sre.google/sre-book/monitoring-distributed-systems/
  - https://sre.google/workbook/alerting-on-slos/
  - https://prometheus.io/docs/prometheus/latest/configuration/alerting_rules/
  - https://prometheus.io/docs/alerting/latest/alertmanager/
  - https://sre.google/sre-book/postmortem-culture/
---

> [!tldr] Quick read
> - [[en/concepts/symptom-based-alerting|Symptom-based alerting]]: page on-call only when users are affected (buyers cannot pay). CPU or the connection pool are causes; keep them on a dashboard and use them while debugging.
> - SLO alerts use multiwindow burn rates: the long window proves the errors are big enough, the short window (1/12 of the long one) proves they are still happening, so the alert clears soon after the errors stop.
> - [[en/concepts/alert-grouping|Alert grouping]] in Alertmanager turns 40 alerts of the same kind into one notification. Inhibition mutes secondary alerts while a root alert is firing, and a silence mutes alerts by matcher for a while.
> - Every alert points to a short [[en/concepts/runbook|runbook]]: what to check, how to mitigate, who to notify. After the incident, a [[en/concepts/blameless-postmortem|blameless postmortem]] looks for contributing causes and assigns action items with owners, without blaming individuals.

> [!info] Context
> The example running through this line is the checkout page of a hypothetical flash-sale shop: the sale opens at exactly 20:00, and thousands of people race for a few hundred units. One click on "Pay" goes through the API gateway, the checkout service, a stock reservation in Redis, an external payment gateway, and finally an order write to PostgreSQL. The backend runs on many pods. You need no knowledge of any framework or repo; every number in this post is simulated lab data.

> [!abstract]- Quick glossary for this post (click to open)
> - **On-call engineer**: the person assigned to receive alerts outside working hours and handle incidents.
> - **Page**: an alert that reaches on-call right now (the phone buzzes, a bell rings). **Ticket**: an item in a queue, handled during working hours.
> - **Pod**: one running copy of the backend. The checkout service here has 40 identical pods.
> - **Prometheus**: a system that collects metrics and evaluates alerting rules on a schedule. **Alertmanager**: the component that receives alerts from Prometheus and decides which notifications go to whom.
> - **Label, matcher**: a key=value tag on an alert (`service="checkout"`), and a condition that filters on it.
> - **SLO, error budget, burn rate**: the reliability target, the share of errors allowed, and how fast that share is being spent. See [[en/posts/2026-12-12-obs-slo|station 6]] again.
> - **Rollback**: going back to the previous deployment. **HA (high availability)**: running two or more copies so one can die while the other keeps going.

## Picture it first: a building's fire alarm system

A well-run building does not ring the bell every time the kitchen gets hot. The bell rings when there is smoke in the hallway, where people actually walk and are in danger. The control panel in the security room bundles the detectors on the same floor into one signal, an evacuation procedure is posted next to the exit, and after every fire the management meets to learn and fix the building, not to find who lit the match.

| Everyday life | Concept |
|---|---|
| The bell rings for smoke in the hallway, not for a hot kitchen | Symptom-based Alerting |
| The control panel bundles detectors on one floor into one signal | Alert Grouping |
| The evacuation procedure posted by the door | Runbook |
| A review that fixes the building instead of blaming a person | Blameless Postmortem |

```mermaid
flowchart TB
  A["Smoke in the hallway<br/>(symptom)"] --> B["Control panel<br/>groups by floor"]
  K["Hot kitchen<br/>(cause)"] -.-> D["Write it in the log"]
  B --> C["One alarm<br/>+ posted procedure"]
  C --> E["Evacuate, put it out"]
  E --> F["Review meeting<br/>fix the building"]
```

The analogy has one gap: a smoke detector reacts to physics, while a software alert is a rule I write. Write the rule wrong and the bell rings for nothing, or stays quiet exactly when it matters, so the rest of this post is about writing the rules right.

## The problem: 60 buzzes, and silence when it counts

On sale night, the on-call phone buzzes 60 times: every pod with CPU above 90% raises an alert, which clears, then fires again. By the twentieth buzz the on-call engineer mutes the phone. Meanwhile, for 12 minutes the external payment gateway times out and a quarter of buyers cannot pay, yet no rule says anything about it. I used to think "the more I measure and alert, the safer I am"; it turns out the opposite is true: high CPU during a sale is normal, and buyers who cannot pay are what should wake somebody up.

Google's SRE book separates two questions: **what is broken** (the symptom, for example serving HTTP 500s) and **why** (the cause, for example the database refusing connections). The same signal can be a symptom for one team and a cause for another, so the advice is to spend more effort catching symptoms, and to alert on causes only when they are definite and imminent. [SRE book, Monitoring Distributed Systems](https://sre.google/sre-book/monitoring-distributed-systems/)

## How it works

### Which pages are worth waking someone for

Every page must be urgent, actionable and need human judgment. If the response is always the same, like a machine (restart a pod, delete temp files), it should be automated. If it can wait until morning, it is a ticket. If nobody needs to do anything right now, it is a chart on a dashboard. The SRE book also points out that people can react with urgency only a few times a day before fatigue sets in, and when paged too often they start skimming past real alerts too. [SRE book](https://sre.google/sre-book/monitoring-distributed-systems/)

```mermaid
flowchart TB
  Q1["Are users being<br/>affected?"] -- no --> D["Dashboard,<br/>for debugging"]
  Q1 -- yes --> Q2["Must it be handled<br/>right now?"]
  Q2 -- no --> T["Ticket"]
  Q2 -- yes --> Q3["Is the response<br/>always identical?"]
  Q3 -- yes --> A["Automate it"]
  Q3 -- no --> P["Page on-call"]
```

### SLO alerts: multiwindow burn rates

At [[en/posts/2026-12-12-obs-slo|station 6]], the checkout service has a 99.9% SLO, so its [[en/concepts/error-budget|error budget]] is 0.1% of requests over 30 days, and the [[en/concepts/burn-rate|burn rate]] says how many times faster than "runs out exactly on time" that budget is being spent. The SRE workbook recommends the table below for a 99.9% SLO: each row ties an amount of budget spent to a long window, and fires only when both the long window and the short window are over the threshold. [SRE workbook, Alerting on SLOs](https://sre.google/workbook/alerting-on-slos/)

| Severity | Budget spent | Long window | Short window | Burn rate |
|---|---|---|---|---|
| Page | 2% | 1 hour | 5 minutes | 14.4 |
| Page | 5% | 6 hours | 30 minutes | 6 |
| Ticket | 10% | 3 days | 6 hours | 1 |

The long window answers "are the errors big enough to be worth a page", the short window answers "are the errors still happening". The workbook suggests a short window of 1/12 of the long one: without it, a 12-minute incident that has already ended still sits inside the 1-hour window, and the alert keeps firing for almost another hour.

### In Prometheus: `for`, `keep_firing_for` and annotations

Prometheus evaluates rules on a schedule. When an expression first becomes true, the alert is **pending**; it moves to **firing** only if the condition stays true for the whole `for` duration. In the other direction, `keep_firing_for` keeps an alert firing for a while after the condition was last true, to prevent flapping and "false resolves" when data has gaps. Labels are used to route and identify alerts, while annotations carry text for people, such as a description or a runbook link. Prometheus does not send messages itself: it pushes alert state to Alertmanager. [Prometheus, Alerting rules](https://prometheus.io/docs/prometheus/latest/configuration/alerting_rules/)

```yaml
# illustration only, not runnable as is: checkout:error_ratio:rate1h... are assumed recording rules
groups:
  - name: checkout-slo
    rules:
      - alert: CheckoutErrorBudgetBurn
        expr: |
          (checkout:error_ratio:rate1h > (14.4 * 0.001) and checkout:error_ratio:rate5m > (14.4 * 0.001))
          or
          (checkout:error_ratio:rate6h > (6 * 0.001) and checkout:error_ratio:rate30m > (6 * 0.001))
        labels:
          severity: page
          service: checkout
        annotations:
          summary: "Buyers cannot pay, burn rate {{ $value }}"
          runbook_url: "https://wiki.example/runbooks/checkout-error-budget-burn"
      - alert: HighCpu
        expr: pod:cpu_usage:ratio > 0.9
        for: 10m
        labels:
          severity: warning
          service: checkout
```

The key name `runbook_url` is my choice; Prometheus does not require any particular name. The burn-rate rule needs no long `for`, because the short window already filters noise; adding `for: 10m` only makes buyers suffer 10 more minutes of errors before anyone knows.

### In Alertmanager: deduplicate, group, inhibit, silence

Alertmanager receives alerts and decides which notifications go out. **Deduplication** drops duplicates, for example when two HA copies of Prometheus send the same alert. **Grouping** bundles alerts of the same kind (by `group_by`) into one notification, so 40 per-pod CPU alerts become one message. **Inhibition** mutes the notifications of secondary alerts while a root alert is firing. A **silence** mutes every alert matching a set of matchers for a period of time, for example during planned maintenance. [Prometheus, Alertmanager](https://prometheus.io/docs/alerting/latest/alertmanager/)

```yaml
# illustration only, not runnable as is
route:
  receiver: checkout-oncall
  group_by: ["alertname", "service"]
inhibit_rules:
  - source_matchers: ['alertname="CheckoutErrorBudgetBurn"']
    target_matchers: ['severity="warning"']
    equal: ["service"]
```

<figure class="figure-map" style="--ar: 3 / 4">
<div class="frame"><iframe data-archify="../../diagrams/obs-alerting/alert-flow.en.html" title="From alert rule to postmortem" loading="lazy"></iframe></div>
<figcaption><span><b>Figure 1.</b> 41 alerts reach Alertmanager, but on-call gets a single notification with a runbook link, mitigates first, and the postmortem then turns the incident into action items.</span><a href="../diagrams/obs-alerting/alert-flow.en.html" target="_blank" rel="noopener">Open full screen</a></figcaption>
</figure>

### Runbooks and postmortems

A runbook is a short page tied to exactly one alert. At 20:06 on-call does not need to know the root cause yet; they need to know which mitigation step is safest. A runbook for `CheckoutErrorBudgetBurn` might contain:

1. **Symptom**: buyers get an error when they click "Pay"; look at the error-ratio chart per step.
2. **Checks**: which step the errors cluster in (stock reservation, external gateway, order write); whether anything was deployed in the last 30 minutes.
3. **Mitigate first**: roll back if something was just deployed; fail over to the backup payment gateway if the external gateway times out.
4. **Who to notify**: the checkout team, the owner of the sale campaign, the payment gateway partner.

A postmortem is written when an incident crosses a threshold set in advance. The SRE book lists the common ones: user-visible downtime or degradation beyond a set limit, any data loss, on-call intervention (a rollback, rerouting traffic), resolution time that is too long, and a monitoring failure (someone found the incident by hand). "Blameless" means looking for contributing causes without blaming any individual or team, assuming everyone did the right thing with the information they had at the time. [SRE book, Postmortem Culture](https://sre.google/sre-book/postmortem-culture/)

That chapter names the main parts: impact, actions taken to mitigate, contributing causes and follow-up preventive actions. I add a minute-by-minute timeline so a later reader can rebuild the story.

| Section | Example for sale night |
|---|---|
| Impact | 12 minutes, about 25% of checkouts failed at peak time |
| Timeline | 20:06 alert fires, 20:18 failover to the backup gateway, 20:47 alert resolves |
| Actions taken | Shifted traffic to the backup gateway per the runbook |
| Contributing causes | The timeout for calling the external gateway was too long, no automatic failover |
| Action items | 3-second timeout (owner: checkout team), automatic failover (owner: platform team) |

## Runnable example

The lab builds 3 days and 8 hours of per-minute data with a seeded PRNG: 200 requests/minute normally, 5,000 requests/minute during the sale. There are two problems: from noon on day 1, a slow leak breaks 0.3% of requests and keeps going; at 20:06 on day 3, the external payment gateway times out and 25% of requests fail for 12 minutes. The script compares a raw threshold alert, "errors > 1% in 1 minute", with a multiwindow burn-rate alert from the table above, then simulates Alertmanager receiving 40 CPU alerts from two copies of Prometheus. Run `node content/code/obs-alerting/burn-alert.ts`. [Download the script](../code/obs-alerting/burn-alert.ts)

```ts
const pageRule = (t: number) =>
  (burn(t, 60) > 14.4 && burn(t, 5) > 14.4) || (burn(t, 360) > 6 && burn(t, 30) > 6)
const longOnlyRule = (t: number) => burn(t, 60) > 14.4 || burn(t, 360) > 6
const ticketRule = (t: number) => burn(t, 4320) > 1 && burn(t, 360) > 1
const rawRule = (t: number) => ratio(t, 1) > 0.01 // "errors > 1% in 1 minute"
```

```text
Raw threshold (errors > 1%/minute): 105 pages
Raw threshold + keep_firing_for 10 minutes: 84 pages
Multiwindow burn rate: 1 page, fires at day 3 20:06, clears at day 3 20:47
Long windows only (1h, 6h): clears at day 4 02:17
Slow 0.3% leak: no page, ticket opened at day 1 16:11
Alertmanager: received 82 → deduplicated to 41 → grouped to 2 → CPU inhibited, 1 notification left: CheckoutErrorBudgetBurn/checkout
Checks: 5/5 passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

The raw threshold pages on-call 105 times, mostly because a few random failed requests in a quiet minute are enough to cross 1%. `keep_firing_for` only merges flaps that are close together; it cannot fix a rule that measures the wrong thing. The multiwindow rule pages exactly once, in the first minute of the incident (the lab measures per minute; a real system adds the scrape and rule evaluation intervals), and clears at 20:47 once the 30-minute window is clean. Drop the short windows and the alert keeps firing until 02:17 the next day. The slow leak has a burn rate of about 3: not enough to wake anyone at midnight, but it spends 10% of the budget in 3 days, so it becomes a ticket; the ticket rule also uses a 30-minute `keep_firing_for` because it hovers around the threshold at first.

## Misconceptions and common traps

- **"Alert on everything, better too much than too little."** Every useless page teaches on-call that the bell cannot be trusted, so real alerts get skimmed too. Page on symptoms; keep causes on a dashboard, and alert on a cause only when it is certain to cause harm soon (for example a disk that will be full within hours).
- **"An error-ratio threshold plus a long `for` filters out noise."** A long `for` delays detection by exactly that many minutes, and during low traffic a handful of failed requests still crosses a percentage threshold. A multiwindow burn rate measures against the budget, so it both catches a severe incident fast and ignores small noise.
- **"Silences are how you clean up noisy alerts."** A broad silence (`service="checkout"`) that never expires also mutes the symptom alert. Keep silences narrow, time-limited and justified; fix noisy alerts by fixing the rule or by using grouping and inhibition.
- **"Blameless means nobody is accountable."** Not blaming a person does not mean there is no work to do: every action item has an owner and a due date. The question changes from "who did it wrong" to "which part of the system let this happen".

## Self-check questions

> [!question]- On-call fails over to the backup gateway at 20:18 and the errors stop right away, yet the alert keeps firing until 20:47. Why?
> The 1h/5m row cleared a few minutes after 20:18, but the 6h/30m row is still true: the 6-hour window still contains the incident, and the 30-minute window needs about 30 minutes to push 12 minutes of errors out. This is the bounded reset time the short window gives you; without it, the alert lasts until 02:17.

> [!question]- The lab has a slow 0.3% leak. What happens if you lower the page threshold from 14.4 to 3?
> 0.3% divided by the 0.1% budget is a burn rate of about 3, so the slow leak would page on-call at midnight for something that could wait until morning. A lower threshold catches problems earlier, at the price of more pages that are not urgent.

> [!question]- On sale night nobody gets a notification even though the error ratio spikes. What do you check in Alertmanager first?
> Look for a silence that matches `service="checkout"` (for example one set during a deploy and forgotten), and for an inhibit rule that uses some other alert as a source to mute the symptom alert. Then check that the route sends `severity="page"` to the right receiver.

> [!question]- The inhibit rule above loses the line `equal: ["service"]`. What happens?
> While checkout's burn alert is firing, every `severity="warning"` alert of every service is muted, including an unrelated service with a problem of its own. `equal` limits the muting to the same service.

> [!question]- The incident started with a timeout configuration change that one person deployed. How do you write the cause section blamelessly?
> Describe the change and why it looked reasonable at the time, then ask what the system was missing: no config validation, no gradual rollout, no alert before buyers were affected. Point the action items at those gaps and give each one an owner.

This is the last station of the line: from the three signals at [[en/posts/2026-12-12-obs-signals|station 1]] to alerting and learning from incidents here. Review the learning order on [[en/series/observability|the Observability line]].

## References

- [Google SRE book, Monitoring Distributed Systems](https://sre.google/sre-book/monitoring-distributed-systems/)
- [Google SRE workbook, Alerting on SLOs](https://sre.google/workbook/alerting-on-slos/)
- [Prometheus, Alerting rules](https://prometheus.io/docs/prometheus/latest/configuration/alerting_rules/)
- [Prometheus, Alertmanager](https://prometheus.io/docs/alerting/latest/alertmanager/)
- [Google SRE book, Postmortem Culture: Learning from Failure](https://sre.google/sre-book/postmortem-culture/)
