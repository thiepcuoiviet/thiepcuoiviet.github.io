# Hướng dẫn vận hành — Thiệp cưới online

Tài liệu cho người bán thiệp. Đọc một lần mục 1–4, sau đó mỗi đơn hàng chỉ cần làm theo mục 2.

- [1. Chạy ở máy](#1-chạy-ở-máy)
- [0. Khách tự làm thiệp online (cách bán nhanh nhất)](#0-khách-tự-làm-thiệp-online-cách-bán-nhanh-nhất)
- [2. Tạo thiệp cho khách trong 15 phút](#2-tạo-thiệp-cho-khách-trong-15-phút)
- [3. Đưa lên mạng (deploy) miễn phí](#3-đưa-lên-mạng-deploy-miễn-phí)
- [4. Cài máy chủ (Google Sheets + Drive)](#4-cài-máy-chủ-google-sheets--drive)
- [5. Nhận và xử lý xác nhận tham dự](#5-nhận-và-xử-lý-xác-nhận-tham-dự)
- [6. Vì sao chọn cách này](#6-vì-sao-chọn-cách-này)
- [7. Lưu ý khi bán](#7-lưu-ý-khi-bán)

**Hệ thống đang chạy (từ 13/12/2026):**

| Phần | Ở đâu |
|---|---|
| Trang web | <https://thiepcuoiviet.github.io> — GitHub Pages, tổ chức `thiepcuoiviet` (chủ: tài khoản GitHub `ngheant206`), kho `thiepcuoiviet/thiepcuoiviet.github.io` |
| Máy chủ | Apps Script **Thiệp cưới Việt - máy chủ**, gắn với Google Sheet **Thiệp Cưới Việt - Quản lý** của `ngheant206@gmail.com`; URL `/exec` nằm ở `apiUrl` trong `du-lieu/cau-hinh.json` |
| Ảnh, nhạc, Sheet riêng từng thiệp | Google Drive của `ngheant206@gmail.com`, thư mục `Thiep cuoi online/<mã thiệp>` |
| Trang quản trị | <https://thiepcuoiviet.github.io/admin/> — tổng quan, cấp mã, sửa hạn dùng, bật/tắt được dùng, danh sách thiệp, chia sẻ Sheet. Mật khẩu đặt trong Sheet: menu **Thiệp cưới → Đặt mật khẩu trang quản trị cửa hàng** |
| Cập nhật trang | `git push` (nhánh `main` theo dõi remote `thiepcuoiviet`), GitHub Actions tự dựng lại sau khoảng 1 phút |

Trình duyệt dùng để quản lý nên chỉ đăng nhập **một** tài khoản Google (`ngheant206@gmail.com`). Khi đăng nhập nhiều tài khoản,
Google hay báo "Rất tiếc, không thể mở tệp" lúc mở Apps Script từ Sheet.

---

## 0. Khách tự làm thiệp online (cách bán nhanh nhất)

Khách tự chọn mẫu, tải ảnh, chọn nhạc, điền thông tin ngay trên điện thoại hoặc máy tính, không cần bạn soạn hộ.
Cần cài máy chủ một lần theo [mục 4](#4-cài-máy-chủ-google-sheets--drive).

**Dùng thử miễn phí bằng tài khoản Google, mua gói thì nhập mã kích hoạt:**
1. Khách vào `…/tao-thiep/`, tab **Dùng thử miễn phí** → đăng nhập Google → tạo thiệp, dùng đủ tính năng trong 7 ngày
   (đổi ở `SO_NGAY_THU` trong `apps-script/Code.gs`). Mỗi Gmail tạo tối đa 3 thiệp dùng thử (`TOI_DA_THU_MOI_GMAIL`).
2. Thiệp dùng thử: link thiệp có dải **Bản xem thử** ở mép dưới, link mời theo tên khách (`&khach=`) chưa hiện tên,
   không tạo Google Sheet riêng (xác nhận, lời chúc ghi vào trang tính chung `RSVP`, `LuuBut`). Hết hạn: khách mời không
   mở được thiệp; cô dâu chú rể vẫn mở trang sửa thiệp để kích hoạt, nội dung giữ nguyên.
3. Khách đăng nhập lại Google ở `/tao-thiep/` là thấy danh sách **Thiệp của bạn** (gồm cả thiệp tạo bằng mã có ghi Gmail đó),
   bấm **Mở thiệp** là vào sửa, không cần link sửa.
4. Khách mua gói: trang quản trị → **Cấp mã mới**, chọn **Gói** (Cơ Bản, Nâng Cao, Cao Cấp) → gửi tin nhắn mẫu qua Zalo.
   Khách mở trang sửa thiệp → **Kích hoạt gói** → nhập mã. Thiệp giữ nguyên nội dung và link, gỡ dải Bản xem thử,
   có Google Sheet riêng chia sẻ cho Gmail của khách; hạn lưu trữ, khoá mở tính theo mã như cách A.
5. Khách xin thêm thời gian dùng thử: trang quản trị → tab **Thiệp** → nút lịch **Gia hạn dùng thử** ở dòng thiệp.
6. **Đánh giá, góp ý:** sau lần lưu thiệp đầu tiên trang tự hỏi đánh giá (một lần mỗi thiệp); nút **Góp ý** luôn có trên thanh trên;
   thiệp hết hạn dùng thử thì hỏi lý do chưa mua. Xem tổng hợp ở trang quản trị → tab **Đánh giá** (lưu ở trang tính `DanhGia`).
7. **Bật đăng nhập Google (làm một lần):**
   - Vào [Google Cloud Console](https://console.cloud.google.com/) bằng tài khoản của cửa hàng → tạo dự án (ví dụ `thiep-cuoi-viet`).
   - **Google Auth Platform** (Màn hình xin quyền OAuth): loại người dùng **External**, tên ứng dụng, email hỗ trợ;
     chỉ cần các quyền mặc định `email`, `profile`, `openid`; bấm **Publish app** (Xuất bản) để mọi tài khoản Google đăng nhập được.
   - **Clients → Create client → Web application** → *Authorized JavaScript origins*: `https://thiepcuoiviet.github.io`
     và `http://localhost:8686` (để thử ở máy). Không cần *redirect URI*.
   - Chép **Client ID** (dạng `…apps.googleusercontent.com`) vào `googleClientId` trong `du-lieu/cau-hinh.json` và
     `GOOGLE_CLIENT_ID` trong `apps-script/Code.gs` (hoặc Script Properties `GOOGLE_CLIENT_ID`). Client ID không phải mật khẩu.
   - Dán Code.gs mới vào Apps Script → chọn hàm `capQuyenKetNoi` → **Run** → cấp quyền, **tích đủ các ô** (nhất là
     "Kết nối với dịch vụ bên ngoài", dùng để hỏi Google kiểm tra phiên đăng nhập) → triển khai phiên bản mới.
     Chạy `caiDat` không đủ: Google chỉ hỏi những quyền mà hàm đang chạy có dùng.
   - Chưa đặt Client ID thì tab Dùng thử tự ẩn, trang chạy như cũ.
8. Thử trên máy không cần Google: `node scripts/may-chu-gia.mjs` (máy chủ giả, mật khẩu quản trị `matkhau123`, thanh toán giả:
   mở `http://127.0.0.1:8687/__tien-vao?ma=TCV...&tien=...` để giả lập chuyển khoản) rồi
   `API_URL=http://127.0.0.1:8687/ GOOGLE_CLIENT_ID=gia GIA_GOOGLE=1 node scripts/build.mjs`; test máy chủ: `node scripts/thu-may-chu.mjs`.

**Thanh toán online (VietQR + SePay, kích hoạt tự động):**
1. Đăng ký tài khoản tại my.sepay.vn, liên kết tài khoản ngân hàng nhận tiền, tạo khoá API (Cấu hình công ty → API Access).
2. Google Sheet quản lý → menu **Thiệp cưới → Cài thanh toán online (SePay)** → nhập mã ngân hàng VietQR (VCB, MB, TCB, ACB…),
   số tài khoản, tên chủ tài khoản, khoá API. Khoá lưu ở Script Properties (`SEPAY_TOKEN`), không ghi vào mã.
3. Hộp thoại hiện link webhook (có khoá bí mật `k`): dán vào my.sepay.vn → Tích hợp WebHooks → sự kiện "Có tiền vào", "Không chứng thực".
   Không có webhook thì trang thanh toán vẫn tự hỏi SePay mỗi 15 giây.
4. Khách dùng thử: trang sửa thiệp → **Kích hoạt gói** → tab **Thanh toán online** → chọn gói → quét mã QR (nội dung `TCV…` riêng từng đơn).
   Đủ tiền: máy chủ hỏi lại SePay để kiểm tra giao dịch, tự cấp mã gói (thời hạn theo `THANG_GOI`), kích hoạt thiệp, báo Telegram.
   Thiếu tiền hoặc tiền vào không khớp đơn: chỉ báo Telegram để bạn tự xử lý. Đơn giữ 24 giờ (`GIO_GIU_DON`).
5. Giá gói: `GIA_GOI` trong Code.gs, hoặc Script Properties `GIA_GOI` dạng `{"co-ban":199000,"nang-cao":349000,"cao-cap":499000}`.
6. Xem đơn ở trang quản trị → tab **Thanh toán** (trang tính `ThanhToan`).

**Email gửi khách (tự động):**
- Gửi khi: tạo thiệp dùng thử (link sửa, link xem, hạn dùng thử, các bước làm thiệp), kích hoạt gói bằng mã hoặc thanh toán
  (gói, mã đơn, số tiền, hạn lưu trữ, link trang quản lý khách mời, cách tạo link mời theo tên), tạo thiệp bằng mã có ghi Gmail.
- Bật một lần: Google Sheet → menu **Thiệp cưới → Gửi email mẫu cho tôi** → cấp quyền gửi email (tích đủ các ô).
  Menu gửi 2 email mẫu về Gmail của bạn để xem trước. Chưa cấp quyền thì máy chủ bỏ qua bước gửi email, không ảnh hưởng việc khác.
- Gửi từ Gmail chủ Apps Script, tên người gửi là `TEN_CUA_HANG`; Zalo hỗ trợ trong chân email là `ZALO_CUA_HANG` (đổi trong Code.gs
  hoặc Script Properties cùng tên). Gmail thường gửi tối đa khoảng 100 email mỗi ngày.
- Sửa nội dung: hàm `noiDungEmailDungThu`, `noiDungEmailKichHoat`; khung chung: `mauEmail`.

**Cách A — cấp mã riêng cho từng khách, khách tự tạo thiệp:**
1. Khách chuyển khoản xong: mở Google Sheet của cửa hàng → menu **Thiệp cưới → Cấp mã cho khách** → nhập lần lượt
   tên chú rể, tên cô dâu, Gmail của khách, ghi chú (Zalo, gói), thời hạn lưu trữ (số tháng, để trống là 12, nhập 0 là
   không giới hạn). Ô nào chưa biết thì để trống. Hộp thoại hiện mã dạng `TC-XXXXXXXX` kèm tin nhắn mẫu, gửi qua Zalo.
   Nên cấp mã bằng menu; mã gõ tay ngắn (ví dụ `TC-0647`) dễ bị đoán.
2. Khách vào **Tạo thiệp ngay** (`…/tao-thiep/`), **chỉ cần nhập mã** → trang hiện link sửa thiệp và link thiệp gửi khách mời.
   Tên cô dâu chú rể, Gmail lấy từ thông tin bạn đã ghi khi cấp mã; khách điền vào ô tương ứng nếu muốn đổi. Mã chưa có tên
   thì trang yêu cầu khách nhập tên. Thông tin khách điền được ghi ngược lại vào dòng của mã trong `MaKhach`.
3. **Mỗi mã chỉ tạo được một thiệp** và gắn cố định với thiệp đó: trang tính `MaKhach` ghi mã nào đã tạo thiệp nào,
   lúc nào (cột `id_thiep`, `ngay_dung`, `chu_re`, `co_dau`). Khách nhập lại mã đã dùng sẽ được báo dùng link sửa thiệp.
   Muốn link đẹp theo ý (`…/t/?id=khang-han`): điền `khang-han` vào cột `id_thiep` của mã trước khi khách tạo thiệp.
6. **Quản lý mã ngay trong trang tính `MaKhach`** (máy chủ đọc trực tiếp, sửa ô là có hiệu lực ngay, không cần triển khai lại):
   - `han_dung`: ngày hết hạn của thiệp (dạng `31/12/2027`). Qua ngày đó: mã không tạo được thiệp, thiệp không sửa được,
     link thiệp hiện "Thiệp đã hết hạn lưu trữ". Gia hạn: sửa ngày. Để trống là không giới hạn.
   - `duoc_dung`: ô tích. Bỏ tích là khoá cả mã lẫn thiệp (khách huỷ đơn, chưa thanh toán…): link thiệp hiện
     "Thiệp đang tạm khoá", khách mời không gửi được xác nhận, lời chúc. Tích lại là mở.
   - Khi bị khoá, cô dâu chú rể vẫn xem được danh sách xác nhận, lời chúc ở trang quản lý và Google Sheet riêng.
   - Thiệp tạo hộ bằng menu **Tạo thiệp cho khách** (không qua mã) không bị giới hạn bởi hai cột này.
4. Thiệp có ngay **Google Sheet riêng** (xem bên dưới), Google gửi email mời mở Sheet vào Gmail của khách.
5. Chống dò mã: nhập sai 10 lần thì việc tạo thiệp tạm khoá 30 phút (với mọi người); tối đa 30 thiệp mới mỗi giờ.
   Mã cửa hàng dùng chung cũ (menu **Đặt mã cửa hàng**) vẫn dùng được; nên tắt (để trống) khi đã chuyển sang mã riêng.

**Cách B — bạn tạo hộ (1 phút):**
1. Khách chuyển khoản.
2. Mở Google Sheet của cửa hàng → menu **Thiệp cưới → Tạo thiệp cho khách** → nhập tên chú rể, tên cô dâu,
   mã thiệp muốn đặt (ví dụ `khang-han`, để trống để tự tạo) và Gmail của khách.
3. Hộp thoại hiện sẵn tin nhắn gồm các link. Sao chép, gửi khách qua Zalo:
   - **Link tạo và sửa thiệp** `…/tao-thiep/?id=…&khoa=…`: khách giữ riêng, mở là vào sửa ngay, mọi thay đổi tự lưu.
   - **Link thiệp** `…/t/?id=…` để gửi khách mời (thêm `&khach=Tên` để hiện tên từng người).
   - **Trang quản lý** `…/quan-ly/?id=…&khoa=…`: tạo link mời theo danh sách khách, xem ai xác nhận tham dự.
   - **Google Sheet riêng** của thiệp.
4. Khách làm mất link: chọn dòng của thiệp trong trang tính `QuanLy` → menu **Thiệp cưới → Lấy lại link của thiệp đang chọn**.

**Google Sheet riêng của từng thiệp:**
- Tạo tự động khi tạo thiệp, nằm trong Drive của bạn, thư mục `Thiep cuoi online/<mã thiệp>`; mã Sheet ghi ở cột
  `sheet` của trang tính `QuanLy`.
- Có 2 trang tính: **Xác nhận tham dự** và **Lời chúc**. Khách mời gửi xác nhận, lời chúc trên thiệp nào thì chỉ ghi vào
  Sheet của thiệp đó, nên mỗi cô dâu chú rể chỉ thấy dữ liệu của mình.
- Cô dâu chú rể được quyền chỉnh sửa: **bỏ tích ô "Hiện trên thiệp"** để ẩn một lời chúc khỏi thiệp (có hiệu lực ngay),
  xoá dòng gửi trùng. Không sửa dòng tiêu đề và thứ tự cột (máy chủ đọc theo vị trí cột).
- Chia sẻ thêm Gmail, hoặc tạo Sheet riêng cho thiệp cũ: chọn dòng thiệp trong `QuanLy` → menu
  **Thiệp cưới → Google Sheet riêng của thiệp đang chọn**. Thiệp cũ được chép sẵn xác nhận và lời chúc đã có sang Sheet mới.
- Sheet chỉ chia sẻ cho Gmail được mời (có số điện thoại khách mời), không bật chế độ "ai có link đều xem được".
- Trang quản lý của thiệp có nút **Mở Google Sheet**; khách cần đăng nhập đúng Gmail đã đăng ký.

**Dữ liệu nằm ở đâu:**
- Nội dung thiệp: cột `du_lieu` của trang tính `QuanLy`.
- Ảnh, nhạc khách tải lên: Google Drive của bạn, thư mục `Thiep cuoi online/<mã thiệp>`, chế độ "ai có link đều xem được"
  (cần thế để khách mời xem được ảnh). Ảnh được nén còn khoảng 100–300 KB trước khi tải lên.
- Hết hạn lưu trữ: xoá dòng trong `QuanLy` (thiệp không mở được nữa) và xoá thư mục ảnh của thiệp trên Drive.

**Giới hạn cần biết:**
- Khi gửi link qua Zalo/Facebook, ảnh xem trước là ảnh chung của cửa hàng, không phải ảnh của từng cặp (Zalo không chạy
  được trang để lấy ảnh riêng). Gói Cao cấp cần ảnh xem trước riêng thì bạn dựng thiệp theo mục 2.
- Nhạc khách tải lên tối đa 10 MB, chỉ nhận .mp3/.m4a. Mỗi ảnh tối đa khoảng 4 MB sau khi nén.
- Mã sửa là chìa khoá duy nhất để sửa thiệp: khách giữ riêng, đổi mã bằng cách sửa ô `khoa` của dòng đó.

---

## 1. Chạy ở máy

Cần Node.js 20 trở lên (không cần cài gói nào) và Python 3 + Pillow nếu muốn dùng công cụ nén ảnh.

```bash
cd ~/Documents/thiep-cuoi-online
npm run dev
```

Mở <http://localhost:8686>:

| Trang | Dùng để |
|---|---|
| `/` | Trang bán hàng: xem 16 mẫu, bảng giá, đặt qua Zalo |
| `/mau/<mẫu>/` | Xem từng mẫu với dữ liệu giả, ví dụ `/mau/song-hy/?khach=Anh Tuấn` |
| `/t/demo/` | Thiệp demo để thử, sửa được trong bảng điều khiển |
| `/quan-tri/` | **Bảng điều khiển** (chỉ chạy ở máy bạn): tạo thiệp, chọn mẫu, tải ảnh/album/mã QR, chọn hoặc tải nhạc mới, soạn nội dung, xem trước, tự lưu |
| `/quan-ly/` | Trang của cô dâu chú rể: tạo link mời theo tên, xem danh sách xác nhận |

`npm run dev` tự dựng lại khi bạn sửa file trong `src/` hoặc `du-lieu/`. Xem trên điện thoại thật cùng mạng Wi‑Fi:
`http://<địa-chỉ-IP-máy-tính>:8686` (xem IP bằng lệnh `hostname -I`).

Tham số trên link thiệp:

- `?khach=Anh%20Tuấn%20và%20gia%20đình` — tên khách hiện trên bìa và lời mời.
- `?mo=1` — bỏ qua bìa, vào thẳng nội dung (tiện khi kiểm tra).
- `?mau=dem-sao` — xem thử cùng nội dung với mẫu khác.

Danh sách mẫu: `song-hy`, `toi-gian`, `hoa-pastel`, `co-dien`, `hien-dai`, `han-quoc`, `vuon-xanh`, `dem-sao`, `linh-lan`, `do-do`, `xanh-reu`, `song-hac`, `to-duyen`.

Trang xem mẫu `/mau/...` và ảnh đại diện trên trang bán hàng lấy dữ liệu cố định trong `du-lieu/mau-trinh-bay.json` (ảnh minh hoạ tự vẽ), không bị ảnh hưởng khi sửa thiệp demo hay thiệp của khách. Sau khi sửa giao diện, chụp lại ảnh đại diện bằng `bash scripts/chup-anh-mau.sh`.

---

## 2. Tạo thiệp cho khách trong 15 phút

### Bước 0 — Gửi khách mẫu tin nhắn xin thông tin (làm trước, không tính giờ)

Dán vào Zalo cho khách:

```
Anh/chị vui lòng gửi giúp em các thông tin sau:
1. Mẫu thiệp đã chọn và gói (Cơ Bản / Nâng Cao / Cao Cấp)
2. Họ tên đầy đủ, tên gọi trên thiệp, thứ bậc (trưởng nam, thứ nữ…) của chú rể và cô dâu
3. Họ tên cha mẹ và địa chỉ nhà trai, nhà gái
4. Từng sự kiện: tên (Lễ Vu Quy / Lễ Thành Hôn / Tiệc cưới), ngày, giờ, nơi tổ chức, địa chỉ (nếu có link Google Maps càng tốt)
5. Ảnh: 1 ảnh bìa (dọc) và các ảnh album (tối đa 6 hoặc 20 tuỳ gói)
6. Chuyện tình yêu (không bắt buộc): 2–4 cột mốc, mỗi cột mốc 1–2 câu
7. Mã QR ngân hàng (ảnh chụp từ ứng dụng ngân hàng), tên ngân hàng, số tài khoản, chủ tài khoản
8. Nhạc nền (không bắt buộc): file mp3 hoặc tên bài; anh/chị cần có quyền sử dụng bài nhạc
9. Hạn xác nhận tham dự (ví dụ trước ngày cưới 7 ngày)
```

### Bước 1 — Tạo thiệp (1 phút)

Mở <http://localhost:8686/quan-tri/> → **+ Thiệp mới** → nhập tên chú rể, cô dâu, chọn mẫu → **Tạo thiệp**.
Mã thiệp (đường link) được tự tạo kèm 4 số ngẫu nhiên cho khó đoán, ví dụ `khang-han-2701`; không đổi được sau khi tạo.
Thiệp mới có sẵn bố cục và câu chữ chuẩn, các thông tin cá nhân để trống.

### Bước 2 — Soạn thiệp (10 phút)

Mọi thay đổi **tự lưu** vào `du-lieu/thiep/<mã>.json` và hiện ngay ở khung xem trước bên phải (trên điện thoại: tab **Xem trước**).

1. **Mẫu thiệp:** bấm ảnh mẫu để đổi; xem trước đổi theo ngay.
2. **Thông tin, hai họ, lời mời, sự kiện:** điền theo tin nhắn khách gửi. Ngày giờ nhập dương lịch; âm lịch và năm can chi tự tính.
   Tích **Sự kiện chính** cho sự kiện dùng ở bìa và đếm ngược.
3. **Ảnh cưới:** bấm **Chọn ảnh** hoặc kéo thả ảnh vào ô bìa; kéo thả nhiều ảnh cùng lúc vào ô album. Ảnh được thu về 1600px và nén
   ngay trong trình duyệt rồi lưu vào `src/anh/<mã>/`. Dùng nút ‹ › ✕ dưới mỗi ảnh album để sắp xếp hoặc bỏ.
   Ảnh HEIC của iPhone cần chuyển sang JPG trước.
4. **Nhạc nền:** chọn một bài trong thư viện (nút ▶ để nghe thử), hoặc **Tải nhạc mới lên thư viện** (.mp3, .m4a, .wav, .ogg, tối đa 25 MB).
   Thư viện nằm ở `src/nhac/`, dùng lại được cho mọi thiệp; chỉ bài đang được chọn mới được đưa lên mạng.
5. **Hộp mừng cưới:** kéo thả ảnh mã QR khách gửi vào từng tài khoản (giữ định dạng PNG cho sắc nét).
6. **Hiệu ứng và cài đặt:** chọn hiệu ứng bay (hoa, tim, lá, sao, tuyết) và mật độ, kiểu mở bìa, hiệu ứng khi kéo xuống/kéo lên,
   kiểu album (lưới, xoay 3D, trượt từng ảnh, polaroid, cuộn phim, so le), phông chữ cho tên và cho nội dung, cỡ chữ, màu nhấn,
   ẩn/hiện lịch tháng và đếm ngược. Mặc định "Theo mẫu" là lựa chọn đã phối sẵn cho từng mẫu.
7. **Khi gửi link qua Zalo/Facebook:** bấm **Tạo từ ảnh bìa** để tự làm ảnh 1200×630 có tên cô dâu chú rể và ngày cưới.

Dưới khung xem trước có link mở thiệp trên điện thoại cùng Wi‑Fi và danh sách cảnh báo (thiếu ngày giờ, thiếu ảnh…).
**Nhân bản** tạo thiệp mới từ thiệp đang mở (tiện khi một khách đặt hai mẫu). Menu **⋯** có tải/mở file JSON để sao lưu.

Ảnh khách gửi rất nhiều hoặc rất nặng có thể nén trước bằng dòng lệnh:
`python3 scripts/nen-anh.py <thư-mục-ảnh>` (ảnh gốc giữ trong `_goc/`, không bị đưa lên mạng).

### Bước 3 — Kiểm tra (2 phút)

Xem danh sách cảnh báo dưới khung xem trước (hoặc chạy `npm run build`). Mở
`http://localhost:8686/t/khang-han-2701/?khach=Anh%20Tuấn` trên điện thoại, kiểm tra:

- [ ] Tên, thứ bậc, tên cha mẹ đúng chính tả, đúng dấu
- [ ] Ngày giờ, thứ trong tuần, ngày âm lịch đúng
- [ ] Nút **Chỉ đường** mở đúng địa điểm
- [ ] Ảnh, nhạc chạy; mã QR quét được (thử bằng ứng dụng ngân hàng, không chuyển tiền)
- [ ] Gửi thử một xác nhận tham dự và một lời chúc

### Bước 4 — Đăng ký thiệp với máy chủ xác nhận (1 phút)

Trong Google Sheet (mục 4), trang tính `QuanLy`, thêm một dòng:

| id | khoa | ten_thiep | ngay_tao |
|---|---|---|---|
| khang-han-2701 | (6–10 ký tự ngẫu nhiên, ví dụ `t8Qm2xKa`) | Khang Hân | 07/12/2026 |

Thiếu dòng này thì khách bấm gửi xác nhận sẽ nhận thông báo lỗi.

### Bước 5 — Đưa lên mạng và gửi khách (1 phút)

Deploy theo mục 3, rồi gửi cô dâu chú rể:

```
Thiệp của anh chị: https://thiepcuoiviet.github.io/t/khang-han-2701/
Trang quản lý (tạo link mời theo tên khách, xem danh sách xác nhận):
https://thiepcuoiviet.github.io/quan-ly/?id=khang-han-2701&khoa=t8Qm2xKa
Anh chị giữ riêng link quản lý, không gửi cho khách mời.
```

Sửa thiệp: chọn thiệp ở ô **Thiệp đang sửa** trong bảng điều khiển, sửa (tự lưu), rồi build và deploy lại. Link không đổi.

---

## 3. Đưa lên mạng (deploy) miễn phí

Toàn bộ trang web là file tĩnh trong thư mục `public/` (tạo bằng `npm run build`). Bảng điều khiển, ảnh gốc và các bài nhạc không dùng không nằm trong `public/`. Trước lần deploy đầu tiên,
sửa `du-lieu/cau-hinh.json`:

```json
{
  "tenCuaHang": "Tên cửa hàng của bạn",
  "zalo": "09xxxxxxxx",
  "diaChiWeb": "https://ten-cua-hang.pages.dev",
  "apiUrl": "https://script.google.com/macros/s/…/exec"
}
```

`diaChiWeb` phải đúng địa chỉ thật để ảnh xem trước hiện khi gửi link qua Zalo/Facebook.

Mục **Liên hệ** cuối trang bán hàng lấy `zalo` và ba khoá `email`, `facebook`, `instagram` (link đầy đủ, ví dụ
`https://www.facebook.com/ten-trang`); khoá để trống thì kênh đó không hiện. Lời nhắn khách gửi từ mục này vào trang tính
`LienHe` của Google Sheet quản lý (cần `Code.gs` bản mới, xem mục 4).

### Cách khuyên dùng: Cloudflare Pages (miễn phí, cho phép dùng thương mại, không giới hạn băng thông)

Lần đầu:

1. Đăng ký tài khoản Cloudflare (miễn phí), vào **Workers & Pages → Create → Pages → Upload assets**.
2. Đặt tên dự án, ví dụ `thiep-hy` → địa chỉ sẽ là `https://thiep-hy.pages.dev`.
3. Kéo thả thư mục `public/` → **Deploy**.

Các lần sau: `npm run build` → vào dự án → **Create deployment** → kéo thả lại `public/`.
Hoặc dùng dòng lệnh (đăng nhập một lần bằng `npx wrangler login`):

```bash
npm run build && npx wrangler pages deploy public --project-name thiep-hy
```

### Cách thay thế: Netlify

<https://app.netlify.com/drop> → kéo thả `public/`. Gói miễn phí có giới hạn băng thông hằng tháng, đủ cho giai đoạn đầu.

### Cách đang dùng: GitHub Pages (`https://thiepcuoiviet.github.io`)

Kho tên `<tài khoản>.github.io` chạy ở gốc tên miền nên đường dẫn ảnh đúng; `.github/workflows/deploy.yml` tự dựng khi đẩy lên
`main` (Settings → Pages → Source: **GitHub Actions**). Lưu ý: điều khoản GitHub Pages không cho dùng chủ yếu để vận hành
kinh doanh trực tuyến. Khi bán nhiều, nên chuyển sang Cloudflare Pages (ở trên) với tên miền riêng; chỉ cần dựng `public/`
và đổi `diaChiWeb` trong `du-lieu/cau-hinh.json`, `DIA_CHI_WEB` trong `apps-script/Code.gs`.

Không dùng: **Vercel gói Hobby** (điều khoản chỉ cho dự án phi thương mại).

Tên miền riêng (`thiephy.vn`, khoảng 300–750 nghìn đồng/năm) gắn được vào cả hai dịch vụ; chưa cần khi mới bán.

---

## 4. Cài máy chủ (Google Sheets + Drive)

Dùng cho: xác nhận tham dự, sổ lưu bút, và khách tự làm thiệp online (mục 0). Làm một lần cho cả cửa hàng,
khoảng 10 phút, miễn phí, không cần thẻ thanh toán.

1. Vào <https://sheets.new> bằng tài khoản Google của cửa hàng, đặt tên `Thiep cuoi - Du lieu`.
2. **Tiện ích mở rộng → Apps Script**. Xoá nội dung có sẵn, dán toàn bộ `apps-script/Code.gs`, bấm **Lưu**.
   Nếu địa chỉ trang web không phải `https://thiepcuoiviet.github.io`, sửa dòng `DIA_CHI_WEB` ở đầu file.
3. Chọn hàm `caiDat` ở thanh trên → **Chạy** → cấp quyền cho tài khoản của bạn (Google hỏi quyền Sheets và Drive;
   bấm **Nâng cao → Đi tới … (không an toàn)** vì đây là mã của chính bạn). Sheet có thêm các trang tính `QuanLy`, `MaKhach`,
   `RSVP`, `LuuBut`, Drive có thêm thư mục `Thiep cuoi online`. Tải lại trang Sheet để thấy menu **Thiệp cưới**.
   Nếu mở Apps Script báo "không thể mở tệp": đăng xuất các tài khoản Google khác, chỉ giữ tài khoản của cửa hàng.
4. **Triển khai → Tùy chọn triển khai mới** → biểu tượng bánh răng → **Ứng dụng web**:
   - Thực thi với tư cách: **Tôi**
   - Người có quyền truy cập: **Bất kỳ ai**
5. **Triển khai**, sao chép **URL ứng dụng web** (kết thúc bằng `/exec`), dán vào `apiUrl` trong `du-lieu/cau-hinh.json`.
6. Kiểm tra: mở URL đó trên trình duyệt, thấy `{"ok":true,…}` là xong. Đẩy code lên GitHub (`git push`), trang tự cập nhật.

Khi sửa `Code.gs`: dán mã mới, chạy lại `caiDat` (để thêm cột, trang tính `MaKhach` và quyền mới nếu có), rồi
**Triển khai → Quản lý triển khai → biểu tượng bút → Phiên bản: Phiên bản mới → Triển khai** (giữ nguyên URL).

Chưa có `apiUrl` thì thiệp chạy ở **chế độ thử**: xác nhận và lời chúc chỉ lưu trên trình duyệt đang mở, đủ để demo.

Mỗi thiệp đã có Google Sheet riêng tự tạo (mục 0). Trường `apiUrl` của riêng một thiệp (bảng điều khiển → **Nâng cao**)
chỉ dùng khi thiệp đó chạy trên một máy chủ Apps Script khác hẳn.

---

## 5. Nhận và xử lý xác nhận tham dự

**Cô dâu chú rể** mở link quản lý (`/quan-ly/?id=…&khoa=…`):

- **Tạo link mời theo tên khách**: dán danh sách khách, mỗi dòng một người → **Tạo link** → sao chép từng link
  hoặc **Sao chép tất cả** để gửi hàng loạt.
- **Xác nhận tham dự**: số lượt phản hồi, số khách và tổng số người tham dự, chia theo nhà trai, nhà gái;
  bảng chi tiết kèm lời nhắn và tên trên link (biết khách nào đã mở link của mình).
- **Tải file Excel (CSV)**: mở bằng Excel hoặc Google Sheets để xếp bàn.
- **Lời chúc**: toàn bộ sổ lưu bút.

**Người bán** xem tất cả trong Google Sheet:

- Thiệp có Google Sheet riêng: mở Sheet đó (cột `sheet` của `QuanLy`, hoặc thư mục `Thiep cuoi online/<mã thiệp>`).
  Ẩn lời chúc không phù hợp: bỏ tích ô **Hiện trên thiệp** (thiệp ẩn ngay, không cần deploy).
- Thiệp cũ chưa có Sheet riêng: trang tính `RSVP`, `LuuBut` lọc theo cột `id`; ẩn lời chúc bằng cách đổi cột `hien` thành `FALSE`.
- Khách bấm gửi hai lần: xoá dòng trùng.
- Khách quên mã quản lý: xem cột `khoa` ở trang tính `QuanLy`. Đổi mã: sửa ô đó.
- Hết hạn lưu trữ: xoá dòng trong `QuanLy` (thiệp ngừng nhận xác nhận), xoá `du-lieu/thiep/<id>.json` và `src/anh/<id>/`,
  build và deploy lại; xoá các dòng của thiệp trong `RSVP`, `LuuBut`.

Gói miễn phí của Google Apps Script xử lý được khoảng 30 yêu cầu cùng lúc; khách mời gửi rải rác nên dư cho nhiều đám cưới cùng lúc.

---

## 6. Vì sao chọn cách này

| Lựa chọn | Lý do |
|---|---|
| Trang tĩnh, không framework | Không có máy chủ để thuê, không có gói npm để cập nhật hay bị lỗi bảo mật; mở nhanh trong trình duyệt của Zalo. |
| Mỗi thiệp là một file JSON | Sao lưu, sửa, nhân bản dễ; build tạo sẵn trang có thẻ xem trước để Zalo/Facebook hiện ảnh và tiêu đề (hai ứng dụng này không chạy JavaScript khi lấy ảnh xem trước). |
| Cloudflare Pages | Miễn phí, cho phép kinh doanh, không giới hạn băng thông, máy chủ gần Việt Nam. |
| Google Sheets + Apps Script | Miễn phí, không phải bảo trì máy chủ hay cơ sở dữ liệu, người bán mở bảng tính là thấy dữ liệu. Supabase gói miễn phí tự tạm dừng dự án sau một tuần không có truy cập; Firebase cần cấu hình và quy tắc bảo mật phức tạp hơn. |

Chi phí vận hành: 0 đồng. Chỉ tốn tiền nếu mua tên miền riêng.

---

## 7. Lưu ý khi bán

- **Quyền riêng tư:** thiệp có tên, địa chỉ của hai gia đình và số tài khoản. Trang thiệp đặt `noindex` (không lên
  Google) nhưng ai có link vẫn mở được — nên dùng mã thiệp có số ngẫu nhiên, xoá thiệp khi hết hạn lưu trữ như đã cam kết.
- **Nhạc nền:** chỉ dùng nhạc khách có quyền sử dụng hoặc nhạc miễn phí bản quyền. Nhạc trong demo do bộ công cụ tự tạo.
- **Ảnh mẫu, hoa văn, mẫu thiệp:** tự vẽ bằng mã, không lấy từ thương hiệu khác. Phông chữ lấy từ Google Fonts
  (giấy phép OFL, dùng thương mại được).
- **Mã QR mừng cưới:** chỉ dùng ảnh QR khách gửi; kiểm tra tên chủ tài khoản trùng với cô dâu/chú rể trước khi gửi thiệp.
- **Thanh toán:** nhận chuyển khoản sau khi khách duyệt bản xem trước; ghi rõ số lần sửa và thời hạn lưu trữ theo gói.
- **Đổi số Zalo, tên cửa hàng:** sửa `du-lieu/cau-hinh.json`. **Đổi giá, câu chữ trang bán hàng:** sửa `src/index.html`.
- **Cập nhật ảnh đại diện mẫu** sau khi sửa giao diện: chạy `npm run dev`, rồi `bash scripts/chup-anh-mau.sh` (cần Google Chrome).
