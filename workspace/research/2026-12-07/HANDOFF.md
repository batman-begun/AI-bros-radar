# Research handoff riêng · 2026-12-07 ICT

## Assignment và kết quả

Theo yêu cầu nghiên cứu song song với sửa CI PR #3: rà nguồn Radar gốc và chuẩn bị nội dung agent/media. Tài liệu này là live assignment cho nhánh research, cập nhật cùng commit với deliverables; không cập nhật `state/STATUS.md` của agent cha.

**Đã hoàn tất phần có thể kiểm tra:** inventory/gaps; đọc sáu endpoint nguồn chính chủ; batch bốn finding và hai quan hệ biên tập có căn cứ; hai tuyến đọc nháp. **Chưa hoàn tất đối soát lịch sử:** không lấy được 10 bản ghi Drive hoặc digest `NOT_LOGGED`, nên chưa có run identity/timestamp/occurrence nào được xác minh. Không gọi batch này là research-backed Radar import đã xong.

- [Inventory, phạm vi tìm kiếm và checklist tiếp nhận nguồn](../../../knowledge/research/2026-12-07-radar-inventory.md).
- [Batch agent/media](../../../knowledge/research/2026-12-07-agent-media-draft.md): hai ID/URL agent hiện hữu, hai ứng viên media mới; claim/why/sources/history/experiment riêng cho từng finding; bảng endpoints/type/reason/limits và hai journey nháp.
- [Source checks](source-checks.json): URL gốc/đích, thời điểm kiểm tra, SHA-256 toàn response, trích đoạn ngắn, issue ID/timestamp và revision README; bốn provenance records dùng `null` cho lịch sử Radar chưa biết.

Không có cầu nối agent–media. Quan hệ agent là đề xuất áp dụng phương pháp chấm, không phải xác minh hiệu quả skill. Quan hệ Remotion → FFmpeg là workflow đề xuất có điều kiện tương thích stream; chưa được thử tích hợp. Có lưu cảnh báo về số đếm không nhất quán trong issue #640.

## Branch và tích hợp

Branch được công cụ chuẩn bị: `t3/radar-source-research`; base khi bắt đầu `51efa257fe65abfbca1d72fcf58c7bdc68ccedeb` trên nhánh prototype. Commit research chỉ thêm tài liệu dưới `knowledge/research/` và `workspace/research/`, không phụ thuộc API/data schema của prototype. Có thể cherry-pick riêng commit research sang base mà lead chọn.

Bàn giao bằng commit, theo lựa chọn được assignment cho phép khi thiếu nguồn gốc. Không mở PR riêng từ base prototype để tránh đưa các commit code chưa được CI chấp nhận vào một PR tài liệu. Không sửa/push PR #3. Lead quyết định PR tài liệu hoặc cherry-pick sau khi xem kết quả. Không có nội dung corpus nào được đưa vào sản phẩm.

## Verification thực hiện

- HTTP GET bằng Python `urllib` tới issue API, README pin commit và bốn trang docs: cả sáu trả 200. SHA-256 kiểm tra lại từ response bytes; mọi trích đoạn lưu khớp chính xác với text sau chuẩn hóa. Metadata thời điểm đọc có UTC offset; ngày nguồn được tạo và ngày kiểm tra tách riêng.
- Kiểm tra JSON bằng Python: 6 source IDs và 4 finding IDs duy nhất; đủ tham chiếu sources; hai quan hệ có endpoint hợp lệ/type/reason/status; mọi trường run chưa biết vẫn `null`; `reproduced = false`, không có experiment results, `runtime_imported = false`.
- Kiểm tra link file tương đối trong các Markdown research; kiểm tra phạm vi file chỉ ở hai thư mục research; kiểm tra staged diff bằng `git diff --cached --check`.
- Không chạy build/browser/model benchmark/render/concat: thay đổi chỉ là tài liệu và working record, không tác động runtime. Không có ảnh/video mới hoặc kết quả thực nghiệm. Không xác nhận CI/visual acceptance của PR #3, không deploy.

Chỉ commit metadata/trích đoạn công khai và ghi chú an toàn; không có bản raw Drive, credentials hay danh sách tài liệu cá nhân. Hash của trang live không phải lời hứa tái dựng được snapshot đầy đủ: response body chỉ được giữ tạm local, trích đoạn và metadata là phần được version hóa.

## Blocker và Next theo assignment

Thiếu manifest/export hoặc kênh đọc 10 bản ghi gốc: file/report IDs, timestamps/timezone, URLs và nội dung; thiếu bản digest 12-04 và ngữ nghĩa logging. Phiên không có Drive connector, cũng chưa tìm thấy URL cụ thể để truy cập. Tìm được repo/docs công khai không giải quyết khoảng trống này.

Khi có nguồn: bắt đầu tại checklist inventory, đối soát từng run (giữ riêng hai run 10-31), nối occurrences vào finding đã dedupe và review lại các quan hệ. Trước đó, batch hiện tại chỉ sẵn sàng để lead review biên tập. Import hoặc code mới dựa vào prototype tiếp tục chờ điều kiện CI/review của nhánh cha và assignment tiếp theo; không tự mở rộng scope.

## Tích hợp để review · 2026-12-09 ICT

Agent cha cherry-pick riêng commit `8d67ba1` lên `docs/radar-agent-media-review`, base main `e437942` sau khi owner merge PR #6. [Live assignment](../../../state/STATUS.md) và [knowledge index](../../../knowledge/INDEX.md) cùng trỏ tới batch này. Đây là PR tài liệu, chưa đưa finding hay run vào sản phẩm; dữ liệu và thời điểm đọc nguồn của phiên 12-07 được giữ nguyên.

Kiểm tra tích hợp: JSON parse, ID/tham chiếu và các trường provenance còn thiếu; link file tương đối; định dạng; build và kiểm tra artifact không chứa bản nháp/source-checks. Các kiểm tra này xác minh cấu trúc bàn giao, không tái đọc hay tái tạo response/hash của phiên 12-07. CI của main đã qua baseline browser nhưng journey còn đang chạy khi tích hợp; kết quả hosted cuối cùng và đối soát bản gốc vẫn là bước tiếp theo.
