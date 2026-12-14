# Bách Môn Nhất Đỉnh

Hành trình tự tay chơi thử 100 môn thể thao. Mỗi môn là một thư mục, trang web đọc các thư mục đó và tự dựng bảng theo dõi.

Trang web: https://khoaphunsonac.github.io/100-sports/

## Thư mục

```
sports/                  Dữ liệu, phần bạn sửa hằng ngày
  _template/index.md     Mẫu cho môn mới
  001-gym/
    index.md             Thông tin và nhật ký
    images/              Ảnh, tự hiện trên trang
  002-muay-thai/
  ...
src/                     Mã nguồn trang web
scripts/new-sport.mjs    Lệnh tạo môn mới
.github/workflows/       Tự đưa trang lên GitHub Pages
```

Số đầu tên thư mục là số thứ tự trên bảng, từ 001 đến 100.

## Thêm môn

```bash
npm run new -- "Cầu lông"
```

Lệnh lấy số trống nhỏ nhất và tạo, ví dụ, `sports/009-cau-long/`.

## Ghi lại một buổi chơi

Mở `sports/<môn>/index.md` và điền:

| Mục | Ý nghĩa |
| --- | --- |
| `description`, `tip` | Mô tả môn; điều nên biết cho lần chơi đầu |
| `icon` | Tên biểu tượng ở https://tabler.io/icons, ví dụ `ball-tennis`. Tên bắt đầu bằng `x-` là hình tự vẽ trong `src/icons/` |
| `status` | `du-dinh`, `da-hen` hoặc `da-choi` |
| `date` | Ngày hẹn hoặc ngày chơi, dạng `2026-12-31` |
| `cost`, `rating` | Chi phí; đánh giá. Ghi chữ tự do, nên đặt trong ngoặc kép |
| `gear` | Đồ cần chuẩn bị |
| `places` | Chỗ chơi: `name`, kèm `maps` (link Google Maps) và `note` nếu có |
| `videos` | `title` và `url`. YouTube phát ngay trên trang, nơi khác hiện thành link |

Nhật ký viết ở phần dưới dấu `---` thứ hai. Ảnh bỏ vào `images/` (jpg, png, webp, avif). Ảnh đầu tiên theo tên file làm ảnh bìa, muốn chọn ảnh khác thì đặt tên `01.jpg`. Dải đen quanh ảnh chụp màn hình được tự cắt, file gốc giữ nguyên. Ảnh HEIC từ iPhone cần đổi sang jpg.

Không đưa file video vào repo vì GitHub chặn file trên 100 MB; `.gitignore` đã bỏ qua mp4, mov, avi, mkv.

## Chạy trên máy

Cần Node 22.12 trở lên.

```bash
npm install
npm run dev
```

Mở http://localhost:4321/100-sports/. Nếu đổi qua lại giữa WSL và Windows, chạy lại `npm install`.

## Đưa lên mạng

Mỗi lần push lên `main`, GitHub Actions tự dựng lại trang và đưa lên GitHub Pages.

## Nguồn

Trang chủ là bảng 100 ô vừa khít màn hình. Nhóm môn, tìm kiếm và bộ lọc trạng thái nằm trong sidebar, mở bằng nút menu. Màu ô theo trạng thái: xanh nhạt là dự định, trắng là đã hẹn, vàng là đã chơi. Bảng màu đặt ở đầu `src/styles/global.css`.

Component trong `src/components/ui/` lấy từ [Spider UI](https://spiderui.vercel.app) (MIT) và đã chỉnh lại. Biểu tượng từ [Tabler Icons](https://tabler.io/icons) (MIT).
