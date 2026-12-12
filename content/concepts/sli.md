---
title: "SLI"
description: "Con số đo mức dịch vụ, viết thành tỉ lệ sự kiện tốt trên sự kiện hợp lệ."
tags: ["observability", "slo"]
type: note
region: Vùng Vận hành
---

SLI (service level indicator) là phép đo định lượng một mặt của dịch vụ, như tỉ lệ request thanh toán trả không phải 5xx và xong dưới 800ms. Mình viết nó thành tỉ lệ sự kiện tốt chia sự kiện hợp lệ, và đo càng gần người dùng càng tốt, ví dụ ở cổng API thay vì log từng pod.

Đọc thêm trong bài [[posts/2026-12-12-obs-slo|SLI, SLO và error budget]].
