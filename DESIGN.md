# Design System — Swiss Concrete Minimalism & Exhibition Draft

## 1. Visual Direction & Philosophy

Tài liệu kỹ thuật kết hợp triển lãm tối giản (**Swiss Concrete Minimalism × Gallery Monograph**): bề mặt vữa sáng sạch (`#fbfbfa`) hoặc than chì (`#0c0c0e`), không bo góc (`0px`), không đổ bóng trang trí, không gradient nền. Nhịp điệu thị giác được tạo bởi tỷ lệ chữ lớn-nhỏ sắc nét, đường kẻ mảnh (`1px solid`), không gian thở rộng và **một điểm nhấn duy nhất** là sắc xanh Cobalt (`#0032c8` sáng / `#6b96ff` tối).

Nguyên tắc cốt lõi:
- **Anti-AI-Slop:** Tuyệt đối không dùng card đồng loạt kiểu SaaS, không bo góc `12px–24px`, không blur glassmorphism, không pill badge sặc sỡ, không icon-trong-hộp lặp 3 cột, không ký tự em-dash (`—`), không emoji trong UI.
- **Tối đa 1 điểm nhấn màu:** Mọi yếu tố tương tác chính, điểm gốc `(0,0)`, dấu chữ thập `+` ở góc bản vẽ, và dấu chấm tiêu đề đều dùng một màu Cobalt duy nhất. Vi phạm hình học dùng Đỏ tín hiệu (`#c81e1e` / `#f87171`).
- **Không gian & Hình học thô:** Tấm vải `[0, L] × [0, W]` luôn hiện lên như bản in kỹ thuật phẳng trên bàn vẽ, với 4 dấu chữ thập `+` định vị ở góc thay vì khung bo tròn.

---

## 2. Typography

- **Typography Workbench (`index.html`):** `Bricolage Grotesque` + `IBM Plex Sans` + `IBM Plex Mono`.
- **Typography Đề bài cuộc thi (`de-bai.html`):** `STIX Two Text` (bộ serif toán học/LaTeX hỗ trợ tiếng Việt đầy đủ: tiêu đề, mục lục, văn bản chính `17.5px`, ký hiệu in nghiêng và biểu thức toán) + `IBM Plex Mono` (`\texttt` cho tọa độ, JSON, mã lỗi).

| Role | Font Family | Weights | Tracking / Leading | Rules |
| --- | --- | --- | --- | --- |
| Contest LaTeX Serif (`--font-serif`, `de-bai.html`) | `STIX Two Text`, Georgia, serif | `400`, `600`, `700` | `0` / `1.66` | Hỗ trợ tiếng Việt; văn bản chính, tiêu đề, công thức, nhãn TikZ |
| Display (`--font-display`, `index.html`) | `Bricolage Grotesque`, `IBM Plex Sans`, sans-serif | `600`, `700` | `-0.03em` / `1.0` | Hỗ trợ đầy đủ tiếng Việt |
| Body (`index.html`) | `IBM Plex Sans`, system-ui, sans-serif | `400`, `500`, `600` | `0` / `1.5` | Tối thiểu `14px` |
| Mono (`--font-mono`) | `IBM Plex Mono`, monospace | `400`, `500`, `600` | `0` / `1.5` | `tabular-nums`, kiểu `\texttt` cho mã lỗi/JSON |

---

## 3. Color Tokens

Tất cả cặp màu chữ/nền đạt WCAG AA (`>= 4.5:1` text thường, `>= 3.0:1` UI borders & đồ họa lớn). Không dùng CSS transition trên màu nền hoặc chữ khi chuyển theme để tránh lỗi render kẹt chuyển tiếp của Chromium headless.

### Light Theme (`:root`, `[data-theme="light"]`)

| Token | Value | Role |
| --- | --- | --- |
| `--color-bg-app` | `#f4f3ef` | Nền trang tổng thể (gallery limestone) |
| `--color-bg-panel` | `#fbfbfa` | Nền vùng nội dung / panel 3D (plaster) |
| `--color-bg-subtle` | `#eae8e1` | Vùng nhấn nhẹ / code pane / trạng thái phụ |
| `--color-bg-canvas` | `#f2f1ed` | Nền canvas 3D & bàn vẽ 2D |
| `--color-ink` | `#0a0a0a` | Chữ chính (India ink) |
| `--color-ink-muted` | `#52524e` | Chữ phụ, đơn vị, nhãn kỹ thuật |
| `--color-border` | `#807e76` | Đường kẻ mảnh kiến trúc (`>= 3.1:1` trên mọi nền sáng) |
| `--color-border-strong` | `#141414` | Viền nhấn mạnh / trạng thái focus / tab active |
| `--color-grid` | `#d8d6ce` | Lưới mm mờ trong bản vẽ (purely decorative) |
| `--color-accent` | `#0032c8` | International Cobalt (primary action, active indicator) |
| `--color-accent-ink` | `#ffffff` | Chữ trên nền `--color-accent` |
| `--color-ok` | `#14532d` | Trạng thái hợp lệ |
| `--color-ok-bg` | `#edf5f0` | Nền nhãn hợp lệ |
| `--color-danger` | `#c81e1e` | Vi phạm khe, tràn biên, lỗi đỏ |
| `--color-danger-bg` | `#f9eded` | Nền cảnh báo lỗi |
| `--color-warn` | `#8a4b08` | Nhắc nhở trung tính / bộ dở dang |
| `--color-plate-bg` | `#101012` | Nền phiến trưng bày mảnh rập đảo sắc `#manh-rap` |
| `--color-plate-surface` | `#17171a` | Bề mặt ô specimen trên `#manh-rap` |
| `--color-plate-border` | `#64646c` | Đường chia lưới mảnh trên `#manh-rap` |
| `--color-plate-text` | `#f4f3ef` | Chữ chính trên `#manh-rap` |
| `--color-plate-muted` | `#a6a59e` | Chữ phụ trên `#manh-rap` |
| `--color-plate-accent` | `#7ea3ff` | Đường nét Cobalt trên `#manh-rap` |

### Dark Theme (`[data-theme="dark"]`)

| Token | Value | Role |
| --- | --- | --- |
| `--color-bg-app` | `#0c0c0e` | Obsidian gallery ground |
| `--color-bg-panel` | `#131316` | Matte graphite panel |
| `--color-bg-subtle` | `#1c1c20` | Elevated code / toggle recess |
| `--color-bg-canvas` | `#0f0f12` | Canvas drafting stage |
| `--color-ink` | `#f2f1ed` | Warm chalk ink |
| `--color-ink-muted` | `#a6a59e` | Graphite secondary text |
| `--color-border` | `#6c6b66` | Hairline border (`>= 3.1:1`) |
| `--color-border-strong` | `#e4e3dc` | High-contrast rule / active edge |
| `--color-grid` | `#242429` | Subtle mm grid ticks |
| `--color-accent` | `#6b96ff` | Illuminated cobalt (`#0a0a0c` text on fill) |
| `--color-accent-ink` | `#0a0a0c` | Ink on filled cobalt controls |
| `--color-ok` | `#6ee7b7` | Valid state emerald chalk |
| `--color-ok-bg` | `#0f241d` | Valid chip surface |
| `--color-danger` | `#f87171` | Error vermilion tint |
| `--color-danger-bg` | `#2a1214` | Error surface |
| `--color-warn` | `#fbbf24` | Warning amber |
| `--color-plate-bg` | `#17171b` | Dark mode exhibition band |
| `--color-plate-surface` | `#1e1e23` | Dark mode plate cell |
| `--color-plate-border` | `#6e6d68` | Plate cell hairline |
| `--color-plate-text` | `#f4f3ef` | Plate primary ink |
| `--color-plate-muted` | `#adaca6` | Plate secondary ink |
| `--color-plate-accent` | `#7ea3ff` | Plate cobalt accent |

---

## 4. Geometry, Layout & Spacing

- **Sharp Architectural Radii:** `--radius-sm: 0px`, `--radius-md: 0px`, `--radius-pill: 0px`. Không có `border-radius` cong ở bất kỳ nút, thẻ, input hay panel nào.
- **Shadows:** `--shadow-float: none` (dùng viền `1px solid var(--color-border-strong)` thay thế).
- **Layout `de-bai.html` (Đề bài cuộc thi — Docs Shell + Single-Column LaTeX/ICPC Monograph):**
  1. `Running Header (.contest-bar)`: thanh tiêu đề trang ghim đầu trang (`Bài A · Sơ đồ cắt vải 2D`), chuyển ngôn ngữ `VI | EN` và nút đổi nền sáng/tối.
  2. `Left TOC Sidebar (.docs-sidebar)`: thanh mục lục cuộn độc lập bên trái (`256px`, sticky `top: 53px`) liệt kê các mục `0–5` và 4 mục con `2.1–2.4` kèm `Bảng 1`; bấm để cuộn thẳng và chuyển tab tương ứng, tự đánh dấu theo vị trí cuộn (`scroll-spy`). Trên `< 1040px` thu thành thanh mở rộng `#toc-mobile-toggle`.
  3. `Problem Masthead (.problem-header)`: bố cục 1 cột (`max-width: 820px`), nút `In đặc tả` (`#print-sheet-btn`), `<h1>`, và dải `.spec-strip` nằm giữa hai gạch ngang.
  4. `1–5`: nội dung đề bài chuẩn học thuật, khối công thức `.math-block` viền trái, `Hình 1` & `Hình 2` vẽ trực tiếp lên nền giấy không đóng khung, bảng Booktabs (`Bảng 1` & `#manh-rap`), mục làm rõ `<details>` + colophon footer + `@media print`.

---

## 5. Motion Budget (`/animate`)

- **Curves:**
  - `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)` (entrance, drawer, state switch, FAQ icon).
  - `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)` (3D camera transitions / tab transitions).
- **Properties:** CHỈ animate `transform` và `opacity`. Tuyệt đối không viết `transition: all`, không transition màu chữ/nền khi đổi `[data-theme]`.
- **Tactile Feedback:** Mọi button/tab/control dùng `transition: transform 160ms var(--ease-out)` và `:active { transform: scale(0.97); }`.
- **Hover Discipline:** Mọi hiệu ứng `:hover` có dịch chuyển phải nằm trong `@media (hover: hover) and (pointer: fine)`.
- **Reduced Motion:** Trong `@media (prefers-reduced-motion: reduce)`, vô hiệu hóa keyframe/slide entrance và đặt thời lượng tối giản hoặc tắt hẳn chuyển động 3D rơi mảnh.
- **Tap Targets & Readability:** Trên mobile (`<= 768px` / `390px`), mọi control tương tác có `min-height: 44px; min-width: 44px`, không có chữ `< 12px` (tất cả SVG `<text>` dùng `font-size >= 13px`).
