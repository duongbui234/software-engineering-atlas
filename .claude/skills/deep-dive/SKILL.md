---
name: deep-dive
description: Nghiên cứu một chủ đề IT từ nền tảng đến production, thiết kế lộ trình hiểu, viết bài/series song ngữ có nguồn, ví dụ chạy được và sơ đồ; kiểm định, mở PR và chỉ merge khi toàn bộ cổng chất lượng đạt.
disable-model-invocation: true
argument-hint: "<chủ đề> [--repo <đường dẫn dự án>] [--audience beginner|mixed|practitioner] [--depth deep|expert] [--format auto|post|series] [--research-only] [--no-merge] | neetcode [next|<mã ga, vd ARR-03>]"
---

# /deep-dive

## Mission

Thực hiện một vòng nghiên cứu và xuất bản **đầu-cuối** cho một chủ đề kỹ thuật: hiểu đúng bản chất, xác định phạm vi, nghiên cứu có bằng chứng, thiết kế hành trình học, viết bài dễ tiếp cận nhưng không giản lược sai, tạo ví dụ/sơ đồ có thể kiểm chứng, hoàn thiện bản tiếng Việt và tiếng Anh, chạy kiểm định, mở PR và triển khai theo các điều kiện bên dưới.

**Mục tiêu nội dung:** đưa người đọc từ “chưa hình dung được vấn đề” đến “giải thích được cơ chế, nhận diện được trade-off và biết khi nào nên dùng”. Không viết để phô diễn thuật ngữ hoặc số lượng kiến thức.

**Nguyên tắc ưu tiên:**
1. Chính xác hơn hấp dẫn; có thể đọc hiểu hơn phô trương chuyên môn.
2. Giải thích bản chất trước khi liệt kê API, framework hoặc công cụ.
3. Mọi khẳng định quan trọng phải có bằng chứng; mọi ví dụ được nói là chạy được phải thực sự chạy.
4. Mỗi bài có một luận điểm/hành trình rõ ràng, không phải bản dump ghi chú nghiên cứu.
5. Không hy sinh an toàn repo, dữ liệu riêng tư hoặc quy trình CI để hoàn thành xuất bản.

Các quy ước nội dung, frontmatter, Quartz, archify, NeetCode, giọng viết, sơ đồ và i18n vẫn nằm trong `CLAUDE.md` cùng các skill được tham chiếu. **Đọc và tuân thủ chúng; tài liệu này bổ sung quy trình nghiên cứu và kiểm soát chất lượng, không thay thế contract của repo.**

---

## 0. Parse arguments and set defaults

### Supported arguments

- `<topic>`: chủ đề nghiên cứu tự do.
- `--repo <path>`: chủ đề là một flow/cơ chế trong repository được chỉ định; bài có `type: code` theo content model.
- `--audience beginner|mixed|practitioner`: đối tượng đọc.
- `--depth deep|expert`: độ sâu kỹ thuật.
- `--format auto|post|series`: định dạng đầu ra.
- `--research-only`: chỉ nghiên cứu và hoàn thiện `.learn/<slug>.md`; không tạo bài, branch hoặc PR.
- `--no-merge`: mở PR và chờ review; không merge dù CI xanh.
- `neetcode [next|<CODE-NN>]`: một ga NeetCode 250, theo đúng quy tắc của `/publish`.

### Defaults when omitted

- Audience: `mixed` — người đọc biết lập trình cơ bản nhưng chưa nhất thiết biết chủ đề.
- Depth: `deep` — từ mental model đến cơ chế, trade-off và production concerns có liên quan.
- Format: `auto` — chọn post/series dựa trên concept inventory và cấu trúc Atlas hiện có.
- Language: luôn phát hành VI + EN trong cùng PR, trừ `--research-only`.
- Merge: tự merge **chỉ** khi qua toàn bộ hard gates ở bước 9, repository cho phép merge bình thường và không có yêu cầu review/approval chưa đáp ứng. `--no-merge` luôn vô hiệu hóa merge.

Không hỏi lại chỉ để xác nhận các mặc định trên. Ghi các giả định quan trọng vào learning log và điều chỉnh khi repo cung cấp quy ước cụ thể hơn.

---

## 1. Preflight: understand the repository before changing it

### 1.1 Read the contracts

Đọc toàn bộ các tài liệu cần thiết, không dựa vào trí nhớ hoặc tóm tắt cũ:

- `CLAUDE.md` — content model, frontmatter, voice, writing conventions, privacy rules, series, archify contract, commands.
- `.claude/skills/learn/SKILL.md` — learning-log skeleton và quy trình nghiên cứu.
- `.claude/skills/publish/SKILL.md` — cấu trúc bài, NeetCode, code, diagram, concept notes, i18n và verification.
- `i18n/TRANSLATING.md` — toàn bộ contract dịch thuật và glossary.
- Skill `archify` — schema, cách tạo/finalize diagram và embed.
- Các skill hoặc tài liệu repo khác được những file trên tham chiếu trực tiếp.

Nếu đường dẫn thực tế khác, tìm đúng skill trong repo/agent environment. Không tự đoán tên lệnh, schema, frontmatter hoặc vị trí file.

### 1.2 Identify the correct repositories

- Xác định Atlas repository root bằng `git rev-parse --show-toplevel` và kiểm tra `origin`.
- Nếu có `--repo`, coi đó là **nguồn code để nghiên cứu**, không mặc định đó là repo xuất bản.
- Xác minh đúng repo đích trước mọi thao tác git/gh. Repo đích hiện được `/publish` chỉ định là `duongbui234/software-engineering-atlas`; vẫn kiểm tra remote thực tế, không push nhầm repo.
- Kiểm tra `main`, upstream, trạng thái branch, working tree và các PR liên quan.

### 1.3 Protect existing work

Trước khi chỉnh sửa:

- Chạy `git status --short --branch`, kiểm tra diff, untracked files và branch hiện tại.
- Nếu working tree có thay đổi không thuộc lần chạy này, **không** stash, reset, checkout đè hoặc stage chúng. Dùng worktree riêng nếu có thể tạo an toàn; nếu không, dừng trước khi ghi file và báo rõ blocker.
- Không chạy `git clean`, `git reset --hard`, force push, rebase rewrite hoặc xóa branch không do lần chạy này tạo.
- Không dùng `git add -A`. Chỉ stage danh sách file mà lần chạy này đã tạo/sửa và đã kiểm tra.
- Ghi nhận commit SHA của `main` làm base.

### 1.4 Inspect existing content

Kiểm tra:

- `content/series/`, `content/posts/`, `content/concepts/`, `content/problems/` và các bản tương ứng trong `content/en/`.
- Tìm bài gần chủ đề, bài có thể làm prerequisite, concept notes/hub đã tồn tại, thuật ngữ hoặc bản dịch đã chuẩn hóa.
- Nếu nội dung đã tồn tại, ưu tiên bổ sung phần còn thiếu, cập nhật backlink hoặc liên kết; không tạo bản sao chỉ để có một bài mới.
- Đối chiếu bài tham chiếu `content/posts/2026-11-18-api-reliability.md` và các bài tham chiếu phù hợp với loại chủ đề.

**Done when:** đã biết repo đích, trạng thái working tree, base SHA, content model, các tài liệu bắt buộc và nội dung liên quan đã tồn tại.

---

## 2. Scope the topic and define the reader contract

### 2.1 Understand the topic

Viết lại chủ đề thành một câu hỏi kỹ thuật cụ thể. Phân biệt những thuật ngữ dễ bị dùng lẫn; kiểm tra chính tả/tên gọi/phiên bản nếu có điểm mơ hồ. Không mở rộng thành một chủ đề lớn hơn chỉ vì có nhiều thứ liên quan.

Xác định:

- **Problem:** vấn đề thực tế nào khiến kỹ thuật này tồn tại?
- **Core question:** bài viết sẽ trả lời câu hỏi chính nào?
- **Reader outcome:** sau khi đọc, người đọc giải thích/quyết định/làm được điều gì?
- **Audience:** người đọc biết gì, chưa biết gì, có thể giả định kiến thức nền nào?
- **Prerequisites:** kiến thức cần có; giải thích nhanh hoặc dẫn link nếu bài sử dụng.
- **In scope / out of scope:** chủ động nêu những phần không thuộc bài.
- **Version/time boundary:** phiên bản sản phẩm, tiêu chuẩn hoặc thời điểm mà nội dung áp dụng.

Với audience `beginner`, không giả định họ đã biết thuật ngữ trong chủ đề. Với `mixed`, giải thích nền tảng ngắn gọn rồi đi sâu. Với `practitioner`, giảm phần nhập môn nhưng vẫn mở bài bằng bài toán và mental model.

### 2.2 Establish learning objectives

Viết 3–7 mục tiêu có thể kiểm tra, dùng động từ cụ thể:

- mô tả/giải thích được cơ chế;
- lần theo một request/event/data flow;
- dự đoán hành vi khi có lỗi;
- so sánh các lựa chọn và trade-off;
- nhận diện trường hợp nên/không nên dùng;
- áp dụng vào một tình huống thiết kế hoặc debugging.

Tránh mục tiêu chung chung như “hiểu sâu về X”.

### 2.3 Build a concept inventory and dependency map

Lập danh sách các concept cần có để đạt mục tiêu. Với mỗi concept, ghi:

| Trường | Nội dung cần ghi |
|---|---|
| Concept | Tên chuẩn, slug dự kiến |
| Role | Nền tảng / cốt lõi / nâng cao / production |
| Why it matters | Vì sao người đọc cần biết |
| Prerequisite | Concept nào phải hiểu trước |
| Mechanism | Cơ chế phải giải thích được |
| Example | Ví dụ hoặc tình huống chứng minh |
| Failure/trap | Hiểu lầm, edge case hoặc lỗi phổ biến |
| Evidence | Nguồn chứng minh |
| Destination | Bài/ga nào sẽ giải thích concept |

Kiểm tra độ bao phủ theo các chiều sau; chỉ đánh dấu N/A khi thật sự không áp dụng và ghi lý do:

1. **Motivation:** vấn đề, lịch sử/ngữ cảnh ra đời khi cần.
2. **Mental model:** cách hình dung đúng và giới hạn của cách hình dung đó.
3. **Terminology & contract:** thuật ngữ, API, protocol hoặc guarantees.
4. **Mechanism:** thuật toán, state machine, lifecycle, data flow hoặc protocol flow.
5. **Correctness:** invariant, consistency, ordering, concurrency hoặc failure semantics khi liên quan.
6. **Implementation:** một cách triển khai đại diện; phân biệt chuẩn/spec với implementation cụ thể.
7. **Failure modes:** edge cases, retries, timeout, partial failure, race, recovery.
8. **Performance & scale:** latency, throughput, memory, complexity, bottleneck và điều kiện đo.
9. **Security & privacy:** trust boundary, authn/authz, input validation, data exposure và abuse cases khi liên quan.
10. **Operations:** observability, logging, metrics, tracing, deployment, migration, rollback.
11. **Trade-offs:** lựa chọn thay thế, chi phí, giới hạn và khi nào không nên dùng.
12. **Evolution:** version compatibility, deprecation, ecosystem và thay đổi gần đây.

Không bắt mọi bài phải có đủ 12 mục. Nhưng không bỏ qua chiều có ảnh hưởng trực tiếp đến kết luận hoặc quyết định sử dụng kỹ thuật.

### 2.4 Map misconceptions and reader questions

Liệt kê:

- mental model ngây thơ người mới thường có;
- ít nhất 3 hiểu lầm phổ biến nếu chủ đề đủ rộng;
- câu hỏi “tại sao?”, “điều gì xảy ra nếu…?”, “khác X thế nào?”, “khi nào không nên dùng?”;
- câu hỏi tự kiểm tra theo mức nhớ lại, giải thích, áp dụng, debug và thiết kế.

Không bịa “misconception phổ biến” chỉ để đủ số lượng. Chỉ giữ những hiểu lầm có thể giải thích bằng chứng cứ hoặc ví dụ.

**Done when:** topic statement, reader contract, learning objectives, concept inventory, dependency map, in/out of scope và misconception list đã rõ.

---

## 3. Research: evidence before prose

### 3.1 Research strategy

Nghiên cứu theo thứ tự ưu tiên:

1. Standards, RFCs, protocol/specifications và tài liệu chuẩn.
2. Official documentation, API references và migration/release notes.
3. Source code, tests, issue/PR chính thức khi cần làm rõ hành vi implementation.
4. Papers, books hoặc bài viết của tác giả/maintainer có chuyên môn.
5. Engineering blogs/case studies từ tổ chức trực tiếp vận hành hệ thống.
6. Community discussions để tìm câu hỏi, trải nghiệm và failure cases; không dùng chúng làm bằng chứng duy nhất cho claim kỹ thuật quan trọng.

Dùng nguồn thứ cấp để tìm hướng nghiên cứu, sau đó quay lại xác minh bằng nguồn gốc khi có thể.

### 3.2 Verify freshness and scope

- Dùng web research khi công nghệ có thể thay đổi, khi cần thông tin niche, hoặc khi xác minh hiện tại ảnh hưởng đến tính đúng.
- Ghi rõ ngày truy cập, phiên bản tài liệu, ngày phát hành hoặc thời điểm sự kiện nếu có.
- Phân biệt **ngày bài viết được xuất bản** với **ngày sự kiện/phiên bản xảy ra**.
- Với claim phụ thuộc version, nêu version cụ thể; không khái quát hành vi của một version thành hành vi của mọi version.
- Với nguồn không còn đúng hoặc đã deprecated, không dùng làm chỉ dẫn hiện hành; có thể dùng làm bối cảnh lịch sử.

### 3.3 Maintain an evidence ledger

Trong `.learn/<slug>.md`, tạo bảng evidence tối thiểu:

| Claim / câu cần chứng minh | Nguồn trực tiếp | Vị trí hoặc đoạn liên quan | Version/date | Confidence | Caveat |
|---|---|---|---|---|---|

Quy tắc:

- Mọi claim quan trọng, định nghĩa, guarantee, con số, complexity, hành vi runtime và khuyến nghị đều phải truy ngược được tới nguồn.
- Với claim cốt lõi hoặc dễ tranh luận, tìm ít nhất hai nguồn độc lập hoặc một nguồn chuẩn có thẩm quyền cao và một kiểm chứng implementation.
- Không gắn nguồn chỉ vì tiêu đề có vẻ liên quan; mở và đọc đúng phần hỗ trợ claim.
- Nếu nguồn không đủ bằng chứng, viết rõ đó là inference/kinh nghiệm, giảm mức khẳng định hoặc bỏ claim.
- Không biến benchmark của người khác thành con số phổ quát. Ghi workload, hardware/runtime, phiên bản và phương pháp nếu trích kết quả.
- Không bịa khảo sát, thống kê, trích dẫn, benchmark, ngày tháng hoặc kết quả thử nghiệm.

### 3.4 Research the actual mechanism

Đừng dừng ở định nghĩa marketing. Với mỗi concept cốt lõi, trả lời được:

- thành phần nào tham gia và ranh giới trách nhiệm của chúng;
- input đi vào đâu, state/data thay đổi ra sao, output đi đâu;
- trình tự hoạt động bình thường;
- invariant/guarantee nào được bảo đảm và guarantee nào không;
- failure path, timeout/retry/recovery hoạt động ra sao;
- điểm nghẽn và điều kiện làm thay đổi hành vi;
- điều gì là quy định của spec, điều gì là lựa chọn của implementation.

Nếu chủ đề là một sản phẩm cụ thể (Redis, Kafka, Kubernetes, PostgreSQL…), phân biệt nguyên lý chung với hành vi riêng của sản phẩm đó.

### 3.5 Repository research (`--repo`)

Khi phân tích codebase:

- Bắt đầu bằng README, cấu trúc thư mục, package manifests, entry points, tests và config liên quan.
- Tracing theo luồng thực tế: entry → validation → service/domain → storage/network/queue → response/side effects.
- Dùng code, test và runtime output làm bằng chứng; không suy đoán kiến trúc chỉ từ tên class hoặc comment.
- Chỉ đọc những file liên quan; không dump secrets, `.env`, credentials, private keys, customer data hoặc dữ liệu production.
- Không chạy migration, deploy, gửi request ghi dữ liệu, gọi production endpoint hoặc thực thi script có side effect.
- Nếu cần chạy chương trình, ưu tiên mock/local/test fixture và đọc script trước khi chạy.
- Trước khi đưa code vào Atlas, trim và rename snippet; loại bỏ tên công ty/khách hàng, domain nội bộ, endpoint, IP, email, ID, path cá nhân, token và business logic nhạy cảm.
- Nếu không thể tách snippet an toàn, thay bằng ví dụ tổng quát tự viết và ghi rõ đã tái dựng.

### 3.6 Research completion gate

Không chuyển sang viết bài nếu:

- concept cốt lõi chưa có nguồn;
- chưa giải thích được mechanism mà không hand-wave;
- không biết giới hạn/version của claim quan trọng;
- ví dụ định dùng chưa được chạy hoặc chưa xác định cách kiểm tra;
- còn mâu thuẫn nguồn mà chưa giải quyết hoặc chưa nêu rõ.

Khi research không thể xác minh một phần, thu hẹp scope hoặc đánh dấu phần đó là open question; tuyệt đối không lấp khoảng trống bằng phỏng đoán tự tin.

---

## 4. Shape the learning journey and choose the output

### 4.1 Choose a narrative spine

Chọn một trục dẫn dắt phù hợp với chủ đề, không ép mọi bài vào cùng một khuôn:

- **Problem → solution:** vấn đề thực tế dẫn đến kỹ thuật.
- **Request/event journey:** theo chân một request hoặc event qua hệ thống.
- **Data lifecycle:** dữ liệu được tạo, lưu, đọc, replicate, expire hoặc recover như thế nào.
- **Failure journey:** hệ thống trục trặc ở đâu và phục hồi ra sao.
- **Design decision:** so sánh các lựa chọn và chỉ ra trade-off.
- **From naive to production:** giải pháp đơn giản ban đầu, giới hạn, rồi cách production giải quyết.

Một bài chỉ nên có một trục chính; các phần khác hỗ trợ nó.

### 4.2 Decide post vs series

- **Một post:** thường 4–6 concept cốt lõi, có cùng một câu hỏi trung tâm và có thể giải thích trọn vẹn trong một hành trình.
- **Series:** chủ đề lớn hơn, có nhiều nhóm concept độc lập hoặc cần prerequisite theo thứ tự. Mặc định khoảng 6–8 stations, mỗi station khoảng 4–6 concept; mỗi station phải có mục tiêu và kết quả học tập riêng.
- **Existing series:** dùng đúng hub/station đã có; không đổi taxonomy hoặc tên station tùy tiện.
- **`--format post|series`:** tôn trọng format được yêu cầu, nhưng nếu format làm bài mất mạch, ghi rõ rủi ro trong log và đề xuất phân chia hợp lý.
- **Too large:** nếu vượt quá 8 stations hoặc không thể nghiên cứu/kiểm chứng hết trong một run, không giả vờ hoàn tất. Chia thành phạm vi có thể ship và ghi phần còn lại thành follow-up rõ ràng; nếu repo yêu cầu phê duyệt hub/station theo `/publish`, dừng ở điểm cần phê duyệt.

Sắp thứ tự station theo dependency graph: mỗi station chỉ dùng vocabulary đã được giới thiệu trước đó hoặc phải giải thích ngắn gọn lại.

### 4.3 Assign every concept once

Tạo coverage matrix `concept → section/post/station → evidence → example/diagram → self-check`. Mỗi concept inventory phải:

- được giải thích chính ở đúng một nơi;
- được nhắc/link ở nơi phụ thuộc, không copy nguyên bài;
- có concept note theo contract;
- không bị rơi khỏi bài hoặc lặp lại chỉ để tăng độ dài.

### 4.4 Set article depth deliberately

`deep` nên gồm: mental model, mechanism, ví dụ, failure/traps, trade-offs và ứng dụng thực tế liên quan.

`expert` bổ sung khi có giá trị: spec-level details, state machine, concurrency, complexity proofs, protocol edge cases, operational lessons, implementation differences và các quyết định thiết kế khó.

Không thêm phần nâng cao chỉ để bài trông “chuyên sâu”. Mỗi phần phải giúp người đọc giải thích, dự đoán hoặc quyết định tốt hơn.

**Done when:** có outline theo trình tự học, concept map không trùng/rơi, và lý do chọn post/series được ghi lại.

---

## 5. Prepare examples, experiments and visuals

### 5.1 Example design

Mỗi ví dụ nên làm rõ một ý, tốt nhất có dạng:

1. bài toán/input;
2. trạng thái ban đầu hoặc giả định;
3. thao tác/cơ chế;
4. output hoặc state sau thao tác;
5. giải thích vì sao kết quả xảy ra;
6. edge case hoặc biến thể nếu cần.

Khi phù hợp, xây dựng ví dụ theo tiến trình:

- **Naive:** cách đơn giản nhất để tạo mental model.
- **Correct:** sửa các lỗi về correctness.
- **Production-aware:** bổ sung timeout, retry, validation, observability, security hoặc scaling khi liên quan.

Không bắt buộc đủ ba tầng nếu chủ đề không cần.

### 5.2 Runnable code contract

- TypeScript mặc định nếu không có lý do chọn ngôn ngữ khác; tuân theo lệnh chạy trong repo và môi trường thực tế.
- Ghi runtime, dependency và version khi ảnh hưởng đến kết quả.
- Ví dụ phải standalone hoặc có chú thích rõ phần phụ thuộc không thể chạy độc lập.
- Có test cases cho happy path, boundary cases và failure cases quan trọng.
- Chạy từ chính vị trí file cuối cùng trong `content/code/<slug>/`, không chỉ chạy bản scratch.
- Lưu lại command, exit code và output thực tế trong log; chỉ paste output đã quan sát.
- Snippet trong bài phải khớp file code. Nếu lược bớt, đánh dấu phần bỏ đi và bảo đảm logic không bị thay đổi.
- Không dùng pseudocode rồi gọi là runnable code. Gắn nhãn minh họa rõ ràng.
- Không benchmark nếu không có thiết kế đo hợp lý; nếu benchmark, nêu phương pháp, môi trường, workload, số lần chạy và giới hạn diễn giải.

### 5.3 Visual explanation strategy

Dùng visual khi nó giảm tải nhận thức hoặc làm rõ quan hệ/trình tự:

- architecture diagram: component, boundary, responsibility, dependency;
- sequence diagram: thứ tự tương tác;
- flowchart/state diagram: decision, lifecycle, state transition;
- timeline: ordering, concurrency, retries, event processing;
- table: so sánh, mapping analogy ↔ concept, trade-off;
- chart: số liệu có nguồn hoặc đo thật.

Quy tắc:

- Mỗi diagram phải chứng minh một điều cụ thể; caption nói rõ người đọc nên nhìn thấy điều gì.
- Tên role/actor dùng từ dễ hiểu; class/tool/protocol name để ở sublabel hoặc phần giải thích theo archify contract.
- Không vẽ component, call, data flow hoặc guarantee không có trong nguồn/code.
- Diagram phải đúng với nội dung VI và EN, không chỉ “đẹp”.
- Mỗi post tối đa một archify diagram theo `/publish`; flow phụ dùng Mermaid.
- Mermaid theo quy tắc trong `CLAUDE.md` (bố cục dọc, subgraph xếp tầng, label dễ đọc, không tạo sơ đồ ngang quá rộng).
- Mọi hình cần alt/caption có ý nghĩa; không dùng hình trang trí thay cho giải thích.

### 5.4 Analogy quality gate

Dùng phép so sánh khi nó thực sự giúp người đọc hình dung:

- lập bảng mapping `Đời thường | Khái niệm kỹ thuật`;
- mỗi khái niệm chính cần có một mapping hoặc lời giải thích vì sao analogy không phù hợp;
- nêu rõ analogy **không** tương đương ở điểm nào (ví dụ: RAM/cache không hoàn toàn giống trí nhớ con người; queue không tự bảo đảm xử lý exactly-once);
- không để analogy thay thế cơ chế thật; sau analogy phải chuyển về mô tả kỹ thuật chính xác.

---

## 6. Write: explain so a non-specialist can follow without losing technical truth

### 6.1 Core teaching sequence

Dùng trình tự linh hoạt sau:

1. **Hook:** một câu hỏi, tình huống hoặc pain point cụ thể.
2. **Context:** vì sao vấn đề xuất hiện và ai gặp phải.
3. **Outcome:** người đọc sẽ hiểu/giải quyết điều gì.
4. **Quick vocabulary:** chỉ giới thiệu những thuật ngữ cần thiết trước khi dùng.
5. **Mental model:** mô hình đơn giản nhất nhưng không sai bản chất.
6. **How it works:** lần lượt theo lifecycle/flow/state; đưa thuật ngữ chính thức vào sau khi đã có chỗ bám.
7. **Concrete example:** một kịch bản có input/output hoặc trace cụ thể.
8. **Deep dive:** internals, guarantees, boundaries, performance và failure modes.
9. **Trade-offs & use cases:** khi nào nên dùng, khi nào không; alternatives.
10. **Takeaways:** điều cốt lõi và câu hỏi tự kiểm tra.

Đây là guide, không phải form bắt buộc. Bỏ phần không cần; không tạo các heading rỗng chỉ để đủ checklist.

### 6.2 Feynman + progressive disclosure

- Viết như đang giải thích cho một kỹ sư thông minh nhưng chưa học chủ đề này.
- Mỗi khái niệm mới: nêu vai trò bằng tiếng Việt đời thường trước, sau đó mới ghi tên kỹ thuật/class/tool.
- Một đoạn tập trung một ý; ưu tiên đoạn ngắn, câu chủ động và động từ cụ thể.
- Không xếp 3–4 thuật ngữ chưa giải thích vào cùng một câu.
- Đi từ intuition → mechanism → implementation → edge cases; chỉ đi sâu khi người đọc đã có context.
- Định nghĩa thuật ngữ ở lần xuất hiện đầu tiên; không bắt người đọc tự đoán acronym.
- Dùng ví dụ nhỏ trước ví dụ lớn; tránh mở đầu bằng một kiến trúc nhiều service.
- Không dùng các từ “đơn giản”, “dễ dàng”, “hiển nhiên” để che phần giải thích còn thiếu.

### 6.3 Storytelling without fluff

- Mở bài bằng một tình huống kỹ thuật cụ thể, không mở bằng định nghĩa từ điển.
- Giữ mạch nhân quả: vấn đề → nguyên nhân → cơ chế → hệ quả → lựa chọn.
- Có thể theo chân một request, event, record hoặc user action xuyên suốt bài.
- Mỗi section phải trả lời một câu hỏi và tạo lý do để đọc section tiếp theo.
- Không dựng nhân vật/câu chuyện giả như dữ kiện có thật. Scenario giả định phải được gọi là ví dụ giả định.

### 6.4 Technical precision

Luôn phân biệt:

- **What it is:** định nghĩa/contract.
- **Why it exists:** bài toán nó giải quyết.
- **How it works:** cơ chế thật.
- **How one implementation does it:** hành vi của sản phẩm/phiên bản cụ thể.
- **When to use it:** quyết định phụ thuộc bối cảnh.

Khi có trade-off, trình bày cả hai chiều. Khi có guarantee, nói rõ guarantee thuộc lớp nào và điều kiện nào. Không dùng từ tuyệt đối như “always”, “never”, “exactly-once”, “atomic”, “secure” nếu nguồn không chứng minh điều kiện của nó.

### 6.5 Structure and readability

- Heading mô tả câu hỏi hoặc ý nghĩa, không dùng heading chung chung lặp lại.
- Paragraph thường 2–5 câu; dùng danh sách cho các mục đồng cấp, không biến toàn bài thành checklist.
- Bảng chỉ dùng khi so sánh/mapping có lợi hơn prose.
- In đậm có chọn lọc: thuật ngữ, kết luận hoặc cảnh báo quan trọng.
- Code block ngắn, có ngữ cảnh trước và giải thích sau.
- Không đưa quá nhiều callout, emoji hoặc câu giật tít.
- Mỗi post cần một description nói rõ vấn đề bài giải quyết.

### 6.6 Required opening blocks from the Atlas contract

Theo `CLAUDE.md` và `/publish`, viết:

- **Bối cảnh:** 2–4 câu mô tả project/example hoặc tình huống; không giả định người đọc biết repo riêng.
- **Từ điển nhanh:** tất cả tool/term xuất hiện mà chưa được giải thích ở nơi khác; rà lại draft sau khi viết.
- **Hình dung trước:** một analogy xuyên suốt nếu phù hợp, bảng `Đời thường | Khái niệm`, Mermaid diagram; mọi concept trong tldr phải được map hoặc giải thích.

Nếu chủ đề không dùng một project cụ thể, không bịa project; dùng một scenario có phạm vi và giả định được ghi rõ.

### 6.7 Common misconceptions and traps

Mỗi misconception phải có:

- belief sai hoặc thiếu điều kiện;
- vì sao người mới dễ nghĩ như vậy;
- mô hình đúng;
- ví dụ/nguồn phản chứng;
- hậu quả nếu áp dụng belief đó trong production.

Phân biệt misconception với edge case hiếm. Đừng biến ngoại lệ thành quy tắc chung.

### 6.8 Self-check and learning transfer

Tạo 4–8 câu hỏi tùy độ dài bài, kết hợp:

- recall: định nghĩa/nhận diện;
- explain: giải thích cơ chế bằng lời của mình;
- trace: dự đoán output/state từ một flow;
- debug: xác định nguyên nhân từ symptom/log;
- apply: chọn giải pháp cho một scenario;
- trade-off: biện minh lựa chọn và nói điều kiện khiến lựa chọn đổi.

Câu hỏi phải kiểm tra learning objectives, không hỏi trivia không quan trọng. Có thể thêm đáp án/gợi ý theo conventions của Atlas; không để câu hỏi mơ hồ.

---

## 7. Research log and content production

### 7.1 Create the learning log first

Tạo `.learn/<slug>.md` theo đúng skeleton của `/learn` step 2; không tự thay thế hoặc bỏ section bắt buộc. Bổ sung các phần nếu skeleton chưa có:

- topic statement, audience, learning outcomes, assumptions;
- in scope/out of scope, version boundary;
- concept inventory + dependency map + coverage matrix;
- evidence ledger + source list;
- misconceptions + reader questions;
- narrative spine + outline;
- examples, commands, environment, real outputs;
- diagram plan + caption/claim it proves;
- unresolved questions, confidence and caveats;
- files expected to change.

Giữ câu hỏi verbatim do owner cung cấp. Nếu owner không cung cấp, tự tạo câu hỏi của người mới, nhưng không giả vờ đó là câu hỏi owner đã hỏi.

### 7.2 Create the branch safely

Chỉ sau khi research plan đã ổn và working tree an toàn:

```bash
git switch main
git pull --ff-only
git switch -c post/<slug>
```

Kiểm tra branch vừa tạo dựa trên base SHA đã ghi. Nếu branch đã tồn tại, không ghi đè; kiểm tra nó có thuộc lần chạy trước hay không và chọn cách tiếp tục an toàn.

### 7.3 Content placement

- Non-series: chọn coordinate code còn trống (`NOTE-<NNN>` hoặc `PRJ-<NN>`) bằng cách scan frontmatter.
- Existing series: dùng chính xác series/part hiện có.
- New series: tuân thủ `/publish` về việc đề xuất hub/stations trước khi chỉnh sửa hub. Nếu approval cần thiết nhưng không có, dừng trước thay đổi hub và báo đề xuất cụ thể.
- Ghi ngày, `level`, `type`, `tags`, description và các frontmatter field theo `CLAUDE.md`.
- Không tự tạo field mới hoặc tự đổi naming convention.

### 7.4 Write all required artifacts

Với mỗi post/series, follow `/publish` các bước liên quan:

- post body theo learning log;
- runnable code và real output;
- một archify diagram tối đa, Mermaid cho flow phụ;
- concept notes cho mọi concept được chạm đến;
- backlink tới post trong concept note;
- English edition cho post, concept notes, hub nếu được phép thay đổi, và diagram `.en`;
- glossary update theo `i18n/TRANSLATING.md` khi gặp thuật ngữ mới.

Mỗi concept trong inventory phải được giải thích đủ ở một nơi, có ít nhất một hình thức minh họa phù hợp (ví dụ, trace, diagram, code hoặc scenario) và có self-check.

### 7.5 English edition is semantic parity, not word substitution

- Đọc toàn bộ `i18n/TRANSLATING.md` trước khi dịch.
- Dịch sau khi VI đã ổn định.
- Giữ nguyên kỹ thuật, caveat, claim, example, section coverage và mức độ chi tiết.
- Không dịch tên API, class, protocol, command hoặc code identifier.
- Dịch toàn bộ prose, callout, table, Mermaid label, caption, alt text và câu hỏi; không biến EN thành summary.
- Dùng thuật ngữ trong glossary; nếu thiếu, bổ sung theo đúng contract.
- Kiểm tra links, language switch, `lang: en`, frontmatter parity và diagram output path.
- Không tự dịch code files nếu `/publish` quy định code dùng chung.

**Done when:** VI/EN tương đương về nội dung và mức độ chính xác, mọi file cần có bản EN đều tồn tại, diagram EN finalize thành công.

---

## 8. Special workflow: NeetCode

`neetcode [next|<CODE-NN>]` là một **NeetCode run**. Quy tắc station/catalog/file/language trong `.claude/skills/publish/SKILL.md` là source of truth và được ưu tiên hơn hướng dẫn chung trong file này.

- Chọn station theo đúng thuật toán `next` trong `/publish`.
- Xác định problem list từ `plugins/atlas/dist/neetcode.js`; không tự nhớ hoặc tự dựng catalog.
- Viết một station post dạy pattern và một problem page cho **mọi** problem của station.
- Research pattern chung, từng approach của từng problem, complexity, edge cases và language-specific traps.
- Dùng đúng bảy ngôn ngữ và thứ tự được `/publish` quy định; chỉ bỏ ngôn ngữ trong trường hợp được contract cho phép.
- Mỗi file chạy độc lập, tự kiểm tra cases và in số case đúng theo format đã quy định.
- Không có archify diagram trên problem pages; dùng Mermaid theo `/publish`.
- Không copy LeetCode problem statement hoặc examples nguyên văn; diễn đạt lại, giữ nguyên semantics và giới hạn input, link tới nguồn gốc.
- Chạy lại tất cả ngôn ngữ bị ảnh hưởng sau mỗi lần sửa shared cases.
- Xác minh station table thể hiện đủ `k/k` problem pages trong build.

**Done when:** toàn bộ problem của station có VI/EN page, code ở mọi ngôn ngữ được hỗ trợ đều chạy, station page và progress count chính xác.

---

## 9. Quality assurance: hard gates before merge

Không được coi “đã viết xong” là “đã hoàn thành”. Mọi hard gate phải pass trước merge.

### 9.1 Content quality review

Đọc bài từ đầu tới cuối như người mới chưa biết chủ đề. Kiểm tra:

- Hook có nêu pain point thực hay chỉ định nghĩa?
- Reader outcome có đạt được không?
- Prerequisite có được giải thích hoặc link?
- Thuật ngữ có được định nghĩa trước khi dùng?
- Concept dependency có đúng thứ tự?
- Mental model có chính xác và nói rõ giới hạn analogy?
- Người đọc có thể lần theo mechanism mà không phải đoán bước?
- Claim, số liệu, complexity và guarantee có nguồn?
- Có phân biệt spec với implementation/version?
- Có ví dụ cụ thể, output thật, failure/edge cases liên quan?
- Trade-offs và “khi nào không nên dùng” có được nói tới khi cần?
- Mỗi section có giá trị, không lặp ý hoặc kéo dài vô ích?
- Takeaways/self-check có kiểm tra learning outcomes?

### 9.2 Technical verification

- Chạy lại mọi code file từ đường dẫn cuối cùng.
- So sánh snippet với source file; đối chiếu output ghi trong bài.
- Kiểm tra diagram với source/code và prose; không có actor/flow/guarantee tưởng tượng.
- Xác minh source links mở được và đúng đoạn/phiên bản hỗ trợ claim.
- Kiểm tra link nội bộ, wikilinks, concept backlinks, series navigation và language switch.
- Nếu nội dung đề cập behavior phụ thuộc version, test/đối chiếu đúng version.

### 9.3 Translation verification

Chạy checker theo contract, sau đó chạy toàn tree:

```bash
python3 i18n/check-translation.py
```

Phải có 0 problems. Chỉ chấp nhận warning cho tiếng Việt cố ý được giữ nguyên (ví dụ string chương trình xử lý/in ra), đúng như `/publish` cho phép. Không suppress warning tùy tiện.

### 9.4 Build and render verification

Theo đúng lệnh hiện hành trong `/publish` và `CLAUDE.md`, tối thiểu gồm:

```bash
CI=true npx quartz build
npm i --no-save playwright-core@1.49.1
node scripts/check-render.mjs
```

- Chạy translation checker trước build.
- Render check phải qua ở 390px và 1440px.
- Không có horizontal overflow, broken Mermaid, “Unsupported markdown”, diagram shrink hoặc embed lỗi.
- Preview và kiểm tra screenshot VI/EN ở 1440px và 390px, light/dark theo commands trong `CLAUDE.md`.
- Xác minh trang xuất hiện ở home/listing đúng title, date, coordinate code; margin, standfirst, series marker, diagram, code tabs, concept backlinks và VI/EN switch đúng.
- Kiểm tra public output có các file code/diagram thực tế và đúng tên.

Không bịa rằng screenshot đã xem hoặc render đã pass nếu chưa chạy và kiểm tra thật.

### 9.5 Privacy and security scan

Scan toàn bộ diff, không chỉ `git diff --stat`:

- company/customer names nếu không được phép công khai;
- internal hostnames, IPs, URLs, endpoints, project codenames;
- API keys, tokens, passwords, cookies, private keys, certificates;
- emails, user IDs, tenant IDs, customer data, logs có dữ liệu cá nhân;
- absolute home paths, usernames hoặc filesystem layout riêng;
- source code proprietary hoặc business logic không phù hợp để publish.

Dùng secret scanner có sẵn trong repo/môi trường nếu có. Không in secret ra terminal/report. Nếu phát hiện hoặc nghi ngờ có dữ liệu nhạy cảm, loại bỏ và scan lại; nếu không thể xác định an toàn, dừng. Không dựa duy nhất vào regex scan để kết luận không có rò rỉ.

### 9.6 Diff hygiene

- `git diff --check` không có whitespace errors.
- Diff chỉ gồm các file thuộc topic và các file cần thiết theo contract.
- Không vô tình cập nhật lockfile, generated files, dependencies, site theme hoặc unrelated content.
- Không thay đổi `CLAUDE.md`, `i18n/TRANSLATING.md`, catalog hoặc plugin code trừ khi scope/contract yêu cầu; mô tả rõ thay đổi đó.
- Dùng `git diff --name-only`, `git diff --stat`, và đọc full diff.

### 9.7 Quality rubric

Chấm mỗi tiêu chí 0–2: `0 = thiếu/sai`, `1 = đạt một phần`, `2 = tốt và có bằng chứng`.

1. Accuracy and evidence.
2. Reader clarity and terminology.
3. Learning flow and concept ordering.
4. Mechanism depth.
5. Examples and reproducibility.
6. Visual explanation quality.
7. Failure modes and trade-offs.
8. Practical relevance.
9. VI/EN semantic parity.
10. Atlas consistency and accessibility.

Tổng tối đa 20. Cần **ít nhất 17/20**, đồng thời tiêu chí 1, 2 và 5 không được 0. Rubric không thay thế hard gates; điểm cao không thể bù cho lỗi build, dịch, privacy hoặc code.

**Done when:** mọi hard gate pass, rubric đạt ngưỡng và diff đã được đọc toàn bộ.

---

## 10. Ship, PR, merge and deploy

### 10.1 Stage only this run's files

- Dùng `git status` và `git diff` để xác định chính xác file thuộc lần chạy này.
- Stage bằng đường dẫn cụ thể; tuyệt đối không dùng `git add -A` hoặc `git add .`.
- Kiểm tra staged diff độc lập (`git diff --cached`) trước commit.
- Commit message phải nêu các bài và coordinate codes.

### 10.2 Push and open PR

Theo đúng repo đích:

```bash
git push -u origin post/<slug>
gh pr create -R duongbui234/software-engineering-atlas --base main --fill-first
```

Luôn truyền `-R duongbui234/software-engineering-atlas` vì `gh` có thể mặc định upstream Quartz. Nếu remote/PR target thực tế không khớp, dừng và kiểm tra, không đoán.

PR body phải có:

- title, coordinate code, type, series/part nếu có;
- vấn đề bài giải quyết và audience;
- danh sách bài/ga được thêm;
- concept notes được tạo/cập nhật;
- sources chính và các claim/phiên bản quan trọng;
- diagram(s), code examples, command và test output;
- English edition + translation checker result;
- build/render/privacy results;
- hub/catalog changes nếu có;
- known limitations, unresolved questions và follow-up;
- checklist accuracy, terminology, privacy và visual review.

### 10.3 Wait for CI

```bash
gh pr checks <PR_NUMBER> -R duongbui234/software-engineering-atlas --watch
```

- Không merge khi CI pending, failed hoặc required check không xác định.
- Nếu có fail, đọc log, sửa trong branch hiện tại, chạy lại các gate bị ảnh hưởng và cập nhật PR.
- Không force push để vượt qua checks hoặc rewrite lịch sử nếu không cần thiết.
- Nếu có merge conflict, xử lý an toàn; nếu không thể reconcile mà không thay đổi nội dung ngoài scope, để PR mở và báo blocker.

### 10.4 Merge conditions

Chỉ merge khi đồng thời:

1. Tất cả hard gates ở bước 9 pass.
2. Tất cả required CI checks xanh.
3. PR đúng repo/base branch và chỉ chứa diff thuộc lần chạy.
4. Không có review/approval đang bị yêu cầu nhưng chưa đáp ứng.
5. Không có conflict.
6. `--no-merge` không được truyền.
7. Merge theo chính sách repo, không bypass branch protection.

Dùng squash merge và xóa remote branch theo quy trình repo:

```bash
gh pr merge <PR_NUMBER> -R duongbui234/software-engineering-atlas --squash --delete-branch
```

Không dùng `--admin`, không tắt required checks, không sửa branch protection. Nếu repo yêu cầu người review hoặc không cho phép merge, giữ PR mở và báo rõ; đó là stop hợp lệ, không phải lý do để bypass.

### 10.5 Verify deploy

Sau merge:

- `git switch main && git pull --ff-only`.
- Kiểm tra `gh run list -R duongbui234/software-engineering-atlas --branch main --limit 1`, sau đó watch đúng deploy run với `gh run watch <id> --exit-status`.
- Mở URL production của bài VI và EN, xác nhận HTTP/render thực tế và content đúng.
- Với NeetCode, mở một problem page VI/EN, trang problems và xác minh progress count tăng đúng số problem vừa thêm.
- Kiểm tra local/remote branch của lần chạy đã được dọn theo đúng trạng thái. Không xóa branch không do lần chạy này tạo.
- Di chuyển log sang `.learn/published/<slug>.md` sau khi deploy đã được xác nhận.

Nếu deploy fail hoặc URL chưa serve đúng, báo trạng thái chính xác; không tuyên bố hoàn tất.

---

## 11. Stop conditions and recovery

Dừng trước merge khi gặp một trong các tình huống:

- repo đích không xác định hoặc remote không khớp;
- working tree/branch có thay đổi ngoài scope và không thể cô lập an toàn;
- source evidence không đủ cho claim cốt lõi;
- có mâu thuẫn kỹ thuật chưa giải quyết;
- code/example không chạy hoặc output không khớp;
- diagram sai semantics hoặc không finalize;
- translation checker, build, render check hoặc privacy scan fail;
- CI đỏ, required check pending/missing, merge conflict;
- PR yêu cầu review/approval mà chưa có;
- cần sửa file ngoài scope hoặc thay đổi content model/hub mà contract yêu cầu owner approval.

Khi stop:

- không merge, không xóa branch, không xóa log;
- giữ PR mở nếu đã tạo;
- ghi gate thất bại, command đã chạy, exit code và phần output có liên quan (đã loại bỏ secrets);
- liệt kê file đã thay đổi và phần còn dang dở;
- nêu hành động tối thiểu để tiếp tục.

Không che giấu lỗi bằng cách bỏ test, giảm scope ngầm, xóa cảnh báo hoặc tuyên bố pass khi chưa có bằng chứng.

---

## 12. Final report

Báo cáo ngắn gọn nhưng đủ để owner kiểm tra:

- **Status:** published / PR open / research-only / stopped.
- **Topic & audience:** chủ đề, phạm vi, assumptions.
- **Learning result:** người đọc sẽ hiểu/làm được gì.
- **Artifacts:** VI/EN URLs, post/series, concept notes, diagrams, code.
- **Research:** nguồn chính, version boundary, điểm còn uncertain.
- **Verification:** code, translation, build, render, privacy, CI và deploy status; nêu rõ phần nào chưa chạy.
- **Git/PR:** branch, commit, PR link, merge/deploy status.
- **Follow-up:** tối đa vài việc thực sự còn giá trị.

Không báo “published” khi chỉ mới mở PR. Không báo “deployed” khi chưa xác minh deploy run và live URLs.

---

## Definition of Done

Một deep-dive chỉ hoàn tất khi:

- người đọc mục tiêu, outcome và scope được xác định;
- concept inventory có dependency map và không có concept cốt lõi bị hand-wave;
- claim quan trọng có evidence truy ngược được;
- narrative/outline tạo được hành trình học mạch lạc;
- ví dụ và output đã chạy từ file cuối cùng;
- diagram đúng semantics và giúp hiểu cơ chế;
- mọi concept được phân bổ, link và có note theo contract;
- VI/EN đạt semantic parity và translation checker pass;
- build, render, screenshot, privacy, diff hygiene và CI đều đạt;
- PR được merge bình thường, deploy xanh và live URLs đã được kiểm tra — trừ khi `--no-merge` hoặc stop condition được áp dụng;
- learning log được lưu đúng vị trí.
