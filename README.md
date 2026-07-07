# Chinese-Learn

Chinese-Learn là ứng dụng web học từ vựng tiếng Trung (Flashcards) kết hợp luyện viết chữ Hán và ôn tập (Quiz) thông minh. Ứng dụng được tối ưu hóa cho trải nghiệm trên thiết bị di động và máy tính bảng, sử dụng bộ thư viện UI Mantine hiện đại kết hợp với cơ chế vuốt cử chỉ trực quan.

## Công nghệ sử dụng

- **Framework**: Next.js 16 (App Router) với Webpack.
- **UI/UX**: Mantine 9 + Motion 12 (import từ `motion/react`) cho hiệu ứng chuyển động mượt mà.
- **Database**: PostgreSQL (Supabase) + Prisma ORM.
- **Authentication**: NextAuth.js v5 (Auth.js) bảo mật.
- **State Management**: Zustand 5 + TanStack Query 5.
- **Chinese Writing**: `hanzi-writer` + `hanzi-writer-data` phục vụ tính năng tập viết chữ Hán.
- **Date Utility**: Day.js.

---

## Các tính năng nổi bật

### 1. Học từ vựng thông minh (Study Session)

- **Cử chỉ vuốt (Swipe Gesture)**: Không dùng nút nhấn tĩnh. Người học vuốt thẻ sang trái để đánh dấu **Chưa thuộc** hoặc sang phải để đánh dấu **Đã thuộc**.
- **Giới hạn học từ mới hàng ngày**: Người dùng có thể cấu hình giới hạn từ mới học mỗi ngày (mặc định 20 từ). Khi đạt giới hạn, hệ thống sẽ đề xuất quay lại trang chủ hoặc ôn tập ngay các từ vừa học. Option "Học" sẽ tạm khóa cho đến ngày tiếp theo.
- **Spaced Repetition (SM-2)**: Chu kỳ ôn tập tự động tính toán dựa trên kết quả vuốt thẻ để tối ưu hóa khả năng ghi nhớ dài hạn.

### 2. Luyện viết & Tập viết tay (Writing Practice)

- **Tập viết tay & Gõ phím**: Hỗ trợ vẽ nét chữ Hán trực quan (Handwrite) hoặc gõ bính âm để nhập chữ Hán (Type).
- **Giới hạn viết độc lập**: Giới hạn số lượng Hán tự mới được luyện viết mỗi ngày (tính riêng biệt với giới hạn học từ vựng).
- **Tự động chuyển chế độ Ôn tập**:
  - Khi chưa đạt giới hạn: Luyện tập viết **các từ mới hoàn toàn**.
  - Khi đã đạt giới hạn: Tự động đổi sang chế độ **"Ôn viết"** và **"Ôn tập viết"** để luyện viết lại các từ đã từng thực hành trước đó.

### 3. Trắc nghiệm ôn tập (Practice Quiz)

- Hệ thống tự động tạo câu hỏi trắc nghiệm **chỉ từ các từ vựng người dùng đã từng học**.
- Hỗ trợ chọn số lượng câu hỏi và làm Quiz tổng hợp chéo các bộ từ vựng (`/practice/today`).
- Việc làm trắc nghiệm ôn tập hoàn toàn không ảnh hưởng đến chu kỳ Spaced Repetition của từ vựng.

### 4. Tra từ điển Inline (Dictionary Search)

- Tra từ vựng trực tiếp trên ô tìm kiếm nhanh.
- Chi tiết nghĩa, bính âm, câu ví dụ và ghi chú hiển thị dạng mở rộng ngay tại chỗ (Inline Collapse) không gây che khuất màn hình hay chuyển trang.

---

## Hướng dẫn cài đặt & Chạy local

1. **Cài đặt dependencies**:

   ```bash
   npm install
   ```

2. **Cấu hình môi trường**: Tạo file `.env` ở thư mục gốc và điền các tham số:

   ```env
   DATABASE_URL="postgresql://username:password@host:port/database?schema=chinese_learn"
   DIRECT_URL="postgresql://username:password@host:port/database?schema=chinese_learn"
   AUTH_SECRET="your-next-auth-random-secret-key"
   ```

3. **Cập nhật database & Sinh mã Prisma Client**:

   ```bash
   npx prisma db push
   npx prisma generate
   ```

4. **Đổ dữ liệu mẫu (Seed)**:

   ```bash
   npm run seed
   ```

5. **Chạy server local**:

   ```bash
   npm run dev
   ```

   Mở <http://localhost:3000> trên trình duyệt để trải nghiệm.

---