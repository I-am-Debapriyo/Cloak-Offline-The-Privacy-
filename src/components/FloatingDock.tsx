import { BLUR_LABELS } from '../constants';
import type { BlurLevel, ToolType } from '../types';

interface FloatingDockProps {
  zoom: number;
  onZoomChange: (delta: number) => void;
  onResetZoom: () => void;
  activeTool: ToolType;
  onSelectTool: (tool: ToolType) => void;
  onAutoDetect: () => void;
  blurLevel: BlurLevel;
  onBlurLevelChange: (level: BlurLevel) => void;
  roundedBars: boolean;
  onToggleCornerRadius: () => void;
}

const TOOL_BUTTONS: ReadonlyArray<{
  tool: ToolType;
  icon: string;
  label: string;
  shortcut: string;
}> = [
  { tool: 'select', icon: 'arrow_selector_tool', label: 'Select / Move', shortcut: 'V' },
  { tool: 'blackout', icon: 'rectangle', label: 'Blackout Box', shortcut: 'B' },
  { tool: 'blur', icon: 'blur_on', label: 'Pixelate / Blur', shortcut: 'P' },
  { tool: 'auto-pii', icon: 'auto_fix_high', label: 'Auto-Detect PII', shortcut: 'A' },
  { tool: 'highlighter', icon: 'ink_highlighter', label: 'Highlighter', shortcut: 'H' },
  { tool: 'crop', icon: 'crop', label: 'Crop', shortcut: 'C' },
];

export function FloatingDock({
  zoom,
  onZoomChange,
  onResetZoom,
  activeTool,
  onSelectTool,
  onAutoDetect,
  blurLevel,
  onBlurLevelChange,
  roundedBars,
  onToggleCornerRadius,
}: FloatingDockProps) {
  const blurMeta = BLUR_LABELS[blurLevel];

  return (
    <div className="mt-4 z-20 flex flex-col items-center gap-3 max-w-full">
      {/* Floating Bottom Zoom Pill */}
      <div className="inline-flex items-center gap-1 px-2 py-1 bg-surface-elevated border border-border-strong rounded-full shadow-sm">
        <button
          type="button"
          onClick={() => onZoomChange(-10)}
          aria-label="Zoom out"
          className="w-8 h-8 rounded-full inline-flex items-center justify-center text-on-surface-muted hover:text-on-surface hover:bg-surface-muted transition-colors duration-100 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            remove
          </span>
        </button>
        <span className="px-2 font-mono text-mono-sm text-on-surface tabular-nums min-w-[48px] text-center">
          {zoom}%
        </span>
        <button
          type="button"
          onClick={() => onZoomChange(10)}
          aria-label="Zoom in"
          className="w-8 h-8 rounded-full inline-flex items-center justify-center text-on-surface-muted hover:text-on-surface hover:bg-surface-muted transition-colors duration-100 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            add
          </span>
        </button>
        <div className="w-px h-4 bg-border mx-1" aria-hidden="true" />
        <button
          type="button"
          onClick={onResetZoom}
          className="px-2 py-1 rounded-full font-mono text-mono-sm text-on-surface-muted hover:text-on-surface transition-colors duration-100 ease-out whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          Fit
        </button>
      </div>

      {/* Floating Horizontal Bottom Tool Dock */}
      <aside
        aria-label="Redaction tools dock"
        className="max-w-full overflow-x-auto surface-glass backdrop-blur-md border border-border-strong rounded-full px-3 py-1.5 shadow-xl flex items-center gap-2"
      >
        <div className="flex items-center gap-1 shrink-0">
          {TOOL_BUTTONS.map(({ tool, icon, label, shortcut }) => {
            const isActive = activeTool === tool;
            return (
              <button
                key={tool}
                type="button"
                aria-label={label}
                aria-pressed={isActive}
                title={`${label} (${shortcut})`}
                onClick={() => (tool === 'auto-pii' ? onAutoDetect() : onSelectTool(tool))}
                className={`inline-flex items-center justify-center w-10 h-10 rounded-full border transition-all duration-100 ease-out hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  isActive
                    ? 'bg-primary-container border-primary text-on-primary-container'
                    : 'border-transparent text-on-surface-muted hover:text-on-surface hover:bg-surface-elevated'
                }`}
              >
                <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                  {icon}
                </span>
              </button>
            );
          })}
        </div>

        <div className="w-px h-6 bg-border shrink-0" aria-hidden="true" />

        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center gap-1.5">
            <span className="font-mono text-mono-sm text-on-surface-muted">Blur</span>
            <input
              type="range"
              min={1}
              max={3}
              step={1}
              value={blurLevel}
              aria-label="Blur intensity"
              onChange={(e) => onBlurLevelChange(Number(e.target.value) as BlurLevel)}
              className="cloak-slider w-16 cursor-pointer"
            />
            <span className="font-mono text-mono-sm text-primary-text w-7 tabular-nums">
              {blurMeta.label}
            </span>
          </div>

          <button
            type="button"
            onClick={onToggleCornerRadius}
            aria-label="Toggle corner radius"
            title="Corner Radius: Rounded vs Sharp"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-elevated border border-border text-on-surface hover:border-border-strong hover:scale-105 transition-all duration-100 ease-out whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <span
              className="material-symbols-outlined text-[18px] text-primary-text"
              aria-hidden="true"
            >
              rounded_corner
            </span>
            <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
              {roundedBars ? '6px' : '0px'}
            </span>
          </button>
        </div>
      </aside>
    </div>
  );
}
