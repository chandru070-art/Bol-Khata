import type { LanguageCode } from '../types/ledger';

export function toISODate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTodayISO(referenceDate: Date = new Date()): string {
  return toISODate(referenceDate);
}

export function addDaysISO(baseISO: string, days: number): string {
  const [y, m, d] = baseISO.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + days);
  return toISODate(dt);
}

const WEEKDAY_MAP: Array<{ aliases: string[]; dayIndex: number }> = [
  { aliases: ['sunday', 'sun', 'raviwar', 'ravivar', 'itwar', 'nyayiru', 'ஞாயிறு', 'रविवार'], dayIndex: 0 },
  { aliases: ['monday', 'mon', 'somwar', 'somvar', 'thingal', 'திங்கள்', 'सोमवार'], dayIndex: 1 },
  { aliases: ['tuesday', 'tue', 'tues', 'mangalwar', 'mangalvar', 'sevvai', 'செவ்வாய்', 'मंगलवार'], dayIndex: 2 },
  { aliases: ['wednesday', 'wed', 'budhwar', 'budhvar', 'budhan', 'புதன்', 'बुधवार'], dayIndex: 3 },
  { aliases: ['thursday', 'thu', 'thur', 'thurs', 'guruwar', 'brihaspatiwar', 'vyazhan', 'வியாழன்', 'गुरुवार'], dayIndex: 4 },
  { aliases: ['friday', 'fri', 'shukrawar', 'shukravar', 'velli', 'வெள்ளி', 'शुक्रवार'], dayIndex: 5 },
  { aliases: ['saturday', 'sat', 'shaniwar', 'shanivar', 'sani', 'சனி', 'शनिवार'], dayIndex: 6 },
];

export interface DateExtractionResult {
  dueDate: string; // YYYY-MM-DD or ''
  matchedText: string;
}

export function extractDueDateFromText(
  transcript: string,
  referenceDate: Date = new Date()
): DateExtractionResult {
  const lower = transcript.toLowerCase();
  const todayISO = toISODate(referenceDate);

  // Relative phrases: "in X days" or "after X days"
  const inDaysMatch = lower.match(/(?:in|after)\s+(\d+)\s+days?/i);
  if (inDaysMatch) {
    const days = parseInt(inDaysMatch[1], 10);
    if (!Number.isNaN(days) && days >= 0 && days <= 365) {
      return {
        dueDate: addDaysISO(todayISO, days),
        matchedText: inDaysMatch[0],
      };
    }
  }

  // Next week / agle hafte / adutha vaaram
  const nextWeekMatch = lower.match(
    /(?:next\s+week|agle\s+hafte|agla\s+hafta|adutha\s+vaaram|அடுத்த\s+வாரம்|अगले\s+हफ्ते)/i
  );
  if (nextWeekMatch) {
    return {
      dueDate: addDaysISO(todayISO, 7),
      matchedText: nextWeekMatch[0],
    };
  }

  // Day after tomorrow / parso / naalaaniku
  const dayAfterMatch = lower.match(/(?:day\s+after\s+tomorrow|parso|parson|naalaaniku|நாளைக்கு\s+அப்புறம்|परसों)/i);
  if (dayAfterMatch) {
    return {
      dueDate: addDaysISO(todayISO, 2),
      matchedText: dayAfterMatch[0],
    };
  }

  // Tomorrow / kal / naalaiku
  const tomorrowMatch = lower.match(/(?:\btomorrow\b|\bkal\b|\bnaalaiku\b|\bnalaiku\b|நாளைக்கு|நாளை|कल)/i);
  if (tomorrowMatch) {
    return {
      dueDate: addDaysISO(todayISO, 1),
      matchedText: tomorrowMatch[0],
    };
  }

  // Today / aaj / innaiku
  const todayMatch = lower.match(/(?:\btoday\b|\baaj\b|\binnaiku\b|\binaiku\b|இன்னைக்கு|आज)/i);
  if (todayMatch) {
    return {
      dueDate: todayISO,
      matchedText: todayMatch[0],
    };
  }

  // Specific weekday
  for (const entry of WEEKDAY_MAP) {
    for (const alias of entry.aliases) {
      const isAscii = /^[a-z]+$/i.test(alias);
      const pattern = isAscii
        ? new RegExp(`(?:next\\s+)?\\b${alias}\\b`, 'i')
        : new RegExp(`(?:next\\s+)?${alias}`, 'i');
      const match = lower.match(pattern);
      if (match) {
        const currentDay = referenceDate.getDay();
        let diff = (entry.dayIndex - currentDay + 7) % 7;
        if (diff === 0) {
          diff = 7; // next occurrence of that weekday
        }
        return {
          dueDate: addDaysISO(todayISO, diff),
          matchedText: match[0],
        };
      }
    }
  }

  // Next month
  const nextMonthMatch = lower.match(/(?:next\s+month|agle\s+mahine|adutha\s+maasam|அடுத்த\s+மாதம்|अगले\s+महीने)/i);
  if (nextMonthMatch) {
    return {
      dueDate: addDaysISO(todayISO, 30),
      matchedText: nextMonthMatch[0],
    };
  }

  return { dueDate: '', matchedText: '' };
}

export function formatShortDate(isoDate: string, lang: LanguageCode = 'en-IN', todayISO?: string): string {
  if (!isoDate) return '';
  const refToday = todayISO ?? getTodayISO();
  if (isoDate === refToday) {
    if (lang === 'ta-IN') return 'இன்று';
    if (lang === 'hi-IN') return 'आज';
    return 'Today';
  }
  const tomorrow = addDaysISO(refToday, 1);
  if (isoDate === tomorrow) {
    if (lang === 'ta-IN') return 'நாளை';
    if (lang === 'hi-IN') return 'कल';
    return 'Tomorrow';
  }
  const yesterday = addDaysISO(refToday, -1);
  if (isoDate === yesterday) {
    if (lang === 'ta-IN') return 'நேற்று';
    if (lang === 'hi-IN') return 'कल (बीता)';
    return 'Yesterday';
  }

  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  try {
    return new Intl.DateTimeFormat(lang, {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    }).format(dt);
  } catch {
    return isoDate;
  }
}
