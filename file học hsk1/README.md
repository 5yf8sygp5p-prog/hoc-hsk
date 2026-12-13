# Học HSK 1 — Power of Four (3D Battle & Shadowing)

👉 **Link trải nghiệm trực tuyến (Live Web App):** https://hoc-hsk.5yf8sygp5p.workers.dev

---

Web app học trọn bộ **150 từ vựng chuẩn HSK 1 (15 bài)** kết hợp **Lộ trình từng ngày**, **Shadowing luyện nghe & ghi âm**, **★ Mục của tôi (Sổ tay đánh dấu từ & câu khó)** và **Thi đấu 3D** cùng 4 nhân vật Power of Four (`Blossom`, `Bubbles`, `Bliss`, `Buttercup`).

## Tính năng nổi bật
- **Chuyển đổi ngôn ngữ 100% trong Cài đặt (`Việt – Trung` / `English – Chinese`)**: Toàn bộ giao diện, 150 từ vựng, câu ví dụ, 15 bài ngữ pháp & hội thoại mẫu, bài luyện tập, Shadowing và màn hình thi đấu 3D tự động chuyển hoàn toàn sang Tiếng Anh hoặc Tiếng Việt (không pha trộn ngôn ngữ).
- **Tùy chỉnh giọng đọc tiếng Trung (Nam / Nữ) truyền cảm**: Tích hợp trong mục **Cài đặt**, hỗ trợ chọn **Giọng Nữ** hoặc **Giọng Nam** chuẩn Bắc Kinh có ngữ điệu nhấn nhá tự nhiên, chỉnh tốc độ đọc (`0.8x / 0.9x / 1.05x`) và nghe thử trực tiếp.
- **★ Mục của tôi**: Nút đánh dấu `★` xuất hiện trên tất cả từ vựng ở Lộ trình học, Khám phá HSK 1, Flashcard, Trắc nghiệm, Nối từ, Shadowing và ngay trong trận đấu 3D để lưu nhanh & vào ôn tập dễ dàng.
- **Thi đấu 3D mượt mà & tự động phát nhạc**:
  - Nhạc nền chiến đấu tự động bật ngay khi bước vào trận đấu (kèm nút tắt/bật gọn ở góc dưới phải).
  - Nhân vật chuyển động mượt, có hiệu ứng **nháy mắt tự nhiên**, **nháy mắt ra chiêu đặc trưng** của từng nhân vật và hiệu ứng hạ gục **"chết sao sao" (K.O. ★)** nổ tung mưa sao 3D kèm vòng sao choáng quanh đầu.
- **Đăng nhập & Đồng bộ tài khoản thật**: Hỗ trợ đăng ký / đăng nhập tài khoản có mật khẩu lưu riêng tiến độ & danh sách `★`, kết hợp đăng nhập OAuth Google / Facebook (Firebase Auth) và xuất/nhập file sao lưu `.json`.

- **Cài như app (PWA)**: Bấm “Thêm vào màn hình chính” trên điện thoại (hoặc “Cài đặt ứng dụng” trên Chrome/Edge). Link gửi qua Zalo/Messenger có ảnh xem trước đẹp.
- **Bảng Pinyin tương tác**: 21 thanh mẫu, 36 vận mẫu, 4 thanh điệu — bấm để nghe, kèm ví dụ & giải thích khẩu hình (Việt/Anh).
- **Bảng xếp hạng thật & Đấu với bạn 1–1 (Firestore)**: ELO/số trận thắng cập nhật theo thời gian thực; tạo phòng bằng mã 6 ký tự rồi đấu cùng bộ 15 câu hỏi, đồng bộ HP và đòn đánh 3D.
- **Giao diện điện thoại**: thanh điều hướng dưới đáy, khung câu hỏi không che nhân vật.

## Bật tính năng online (Firebase)
1. Tạo project tại <https://console.firebase.google.com> → thêm **Web app** → copy `apiKey`, `authDomain`, `projectId`, `appId`.
2. Bật **Authentication → Sign-in method → Anonymous** (và Google/Facebook nếu muốn).
3. Tạo **Firestore Database**, rồi dán nội dung [`firestore.rules`](firestore.rules) vào tab **Rules** → Publish.
4. Cấu hình một trong hai cách:
   - Tạo file `.env` với `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_APP_ID` (khi deploy, thêm các biến này vào Cloudflare → Settings → Variables); hoặc
   - Mở “Đấu với bạn” trong app và dán cấu hình Firebase (lưu trên trình duyệt).

## Chạy dự án trên máy
```bash
npm install
npm run dev
```

## Build production
```bash
npm run build
```
