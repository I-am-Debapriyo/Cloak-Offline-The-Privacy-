import { useState, type KeyboardEvent } from 'react';
import { DETECTION_ITEMS, EXPORT_FORMATS } from '../constants';
import type { DetectionKey, DetectionState, ExportFormat } from '../types';

interface InspectorSidebarProps {
  detections: DetectionState;
  selectedDetection: DetectionKey;
  onSelectDetection: (key: DetectionKey) => void;
  onToggleDetection: (key: DetectionKey) => void;
  onToggleAllDetections: () => void;
  customImageWords: string[];
  onAddCustomImageWords: (rawInput: string) => void;
  onRemoveCustomImageWord: (word: string) => void;
  hideAllImageText: boolean;
  onToggleHideAllImageText: () => void;
  exifStripEnabled: boolean;
  onToggleExifStripper: () => void;
  exportFormat: ExportFormat;
  onSelectExportFormat: (format: ExportFormat) => void;
}

function ToggleSwitch({
  checked,
  label,
  describedBy,
  onClick,
}: {
  checked: boolean;
  label?: string;
  describedBy?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      aria-describedby={describedBy}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors duration-100 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
        checked ? 'border-primary bg-primary' : 'border-border bg-background'
      }`}
    >
      <span
        className={`pointer-events-none inline-block h-3.5 w-3.5 rounded-full transition-transform duration-100 ease-out ${
          checked
            ? 'translate-x-4 bg-on-primary'
            : 'translate-x-0.5 bg-on-surface-muted'
        }`}
      />
    </button>
  );
}

export function InspectorSidebar({
  detections,
  selectedDetection,
  onSelectDetection,
  onToggleDetection,
  onToggleAllDetections,
  customImageWords,
  onAddCustomImageWords,
  onRemoveCustomImageWord,
  hideAllImageText,
  onToggleHideAllImageText,
  exifStripEnabled,
  onToggleExifStripper,
  exportFormat,
  onSelectExportFormat,
}: InspectorSidebarProps) {
  const [wordDraft, setWordDraft] = useState('');
  const allOn = Object.values(detections).every(Boolean);
  const currentSizeEstimate =
    EXPORT_FORMATS.find((item) => item.format === exportFormat)?.sizeEstimate ?? '~428 KB';

  const handleAdd = () => {
    const trimmed = wordDraft.trim();
    if (!trimmed) return;
    onAddCustomImageWords(trimmed);
    setWordDraft('');
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAdd();
    }
  };

  return (
    <aside className="animate-sidebar-in bg-surface border-t lg:border-t-0 lg:border-l border-border p-4 lg:p-5 flex flex-col justify-between gap-5">
      {/* Top: Custom Input Redactor + Auto-Detected Sensitive Data */}
      <div className="flex flex-col gap-4">
        {/* Hide Custom Words */}
        <div className="p-3 bg-surface-elevated border border-border rounded-DEFAULT flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <span
                className="material-symbols-outlined text-[20px] text-primary-text shrink-0"
                aria-hidden="true"
              >
                visibility_off
              </span>
              <span className="font-title text-title-md text-on-surface truncate">
                Hide Custom Words
              </span>
            </div>
            <button
              type="button"
              aria-pressed={hideAllImageText}
              onClick={onToggleHideAllImageText}
              className={`px-2 py-1 rounded-sm border font-mono text-mono-sm transition-all duration-100 ease-out shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                hideAllImageText
                  ? 'bg-primary-container border-primary text-on-primary-container'
                  : 'border-border bg-surface text-on-surface-muted hover:text-on-surface hover:border-primary'
              }`}
            >
              {hideAllImageText ? 'Hiding All' : 'Hide All'}
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <input
              type="text"
              value={wordDraft}
              onChange={(e) => setWordDraft(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type word, name, or ID..."
              aria-label="Type any word or secret to hide on image"
              className="flex-1 min-w-0 bg-background border border-border rounded-sm px-2.5 py-1.5 font-mono text-mono-sm text-on-surface placeholder:text-on-surface-muted focus:outline-none focus:border-primary"
            />
            <button
              type="button"
              onClick={handleAdd}
              aria-label="Hide typed word"
              className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-sm bg-primary text-on-primary font-label text-label-sm hover:opacity-90 hover:scale-105 transition-all duration-100 ease-out shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-text"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                shield
              </span>
              <span>Hide</span>
            </button>
          </div>

          {customImageWords.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {customImageWords.map((word) => (
                <button
                  key={word}
                  type="button"
                  onClick={() => onRemoveCustomImageWord(word)}
                  aria-label={`Remove hidden word ${word}`}
                  className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-sm bg-primary-container border border-primary text-on-primary-container font-mono text-mono-sm hover:opacity-80 transition-opacity"
                >
                  <span>{word}</span>
                  <span aria-hidden="true">&times;</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Auto-Detected Sensitive Data Header */}
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-border">
          <h2 className="font-title text-title-md text-on-surface truncate min-w-0">
            Auto-Detected Sensitive Data
          </h2>
          <div className="inline-flex items-center gap-1.5 shrink-0">
            <span className="font-label text-label-sm text-on-surface-muted">
              Blur All
            </span>
            <ToggleSwitch
              checked={allOn}
              label="Toggle all auto-detected redactions"
              onClick={onToggleAllDetections}
            />
          </div>
        </div>

        {/* Compact Clickable Detection Cards */}
        <div className="flex flex-col gap-2">
          {DETECTION_ITEMS.map(({ key, label, preview, icon, isWarning }) => {
            const isSelected = selectedDetection === key;
            const isOn = detections[key];
            return (
              <div
                key={key}
                role="button"
                tabIndex={0}
                onClick={() => onSelectDetection(key)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectDetection(key);
                  }
                }}
                className={`p-2.5 bg-surface-elevated border rounded-DEFAULT flex items-center justify-between gap-2 cursor-pointer transition-all duration-100 ease-out hover:scale-[1.01] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  isSelected
                    ? 'border-primary'
                    : 'border-border hover:border-border-strong'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`material-symbols-outlined text-[22px] shrink-0 ${
                      isWarning ? 'text-warning' : 'text-primary-text'
                    }`}
                    aria-hidden="true"
                  >
                    {icon}
                  </span>
                  <div className="min-w-0">
                    <span className="block font-label text-label-md text-on-surface-elevated truncate">
                      {label}
                    </span>
                    <span className="block font-mono text-mono-sm text-on-surface-muted truncate">
                      {preview}
                    </span>
                  </div>
                </div>
                <ToggleSwitch
                  checked={isOn}
                  label={`Toggle ${label} redaction`}
                  onClick={() => onToggleDetection(key)}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom: Metadata Stripper & Export Format */}
      <div className="flex flex-col gap-4 pt-4 border-t border-border">
        <div
          onClick={onToggleExifStripper}
          className="flex items-center justify-between gap-3 cursor-pointer p-3 rounded-DEFAULT bg-surface-elevated border border-border hover:border-border-strong transition-colors"
        >
          <div className="flex flex-col gap-0.5 min-w-0">
            <span className="font-label text-label-md text-on-surface">
              Metadata Stripper
            </span>
            <span
              id="exif-desc"
              className="font-body text-body-sm text-on-surface-muted"
            >
              Remove EXIF / GPS / Device info automatically
            </span>
            <span
              className={`font-mono text-mono-sm mt-0.5 ${
                exifStripEnabled ? 'text-primary-text' : 'text-warning'
              }`}
            >
              {exifStripEnabled
                ? 'EXIF · GPS · Device ID stripped'
                : 'EXIF metadata preserved'}
            </span>
          </div>
          <ToggleSwitch
            checked={exifStripEnabled}
            label="Toggle metadata stripper"
            describedBy="exif-desc"
            onClick={onToggleExifStripper}
          />
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-on-surface">
              Export Format
            </span>
            <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
              {currentSizeEstimate}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {EXPORT_FORMATS.map(({ format }) => {
              const isActive = exportFormat === format;
              return (
                <button
                  key={format}
                  type="button"
                  onClick={() => onSelectExportFormat(format)}
                  className={`py-1.5 rounded-DEFAULT border font-mono text-mono-sm transition-colors duration-100 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    isActive
                      ? 'bg-primary-container border-primary text-on-primary-container'
                      : 'bg-surface-elevated border-border text-on-surface-muted hover:text-on-surface'
                  }`}
                >
                  {format}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </aside>
  );
}
