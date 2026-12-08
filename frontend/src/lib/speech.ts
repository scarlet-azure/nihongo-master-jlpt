"use client";

import type { DialogueLine } from "@/types/jlpt";

let cachedJaVoice: SpeechSynthesisVoice | null = null;

function resolveJapaneseVoice(): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
  if (cachedJaVoice) return cachedJaVoice;
  const voices = window.speechSynthesis.getVoices();
  const found =
    voices.find((v) => v.lang.toLowerCase() === "ja-jp") ||
    voices.find((v) => v.lang.toLowerCase().startsWith("ja")) ||
    null;
  if (found) cachedJaVoice = found;
  return found;
}

if (typeof window !== "undefined" && "speechSynthesis" in window) {
  window.speechSynthesis.onvoiceschanged = () => {
    cachedJaVoice = null;
    resolveJapaneseVoice();
  };
}

export function stopSpeech(): void {
  try {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  } catch {
    // ignore browser speech errors
  }
}

export function speakJapanese(
  text: string,
  options?: { rate?: number; pitch?: number; onEnd?: () => void }
): void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    options?.onEnd?.();
    return;
  }
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "ja-JP";
    utterance.rate = options?.rate ?? 0.95;
    utterance.pitch = options?.pitch ?? 1.0;

    const jaVoice = resolveJapaneseVoice();
    if (jaVoice) utterance.voice = jaVoice;

    if (options?.onEnd) {
      utterance.onend = options.onEnd;
      utterance.onerror = options.onEnd;
    }

    window.speechSynthesis.speak(utterance);
  } catch {
    options?.onEnd?.();
  }
}

export function speakDialogue(
  lines: DialogueLine[],
  options: {
    rate: number;
    onLineStart?: (index: number) => void;
    onComplete?: () => void;
  }
): () => void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    options.onComplete?.();
    return () => {};
  }

  let cancelled = false;
  let timerId: ReturnType<typeof setTimeout> | null = null;
  stopSpeech();

  const jaVoice = resolveJapaneseVoice();

  const playIndex = (idx: number) => {
    if (cancelled || idx >= lines.length) {
      options.onComplete?.();
      return;
    }
    options.onLineStart?.(idx);
    const line = lines[idx];
    try {
      const utterance = new SpeechSynthesisUtterance(line.jp);
      utterance.lang = "ja-JP";
      utterance.rate = options.rate;
      utterance.pitch = line.pitch ?? 1.0;
      if (jaVoice) utterance.voice = jaVoice;

      utterance.onend = () => {
        if (!cancelled) {
          timerId = setTimeout(() => playIndex(idx + 1), 380);
        }
      };
      utterance.onerror = () => {
        if (!cancelled) options.onComplete?.();
      };
      window.speechSynthesis.speak(utterance);
    } catch {
      options.onComplete?.();
    }
  };

  playIndex(0);

  return () => {
    cancelled = true;
    if (timerId) clearTimeout(timerId);
    stopSpeech();
  };
}
