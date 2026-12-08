"use client";

import { Volume2 } from "lucide-react";
import { speakJapanese } from "@/lib/speech";

export function SpeakButton({ text, label }: { text: string; label?: string }) {
  return (
    <button
      onClick={() => speakJapanese(text)}
      className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 dark:bg-indigo-950/60 dark:text-indigo-300"
    >
      <Volume2 className="h-4 w-4" />
      {label ?? "Dengarkan"}
    </button>
  );
}
