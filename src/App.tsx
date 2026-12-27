import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ImageWorkspace } from './components/ImageWorkspace';
import { InspectorSidebar } from './components/InspectorSidebar';
import { TextSanitizerWorkspace } from './components/TextSanitizerWorkspace';
import { Toast } from './components/Toast';
import { TopBar } from './components/TopBar';
import { BLUR_LABELS, DEFAULT_SAMPLE_CODE, DESIGN_IMAGES } from './constants';
import type {
  BlurLevel,
  CustomBox,
  DetectionKey,
  DetectionState,
  ExportFormat,
  HistorySnapshot,
  SampleKey,
  ToolType,
  WorkspaceMode,
} from './types';
import {
  exportBillingSampleCanvas,
  exportPhotoCanvas,
  exportTextFile,
} from './utils/export';
import { sanitizeText } from './utils/sanitizer';

const INITIAL_DETECTIONS: DetectionState = {
  email: true,
  phone: true,
  apikey: true,
  face: true,
};

export default function App() {
  const [isDark, setIsDark] = useState(true);
  const [mode, setMode] = useState<WorkspaceMode>('image');
  const [isLoaded, setIsLoaded] = useState(false);
  const [sampleKey, setSampleKey] = useState<SampleKey>('billing');
  const [photoSrc, setPhotoSrc] = useState<string>(DESIGN_IMAGES.sampleBadge);
  const [fileMeta, setFileMeta] = useState('account_billing_prod.png · 1440×900');

  const [activeTool, setActiveTool] = useState<ToolType>('crop');
  const [zoom, setZoom] = useState(100);
  const [blurLevel, setBlurLevel] = useState<BlurLevel>(2);
  const [roundedBars, setRoundedBars] = useState(false);
  const [exportFormat, setExportFormat] = useState<ExportFormat>('PNG');
  const [exifStripEnabled, setExifStripEnabled] = useState(true);

  const [detections, setDetections] = useState<DetectionState>(INITIAL_DETECTIONS);
  const [selectedDetection, setSelectedDetection] = useState<DetectionKey>('phone');
  const [customBoxes, setCustomBoxes] = useState<CustomBox[]>([]);
  const [customImageWords, setCustomImageWords] = useState<string[]>([]);
  const [hideAllImageText, setHideAllImageText] = useState(false);

  const [undoStack, setUndoStack] = useState<HistorySnapshot[]>([]);
  const [redoStack, setRedoStack] = useState<HistorySnapshot[]>([]);

  const [rawText, setRawText] = useState(DEFAULT_SAMPLE_CODE);
  const [customWordsInput, setCustomWordsInput] = useState('');
  const [hideAllTextMode, setHideAllTextMode] = useState(false);

  const [isScanning, setIsScanning] = useState(false);
  const [cropAppliedFlash, setCropAppliedFlash] = useState(false);
  const [cropAppliedInset, setCropAppliedInset] = useState(false);
  const [exportedRecently, setExportedRecently] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const toastTimerRef = useRef<number | null>(null);
  const scanTimerRef = useRef<number | null>(null);
  const exportTimerRef = useRef<number | null>(null);
  const cropTimerRef = useRef<number | null>(null);
  const photoImgRef = useRef<HTMLImageElement | null>(null);

  const sanitizeResult = useMemo(
    () => sanitizeText(rawText, customWordsInput, hideAllTextMode),
    [rawText, customWordsInput, hideAllTextMode]
  );

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2200);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', isDark ? '#09090B' : '#F5F3FF');
    }
  }, [isDark]);

  const makeSnapshot = useCallback(
    (): HistorySnapshot => ({
      detections: { ...detections },
      roundedBars,
      customBoxes: customBoxes.map((b) => ({ ...b })),
    }),
    [detections, roundedBars, customBoxes]
  );

  const pushHistory = useCallback(() => {
    setUndoStack((prev) => [...prev, makeSnapshot()]);
    setRedoStack([]);
  }, [makeSnapshot]);

  const applySnapshot = useCallback((snapshot: HistorySnapshot) => {
    setDetections({ ...snapshot.detections });
    setRoundedBars(snapshot.roundedBars);
    setCustomBoxes(snapshot.customBoxes.map((b) => ({ ...b })));
  }, []);

  const handleUndo = useCallback(() => {
    setUndoStack((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      setRedoStack((r) => [...r, makeSnapshot()]);
      applySnapshot(last);
      showToast('Undid last change');
      return prev.slice(0, -1);
    });
  }, [applySnapshot, makeSnapshot, showToast]);

  const handleRedo = useCallback(() => {
    setRedoStack((prev) => {
      if (prev.length === 0) return prev;
      const next = prev[prev.length - 1];
      setUndoStack((u) => [...u, makeSnapshot()]);
      applySnapshot(next);
      showToast('Redid change');
      return prev.slice(0, -1);
    });
  }, [applySnapshot, makeSnapshot, showToast]);

  const handleImageFile = useCallback(
    (file: File) => {
      const isImg = file.type
        ? file.type.startsWith('image/')
        : /\.(png|jpe?g|webp|gif|bmp|svg)$/i.test(file.name || '');

      if (!isImg) {
        showToast('Please choose an image file (PNG, JPG, WebP)');
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result;
        if (typeof result !== 'string') return;
        const sizeKb = Math.max(1, Math.round(file.size / 1024));
        const name = file.name || 'pasted-screenshot.png';

        const img = new Image();
        img.onload = () => {
          setFileMeta(`${name} · ${img.naturalWidth}×${img.naturalHeight} · ${sizeKb} KB`);
        };
        img.src = result;

        setSampleKey('uploaded');
        setPhotoSrc(result);
        setFileMeta(`${name} · ${sizeKb} KB`);
        setCustomBoxes([]);
        setCropAppliedInset(false);
        setZoom(100);
        setIsLoaded(true);
        setActiveTool('blackout');
        showToast(`Loaded ${name}`);
      };
      reader.readAsDataURL(file);
    },
    [showToast]
  );

  const handleLoadSample = useCallback(
    (key: SampleKey) => {
      setSampleKey(key);
      setCustomBoxes([]);
      setCropAppliedInset(false);
      setZoom(100);

      if (key === 'billing') {
        setFileMeta('account_billing_prod.png · 1440×900');
        setDetections({ ...INITIAL_DETECTIONS });
        setActiveTool('select');
        showToast('Loaded sample: Account Billing');
      } else if (key === 'floral') {
        setPhotoSrc(DESIGN_IMAGES.sampleFloral);
        setFileMeta('floral_studio_note.jpg · 1280×960');
        setActiveTool('blackout');
        showToast('Loaded sample: Floral Note');
      } else {
        setPhotoSrc(DESIGN_IMAGES.sampleBadge);
        setFileMeta('employee_id_pass.jpg · 1280×720');
        setActiveTool('blackout');
        showToast('Loaded sample: ID Badge');
      }

      setIsLoaded(true);
    },
    [showToast]
  );

  const handleClearCanvas = useCallback(() => {
    setIsLoaded(false);
    setCustomBoxes([]);
    setCropAppliedInset(false);
    setZoom(100);
    setActiveTool('crop');
  }, []);

  const handleToggleDetection = useCallback(
    (key: DetectionKey) => {
      pushHistory();
      setDetections((prev) => ({ ...prev, [key]: !prev[key] }));
    },
    [pushHistory]
  );

  const handleDeleteDetection = useCallback(
    (key: DetectionKey) => {
      pushHistory();
      setDetections((prev) => ({ ...prev, [key]: false }));
      showToast('Removed redaction box');
    },
    [pushHistory, showToast]
  );

  const handleToggleAllDetections = useCallback(() => {
    pushHistory();
    setDetections((prev) => {
      const next = !Object.values(prev).every(Boolean);
      return { email: next, phone: next, apikey: next, face: next };
    });
  }, [pushHistory]);

  const handleAddCustomBox = useCallback(
    (box: Omit<CustomBox, 'id'>) => {
      pushHistory();
      setCustomBoxes((prev) => [...prev, { ...box, id: Date.now() }]);
    },
    [pushHistory]
  );

  const handleMoveCustomBox = useCallback(
    (id: number, x: number, y: number, pushHistoryFirst: boolean) => {
      if (pushHistoryFirst) pushHistory();
      setCustomBoxes((prev) =>
        prev.map((box) => (box.id === id ? { ...box, x, y } : box))
      );
    },
    [pushHistory]
  );

  const handleDeleteCustomBox = useCallback(
    (id: number) => {
      pushHistory();
      setCustomBoxes((prev) => prev.filter((box) => box.id !== id));
    },
    [pushHistory]
  );

  const handleAutoDetect = useCallback(() => {
    if (!isLoaded) {
      showToast('Upload or drop an image first');
      return;
    }

    setActiveTool('auto-pii');
    setIsScanning(true);
    pushHistory();
    setDetections({ email: true, phone: true, apikey: true, face: true });

    if (scanTimerRef.current) window.clearTimeout(scanTimerRef.current);
    scanTimerRef.current = window.setTimeout(() => {
      setIsScanning(false);
    }, 1150);

    const total = (sampleKey === 'billing' ? 4 : 0) + customBoxes.length;
    showToast(`Auto-detected ${total} PII ${total === 1 ? 'region' : 'regions'}`);
  }, [customBoxes.length, isLoaded, pushHistory, sampleKey, showToast]);

  const handleToggleCornerRadius = useCallback(() => {
    pushHistory();
    setRoundedBars((prev) => {
      const next = !prev;
      showToast(`Corner radius: ${next ? '6px' : '0px'}`);
      return next;
    });
  }, [pushHistory, showToast]);

  const handleZoomChange = useCallback((delta: number) => {
    setZoom((prev) => Math.min(140, Math.max(60, prev + delta)));
  }, []);

  const handleResetZoom = useCallback(() => {
    setZoom(100);
  }, []);

  const handleApplyCrop = useCallback(() => {
    setCropAppliedInset(true);
    setCropAppliedFlash(true);
    setActiveTool('select');
    if (cropTimerRef.current) window.clearTimeout(cropTimerRef.current);
    cropTimerRef.current = window.setTimeout(() => setCropAppliedFlash(false), 600);
    showToast('Crop applied locally');
  }, [showToast]);

  const handleCancelCrop = useCallback(() => {
    setCropAppliedInset(false);
    setActiveTool('select');
    showToast('Crop reset');
  }, [showToast]);

  const handleAddCustomImageWords = useCallback(
    (rawInput: string) => {
      const words = rawInput
        .split(',')
        .map((w) => w.trim())
        .filter(Boolean);
      if (words.length === 0) return;

      setCustomImageWords((prev) => {
        const next = [...prev];
        for (const w of words) {
          if (!next.includes(w)) next.push(w);
        }
        return next;
      });
      showToast('Hidden custom text on image');
    },
    [showToast]
  );

  const handleRemoveCustomImageWord = useCallback((word: string) => {
    setCustomImageWords((prev) => prev.filter((item) => item !== word));
  }, []);

  const handleToggleHideAllImageText = useCallback(() => {
    setHideAllImageText((prev) => {
      const next = !prev;
      showToast(next ? 'All image text hidden' : 'Restored non-PII text');
      return next;
    });
  }, [showToast]);

  const handleToggleHideAllTextMode = useCallback(() => {
    setHideAllTextMode((prev) => {
      const next = !prev;
      showToast(
        next ? 'All user input is now sanitized' : 'Standard secret detection active'
      );
      return next;
    });
  }, [showToast]);

  const handleExport = useCallback(() => {
    if (mode === 'text') {
      exportTextFile(sanitizeResult.plainText);
      setExportedRecently(true);
      if (exportTimerRef.current) window.clearTimeout(exportTimerRef.current);
      exportTimerRef.current = window.setTimeout(() => setExportedRecently(false), 1600);
      showToast('Exported cloak-sanitized.txt');
      return;
    }

    if (!isLoaded) {
      showToast('Upload or drop an image first');
      return;
    }

    if (sampleKey === 'billing') {
      exportBillingSampleCanvas({
        detections,
        customBoxes,
        roundedBars,
        hideAllText: hideAllImageText,
        customWords: customImageWords,
        format: exportFormat,
      });
    } else if (photoImgRef.current) {
      exportPhotoCanvas({
        img: photoImgRef.current,
        customBoxes,
        blurPx: BLUR_LABELS[blurLevel].numericPx,
        roundedBars,
        format: exportFormat,
      });
    }

    setExportedRecently(true);
    if (exportTimerRef.current) window.clearTimeout(exportTimerRef.current);
    exportTimerRef.current = window.setTimeout(() => setExportedRecently(false), 1600);
    showToast(`Exported ${exportFormat}${exifStripEnabled ? ' (EXIF stripped)' : ''}`);
  }, [
    blurLevel,
    customBoxes,
    customImageWords,
    detections,
    exifStripEnabled,
    exportFormat,
    hideAllImageText,
    isLoaded,
    mode,
    roundedBars,
    sampleKey,
    sanitizeResult.plainText,
    showToast,
  ]);

  // Global clipboard paste support for images
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      if (mode !== 'image' || !e.clipboardData) return;
      const items = e.clipboardData.items;
      for (let i = 0; i < items.length; i += 1) {
        if (items[i].type.includes('image')) {
          const file = items[i].getAsFile();
          if (file) handleImageFile(file);
          break;
        }
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [handleImageFile, mode]);

  // Global drag-and-drop fallback
  useEffect(() => {
    const onDragOver = (e: DragEvent) => e.preventDefault();
    const onDrop = (e: DragEvent) => {
      e.preventDefault();
      if (mode === 'image' && e.dataTransfer?.files?.[0]) {
        handleImageFile(e.dataTransfer.files[0]);
      }
    };
    window.addEventListener('dragover', onDragOver);
    window.addEventListener('drop', onDrop);
    return () => {
      window.removeEventListener('dragover', onDragOver);
      window.removeEventListener('drop', onDrop);
    };
  }, [handleImageFile, mode]);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')
      ) {
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
        return;
      }

      if (e.ctrlKey || e.metaKey || e.altKey || mode !== 'image') return;
      const toolMap: Record<string, ToolType> = {
        v: 'select',
        b: 'blackout',
        p: 'blur',
        a: 'auto-pii',
        h: 'highlighter',
        c: 'crop',
      };
      const tool = toolMap[e.key.toLowerCase()];
      if (!tool) return;
      e.preventDefault();
      if (tool === 'auto-pii') handleAutoDetect();
      else setActiveTool(tool);
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleAutoDetect, handleRedo, handleUndo, mode]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (scanTimerRef.current) window.clearTimeout(scanTimerRef.current);
      if (exportTimerRef.current) window.clearTimeout(exportTimerRef.current);
      if (cropTimerRef.current) window.clearTimeout(cropTimerRef.current);
    };
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-background text-on-background">
      <TopBar
        mode={mode}
        onModeChange={setMode}
        canUndo={undoStack.length > 0}
        canRedo={redoStack.length > 0}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onExport={handleExport}
        exportedRecently={exportedRecently}
        isDark={isDark}
        onToggleTheme={() => {
          setIsDark((prev) => {
            const next = !prev;
            showToast(next ? 'Dark mode enabled' : 'Light mode enabled');
            return next;
          });
        }}
      />

      {mode === 'image' ? (
        <main
          id="panel-image-redactor"
          role="tabpanel"
          aria-labelledby="tab-image-redactor"
          className={`flex-1 grid grid-cols-1 min-h-0 ${
            isLoaded ? 'lg:grid-cols-[1fr_340px]' : 'lg:grid-cols-[1fr]'
          }`}
        >
          <ImageWorkspace
            isLoaded={isLoaded}
            sampleKey={sampleKey}
            photoSrc={photoSrc}
            fileMeta={fileMeta}
            photoImgRef={photoImgRef}
            onImageFile={handleImageFile}
            onLoadSample={handleLoadSample}
            onClearCanvas={handleClearCanvas}
            detections={detections}
            selectedDetection={selectedDetection}
            onSelectDetection={setSelectedDetection}
            onDeleteDetection={handleDeleteDetection}
            customBoxes={customBoxes}
            onAddCustomBox={handleAddCustomBox}
            onMoveCustomBox={handleMoveCustomBox}
            onDeleteCustomBox={handleDeleteCustomBox}
            customImageWords={customImageWords}
            hideAllImageText={hideAllImageText}
            activeTool={activeTool}
            onSelectTool={setActiveTool}
            onAutoDetect={handleAutoDetect}
            isScanning={isScanning}
            blurLevel={blurLevel}
            onBlurLevelChange={setBlurLevel}
            roundedBars={roundedBars}
            onToggleCornerRadius={handleToggleCornerRadius}
            zoom={zoom}
            onZoomChange={handleZoomChange}
            onResetZoom={handleResetZoom}
            onApplyCrop={handleApplyCrop}
            onCancelCrop={handleCancelCrop}
            cropAppliedFlash={cropAppliedFlash}
            cropAppliedInset={cropAppliedInset}
          />

          {isLoaded && (
            <InspectorSidebar
              detections={detections}
              selectedDetection={selectedDetection}
              onSelectDetection={setSelectedDetection}
              onToggleDetection={handleToggleDetection}
              onToggleAllDetections={handleToggleAllDetections}
              customImageWords={customImageWords}
              onAddCustomImageWords={handleAddCustomImageWords}
              onRemoveCustomImageWord={handleRemoveCustomImageWord}
              hideAllImageText={hideAllImageText}
              onToggleHideAllImageText={handleToggleHideAllImageText}
              exifStripEnabled={exifStripEnabled}
              onToggleExifStripper={() => setExifStripEnabled((prev) => !prev)}
              exportFormat={exportFormat}
              onSelectExportFormat={setExportFormat}
            />
          )}
        </main>
      ) : (
        <TextSanitizerWorkspace
          rawText={rawText}
          onRawTextChange={setRawText}
          customWordsInput={customWordsInput}
          onCustomWordsInputChange={setCustomWordsInput}
          hideAllTextMode={hideAllTextMode}
          onToggleHideAllTextMode={handleToggleHideAllTextMode}
          sanitizeResult={sanitizeResult}
          onLoadSample={() => {
            setRawText(DEFAULT_SAMPLE_CODE);
            showToast('Loaded sample config');
          }}
          onClearInput={() => {
            setRawText('');
            showToast('Cleared input');
          }}
          onNotify={showToast}
        />
      )}

      <Toast message={toastMessage} />
    </div>
  );
}
