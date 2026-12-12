---
title: "Trace Context Propagation"
description: "Chuyển trace_id và span vừa gọi sang bước kế tiếp, qua header traceparent giữa các service và qua luồng async trong một process."
tags: ["observability", "tracing", "w3c"]
type: note
region: Vùng Vận hành
---

Giữa các service, bên gọi chèn header W3C `traceparent` dạng `version-traceid-parentid-flags` (2, 32, 16 và 2 ký tự hex chữ thường), bit thấp nhất của flags là sampled. Trace-id hay parent-id toàn số 0, chữ hoa, sai độ dài hay version `ff` làm header không hợp lệ: bên nhận bỏ qua nó, mở trace mới và xóa `tracestate` (tối đa 32 thành viên). Trong một process, ngữ cảnh đi theo luồng bất đồng bộ, trong Node.js là [[concepts/async-local-storage|AsyncLocalStorage]]; qua hàng đợi thì producer phải ghi ngữ cảnh vào metadata của message.

Đọc thêm trong bài [[posts/2026-12-12-obs-tracing|Distributed tracing và trace context]].
