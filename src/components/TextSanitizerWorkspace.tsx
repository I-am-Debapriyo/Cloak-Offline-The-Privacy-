import { useState } from 'react';
import { DESIGN_IMAGES } from '../constants';
import type { SanitizeResult } from '../types';
import { ResilientImage } from './ResilientImage';

interface TextSanitizerWorkspaceProps {
  rawText: string;
  onRawTextChange: (value: string) => void;
  customWordsInput: string;
  onCustomWordsInputChange: (value: string) => void;
  hideAllTextMode: boolean;
  onToggleHideAllTextMode: () => void;
  sanitizeResult: SanitizeResult;
  onLoadSample: () => void;
  onClearInput: () => void;
  onNotify: (msg: string) => void;
}

export function TextSanitizerWorkspace({
  rawText,
  onRawTextChange,
  customWordsInput,
  onCustomWordsInputChange,
  hideAllTextMode,
  onToggleHideAllTextMode,
  sanitizeResult,
  onLoadSample,
  onClearInput,
  onNotify,
}: TextSanitizerWorkspaceProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    const text = sanitizeResult.plainText;
    const fallbackCopy = () => {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      } catch {
        // Ignore fallback failure
      }
    };

    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(fallbackCopy);
    } else {
      fallbackCopy();
    }

    setCopied(true);
    onNotify('Copied sanitized output');
    window.setTimeout(() => setCopied(false), 1500);
  };

  const countLabel = hideAllTextMode
    ? `${sanitizeResult.count} ${sanitizeResult.count === 1 ? 'token hidden' : 'tokens hidden'}`
    : `${sanitizeResult.count} ${sanitizeResult.count === 1 ? 'secret found' : 'secrets found'}`;

  return (
    <main
      id="panel-text-sanitizer"
      role="tabpanel"
      aria-labelledby="tab-text-sanitizer"
      className="flex-1 flex flex-col min-h-0 bg-background"
    >
      {/* Botanical Animated Privacy Banner + Custom Hide Bar */}
      <div className="relative overflow-hidden border-b border-border bg-surface px-3 lg:px-5 py-3 flex flex-wrap items-center justify-between gap-3">
        <ResilientImage
          src={DESIGN_IMAGES.botanicalBg}
          alt=""
          fallbackIcon="spa"
          className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-20 animate-float-slow"
        />

        <div className="relative z-10 flex items-center gap-2.5 min-w-0">
          <ResilientImage
            src={DESIGN_IMAGES.orchidEmblem}
            alt="Violet orchid privacy emblem"
            fallbackIcon="local_florist"
            className="w-10 h-10 rounded-DEFAULT object-cover border border-primary/60 animate-petal-drift shrink-0"
          />
          <div className="min-w-0">
            <span className="block font-title text-title-md text-on-surface truncate">
              Code &amp; Log Scrubber
            </span>
            <span className="block font-mono text-mono-sm text-on-surface-muted truncate">
              Scrubs API keys, emails &amp; IPs locally in your browser
            </span>
          </div>
        </div>

        {/* Custom Words + Hide All Input Controls */}
        <div className="relative z-10 flex flex-wrap items-center gap-2 flex-1 max-w-xl justify-end">
          <div className="flex items-center gap-1.5 flex-1 min-w-[200px]">
            <span
              className="material-symbols-outlined text-[20px] text-primary-text shrink-0"
              aria-hidden="true"
            >
              visibility_off
            </span>
            <input
              type="text"
              value={customWordsInput}
              onChange={(e) => onCustomWordsInputChange(e.target.value)}
              placeholder="Hide custom words (comma-separated)..."
              aria-label="Custom words or phrases to sanitize"
              className="w-full bg-background/90 border border-border rounded-DEFAULT px-3 py-1.5 font-mono text-mono-sm text-on-surface placeholder:text-on-surface-muted focus:outline-none focus:border-primary"
            />
          </div>
          <button
            type="button"
            aria-pressed={hideAllTextMode}
            onClick={onToggleHideAllTextMode}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-DEFAULT border font-label text-label-sm transition-all duration-100 ease-out shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
              hideAllTextMode
                ? 'bg-primary-container border-primary text-on-primary-container'
                : 'border-border bg-surface-elevated text-on-surface-muted hover:text-on-surface hover:border-primary'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              lock
            </span>
            <span>{hideAllTextMode ? 'Hiding Everything' : 'Hide All Input'}</span>
          </button>
        </div>
      </div>

      {/* Split Editor Panes */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 min-h-0">
        {/* Left Pane: Raw Text / Code */}
        <section className="flex flex-col border-b lg:border-b-0 lg:border-r border-border">
          <div className="min-h-11 px-3 lg:px-5 py-1.5 bg-surface border-b border-border flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span
                className="material-symbols-outlined text-[20px] text-on-surface-muted"
                aria-hidden="true"
              >
                edit_note
              </span>
              <span className="font-title text-title-md text-on-surface">
                Raw Input
              </span>
              <span className="hidden sm:inline font-mono text-mono-sm text-on-surface-muted">
                Paste logs, .env, or JSON
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onLoadSample}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-sm bg-surface-elevated border border-border text-on-surface-muted hover:text-on-surface font-mono text-mono-sm transition-colors"
              >
                <span
                  className="material-symbols-outlined text-[16px] text-primary-text"
                  aria-hidden="true"
                >
                  auto_awesome
                </span>
                <span>Sample</span>
              </button>
              <button
                type="button"
                onClick={onClearInput}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-sm bg-surface-elevated border border-border text-on-surface-muted hover:text-on-surface font-mono text-mono-sm transition-colors"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  delete_sweep
                </span>
                <span>Clear</span>
              </button>
              <span className="font-mono text-mono-sm text-warning tabular-nums pl-1">
                {countLabel}
              </span>
            </div>
          </div>

          <div className="flex-1 p-3 lg:p-5 bg-background">
            <textarea
              value={rawText}
              onChange={(e) => onRawTextChange(e.target.value)}
              spellCheck={false}
              aria-label="Raw text or code input"
              placeholder="Paste config, logs, API keys, or JSON to scrub..."
              className="w-full h-full min-h-[280px] lg:min-h-[460px] bg-surface border border-border rounded-DEFAULT p-3 lg:p-5 font-mono text-mono-md text-on-surface focus:outline-none focus:border-primary resize-none leading-relaxed"
            />
          </div>
        </section>

        {/* Right Pane: Sanitized Output */}
        <section className="flex flex-col">
          <div className="min-h-11 px-3 lg:px-5 py-1.5 bg-surface border-b border-border flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span
                className="material-symbols-outlined text-[20px] text-primary-text"
                aria-hidden="true"
              >
                verified_user
              </span>
              <span className="font-title text-title-md text-on-surface">
                Sanitized Output
              </span>
              <span className="font-mono text-mono-sm text-primary-text">
                Safe to share
              </span>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-DEFAULT bg-primary text-on-primary font-label text-label-sm hover:opacity-90 hover:scale-105 transition-all duration-100 ease-out whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-text"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {copied ? 'check' : 'content_copy'}
              </span>
              <span>{copied ? 'Copied' : 'Copy Sanitized'}</span>
            </button>
          </div>

          <div className="flex-1 p-3 lg:p-5 bg-background">
            <pre className="w-full h-full min-h-[280px] lg:min-h-[460px] bg-surface border border-border rounded-DEFAULT p-3 lg:p-5 font-mono text-mono-md text-on-surface overflow-x-auto whitespace-pre-wrap leading-relaxed">
              {sanitizeResult.segments.length === 0 ? (
                <span className="text-on-surface-muted">
                  Sanitized output will appear here as you type or paste.
                </span>
              ) : (
                sanitizeResult.segments.map((seg, idx) =>
                  seg.type === 'redacted' ? (
                    <span
                      key={idx}
                      className="px-1 py-0.5 rounded-sm bg-primary-container border border-primary text-on-primary-container"
                    >
                      {seg.value}
                    </span>
                  ) : (
                    <span key={idx}>{seg.value}</span>
                  )
                )
              )}
            </pre>
          </div>
        </section>
      </div>
    </main>
  );
}
