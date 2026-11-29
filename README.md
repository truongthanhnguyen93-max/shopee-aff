# shopee-aff

Bộ công cụ tìm sản phẩm Shopee để làm affiliate kênh Shopee Video.

```
scripts/
  01_search.js        tìm ứng viên theo từ khóa/danh mục (hook search_items + pushState)
  02_queue.js         gộp ứng viên, xếp hàng đợi kiểm tra
  03_plan.js          chọn sản phẩm kế tiếp theo giới hạn từ khóa/shop
  04_check.js         đọc Đã bán + HH Seller trên trang sản phẩm (tiện ích hoa hồng)
  05_shop_tracker.js  theo dõi shop ra hàng mới, phân loại tần suất
  06_list_check.js    kiểm tra HH Seller trên trang kết quả bằng nút "Chi tiết" (cần bấm chuột thật)
  07_page_check.js    mở trang sp ở tab nền, gộp 5 sp/lượt, đọc Đã bán + HH (không giành màn hình)
data/
  shops.csv                  38 shop đang theo dõi (kiểm tra 27/11/2026)
  keywords_2026-11-28.txt    từ khóa đã dùng lượt 28/11
CLAUDE.md             quy trình, tiêu chí, phân công model cho Claude
```

Các script chạy trong tab shopee.vn (Claude in Chrome), lưu dưới dạng chuỗi trong `localStorage` và gọi bằng
`await (new (Object.getPrototypeOf(async function(){}).constructor)(localStorage.<key>))()`.
