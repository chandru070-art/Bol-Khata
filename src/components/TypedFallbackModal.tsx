import { useState, type FormEvent } from 'react';
import { Keyboard, Send, X } from 'lucide-react';
import type { UIStrings } from '../utils/i18n';

interface TypedFallbackModalProps {
  copy: UIStrings;
  notice?: string | null;
  onSubmitText: (text: string) => void;
  onClose: () => void;
}

export function TypedFallbackModal({ copy, notice, onSubmitText, onClose }: TypedFallbackModalProps) {
  const [text, setText] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = text.trim();
    if (!cleaned) return;
    onSubmitText(cleaned);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="typed-fallback-title"
    >
      <div className="w-full max-w-lg bg-white rounded-t-3xl sm:rounded-3xl border border-[#E4E2D8] shadow-2xl overflow-hidden">
        <div className="px-5 pt-4 pb-3 border-b border-[#E4E2D8] flex items-center justify-between">
          <h2 id="typed-fallback-title" className="text-xl font-extrabold text-[#141B14] flex items-center gap-2">
            <Keyboard className="w-5 h-5 text-green-700" aria-hidden="true" />
            {copy.typeYourEntry}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-[#576257] hover:bg-[#FAF9F5]"
            aria-label={copy.cancel}
          >
            <X className="w-6 h-6" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {notice && (
            <div className="rounded-xl bg-amber-50 border border-amber-300 px-4 py-3 text-sm font-semibold text-amber-950">
              {notice}
            </div>
          )}

          <div>
            <label htmlFor="typed-entry-input" className="sr-only">
              Entry or question text
            </label>
            <textarea
              id="typed-entry-input"
              rows={3}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={copy.tryExamples[0]}
              autoFocus
              className="w-full rounded-2xl border-2 border-[#D4D1C4] focus:border-green-700 bg-[#FAF9F5] p-4 text-lg font-semibold text-[#141B14] focus:outline-none"
            />
          </div>

          <div className="space-y-2">
            <p className="text-xs font-bold text-[#576257]">Tap an example:</p>
            <div className="space-y-2">
              {copy.tryExamples.map((ex) => (
                <button
                  key={ex}
                  type="button"
                  onClick={() => setText(ex)}
                  className="w-full text-left min-h-[48px] px-3.5 py-2.5 rounded-xl bg-[#FAF9F5] hover:bg-amber-50 border border-[#E4E2D8] text-sm font-semibold text-[#141B14] transition-colors"
                >
                  “{ex}”
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[56px] rounded-2xl bg-[#FAF9F5] border border-[#D4D1C4] text-[#141B14] font-bold text-lg"
            >
              {copy.cancel}
            </button>
            <button
              type="submit"
              disabled={!text.trim()}
              className="min-h-[56px] rounded-2xl bg-green-700 hover:bg-green-800 disabled:opacity-45 text-white font-extrabold text-lg flex items-center justify-center gap-2"
            >
              <Send className="w-5 h-5" aria-hidden="true" />
              <span>{copy.processText}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
