import { useEffect, useState } from 'react';
import {
  MAX_DURATION_MINUTES,
  MIN_DURATION_MINUTES,
  type Settings,
} from '../hooks/useSettings';

export type SettingsModalProps = {
  isOpen: boolean;
  onClose: () => void;
  settings: Settings;
  onSave: (newSettings: Settings) => void;
};

function validateMinutes(raw: string, label: string): number | string {
  if (raw.trim() === '') {
    return `${label} duration is required.`;
  }
  const num = Number(raw);
  if (
    !Number.isFinite(num) ||
    num < MIN_DURATION_MINUTES ||
    num > MAX_DURATION_MINUTES
  ) {
    return `${label} must be between ${MIN_DURATION_MINUTES} and ${MAX_DURATION_MINUTES} minutes.`;
  }
  return Math.round(num);
}

export function SettingsModal({
  isOpen,
  onClose,
  settings,
  onSave,
}: SettingsModalProps) {
  const [focus, setFocus] = useState(String(settings.focus));
  const [shortBreak, setShortBreak] = useState(String(settings.shortBreak));
  const [longBreak, setLongBreak] = useState(String(settings.longBreak));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setFocus(String(settings.focus));
      setShortBreak(String(settings.shortBreak));
      setLongBreak(String(settings.longBreak));
      setError(null);
    }
  }, [isOpen, settings]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const parsedFocus = validateMinutes(focus, 'Focus');
    if (typeof parsedFocus === 'string') {
      setError(parsedFocus);
      return;
    }

    const parsedShortBreak = validateMinutes(shortBreak, 'Short Break');
    if (typeof parsedShortBreak === 'string') {
      setError(parsedShortBreak);
      return;
    }

    const parsedLongBreak = validateMinutes(longBreak, 'Long Break');
    if (typeof parsedLongBreak === 'string') {
      setError(parsedLongBreak);
      return;
    }

    setError(null);
    onSave({
      focus: parsedFocus,
      shortBreak: parsedShortBreak,
      longBreak: parsedLongBreak,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      data-testid="settings-modal"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-sm rounded-2xl border border-white/10 bg-slate-900/90 p-6 shadow-2xl backdrop-blur-xl"
      >
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2
              id="settings-modal-title"
              className="text-base font-semibold text-slate-100"
            >
              Timer Settings
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Customize session lengths ({MIN_DURATION_MINUTES}–
              {MAX_DURATION_MINUTES} min)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-white/10 hover:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          <div>
            <label
              htmlFor="settings-focus"
              className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-400"
            >
              Focus (mins)
            </label>
            <input
              id="settings-focus"
              type="number"
              min={MIN_DURATION_MINUTES}
              max={MAX_DURATION_MINUTES}
              value={focus}
              onChange={(event) => {
                setFocus(event.target.value);
                setError(null);
              }}
              className="w-full rounded-lg border border-slate-700 bg-slate-800/50 px-4 py-2 text-slate-100 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label
              htmlFor="settings-short-break"
              className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-400"
            >
              Short Break (mins)
            </label>
            <input
              id="settings-short-break"
              type="number"
              min={MIN_DURATION_MINUTES}
              max={MAX_DURATION_MINUTES}
              value={shortBreak}
              onChange={(event) => {
                setShortBreak(event.target.value);
                setError(null);
              }}
              className="w-full rounded-lg border border-slate-700 bg-slate-800/50 px-4 py-2 text-slate-100 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label
              htmlFor="settings-long-break"
              className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-400"
            >
              Long Break (mins)
            </label>
            <input
              id="settings-long-break"
              type="number"
              min={MIN_DURATION_MINUTES}
              max={MAX_DURATION_MINUTES}
              value={longBreak}
              onChange={(event) => {
                setLongBreak(event.target.value);
                setError(null);
              }}
              className="w-full rounded-lg border border-slate-700 bg-slate-800/50 px-4 py-2 text-slate-100 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {error && (
            <p
              role="alert"
              data-testid="settings-error"
              className="text-xs font-medium text-rose-400"
            >
              {error}
            </p>
          )}

          <div className="mt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-white/10 bg-white/5 px-5 py-2.5 text-sm font-medium text-slate-200 backdrop-blur-md transition-all duration-200 hover:border-white/20 hover:bg-white/10 hover:text-white active:scale-[0.98]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 px-6 py-2.5 text-sm font-medium text-white shadow-lg shadow-indigo-500/25 transition-all duration-200 hover:from-indigo-400 hover:to-violet-400 hover:shadow-indigo-500/40 active:scale-[0.98]"
            >
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
