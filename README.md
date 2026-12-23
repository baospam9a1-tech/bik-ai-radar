# BIK AI Radar

Trang tổng hợp tính năng AI mới mỗi ngày: ảnh và video thật, so sánh model, cách creator đang dùng, cách áp dụng vào công việc.

## Dùng
Mở trang web. Muốn chạy trên máy: `python -m http.server -d docs 8791` rồi mở http://127.0.0.1:8791

## Hoạt động
`radar/collect.py` (Python thuần, không cần cài thêm) đọc các nguồn trong `radar/sources.json`, loại trùng, lấy ảnh và video, phân loại rồi ghi vào `docs/data`. GitHub Actions chạy 2 lần mỗi ngày (khoảng 07:17 và 18:17 giờ Việt Nam, có thể trễ) và đăng lên GitHub Pages.

| File | Nội dung |
|---|---|
| `docs/data/feed.json` | Tin máy tự gom, giữ 180 ngày. Không sửa tay |
| `docs/data/status.json` | Trạng thái nguồn, lịch sử chạy. Không sửa tay |
| `docs/data/curated.json` | Bài phân tích và case creator, viết tay |
| `docs/data/guides.json` | Hướng dẫn từng bước cho mỗi bài phân tích |
| `docs/data/hubs.json` | 4 nền tảng chính: phân tích, công cụ, giá, link hướng dẫn |
| `docs/data/free.json` | Tủ đồ nghề miễn phí: mức miễn phí, quyền thương mại, nguồn, ngày kiểm |
| `docs/data/academy.json` | Academy: bài học cho người mới, cách viết lời nhắc |
| `docs/data/compare.json` | Bảng so sánh model |
| `docs/data/workflows.json` | Thư viện workflow |

## Thêm nguồn
Thêm một dòng vào `radar/sources.json`. `type`: `rss`, `youtube` (`url` là mã kênh UC...), `github` (`url` là owner/repo), `html` (kèm `link` là mẫu đường dẫn bài viết). Tạm tắt: `"enabled": false`.

## Chi phí và giới hạn
- 0 đồng: repo công khai dùng GitHub Actions và Pages miễn phí. Không có khoá API, không gọi AI.
- Tin tự gom không có bài phân tích tiếng Việt. Muốn có thì nhờ Claude Code viết vào `curated.json`.
- Chưa tự gom được: X, Midjourney, Kling (web), Reddit, blog Magnific. Dán link ở trang Kho đã lưu.
- YouTube hay trả lỗi 503 tạm thời, lần chạy sau tự thử lại.
- GitHub tắt lịch chạy nếu repo không có hoạt động 60 ngày. Lần chạy nào có tin mới cũng tạo commit nên bình thường không bị.
- Kho đã lưu nằm trong trình duyệt, không đồng bộ giữa các máy.

## Kiểm thử
`python -m unittest discover -s tests`

Ảnh, video và bài viết gốc thuộc về tác giả của chúng. Trang này chỉ nhúng và dẫn link.
