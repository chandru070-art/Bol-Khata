import { useCallback, useEffect, useRef, useState } from 'react';
import type { LanguageCode } from '../types/ledger';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

export function speakAnswer(text: string, lang: LanguageCode): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = 0.95;

    const voices = window.speechSynthesis.getVoices();
    const exact = voices.find((v) => v.lang.toLowerCase() === lang.toLowerCase());
    const prefix = voices.find((v) => v.lang.toLowerCase().startsWith(lang.split('-')[0].toLowerCase()));
    if (exact) utterance.voice = exact;
    else if (prefix) utterance.voice = prefix;

    window.speechSynthesis.speak(utterance);
  } catch {
    // Ignore speech synthesis errors on unsupported devices
  }
}

export interface UseVoiceLedgerReturn {
  isListening: boolean;
  interimTranscript: string;
  speechSupported: boolean;
  voiceError: string | null;
  startListening: () => void;
  stopListening: () => void;
  clearError: () => void;
}

export function useVoiceLedger(
  lang: LanguageCode,
  onFinalTranscript: (transcript: string) => void
): UseVoiceLedgerReturn {
  const [isListening, setIsListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const accumulatedFinalRef = useRef('');
  const latestInterimRef = useRef('');
  const manualStopRef = useRef(false);
  const onFinalRef = useRef(onFinalTranscript);

  useEffect(() => {
    onFinalRef.current = onFinalTranscript;
  }, [onFinalTranscript]);

  const speechSupported = Boolean(getSpeechRecognitionCtor());

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  const stopListening = useCallback(() => {
    manualStopRef.current = true;
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        setIsListening(false);
      }
    } else {
      setIsListening(false);
    }
  }, []);

  const startListening = useCallback(() => {
    setVoiceError(null);
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setVoiceError('unsupported');
      return;
    }

    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {
        // ignore
      }
    }

    const recognition = new Ctor();
    recognition.lang = lang;
    recognition.interimResults = true;
    recognition.continuous = true;
    recognition.maxAlternatives = 1;

    accumulatedFinalRef.current = '';
    latestInterimRef.current = '';
    manualStopRef.current = false;
    setInterimTranscript('');

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event) => {
      let finalChunk = '';
      let interimChunk = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const res = event.results[i];
        const text = res[0]?.transcript ?? '';
        if (res.isFinal) {
          finalChunk += text + ' ';
        } else {
          interimChunk += text + ' ';
        }
      }
      if (finalChunk) {
        accumulatedFinalRef.current = (accumulatedFinalRef.current + ' ' + finalChunk).trim();
      }
      latestInterimRef.current = interimChunk.trim();
      setInterimTranscript((accumulatedFinalRef.current + ' ' + latestInterimRef.current).trim());
    };

    recognition.onerror = (event) => {
      setIsListening(false);
      if (event.error === 'aborted' && manualStopRef.current) {
        return;
      }
      setVoiceError(event.error || 'recognition-error');
    };

    recognition.onend = () => {
      setIsListening(false);
      const combined = (accumulatedFinalRef.current + ' ' + latestInterimRef.current).trim();
      if (combined) {
        onFinalRef.current(combined);
      }
      setInterimTranscript('');
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch {
      setIsListening(false);
      setVoiceError('start-failed');
    }
  }, [lang]);

  const clearError = useCallback(() => setVoiceError(null), []);

  return {
    isListening,
    interimTranscript,
    speechSupported,
    voiceError,
    startListening,
    stopListening,
    clearError,
  };
}
