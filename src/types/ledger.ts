export type LanguageCode = 'ta-IN' | 'hi-IN' | 'en-IN';

export type TransactionType = 'credit' | 'payment';

export interface Transaction {
  id: string;
  customerName: string;
  amount: number;
  type: TransactionType;
  items?: string;
  dueDate?: string; // YYYY-MM-DD
  createdAt: string; // ISO string
  rawTranscript?: string;
}

export interface CustomerSummary {
  name: string;
  balance: number; // positive means customer owes shopkeeper
  totalCredit: number;
  totalPaid: number;
  overdueAmount: number;
  isOverdue: boolean;
  earliestDueDate?: string; // YYYY-MM-DD of oldest relevant due date
  lastActivityAt: string;
  transactions: Transaction[];
}

export interface ParsedVoiceEntry {
  kind: 'entry';
  customerName: string;
  amount: number;
  type: TransactionType;
  items: string;
  dueDate: string; // YYYY-MM-DD or ''
  rawTranscript: string;
}

export interface ParsedVoiceQuestion {
  kind: 'question';
  intent: 'customer_balance' | 'highest_debtor' | 'total_outstanding';
  customerQuery?: string;
  rawTranscript: string;
}

export type VoiceParseResult = ParsedVoiceEntry | ParsedVoiceQuestion;

export interface VoiceAnswer {
  text: string;
  speechText: string;
  highlightCustomer?: string;
  highlightAmount?: number;
}
