# Batch biên tập agent/media · nháp 2026-12-07 ICT

**Bản 2026-12-07 được cập nhật sau đối soát ngày 2026-12-09.** Hai finding agent giữ ID/URL hiện hữu; mỗi finding có đúng một occurrence Radar được xác nhận. Hai finding media từ tài liệu chính chủ đã được thêm vào sản phẩm dưới ID mới, nhưng lịch sử Radar của chúng vẫn chưa được xác nhận. Không chuyển các fixture DEMO thành nghiên cứu. Xem [source reconciliation](../../workspace/research/2026-12-09/RADAR-RECONCILIATION.md), [inventory/gaps](2026-12-07-radar-inventory.md) và [bằng chứng đọc nguồn](../../workspace/research/2026-12-07/source-checks.json).

Các trạng thái ở đây phân biệt: đọc được nguồn gốc của claim; claim do tác giả bên ngoài báo cáo; đề xuất biên tập/thí nghiệm của mình; kết quả tự chạy. Trạng thái cuối của cả bốn finding là **chưa có**.

## A1 · Skill thật có giúp hơn placebo?

- **Finding ID:** `skill-co-thuc-su-giup-agent` — giữ nguyên; URL hiện hữu `/bai/skill-co-thuc-su-giup-agent/`.
- **Claim có nguồn:** tác giả issue Agent Skills #640 đề xuất thêm văn bản không liên quan có độ dài tương đương, bên cạnh nhánh có/không skill, và đọc kết quả theo từng model. Đây là đề xuất/phát biểu của tác giả issue, không phải kết luận chính thức của dự án Agent Skills.
- **Vì sao đáng đọc:** thêm skill đồng thời đổi nội dung lẫn lượng context. Nhánh placebo giúp đặt câu hỏi rõ hơn về nguồn của khác biệt; riêng một so sánh with/without chưa cô lập được yếu tố đó.
- **Nguồn:** `agent-issue` — [issue #640](https://github.com/agentskills/agentskills/issues/640), body mục Placebo, Method, Limits và Proposal; GitHub issue ID `6143552879`. Đọc lại thành công 2026-12-07; nguồn được tạo/cập nhật `2026-11-01T05:16:32Z` theo API.
- **Trạng thái bằng chứng:** nguồn đã đọc; số liệu là self-report. Tác giả tự giới hạn ở một collection/domain, chấm bằng LLM judge và chưa có human gold review. Không truy vết dữ liệu thô/harness của các con số trong phiên này; không tuyên bố tái lập.
- **Điểm cần xác minh trước khi dùng số liệu:** body ghi “52 cells (20 values × 3 models)” nhưng phép nhân là 60; đoạn placebo nói “two of five” rồi “other two”. Chưa rõ cell bị loại/model còn thiếu. Không tự sửa số đếm hoặc dùng chúng làm headline.
- **Run occurrences/history:** một finding lịch sử được xác nhận trong `TOPGIT_RADAR:report-20261105` (`TOPGIT_2026-11-05_0028_ICT`). Các lần nhắc/deduplicate ở báo cáo 06, 13 và 20/11 không được tính thành finding/run mới. Ngày kiểm tra nguồn 05/12 và 07/12 vẫn là lịch sử biên tập, không phải Radar run. Chi tiết đối soát và Drive ID nằm trong [reconciliation](../../workspace/research/2026-12-09/RADAR-RECONCILIATION.md).
- **Thí nghiệm đề xuất, chưa chạy:** chốt task/rubric trước; cùng model revision, prompt nền, budget và cặp task/seed cho skill thật, placebo tương đương token và không skill. Ghi skill có được load/chọn hay không, đầu ra thô, chi phí và failures. Chấm mù bằng tiêu chí kiểm tra được; nếu dùng judge, đối chiếu một mẫu bằng người. Báo từng model và từng cặp task, không gộp thành tuyên bố skill luôn có lợi.

Đoạn đọc ngắn đề xuất: “Một skill thêm cả kiến thức lẫn context. Issue #640 gợi ý thêm nhánh placebo để tách hai tác động trong phép thử. Đây là giả thuyết cần kiểm nghiệm trên task của bạn; Nếp Gấp chưa chạy lại các số liệu tác giả báo cáo.”

## A2 · Chốt cách chấm trước khi so skill

- **Finding ID:** `cham-hai-luot-chay` — giữ nguyên; URL hiện hữu `/bai/cham-hai-luot-chay/`.
- **Claim có nguồn:** promptfoo mô tả CLI/library để đánh giá và so model; assertions so đầu ra với giá trị/điều kiện mong đợi, gồm equality, JSON/schema và hàm tùy chỉnh. Công cụ cung cấp cách thực thi kiểm tra, không tự chứng minh rubric đo đúng điều cần đo.
- **Vì sao đáng đọc:** giữ cùng test/rubric cho các nhánh của A1 giúp phát hiện thay đổi bằng tiêu chí đã công bố, thay vì chọn câu trả lời trông tốt hơn sau khi thấy kết quả.
- **Nguồn:** `promptfoo-readme` — [README tại commit 67bafc486aaaf4d4aadacd0e036a1d3e598163c7](https://github.com/promptfoo/promptfoo/blob/67bafc486aaaf4d4aadacd0e036a1d3e598163c7/README.md); `promptfoo-assertions` — [Assertions & metrics](https://www.promptfoo.dev/docs/configuration/expected-outputs/). Đều đọc 2026-12-07; docs live không được coi là bản docs của thời điểm Radar tháng 10/11.
- **Trạng thái bằng chứng:** chức năng được tài liệu chính chủ mô tả; chưa cài/chạy promptfoo trong phiên này, chưa kiểm tra một cấu hình cụ thể hay công bố benchmark.
- **Run occurrences/history:** một finding Promptfoo được xác nhận trong `TOPGIT_RADAR:report-20261103` (`TOPGIT_2026-11-03_0330_ICT`). Báo cáo 05/11 chỉ deduplicate Promptfoo; không tính là finding thứ hai. Giữ mốc kiểm tra nguồn 05/12; lần đọc lại 07/12 bổ sung revision README, không tạo thêm Radar occurrence.
- **Thí nghiệm đề xuất, chưa chạy:** lấy một task đầu ra JSON có đáp án tính được; chốt expected values và schema. Chuẩn bị mẫu đúng, sai giá trị nhưng đúng schema, sai schema, rồi đối chiếu kết quả assertions với nhãn thủ công trước khi dùng cho output của ba nhánh A1. Lưu cấu hình/version/raw outputs và báo mọi sai khác của phép chấm; chưa suy luận model nào tốt hơn.

Đoạn đọc ngắn đề xuất: “Hãy ghi cách chấm trước khi chạy. promptfoo có assertions cho dữ kiện, cấu trúc và kiểm tra tùy chỉnh; bạn vẫn cần đáp án/rubric phù hợp và kiểm tra xem chính phép chấm có bắt được lỗi hay không.”

## M1 · Biến thông số cảnh thành đầu vào rõ ràng

- **Finding ID working draft:** `draft-media-remotion-composition`. Chưa có URL bài public; không dùng ID/slug của `demo-video-plan` hoặc các demo khác.
- **Claim có nguồn:** Remotion `<Composition>` mô tả component cùng `id`, `fps`, `durationInFrames`, `width`, `height`. `renderMedia()` nhận composition/codec và có thể lưu output vào đường dẫn file bằng `outputLocation`.
- **Vì sao đáng đọc:** một cảnh cần thời lượng và định dạng cụ thể trước khi đưa sang bước dựng/nối. Các trường tài liệu hóa này là điểm bắt đầu cho một hợp đồng đầu ra có thể kiểm tra; chưa phải bằng chứng về năng suất hay chất lượng của một “xưởng video”.
- **Nguồn:** `remotion-composition` — [Composition](https://www.remotion.dev/docs/composition), API props; `remotion-render` — [renderMedia](https://www.remotion.dev/docs/renderer/render-media), composition/codec/outputLocation. Đọc 2026-12-07, không có revision lịch sử được pin.
- **Trạng thái bằng chứng:** API được tài liệu chính chủ mô tả; chưa render, chưa đo hiệu năng, chưa xác nhận file tương thích FFmpeg concat. Đây là nghiên cứu tài liệu mới, không phải phát hiện Radar lịch sử đã khôi phục.
- **Run occurrences/history:** không tìm thấy claim Composition/renderMedia trong 10 report đã đối soát. Hai report 31/10 chỉ nhắc Remotion trong phần so sánh/pricing của HyperFrames. Giữ membership là unknown; không gán ngày run.
- **Thí nghiệm đề xuất, chưa chạy:** ngoài prototype, tạo hai cảnh thuần code, cùng 1080×1920 và 30 fps, mỗi cảnh dự kiến 90 frame. Ghi composition ID, props, revision công cụ, codec và output path. Sau render đo frame count/thời lượng/streams thực tế; 3 giây mỗi cảnh mới là dự kiến tính từ cấu hình. Không thêm dependency hay media vào site trong batch này.

Đoạn đọc ngắn đề xuất: “Trước khi tự động dựng video, hãy làm rõ mỗi cảnh là gì: bao nhiêu frame, bao nhiêu fps và kích thước nào. Remotion có các trường cấu hình đó và API render ra file. Việc hai file nối được với nhau vẫn cần kiểm tra ở bước sau.”

## M2 · Nối tệp đòi hỏi hợp đồng stream

- **Finding ID working draft:** `draft-media-ffmpeg-concat`. Chưa có URL bài public; không thay thế demo assembly trong sản phẩm.
- **Claim có nguồn:** concat demuxer của FFmpeg đọc danh sách file và demux lần lượt. Tài liệu yêu cầu cùng streams, gồm codec/time base; timestamp được điều chỉnh theo duration. Duration sai hoặc độ dài các stream khác nhau có thể tạo artifact/gap.
- **Vì sao đáng đọc:** cùng đuôi `.mp4` hay cùng kích thước khung hình chưa đủ chứng minh nối được. Hợp đồng phải kiểm tra thông số stream và thời lượng thực, đặc biệt trước khi tự động hóa nhiều cảnh.
- **Nguồn:** `ffmpeg-concat` — [FFmpeg Formats · concat demuxer](https://ffmpeg.org/ffmpeg-formats.html#concat), §3.6 và §3.6.1. Đọc 2026-12-07; chưa pin phiên bản binary nào. Không đánh đồng concat demuxer với concat filter/protocol.
- **Trạng thái bằng chứng:** yêu cầu/cảnh báo đọc từ tài liệu chính chủ; chưa chạy FFmpeg/ffprobe hay kiểm tra output cụ thể. Không tuyên bố stream-copy luôn nối được mọi output Remotion.
- **Run occurrences/history:** không tìm thấy claim concat demuxer trong 10 report đã đối soát. Report 31/10 22:03 nhắc FFmpeg như dependency của HyperFrames và phản ánh issue re-encode AAC; đó không phải finding hiện tại. Giữ membership là unknown; không gán ngày run.
- **Thí nghiệm đề xuất, chưa chạy:** lấy hai file M1, kiểm tra codec, time base, video parameters, audio-stream presence/config và duration trước khi thử concat. Với cặp tương thích, quan sát thứ tự cảnh, frame count, timestamp và lỗi tại điểm nối; so duration với tổng đã đo, có sai số giải thích được. Chuẩn bị một cặp cố ý lệch thông số để kiểm tra rằng checklist nhận ra bất tương thích. Nếu không tương thích, ghi thất bại và phương án chuẩn hóa cần đánh giá riêng; không coi việc đổi đuôi file là sửa được lỗi.

Đoạn đọc ngắn đề xuất: “Danh sách dựng không chỉ là tên file. FFmpeg concat yêu cầu streams tương thích và dùng duration để nối timestamp. Hãy kiểm tra các file thực tế trước khi hứa rằng một pipeline có thể ghép thẳng mọi cảnh.”

## Quan hệ đề xuất có căn cứ

Các ID dưới đây chỉ thuộc tài liệu nháp. `type` mô tả ý nghĩa biên tập; trạng thái thí nghiệm vẫn là chưa chạy.

| Relation ID                  | From → To                                                        | Type                  | Reason và căn cứ                                                                                                                                                                                                                                   | Giới hạn                                                                                                                                                                     |
| ---------------------------- | ---------------------------------------------------------------- | --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `draft-skill-scoring-method` | `skill-co-thuc-su-giup-agent` → `cham-hai-luot-chay`             | `verification-method` | Muốn so ba nhánh A1 cần một cách chấm cố định; A2 mô tả công cụ assertions để thực hiện kiểm tra đã định nghĩa. Căn cứ: issue #640 Method/Proposal và promptfoo Assertions. Đây là đề xuất áp dụng phương pháp của biên tập viên.                  | Không khẳng định issue dùng/khuyến nghị promptfoo; chưa xác minh hiệu quả skill hoặc chạy tích hợp.                                                                          |
| `draft-render-to-concat`     | `draft-media-remotion-composition` → `draft-media-ffmpeg-concat` | `workflow-succession` | M1 có thể xuất file qua `renderMedia.outputLocation`; M2 nhận danh sách file để nối. Bước chuyển hợp lý là kiểm tra stream contract của những file đã xuất trước khi thử nối. Căn cứ: renderMedia composition/codec/outputLocation và FFmpeg §3.6. | Handoff workflow do biên tập viên đề xuất; chỉ tiếp tục khi streams đáp ứng yêu cầu. Tài liệu không chứng minh hai công cụ đã tích hợp hay output mặc định luôn tương thích. |

Không tạo quan hệ agent ↔ media: cùng liên quan đến automation/evaluation chưa phải bằng chứng về dependency, chuyển giao phương pháp hay một lịch sử chung. Không cần nối hai tuyến để làm graph liền mạch.

## Hai tuyến đọc nháp

| Journey working ID                 | Câu hỏi                                                        | Thứ tự finding / quan hệ               | Điều còn thiếu                                                                                                                      |
| ---------------------------------- | -------------------------------------------------------------- | -------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `draft-agent-placebo-evaluation`   | “Skill giúp nhờ nội dung hay chỉ vì thêm context?”             | A1 → `draft-skill-scoring-method` → A2 | Run nguồn, một phép thử thực tế và editorial review. Không thêm waypoint sổ thử nghiệm DEMO làm nguồn nghiên cứu.                   |
| `draft-media-render-then-assemble` | “Từ hai cảnh có thông số rõ ràng đến bản nối cần kiểm tra gì?” | M1 → `draft-render-to-concat` → M2     | Radar provenance và kết quả render/concat. Hiện là tuyến đọc tài liệu mới; chưa phải hành trình Radar lịch sử hay pipeline đã chạy. |

Hai tuyến có hai finding mỗi tuyến; không thêm điểm thứ ba để khớp số anchor của prototype. Chưa gán hành tinh, vị trí hay đường camera. Các URL agent đã tồn tại được giữ; media chỉ được đề xuất URL sau review/dedupe corpus. Nội dung đủ nguồn cho một bản nháp không đồng nghĩa đủ điều kiện nhập một batch Radar lịch sử.
