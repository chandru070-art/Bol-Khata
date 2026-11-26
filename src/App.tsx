import { useCallback, useEffect, useMemo, useState } from 'react';
import { BookOpen, Home, IndianRupee, Users } from 'lucide-react';
import { ConfirmEntrySheet } from './components/ConfirmEntrySheet';
import { CustomerDetailView } from './components/CustomerDetailView';
import { CustomersView } from './components/CustomersView';
import { HomeView } from './components/HomeView';
import { TypedFallbackModal } from './components/TypedFallbackModal';
import { WhoOwesMeView } from './components/WhoOwesMeView';
import { speakAnswer, useVoiceLedger } from './hooks/useVoiceLedger';
import type {
  LanguageCode,
  ParsedVoiceEntry,
  Transaction,
  TransactionType,
  VoiceAnswer,
} from './types/ledger';
import { getTodayISO } from './utils/dateUtils';
import { LANGUAGE_LABELS, UI_COPY } from './utils/i18n';
import {
  answerVoiceQuestion,
  computeCustomers,
  computeTotalOutstanding,
  getWhoOwesMeList,
} from './utils/ledgerLogic';
import {
  loadLanguage,
  loadTransactions,
  saveLanguage,
  saveTransactions,
} from './utils/storage';
import { parseVoiceTranscript } from './utils/voiceParser';

type TabKey = 'home' | 'customers' | 'who_owes_me';

export default function App() {
  const [lang, setLang] = useState<LanguageCode>(() => loadLanguage());
  const [transactions, setTransactions] = useState<Transaction[]>(() => loadTransactions());
  const [activeTab, setActiveTab] = useState<TabKey>('home');
  const [selectedCustomerName, setSelectedCustomerName] = useState<string | null>(null);
  const [pendingEntry, setPendingEntry] = useState<ParsedVoiceEntry | null>(null);
  const [showTypedFallback, setShowTypedFallback] = useState(false);
  const [fallbackNotice, setFallbackNotice] = useState<string | null>(null);
  const [voiceAnswer, setVoiceAnswer] = useState<VoiceAnswer | null>(null);

  const copy = UI_COPY[lang];
  const todayISO = getTodayISO();

  const customers = useMemo(
    () => computeCustomers(transactions, todayISO),
    [transactions, todayISO]
  );

  const totalOutstanding = useMemo(
    () => computeTotalOutstanding(customers),
    [customers]
  );

  const whoOwesMeList = useMemo(
    () => getWhoOwesMeList(customers),
    [customers]
  );

  const recentTransactions = useMemo(
    () =>
      [...transactions]
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, 3),
    [transactions]
  );

  const existingCustomerNames = useMemo(
    () => customers.map((c) => c.name),
    [customers]
  );

  const selectedCustomer = useMemo(
    () => customers.find((c) => c.name === selectedCustomerName) ?? null,
    [customers, selectedCustomerName]
  );

  useEffect(() => {
    saveTransactions(transactions);
  }, [transactions]);

  useEffect(() => {
    saveLanguage(lang);
  }, [lang]);

  const handleTranscript = useCallback(
    (transcript: string) => {
      const parsed = parseVoiceTranscript(transcript, existingCustomerNames, new Date());
      if (parsed.kind === 'question') {
        const answer = answerVoiceQuestion(parsed, customers, lang, todayISO);
        setVoiceAnswer(answer);
        setActiveTab('home');
        setSelectedCustomerName(null);
        speakAnswer(answer.speechText, lang);
      } else {
        setVoiceAnswer(null);
        setPendingEntry(parsed);
      }
    },
    [customers, existingCustomerNames, lang, todayISO]
  );

  const {
    isListening,
    interimTranscript,
    speechSupported,
    voiceError,
    startListening,
    stopListening,
    clearError,
  } = useVoiceLedger(lang, handleTranscript);

  useEffect(() => {
    if (voiceError) {
      setFallbackNotice(copy.voiceNotSupported);
      setShowTypedFallback(true);
      clearError();
    }
  }, [voiceError, copy.voiceNotSupported, clearError]);

  const handleMicToggle = () => {
    if (isListening) {
      stopListening();
      return;
    }
    if (!speechSupported) {
      setFallbackNotice(copy.voiceNotSupported);
      setShowTypedFallback(true);
      return;
    }
    startListening();
  };

  const handleSaveEntry = (entry: ParsedVoiceEntry) => {
    const newTx: Transaction = {
      id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      customerName: entry.customerName,
      amount: entry.amount,
      type: entry.type,
      items: entry.items || undefined,
      dueDate: entry.type === 'credit' && entry.dueDate ? entry.dueDate : undefined,
      createdAt: new Date().toISOString(),
      rawTranscript: entry.rawTranscript || undefined,
    };
    setTransactions((prev) => [newTx, ...prev]);
    setPendingEntry(null);
  };

  const handleRedoEntry = () => {
    setPendingEntry(null);
    if (speechSupported) {
      startListening();
    } else {
      setFallbackNotice(null);
      setShowTypedFallback(true);
    }
  };

  const handleUndoLast = () => {
    if (transactions.length === 0) return;
    const newest = [...transactions].sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
    if (!newest) return;
    setTransactions((prev) => prev.filter((t) => t.id !== newest.id));
  };

  const handleQuickCustomerEntry = (customerName: string, type: TransactionType) => {
    setPendingEntry({
      kind: 'entry',
      customerName,
      amount: 0,
      type,
      items: '',
      dueDate: '',
      rawTranscript: '',
    });
  };

  const handleNavChange = (tab: TabKey) => {
    setActiveTab(tab);
    setSelectedCustomerName(null);
  };

  const handleOpenCustomer = (name: string) => {
    setSelectedCustomerName(name);
    setActiveTab('customers');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F5] text-[#141B14]">
      {/* Sticky Top Bar (56px mobile / 64px desktop) */}
      <header className="sticky top-0 z-30 h-14 md:h-16 bg-white/95 backdrop-blur-md border-b border-[#E4E2D8]">
        <div className="max-w-5xl mx-auto h-full px-4 flex items-center justify-between gap-4">
          {/* Brand */}
          <button
            type="button"
            onClick={() => handleNavChange('home')}
            className="flex items-center gap-2 text-left shrink-0 focus-visible:outline-2 focus-visible:outline-green-700 rounded-lg"
          >
            <span className="w-9 h-9 rounded-xl bg-green-700 text-amber-200 flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5" aria-hidden="true" />
            </span>
            <span className="text-lg sm:text-xl font-extrabold tracking-tight text-green-950 whitespace-nowrap">
              {copy.appName}
            </span>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-2" aria-label="Main Navigation">
            <button
              type="button"
              onClick={() => handleNavChange('home')}
              aria-current={activeTab === 'home' && !selectedCustomer ? 'page' : undefined}
              className={`min-h-[44px] px-4 rounded-xl font-bold text-sm flex items-center gap-2 whitespace-nowrap ${
                activeTab === 'home' && !selectedCustomer
                  ? 'bg-green-700 text-white'
                  : 'text-[#141B14] hover:bg-[#FAF9F5]'
              }`}
            >
              <Home className="w-4 h-4" aria-hidden="true" />
              <span>{copy.navHome}</span>
            </button>
            <button
              type="button"
              onClick={() => handleNavChange('customers')}
              aria-current={activeTab === 'customers' || Boolean(selectedCustomer) ? 'page' : undefined}
              className={`min-h-[44px] px-4 rounded-xl font-bold text-sm flex items-center gap-2 whitespace-nowrap ${
                activeTab === 'customers' || Boolean(selectedCustomer)
                  ? 'bg-green-700 text-white'
                  : 'text-[#141B14] hover:bg-[#FAF9F5]'
              }`}
            >
              <Users className="w-4 h-4" aria-hidden="true" />
              <span>{copy.navCustomers}</span>
            </button>
            <button
              type="button"
              onClick={() => handleNavChange('who_owes_me')}
              aria-current={activeTab === 'who_owes_me' && !selectedCustomer ? 'page' : undefined}
              className={`min-h-[44px] px-4 rounded-xl font-bold text-sm flex items-center gap-2 whitespace-nowrap ${
                activeTab === 'who_owes_me' && !selectedCustomer
                  ? 'bg-green-700 text-white'
                  : 'text-[#141B14] hover:bg-[#FAF9F5]'
              }`}
            >
              <IndianRupee className="w-4 h-4" aria-hidden="true" />
              <span>{copy.navWhoOwesMe}</span>
            </button>
          </nav>

          {/* Language Switch */}
          <div
            className="flex items-center bg-[#FAF9F5] border border-[#E4E2D8] rounded-xl p-0.5 shrink-0"
            role="group"
            aria-label="Language"
          >
            {LANGUAGE_LABELS.map((item) => {
              const active = lang === item.code;
              return (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => setLang(item.code)}
                  aria-pressed={active}
                  className={`min-h-[38px] px-2.5 sm:px-3 rounded-lg text-xs sm:text-sm font-extrabold whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-amber-300 text-green-950 shadow-xs'
                      : 'text-[#576257] hover:text-[#141B14]'
                  }`}
                >
                  {item.short}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 pt-5 pb-24 md:pb-10">
        {selectedCustomer ? (
          <CustomerDetailView
            customer={selectedCustomer}
            lang={lang}
            copy={copy}
            onBack={() => setSelectedCustomerName(null)}
            onQuickEntry={handleQuickCustomerEntry}
          />
        ) : activeTab === 'home' ? (
          <HomeView
            lang={lang}
            copy={copy}
            totalOutstanding={totalOutstanding}
            recentTransactions={recentTransactions}
            isListening={isListening}
            interimTranscript={interimTranscript}
            voiceAnswer={voiceAnswer}
            onMicToggle={handleMicToggle}
            onOpenTypedFallback={() => {
              setFallbackNotice(null);
              setShowTypedFallback(true);
            }}
            onUndoLast={handleUndoLast}
            onSpeakAnswerAgain={(text) => speakAnswer(text, lang)}
            onDismissAnswer={() => setVoiceAnswer(null)}
            onSelectCustomer={handleOpenCustomer}
          />
        ) : activeTab === 'customers' ? (
          <CustomersView
            customers={customers}
            lang={lang}
            copy={copy}
            onSelectCustomer={handleOpenCustomer}
          />
        ) : (
          <WhoOwesMeView
            debtors={whoOwesMeList}
            lang={lang}
            copy={copy}
            onSelectCustomer={handleOpenCustomer}
          />
        )}
      </main>

      {/* Mobile Bottom Navigation (3 big icons: Home, Customers, Who Owes Me) */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-30 md:hidden h-16 bg-white/95 backdrop-blur-md border-t border-[#E4E2D8]"
        aria-label="Bottom Navigation"
      >
        <div className="grid grid-cols-3 h-full max-w-lg mx-auto px-1">
          <button
            type="button"
            onClick={() => handleNavChange('home')}
            aria-current={activeTab === 'home' && !selectedCustomer ? 'page' : undefined}
            className={`min-h-[56px] flex flex-col items-center justify-center gap-0.5 rounded-xl ${
              activeTab === 'home' && !selectedCustomer
                ? 'text-green-800 font-extrabold bg-amber-100/70'
                : 'text-[#576257] font-semibold'
            }`}
          >
            <Home className="w-6 h-6" aria-hidden="true" />
            <span className="text-[11px] leading-tight truncate max-w-full px-1">{copy.navHome}</span>
          </button>

          <button
            type="button"
            onClick={() => handleNavChange('customers')}
            aria-current={activeTab === 'customers' || Boolean(selectedCustomer) ? 'page' : undefined}
            className={`min-h-[56px] flex flex-col items-center justify-center gap-0.5 rounded-xl ${
              activeTab === 'customers' || Boolean(selectedCustomer)
                ? 'text-green-800 font-extrabold bg-amber-100/70'
                : 'text-[#576257] font-semibold'
            }`}
          >
            <Users className="w-6 h-6" aria-hidden="true" />
            <span className="text-[11px] leading-tight truncate max-w-full px-1">{copy.navCustomers}</span>
          </button>

          <button
            type="button"
            onClick={() => handleNavChange('who_owes_me')}
            aria-current={activeTab === 'who_owes_me' && !selectedCustomer ? 'page' : undefined}
            className={`min-h-[56px] flex flex-col items-center justify-center gap-0.5 rounded-xl ${
              activeTab === 'who_owes_me' && !selectedCustomer
                ? 'text-green-800 font-extrabold bg-amber-100/70'
                : 'text-[#576257] font-semibold'
            }`}
          >
            <IndianRupee className="w-6 h-6" aria-hidden="true" />
            <span className="text-[11px] leading-tight truncate max-w-full px-1">{copy.navWhoOwesMe}</span>
          </button>
        </div>
      </nav>

      {/* Modals */}
      {showTypedFallback && (
        <TypedFallbackModal
          copy={copy}
          notice={fallbackNotice}
          onSubmitText={(text) => {
            setShowTypedFallback(false);
            setFallbackNotice(null);
            handleTranscript(text);
          }}
          onClose={() => {
            setShowTypedFallback(false);
            setFallbackNotice(null);
          }}
        />
      )}

      {pendingEntry && (
        <ConfirmEntrySheet
          entry={pendingEntry}
          existingCustomerNames={existingCustomerNames}
          lang={lang}
          copy={copy}
          onSave={handleSaveEntry}
          onRedo={handleRedoEntry}
          onCancel={() => setPendingEntry(null)}
        />
      )}
    </div>
  );
}
