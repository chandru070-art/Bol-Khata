import type { LanguageCode } from '../types/ledger';

export interface UIStrings {
  appName: string;
  outstanding: string;
  tapToSpeak: string;
  tapToStop: string;
  listening: string;
  typeInstead: string;
  askOrRecordHint: string;
  recentEntries: string;
  undoLast: string;
  navHome: string;
  navCustomers: string;
  navWhoOwesMe: string;
  creditGiven: string;
  paymentReceived: string;
  customerName: string;
  amount: string;
  items: string;
  dueDate: string;
  save: string;
  redo: string;
  confirmEntry: string;
  typeYourEntry: string;
  processText: string;
  cancel: string;
  voiceNotSupported: string;
  allCustomers: string;
  settled: string;
  overdue: string;
  due: string;
  remindWhatsApp: string;
  noCustomersYet: string;
  noDebtors: string;
  history: string;
  back: string;
  recordPayment: string;
  addCredit: string;
  totalCredit: string;
  totalPaid: string;
  speakAgain: string;
  dismiss: string;
  tryExamples: string[];
}

export const UI_COPY: Record<LanguageCode, UIStrings> = {
  'en-IN': {
    appName: 'Bol Khata',
    outstanding: 'Outstanding',
    tapToSpeak: 'Tap to Speak',
    tapToStop: 'Tap to Stop',
    listening: 'Listening...',
    typeInstead: 'Type entry or question',
    askOrRecordHint: 'Record credit, payment, or ask "Who owes me the most?"',
    recentEntries: 'Last 3 Entries',
    undoLast: 'Undo Last',
    navHome: 'Home',
    navCustomers: 'Customers',
    navWhoOwesMe: 'Who Owes Me',
    creditGiven: 'Credit Given',
    paymentReceived: 'Payment Received',
    customerName: 'Customer Name',
    amount: 'Amount (Rs)',
    items: 'Items (Optional)',
    dueDate: 'Due Date',
    save: 'Save',
    redo: 'Redo',
    confirmEntry: 'Check & Save',
    typeYourEntry: 'Type what you would say',
    processText: 'Continue',
    cancel: 'Cancel',
    voiceNotSupported: 'Voice mic unavailable on this browser. Type below instead.',
    allCustomers: 'All Customers',
    settled: 'Settled',
    overdue: 'Overdue',
    due: 'Due',
    remindWhatsApp: 'WhatsApp',
    noCustomersYet: 'No customers yet. Tap the mic to add your first entry.',
    noDebtors: 'All clear! Nobody owes you money right now.',
    history: 'Full History',
    back: 'Back',
    recordPayment: 'Got Payment',
    addCredit: 'Give Credit',
    totalCredit: 'Total Credit',
    totalPaid: 'Paid',
    speakAgain: 'Read Aloud',
    dismiss: 'Close',
    tryExamples: [
      'Murugan anna took oil and rice, 350 rupees, will pay Friday',
      'Lakshmi gave back 200 rupees',
      'How much does Murugan owe me?',
    ],
  },
  'ta-IN': {
    appName: 'போல் காதா',
    outstanding: 'மொத்த பாக்கி',
    tapToSpeak: 'பேச தட்டவும்',
    tapToStop: 'நிறுத்த தட்டவும்',
    listening: 'கேட்கிறது...',
    typeInstead: 'தட்டச்சு செய்யவும்',
    askOrRecordHint: 'கடன், வரவு பதிவு செய்யவும் அல்லது கேள்வி கேட்கவும்',
    recentEntries: 'கடைசி 3 பதிவுகள்',
    undoLast: 'கடைசியை நீக்கு',
    navHome: 'முகப்பு',
    navCustomers: 'வாடிக்கையாளர்',
    navWhoOwesMe: 'தர வேண்டியவர்கள்',
    creditGiven: 'கடன் கொடுத்தது',
    paymentReceived: 'பணம் வந்தது',
    customerName: 'வாடிக்கையாளர் பெயர்',
    amount: 'தொகை (₹)',
    items: 'பொருட்கள் (விருப்பம்)',
    dueDate: 'தரும் தேதி',
    save: 'சேமி',
    redo: 'மீண்டும்',
    confirmEntry: 'சரிபார்த்து சேமிக்கவும்',
    typeYourEntry: 'பதிவு அல்லது கேள்வியை எழுதவும்',
    processText: 'தொடரவும்',
    cancel: 'ரத்து',
    voiceNotSupported: 'மைக் வேலை செய்யவில்லை. கீழே தட்டச்சு செய்யவும்.',
    allCustomers: 'அனைத்து வாடிக்கையாளர்கள்',
    settled: 'முடிந்தது',
    overdue: 'தாமதம்',
    due: 'தேதி',
    remindWhatsApp: 'WhatsApp',
    noCustomersYet: 'பதிவுகள் இல்லை. பேச மைக்கை தட்டவும்.',
    noDebtors: 'அனைத்தும் முடிந்தது! யாரும் பாக்கி இல்லை.',
    history: 'முழு விவரம்',
    back: 'பின்',
    recordPayment: 'பணம் வரவு',
    addCredit: 'புதிய கடன்',
    totalCredit: 'மொத்த கடன்',
    totalPaid: 'வரவு',
    speakAgain: 'மீண்டும் கேள்',
    dismiss: 'மூடு',
    tryExamples: [
      'Murugan ku 350 rupees oil and rice Friday',
      'Lakshmi 200 rupees koduthanga',
      'Murugan evvalavu tharanum?',
    ],
  },
  'hi-IN': {
    appName: 'बोल खाता',
    outstanding: 'कुल बाकी',
    tapToSpeak: 'बोलने के लिए दबाएं',
    tapToStop: 'रोकने के लिए दबाएं',
    listening: 'सुन रहा हूँ...',
    typeInstead: 'लिखकर दर्ज करें',
    askOrRecordHint: 'उधार, जमा बोलें या पूछें "सबसे ज्यादा किसका बाकी है?"',
    recentEntries: 'पिछले 3 हिसाब',
    undoLast: 'आखिरी हटाएं',
    navHome: 'होम',
    navCustomers: 'ग्राहक',
    navWhoOwesMe: 'बाकी सूची',
    creditGiven: 'उधार दिया',
    paymentReceived: 'पैसे मिले',
    customerName: 'ग्राहक का नाम',
    amount: 'राशि (₹)',
    items: 'सामान (वैकल्पिक)',
    dueDate: 'देने की तारीख',
    save: 'सेव करें',
    redo: 'फिर बोलें',
    confirmEntry: 'जांचें और सेव करें',
    typeYourEntry: 'अपना हिसाब या सवाल लिखें',
    processText: 'आगे बढ़ें',
    cancel: 'रद्द करें',
    voiceNotSupported: 'माइक उपलब्ध नहीं है। नीचे लिखकर दर्ज करें।',
    allCustomers: 'सभी ग्राहक',
    settled: 'चुकाया',
    overdue: 'तारीख निकली',
    due: 'तारीख',
    remindWhatsApp: 'WhatsApp',
    noCustomersYet: 'कोई ग्राहक नहीं। पहला हिसाब जोड़ने के लिए माइक दबाएं।',
    noDebtors: 'सब हिसाब पूरा है! किसी का पैसा बाकी नहीं है।',
    history: 'पूरा हिसाब',
    back: 'वापस',
    recordPayment: 'पैसे मिले',
    addCredit: 'उधार दें',
    totalCredit: 'कुल उधार',
    totalPaid: 'जमा',
    speakAgain: 'फिर सुनें',
    dismiss: 'बंद करें',
    tryExamples: [
      'Ramu ko 200 rupees chawal kal dega',
      'Lakshmi ne 150 wapas diya',
      'Sabse zyada kiska baaki hai?',
    ],
  },
};

export const LANGUAGE_LABELS: Array<{ code: LanguageCode; label: string; short: string }> = [
  { code: 'ta-IN', label: 'தமிழ்', short: 'தமிழ்' },
  { code: 'hi-IN', label: 'हिन्दी', short: 'हिन्दी' },
  { code: 'en-IN', label: 'English', short: 'ENG' },
];
