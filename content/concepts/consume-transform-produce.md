---
title: "Consume-Transform-Produce"
description: "Vòng đọc từ topic, xử lý, ghi sang topic khác, với offset đọc được commit cùng transaction với bản ghi đầu ra."
tags: [kafka, messaging, transactions]
type: note
region: Vùng Messaging
---

Mình đọc một lô từ topic đầu vào, ghi kết quả vào topic đầu ra và gửi kèm offset đọc trong **cùng một transaction**, consumer tắt tự commit và đọc `read_committed`. Chết ở bước nào thì lần chạy lại cũng đọc từ offset đã chốt và không sinh bản trùng ở đầu ra. Exactly-once này chỉ trong phạm vi Kafka: email, cổng thanh toán hay database bên ngoài vẫn cần consumer idempotent hoặc outbox.

Đọc thêm trong bài [[posts/2026-12-13-kafka-exactly-once|Exactly-once trong Kafka]].
