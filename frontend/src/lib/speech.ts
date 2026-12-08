"use client";

import type { DialogueLine } from "@/types/jlpt";

export function stopSpeech(): void {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

export function speakJapanese(
  text: string,
  options?: { rate?: number; pitch?: number; onEnd?: () => void }
): void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "ja-JP";
  utterance.rate = options?.rate ?? 0.95;
  utterance.pitch = options?.pitch ?? 1.0;

  const voices = window.speechSynthesis.getVoices();
  const jaVoice = voices.find((v) => v.lang.toLowerCase().startsWith("ja"));
  if (jaVoice) utterance.voice = jaVoice;

  if (options?.onEnd) {
    utterance.onend = options.onEnd;
    utterance.onerror = options.onEnd;
  }

  window.speechSynthesis.speak(utterance);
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
  window.speechSynthesis.cancel();

  const voices = window.speechSynthesis.getVoices();
  const jaVoice = voices.find((v) => v.lang.toLowerCase().startsWith("ja"));

  const playIndex = (idx: number) => {
    if (cancelled || idx >= lines.length) {
      options.onComplete?.();
      return;
    }
    options.onLineStart?.(idx);
    const line = lines[idx];
    const utterance = new SpeechSynthesisUtterance(line.jp);
    utterance.lang = "ja-JP";
    utterance.rate = options.rate;
    utterance.pitch = line.pitch ?? 1.0;
    if (jaVoice) utterance.voice = jaVoice;

    utterance.onend = () => {
      if (!cancelled) {
        setTimeout(() => playIndex(idx + 1), 380);
      }
    };
    utterance.onerror = () => {
      if (!cancelled) options.onComplete?.();
    };
    window.speechSynthesis.speak(utterance);
  };

  playIndex(0);

  return () => {
    cancelled = true;
    window.speechSynthesis.cancel();
  };
}
