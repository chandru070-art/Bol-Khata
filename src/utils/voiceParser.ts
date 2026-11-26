import type {
  ParsedVoiceEntry,
  ParsedVoiceQuestion,
  TransactionType,
  VoiceParseResult,
} from '../types/ledger';
import { extractDueDateFromText } from './dateUtils';

const PAYMENT_KEYWORDS = [
  'gave back',
  'give back',
  'given back',
  'paid back',
  'paid',
  'pay back',
  'returned',
  'return',
  'received',
  'settled',
  'cleared',
  'deposited',
  'wapas',
  'vapas',
  'diya',
  'diye',
  'de diya',
  'bhar diya',
  'chukta',
  'jama',
  'koduthan',
  'koduthanga',
  'kuduthan',
  'kuduthanga',
  'kuduthachu',
  'koduthachu',
  'thiruppi',
  'pottanga',
  'वापस',
  'दिया',
  'दिए',
  'जमा',
  'கொடுத்தார்',
  'கொடுத்தான்',
  'கொடுத்தாங்க',
  'திருப்பி',
];

const QUESTION_HIGHEST_PATTERNS = [
  /who\s+owes\s+(?:me\s+)?(?:the\s+)?most/i,
  /highest\s+(?:balance|due|udhaar|credit|pending)/i,
  /top\s+debtor/i,
  /sabse\s+zyada\s+(?:kis|kaun)/i,
  /sabse\s+jyada\s+(?:kis|kaun)/i,
  /सबसे\s+ज्यादा\s+(?:किस|कौन)/i,
  /yaar\s+adhigam/i,
  /yaar\s+neraya/i,
  /யார்\s+அதிகம்/i,
  /யார்\s+நிறைய/i,
];

const QUESTION_TOTAL_PATTERNS = [
  /(?:what\s+is|how\s+much\s+is)\s+(?:the\s+)?total\s+(?:outstanding|udhaar|due|pending|balance)/i,
  /total\s+(?:kitna|evvalavu|evlo)\s+(?:baaki|baki|pending|udhaar)/i,
  /कुल\s+कितना\s+बाकी/i,
  /மொத்தம்\s+எவ்வளவு/i,
];

const QUESTION_CUSTOMER_PATTERNS = [
  /how\s+much\s+(?:does|do)\s+(.+?)\s+owe/i,
  /what\s+(?:does|is)\s+(.+?)(?:'s)?\s+(?:owe|balance|due|pending|udhaar)/i,
  /(.+?)\s+(?:kitna|kitne)\s+(?:baaki|baki|udhaar|dena|dene)/i,
  /(.+?)\s+(?:evvalavu|evlo|yevlo)\s+(?:tharanum|taranum|kadan|baaki|pending|balance)/i,
  /(.+?)\s+(?:का|को)\s+कितना\s+(?:बाकी|उधार|देना)/i,
  /(.+?)\s+(?:எவ்வளவு)\s+(?:தரணும்|கொடுக்கணும்|பாக்கி|கடன்)/i,
];

const HONORIFIC_AND_POSTPOSITION_TOKENS = new Set([
  'anna',
  'annan',
  'akka',
  'bhai',
  'bhaiya',
  'ji',
  'sir',
  'madam',
  'maam',
  'amma',
  'appa',
  'uncle',
  'aunty',
  'ku',
  'kku',
  'ukku',
  'ke',
  'ka',
  'ki',
  'ko',
  'se',
  'ne',
  'kitta',
  'kitte',
  'oda',
  'udaiya',
  'from',
  'to',
  'for',
  'mr',
  'mrs',
  'ms',
]);

const NOISE_WORDS = new Set([
  'took',
  'take',
  'taken',
  'bought',
  'buy',
  'gave',
  'give',
  'given',
  'paid',
  'pay',
  'will',
  'shall',
  'returned',
  'return',
  'back',
  'received',
  'settled',
  'udhaar',
  'udhar',
  'baaki',
  'baki',
  'kadan',
  'credit',
  'balance',
  'due',
  'pending',
  'rupees',
  'rupee',
  'rs',
  'inr',
  'bucks',
  'rooba',
  'ruba',
  'rupaiye',
  'rupaya',
  'rupay',
  'on',
  'by',
  'till',
  'until',
  'next',
  'this',
  'the',
  'a',
  'an',
  'and',
  'with',
  'of',
  'in',
  'at',
  'liya',
  'liye',
  'diya',
  'diye',
  'wapas',
  'vapas',
  'vaanginan',
  'vanginan',
  'vaanginanga',
  'vanginanga',
  'koduthan',
  'koduthanga',
  'kuduthan',
  'kuduthanga',
  'tharanum',
  'taranum',
  'tharen',
  'taren',
  'denge',
  'dega',
  'degi',
  'how',
  'much',
  'does',
  'owe',
  'me',
  'रुपये',
  'रुपए',
  'उधार',
  'बाकी',
  'लिया',
  'लिए',
  'दिया',
  'दिए',
  'वापस',
  'ரூபாய்',
  'கடன்',
  'பாக்கி',
  'வாங்கினான்',
  'கொடுத்தான்',
  'திருப்பி',
]);

const NUMBER_WORDS: Record<string, number> = {
  zero: 0,
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  twenty: 20,
  thirty: 30,
  forty: 40,
  fifty: 50,
  sixty: 60,
  seventy: 70,
  eighty: 80,
  ninety: 90,
  hundred: 100,
  thousand: 1000,
  sau: 100,
  hazaar: 1000,
  hazar: 1000,
  nooru: 100,
  noor: 100,
  irunooru: 200,
  munnooru: 300,
  naanooru: 400,
  ainooru: 500,
  aayiram: 1000,
};

function titleCase(str: string): string {
  return str
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function cleanCustomerCandidate(raw: string, knownCustomerNames: string[]): string {
  const tokens = raw
    .replace(/[?,!.₹]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .filter((t) => {
      const low = t.toLowerCase();
      return !HONORIFIC_AND_POSTPOSITION_TOKENS.has(low) && !NOISE_WORDS.has(low);
    });

  if (tokens.length === 0) return '';

  const candidate = tokens.slice(0, 2).join(' ');
  const lowCandidate = candidate.toLowerCase();

  for (const known of knownCustomerNames) {
    const lowKnown = known.toLowerCase();
    if (lowKnown === lowCandidate || lowKnown.startsWith(lowCandidate) || lowCandidate.startsWith(lowKnown)) {
      return known;
    }
  }

  return titleCase(candidate);
}

export function extractAmount(transcript: string): { amount: number; matchedText: string } {
  const cleaned = transcript.replace(/(\d),(\d)/g, '$1$2');
  const digitMatch = cleaned.match(/(?:rs\.?|₹)?\s*(\d+(?:\.\d{1,2})?)\s*(?:rs\.?|rupees?|rupay|rupaiye|bucks|rooba|ruba|ரூபாய்|रुपये|रुपए)?/i);
  if (digitMatch) {
    const value = Math.round(parseFloat(digitMatch[1]));
    if (!Number.isNaN(value) && value > 0) {
      return { amount: value, matchedText: digitMatch[0] };
    }
  }

  // Fallback word-based numbers (e.g. "five hundred", "do sau", "ainooru")
  const tokens = transcript.toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter(Boolean);
  let total = 0;
  let current = 0;
  let foundWordNumber = false;
  const matchedWords: string[] = [];

  for (const token of tokens) {
    if (token in NUMBER_WORDS) {
      foundWordNumber = true;
      matchedWords.push(token);
      const val = NUMBER_WORDS[token];
      if (val === 100 || val === 1000) {
        current = (current === 0 ? 1 : current) * val;
        if (val === 1000) {
          total += current;
          current = 0;
        }
      } else {
        current += val;
      }
    } else if (foundWordNumber) {
      break;
    }
  }

  const finalAmount = total + current;
  if (foundWordNumber && finalAmount > 0) {
    return { amount: finalAmount, matchedText: matchedWords.join(' ') };
  }

  return { amount: 0, matchedText: '' };
}

export function detectTransactionType(transcript: string): TransactionType {
  const lower = transcript.toLowerCase();
  for (const kw of PAYMENT_KEYWORDS) {
    if (lower.includes(kw)) {
      return 'payment';
    }
  }
  return 'credit';
}

function tryMatchKnownCustomer(transcript: string, knownCustomerNames: string[]): string {
  const lower = transcript.toLowerCase();
  // Sort longest first so "Murugan Pillai" matches before "Murugan"
  const sorted = [...knownCustomerNames].sort((a, b) => b.length - a.length);
  for (const name of sorted) {
    const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(?:^|\\s)${escaped}(?:\\s|'s|ku|kku|ka|ki|ke|ko|ne|se|,|$)`, 'i');
    if (regex.test(lower)) {
      return name;
    }
  }
  return '';
}

function extractItems(
  transcript: string,
  customerName: string,
  amountMatched: string,
  dateMatched: string
): string {
  let working = transcript;

  if (amountMatched) {
    working = working.replace(amountMatched, ' ');
  }
  if (dateMatched) {
    working = working.replace(dateMatched, ' ');
  }

  // Remove "will pay ..." / "pay by ..." trailing phrases
  working = working.replace(
    /(?:will\s+pay|pay\s+on|pay\s+by|paying\s+on|dena\s+hai|dega|degi|tharen|koduppen).*$/i,
    ' '
  );

  if (customerName) {
    for (const part of customerName.split(/\s+/)) {
      const escaped = part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      working = working.replace(new RegExp(`\\b${escaped}\\b`, 'gi'), ' ');
    }
  }

  // Strip common connector/action/honorific tokens at edges or standalone
  const rawTokens = working
    .replace(/[₹,.!?]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);

  const filteredTokens = rawTokens.filter((token) => {
    const low = token.toLowerCase();
    if (HONORIFIC_AND_POSTPOSITION_TOKENS.has(low)) return false;
    if (NOISE_WORDS.has(low)) return false;
    if (/^\d+$/.test(low)) return false;
    return true;
  });

  if (filteredTokens.length === 0) return '';
  return filteredTokens.join(' ').trim();
}

export function parseVoiceTranscript(
  transcript: string,
  knownCustomerNames: string[] = [],
  referenceDate: Date = new Date()
): VoiceParseResult {
  const trimmed = transcript.trim();
  const lower = trimmed.toLowerCase();

  // 1. Check question intents first
  for (const pat of QUESTION_HIGHEST_PATTERNS) {
    if (pat.test(lower)) {
      const q: ParsedVoiceQuestion = {
        kind: 'question',
        intent: 'highest_debtor',
        rawTranscript: trimmed,
      };
      return q;
    }
  }

  for (const pat of QUESTION_TOTAL_PATTERNS) {
    if (pat.test(lower)) {
      const q: ParsedVoiceQuestion = {
        kind: 'question',
        intent: 'total_outstanding',
        rawTranscript: trimmed,
      };
      return q;
    }
  }

  for (const pat of QUESTION_CUSTOMER_PATTERNS) {
    const m = trimmed.match(pat);
    if (m && m[1]) {
      const customerQuery = cleanCustomerCandidate(m[1], knownCustomerNames);
      const q: ParsedVoiceQuestion = {
        kind: 'question',
        intent: 'customer_balance',
        customerQuery: customerQuery || m[1].trim(),
        rawTranscript: trimmed,
      };
      return q;
    }
  }

  // Fallback question check if ends with "?" or starts with "how much" / "who owes" without an amount
  const { amount, matchedText: amountMatched } = extractAmount(trimmed);
  if (
    amount === 0 &&
    (trimmed.endsWith('?') ||
      /\b(?:how\s+much|who\s+owes|kitna|evvalavu|evlo|कितना|எவ்வளவு|யார்)\b/i.test(lower))
  ) {
    const knownMatch = tryMatchKnownCustomer(trimmed, knownCustomerNames);
    if (/who|yaar|kaun|कौन|யார்/i.test(lower)) {
      return {
        kind: 'question',
        intent: 'highest_debtor',
        rawTranscript: trimmed,
      };
    }
    return {
      kind: 'question',
      intent: knownMatch ? 'customer_balance' : 'total_outstanding',
      customerQuery: knownMatch || undefined,
      rawTranscript: trimmed,
    };
  }

  // 2. Parse as Ledger Entry
  const type = detectTransactionType(trimmed);
  const { dueDate, matchedText: dateMatched } = extractDueDateFromText(trimmed, referenceDate);

  // Extract customer name: first check known customers, then first valid name tokens before action/amount
  let customerName = tryMatchKnownCustomer(trimmed, knownCustomerNames);
  if (!customerName) {
    // Strip amount & date first so we don't pick numbers or weekdays as customer names
    let nameSearch = trimmed;
    if (amountMatched) nameSearch = nameSearch.replace(amountMatched, ' ');
    if (dateMatched) nameSearch = nameSearch.replace(dateMatched, ' ');

    // Split on action verbs to isolate subject at start of sentence
    const subjectSegment = nameSearch.split(
      /\b(?:took|bought|gave|paid|returned|received|settled|ku|kku|ukku|ka|ki|ke|ko|ne|se|for|will|vaanginan|koduthan|liya|diya)\b/i
    )[0];

    customerName = cleanCustomerCandidate(subjectSegment || nameSearch, knownCustomerNames);
  }

  const items = extractItems(trimmed, customerName, amountMatched, dateMatched);

  const entry: ParsedVoiceEntry = {
    kind: 'entry',
    customerName: customerName || 'Customer',
    amount,
    type,
    items,
    dueDate: type === 'payment' ? '' : dueDate,
    rawTranscript: trimmed,
  };

  return entry;
}
