import { DESIGN_IMAGES } from '../constants';
import type { WorkspaceMode } from '../types';
import { ResilientImage } from './ResilientImage';

interface TopBarProps {
  mode: WorkspaceMode;
  onModeChange: (mode: WorkspaceMode) => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onExport: () => void;
  exportedRecently: boolean;
  isDark: boolean;
  onToggleTheme: () => void;
}

export function TopBar({
  mode,
  onModeChange,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onExport,
  exportedRecently,
  isDark,
  onToggleTheme,
}: TopBarProps) {
  return (
    <header className="min-h-14 shrink-0 bg-surface border-b border-border px-3 lg:px-4 py-1 lg:py-0 flex flex-wrap lg:flex-nowrap items-center justify-between gap-2 lg:gap-3">
      {/* Left: Butterfly App Logo */}
      <div className="flex items-center gap-2 shrink-0 min-w-0">
        <ResilientImage
          src={DESIGN_IMAGES.butterflyLogo}
          alt="Cloak Studio Butterfly Logo"
          fallbackIcon="security"
          className="w-9 h-9 rounded-DEFAULT object-cover border border-primary/60 shadow-sm shrink-0"
        />
        <span className="font-headline text-headline-lg text-on-background tracking-tight whitespace-nowrap shrink-0">
          Cloak Studio
        </span>
      </div>

      {/* Center: Segmented Mode Switcher */}
      <div className="order-last lg:order-none w-full lg:w-auto flex justify-center shrink-0">
        <div
          role="tablist"
          aria-label="Workspace modes"
          className="inline-flex w-full sm:w-auto items-center p-1 bg-background border border-border rounded-md gap-1"
        >
          <button
            role="tab"
            id="tab-image-redactor"
            type="button"
            aria-selected={mode === 'image'}
            aria-controls="panel-image-redactor"
            tabIndex={mode === 'image' ? 0 : -1}
            onClick={() => onModeChange('image')}
            className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-3 py-1 rounded-sm border font-label text-label-md transition-all duration-100 ease-out hover:scale-[1.02] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
              mode === 'image'
                ? 'bg-surface-elevated border-border-strong text-on-surface'
                : 'border-transparent text-on-surface-muted hover:text-on-surface'
            }`}
          >
            <span
              className={`material-symbols-outlined text-[20px] ${
                mode === 'image' ? 'text-primary-text' : ''
              }`}
              aria-hidden="true"
            >
              image
            </span>
            <span>Image Redactor</span>
          </button>

          <button
            role="tab"
            id="tab-text-sanitizer"
            type="button"
            aria-selected={mode === 'text'}
            aria-controls="panel-text-sanitizer"
            tabIndex={mode === 'text' ? 0 : -1}
            onClick={() => onModeChange('text')}
            className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-3 py-1 rounded-sm border font-label text-label-md transition-all duration-100 ease-out hover:scale-[1.02] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
              mode === 'text'
                ? 'bg-surface-elevated border-border-strong text-on-surface'
                : 'border-transparent text-on-surface-muted hover:text-on-surface'
            }`}
          >
            <span
              className={`material-symbols-outlined text-[20px] ${
                mode === 'text' ? 'text-primary-text' : ''
              }`}
              aria-hidden="true"
            >
              code
            </span>
            <span>Text &amp; Code Sanitizer</span>
          </button>
        </div>
      </div>

      {/* Right: Undo / Redo + Export + Dark/Light Mode Toggle */}
      <div className="flex items-center gap-2 shrink-0">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            aria-label="Undo"
            title="Undo (Ctrl+Z)"
            className="inline-flex items-center justify-center w-9 h-9 rounded-DEFAULT bg-surface-elevated border border-border text-on-surface-muted hover:text-on-surface hover:border-border-strong hover:scale-105 disabled:opacity-40 disabled:hover:scale-100 disabled:cursor-not-allowed transition-all duration-100 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
              undo
            </span>
          </button>
          <button
            type="button"
            onClick={onRedo}
            disabled={!canRedo}
            aria-label="Redo"
            title="Redo (Ctrl+Shift+Z)"
            className="inline-flex items-center justify-center w-9 h-9 rounded-DEFAULT bg-surface-elevated border border-border text-on-surface-muted hover:text-on-surface hover:border-border-strong hover:scale-105 disabled:opacity-40 disabled:hover:scale-100 disabled:cursor-not-allowed transition-all duration-100 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
              redo
            </span>
          </button>
        </div>

        <button
          type="button"
          onClick={onExport}
          className="inline-flex items-center justify-center gap-2 px-3 py-1.5 rounded-DEFAULT bg-primary text-on-primary font-label text-label-md hover:opacity-90 hover:scale-[1.03] active:scale-[0.97] transition-all duration-100 ease-out whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-text focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            {exportedRecently ? 'check' : 'download'}
          </span>
          <span>{exportedRecently ? 'Exported' : 'Export'}</span>
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          title="Toggle Dark / Light Mode"
          className="inline-flex items-center justify-center w-9 h-9 rounded-DEFAULT bg-surface-elevated border border-border text-on-surface-muted hover:text-on-surface hover:border-primary hover:scale-105 transition-all duration-100 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
            {isDark ? 'light_mode' : 'dark_mode'}
          </span>
        </button>
      </div>
    </header>
  );
}
