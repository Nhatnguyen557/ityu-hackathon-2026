import type { Rotation } from './geometry.ts';
import type { GapPreset } from './landingRules.ts';

export type Lang = 'vi' | 'en';

export interface PieceCopy {
  label: string;
  note: string;
}

export interface ErrorRowCopy {
  code: string;
  condition: string;
  effect: string;
}

export interface FaqRowCopy {
  question: string;
  answer: string;
}

export interface TocSubItem {
  id: string;
  label: string;
  tab?: 'rot' | 'gap' | 'edge' | 'kit';
}

export interface TocItem {
  id: string;
  label: string;
  children?: TocSubItem[];
}

export interface LandingCopy {
  docTitle: string;
  skipLink: string;
  contestTitle: string;
  themeToDark: string;
  themeToLight: string;
  themeAriaLabel: string;
  langAriaLabel: string;
  tocHeading: string;
  tocMobileBtn: string;
  tocAriaLabel: string;
  tocItems: TocItem[];
  headingH1: string;
  specs: {
    domainLabel: string;
    domainValue: string;
    transformLabel: string;
    transformValue: string;
    clearanceLabel: string;
    clearanceValue: string;
    rankingLabel: string;
    rankingValue: string;
  };
  sec1: {
    heading: string;
    p1: string;
    p2: string;
    equationsHtml: string;
    mathNote: string;
    mathAriaLabel: string;
    fig1AriaLabel: string;
    fig1LengthLabel: string;
    fig1PieceLabel: string;
    fig1CaptionPrefix: string;
    fig1CaptionRest: string;
  };
  sec2: {
    heading: string;
    rules: { num: string; title: string; body: string }[];
    tabAriaLabel: string;
    tabs: { rot: string; gap: string; edge: string; kit: string };
    controlsAriaLabel: string;
    rotSvgAria: (rot: Rotation) => string;
    rotValidHead: (rot: Rotation) => string;
    rotMirrorHead: string;
    rotLeftLabel: string;
    rotRightLabel: string;
    rotVerdictCode: (rot: Rotation, matchesMirror: boolean) => string;
    rotVerdictDetail: (rot: Rotation) => string;
    rotCaption: string;
    gapSvgAria: (distStr: string) => string;
    gapSvgAxis: (distStr: string) => string;
    gapPresets: { id: GapPreset; label: string }[];
    gapVerdictCode: (pass: boolean, distStr: string) => string;
    gapVerdictDetail: (pass: boolean, distStr: string) => string;
    gapCaption: string;
    edgeSvgAria: string;
    edgeLeftAxis: string;
    edgeStatusText: (mode: 'touch' | 'out') => string;
    edgeModes: { id: 'touch' | 'out'; label: string }[];
    edgeVerdictCode: (valid: boolean) => string;
    edgeVerdictDetail: (valid: boolean) => string;
    edgeCaption: string;
    kitSvgAria: (sleeves: number) => string;
    kitRequirementAxis: string;
    kitPlacedText: (sleeves: number, n: number) => string;
    kitSleeveOption: (count: number) => string;
    kitVerdictCode: (valid: boolean, n: number, waFormatted: string) => string;
    kitVerdictDetail: (valid: boolean) => string;
    kitCaption: string;
  };
  sec3: {
    heading: string;
    intro: string;
    transformEqHtml: string;
    inputLabel: string;
    outputLabel: string;
    tableCaption: string;
    tableHeaders: [string, string, string];
    errors: ErrorRowCopy[];
  };
  sec4: {
    heading: string;
    intro: string;
    tableAriaLabel: string;
    headers: [string, string, string, string];
    qtyDataLabel: string;
    areaDataLabel: string;
    totalRowTitle: string;
    totalCountText: string;
    pieces: Record<string, PieceCopy>;
  };
  sec5: {
    heading: string;
    faqs: FaqRowCopy[];
  };
}

const TEX_BRACE_SVG = `<svg class="tex-brace" viewBox="0 0 14 76" width="12" preserveAspectRatio="none" aria-hidden="true"><path d="M 13 2 C 7 2 7 7 7 15 L 7 29 C 7 35 4 38 1 38 C 4 38 7 41 7 47 L 7 61 C 7 69 7 74 13 74" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" vector-effect="non-scaling-stroke" /></svg>`;

export const LANDING_COPY: Record<Lang, LandingCopy> = {
  vi: {
    docTitle: 'Hackathon 2026 - Sơ đồ cắt vải 2D',
    skipLink: 'Chuyển tới nội dung đề bài',
    contestTitle: 'Hackathon 2026 - Sơ đồ cắt vải 2D',
    themeToDark: 'Nền tối',
    themeToLight: 'Nền sáng',
    themeAriaLabel: 'Chuyển đổi chế độ hiển thị sáng hoặc tối',
    langAriaLabel: 'Chọn ngôn ngữ hiển thị đề bài',
    tocHeading: 'Mục lục',
    tocMobileBtn: 'Mục lục đặc tả',
    tocAriaLabel: 'Thanh mục lục điều hướng đề bài',
    tocItems: [
      { id: 'tong-quan', label: '0. Thông số tổng quan' },
      { id: 'phat-bieu', label: '1. Mô tả bài toán' },
      {
        id: 'rang-buoc',
        label: '2. Điều kiện hợp lệ',
        children: [
          { id: 'rang-buoc', tab: 'rot', label: '2.1 Phép quay & phản xạ' },
          { id: 'rang-buoc', tab: 'gap', label: '2.2 Khe dao cắt g ≥ 1 mm' },
          { id: 'rang-buoc', tab: 'edge', label: '2.3 Biên tấm vải' },
          { id: 'rang-buoc', tab: 'kit', label: '2.4 Bộ hoàn chỉnh' },
        ],
      },
      {
        id: 'dinh-dang',
        label: '3. Định dạng & Cách chấm',
      },
      { id: 'manh-rap', label: '4. Ví dụ minh họa' },
      { id: 'hoi-dap', label: '5. Ghi chú' },
    ],
    headingH1: 'Hackathon 2026 - Sơ đồ cắt vải 2D',
    specs: {
      domainLabel: 'Miền tấm vải',
      domainValue:
        '<span class="tex-inline">[0, <var>L</var>] × [0, <var>W</var>]</span> <span class="spec-sub">(<var>L</var>, <var>W</var> ∈ ℤ<sup>+</sup>, đơn vị mm)</span>',
      transformLabel: 'Phép biến đổi',
      transformValue:
        '<span class="tex-inline">Xoay <var>θ</var> ∈ {0°, 90°, 180°, 270°}</span> <span class="spec-sub">(cấm phản xạ / lật gương)</span>',
      clearanceLabel: 'Khe dao cắt',
      clearanceValue:
        '<span class="tex-inline">dist(<var>P</var><sub><var>a</var></sub>, <var>P</var><sub><var>b</var></sub>) ≥ <var>g</var></span> <span class="spec-sub">(mặc định <var>g</var> = 1 mm; không tính mép vải)</span>',
      rankingLabel: 'Xếp hạng',
      rankingValue:
        'Tối thiểu hóa <var>WA</var> <span class="spec-sub">(hòa <var>WA</var> xét thời gian chạy nhỏ hơn)</span>',
    },
    sec1: {
      heading: '1. Mô tả bài toán',
      p1: 'Cho một tấm vải hình chữ nhật kích thước chiều dài <var>L</var> và chiều rộng <var>W</var> (<span class="tex-inline"><var>L</var>, <var>W</var> ∈ ℤ<sup>+</sup></span>, đơn vị milimét). Một <em>bộ sản phẩm</em> bao gồm <var>m</var> loại mảnh rập <span class="tex-inline"><var>P</var><sub>1</sub>, …, <var>P</var><sub><var>m</var></sub></span>; mỗi <span class="tex-inline"><var>P</var><sub><var>i</var></sub></span> là một đa giác đơn trên lưới nguyên (không tự cắt cạnh, có thể lõm, không chứa lỗ) với số lượng cố định <span class="tex-inline"><var>c</var><sub><var>i</var></sub> = <span class="mono">count</span></span> trong mỗi bộ.',
      p2: 'Hãy bố trí số lượng lớn nhất các bộ hoàn chỉnh (<var>n</var> bộ có thành phần giống hệt nhau) lên tấm vải sao cho toàn bộ các ràng buộc hình học đều được thỏa mãn và tổng diện tích vải thừa <var>WA</var> đạt giá trị nhỏ nhất. Nếu hai phương án có cùng <var>WA</var>, lời giải có thời gian chạy nhỏ hơn sẽ xếp trên.',
      equationsHtml: `<div class="tex-equations">
        <div class="tex-eq-row">
          <div class="tex-eq-body">
            <span><var>A</var><sub>bộ</sub> =</span>
            <span class="tex-sum">
              <span class="tex-sum-upper"><var>m</var></span>
              <span class="tex-sum-sym">∑</span>
              <span class="tex-sum-lower"><var>i</var> = 1</span>
            </span>
            <span><var>c</var><sub><var>i</var></sub> · Area(<var>P</var><sub><var>i</var></sub>) &nbsp;(mm²)</span>
          </div>
          <span class="tex-eq-tag">(1)</span>
        </div>

        <div class="tex-eq-row">
          <div class="tex-eq-body">
            <span><var>WA</var> =</span>
            <div class="tex-cases">
              ${TEX_BRACE_SVG}
              <div class="tex-cases-rows">
                <span><var>L</var> · <var>W</var> − <var>n</var> · <var>A</var><sub>bộ</sub></span>
                <span class="tex-cond">nếu lời giải hợp lệ</span>
                <span><var>L</var> · <var>W</var></span>
                <span class="tex-cond">nếu có ít nhất một lỗi (<var>n</var> = 0)</span>
              </div>
            </div>
          </div>
          <span class="tex-eq-tag">(2)</span>
        </div>

        <div class="tex-eq-row">
          <div class="tex-eq-body">
            <span><var>util</var> =</span>
            <div class="tex-frac">
              <span class="tex-frac-num"><var>n</var> · <var>A</var><sub>bộ</sub></span>
              <span class="tex-frac-den"><var>L</var> · <var>W</var></span>
            </div>
            <span>∈ [0, 1]</span>
          </div>
          <span class="tex-eq-tag">(3)</span>
        </div>
      </div>`,
      mathNote:
        'Quy tắc phạt toàn cục: chỉ cần tồn tại một vi phạm hình học bất kỳ hoặc một bộ chưa đủ số lượng mảnh, toàn bộ lời giải bị tính không hợp lệ (n = 0, WA = L · W, util = 0).',
      mathAriaLabel: 'Các phương trình (1), (2), (3) xác định diện tích một bộ, diện tích vải thừa và tỉ lệ sử dụng vải',
      fig1AriaLabel:
        'Hình 1: Miền tấm vải [0, L] × [0, W], đa giác đơn P và khoảng hở tối thiểu g ≥ 1 mm giữa hai mảnh',
      fig1LengthLabel: 'Chiều dài L (mm)',
      fig1PieceLabel: 'Đa giác đơn P',
      fig1CaptionPrefix: 'Hình 1.',
      fig1CaptionRest:
        'Miền tấm vải nguyên <span class="tex-inline">[0, <var>L</var>] × [0, <var>W</var>]</span>, đa giác đơn lõm <var>P</var> và khoảng hở giữa hai mảnh <span class="tex-inline"><var>g</var> ≥ 1 mm</span>.',
    },
    sec2: {
      heading: '2. Điều kiện hợp lệ',
      rules: [
        {
          num: '2.1',
          title: 'Tập phép quay hợp lệ (không lật):',
          body: 'Mỗi mảnh chỉ được quay góc <span class="tex-inline"><var>rot</var> ∈ {0°, 90°, 180°, 270°}</span> ngược chiều kim đồng hồ quanh gốc <span class="mono">(0, 0)</span>; phép đối xứng gương bị cấm. Do đó, các mảnh đối xứng trái và phải được khai báo thành hai loại tách biệt trong đề bài.',
        },
        {
          num: '2.2',
          title: 'Khe dao cắt giữa các mảnh:',
          body: 'Với mọi cặp mảnh phân biệt <span class="tex-inline"><var>P</var><sub><var>a</var></sub>, <var>P</var><sub><var>b</var></sub></span>, khoảng cách Euclid nhỏ nhất phải thỏa mãn <span class="tex-inline">dist(<var>P</var><sub><var>a</var></sub>, <var>P</var><sub><var>b</var></sub>) ≥ <var>g</var></span> (mặc định <span class="tex-inline"><var>g</var> = 1 mm</span>). Hai mảnh chạm nhau (<span class="mono">0 mm</span>) là không hợp lệ.',
        },
        {
          num: '2.3',
          title: 'Nằm trọn trong tấm vải:',
          body: 'Mọi đỉnh sau biến đổi của từng mảnh phải có tọa độ nguyên nằm trong miền chữ nhật <span class="tex-inline">[0, <var>L</var>] × [0, <var>W</var>]</span>. Khe <var>g</var> không áp dụng giữa mảnh và bốn cạnh mép vải, nên mảnh được phép chạm sát biên.',
        },
        {
          num: '2.4',
          title: 'Hoàn chỉnh từng bộ:',
          body: 'Mỗi bộ (theo chỉ số <span class="mono">kit</span>) xuất hiện trong lời giải bắt buộc phải chứa đủ mọi loại mảnh với đúng số lượng <span class="tex-inline"><var>c</var><sub><var>i</var></sub> = <span class="mono">count</span></span>. Nếu có bộ thừa hoặc thiếu mảnh (bộ dở dang), cả lời giải bị chấm không hợp lệ.',
        },
      ],
      tabAriaLabel: 'Chọn ràng buộc hình học để kiểm chứng',
      tabs: {
        rot: '2.1 Phép quay & phản xạ',
        gap: '2.2 Khe g ≥ 1 mm',
        edge: '2.3 Biên tấm vải',
        kit: '2.4 Bộ hoàn chỉnh',
      },
      controlsAriaLabel: 'Tùy chọn tham số kiểm chứng',
      rotSvgAria: (rot) =>
        `Minh họa phép quay ${rot} độ so với mảnh đối xứng gương bị cấm lật`,
      rotValidHead: (rot) => `Quay ${rot}° (Hợp lệ)`,
      rotMirrorHead: 'Lật gương (Cấm)',
      rotLeftLabel: 'than_truoc_trai',
      rotRightLabel: 'than_truoc_phai',
      rotVerdictCode: (rot, matchesMirror) =>
        `rot = ${rot}° | matchesMirror = ${matchesMirror ? 'true' : 'false'}`,
      rotVerdictDetail: (rot) =>
        `Phép quay ${rot}° quanh (0,0) bảo toàn hướng biên đa giác gốc, không thể biến đổi than_truoc_trai thành cấu hình gương than_truoc_phai.`,
      rotCaption:
        'Hình 2a. Phép quay trực giao 2D bảo toàn định hướng thuận tay của đa giác.',
      gapSvgAria: (distStr) =>
        `Minh họa khoảng cách Euclid giữa hai đa giác đạt ${distStr} milimét`,
      gapSvgAxis: (distStr) => `dist = ${distStr} mm (yêu cầu ≥ 1.00 mm)`,
      gapPresets: [
        { id: 'touch', label: '0 mm (chạm nhau)' },
        { id: 'slanted_fail', label: '0,8 mm (cạnh xiên)' },
        { id: 'exact_1', label: '1 mm (vừa đạt)' },
        { id: 'gap_2', label: '2 mm' },
        { id: 'gap_5', label: '5 mm' },
      ],
      gapVerdictCode: (pass, distStr) =>
        pass
          ? `VALID | dist = ${distStr} mm ≥ g (1.00 mm)`
          : `GAP_VIOLATION | dist = ${distStr} mm < g (1.00 mm)`,
      gapVerdictDetail: (pass, distStr) =>
        pass
          ? `Khoảng cách nhỏ nhất giữa hai đa giác là ${distStr} mm, đạt ngưỡng khe dao cắt g ≥ 1 mm.`
          : `Khoảng cách nhỏ nhất bằng ${distStr} mm (< 1 mm); phép kiểm tra phân số chính xác BigInt phát hiện GAP_VIOLATION.`,
      gapCaption:
        'Hình 2b. Kiểm tra bất đẳng thức bình phương khoảng cách điểm–đoạn bằng số nguyên BigInt chính xác tuyệt đối.',
      edgeSvgAria: 'Minh họa mảnh chạm mép trái x = 0 và vượt biên x = -12',
      edgeLeftAxis: 'x = 0 (mép vải)',
      edgeStatusText: (mode) =>
        mode === 'touch'
          ? 'x = 0 : chạm mép vải [HỢP LỆ]'
          : 'x = -12 : vượt biên [OUT_OF_SHEET]',
      edgeModes: [
        { id: 'touch', label: 'Chạm biên (x = 0)' },
        { id: 'out', label: 'Vượt biên (x = -12)' },
      ],
      edgeVerdictCode: (valid) =>
        valid
          ? 'VALID | Mọi đỉnh ∈ [0, L] × [0, W]'
          : 'OUT_OF_SHEET | Tồn tại đỉnh x < 0 -> n = 0',
      edgeVerdictDetail: (valid) =>
        valid
          ? 'Khe dao g không áp dụng giữa mảnh và mép tấm vải; mảnh chạm trực tiếp vào x = 0 vẫn hợp lệ.'
          : 'Có đỉnh sau biến đổi nằm ngoài phạm vi [0, L] × [0, W].',
      edgeCaption:
        'Hình 2c. Mép ngoài [0, L] × [0, W] cho phép mảnh tiếp xúc nhưng không được phép vượt ra ngoài.',
      kitSvgAria: (sleeves) =>
        `Minh họa bộ 0 đặt 1 thân áo và ${sleeves} tay áo`,
      kitRequirementAxis: 'Quy định 1 bộ: 1 thân + 2 tay',
      kitPlacedText: (sleeves, n) =>
        `Hiện đặt: 1 thân + ${sleeves} tay -> n = ${n}`,
      kitSleeveOption: (count) => `${count} tay áo`,
      kitVerdictCode: (valid, n, waFormatted) =>
        valid
          ? `VALID | n = ${n} | WA = ${waFormatted} mm²`
          : `INCOMPLETE_KIT | n = 0 | WA = ${waFormatted} mm²`,
      kitVerdictDetail: (valid) =>
        valid
          ? 'Bộ 0 đủ đúng số lượng thành phần count cho tất cả các loại mảnh.'
          : 'Bộ 0 thiếu hoặc thừa tay áo so với count = 2; toàn bộ lời giải bị loại (n = 0).',
      kitCaption:
        'Hình 2d. Sự tồn tại của một bộ dở dang làm vô hiệu hóa toàn bộ phương án.',
    },
    sec3: {
      heading: '3. Định dạng & Cách chấm',
      intro:
        'Đầu vào (<span class="mono">problem.json</span>) mô tả kích thước tấm vải <span class="tex-inline"><var>L</var>, <var>W</var></span>, khe <var>g</var> và danh sách các đa giác gốc. Đầu ra (<span class="mono">solution.json</span>) liệt kê các phép đặt <span class="mono">(piece, kit, rot, x, y)</span>; phép biến đổi luôn thực hiện <strong>xoay góc <var>rot</var> quanh gốc <span class="mono">(0, 0)</span> của đa giác gốc trước, sau đó tịnh tiến theo <span class="mono">(x, y)</span></strong>:',
      transformEqHtml: `<div class="math-block" aria-label="Phương trình (4) xác định thứ tự phép xoay và tịnh tiến">
        <div class="tex-equations">
          <div class="tex-eq-row">
            <div class="tex-eq-body">
              <span>(<var>u'</var>, <var>v'</var>) = <var>R</var><sub><var>rot</var></sub>(<var>u</var>, <var>v</var>) + (<var>x</var>, <var>y</var>), &nbsp; <var>rot</var> ∈ {0°, 90°, 180°, 270°}, &nbsp; <var>x</var>, <var>y</var> ∈ ℤ</span>
            </div>
            <span class="tex-eq-tag">(4)</span>
          </div>
        </div>
      </div>`,
      inputLabel: 'Đầu vào · problem.json',
      outputLabel: 'Lời giải · solution.json',
      tableCaption: 'Bảng 1. Các mã lỗi được kiểm tra theo thứ tự trong trình chấm',
      tableHeaders: ['Mã lỗi', 'Điều kiện vi phạm', 'Giá trị trả về'],
      errors: [
        {
          code: 'UNKNOWN_PIECE',
          condition: 'Trường piece không khớp với bất kỳ id nào trong problem.json',
          effect: 'n = 0, WA = L · W',
        },
        {
          code: 'BAD_ROTATION',
          condition: 'Góc xoay rot không nằm trong tập {0, 90, 180, 270}',
          effect: 'n = 0, WA = L · W',
        },
        {
          code: 'NON_INTEGER',
          condition: 'Tọa độ tịnh tiến x hoặc y không phải số nguyên',
          effect: 'n = 0, WA = L · W',
        },
        {
          code: 'NOT_SIMPLE',
          condition: 'Đa giác gốc suy biến hoặc có hai cạnh không kề cắt nhau',
          effect: 'n = 0, WA = L · W',
        },
        {
          code: 'OUT_OF_SHEET',
          condition: 'Có ít nhất một đỉnh sau biến đổi nằm ngoài [0, L] × [0, W]',
          effect: 'n = 0, WA = L · W',
        },
        {
          code: 'GAP_VIOLATION',
          condition: 'Hai đa giác bất kỳ chồng lên nhau hoặc cách nhau < g mm',
          effect: 'n = 0, WA = L · W',
        },
        {
          code: 'INCOMPLETE_KIT',
          condition: 'Một chỉ số kit thiếu hoặc thừa số lượng mảnh so với count',
          effect: 'n = 0, WA = L · W',
        },
      ],
    },
    sec4: {
      heading: '4. Ví dụ minh họa',
      intro:
        'Bộ dữ liệu tham chiếu mô phỏng một bộ áo gồm <span class="tex-inline"><var>m</var> = 6</span> loại mảnh trên tấm vải <span class="tex-inline"><var>L</var> = 1.500 mm, <var>W</var> = 1.000 mm, <var>g</var> = 1 mm</span> (tổng <span class="mono">7</span> mảnh mỗi bộ). Hai mảnh thân trước trái và thân trước phải là ảnh gương của nhau và được định nghĩa riêng biệt.',
      tableAriaLabel: 'Bảng thông số sáu loại mảnh rập trong bộ mẫu tham chiếu',
      headers: ['Hình học', 'Loại mảnh & mô tả hình học', 'SL / bộ', 'Diện tích'],
      qtyDataLabel: 'SL / bộ',
      areaDataLabel: 'Diện tích',
      totalRowTitle: 'Tổng 1 bộ hoàn chỉnh (m = 6 loại mảnh)',
      totalCountText: '7 mảnh',
      pieces: {
        than_truoc_trai: {
          label: 'Thân trước trái',
          note: 'Đa giác đơn lõm tại đường cổ, nách và eo',
        },
        than_truoc_phai: {
          label: 'Thân trước phải',
          note: 'Ảnh phản xạ gương của thân trước trái (loại riêng)',
        },
        than_sau: {
          label: 'Thân sau',
          note: 'Đa giác đơn lõm đối xứng trục qua nách và cổ sau',
        },
        tay_ao: {
          label: 'Tay áo',
          note: 'Cần đúng 2 mảnh trên mỗi bộ hoàn chỉnh (count = 2)',
        },
        co_ao: {
          label: 'Cổ áo',
          note: 'Dải đa giác lõm uốn cong',
        },
        tui_ao: {
          label: 'Túi áo',
          note: 'Ngũ giác lồi đáy nhọn',
        },
      },
    },
    sec5: {
      heading: '5. Ghi chú',
      faqs: [
        {
          question: 'Thứ tự xoay rot và tịnh tiến (x, y) có thay đổi được không?',
          answer:
            'Không. Theo quy ước của trình chấm, mỗi đỉnh (u, v) của đa giác gốc phải xoay góc rot ngược chiều kim đồng hồ quanh (0, 0) trước, rồi mới cộng thêm (x, y).',
        },
        {
          question: 'Khe dao g = 1 mm có bắt buộc giữa mảnh và bốn cạnh mép vải không?',
          answer:
            'Không. Khe g chỉ kiểm tra giữa từng cặp mảnh bất kỳ với nhau. Mảnh đặt tiếp xúc với biên x = 0, x = L, y = 0 hoặc y = W vẫn hoàn toàn hợp lệ.',
        },
        {
          question: 'Tại sao thân trước trái và thân trước phải không thể gộp làm một loại?',
          answer:
            'Đề bài không cho phép lật mặt mảnh rập. Phép quay phẳng trong {0°, 90°, 180°, 270°} bảo toàn định hướng thuận tay nên không thể tạo ra ảnh gương.',
        },
        {
          question: 'Nếu còn khoảng trống nhỏ, đặt dư một mảnh lẻ của bộ tiếp theo thì chấm thế nào?',
          answer:
            'Toàn bộ lời giải bị chấm không hợp lệ (INCOMPLETE_KIT), trả về n = 0, WA = L · W và util = 0.',
        },
      ],
    },
  },

  en: {
    docTitle: 'Hackathon 2026 - 2D Garment Cutting Stock',
    skipLink: 'Skip to problem description',
    contestTitle: 'Hackathon 2026 - 2D Garment Cutting Stock',
    themeToDark: 'Dark',
    themeToLight: 'Light',
    themeAriaLabel: 'Toggle light or dark appearance',
    langAriaLabel: 'Switch statement language',
    tocHeading: 'Contents',
    tocMobileBtn: 'Contents',
    tocAriaLabel: 'Problem specification table of contents',
    tocItems: [
      { id: 'tong-quan', label: '0. Overview' },
      { id: 'phat-bieu', label: '1. Problem Description' },
      {
        id: 'rang-buoc',
        label: '2. Validity Constraints',
        children: [
          { id: 'rang-buoc', tab: 'rot', label: '2.1 Rotations & Mirror' },
          { id: 'rang-buoc', tab: 'gap', label: '2.2 Clearance g ≥ 1 mm' },
          { id: 'rang-buoc', tab: 'edge', label: '2.3 Sheet Boundary' },
          { id: 'rang-buoc', tab: 'kit', label: '2.4 Complete Kits' },
        ],
      },
      {
        id: 'dinh-dang',
        label: '3. Input/Output & Judging',
      },
      { id: 'manh-rap', label: '4. Sample Case' },
      { id: 'hoi-dap', label: '5. Notes' },
    ],
    headingH1: 'Hackathon 2026 - 2D Garment Cutting Stock',
    specs: {
      domainLabel: 'Sheet Domain',
      domainValue:
        '<span class="tex-inline">[0, <var>L</var>] × [0, <var>W</var>]</span> <span class="spec-sub">(<var>L</var>, <var>W</var> ∈ ℤ<sup>+</sup>, in mm)</span>',
      transformLabel: 'Allowed Motion',
      transformValue:
        '<span class="tex-inline">Rotate <var>θ</var> ∈ {0°, 90°, 180°, 270°}</span> <span class="spec-sub">(reflection / flipping prohibited)</span>',
      clearanceLabel: 'Cutting Clearance',
      clearanceValue:
        '<span class="tex-inline">dist(<var>P</var><sub><var>a</var></sub>, <var>P</var><sub><var>b</var></sub>) ≥ <var>g</var></span> <span class="spec-sub">(default <var>g</var> = 1 mm; sheet edges exempt)</span>',
      rankingLabel: 'Ranking Criterion',
      rankingValue:
        'Minimize <var>WA</var> <span class="spec-sub">(ties broken by lower execution time)</span>',
    },
    sec1: {
      heading: '1. Problem Description',
      p1: 'You are given a rectangular fabric sheet of length <var>L</var> and width <var>W</var> (<span class="tex-inline"><var>L</var>, <var>W</var> ∈ ℤ<sup>+</sup></span>, in millimeters). A <em>complete garment kit</em> comprises <var>m</var> distinct pattern types <span class="tex-inline"><var>P</var><sub>1</sub>, …, <var>P</var><sub><var>m</var></sub></span>, where each <span class="tex-inline"><var>P</var><sub><var>i</var></sub></span> is an integer-vertex simple polygon (non-self-intersecting, possibly concave, hole-free) required with fixed multiplicity <span class="tex-inline"><var>c</var><sub><var>i</var></sub> = <span class="mono">count</span></span> per kit.',
      p2: 'Find a valid placement maximizing the number <var>n</var> of identical complete kits cut from the sheet so that the remaining waste area <var>WA</var> is minimized. Among submissions achieving identical <var>WA</var>, the faster execution wins.',
      equationsHtml: `<div class="tex-equations">
        <div class="tex-eq-row">
          <div class="tex-eq-body">
            <span><var>A</var><sub>kit</sub> =</span>
            <span class="tex-sum">
              <span class="tex-sum-upper"><var>m</var></span>
              <span class="tex-sum-sym">∑</span>
              <span class="tex-sum-lower"><var>i</var> = 1</span>
            </span>
            <span><var>c</var><sub><var>i</var></sub> · Area(<var>P</var><sub><var>i</var></sub>) &nbsp;(mm²)</span>
          </div>
          <span class="tex-eq-tag">(1)</span>
        </div>

        <div class="tex-eq-row">
          <div class="tex-eq-body">
            <span><var>WA</var> =</span>
            <div class="tex-cases">
              ${TEX_BRACE_SVG}
              <div class="tex-cases-rows">
                <span><var>L</var> · <var>W</var> − <var>n</var> · <var>A</var><sub>kit</sub></span>
                <span class="tex-cond">if the placement is valid</span>
                <span><var>L</var> · <var>W</var></span>
                <span class="tex-cond">if any violation occurs (<var>n</var> = 0)</span>
              </div>
            </div>
          </div>
          <span class="tex-eq-tag">(2)</span>
        </div>

        <div class="tex-eq-row">
          <div class="tex-eq-body">
            <span><var>util</var> =</span>
            <div class="tex-frac">
              <span class="tex-frac-num"><var>n</var> · <var>A</var><sub>kit</sub></span>
              <span class="tex-frac-den"><var>L</var> · <var>W</var></span>
            </div>
            <span>∈ [0, 1]</span>
          </div>
          <span class="tex-eq-tag">(3)</span>
        </div>
      </div>`,
      mathNote:
        'Strict zero-tolerance rule: any single geometric violation or incomplete kit invalidates the entire solution, yielding n = 0, WA = L · W, and util = 0.',
      mathAriaLabel: 'Equations (1), (2), and (3) defining kit area, waste area WA, and fabric utilization',
      fig1AriaLabel:
        'Figure 1: Sheet domain [0, L] × [0, W], concave simple polygon P, and minimum clearance g ≥ 1 mm',
      fig1LengthLabel: 'Sheet length L (mm)',
      fig1PieceLabel: 'Simple polygon P',
      fig1CaptionPrefix: 'Figure 1.',
      fig1CaptionRest:
        'Integer sheet domain <span class="tex-inline">[0, <var>L</var>] × [0, <var>W</var>]</span>, concave simple polygon <var>P</var>, and pairwise separation <span class="tex-inline"><var>g</var> ≥ 1 mm</span>.',
    },
    sec2: {
      heading: '2. Validity Constraints',
      rules: [
        {
          num: '2.1',
          title: 'Allowed rotations (no reflection):',
          body: 'Each placed polygon may be rotated solely by <span class="tex-inline"><var>rot</var> ∈ {0°, 90°, 180°, 270°}</span> counterclockwise about <span class="mono">(0, 0)</span>. Flipping (reflection) is prohibited; mirrored left and right parts are modeled as distinct piece types.',
        },
        {
          num: '2.2',
          title: 'Pairwise cutting clearance:',
          body: 'Every distinct pair of placed pieces <span class="tex-inline"><var>P</var><sub><var>a</var></sub>, <var>P</var><sub><var>b</var></sub></span> must maintain Euclidean separation <span class="tex-inline">dist(<var>P</var><sub><var>a</var></sub>, <var>P</var><sub><var>b</var></sub>) ≥ <var>g</var></span> (default <span class="tex-inline"><var>g</var> = 1 mm</span>). Zero-distance touching fails.',
        },
        {
          num: '2.3',
          title: 'Containment within sheet:',
          body: 'All transformed vertices must remain integers within <span class="tex-inline">[0, <var>L</var>] × [0, <var>W</var>]</span>. Clearance <var>g</var> is not enforced against the four outer sheet boundaries, so touching the edges is permitted.',
        },
        {
          num: '2.4',
          title: 'Kit completeness:',
          body: 'Every <span class="mono">kit</span> present in the solution must contain all pattern types in their exact quantities <span class="tex-inline"><var>c</var><sub><var>i</var></sub> = <span class="mono">count</span></span>. Leaving any partial kit invalidates the entire solution.',
        },
      ],
      tabAriaLabel: 'Select constraint verification diagram',
      tabs: {
        rot: '2.1 Rotations & Mirror',
        gap: '2.2 Clearance g ≥ 1 mm',
        edge: '2.3 Sheet Boundary',
        kit: '2.4 Complete Kits',
      },
      controlsAriaLabel: 'Interactive constraint parameters',
      rotSvgAria: (rot) =>
        `Comparison of ${rot} degree rotation against prohibited mirror reflection`,
      rotValidHead: (rot) => `Rotate ${rot}° (Valid)`,
      rotMirrorHead: 'Mirror (Forbidden)',
      rotLeftLabel: 'than_truoc_trai',
      rotRightLabel: 'than_truoc_phai',
      rotVerdictCode: (rot, matchesMirror) =>
        `rot = ${rot}° | matchesMirror = ${matchesMirror ? 'true' : 'false'}`,
      rotVerdictDetail: (rot) =>
        `Rotating by ${rot}° about (0,0) preserves orientation and cannot map than_truoc_trai onto its mirror counterpart than_truoc_phai.`,
      rotCaption:
        'Figure 2a. Proper planar rotations preserve polygon handedness.',
      gapSvgAria: (distStr) =>
        `Euclidean separation between two polygons measuring ${distStr} mm`,
      gapSvgAxis: (distStr) => `dist = ${distStr} mm (required ≥ 1.00 mm)`,
      gapPresets: [
        { id: 'touch', label: '0 mm (touching)' },
        { id: 'slanted_fail', label: '0.8 mm (oblique)' },
        { id: 'exact_1', label: '1 mm (exact pass)' },
        { id: 'gap_2', label: '2 mm' },
        { id: 'gap_5', label: '5 mm' },
      ],
      gapVerdictCode: (pass, distStr) =>
        pass
          ? `VALID | dist = ${distStr} mm ≥ g (1.00 mm)`
          : `GAP_VIOLATION | dist = ${distStr} mm < g (1.00 mm)`,
      gapVerdictDetail: (pass, distStr) =>
        pass
          ? `Minimum Euclidean distance is ${distStr} mm, satisfying g ≥ 1 mm.`
          : `Minimum Euclidean distance is ${distStr} mm (< 1 mm); exact BigInt rational arithmetic flags GAP_VIOLATION.`,
      gapCaption:
        'Figure 2b. Exact BigInt rational squared point-to-segment test avoids floating-point error.',
      edgeSvgAria: 'Piece touching x = 0 edge compared against out-of-bounds x = -12',
      edgeLeftAxis: 'x = 0 (sheet edge)',
      edgeStatusText: (mode) =>
        mode === 'touch'
          ? 'x = 0 : edge contact [VALID]'
          : 'x = -12 : out of sheet [OUT_OF_SHEET]',
      edgeModes: [
        { id: 'touch', label: 'Edge contact (x = 0)' },
        { id: 'out', label: 'Out of bounds (x = -12)' },
      ],
      edgeVerdictCode: (valid) =>
        valid
          ? 'VALID | All vertices ∈ [0, L] × [0, W]'
          : 'OUT_OF_SHEET | Vertex x < 0 -> n = 0',
      edgeVerdictDetail: (valid) =>
        valid
          ? 'Clearance g is omitted between pieces and outer sheet boundaries; flush edge contact passes.'
          : 'At least one transformed vertex falls outside [0, L] × [0, W].',
      edgeCaption:
        'Figure 2c. Flush boundary contact on [0, L] × [0, W] is valid, whereas any 1 mm protrusion fails.',
      kitSvgAria: (sleeves) =>
        `Kit 0 configuration with 1 body piece and ${sleeves} sleeves`,
      kitRequirementAxis: '1 complete kit: 1 body + 2 sleeves',
      kitPlacedText: (sleeves, n) =>
        `Placed: 1 body + ${sleeves} sleeves -> n = ${n}`,
      kitSleeveOption: (count) =>
        count === 1 ? '1 sleeve' : `${count} sleeves`,
      kitVerdictCode: (valid, n, waFormatted) =>
        valid
          ? `VALID | n = ${n} | WA = ${waFormatted} mm²`
          : `INCOMPLETE_KIT | n = 0 | WA = ${waFormatted} mm²`,
      kitVerdictDetail: (valid) =>
        valid
          ? 'Kit 0 satisfies every required piece count exactly.'
          : 'Kit 0 mismatches count = 2 for sleeves; partial kits void the entire submission (n = 0).',
      kitCaption:
        'Figure 2d. Leaving any incomplete kit invalidates the full output.',
    },
    sec3: {
      heading: '3. Input/Output & Judging',
      intro:
        'The input (<span class="mono">problem.json</span>) provides sheet bounds <span class="tex-inline"><var>L</var>, <var>W</var></span>, clearance <var>g</var>, and base polygons. Each placement <span class="mono">(piece, kit, rot, x, y)</span> in <span class="mono">solution.json</span> transforms vertices by <strong>rotating <var>rot</var> counterclockwise about local <span class="mono">(0, 0)</span> first, then translating by <span class="mono">(x, y)</span></strong>:',
      transformEqHtml: `<div class="math-block" aria-label="Equation (4) defining rotation followed by translation">
        <div class="tex-equations">
          <div class="tex-eq-row">
            <div class="tex-eq-body">
              <span>(<var>u'</var>, <var>v'</var>) = <var>R</var><sub><var>rot</var></sub>(<var>u</var>, <var>v</var>) + (<var>x</var>, <var>y</var>), &nbsp; <var>rot</var> ∈ {0°, 90°, 180°, 270°}, &nbsp; <var>x</var>, <var>y</var> ∈ ℤ</span>
            </div>
            <span class="tex-eq-tag">(4)</span>
          </div>
        </div>
      </div>`,
      inputLabel: 'Input · problem.json',
      outputLabel: 'Output · solution.json',
      tableCaption: 'Table 1. Ordered validation error codes enforced by the judge',
      tableHeaders: ['Error Code', 'Violation Condition', 'Judge Verdict'],
      errors: [
        {
          code: 'UNKNOWN_PIECE',
          condition: 'Piece identifier does not exist in problem.json',
          effect: 'n = 0, WA = L · W',
        },
        {
          code: 'BAD_ROTATION',
          condition: 'Rotation angle rot is outside {0, 90, 180, 270}',
          effect: 'n = 0, WA = L · W',
        },
        {
          code: 'NON_INTEGER',
          condition: 'Translation coordinate x or y is not an integer',
          effect: 'n = 0, WA = L · W',
        },
        {
          code: 'NOT_SIMPLE',
          condition: 'Polygon self-intersects or has degenerate edges',
          effect: 'n = 0, WA = L · W',
        },
        {
          code: 'OUT_OF_SHEET',
          condition: 'At least one vertex lies outside [0, L] × [0, W]',
          effect: 'n = 0, WA = L · W',
        },
        {
          code: 'GAP_VIOLATION',
          condition: 'Two polygons overlap or have Euclidean distance < g mm',
          effect: 'n = 0, WA = L · W',
        },
        {
          code: 'INCOMPLETE_KIT',
          condition: 'Some kit index has fewer or more pieces than required count',
          effect: 'n = 0, WA = L · W',
        },
      ],
    },
    sec4: {
      heading: '4. Sample Case',
      intro:
        'Standard garment instance with <span class="tex-inline"><var>m</var> = 6</span> piece types on a <span class="tex-inline"><var>L</var> = 1,500 mm, <var>W</var> = 1,000 mm, <var>g</var> = 1 mm</span> sheet (<span class="mono">7</span> pieces total per kit). Left and right front panels are chiral mirror images specified separately.',
      tableAriaLabel: 'Reference specimen garment piece specifications',
      headers: ['Shape', 'Pattern Type & Geometry', 'Qty / kit', 'Area'],
      qtyDataLabel: 'Qty / kit',
      areaDataLabel: 'Area',
      totalRowTitle: 'Total per complete kit (m = 6 piece types)',
      totalCountText: '7 pieces',
      pieces: {
        than_truoc_trai: {
          label: 'Left Front Bodice',
          note: 'Concave polygon along neckline, armhole, and waist',
        },
        than_truoc_phai: {
          label: 'Right Front Bodice',
          note: 'Mirrored counterpart of left front bodice (separate type)',
        },
        than_sau: {
          label: 'Back Bodice',
          note: 'Symmetric concave back panel across both armholes',
        },
        tay_ao: {
          label: 'Sleeve',
          note: 'Requires exact multiplicity count = 2 per kit',
        },
        co_ao: {
          label: 'Collar',
          note: 'Concave curved collar band',
        },
        tui_ao: {
          label: 'Pocket',
          note: 'Convex pentagon with pointed bottom',
        },
      },
    },
    sec5: {
      heading: '5. Notes',
      faqs: [
        {
          question: 'Can rotation rot and translation (x, y) be swapped in order?',
          answer:
            'No. Each vertex (u, v) is always rotated counterclockwise by rot around local (0, 0) first, and shifted by (x, y) afterward.',
        },
        {
          question: 'Does clearance g = 1 mm apply between pieces and the outer sheet border?',
          answer:
            'No. Pairwise clearance g applies strictly between distinct pieces; vertices and edges may touch x = 0, x = L, y = 0, or y = W.',
        },
        {
          question: 'Why are mirrored front panels treated as distinct piece types?',
          answer:
            'Pieces cannot be flipped over. Orthogonal planar rotations in {0°, 90°, 180°, 270°} preserve handedness and never yield a reflection.',
        },
        {
          question: 'What happens if spare space fits one leftover sleeve outside n full kits?',
          answer:
            'The submission is judged invalid with INCOMPLETE_KIT, scoring n = 0, WA = L · W, and util = 0.',
        },
      ],
    },
  },
};
