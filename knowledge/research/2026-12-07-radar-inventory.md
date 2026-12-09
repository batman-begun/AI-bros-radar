# Đối soát nguồn Radar · 2026-12-07 ICT

> **Cập nhật 2026-12-09:** Phần dưới đây giữ nguyên kết quả khảo sát trước khi có Drive connector. Owner sau đó cung cấp thư mục gốc; đã đọc và đối soát 10 báo cáo, giữ hai run 31/10 tách biệt, và xác nhận một occurrence cho mỗi finding agent. Xem [reconciliation mới](../../workspace/research/2026-12-09/RADAR-RECONCILIATION.md) và [trạng thái batch](2026-12-07-agent-media-draft.md). Digest 04/12 vẫn `NOT_LOGGED`; hai finding media không có lịch sử Radar xác nhận.

Kết quả: **chưa lấy được bản ghi Radar gốc**. Đây là inventory và khoảng trống provenance, không phải corpus đã đối soát. Batch [agent/media](2026-12-07-agent-media-draft.md) chỉ là nháp biên tập dựa trên nguồn công khai được đọc lại. Không có run nào được nhập vào sản phẩm.

## Những gì thực sự biết

Nguồn mô tả lịch sử duy nhất tìm thấy trong repo là [intent/CONTEXT.md](../../intent/CONTEXT.md), đã có từ commit `ad5400fa326c810ce5648d77481050ff1fda3e2d` (2026-12-05 ICT). Đây là lời mô tả của handoff, không phải bản xuất Drive hoặc danh mục từng run.

| Đối tượng được handoff nhắc đến | Thông tin có                                                                                      | Thông tin chưa có                                                                  |
| ------------------------------- | ------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Nhóm bản ghi Drive              | 10 bản ghi trong khoảng 2026-10-31–2026-11-20                                                     | ID, URL, tiêu đề và nội dung của cả 10; danh sách ngày riêng của 8 bản ngoài 10-31 |
| Hai bản ghi ngày 2026-10-31     | Hai thời điểm khác nhau theo assignment; phải giữ hai run                                         | Cả hai timestamp gốc, timezone, report/run ID, Drive ID; chưa biết thứ tự          |
| Digest 2026-12-04               | Handoff ghi `NOT_LOGGED`                                                                          | Bản digest, timestamp, ID, URL, ý nghĩa vận hành chính xác của trạng thái          |
| Hai entry agent đang có         | Slug, claim, nguồn và ngày `checked: 2026-12-05` trong [entries.json](../../content/entries.json) | Run gốc nào chứa từng finding; có xuất hiện lặp lại hay không                      |
| Nội dung media của prototype    | Bốn fixture đều mang ID `demo-*`; ba fixture thuộc tuyến media                                    | Không có nguồn lịch sử đi kèm; không dùng chúng làm bằng chứng Radar               |

`NOT_LOGGED` được giữ nguyên như thông tin handoff. Chưa coi digest là run thứ 11, cũng chưa coi nó thuộc 10 bản ghi trên. Không tạo ID/timestamp giả để lấp bảng.

## Đã tìm ở đâu

Thực hiện trong phiên 2026-12-07, khoảng 15:15–15:20 UTC (22:15–22:20 ICT). Các kết quả dưới đây chỉ áp dụng cho phạm vi được ghi, không chứng minh dữ liệu không tồn tại ở nơi khác.

| Nơi / cách tìm                                                                                                                         | Kết quả và giới hạn                                                                                                                                                                                               |
| -------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- | ----- | ---------------------------------------------------------------------------------------------------------------------- |
| Checkout hiện tại, `rg --files` và `rg -n -i` với `drive.google`, `docs.google`, các ngày mốc, `NOT_LOGGED`, `TopGit`, `AAIF`, `Radar` | Chỉ có mô tả tổng hợp trong CONTEXT và định hướng/handoff. Không có URL Drive, report ID, export hay raw corpus. Các URL nội dung thật là issue Agent Skills và promptfoo.                                        |
| Git: `git ls-tree -r ad5400f`; tên file qua `git log --all --name-only`; lịch sử các đường dẫn intent/content/knowledge/workspace      | Tree ban đầu chỉ có canon/handoff/reference; không thấy tên file corpus trong các ref local đang có. Không fetch thêm nhánh, không tìm dangling objects.                                                          |
| Checkout chính `/Users/batman/AI-bros-radar`, xác định qua `git worktree list --porcelain`                                             | Danh sách file gồm cùng corpus hai seed và demo; không có bản xuất Radar. Chỉ đọc, không sửa checkout của agent cha.                                                                                              |
| Công cụ/kết nối được phiên cung cấp                                                                                                    | Có T3/GitHub workflow và terminal; không có Drive connector hay công cụ tìm kiếm Drive. Không có folder/file URL để thử một bản ghi cụ thể. Chưa thực hiện được truy vấn Drive có xác thực.                       |
| T3 search trong project: `TopGit`, `NOT_LOGGED`, `Radar`                                                                               | Hai truy vấn đầu không có kết quả; `Radar` trả bốn thread dự án. Đã đọc các message hiển thị của cả bốn; không tìm thấy ID/URL/nội dung báo cáo gốc. Search không bảo đảm đầy đủ; không quét database/log nội bộ. |
| Spotlight theo tên `*TopGit*`, `*AAIF*`, `*Radar*` trong `/Users/batman/Documents`, `/Users/batman/Downloads`, `/Users/batman/Desktop` | Không có kết quả. Kiểm tra thêm tên con trực tiếp với `topgit                                                                                                                                                     | aaif | radar | ai[ _-]?bros` cũng không có. Không đọc nội dung các tài liệu không liên quan; Spotlight có thể bỏ sót file chưa index. |
| `/Users/batman/Library/CloudStorage`                                                                                                   | Chỉ kiểm tra tên thư mục mount `GoogleDrive*`: không có. Không tìm nội dung các cloud store khác.                                                                                                                 |

Các thread đã đọc: [Build Mobile Probe Chamber](t3-thread://v2/794368bb-7d2f-42ed-90e5-02d420a4c0e0/56bba28b-3e30-4e3a-a632-d2d99bfc3d56), [R-002](t3-thread://v2/794368bb-7d2f-42ed-90e5-02d420a4c0e0/59edbd6d-1d2b-4a57-91e9-76b247a319e4), [R-003 | sync-consolidate](t3-thread://v2/794368bb-7d2f-42ed-90e5-02d420a4c0e0/a1e5b69f-fef6-4c02-8912-1e6bd6d99486), [Continue Work With New Guidance](t3-thread://v2/794368bb-7d2f-42ed-90e5-02d420a4c0e0/d8f344b4-1c12-451e-8dc5-010ca58acd3c). Đây là ngữ cảnh bàn giao, không thay thế nguồn Radar.

## Checklist tiếp nhận bản gốc

- [ ] Nhận một manifest/export của 10 bản ghi cùng digest 12-04: Drive file ID, URL gốc, report/run ID nếu có, tiêu đề, nội dung đọc được. Không cần credentials trong Git.
- [ ] Giữ nguyên chuỗi report timestamp và timezone từ nguồn; lưu UTC chuẩn hóa thành trường riêng. File `createdTime`/`modifiedTime` của Drive không thay cho thời điểm chạy báo cáo.
- [ ] Đối soát hai bản 10-31 bằng ID và timestamp riêng. Khi chưa rõ timezone/thời điểm, giữ trạng thái thiếu thay vì chọn nửa đêm hoặc gộp theo ngày.
- [ ] Ghi checksum của bản xuất, thời điểm nhận/đọc, và locator của mỗi claim (heading/đoạn/trang). Bản raw private để ngoài public runtime; chỉ commit phần an toàn đã lọc.
- [ ] Tách `source_checked_at` (đọc nguồn công khai), `report_timestamp_original` (Radar run), `source_published_at`, lịch sử sửa finding và thời điểm tiếp nhận bản xuất.
- [ ] Dedupe finding theo mệnh đề và ngữ cảnh, không chỉ theo URL/tool. Một URL có thể có nhiều claim; hai run cùng ngày vẫn có hai identity. Nối occurrence bằng `(run ID, finding ID, source locator)` và giữ văn bản claim gốc để giải thích việc hợp nhất.
- [ ] So sánh claim trong report với bản nguồn tại thời điểm đó nếu có revision/archive. Một trang live đọc ngày 12-07 không chứng minh nó từng nói vậy trong tháng 10/11.
- [ ] Giữ `NOT_LOGGED` của digest; chỉ thay trạng thái sau khi có bằng chứng về việc ghi log. Không tự sửa lịch sử vì đã tìm được nguồn công khai.
- [ ] Review quan hệ theo endpoints/type/reason và nguồn hỗ trợ; để finding đứng riêng nếu thiếu căn cứ. Review riêng nội dung trước mọi import/publication.

Ở thời điểm snapshot 07/12, `radar_run_id`, `radar_report_timestamp`, `radar_source_url` và `run_occurrences` của cả bốn finding nháp đều **chưa biết**. Bản reconciliation ngày 09/12 đã xác nhận occurrence cho hai finding agent; hai finding media vẫn không có occurrence trong 10 report và có membership ngoài phạm vi đó là chưa biết. Trong working record, `null` là chưa đối soát; mảng occurrence rỗng nghĩa là không tìm thấy trong tập report đã rà soát, không chứng minh finding chưa từng xuất hiện ở nơi khác.

## Phần đã kiểm tra được

Sáu endpoint nguồn chính chủ trả HTTP 200. [Source checks](../../workspace/research/2026-12-07/source-checks.json) giữ URL đã yêu cầu/đích, thời điểm đọc UTC, SHA-256 response body, trích đoạn và locator. README promptfoo được pin commit; các trang docs live còn lại chỉ có snapshot trích đoạn/hash tại thời điểm đọc. Không có model eval, render video hay thử concat nào được chạy.

Issue #640 có `created_at = 2026-11-01T05:16:32Z`, khác ngày kiểm tra nguồn. Chưa có căn cứ gắn issue này vào bất kỳ run nào, đặc biệt không tự gắn vào 10-31. Đọc được issue/repo công khai không xác minh lịch sử Radar.
