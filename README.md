# MedTranslate — Ứng Dụng Dịch Ngôn Ngữ Chuẩn Y Khoa (iPhone & Android)

Ứng dụng Web di động (PWA) thiết kế đơn giản, chia đôi màn hình đối diện 180°, mỗi bên có **micro riêng** và **nút chọn ngôn ngữ riêng**, tích hợp **Gemini API** (nghe trực tiếp giọng nói đa phương thức) cho độ chính xác thuật ngữ y khoa cao nhất.

## Tính năng chính
- **Tương thích cả iPhone (iOS Safari) và Android (Chrome)**: Cài ra màn hình chính như app gốc, không cần Mac hay Xcode.
- **Giao diện chia đôi màn hình**:
  - Nửa trên xoay ngược 180° để đặt điện thoại giữa bàn khi bác sĩ và bệnh nhân giao tiếp đối diện.
  - Có nút bật/tắt xoay 180° ngay giữa màn hình để chuyển sang kiểu cùng chiều bất cứ lúc nào.
- **Mỗi bên có Micro riêng & Nút chọn ngôn ngữ riêng**: Hỗ trợ 18 ngôn ngữ phổ biến (Việt, Anh, Trung, Nhật, Hàn, Pháp, Đức, Tây Ban Nha, Nga, Thái, Khmer, Lào, Indonesia, Ả Rập, Bồ Đào Nha, Ý, Hindi).
- **Chế độ Chuẩn Y Khoa (mặc định BẬT)**:
  - Sử dụng chuẩn thuật ngữ WHO / ICD-10 / SNOMED-CT / Bộ Y tế, giữ nguyên tuyệt đối tên thuốc, liều lượng (`mg`, `mL`, `IU`), đường dùng và triệu chứng.
  - **Dịch ngược kiểm chứng (Back-Translation)** giúp người nói xác minh độ chính xác 100%.
  - **Gắn thẻ thuật ngữ y khoa** & cảnh báo tự động khi câu nói không rõ hoặc có liều thuốc cần kiểm tra lại.
  - **Mẫu câu y khoa nhanh** (Cấp cứu, Hỏi bệnh, Khám lâm sàng, Đơn thuốc) và **Lịch sử hội thoại**.

---

## 1. Chạy thử ngay trên máy tính Windows
Mở PowerShell tại thư mục dự án và chạy:
```powershell
powershell -ExecutionPolicy Bypass -File .\start-server.ps1
```
Sau đó mở trình duyệt vào: `http://localhost:8080`

---

## 2. Đưa lên mạng (HTTPS) để cài vào iPhone & Android
> **Quan trọng:** Cả iOS Safari và Android Chrome đều yêu cầu kết nối **HTTPS** mới cấp quyền truy cập Micro và cho phép cài thành PWA trên điện thoại.

Cách nhanh nhất (miễn phí, mất 30 giây, không cần cài thêm phần mềm):
1. Truy cập **https://app.netlify.com/drop** (hoặc **Cloudflare Pages** / **GitHub Pages**).
2. Kéo thả toàn bộ thư mục `medtranslate-pwa` vào trang web đó.
3. Nhận đường link `https://...` vừa tạo và mở trên điện thoại:
   - **iPhone (Safari):** Nhấn nút **Chia sẻ (Share)** → chọn **Thêm vào MH chính (Add to Home Screen)**.
   - **Android (Chrome):** Nhấn biểu tượng **⋮** → chọn **Cài đặt ứng dụng (Install app)**.

---

## 3. Cấu hình Gemini API Key
1. Lấy API Key miễn phí tại: **https://aistudio.google.com/apikey**
2. Mở app MedTranslate → nhấn biểu tượng **⚙️ Cài đặt** ở thanh giữa.
3. Dán API Key vào ô **Gemini API Key** → nhấn **Kiểm tra kết nối** → nhấn **Lưu cài đặt**.
4. API Key chỉ lưu cục bộ trong trình duyệt trên thiết bị của bạn.
