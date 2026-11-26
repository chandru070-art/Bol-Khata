import { AlertTriangle, MessageCircle } from 'lucide-react';
import type { CustomerSummary, LanguageCode } from '../types/ledger';
import { formatShortDate, getTodayISO } from '../utils/dateUtils';
import type { UIStrings } from '../utils/i18n';
import { buildWhatsAppLink } from '../utils/ledgerLogic';

interface WhoOwesMeViewProps {
  debtors: CustomerSummary[];
  lang: LanguageCode;
  copy: UIStrings;
  onSelectCustomer: (customerName: string) => void;
}

export function WhoOwesMeView({ debtors, lang, copy, onSelectCustomer }: WhoOwesMeViewProps) {
  const todayISO = getTodayISO();

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between px-1">
        <h2 className="text-2xl font-extrabold text-[#141B14]">{copy.navWhoOwesMe}</h2>
        <span className="text-base font-bold font-mono-num text-[#576257]">
          {debtors.length}
        </span>
      </div>

      {debtors.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#E4E2D8] p-8 text-center text-lg font-semibold text-green-800">
          {copy.noDebtors}
        </div>
      ) : (
        <ul className="space-y-3" data-testid="who-owes-me-list">
          {debtors.map((customer) => {
            const waHref = buildWhatsAppLink(customer, lang, todayISO);
            return (
              <li
                key={customer.name}
                className={`rounded-3xl border p-4 sm:p-5 shadow-xs ${
                  customer.isOverdue
                    ? 'bg-red-50 border-red-400'
                    : 'bg-white border-[#E4E2D8]'
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onSelectCustomer(customer.name)}
                    className="min-h-[56px] flex-1 text-left min-w-0"
                  >
                    <p className="text-xl sm:text-2xl font-extrabold text-[#141B14] truncate">
                      {customer.name}
                    </p>
                    {customer.isOverdue ? (
                      <p className="mt-1 text-sm sm:text-base font-extrabold text-red-700 flex items-center gap-1.5">
                        <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>
                          {copy.overdue}
                          {customer.earliestDueDate
                            ? ` · ${formatShortDate(customer.earliestDueDate, lang, todayISO)}`
                            : ''}
                        </span>
                      </p>
                    ) : (
                      <p className="mt-1 text-sm font-semibold text-[#576257]">
                        {customer.earliestDueDate
                          ? `${copy.due} ${formatShortDate(customer.earliestDueDate, lang, todayISO)}`
                          : copy.creditGiven}
                      </p>
                    )}
                  </button>

                  <div className="text-right shrink-0">
                    <p
                      className={`text-2xl sm:text-3xl font-extrabold font-mono-num tabular-nums ${
                        customer.isOverdue ? 'text-red-700' : 'text-green-900'
                      }`}
                    >
                      Rs {customer.balance.toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>

                {customer.isOverdue && (
                  <div className="mt-3 pt-3 border-t border-red-200 flex justify-end">
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${copy.remindWhatsApp} ${customer.name}`}
                      className="min-h-[56px] w-full sm:w-auto px-6 rounded-2xl bg-green-700 hover:bg-green-800 text-white font-extrabold text-base flex items-center justify-center gap-2 transition-colors"
                    >
                      <MessageCircle className="w-5 h-5" aria-hidden="true" />
                      <span>{copy.remindWhatsApp}</span>
                    </a>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
