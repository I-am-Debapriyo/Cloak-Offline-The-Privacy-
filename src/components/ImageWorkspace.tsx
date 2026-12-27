import { useRef, useState, type DragEvent, type PointerEvent, type RefObject } from 'react';
import { BLUR_LABELS, DESIGN_IMAGES } from '../constants';
import type {
  BlurLevel,
  CustomBox,
  DetectionKey,
  DetectionState,
  SampleKey,
  ToolType,
} from '../types';
import { splitRedactedText } from '../utils/sanitizer';
import { FloatingDock } from './FloatingDock';
import { ResilientImage } from './ResilientImage';

interface ImageWorkspaceProps {
  isLoaded: boolean;
  sampleKey: SampleKey;
  photoSrc: string;
  fileMeta: string;
  photoImgRef: RefObject<HTMLImageElement | null>;
  onImageFile: (file: File) => void;
  onLoadSample: (key: SampleKey) => void;
  onClearCanvas: () => void;
  detections: DetectionState;
  selectedDetection: DetectionKey;
  onSelectDetection: (key: DetectionKey) => void;
  onDeleteDetection: (key: DetectionKey) => void;
  customBoxes: CustomBox[];
  onAddCustomBox: (box: Omit<CustomBox, 'id'>) => void;
  onMoveCustomBox: (id: number, x: number, y: number, pushHistoryFirst: boolean) => void;
  onDeleteCustomBox: (id: number) => void;
  customImageWords: string[];
  hideAllImageText: boolean;
  activeTool: ToolType;
  onSelectTool: (tool: ToolType) => void;
  onAutoDetect: () => void;
  isScanning: boolean;
  blurLevel: BlurLevel;
  onBlurLevelChange: (level: BlurLevel) => void;
  roundedBars: boolean;
  onToggleCornerRadius: () => void;
  zoom: number;
  onZoomChange: (delta: number) => void;
  onResetZoom: () => void;
  onApplyCrop: () => void;
  onCancelCrop: () => void;
  cropAppliedFlash: boolean;
  cropAppliedInset: boolean;
}

interface DrawDraft {
  startX: number;
  startY: number;
  x: number;
  y: number;
  w: number;
  h: number;
}

interface DragState {
  boxId: number;
  startX: number;
  startY: number;
  origX: number;
  origY: number;
  boxW: number;
  boxH: number;
  pushed: boolean;
}

function RedactableText({
  text,
  customWords,
  hideAll,
}: {
  text: string;
  customWords: string[];
  hideAll: boolean;
}) {
  const parts = splitRedactedText(text, customWords, hideAll);
  return (
    <>
      {parts.map((part, idx) =>
        part.hidden ? (
          <span key={idx} className="custom-hidden-token rounded-sm">
            {part.text}
          </span>
        ) : (
          <span key={idx}>{part.text}</span>
        )
      )}
    </>
  );
}

export function ImageWorkspace({
  isLoaded,
  sampleKey,
  photoSrc,
  fileMeta,
  photoImgRef,
  onImageFile,
  onLoadSample,
  onClearCanvas,
  detections,
  selectedDetection,
  onSelectDetection,
  onDeleteDetection,
  customBoxes,
  onAddCustomBox,
  onMoveCustomBox,
  onDeleteCustomBox,
  customImageWords,
  hideAllImageText,
  activeTool,
  onSelectTool,
  onAutoDetect,
  isScanning,
  blurLevel,
  onBlurLevelChange,
  roundedBars,
  onToggleCornerRadius,
  zoom,
  onZoomChange,
  onResetZoom,
  onApplyCrop,
  onCancelCrop,
  cropAppliedFlash,
  cropAppliedInset,
}: ImageWorkspaceProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const drawLayerRef = useRef<HTMLDivElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const [drawDraft, setDrawDraft] = useState<DrawDraft | null>(null);
  const [dragState, setDragState] = useState<DragState | null>(null);

  const blurPx = BLUR_LABELS[blurLevel].px;
  const activeBuiltInCount = Object.values(detections).filter(Boolean).length;
  const totalPiiCount =
    (sampleKey === 'billing' ? activeBuiltInCount : 0) + customBoxes.length;
  const boxRadiusClass = roundedBars ? 'rounded-DEFAULT' : 'rounded-none';
  const isDrawingTool =
    activeTool === 'blackout' || activeTool === 'blur' || activeTool === 'highlighter';

  const handleDragEnter = (e: DragEvent<HTMLElement>) => {
    e.preventDefault();
    setDragActive(true);
  };

  const handleDragOver = (e: DragEvent<HTMLElement>) => {
    e.preventDefault();
    if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
    setDragActive(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLElement>) => {
    if (e.currentTarget.contains(e.relatedTarget as Node | null)) return;
    setDragActive(false);
  };

  const handleDrop = (e: DragEvent<HTMLElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) onImageFile(file);
  };

  const handleLayerPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!isDrawingTool || !drawLayerRef.current) return;
    const rect = drawLayerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setDrawDraft({ startX: x, startY: y, x, y, w: 0, h: 0 });
    drawLayerRef.current.setPointerCapture(e.pointerId);
  };

  const handleLayerPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!drawLayerRef.current) return;
    const rect = drawLayerRef.current.getBoundingClientRect();

    if (dragState) {
      const dxPct = ((e.clientX - dragState.startX) / rect.width) * 100;
      const dyPct = ((e.clientY - dragState.startY) / rect.height) * 100;
      const shouldPush = !dragState.pushed && (Math.abs(dxPct) > 0.2 || Math.abs(dyPct) > 0.2);
      const nextX = Math.max(0, Math.min(100 - dragState.boxW, dragState.origX + dxPct));
      const nextY = Math.max(0, Math.min(100 - dragState.boxH, dragState.origY + dyPct));
      onMoveCustomBox(dragState.boxId, nextX, nextY, shouldPush);
      if (shouldPush) {
        setDragState((prev) => (prev ? { ...prev, pushed: true } : null));
      }
      return;
    }

    if (!drawDraft) return;
    const cx = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const cy = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setDrawDraft({
      startX: drawDraft.startX,
      startY: drawDraft.startY,
      x: Math.min(drawDraft.startX, cx),
      y: Math.min(drawDraft.startY, cy),
      w: Math.abs(cx - drawDraft.startX),
      h: Math.abs(cy - drawDraft.startY),
    });
  };

  const handleLayerPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (dragState) {
      setDragState(null);
      if (drawLayerRef.current?.hasPointerCapture(e.pointerId)) {
        drawLayerRef.current.releasePointerCapture(e.pointerId);
      }
      return;
    }

    if (!drawDraft) return;
    if (drawDraft.w > 2 && drawDraft.h > 2 && isDrawingTool) {
      onAddCustomBox({
        x: drawDraft.x,
        y: drawDraft.y,
        w: drawDraft.w,
        h: drawDraft.h,
        kind: activeTool,
      });
    }
    setDrawDraft(null);
    if (drawLayerRef.current?.hasPointerCapture(e.pointerId)) {
      drawLayerRef.current.releasePointerCapture(e.pointerId);
    }
  };

  const handleBoxPointerDown = (e: PointerEvent<HTMLDivElement>, box: CustomBox) => {
    if (activeTool !== 'select' || !drawLayerRef.current) return;
    e.stopPropagation();
    setDragState({
      boxId: box.id,
      startX: e.clientX,
      startY: e.clientY,
      origX: box.x,
      origY: box.y,
      boxW: box.w,
      boxH: box.h,
      pushed: false,
    });
    drawLayerRef.current.setPointerCapture(e.pointerId);
  };

  const renderBuiltInHandles = (key: DetectionKey) => {
    if (selectedDetection !== key) return null;
    return (
      <>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDeleteDetection(key);
          }}
          aria-label="Delete selected redaction box"
          className="absolute -top-7 right-0 inline-flex items-center gap-1 px-1 py-1 rounded-sm bg-surface-elevated border border-border-strong text-error hover:bg-surface-muted font-mono text-mono-sm z-20"
        >
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
            delete
          </span>
        </button>
        <span className="absolute -top-1 -left-1 w-2 h-2 bg-on-background border border-primary rounded-none pointer-events-none" />
        <span className="absolute -top-1 -right-1 w-2 h-2 bg-on-background border border-primary rounded-none pointer-events-none" />
        <span className="absolute -bottom-1 -left-1 w-2 h-2 bg-on-background border border-primary rounded-none pointer-events-none" />
        <span className="absolute -bottom-1 -right-1 w-2 h-2 bg-on-background border border-primary rounded-none pointer-events-none" />
      </>
    );
  };

  const hasCustomHideBadge = hideAllImageText || customImageWords.length > 0;

  return (
    <section
      id="main-drop-canvas"
      onDragEnter={handleDragEnter}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`relative canvas-dot-grid flex flex-col items-center justify-center p-4 lg:p-6 pb-20 min-h-[540px] lg:min-h-[620px] overflow-hidden transition-shadow duration-150 ${
        dragActive ? 'ring-2 ring-primary ring-inset' : ''
      }`}
    >
      {/* Animated Violet Botanical Backdrop */}
      <ResilientImage
        src={DESIGN_IMAGES.botanicalBg}
        alt=""
        fallbackIcon="spa"
        className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-25 animate-float-slow"
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 canvas-backdrop-overlay" />

      {/* 3-Step Pipeline Strip + Clear Control */}
      <div className="w-full max-w-2xl mb-3 flex flex-wrap items-center justify-between gap-2 z-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full surface-strip border border-border shadow-sm">
          <span className="inline-flex items-center gap-1.5 font-mono text-mono-sm text-primary-text">
            <span className="w-5 h-5 rounded-full bg-primary-container text-on-primary-container inline-flex items-center justify-center text-[11px] font-bold">
              1
            </span>
            Drop
          </span>
          <span
            className="material-symbols-outlined text-[16px] text-on-surface-muted"
            aria-hidden="true"
          >
            arrow_forward
          </span>
          <span className="inline-flex items-center gap-1.5 font-mono text-mono-sm text-on-surface">
            <span className="w-5 h-5 rounded-full bg-surface-elevated border border-border inline-flex items-center justify-center text-[11px]">
              2
            </span>
            Redact
          </span>
          <span
            className="material-symbols-outlined text-[16px] text-on-surface-muted"
            aria-hidden="true"
          >
            arrow_forward
          </span>
          <span className="inline-flex items-center gap-1.5 font-mono text-mono-sm text-on-surface">
            <span className="w-5 h-5 rounded-full bg-surface-elevated border border-border inline-flex items-center justify-center text-[11px]">
              3
            </span>
            Export
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {isLoaded && (
            <button
              type="button"
              onClick={onClearCanvas}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-DEFAULT bg-surface border border-border text-on-surface-muted hover:text-on-surface hover:border-border-strong font-mono text-mono-sm transition-all duration-100 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                close
              </span>
              <span>Clear</span>
            </button>
          )}
        </div>
      </div>

      {/* Empty Dropzone State */}
      {!isLoaded && (
        <div
          className={`relative z-10 w-full max-w-2xl border-2 border-dashed bg-surface/95 rounded-lg p-8 lg:p-10 shadow-xl flex flex-col items-center justify-center text-center gap-5 cursor-pointer transition-all duration-150 ease-out overflow-hidden ${
            dragActive
              ? 'border-primary bg-primary/10 scale-[1.01]'
              : 'border-border-strong hover:border-primary/80'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            aria-label="Drop media or paste from clipboard"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onImageFile(file);
              e.target.value = '';
            }}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
          />

          <div className="pointer-events-none flex items-center gap-3">
            <ResilientImage
              src={DESIGN_IMAGES.orchidEmblem}
              alt="Violet orchid privacy emblem"
              fallbackIcon="local_florist"
              className="w-16 h-16 rounded-md object-cover border border-primary/50 animate-petal-drift"
            />
            <div className="w-16 h-16 rounded-md bg-surface-elevated border border-border flex items-center justify-center animate-glow-pulse">
              <span
                className="material-symbols-outlined text-[32px] text-primary-text"
                aria-hidden="true"
              >
                upload_file
              </span>
            </div>
          </div>

          <div className="pointer-events-none flex flex-col gap-1">
            <h2 className="font-headline text-headline-md text-on-background">
              Drop media or paste from clipboard
            </h2>
            <p className="font-body text-body-sm text-on-surface-muted">
              PNG, JPG, WebP · Processed locally in your browser
            </p>
          </div>

          <div className="flex flex-col items-center gap-3">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="relative z-30 inline-flex items-center gap-2 px-4 py-2 rounded-DEFAULT bg-primary text-on-primary font-label text-label-md hover:opacity-90 hover:scale-[1.02] active:scale-[0.98] transition-all duration-100 ease-out whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-text"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                add_photo_alternate
              </span>
              <span>Select File</span>
            </button>

            <div className="relative z-30 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-body-sm text-on-surface-muted">
              <span>Try sample:</span>
              <button
                type="button"
                onClick={() => onLoadSample('billing')}
                className="font-mono text-mono-sm text-primary-text hover:underline underline-offset-2 whitespace-nowrap"
              >
                Account Billing
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => onLoadSample('badge')}
                className="font-mono text-mono-sm text-primary-text hover:underline underline-offset-2 whitespace-nowrap"
              >
                ID Badge
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => onLoadSample('floral')}
                className="font-mono text-mono-sm text-primary-text hover:underline underline-offset-2 whitespace-nowrap"
              >
                Floral Note
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Loaded Screenshot with Interactive Redaction Overlays */}
      {isLoaded && (
        <div
          className="relative z-10 w-full max-w-2xl bg-surface border border-border-strong rounded-md shadow-2xl overflow-visible transition-transform duration-150 ease-out"
          style={{ transform: `scale(${zoom / 100})` }}
        >
          {/* Animated PII Scan Beam */}
          {isScanning && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-0 right-0 top-10 h-1 bg-primary shadow-[0_0_16px_rgba(124,58,237,0.9)] z-30 animate-scan-beam"
            />
          )}

          {/* Simulated Screenshot Window Header */}
          <div className="px-3 lg:px-4 py-2 lg:py-2.5 bg-surface-elevated border-b border-border rounded-t-md flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-2.5 h-2.5 rounded-full bg-border-strong shrink-0" />
              <span className="w-2.5 h-2.5 rounded-full bg-border-strong shrink-0" />
              <span className="w-2.5 h-2.5 rounded-full bg-border-strong shrink-0" />
              <span className="ml-1 font-mono text-mono-sm text-on-surface-muted truncate">
                {fileMeta}
              </span>
            </div>
            <span className="font-mono text-mono-sm text-primary-text shrink-0 tabular-nums">
              {totalPiiCount} {totalPiiCount === 1 ? 'PII region' : 'PII regions'}
            </span>
          </div>

          {/* Interactive Stage Container */}
          <div
            className={`relative overflow-hidden bg-background rounded-b-md transition-all duration-150 ${
              cropAppliedFlash ? 'ring-2 ring-primary' : ''
            } ${cropAppliedInset ? 'p-3' : ''}`}
          >
            {/* Stage 1: Account Billing Sample UI */}
            {sampleKey === 'billing' ? (
              <div className="p-4 lg:p-6 bg-background flex flex-col gap-4">
                {/* Profile Header with Face Detection */}
                <div className="flex items-center justify-between gap-3 pb-4 border-b border-border">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="relative w-16 h-16 shrink-0">
                      <ResilientImage
                        src={DESIGN_IMAGES.sampleAvatar}
                        alt="Account owner headshot"
                        fallbackIcon="person"
                        className="w-16 h-16 object-cover rounded-DEFAULT border border-border"
                      />
                      {detections.face && (
                        <div
                          role="button"
                          tabIndex={0}
                          onClick={() => onSelectDetection('face')}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              onSelectDetection('face');
                            }
                          }}
                          style={{ backdropFilter: `blur(${blurPx})` }}
                          className={`redaction-pixelate absolute inset-0 cursor-pointer flex items-center justify-center ${boxRadiusClass} ${
                            selectedDetection === 'face'
                              ? 'border-2 border-primary'
                              : 'border border-primary/70'
                          }`}
                        >
                          <span className="font-mono text-[11px] text-on-background bg-background/80 px-1 rounded-sm">
                            FACE
                          </span>
                          {renderBuiltInHandles('face')}
                        </div>
                      )}
                    </div>
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <span className="font-headline text-headline-md text-on-background truncate">
                        <RedactableText
                          text="Rohan Deshmukh"
                          customWords={customImageWords}
                          hideAll={hideAllImageText}
                        />
                      </span>
                      <span className="font-body text-body-sm text-on-surface-muted truncate">
                        <RedactableText
                          text="Workspace Owner · Production Org"
                          customWords={customImageWords}
                          hideAll={hideAllImageText}
                        />
                      </span>
                    </div>
                  </div>
                  <span className="hidden sm:inline-block px-2 py-1 rounded-sm bg-surface-elevated border border-border font-mono text-mono-sm text-on-surface-muted shrink-0">
                    <RedactableText
                      text="ID: usr_94a21c"
                      customWords={customImageWords}
                      hideAll={hideAllImageText}
                    />
                  </span>
                </div>

                {/* Sensitive Fields Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Email Field */}
                  <div className="p-3 bg-surface border border-border rounded-DEFAULT flex flex-col gap-1.5">
                    <span className="font-label text-label-sm text-on-surface-muted">
                      <RedactableText
                        text="Primary Email"
                        customWords={customImageWords}
                        hideAll={hideAllImageText}
                      />
                    </span>
                    <div className="relative inline-flex items-center py-1.5 px-2 bg-surface-elevated rounded-sm">
                      <span className="font-mono text-mono-md text-on-surface select-none">
                        <RedactableText
                          text="user@gmail.com"
                          customWords={customImageWords}
                          hideAll={hideAllImageText}
                        />
                      </span>
                      {detections.email && (
                        <div
                          role="button"
                          tabIndex={0}
                          onClick={() => onSelectDetection('email')}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              onSelectDetection('email');
                            }
                          }}
                          style={{ backdropFilter: `blur(${blurPx})` }}
                          className={`redaction-pixelate absolute inset-0 cursor-pointer ${boxRadiusClass} ${
                            selectedDetection === 'email'
                              ? 'border-2 border-primary'
                              : 'border border-primary/70'
                          }`}
                        >
                          {renderBuiltInHandles('email')}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Phone Field */}
                  <div className="p-3 bg-surface border border-border rounded-DEFAULT flex flex-col gap-1.5">
                    <span className="font-label text-label-sm text-on-surface-muted">
                      <RedactableText
                        text="Recovery Phone"
                        customWords={customImageWords}
                        hideAll={hideAllImageText}
                      />
                    </span>
                    <div className="relative inline-flex items-center py-1.5 px-2 bg-surface-elevated rounded-sm">
                      <span className="font-mono text-mono-md text-on-surface select-none">
                        <RedactableText
                          text="+91 98204 51920"
                          customWords={customImageWords}
                          hideAll={hideAllImageText}
                        />
                      </span>
                      {detections.phone && (
                        <div
                          role="button"
                          tabIndex={0}
                          onClick={() => onSelectDetection('phone')}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              onSelectDetection('phone');
                            }
                          }}
                          className={`absolute inset-0 bg-scrim cursor-pointer ${boxRadiusClass} ${
                            selectedDetection === 'phone'
                              ? 'border-2 border-primary'
                              : 'border border-primary/70'
                          }`}
                        >
                          {renderBuiltInHandles('phone')}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* API Key Row */}
                <div className="p-3 bg-surface border border-border rounded-DEFAULT flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-label text-label-sm text-on-surface-muted">
                      <RedactableText
                        text="Live Secret Key"
                        customWords={customImageWords}
                        hideAll={hideAllImageText}
                      />
                    </span>
                    <span className="font-mono text-mono-sm text-warning">High risk</span>
                  </div>
                  <div className="relative inline-flex items-center py-1.5 px-2 bg-surface-elevated rounded-sm overflow-hidden">
                    <span className="font-mono text-mono-md text-on-surface select-none truncate">
                      <RedactableText
                        text="sk-proj-8f92a7c4e1b09d32a11f89c0"
                        customWords={customImageWords}
                        hideAll={hideAllImageText}
                      />
                    </span>
                    {detections.apikey && (
                      <div
                        role="button"
                        tabIndex={0}
                        onClick={() => onSelectDetection('apikey')}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onSelectDetection('apikey');
                          }
                        }}
                        style={{ backdropFilter: `blur(${blurPx})` }}
                        className={`redaction-pixelate absolute inset-0 cursor-pointer ${boxRadiusClass} ${
                          selectedDetection === 'apikey'
                            ? 'border-2 border-primary'
                            : 'border border-primary/70'
                        }`}
                      >
                        {renderBuiltInHandles('apikey')}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              /* Stage 2: Photo / Uploaded Image Stage */
              <div className="relative bg-background flex items-center justify-center min-h-[260px]">
                <img
                  ref={photoImgRef}
                  src={photoSrc}
                  alt="Loaded document or screenshot"
                  referrerPolicy="no-referrer"
                  className="w-full max-h-[380px] object-contain select-none pointer-events-none"
                />
                {hasCustomHideBadge && (
                  <div className="absolute bottom-3 left-3 z-20 px-2.5 py-1 rounded-DEFAULT bg-scrim/90 border border-primary text-primary-text font-mono text-mono-sm flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      visibility_off
                    </span>
                    <span>
                      {hideAllImageText
                        ? 'All text hidden'
                        : `${customImageWords.length} ${
                            customImageWords.length === 1
                              ? 'custom word hidden'
                              : 'custom words hidden'
                          }`}
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* Custom Interactive Drawing Layer (Touch & Mouse) */}
            <div
              ref={drawLayerRef}
              onPointerDown={handleLayerPointerDown}
              onPointerMove={handleLayerPointerMove}
              onPointerUp={handleLayerPointerUp}
              onPointerCancel={handleLayerPointerUp}
              style={{
                pointerEvents: isDrawingTool ? 'auto' : 'none',
                cursor: isDrawingTool ? 'crosshair' : 'default',
              }}
              className="touch-draw absolute inset-0 z-20"
            >
              {customBoxes.map((box) => (
                <div
                  key={box.id}
                  onPointerDown={(e) => handleBoxPointerDown(e, box)}
                  style={{
                    left: `${box.x}%`,
                    top: `${box.y}%`,
                    width: `${box.w}%`,
                    height: `${box.h}%`,
                    pointerEvents: activeTool === 'select' || isDrawingTool ? 'auto' : 'none',
                    backdropFilter: box.kind === 'blur' ? `blur(${blurPx})` : undefined,
                  }}
                  className={`absolute ${
                    activeTool === 'select' ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'
                  } ${
                    box.kind === 'blackout'
                      ? 'bg-scrim border border-primary'
                      : box.kind === 'blur'
                        ? 'redaction-pixelate border border-primary'
                        : 'redaction-highlight'
                  } ${boxRadiusClass}`}
                >
                  <button
                    type="button"
                    aria-label="Delete custom redaction"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteCustomBox(box.id);
                    }}
                    className="absolute -top-6 right-0 px-1 py-0.5 rounded-sm bg-surface-elevated border border-border-strong text-error hover:bg-surface-muted font-mono text-mono-sm"
                  >
                    <span className="material-symbols-outlined text-[12px]" aria-hidden="true">
                      delete
                    </span>
                  </button>
                </div>
              ))}

              {drawDraft && drawDraft.w > 0.5 && drawDraft.h > 0.5 && (
                <div
                  style={{
                    left: `${drawDraft.x}%`,
                    top: `${drawDraft.y}%`,
                    width: `${drawDraft.w}%`,
                    height: `${drawDraft.h}%`,
                  }}
                  className="absolute border-2 border-primary bg-primary/10 pointer-events-none"
                />
              )}
            </div>

            {/* Active Crop Overlay */}
            {activeTool === 'crop' && (
              <div className="absolute inset-4 z-30 border-2 border-dashed border-primary bg-primary/5 pointer-events-auto flex items-end justify-center p-2">
                <div className="inline-flex items-center gap-1.5 px-2 py-1.5 rounded-DEFAULT bg-surface-elevated border border-border-strong shadow-md">
                  <button
                    type="button"
                    onClick={onApplyCrop}
                    className="px-2.5 py-1 rounded-sm bg-primary text-on-primary font-label text-label-sm hover:opacity-90 transition-opacity"
                  >
                    Apply Crop
                  </button>
                  <button
                    type="button"
                    onClick={onCancelCrop}
                    className="px-2.5 py-1 rounded-sm bg-surface border border-border text-on-surface-muted hover:text-on-surface font-label text-label-sm transition-colors"
                  >
                    Reset
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Floating Bottom Zoom Pill + Horizontal Tool Dock */}
      <FloatingDock
        zoom={zoom}
        onZoomChange={onZoomChange}
        onResetZoom={onResetZoom}
        activeTool={activeTool}
        onSelectTool={onSelectTool}
        onAutoDetect={onAutoDetect}
        blurLevel={blurLevel}
        onBlurLevelChange={onBlurLevelChange}
        roundedBars={roundedBars}
        onToggleCornerRadius={onToggleCornerRadius}
      />
    </section>
  );
}
