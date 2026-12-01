import { useRef, useState, type DragEvent, type PointerEvent as ReactPointerEvent } from 'react';
import { SHEET_CONFIG, UI_CONFIG } from '../config/constants.ts';
import { I18N, type Locale } from '../config/i18n.ts';
import type { GarmentPreset } from '../data/presets.ts';
import { boundingBox, transform, type Rotation } from '../geometry.ts';
import {
  polygonCentroid,
  polygonToSvgPoints,
  snapValue,
  splitLabelLines,
  type PlacedItem,
} from '../utils/layoutState.ts';

interface FabricCanvasProps {
  preset: GarmentPreset;
  locale: Locale;
  items: readonly PlacedItem[];
  cutItems: readonly PlacedItem[];
  spaceMessage: string | null;
  selectedUid: string | null;
  errorIndices: ReadonlySet<number>;
  isCutting: boolean;
  onSelect: (uid: string | null) => void;
  onMove: (uid: string, x: number, y: number) => void;
  onRotate: (uid: string) => void;
  onDelete: (uid: string) => void;
  onDropNewPiece: (pieceId: string, point: { x: number; y: number }) => void;
}

interface DragState {
  uid: string;
  startSvgX: number;
  startSvgY: number;
  origX: number;
  origY: number;
  outsideSheet: boolean;
}

export function FabricCanvas({
  preset,
  locale,
  items,
  cutItems,
  spaceMessage,
  selectedUid,
  errorIndices,
  isCutting,
  onSelect,
  onMove,
  onRotate,
  onDelete,
  onDropNewPiece,
}: FabricCanvasProps) {
  const copy = I18N[locale];
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [drag, setDrag] = useState<DragState | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const pad = SHEET_CONFIG.CANVAS_PADDING_MM;
  const vbX = -pad;
  const vbY = -pad;
  const vbW = preset.sheetL + pad * 2;
  const vbH = preset.sheetW + pad * 2;

  const clientToSvg = (clientX: number, clientY: number): { x: number; y: number } => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const ctm = svg.getScreenCTM();
    if (!ctm) return { x: 0, y: 0 };
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const mapped = pt.matrixTransform(ctm.inverse());
    return { x: mapped.x, y: mapped.y };
  };

  const pieceMap = new Map(preset.pieces.map((p) => [p.id, p]));

  const isPieceCenterOutsideSheet = (item: PlacedItem, x: number, y: number): boolean => {
    const def = pieceMap.get(item.piece);
    if (!def) return false;
    const poly = transform(def.polygon, item.rot as Rotation, x, y);
    const bbox = boundingBox(poly);
    const cx = (bbox.minX + bbox.maxX) / 2;
    const cy = (bbox.minY + bbox.maxY) / 2;
    return cx < 0 || cx > preset.sheetL || cy < 0 || cy > preset.sheetW;
  };

  const handlePiecePointerDown = (
    e: ReactPointerEvent<SVGGElement>,
    item: PlacedItem,
  ) => {
    e.stopPropagation();
    onSelect(item.uid);
    const pt = clientToSvg(e.clientX, e.clientY);
    e.currentTarget.setPointerCapture(e.pointerId);
    setDrag({
      uid: item.uid,
      startSvgX: pt.x,
      startSvgY: pt.y,
      origX: item.x,
      origY: item.y,
      outsideSheet: false,
    });
  };

  const handlePointerMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (!drag) return;
    const item = items.find((i) => i.uid === drag.uid);
    if (!item) return;
    const pt = clientToSvg(e.clientX, e.clientY);
    const nextX = snapValue(drag.origX + (pt.x - drag.startSvgX), 1);
    const nextY = snapValue(drag.origY + (pt.y - drag.startSvgY), 1);
    const outsideSheet = isPieceCenterOutsideSheet(item, nextX, nextY);
    setDrag((prev) => (prev ? { ...prev, outsideSheet } : null));
    onMove(drag.uid, nextX, nextY);
  };

  const handlePointerUp = () => {
    if (!drag) return;
    if (drag.outsideSheet) {
      onDelete(drag.uid);
    }
    setDrag(null);
  };

  const handleDragOver = (e: DragEvent<SVGSVGElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
    if (!isDragOver) setIsDragOver(true);
  };

  const handleDragLeave = () => {
    if (isDragOver) setIsDragOver(false);
  };

  const handleDrop = (e: DragEvent<SVGSVGElement>) => {
    setIsDragOver(false);
    e.preventDefault();
    const pieceId =
      e.dataTransfer.getData('application/x-pattern-piece') ||
      e.dataTransfer.getData('text/plain');
    if (!pieceId) return;
    const pt = clientToSvg(e.clientX, e.clientY);
    onDropNewPiece(pieceId, pt);
  };

  const selectedIdx = items.findIndex((i) => i.uid === selectedUid);
  const selectedItem = selectedIdx >= 0 ? items[selectedIdx] : null;

  return (
    <section className="panel canvas-panel">
      <div className="canvas-toolbar">
        <div className="canvas-hint">{copy.canvasHint}</div>
        {selectedItem && (
          <div className="quick-actions">
            <span className="quick-label">
              {copy.pieceLabels[selectedItem.piece] ?? selectedItem.piece} · {selectedItem.rot}°
            </span>
            <button
              type="button"
              className="btn-quick"
              onClick={() => onRotate(selectedItem.uid)}
            >
              {copy.rotateBtn}
            </button>
            <button
              type="button"
              className="btn-quick btn-quick-danger"
              onClick={() => onDelete(selectedItem.uid)}
            >
              {copy.deleteBtn}
            </button>
          </div>
        )}
      </div>

      <div className={`canvas-stage ${isDragOver ? 'is-drag-over' : ''}`}>
        <svg
          ref={svgRef}
          className="fabric-svg"
          viewBox={`${vbX} ${vbY} ${vbW} ${vbH}`}
          onPointerDown={() => onSelect(null)}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <defs>
            <pattern id="fabricWeave" width="12" height="12" patternUnits="userSpaceOnUse">
              <rect width="12" height="12" fill="#111215" />
              <path d="M-6 6 L6 -6 M0 12 L12 0 M6 18 L18 6" className="fabric-thread-dark" />
              <path d="M-6 0 L6 12 M0 -6 L12 6 M6 -6 L18 6" className="fabric-thread-light" />
              <path d="M-6 6 L6 -6 M0 12 L12 0 M6 18 L18 6" className="fabric-thread-ridge" />
            </pattern>
            <linearGradient id="fabricSheen" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fff" stopOpacity="0.10" />
              <stop offset="42%" stopColor="#fff" stopOpacity="0.01" />
              <stop offset="100%" stopColor="#000" stopOpacity="0.30" />
            </linearGradient>
          </defs>

          <rect
            x={0}
            y={0}
            width={preset.sheetL}
            height={preset.sheetW}
            fill="url(#fabricWeave)"
            pointerEvents="none"
          />
          <rect
            x={0}
            y={0}
            width={preset.sheetL}
            height={preset.sheetW}
            fill="url(#fabricSheen)"
            className="fabric-sheen-layer"
            pointerEvents="none"
          />
          <line x1={0} y1={8} x2={preset.sheetL} y2={8} className="fabric-selvage" />
          <line
            x1={0}
            y1={preset.sheetW - 8}
            x2={preset.sheetL}
            y2={preset.sheetW - 8}
            className="fabric-selvage"
          />

          <rect
            x={0}
            y={0}
            width={preset.sheetL}
            height={preset.sheetW}
            className="sheet-border"
          />
          <text x={preset.sheetL / 2} y={-8} textAnchor="middle" className="dim-label">
            {copy.sheetLengthLabel} = {preset.sheetL} mm
          </text>
          <text
            x={-10}
            y={preset.sheetW / 2}
            textAnchor="middle"
            transform={`rotate(-90, -10, ${preset.sheetW / 2})`}
            className="dim-label"
          >
            {copy.sheetWidthLabel} = {preset.sheetW} mm
          </text>

          {cutItems.map((item) => {
            const def = pieceMap.get(item.piece);
            if (!def) return null;
            const polygon = transform(def.polygon, item.rot as Rotation, item.x, item.y);
            return (
              <polygon
                key={`cut-${item.uid}`}
                points={polygonToSvgPoints(polygon)}
                className="cut-piece-mark"
                pointerEvents="none"
              />
            );
          })}

          {items.map((item, idx) => {
            const def = pieceMap.get(item.piece);
            if (!def) return null;
            const worldPoly = transform(def.polygon, item.rot as Rotation, item.x, item.y);
            const pts = polygonToSvgPoints(worldPoly);
            const [cx, cy] = polygonCentroid(worldPoly);
            const isSelected = item.uid === selectedUid;
            const hasError = errorIndices.has(idx);
            const isDraggingThis = drag?.uid === item.uid;
            const isPendingDelete = isDraggingThis && drag.outsideSheet;
            const pieceLabel = copy.pieceLabels[def.id] ?? def.label;
            const lines = splitLabelLines(pieceLabel);
            const lineStep = 18;
            const firstDy = lines.length > 1 ? -lineStep * 0.45 : 0;

            return (
              <g
                key={item.uid}
                className={`placed-piece ${isSelected ? 'is-selected' : ''} ${
                  hasError ? 'is-error' : ''
                } ${isDraggingThis ? 'is-dragging' : ''} ${
                  isPendingDelete ? 'is-pending-delete' : ''
                }`}
                onPointerDown={(e) => handlePiecePointerDown(e, item)}
              >
                <polygon
                  points={pts}
                  className="piece-kerf-ring"
                  strokeWidth={preset.gapMm * 2 + UI_CONFIG.GAP_STROKE_WIDTH_MM}
                />
                <polygon
                  points={pts}
                  fill={def.color}
                  className="piece-body"
                  strokeWidth={UI_CONFIG.STROKE_WIDTH_MM}
                />
                {isCutting && (
                  <polygon
                    points={pts}
                    pathLength={100}
                    className="piece-cut-laser"
                    strokeWidth={UI_CONFIG.LASER_STROKE_WIDTH_MM}
                  />
                )}
                <text
                  x={cx}
                  y={cy}
                  textAnchor="middle"
                  dominantBaseline="central"
                  className="piece-label"
                >
                  {lines.map((line, lIdx) => (
                    <tspan
                      key={lIdx}
                      x={cx}
                      dy={lIdx === 0 ? firstDy : lineStep}
                    >
                      {line}
                    </tspan>
                  ))}
                </text>
              </g>
            );
          })}
        </svg>

        {drag?.outsideSheet && (
          <div className="delete-drop-badge" role="status">
            {copy.dropToDelete}
          </div>
        )}
        {spaceMessage && <div className="fabric-empty-badge" role="alert">{spaceMessage}</div>}
      </div>
    </section>
  );
}
