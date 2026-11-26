import { useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Calendar, Check, Pencil, RotateCcw, ShoppingBag, User } from 'lucide-react';
import type { LanguageCode, ParsedVoiceEntry, TransactionType } from '../types/ledger';
import { addDaysISO, formatShortDate, getTodayISO } from '../utils/dateUtils';
import type { UIStrings } from '../utils/i18n';

interface ConfirmEntrySheetProps {
  entry: ParsedVoiceEntry;
  existingCustomerNames: string[];
  lang: LanguageCode;
  copy: UIStrings;
  onSave: (entry: ParsedVoiceEntry) => void;
  onRedo: () => void;
  onCancel: () => void;
}

export function ConfirmEntrySheet({
  entry,
  existingCustomerNames,
  lang,
  copy,
  onSave,
  onRedo,
  onCancel,
}: ConfirmEntrySheetProps) {
  const [customerName, setCustomerName] = useState(entry.customerName === 'Customer' ? '' : entry.customerName);
  const [amountStr, setAmountStr] = useState(entry.amount > 0 ? String(entry.amount) : '');
  const [type, setType] = useState<TransactionType>(entry.type);
  const [items, setItems] = useState(entry.items);
  const [dueDate, setDueDate] = useState(entry.dueDate);
  const [editingField, setEditingField] = useState<'name' | 'amount' | 'items' | 'date' | null>(
    entry.amount <= 0 ? 'amount' : entry.customerName === 'Customer' ? 'name' : null
  );
  const [errorMsg, setErrorMsg] = useState('');

  const todayISO = getTodayISO();
  const tomorrowISO = addDaysISO(todayISO, 1);
  const nextWeekISO = addDaysISO(todayISO, 7);

  const handleSaveClick = () => {
    const cleanName = customerName.trim();
    const numericAmount = Math.round(Number(amountStr));
    if (!cleanName) {
      setEditingField('name');
      setErrorMsg(lang === 'ta-IN' ? 'பெயர் தேவை' : lang === 'hi-IN' ? 'नाम लिखें' : 'Please enter customer name');
      return;
    }
    if (!numericAmount || Number.isNaN(numericAmount) || numericAmount <= 0) {
      setEditingField('amount');
      setErrorMsg(lang === 'ta-IN' ? 'சரியான தொகை தேவை' : lang === 'hi-IN' ? 'सही राशि लिखें' : 'Please enter a valid amount');
      return;
    }
    onSave({
      ...entry,
      customerName: cleanName,
      amount: numericAmount,
      type,
      items: items.trim(),
      dueDate: type === 'payment' ? '' : dueDate,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-entry-title"
    >
      <div className="w-full max-w-lg bg-white rounded-t-3xl sm:rounded-3xl border border-[#E4E2D8] shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        <div className="px-5 pt-4 pb-3 border-b border-[#E4E2D8] flex items-center justify-between">
          <div>
            <h2 id="confirm-entry-title" className="text-xl font-extrabold text-[#141B14]">
              {copy.confirmEntry}
            </h2>
            {entry.rawTranscript && (
              <p className="text-sm text-[#576257] mt-0.5 line-clamp-2">“{entry.rawTranscript}”</p>
            )}
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[44px] min-w-[44px] px-3 rounded-xl text-sm font-semibold text-[#576257] hover:bg-[#FAF9F5] focus-visible:outline-2 focus-visible:outline-green-700"
          >
            {copy.cancel}
          </button>
        </div>

        <div className="p-4 sm:p-5 space-y-3 overflow-y-auto">
          {/* Type Switch */}
          <div className="grid grid-cols-2 gap-2.5" role="group" aria-label="Transaction Type">
            <button
              type="button"
              onClick={() => setType('credit')}
              className={`min-h-[56px] rounded-2xl px-2.5 py-2.5 font-extrabold text-sm sm:text-base flex items-center justify-center gap-1.5 border-2 transition-colors whitespace-nowrap ${
                type === 'credit'
                  ? 'bg-amber-50 border-amber-500 text-amber-950'
                  : 'bg-[#FAF9F5] border-[#E4E2D8] text-[#576257]'
              }`}
            >
              <ArrowUpRight className="w-5 h-5 shrink-0 text-red-600" aria-hidden="true" />
              <span>{copy.creditGiven}</span>
            </button>
            <button
              type="button"
              onClick={() => setType('payment')}
              className={`min-h-[56px] rounded-2xl px-2.5 py-2.5 font-extrabold text-sm sm:text-base flex items-center justify-center gap-1.5 border-2 transition-colors whitespace-nowrap ${
                type === 'payment'
                  ? 'bg-green-50 border-green-700 text-green-950'
                  : 'bg-[#FAF9F5] border-[#E4E2D8] text-[#576257]'
              }`}
            >
              <ArrowDownLeft className="w-5 h-5 shrink-0 text-green-700" aria-hidden="true" />
              <span>{copy.paymentReceived}</span>
            </button>
          </div>

          {errorMsg && (
            <div className="rounded-xl bg-red-50 border border-red-300 px-4 py-3 text-base font-bold text-red-800">
              {errorMsg}
            </div>
          )}

          {/* Customer Name */}
          <div className="rounded-2xl border border-[#E4E2D8] bg-[#FAF9F5] p-3.5">
            <div className="flex items-center justify-between gap-2 mb-1">
              <label htmlFor="confirm-name-input" className="text-sm font-semibold text-[#576257] flex items-center gap-1.5">
                <User className="w-4 h-4" aria-hidden="true" />
                {copy.customerName}
              </label>
              {editingField !== 'name' && (
                <button
                  type="button"
                  onClick={() => setEditingField('name')}
                  className="min-h-[36px] px-2.5 rounded-lg text-sm font-bold text-green-800 hover:bg-green-100 flex items-center gap-1"
                  aria-label={`Edit ${copy.customerName}`}
                >
                  <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                  Edit
                </button>
              )}
            </div>
            {editingField === 'name' ? (
              <div className="space-y-2">
                <input
                  id="confirm-name-input"
                  type="text"
                  value={customerName}
                  onChange={(e) => {
                    setCustomerName(e.target.value);
                    setErrorMsg('');
                  }}
                  placeholder="e.g. Murugan"
                  autoFocus
                  className="w-full min-h-[52px] rounded-xl border-2 border-green-700 bg-white px-4 text-xl font-bold text-[#141B14] focus:outline-none"
                />
                {existingCustomerNames.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {existingCustomerNames.slice(0, 5).map((name) => (
                      <button
                        key={name}
                        type="button"
                        onClick={() => {
                          setCustomerName(name);
                          setErrorMsg('');
                        }}
                        className="min-h-[40px] px-3 rounded-xl bg-white border border-[#E4E2D8] text-sm font-bold text-[#141B14] hover:border-green-700"
                      >
                        {name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setEditingField('name')}
                className="w-full text-left min-h-[44px] text-2xl font-extrabold text-[#141B14] flex items-center justify-between"
              >
                <span>{customerName || '—'}</span>
              </button>
            )}
          </div>

          {/* Amount */}
          <div className="rounded-2xl border border-[#E4E2D8] bg-[#FAF9F5] p-3.5">
            <div className="flex items-center justify-between gap-2 mb-1">
              <label htmlFor="confirm-amount-input" className="text-sm font-semibold text-[#576257]">
                {copy.amount}
              </label>
              {editingField !== 'amount' && (
                <button
                  type="button"
                  onClick={() => setEditingField('amount')}
                  className="min-h-[36px] px-2.5 rounded-lg text-sm font-bold text-green-800 hover:bg-green-100 flex items-center gap-1"
                  aria-label={`Edit ${copy.amount}`}
                >
                  <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                  Edit
                </button>
              )}
            </div>
            {editingField === 'amount' ? (
              <input
                id="confirm-amount-input"
                type="number"
                inputMode="numeric"
                min={1}
                value={amountStr}
                onChange={(e) => {
                  setAmountStr(e.target.value);
                  setErrorMsg('');
                }}
                placeholder="350"
                autoFocus
                className="w-full min-h-[56px] rounded-xl border-2 border-green-700 bg-white px-4 text-3xl font-extrabold font-mono-num text-[#141B14] focus:outline-none"
              />
            ) : (
              <button
                type="button"
                onClick={() => setEditingField('amount')}
                className="w-full text-left min-h-[44px] text-3xl font-extrabold font-mono-num text-green-800"
              >
                Rs {amountStr || '0'}
              </button>
            )}
          </div>

          {/* Items */}
          <div className="rounded-2xl border border-[#E4E2D8] bg-[#FAF9F5] p-3.5">
            <div className="flex items-center justify-between gap-2 mb-1">
              <label htmlFor="confirm-items-input" className="text-sm font-semibold text-[#576257] flex items-center gap-1.5">
                <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                {copy.items}
              </label>
              {editingField !== 'items' && (
                <button
                  type="button"
                  onClick={() => setEditingField('items')}
                  className="min-h-[36px] px-2.5 rounded-lg text-sm font-bold text-green-800 hover:bg-green-100 flex items-center gap-1"
                  aria-label={`Edit ${copy.items}`}
                >
                  <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                  Edit
                </button>
              )}
            </div>
            {editingField === 'items' ? (
              <input
                id="confirm-items-input"
                type="text"
                value={items}
                onChange={(e) => setItems(e.target.value)}
                placeholder="e.g. Oil and rice"
                autoFocus
                className="w-full min-h-[48px] rounded-xl border-2 border-green-700 bg-white px-4 text-lg font-semibold text-[#141B14] focus:outline-none"
              />
            ) : (
              <button
                type="button"
                onClick={() => setEditingField('items')}
                className="w-full text-left min-h-[44px] text-lg font-bold text-[#141B14]"
              >
                {items || <span className="text-[#6F7A6F] font-normal">Tap to add items</span>}
              </button>
            )}
          </div>

          {/* Due Date (for Credits) */}
          {type === 'credit' && (
            <div className="rounded-2xl border border-[#E4E2D8] bg-[#FAF9F5] p-3.5">
              <div className="flex items-center justify-between gap-2 mb-2">
                <label htmlFor="confirm-date-input" className="text-sm font-semibold text-[#576257] flex items-center gap-1.5">
                  <Calendar className="w-4 h-4" aria-hidden="true" />
                  {copy.dueDate}
                </label>
                {dueDate && (
                  <span className="text-sm font-bold text-[#141B14]">
                    {formatShortDate(dueDate, lang, todayISO)} ({dueDate})
                  </span>
                )}
              </div>
              <div className="grid grid-cols-3 gap-2 mb-2">
                <button
                  type="button"
                  onClick={() => setDueDate(todayISO)}
                  className={`min-h-[44px] rounded-xl text-sm font-bold border ${
                    dueDate === todayISO ? 'bg-amber-200 border-amber-500 text-amber-950' : 'bg-white border-[#E4E2D8] text-[#141B14]'
                  }`}
                >
                  {formatShortDate(todayISO, lang, todayISO)}
                </button>
                <button
                  type="button"
                  onClick={() => setDueDate(tomorrowISO)}
                  className={`min-h-[44px] rounded-xl text-sm font-bold border ${
                    dueDate === tomorrowISO ? 'bg-amber-200 border-amber-500 text-amber-950' : 'bg-white border-[#E4E2D8] text-[#141B14]'
                  }`}
                >
                  {formatShortDate(tomorrowISO, lang, todayISO)}
                </button>
                <button
                  type="button"
                  onClick={() => setDueDate(nextWeekISO)}
                  className={`min-h-[44px] rounded-xl text-sm font-bold border ${
                    dueDate === nextWeekISO ? 'bg-amber-200 border-amber-500 text-amber-950' : 'bg-white border-[#E4E2D8] text-[#141B14]'
                  }`}
                >
                  +7 Days
                </button>
              </div>
              <input
                id="confirm-date-input"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full min-h-[48px] rounded-xl border border-[#D4D1C4] bg-white px-3 text-base font-semibold text-[#141B14]"
              />
            </div>
          )}
        </div>

        {/* Big Action Footer */}
        <div className="p-4 border-t border-[#E4E2D8] bg-white grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onRedo}
            className="min-h-[56px] rounded-2xl bg-red-600 hover:bg-red-700 active:scale-[0.98] text-white font-extrabold text-lg flex items-center justify-center gap-2 transition-transform"
          >
            <RotateCcw className="w-5 h-5" aria-hidden="true" />
            <span>{copy.redo}</span>
          </button>
          <button
            type="button"
            onClick={handleSaveClick}
            className="min-h-[56px] rounded-2xl bg-green-700 hover:bg-green-800 active:scale-[0.98] text-white font-extrabold text-lg flex items-center justify-center gap-2 transition-transform"
          >
            <Check className="w-6 h-6" aria-hidden="true" />
            <span>{copy.save}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
