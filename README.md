# Hackathon 2026 — Sơ đồ cắt vải 2D

Trang đặc tả đề bài trực tuyến cho bài toán tối ưu hình học **Sơ đồ cắt vải 2D** (**2D Garment Cutting Stock**), xây dựng bằng **Vite + TypeScript**.

- **Trang trực tuyến:** https://ityuhackathon2026.vercel.app
- **Chế độ ngôn ngữ:** Song ngữ Tiếng Việt (`?lang=vi`) và Tiếng Anh (`?lang=en`), kèm chế độ sáng / tối và CSS tối ưu cho in ấn (`@media print`).

## Nội dung chính

- **Thanh mục lục cố định bên trái (docs TOC):** Điều hướng nhanh theo từng mục với scroll-spy trên desktop và menu thu gọn trên màn hình nhỏ (`< 1040px`).
- **Phát biểu toán học chuẩn kỳ thi:** Trình bày kiểu chữ LaTeX (`STIX Two Text` + `IBM Plex Mono`), bảng thông số tấm vải `[0, L] × [0, W]`, phép xoay `0° / 90° / 180° / 270°` (không lật), khe dao cắt `g` và công thức tính `A`, `WA`, `util`.
- **Hình minh họa tương tác (Hình 2):** Thử trực tiếp 4 ràng buộc hình học (`rot` / `gap` / `edge` / `kit`) bằng bộ tính toán số học chính xác (`BigInt`, không sai số dấu phẩy động) từ `src/geometry.ts` và `src/checker.ts`.

## Cấu trúc mã nguồn

```text
.
├── de-bai.html              # Điểm vào trang đặc tả đề bài
├── package.json             # Scripts: dev, build, test, lint
├── tsconfig.json            # Cấu hình TypeScript strict
├── vercel.json              # Cấu hình build Vercel xuất de-bai.html thành /
├── vite.config.ts           # Cấu hình Vite build đa/đơn entry
├── src/
│   ├── checker.ts           # Kiểm định ràng buộc hình học & thông số bộ
│   ├── geometry.ts          # Phép biến đổi đa giác & tính khoảng cách chính xác (BigInt)
│   ├── landing.css          # Giao diện 1 cột kèm thanh TOC và @media print
│   ├── landing.ts           # Render đặc tả đề bài & tương tác Hình 2
│   ├── landingCopy.ts       # Dữ liệu văn bản song ngữ VI / EN
│   ├── landingRules.ts      # Dữ liệu mẫu và mô phỏng 4 ràng buộc
│   └── vite-env.d.ts        # Vite client types
└── tests/
    ├── geometry.test.ts     # Unit test hình học & BigInt
    └── landing.test.ts      # Unit test nội dung đề bài & song ngữ VI/EN
```

## Chạy cục bộ

```bash
npm install
npm run dev      # Chạy dev server (mở /de-bai.html)
npm run lint     # Kiểm tra kiểu TypeScript (tsc --noEmit)
npm test         # Chạy toàn bộ unit test (vitest run)
npm run build    # Build bản tĩnh vào dist/
```
