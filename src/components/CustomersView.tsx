import { AlertTriangle, CheckCircle2, ChevronRight } from 'lucide-react';
import type { CustomerSummary, LanguageCode } from '../types/ledger';
import { formatShortDate, getTodayISO } from '../utils/dateUtils';
import type { UIStrings } from '../utils/i18n';

interface CustomersViewProps {
  customers: CustomerSummary[];
  lang: LanguageCode;
  copy: UIStrings;
  onSelectCustomer: (customerName: string) => void;
}

export function CustomersView({ customers, lang, copy, onSelectCustomer }: CustomersViewProps) {
  const todayISO = getTodayISO();

  return (
    <section className="bg-white rounded-3xl border border-[#E4E2D8] p-5 sm:p-6 shadow-xs">
      <div className="flex items-center justify-between gap-4 mb-4">
        <h2 className="text-2xl font-extrabold text-[#141B14]">{copy.allCustomers}</h2>
        <span className="text-base font-bold font-mono-num text-[#576257]">
          {customers.length}
        </span>
      </div>

      {customers.length === 0 ? (
        <div className="rounded-2xl bg-[#FAF9F5] border border-[#E4E2D8] p-8 text-center text-lg font-semibold text-[#576257]">
          {copy.noCustomersYet}
        </div>
      ) : (
        <ul className="divide-y divide-[#ECEAE0]" data-testid="customers-list">
          {customers.map((customer) => {
            const hasBalance = customer.balance > 0;
            return (
              <li key={customer.name} className="py-1">
                <button
                  type="button"
                  onClick={() => onSelectCustomer(customer.name)}
                  className="w-full min-h-[72px] py-3 px-3 -mx-1 rounded-2xl hover:bg-[#FAF9F5] flex items-center justify-between gap-3 text-left transition-colors"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className={`w-12 h-12 rounded-2xl shrink-0 flex items-center justify-center text-xl font-extrabold ${
                        customer.isOverdue
                          ? 'bg-red-100 text-red-800'
                          : hasBalance
                          ? 'bg-amber-100 text-green-950'
                          : 'bg-green-100 text-green-800'
                      }`}
                      aria-hidden="true"
                    >
                      {customer.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xl font-extrabold text-[#141B14] truncate">
                        {customer.name}
                      </p>
                      <p className="text-sm font-semibold text-[#576257] flex items-center gap-1.5 flex-wrap">
                        {customer.isOverdue ? (
                          <span className="text-red-700 font-bold flex items-center gap-1">
                            <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                            {copy.overdue}
                          </span>
                        ) : hasBalance ? (
                          <span>
                            {customer.earliestDueDate
                              ? `${copy.due} ${formatShortDate(customer.earliestDueDate, lang, todayISO)}`
                              : copy.creditGiven}
                          </span>
                        ) : (
                          <span className="text-green-800 font-bold flex items-center gap-1">
                            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                            {copy.settled}
                          </span>
                        )}
                        <span aria-hidden="true">·</span>
                        <span>{customer.transactions.length} entries</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`text-xl sm:text-2xl font-extrabold font-mono-num tabular-nums ${
                        customer.isOverdue
                          ? 'text-red-700'
                          : hasBalance
                          ? 'text-[#141B14]'
                          : 'text-green-800'
                      }`}
                    >
                      Rs {customer.balance.toLocaleString('en-IN')}
                    </span>
                    <ChevronRight className="w-5 h-5 text-[#576257]" aria-hidden="true" />
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
