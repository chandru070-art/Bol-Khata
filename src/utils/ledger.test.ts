import test from 'node:test';
import assert from 'node:assert/strict';
import { extractDueDateFromText } from './dateUtils';
import { parseVoiceTranscript } from './voiceParser';
import {
  answerVoiceQuestion,
  buildWhatsAppLink,
  buildWhatsAppMessage,
  computeCustomers,
  computeTotalOutstanding,
  getWhoOwesMeList,
} from './ledgerLogic';
import { buildSeedTransactions } from './storage';

// Fixed reference date: Thursday, 2026-11-26
const REF_DATE = new Date(2026, 10, 26, 10, 0, 0);
const TODAY_ISO = '2026-11-26';

test('extractDueDateFromText parses Friday, tomorrow, and next week accurately', () => {
  // 2026-11-26 is Thursday -> Friday is 2026-11-27
  const fri = extractDueDateFromText('will pay Friday', REF_DATE);
  assert.equal(fri.dueDate, '2026-11-27');

  const tom = extractDueDateFromText('kal dega', REF_DATE);
  assert.equal(tom.dueDate, '2026-11-27');

  const nextWeek = extractDueDateFromText('adutha vaaram', REF_DATE);
  assert.equal(nextWeek.dueDate, '2026-12-03');
});

test('parseVoiceTranscript parses mixed-language credit entries', () => {
  const res1 = parseVoiceTranscript(
    'Murugan anna took oil and rice, 350 rupees, will pay Friday',
    ['Murugan', 'Lakshmi'],
    REF_DATE
  );
  assert.equal(res1.kind, 'entry');
  if (res1.kind === 'entry') {
    assert.equal(res1.customerName, 'Murugan');
    assert.equal(res1.amount, 350);
    assert.equal(res1.type, 'credit');
    assert.match(res1.items.toLowerCase(), /oil/);
    assert.match(res1.items.toLowerCase(), /rice/);
    assert.equal(res1.dueDate, '2026-11-27');
  }

  const res2 = parseVoiceTranscript('Ramu ku 200 rupees udhaar', ['Murugan'], REF_DATE);
  assert.equal(res2.kind, 'entry');
  if (res2.kind === 'entry') {
    assert.equal(res2.customerName, 'Ramu');
    assert.equal(res2.amount, 200);
    assert.equal(res2.type, 'credit');
  }
});

test('parseVoiceTranscript detects payments in English, Hindi, and Tamil', () => {
  const p1 = parseVoiceTranscript('Lakshmi gave back 150 rupees', ['Lakshmi'], REF_DATE);
  assert.equal(p1.kind, 'entry');
  if (p1.kind === 'entry') {
    assert.equal(p1.customerName, 'Lakshmi');
    assert.equal(p1.amount, 150);
    assert.equal(p1.type, 'payment');
  }

  const p2 = parseVoiceTranscript('Ramesh ne 500 wapas diya', ['Ramesh'], REF_DATE);
  assert.equal(p2.kind, 'entry');
  if (p2.kind === 'entry') {
    assert.equal(p2.customerName, 'Ramesh');
    assert.equal(p2.amount, 500);
    assert.equal(p2.type, 'payment');
  }

  const p3 = parseVoiceTranscript('Murugan 100 rupees koduthan', ['Murugan'], REF_DATE);
  assert.equal(p3.kind, 'entry');
  if (p3.kind === 'entry') {
    assert.equal(p3.customerName, 'Murugan');
    assert.equal(p3.amount, 100);
    assert.equal(p3.type, 'payment');
  }
});

test('parseVoiceTranscript recognizes voice questions across languages', () => {
  const q1 = parseVoiceTranscript('How much does Murugan owe me?', ['Murugan'], REF_DATE);
  assert.equal(q1.kind, 'question');
  if (q1.kind === 'question') {
    assert.equal(q1.intent, 'customer_balance');
    assert.equal(q1.customerQuery, 'Murugan');
  }

  const q2 = parseVoiceTranscript('Who owes me the most?', ['Murugan'], REF_DATE);
  assert.equal(q2.kind, 'question');
  if (q2.kind === 'question') {
    assert.equal(q2.intent, 'highest_debtor');
  }

  const q3 = parseVoiceTranscript('Murugan evvalavu tharanum?', ['Murugan'], REF_DATE);
  assert.equal(q3.kind, 'question');
  if (q3.kind === 'question') {
    assert.equal(q3.intent, 'customer_balance');
    assert.equal(q3.customerQuery, 'Murugan');
  }

  const q4 = parseVoiceTranscript('Sabse zyada kiska baaki hai?', ['Murugan'], REF_DATE);
  assert.equal(q4.kind, 'question');
  if (q4.kind === 'question') {
    assert.equal(q4.intent, 'highest_debtor');
  }
});

test('ledgerLogic computes balances, FIFO overdue clearance, and sorted debtors', () => {
  const seed = buildSeedTransactions(REF_DATE);
  const customers = computeCustomers(seed, TODAY_ISO);

  // Murugan: 350, Lakshmi: 620, Ramesh: 240 - 60 = 180, Anitha: 150
  assert.equal(customers.length, 4);
  assert.equal(computeTotalOutstanding(customers), 1300);

  const whoOwes = getWhoOwesMeList(customers);
  assert.equal(whoOwes[0].name, 'Lakshmi');
  assert.equal(whoOwes[0].balance, 620);
  assert.equal(whoOwes[0].isOverdue, false);

  const murugan = customers.find((c) => c.name === 'Murugan')!;
  assert.equal(murugan.balance, 350);
  assert.equal(murugan.isOverdue, true);

  // Paying off Murugan clears overdue flag
  const afterPay = computeCustomers(
    [
      ...seed,
      {
        id: 'pay-1',
        customerName: 'Murugan',
        amount: 350,
        type: 'payment',
        createdAt: `${TODAY_ISO}T12:00:00.000Z`,
      },
    ],
    TODAY_ISO
  );
  const muruganSettled = afterPay.find((c) => c.name === 'Murugan')!;
  assert.equal(muruganSettled.balance, 0);
  assert.equal(muruganSettled.isOverdue, false);
});

test('answerVoiceQuestion and buildWhatsAppLink localize cleanly', () => {
  const customers = computeCustomers(buildSeedTransactions(REF_DATE), TODAY_ISO);

  const ansEn = answerVoiceQuestion(
    { kind: 'question', intent: 'highest_debtor', rawTranscript: 'who owes most' },
    customers,
    'en-IN',
    TODAY_ISO
  );
  assert.match(ansEn.text, /Lakshmi/);
  assert.match(ansEn.text, /620/);

  const ansTa = answerVoiceQuestion(
    { kind: 'question', intent: 'customer_balance', customerQuery: 'Murugan', rawTranscript: '' },
    customers,
    'ta-IN',
    TODAY_ISO
  );
  assert.match(ansTa.text, /Murugan/);
  assert.match(ansTa.text, /350/);

  const murugan = customers.find((c) => c.name === 'Murugan')!;
  const waMsgHi = buildWhatsAppMessage(murugan, 'hi-IN', TODAY_ISO);
  assert.match(waMsgHi, /Murugan/);
  assert.match(waMsgHi, /350/);

  const waUrl = buildWhatsAppLink(murugan, 'en-IN', TODAY_ISO);
  assert.ok(waUrl.startsWith('https://wa.me/?text='));
  assert.match(decodeURIComponent(waUrl), /Hello Murugan, a gentle reminder about Rs 350/);
});
