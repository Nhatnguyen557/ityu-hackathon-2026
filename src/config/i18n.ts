import type { PresetId } from '../data/presets.ts';

export type Locale = 'vi' | 'en';

export interface CopyBundle {
  brandTitle: string;
  brandSubtitle: string;
  presets: Record<PresetId, { name: string; subtitle: string }>;
  pieceLabels: Record<string, string>;
  sizeLabel: string;
  sheetLabel: string;
  gapLabel: string;
  cutAndAssemble: string;
  cuttingAndAssembling: string;
  resetAll: string;
  presetCompletedBadge: string;
  paletteTitle: string;
  paletteTypesUnit: string;
  paletteHint: string;
  addBtn: string;
  canvasHint: string;
  rotateBtn: string;
  deleteBtn: string;
  sheetLengthLabel: string;
  sheetWidthLabel: string;
  dropToDelete: string;
  tabs: {
    overview: string;
    errors: string;
    rules: string;
    guide: string;
  };
  checkerTitle: string;
  statusEmpty: string;
  statusValid: string;
  statusInvalid: string;
  statusNeedPieces: string;
  metricKits: string;
  metricUtil: string;
  metricKitArea: string;
  metricWaste: string;
  nextSetMissing: string;
  assemblyTitle: string;
  assemblyCountUnit: string;
  assemblyCutting: string;
  assemblyAssembling: string;
  assemblyComplete: string;
  assemblyIncomplete: string;
  errorsTitle: string;
  errorsEmptyNone: string;
  errorsEmptyValid: string;
  errorsMore: (count: number) => string;
  rulesTitle: string;
  rulesBadge: string;
  rulesList: Array<{ title: string; body: (L: number, W: number, g: number) => string }>;
  guideTitle: string;
  guideBadge: string;
  guideList: Array<{ title: string; body: string }>;
  errOutOfSheetTitle: string;
  errOutOfSheetDetail: (names: string, L: number, W: number) => string;
  errOutOfSheetFallback: string;
  errGapTitle: (g: number) => string;
  errGapDetail: (a: string, b: string, g: number) => string;
  errGapFallback: (g: number) => string;
  errIncompleteTitle: string;
  errIncompleteMissing: (names: string) => string;
  errIncompleteMismatch: string;
  errInsufficientFabricTitle: string;
  errInsufficientFabricDetail: string;
  errBadRotTitle: string;
  errBadRotDetail: string;
  errNonIntTitle: string;
  errNonIntDetail: string;
  errDefaultTitle: string;
}

export const I18N: Record<Locale, CopyBundle> = {
  vi: {
    brandTitle: 'Hackathon 2026',
    brandSubtitle: 'Sơ đồ Cắt Vải 2D',
    presets: {
      shirt: {
        name: 'Bộ Áo',
        subtitle: '6 mảnh bất đối xứng & đường lõm cổ/nách',
      },
      pants: {
        name: 'Bộ Quần',
        subtitle: '5 mảnh gồm 2 ống trước, 2 ống sau lõm đáy & cạp',
      },
    },
    pieceLabels: {
      front_left: 'Thân trước trái',
      front_right: 'Thân trước phải',
      back_body: 'Thân sau',
      sleeve_left: 'Tay áo trái',
      sleeve_right: 'Tay áo phải',
      collar: 'Cổ áo',
      leg_front_left: 'Ống trước trái',
      leg_front_right: 'Ống trước phải',
      leg_back_left: 'Ống sau trái',
      leg_back_right: 'Ống sau phải',
      waistband: 'Cạp quần',
    },
    sizeLabel: 'Kích thước:',
    sheetLabel: 'Vải:',
    gapLabel: 'Khe dao:',
    cutAndAssemble: 'Cắt & Ghép',
    cuttingAndAssembling: 'Đang cắt & ghép...',
    resetAll: 'Xóa hết',
    presetCompletedBadge: 'Đã cắt xong',
    paletteTitle: 'Kho mảnh rập',
    paletteTypesUnit: 'loại',
    paletteHint: 'Kéo vào vải hoặc bấm + Thêm.',
    addBtn: '+ Thêm',
    canvasHint: 'Kéo ra ngoài tấm vải để xóa · Click chọn rồi nhấn R để xoay 90°',
    rotateBtn: 'Xoay 90° (R)',
    deleteBtn: 'Xóa (Del)',
    sheetLengthLabel: 'Chiều dài L',
    sheetWidthLabel: 'Chiều rộng W',
    dropToDelete: 'Thả ra ngoài tấm vải để xóa mảnh',
    tabs: {
      overview: 'Tổng quan',
      errors: 'Vi phạm',
      rules: 'Quy tắc',
      guide: 'Thao tác',
    },
    checkerTitle: 'Kết quả Checker',
    statusEmpty: 'Chưa đặt mảnh',
    statusValid: 'Hợp lệ',
    statusInvalid: 'Cần chỉnh sửa',
    statusNeedPieces: 'Chưa đủ bộ',
    metricKits: 'Bộ đã cắt',
    metricUtil: 'Tỉ lệ dùng',
    metricKitArea: 'Diện tích 1 bộ',
    metricWaste: 'Vải còn lại (WA)',
    nextSetMissing: 'Còn thiếu để đủ bộ tiếp theo:',
    assemblyTitle: 'Ghép thành phẩm',
    assemblyCountUnit: 'mảnh',
    assemblyCutting: 'Đang chạy dao cắt theo viền các mảnh trên vải...',
    assemblyAssembling: 'Đang ghép các mảnh vào khung thành phẩm...',
    assemblyComplete: 'Đã đủ bộ và hợp lệ! Bấm Cắt & Ghép để xem lại hoạt ảnh.',
    assemblyIncomplete: 'Các mảnh còn thiếu hoặc chưa đủ bộ sẽ hiện nét đứt mờ.',
    errorsTitle: 'Chi tiết vi phạm',
    errorsEmptyNone: 'Chưa có mảnh nào trên tấm vải. Hãy kéo hoặc bấm + Thêm từ cột trái.',
    errorsEmptyValid: 'Không có vi phạm nào! Mọi mảnh đều hợp lệ.',
    errorsMore: (count) => `Còn ${count} vi phạm khác...`,
    rulesTitle: 'Quy tắc đề bài',
    rulesBadge: '2D Nesting',
    rulesList: [
      {
        title: '1. Tấm vải chuẩn',
        body: (L, W) => `Mọi mảnh phải nằm trọn trong khung ${L} × ${W} mm, được phép chạm mép vải.`,
      },
      {
        title: '2. Chỉ xoay, không lật',
        body: () => 'Chỉ xoay 0°, 90°, 180°, 270°. Mảnh trái và phải là 2 mảnh riêng.',
      },
      {
        title: '3. Khe dao cắt',
        body: (_L, _W, g) => `Hai mảnh bất kỳ phải cách nhau ít nhất ${g} mm (trừ mép vải).`,
      },
      {
        title: '4. Đủ bộ hoàn chỉnh',
        body: () => 'Không được có bộ dở dang. Khi hợp lệ: WA = L×W - n×A_bộ.',
      },
    ],
    guideTitle: 'Hướng dẫn thao tác',
    guideBadge: 'Phím tắt',
    guideList: [
      {
        title: 'Thêm mảnh lên vải',
        body: 'Kéo trực tiếp thẻ mảnh từ cột trái thả vào vải, hoặc bấm nút + Thêm.',
      },
      {
        title: 'Di chuyển & Xóa nhanh',
        body: 'Kéo mảnh trên vải để xếp. Kéo mảnh ra ngoài mép tấm vải để xóa ngay.',
      },
      {
        title: 'Chỉnh kích thước áo / quần',
        body: 'Chọn kích thước S, M, L, XL ở thanh trên để phóng to/thu nhỏ các mảnh.',
      },
      {
        title: 'Xoay & Cắt ghép',
        body: 'Click chọn mảnh rồi nhấn R để xoay 90°, Del để xóa, bấm Cắt & Ghép để xem hoạt ảnh.',
      },
    ],
    errOutOfSheetTitle: 'Lấn ra ngoài mép vải',
    errOutOfSheetDetail: (names, L, W) => `${names} đang vượt khỏi khung ${L} × ${W} mm.`,
    errOutOfSheetFallback: 'Có mảnh đang nằm ngoài phạm vi tấm vải.',
    errGapTitle: (g) => `Vi phạm khe dao (< ${g} mm)`,
    errGapDetail: (a, b, g) => `${a} và ${b} đang chạm nhau hoặc cách nhau dưới ${g} mm.`,
    errGapFallback: (g) => `Hai mảnh đang đặt quá gần nhau (cần cách ít nhất ${g} mm).`,
    errIncompleteTitle: 'Bộ chưa đủ mảnh',
    errIncompleteMissing: (names) => `Còn thiếu: ${names}.`,
    errIncompleteMismatch: 'Có mảnh bị dư hoặc chưa đủ bộ hoàn chỉnh.',
    errInsufficientFabricTitle: 'Thiếu vải để cắt',
    errInsufficientFabricDetail: 'Mảnh đặt lên vùng đã cắt; không thể cắt thêm bộ này.',
    errBadRotTitle: 'Góc xoay không hợp lệ',
    errBadRotDetail: 'Chỉ hỗ trợ xoay 0°, 90°, 180° hoặc 270°.',
    errNonIntTitle: 'Tọa độ chưa nguyên',
    errNonIntDetail: 'Vị trí các mảnh phải là số nguyên (mm).',
    errDefaultTitle: 'Lỗi kiểm tra',
  },
  en: {
    brandTitle: 'Hackathon 2026',
    brandSubtitle: '2D Garment Cutting Layout',
    presets: {
      shirt: {
        name: 'Shirt Set',
        subtitle: '6 asymmetric pieces with neck & armhole curves',
      },
      pants: {
        name: 'Pants Set',
        subtitle: '5 pieces with front/back legs & waistband',
      },
    },
    pieceLabels: {
      front_left: 'Front Left',
      front_right: 'Front Right',
      back_body: 'Back Body',
      sleeve_left: 'Left Sleeve',
      sleeve_right: 'Right Sleeve',
      collar: 'Collar',
      leg_front_left: 'Front Left Leg',
      leg_front_right: 'Front Right Leg',
      leg_back_left: 'Back Left Leg',
      leg_back_right: 'Back Right Leg',
      waistband: 'Waistband',
    },
    sizeLabel: 'Size:',
    sheetLabel: 'Sheet:',
    gapLabel: 'Kerf:',
    cutAndAssemble: 'Cut & Assemble',
    cuttingAndAssembling: 'Cutting...',
    resetAll: 'Reset',
    presetCompletedBadge: 'Cut Completed',
    paletteTitle: 'Pattern Pieces',
    paletteTypesUnit: 'types',
    paletteHint: 'Drag onto sheet or click + Add.',
    addBtn: '+ Add',
    canvasHint: 'Drag outside sheet to delete · Click piece and press R to rotate 90°',
    rotateBtn: 'Rotate 90° (R)',
    deleteBtn: 'Delete (Del)',
    sheetLengthLabel: 'Length L',
    sheetWidthLabel: 'Width W',
    dropToDelete: 'Release outside sheet to delete piece',
    tabs: {
      overview: 'Overview',
      errors: 'Violations',
      rules: 'Rules',
      guide: 'Controls',
    },
    checkerTitle: 'Checker Result',
    statusEmpty: 'No pieces',
    statusValid: 'Valid',
    statusInvalid: 'Needs fix',
    statusNeedPieces: 'Set in progress',
    metricKits: 'Sets cut',
    metricUtil: 'Utilization',
    metricKitArea: '1 Set Area',
    metricWaste: 'Fabric left (WA)',
    nextSetMissing: 'Needed for the next complete set:',
    assemblyTitle: 'Garment Assembly',
    assemblyCountUnit: 'pieces',
    assemblyCutting: 'Running cutting path along piece contours...',
    assemblyAssembling: 'Assembling pieces into garment frame...',
    assemblyComplete: 'Valid complete set! Click Cut & Assemble to replay.',
    assemblyIncomplete: 'Missing pieces are shown as dashed outlines.',
    errorsTitle: 'Violation Details',
    errorsEmptyNone: 'No pieces on the sheet yet. Drag or click + Add from the left panel.',
    errorsEmptyValid: 'No violations! All constraints are satisfied.',
    errorsMore: (count) => `${count} more violations...`,
    rulesTitle: 'Problem Rules',
    rulesBadge: '2D Nesting',
    rulesList: [
      {
        title: '1. Fabric Sheet Bounds',
        body: (L, W) => `All pieces must stay inside ${L} × ${W} mm (touching edges is allowed).`,
      },
      {
        title: '2. Rotate Only, No Flip',
        body: () => 'Only 0°, 90°, 180°, 270° rotations are allowed. Left/right pieces are distinct.',
      },
      {
        title: '3. Cutting Kerf Gap',
        body: (_L, _W, g) => `Any two pieces must be at least ${g} mm apart (excluding sheet edges).`,
      },
      {
        title: '4. Complete Sets Only',
        body: () => 'No partial sets allowed. When valid: WA = L×W - n×A_set.',
      },
    ],
    guideTitle: 'Controls & Shortcuts',
    guideBadge: 'Shortcuts',
    guideList: [
      {
        title: 'Add pieces',
        body: 'Drag a piece card from the left panel onto the sheet, or click + Add.',
      },
      {
        title: 'Move & Quick Delete',
        body: 'Drag pieces on the sheet to arrange. Drag outside the sheet edge to delete.',
      },
      {
        title: 'Adjust Garment Size',
        body: 'Use S, M, L, XL in the top bar to scale garment piece dimensions.',
      },
      {
        title: 'Rotate & Animate',
        body: 'Select a piece and press R to rotate 90°, Del to delete, or click Cut & Assemble.',
      },
    ],
    errOutOfSheetTitle: 'Out of Sheet Bounds',
    errOutOfSheetDetail: (names, L, W) => `${names} extends outside ${L} × ${W} mm.`,
    errOutOfSheetFallback: 'A piece extends outside the fabric sheet.',
    errGapTitle: (g) => `Kerf Gap Violation (< ${g} mm)`,
    errGapDetail: (a, b, g) => `${a} and ${b} overlap or are closer than ${g} mm.`,
    errGapFallback: (g) => `Two pieces are closer than ${g} mm.`,
    errIncompleteTitle: 'Incomplete Set',
    errIncompleteMissing: (names) => `Missing: ${names}.`,
    errIncompleteMismatch: 'Piece counts do not form complete sets.',
    errInsufficientFabricTitle: 'Not enough fabric',
    errInsufficientFabricDetail: 'A piece overlaps an already cut area, so this set cannot be cut.',
    errBadRotTitle: 'Invalid Rotation',
    errBadRotDetail: 'Only 0°, 90°, 180°, or 270° rotations are supported.',
    errNonIntTitle: 'Non-Integer Coordinates',
    errNonIntDetail: 'Piece coordinates must be integers (mm).',
    errDefaultTitle: 'Check Error',
  },
};
