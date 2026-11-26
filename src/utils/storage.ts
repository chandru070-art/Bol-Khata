import type { LanguageCode, Transaction } from '../types/ledger';
import { addDaysISO, getTodayISO } from './dateUtils';

const STORAGE_KEY_TX = 'bol_khata_transactions_v1';
const STORAGE_KEY_LANG = 'bol_khata_language_v1';

export function buildSeedTransactions(referenceDate: Date = new Date()): Transaction[] {
  const todayISO = getTodayISO(referenceDate);
  const threeDaysAgo = addDaysISO(todayISO, -3);
  const fiveDaysAgo = addDaysISO(todayISO, -5);
  const twoDaysAgo = addDaysISO(todayISO, -2);
  const tomorrow = addDaysISO(todayISO, 1);

  return [
    {
      id: 'seed-1',
      customerName: 'Murugan',
      amount: 350,
      type: 'credit',
      items: 'Cooking oil & rice',
      dueDate: twoDaysAgo, // Overdue
      createdAt: `${fiveDaysAgo}T10:15:00.000Z`,
    },
    {
      id: 'seed-2',
      customerName: 'Lakshmi',
      amount: 620,
      type: 'credit',
      items: 'Atta, dal & sugar',
      dueDate: tomorrow,
      createdAt: `${threeDaysAgo}T16:30:00.000Z`,
    },
    {
      id: 'seed-3',
      customerName: 'Ramesh',
      amount: 240,
      type: 'credit',
      items: 'Tea & biscuits',
      dueDate: threeDaysAgo, // Overdue
      createdAt: `${fiveDaysAgo}T08:45:00.000Z`,
    },
    {
      id: 'seed-4',
      customerName: 'Ramesh',
      amount: 60,
      type: 'payment',
      items: 'Cash paid',
      createdAt: `${twoDaysAgo}T18:10:00.000Z`,
    },
    {
      id: 'seed-5',
      customerName: 'Anitha',
      amount: 150,
      type: 'credit',
      items: 'Tomatoes & onions',
      dueDate: todayISO,
      createdAt: `${twoDaysAgo}T11:20:00.000Z`,
    },
  ];
}

export function loadTransactions(): Transaction[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_TX);
    if (!raw) {
      const seed = buildSeedTransactions();
      saveTransactions(seed);
      return seed;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed;
    }
  } catch {
    // ignore storage errors and fall back to seed
  }
  return buildSeedTransactions();
}

export function saveTransactions(transactions: Transaction[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY_TX, JSON.stringify(transactions));
  } catch {
    // ignore quota errors
  }
}

export function loadLanguage(): LanguageCode {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY_LANG);
    if (saved === 'ta-IN' || saved === 'hi-IN' || saved === 'en-IN') {
      return saved;
    }
  } catch {
    // ignore
  }
  return 'en-IN';
}

export function saveLanguage(lang: LanguageCode): void {
  try {
    window.localStorage.setItem(STORAGE_KEY_LANG, lang);
  } catch {
    // ignore
  }
}
