# BÀI LÀM – ĐÁNH GIÁ NĂNG LỰC FRONTEND (K24)

- **Mã đề:** 01
- **Họ tên:**
- **Lớp:**
- **Link repository:**
- **Hệ điều hành (Windows/macOS):**
- **Mã commit P2 đã nộp trước phút 90 (gõ `git log --oneline -1`):**
- **Phiên bản Node.js (gõ `node -v`):**

## 4.1. Giao diện danh sách sản phẩm

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục officemart_admin. Đánh dấu `[x]` vào các mục đã làm để tự kiểm tra.

- [x] 4.1.1. Bố cục trang
- [x] 4.1.2. Bảng sản phẩm
- [x] 4.1.3. Định dạng dữ liệu
- [x] 4.1.4. Hiển thị trên điện thoại

## 4.2. Thêm, sửa, xoá sản phẩm qua API

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục officemart_admin.

- [x] 4.2.1. Tải danh sách
- [x] 4.2.2. Form thêm sản phẩm
- [x] 4.2.3. Gửi form
- [x] 4.2.4. Sửa sản phẩm
- [x] 4.2.5. Xoá sản phẩm

## 4.3. Tìm kiếm, lọc và phân trang

> Pha 2 – mức AI-2 (được dùng AI, ghi nhật ký ở Mục 4.3.5).

> Mục 4.3.1 đến 4.3.3 và ý c của Mục 4.3.4 chấm trực tiếp trên mã nguồn.

- [x] 4.3.1. Tìm kiếm và lọc
- [x] 4.3.2. Phân trang
- [x] 4.3.3. Đồng bộ URL

### 4.3.4. Phản biện mã do AI sinh

#### a) Thao tác làm danh sách hiển thị sai

Các bước thao tác:

```text
1. Cho trang danh sách dùng hook trong src/ai/useProductSearch_ai.js, chạy API bằng npm run api:cham và giao diện bằng npm run dev, mở /products.
2. Gõ "ban" vào ô tìm kiếm, chờ khoảng nửa giây để request q=ban được gửi đi (API giữ request này 2,5 giây vì từ khoá bắt đầu bằng "ban").
3. Khi request đó còn đang chờ, xoá "ban" và gõ "chuot" (API trả request này sau 0,1 giây).
4. Chờ khoảng 3 giây và quan sát danh sách.
```

Kết quả hiển thị:

```text
Khoảng 1 giây sau khi gõ "chuot", danh sách hiện đúng 10 sản phẩm chuột. Thêm vài giây nữa, danh sách tự đổi thành các sản phẩm "Bàn làm việc ...", "Bàn phím ..." (kết quả của từ khoá "ban"), trong khi ô tìm kiếm vẫn ghi "chuot", URL vẫn là ?q=chuot và không có chữ đang tải.
```

Kết quả đúng:

```text
Ô tìm kiếm ghi "chuot" thì danh sách chỉ gồm các sản phẩm chuột và giữ nguyên như vậy.
```

#### b) Vì sao hook hiển thị sai

Hook không huỷ request cũ và cũng không kiểm tra phản hồi có còn khớp với từ khoá hiện tại hay không. Request "ban" gửi trước nhưng về sau (2,5 giây) so với request "chuot" (0,1 giây), nên lệnh `setData` của request cũ chạy sau cùng và ghi đè kết quả đúng. Ngoài ra `setLoading(false)` của request nào xong trước cũng tắt trạng thái đang tải, dù request mới hơn vẫn chưa xong.

#### c) Hook đã sửa

> Chấm trực tiếp trên file src/hooks/useProductSearch.js và trang danh sách.

Hook đã sửa nằm trong `src/hooks/useProductSearch.js` và được `src/pages/ProductListPage.jsx` sử dụng. Mỗi lần tham số đổi, hàm dọn dẹp của `useEffect` gọi `AbortController.abort()` để huỷ request cũ (request bị huỷ không bị coi là lỗi). Kết quả được lưu kèm bộ tham số đã gửi đi, và trang chỉ hiển thị kết quả khi bộ tham số đó trùng với tham số hiện tại, nên phản hồi đến muộn không thể ghi đè danh sách. Chạy lại đúng các bước ở ý a với `npm run api:cham`: danh sách luôn giữ kết quả của "chuot", request "ban" bị huỷ.

### 4.3.5. Nhật ký dùng AI (giữ – sửa – loại bỏ)

> Ghi ít nhất 2 lần dùng AI có ảnh hưởng đến mã nộp. Không dùng AI trong Pha 2 thì xoá bảng và ghi "Không sử dụng AI trong Pha 2".

| Lần | Câu lệnh chính gửi cho AI | Đoạn mã hoặc ý AI đưa ra (file) | Quyết định (giữ/sửa/loại bỏ) | Lý do | Bằng chứng kiểm chứng (chạy thử gì, kết quả) |
|---|---|---|---|---|---|
| 1 | Yêu cầu Mục 4.3.1 đến 4.3.3: tìm kiếm debounce 400 ms, lọc danh mục và trạng thái, phân trang 10 dòng, đồng bộ URL; làm tiếp vào dự án | `src/pages/ProductListPage.jsx`, `src/components/Pagination.jsx`, `src/hooks/useProductSearch.js` | Sửa | Bản đầu có 2 lỗi: thứ tự tham số trên URL ra `category=mouse&status=active&q=chuot`, khác ví dụ của đề (`q` đứng đầu); và ô danh mục trống khi mở thẳng URL có `category=` vì danh mục chưa tải xong. Đã sửa: cố định thứ tự `q, category, status, page` và thêm option tạm cho giá trị đang lọc | Chạy 9 kịch bản trên API thật (`npm run api`): mở trang thấy "1 / 12" và nút trước bị khoá; trang cuối khoá nút sau; `page=999` tự về 12, `page=-3` và `page=abc` về 1; gõ "ban" chỉ gửi đúng 1 request `q=ban`; lọc và tìm kiếm cập nhật URL; Back/Forward khôi phục đúng ô tìm kiếm, ô lọc, danh sách. Sau khi sửa cả 9 kịch bản đạt |
| 2 | Hook `useProductSearch` do AI sinh theo đề ("tải danh sách sản phẩm theo từ khoá, danh mục, trạng thái và trang") | `src/ai/useProductSearch_ai.js` (không sửa file này) | Loại bỏ (không dùng cho trang, viết lại thành `src/hooks/useProductSearch.js`) | Hook không huỷ request cũ, không kiểm tra phản hồi còn khớp tham số, và `setLoading(false)` của request nào xong trước cũng tắt loading. Bản mới dùng AbortController và gắn kết quả với bộ tham số đã gửi | Chạy `npm run api:cham`, gõ "ban" rồi đổi nhanh sang "chuot": hook AI hiện chuột đúng rồi bị ghi đè bằng "Bàn ..." sau khoảng 2,5 giây; hook mới giữ đúng chuột, log của API ghi request `q=ban` bị huỷ |
| 3 | Ô tìm kiếm phải debounce 400 ms nhưng vẫn khớp URL khi bấm Back/Forward | Ý trong `src/pages/ProductListPage.jsx`: ghi từ khoá lên URL sau 400 ms, nhớ giá trị đã ghi (`lastWrittenQ`) để chỉ cập nhật lại ô nhập khi URL đổi từ bên ngoài | Giữ | Nếu cập nhật ô nhập mỗi khi URL đổi thì ô sẽ xoá khoảng trắng người dùng đang gõ; nhớ giá trị đã ghi giúp tránh điều đó mà Back/Forward vẫn đồng bộ | Gõ "ban" cách nhau 50 ms chỉ gửi 1 request; bấm Back thì ô tìm kiếm về rỗng, bấm Forward thì ô hiện lại "chuot" cùng các ô lọc |

## Ghi chú (không tính điểm)

- Từ khoá chỉ có khoảng trắng: bị cắt khoảng trắng, coi như không có từ khoá, không gọi API với `q` và không ghi `q` lên URL.
- `page=-3`, `page=abc`, `page=2.5`: coi là trang 1 và URL được sửa lại cho khớp.
- `page=999` (vượt quá số trang): tự chuyển về trang cuối sau khi API trả `total`. Nếu không có kết quả nào thì về trang 1.
- `status=xyz` (giá trị lạ): coi như "Tất cả" và xoá khỏi URL.
- Không có kết quả: hiện empty-state và ẩn phân trang.
- Xoá dòng duy nhất của trang cuối: tự lùi về trang trước. Xoá dòng khác: danh sách được tải lại ngầm để vẫn đủ 10 dòng.
- Gõ nhanh nhiều ký tự: chỉ gửi một request sau khi ngừng gõ 400 ms; request cũ còn đang chờ thì bị huỷ.
