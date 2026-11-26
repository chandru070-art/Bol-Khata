import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowLeft,
  ArrowUpRight,
  MessageCircle,
} from 'lucide-react';
import type { CustomerSummary, LanguageCode, TransactionType } from '../types/ledger';
import { formatShortDate, getTodayISO } from '../utils/dateUtils';
import type { UIStrings } from '../utils/i18n';
import { buildWhatsAppLink } from '../utils/ledgerLogic';

interface CustomerDetailViewProps {
  customer: CustomerSummary;
  lang: LanguageCode;
  copy: UIStrings;
  onBack: () => void;
  onQuickEntry: (customerName: string, type: TransactionType) => void;
}

export function CustomerDetailView({
  customer,
  lang,
  copy,
  onBack,
  onQuickEntry,
}: CustomerDetailViewProps) {
  const todayISO = getTodayISO();
  const waHref = buildWhatsAppLink(customer, lang, todayISO);

  return (
    <section className="space-y-4">
      <button
        type="button"
        onClick={onBack}
        className="min-h-[56px] px-4 rounded-2xl bg-white border border-[#E4E2D8] text-[#141B14] font-extrabold text-base inline-flex items-center gap-2 hover:bg-[#FAF9F5]"
      >
        <ArrowLeft className="w-5 h-5" aria-hidden="true" />
        <span>{copy.back}</span>
      </button>

      {/* Summary Card */}
      <div
        className={`rounded-3xl border p-5 sm:p-6 shadow-xs ${
          customer.isOverdue
            ? 'bg-red-50 border-red-300'
            : 'bg-white border-[#E4E2D8]'
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#141B14]">
              {customer.name}
            </h2>
            <p className="text-sm font-semibold text-[#576257] mt-1">
              {copy.totalCredit}: Rs {customer.totalCredit.toLocaleString('en-IN')} · {copy.totalPaid}: Rs{' '}
              {customer.totalPaid.toLocaleString('en-IN')}
            </p>
            {customer.isOverdue && (
              <p className="mt-2 text-base font-extrabold text-red-700 flex items-center gap-1.5">
                <AlertTriangle className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>
                  {copy.overdue}
                  {customer.earliestDueDate
                    ? ` · ${formatShortDate(customer.earliestDueDate, lang, todayISO)}`
                    : ''}
                </span>
              </p>
            )}
          </div>

          <div className="text-left sm:text-right">
            <p className="text-sm font-bold text-[#576257]">{copy.outstanding}</p>
            <p
              className={`text-3xl sm:text-4xl font-extrabold font-mono-num tabular-nums ${
                customer.isOverdue
                  ? 'text-red-700'
                  : customer.balance > 0
                  ? 'text-green-900'
                  : 'text-green-700'
              }`}
            >
              Rs {customer.balance.toLocaleString('en-IN')}
            </p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            type="button"
            onClick={() => onQuickEntry(customer.name, 'payment')}
            className="min-h-[56px] rounded-2xl bg-green-700 hover:bg-green-800 text-white font-extrabold text-base flex items-center justify-center gap-2"
          >
            <ArrowDownLeft className="w-5 h-5" aria-hidden="true" />
            <span>{copy.recordPayment}</span>
          </button>

          <button
            type="button"
            onClick={() => onQuickEntry(customer.name, 'credit')}
            className="min-h-[56px] rounded-2xl bg-amber-300 hover:bg-amber-400 text-green-950 font-extrabold text-base flex items-center justify-center gap-2"
          >
            <ArrowUpRight className="w-5 h-5" aria-hidden="true" />
            <span>{copy.addCredit}</span>
          </button>

          {customer.balance > 0 && (
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[56px] rounded-2xl bg-[#128C7E] hover:bg-[#0E7367] text-white font-extrabold text-base flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-5 h-5" aria-hidden="true" />
              <span>{copy.remindWhatsApp}</span>
            </a>
          )}
        </div>
      </div>

      {/* Full History */}
      <div className="bg-white rounded-3xl border border-[#E4E2D8] p-5 sm:p-6 shadow-xs">
        <h3 className="text-xl font-extrabold text-[#141B14] mb-4">{copy.history}</h3>
        <ul className="divide-y divide-[#ECEAE0]" data-testid="customer-history-list">
          {customer.transactions.map((tx) => {
            const isCredit = tx.type === 'credit';
            const createdDateISO = tx.createdAt.slice(0, 10);
            return (
              <li key={tx.id} className="py-3.5 flex items-center justify-between gap-3">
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
                      {tx.items || (isCredit ? copy.creditGiven : copy.paymentReceived)}
                    </p>
                    <p className="text-sm font-medium text-[#576257]">
                      {isCredit ? copy.creditGiven : copy.paymentReceived} ·{' '}
                      {formatShortDate(createdDateISO, lang, todayISO)}
                      {tx.dueDate ? ` · ${copy.due} ${formatShortDate(tx.dueDate, lang, todayISO)}` : ''}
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
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
