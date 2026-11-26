import {
  ArrowDownLeft,
  ArrowUpRight,
  Keyboard,
  Mic,
  Square,
  Undo2,
  Volume2,
  X,
} from 'lucide-react';
import type { LanguageCode, Transaction, VoiceAnswer } from '../types/ledger';
import { formatShortDate, getTodayISO } from '../utils/dateUtils';
import type { UIStrings } from '../utils/i18n';

interface HomeViewProps {
  lang: LanguageCode;
  copy: UIStrings;
  totalOutstanding: number;
  recentTransactions: Transaction[];
  isListening: boolean;
  interimTranscript: string;
  voiceAnswer: VoiceAnswer | null;
  onMicToggle: () => void;
  onOpenTypedFallback: () => void;
  onUndoLast: () => void;
  onSpeakAnswerAgain: (text: string) => void;
  onDismissAnswer: () => void;
  onSelectCustomer: (customerName: string) => void;
}

export function HomeView({
  lang,
  copy,
  totalOutstanding,
  recentTransactions,
  isListening,
  interimTranscript,
  voiceAnswer,
  onMicToggle,
  onOpenTypedFallback,
  onUndoLast,
  onSpeakAnswerAgain,
  onDismissAnswer,
  onSelectCustomer,
}: HomeViewProps) {
  const todayISO = getTodayISO();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Primary Voice & Outstanding Column */}
      <section className="lg:col-span-7 flex flex-col items-center text-center bg-white rounded-3xl border border-[#E4E2D8] p-5 sm:p-7 shadow-xs">
        {/* Voice Question Answer Banner */}
        {voiceAnswer && (
          <div
            className="w-full mb-6 rounded-2xl bg-amber-100 border-2 border-amber-400 p-4 sm:p-5 text-left"
            role="status"
            aria-live="polite"
          >
            <div className="flex items-start justify-between gap-3">
              <p className="text-xl sm:text-2xl font-extrabold text-[#141B14] leading-snug">
                {voiceAnswer.text}
              </p>
              <button
                type="button"
                onClick={onDismissAnswer}
                className="min-h-[44px] min-w-[44px] shrink-0 rounded-xl flex items-center justify-center text-[#576257] hover:bg-amber-200/70"
                aria-label={copy.dismiss}
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onSpeakAnswerAgain(voiceAnswer.speechText)}
                className="min-h-[48px] px-4 rounded-xl bg-green-800 hover:bg-green-900 text-white font-bold text-sm flex items-center gap-2"
              >
                <Volume2 className="w-5 h-5" aria-hidden="true" />
                <span>{copy.speakAgain}</span>
              </button>
            </div>
          </div>
        )}

        {/* Very Large Center Microphone Button */}
        <div className="relative my-2 flex flex-col items-center">
          <button
            type="button"
            onClick={onMicToggle}
            aria-pressed={isListening}
            aria-label={isListening ? copy.tapToStop : copy.tapToSpeak}
            className={`w-40 h-40 sm:w-44 sm:h-44 rounded-full flex flex-col items-center justify-center gap-2 transition-transform active:scale-95 focus-visible:outline-4 focus-visible:outline-amber-400 shadow-lg ${
              isListening
                ? 'bg-red-600 hover:bg-red-700 text-white ring-8 ring-amber-300'
                : 'bg-green-700 hover:bg-green-800 text-white ring-8 ring-amber-100'
            }`}
          >
            {isListening ? (
              <Square className="w-12 h-12 fill-current" aria-hidden="true" />
            ) : (
              <Mic className="w-16 h-16" strokeWidth={2.2} aria-hidden="true" />
            )}
            <span className="text-base font-extrabold tracking-tight px-2">
              {isListening ? copy.tapToStop : copy.tapToSpeak}
            </span>
          </button>

          {isListening && (
            <div className="mt-4 w-full max-w-md rounded-2xl bg-amber-50 border border-amber-300 px-4 py-3">
              <p className="text-sm font-bold text-amber-900">{copy.listening}</p>
              <p className="text-lg font-bold text-[#141B14] mt-1 min-h-[28px]">
                {interimTranscript || '...'}
              </p>
            </div>
          )}

          {!isListening && (
            <p className="mt-4 text-sm sm:text-base font-medium text-[#576257] max-w-sm">
              {copy.askOrRecordHint}
            </p>
          )}
        </div>

        {/* Typed Fallback Trigger */}
        <button
          type="button"
          onClick={onOpenTypedFallback}
          className="mt-4 min-h-[56px] w-full sm:w-auto px-6 rounded-2xl bg-[#FAF9F5] hover:bg-amber-50 border-2 border-[#D4D1C4] text-[#141B14] font-bold text-base flex items-center justify-center gap-2.5 transition-colors"
        >
          <Keyboard className="w-5 h-5 text-green-700 shrink-0" aria-hidden="true" />
          <span>{copy.typeInstead}</span>
        </button>

        {/* Total Outstanding Display Under Mic */}
        <div className="mt-5 w-full rounded-2xl bg-amber-100/80 border border-amber-300 px-4 sm:px-5 py-3.5 sm:py-4 flex items-center justify-between gap-3">
          <span className="text-lg sm:text-xl font-extrabold text-green-950 text-left">
            {copy.outstanding}:
          </span>
          <span
            data-testid="total-outstanding"
            className="text-2xl sm:text-4xl font-extrabold font-mono-num text-green-900 tabular-nums whitespace-nowrap shrink-0"
          >
            Rs {totalOutstanding.toLocaleString('en-IN')}
          </span>
        </div>
      </section>

      {/* Last 3 Entries & Undo Column */}
      <section className="lg:col-span-5 bg-white rounded-3xl border border-[#E4E2D8] p-5 sm:p-6 shadow-xs">
        <div className="flex items-center justify-between gap-3 mb-4">
          <h2 className="text-xl font-extrabold text-[#141B14]">{copy.recentEntries}</h2>
          {recentTransactions.length > 0 && (
            <button
              type="button"
              onClick={onUndoLast}
              className="min-h-[56px] px-4 rounded-2xl bg-red-50 hover:bg-red-100 border border-red-300 text-red-800 font-extrabold text-sm flex items-center gap-2 transition-colors shrink-0"
            >
              <Undo2 className="w-5 h-5" aria-hidden="true" />
              <span>{copy.undoLast}</span>
            </button>
          )}
        </div>

        {recentTransactions.length === 0 ? (
          <div className="rounded-2xl bg-[#FAF9F5] border border-[#E4E2D8] p-6 text-center text-base font-semibold text-[#576257]">
            {copy.noCustomersYet}
          </div>
        ) : (
          <ul className="divide-y divide-[#ECEAE0]" data-testid="recent-entries-list">
            {recentTransactions.map((tx) => {
              const isCredit = tx.type === 'credit';
              return (
                <li key={tx.id} className="py-1">
                  <button
                    type="button"
                    onClick={() => onSelectCustomer(tx.customerName)}
                    className="w-full min-h-[64px] py-2.5 px-2 -mx-2 rounded-2xl hover:bg-[#FAF9F5] flex items-center justify-between gap-3 text-left transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-11 h-11 rounded-2xl shrink-0 flex items-center justify-center ${
                          isCredit ? 'bg-amber-100 text-red-700' : 'bg-green-100 text-green-800'
                        }`}
                      >
                        {isCredit ? (
                          <ArrowUpRight className="w-6 h-6" aria-hidden="true" />
                        ) : (
                          <ArrowDownLeft className="w-6 h-6" aria-hidden="true" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-lg font-extrabold text-[#141B14] truncate">
                          {tx.customerName}
                        </p>
                        <p className="text-sm font-medium text-[#576257] truncate">
                          {tx.items
                            ? `${tx.items}${tx.dueDate ? ` · ${copy.due} ${formatShortDate(tx.dueDate, lang, todayISO)}` : ''}`
                            : `${isCredit ? copy.creditGiven : copy.paymentReceived}${tx.dueDate ? ` · ${copy.due} ${formatShortDate(tx.dueDate, lang, todayISO)}` : ''}`}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`text-xl font-extrabold font-mono-num shrink-0 tabular-nums ${
                        isCredit ? 'text-red-700' : 'text-green-800'
                      }`}
                    >
                      {isCredit ? '+' : '-'}Rs {tx.amount.toLocaleString('en-IN')}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
