# Thư viện phim 3D

Mở phiên Claude mới kèm kho này và nói: "dùng thư viện này để dựng phim …".

## Có gì
- `nhan_vat/` 22 nhân vật không mặt. Mỗi nhân vật có `.glb` (6 cử động: dung, di, ngoi, noi_chuyen, goi_dien, cam_do) và `.png` xem trước. `nhan_vat.json` là thông số màu áo, tóc.
- `do_vat/` xe hơi, xe cảnh sát, cây, đèn đường, giường.
- `boi_canh/` 13 bối cảnh `.glb`.
- `am_thanh/tieng_dong_that/` 36 bản thu thật, CC0.
- `am_thanh/tu_tao/` nhạc nền (3 kiểu) và tiếng động tự tổng hợp.
- `ma_nguon/` toàn bộ mã dựng phim, trộn âm, giọng đọc, phụ đề. Cần tự chỉnh các đường dẫn `/tmp/...` ở đầu file.

## Dựng lại nhanh (cho Claude)
- three@0.188.0 trong `ma_nguon/web` (`npm install`), Chromium qua Playwright.
- Nhân vật: `person({top,bot,hair,long,mask,hood,glove,glow,s})`; cử động: `pose(g,'walk|stand|sit|talk|phone|hold',pha)` trong `kit.js`.
- Bối cảnh: `sets.js` (`S.ext()` …); kịch bản cảnh quay: `shots.js` dạng `[dòng, bối cảnh, 'camTừ > camĐến|góc', tuỳ chọn]`; chữ song ngữ: `en.js`.
- Xem thử: `node r.js idx 0,5,9 <thư mục>`; dựng: `node r.js work <thư mục đoạn>`; xuất GLB: `node lib_run.js`.
- Giọng đọc: sherpa-onnx Supertonic-3 (int8, 2026-05-11), sid 6, tốc độ ~1.33. Phải tải lại model, không kèm trong đây.

## Lưu ý
- Nhân vật được đặt tên chung, không gắn với người thật, để dùng cho phim khác.
- Khi dùng ảnh tulip phải ghi nguồn (CC BY 2.0). Xem `NGUON_BAN_QUYEN.txt`.
- Kho này công khai nên không chứa nguyên văn kịch bản, lời đọc và ảnh chụp hồ sơ; bản đầy đủ nằm trong `thu_vien_phim.zip`. Cảnh `doc` trong `shots.js` vì thế hiện nền trống.

## Chuyển động thu sẵn
- `bo_nhan_vat/chuyen_dong.js` gắn động tác thu sẵn (đi, chạy, đánh nhau, ngã, bị trói, sợ hãi…) lên `person()`, thay cho `pose()` khi cần cử động thật. Cách dùng ghi ở đầu file.
- Dữ liệu 754 động tác **không nằm trong kho này** vì là tài sản có giấy phép, mà kho thì công khai. Trong dự án Claude của chủ kho, dữ liệu ở `/mnt/project-files/kho_3d/chuyen_dong/`: đọc `HUONG_DAN.md` và `DANH_MUC.md` ở đó.
- Không commit file `.uasset`, `.fbx`, `.glb` hay `.json` chuyển động vào đây.
