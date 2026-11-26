import type {
  CustomerSummary,
  LanguageCode,
  ParsedVoiceQuestion,
  Transaction,
  VoiceAnswer,
} from '../types/ledger';
import { formatShortDate, getTodayISO } from './dateUtils';

export function computeCustomers(
  transactions: Transaction[],
  todayISO: string = getTodayISO()
): CustomerSummary[] {
  const byName = new Map<string, Transaction[]>();

  for (const tx of transactions) {
    const key = tx.customerName.trim();
    if (!key) continue;
    const existing = byName.get(key) ?? [];
    existing.push(tx);
    byName.set(key, existing);
  }

  const summaries: CustomerSummary[] = [];

  for (const [name, txs] of byName.entries()) {
    // Sort chronological oldest -> newest for FIFO payment allocation
    const chronological = [...txs].sort((a, b) => a.createdAt.localeCompare(b.createdAt));

    let totalCredit = 0;
    let totalPaid = 0;
    const creditItems: Array<{ remaining: number; dueDate?: string }> = [];

    for (const tx of chronological) {
      if (tx.type === 'credit') {
        totalCredit += tx.amount;
        creditItems.push({ remaining: tx.amount, dueDate: tx.dueDate });
      } else {
        totalPaid += tx.amount;
        let toApply = tx.amount;
        for (const c of creditItems) {
          if (toApply <= 0) break;
          if (c.remaining > 0) {
            const deduction = Math.min(c.remaining, toApply);
            c.remaining -= deduction;
            toApply -= deduction;
          }
        }
      }
    }

    const balance = Math.max(0, totalCredit - totalPaid);
    let overdueAmount = 0;
    let earliestDueDate: string | undefined;

    for (const c of creditItems) {
      if (c.remaining > 0 && c.dueDate) {
        if (!earliestDueDate || c.dueDate < earliestDueDate) {
          earliestDueDate = c.dueDate;
        }
        if (c.dueDate < todayISO) {
          overdueAmount += c.remaining;
        }
      }
    }

    const newestFirst = [...chronological].reverse();
    const lastActivityAt = newestFirst[0]?.createdAt ?? '';

    summaries.push({
      name,
      balance,
      totalCredit,
      totalPaid,
      overdueAmount,
      isOverdue: balance > 0 && overdueAmount > 0,
      earliestDueDate,
      lastActivityAt,
      transactions: newestFirst,
    });
  }

  return summaries.sort((a, b) => b.lastActivityAt.localeCompare(a.lastActivityAt));
}

export function computeTotalOutstanding(customers: CustomerSummary[]): number {
  return customers.reduce((sum, c) => sum + Math.max(0, c.balance), 0);
}

export function getWhoOwesMeList(customers: CustomerSummary[]): CustomerSummary[] {
  return customers
    .filter((c) => c.balance > 0)
    .sort((a, b) => {
      if (b.balance !== a.balance) return b.balance - a.balance;
      if (a.isOverdue !== b.isOverdue) return a.isOverdue ? -1 : 1;
      return a.name.localeCompare(b.name);
    });
}

export function answerVoiceQuestion(
  question: ParsedVoiceQuestion,
  customers: CustomerSummary[],
  lang: LanguageCode,
  todayISO: string = getTodayISO()
): VoiceAnswer {
  if (question.intent === 'highest_debtor') {
    const debtors = getWhoOwesMeList(customers);
    if (debtors.length === 0) {
      if (lang === 'ta-IN') {
        return { text: 'யாரும் பாக்கி இல்லை.', speechText: 'யாரும் பாக்கி இல்லை.' };
      }
      if (lang === 'hi-IN') {
        return { text: 'किसी का उधार बाकी नहीं है।', speechText: 'किसी का उधार बाकी नहीं है।' };
      }
      return { text: 'Nobody owes you any money right now.', speechText: 'Nobody owes you any money right now.' };
    }

    const top = debtors[0];
    if (lang === 'ta-IN') {
      const msg = `${top.name} அதிகபட்சமாக ₹${top.balance} தர வேண்டும்.`;
      return { text: msg, speechText: `${top.name} அதிகபட்சமாக ${top.balance} ரூபாய் தர வேண்டும்.`, highlightCustomer: top.name, highlightAmount: top.balance };
    }
    if (lang === 'hi-IN') {
      const msg = `${top.name} का सबसे ज्यादा ₹${top.balance} बाकी है।`;
      return { text: msg, speechText: `${top.name} का सबसे ज्यादा ${top.balance} रुपये बाकी है।`, highlightCustomer: top.name, highlightAmount: top.balance };
    }
    return {
      text: `${top.name} owes you the most: Rs ${top.balance}.`,
      speechText: `${top.name} owes you the most, ${top.balance} rupees.`,
      highlightCustomer: top.name,
      highlightAmount: top.balance,
    };
  }

  if (question.intent === 'total_outstanding') {
    const total = computeTotalOutstanding(customers);
    if (lang === 'ta-IN') {
      return {
        text: `மொத்த பாக்கி ₹${total}.`,
        speechText: `மொத்த பாக்கி ${total} ரூபாய்.`,
        highlightAmount: total,
      };
    }
    if (lang === 'hi-IN') {
      return {
        text: `कुल बाकी ₹${total} है।`,
        speechText: `कुल बाकी ${total} रुपये है।`,
        highlightAmount: total,
      };
    }
    return {
      text: `Total outstanding is Rs ${total}.`,
      speechText: `Total outstanding is ${total} rupees.`,
      highlightAmount: total,
    };
  }

  // customer_balance
  const query = (question.customerQuery ?? '').toLowerCase().trim();
  const match = customers.find(
    (c) =>
      c.name.toLowerCase() === query ||
      c.name.toLowerCase().includes(query) ||
      (query && query.includes(c.name.toLowerCase()))
  );

  if (!match) {
    const label = question.customerQuery || 'that customer';
    if (lang === 'ta-IN') {
      return { text: `${label} கணக்கு கிடைக்கவில்லை.`, speechText: `${label} கணக்கு கிடைக்கவில்லை.` };
    }
    if (lang === 'hi-IN') {
      return { text: `${label} का खाता नहीं मिला।`, speechText: `${label} का खाता नहीं मिला।` };
    }
    return {
      text: `No record found for ${label}.`,
      speechText: `No record found for ${label}.`,
    };
  }

  if (match.balance === 0) {
    if (lang === 'ta-IN') {
      return { text: `${match.name} பாக்கி இல்லை (₹0).`, speechText: `${match.name} பாக்கி இல்லை.`, highlightCustomer: match.name, highlightAmount: 0 };
    }
    if (lang === 'hi-IN') {
      return { text: `${match.name} का कोई उधार बाकी नहीं है (₹0)।`, speechText: `${match.name} का कोई उधार बाकी नहीं है।`, highlightCustomer: match.name, highlightAmount: 0 };
    }
    return {
      text: `${match.name} owes Rs 0. All settled!`,
      speechText: `${match.name} owes 0 rupees. All settled.`,
      highlightCustomer: match.name,
      highlightAmount: 0,
    };
  }

  const dueHint = match.earliestDueDate ? formatShortDate(match.earliestDueDate, lang, todayISO) : '';
  if (lang === 'ta-IN') {
    const text = `${match.name} ₹${match.balance} தர வேண்டும்.${dueHint ? ` (${dueHint})` : ''}`;
    return {
      text,
      speechText: `${match.name} ${match.balance} ரூபாய் தர வேண்டும்.`,
      highlightCustomer: match.name,
      highlightAmount: match.balance,
    };
  }
  if (lang === 'hi-IN') {
    const text = `${match.name} का ₹${match.balance} बाकी है।${dueHint ? ` (${dueHint})` : ''}`;
    return {
      text,
      speechText: `${match.name} का ${match.balance} रुपये बाकी है।`,
      highlightCustomer: match.name,
      highlightAmount: match.balance,
    };
  }

  const text = `${match.name} owes you Rs ${match.balance}${dueHint ? ` (due ${dueHint})` : ''}.`;
  return {
    text,
    speechText: `${match.name} owes you ${match.balance} rupees.`,
    highlightCustomer: match.name,
    highlightAmount: match.balance,
  };
}

export function buildWhatsAppMessage(
  customer: CustomerSummary,
  lang: LanguageCode,
  todayISO: string = getTodayISO()
): string {
  const dueText = customer.earliestDueDate
    ? formatShortDate(customer.earliestDueDate, lang, todayISO)
    : '';

  if (lang === 'ta-IN') {
    return dueText
      ? `வணக்கம் ${customer.name}, ${dueText} முதல் ₹${customer.balance} பாக்கி உள்ளது. தயவுசெய்து அனுப்பவும். நன்றி!`
      : `வணக்கம் ${customer.name}, ₹${customer.balance} பாக்கி உள்ளது. தயவுசெய்து அனுப்பவும். நன்றி!`;
  }
  if (lang === 'hi-IN') {
    return dueText
      ? `नमस्ते ${customer.name}, ${dueText} से आपके ₹${customer.balance} बाकी हैं। कृपया भुगतान करें। धन्यवाद!`
      : `नमस्ते ${customer.name}, आपके ₹${customer.balance} बाकी हैं। कृपया भुगतान करें। धन्यवाद!`;
  }

  return dueText
    ? `Hello ${customer.name}, a gentle reminder about Rs ${customer.balance} pending since ${dueText}. Thank you!`
    : `Hello ${customer.name}, a gentle reminder about Rs ${customer.balance} pending in your account. Thank you!`;
}

export function buildWhatsAppLink(
  customer: CustomerSummary,
  lang: LanguageCode,
  todayISO: string = getTodayISO()
): string {
  const message = buildWhatsAppMessage(customer, lang, todayISO);
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}
