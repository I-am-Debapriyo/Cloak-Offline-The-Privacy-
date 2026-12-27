interface ToastProps {
  message: string | null;
}

export function Toast({ message }: ToastProps) {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 px-3.5 py-2.5 rounded-DEFAULT bg-surface-elevated border border-primary text-on-surface font-mono text-mono-sm shadow-lg"
    >
      <span
        className="material-symbols-outlined text-[20px] text-primary-text"
        aria-hidden="true"
      >
        check_circle
      </span>
      <span>{message}</span>
    </div>
  );
}
