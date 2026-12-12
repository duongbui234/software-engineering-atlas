---
title: "Leader Replica"
description: "Bản sao duy nhất của một partition nhận mọi lệnh ghi; các follower tự kéo dữ liệu từ nó."
tags: [kafka, messaging, reliability]
type: note
region: Vùng Messaging
---

Mỗi partition có một **leader replica** và vài follower trên các broker khác. Mọi lệnh ghi vào leader; follower gửi Fetch như một consumer để kéo bản ghi về, và lần Fetch kế tiếp ngầm cho leader biết nó đã chép tới đâu. Leader chết thì controller bầu bản thay thế trong ISR (rồi tới ELR), không bao giờ là một bản tụt hậu, trừ khi bật `unclean.leader.election.enable`.

Đọc thêm trong bài [[posts/2026-12-13-kafka-replication|Bản sao, ISR và high watermark]].
