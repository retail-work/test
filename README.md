# Shopify Theme Frontend Test

Repository này là bài test kỹ thuật dành cho ứng viên **Shopify / Frontend Developer**, được xây dựng trên nền tảng Shopify Dawn theme.

---

## 1. Nội dung bài test

Ứng viên kiểm tra và hoàn thiện 3 hạng mục trên trang chi tiết sản phẩm ([`templates/product.json`](templates/product.json)):

1. **Complementary Products**
   - File liên quan: [`sections/complementary-products.liquid`](sections/complementary-products.liquid)
   - Yêu cầu: Kiểm tra, hoàn thiện hiển thị và trải nghiệm người dùng (responsive desktop/mobile) cho khu vực sản phẩm gợi ý đi kèm (`Style with`).

2. **Grid thành Scroll**
   - File liên quan: [`sections/featured-vender.liquid`](sections/featured-vender.liquid), [`sections/featured-collection.liquid`](sections/featured-collection.liquid), [`sections/complementary-products.liquid`](sections/complementary-products.liquid)
   - Yêu cầu: Chuyển đổi hiển thị danh sách sản phẩm từ dạng Grid sang dạng Scroll ngang (Slider / Horizontal Scroll) mượt mà trên các breakpoint theo yêu cầu.

3. **Hình Brands - Description**
   - File liên quan: [`sections/featured-vender.liquid`](sections/featured-vender.liquid)
   - Yêu cầu: Hiển thị & tối ưu thẻ Cover của Brand (ảnh `vendor_collection.featured_image` + mô tả `vendor_collection.description`) đi kèm danh sách sản phẩm cùng Brand/Vendor.

---

## 2. Yêu cầu môi trường

- **Node.js** (khuyến nghị bản LTS)
- **Shopify CLI** (`@shopify/cli`)
  ```bash
  npm install -g @shopify/cli @shopify/theme
  ```
- **Tài khoản Shopify Partners** (miễn phí tại [partners.shopify.com](https://partners.shopify.com/)) để tạo **Development Store** riêng cho việc chạy và test giao diện.

---

## 3. Hướng dẫn chạy project (Local Development)

1. **Tạo Development Store**:
   - Đăng nhập [Shopify Partners](https://partners.shopify.com/) → **Stores** → **Add store** → chọn **Create development store** (chọn mục đích *Build for a client* hoặc *Test and build*).
2. **Chạy server phát triển với Shopify CLI**:
   Mở terminal tại thư mục gốc của project và chạy:
   ```bash
   shopify theme dev --store <ten-store-cua-ban>.myshopify.com
   ```
3. **Xem giao diện**:
   - Mở đường dẫn preview local (mặc định `http://127.0.0.1:9292`) hoặc link Theme Editor mà Shopify CLI hiển thị trong terminal.

---

## 4. Hướng dẫn tạo dữ liệu giả (Fake Data) trên Dev Store

Vì repo đã lược bỏ toàn bộ dữ liệu kết nối với store production, bạn hãy tạo nhanh dữ liệu mẫu trong Shopify Admin của Dev Store để test đầy đủ 3 phần:

### A. Fake data cho `Hình Brands - Description` & `Grid thành Scroll`
Section `sections/featured-vender.liquid` hoạt động theo cơ chế map `product.vendor | handleize` sang **Collection** có handle tương ứng (`collections[vendor_handle]`).

1. Trong Shopify Admin → **Products → Collections → Create collection**:
   - **Title:** Ví dụ `Demo Brand` (Shopify tự tạo handle là `demo-brand`).
   - **Image:** Upload 1 ảnh bất kỳ làm **Collection image** (sẽ hiển thị làm hình Brand).
   - **Description:** Nhập vài dòng giới thiệu ngắn (sẽ hiển thị phần description trên ảnh Brand).
2. Trong **Products → Add product**, tạo **6–10 sản phẩm mẫu**:
   - Đặt **Vendor** là `Demo Brand` (khớp với tên Collection vừa tạo).
   - Upload ảnh sản phẩm, đặt giá và trạng thái **Active**.
   - Gán tất cả sản phẩm này vào collection `Demo Brand`.

### B. Fake data cho `Complementary Products`
Section `sections/complementary-products.liquid` đọc danh sách sản phẩm đi kèm từ một trong các nguồn metafield (và chỉ hiển thị khi có **từ 2 sản phẩm trở lên**):
- `product.metafields['shopify--discovery--product_recommendation']['complementary_products'].value`
- `product.metafields.shopify.recommendations.complementary_products.value`
- `product.metafields.custom.complementary_products.value`

Bạn có thể chọn **1 trong 2 cách** sau để tạo dữ liệu mẫu:
- **Cách 1 (Khuyên dùng):** Cài app miễn phí **Shopify Search & Discovery** trên Dev Store → chọn 1 sản phẩm mẫu → thêm **≥ 2 Complementary products**.
- **Cách 2 (Dùng Metafield thủ công):** Vào **Settings → Custom data → Products → Add definition**:
  - **Namespace and key:** `custom.complementary_products`
  - **Type:** `Product` → chọn **List of products**
  - Sau đó mở chi tiết 1 sản phẩm mẫu trong Admin, kéo xuống phần **Metafields** và chọn **≥ 2 sản phẩm** khác.

---

## 5. Cấu trúc file chính cần quan tâm

```text
├── assets/
│   ├── component-slider.css          # CSS cho slider/scroll
│   ├── section-related-products.css  # CSS cho complementary & related products
│   └── template-collection.css       # CSS cho lưới sản phẩm / collection
├── config/
│   ├── settings_data.json            # Cấu hình theme (color scheme, typography...)
│   └── settings_schema.json
├── layout/
│   └── theme.liquid                  # Layout chính
├── sections/
│   ├── complementary-products.liquid # Section Complementary Products
│   ├── featured-vender.liquid        # Section Brand Cover (hình + description) & sản phẩm cùng Brand
│   ├── featured-collection.liquid    # Section Featured Collection (tham khảo grid/slider)
│   └── main-product.liquid           # Section thông tin sản phẩm chính
├── snippets/
│   └── card-product.liquid           # Component thẻ sản phẩm
└── templates/
    └── product.json                  # Template trang sản phẩm mặc định
```

---

## 6. Nộp bài

Sau khi hoàn thành:
1. Kiểm tra giao diện trên cả **Desktop** và **Mobile** (trình duyệt & DevTools).
2. Đảm bảo code sạch, không để lại console error hay CSS/JS xung đột.
3. Đẩy code lên branch / repository theo hướng dẫn của người phỏng vấn (hoặc nén file theme gửi kèm ảnh chụp / video demo kết quả).
