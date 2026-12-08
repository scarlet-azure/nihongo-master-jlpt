"use client";

import {
  Bot,
  CheckCircle2,
  MessageSquare,
  Send,
  Sparkles,
  Volume2,
  Wand2,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { speakJapanese } from "@/lib/speech";
import { JLPT_LEVELS } from "@/types/jlpt";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

interface CorrectionResult {
  engine: string;
  original: string;
  corrected: string;
  natural_alternative: string;
  score: number;
  politeness: string;
  issues: { type: string; detail: string }[];
  tip_id: string;
}

interface ChatMsg {
  role: "user" | "assistant";
  text: string;
  reading?: string;
  translation?: string;
  feedback?: string;
  suggested?: string;
}

const SAMPLE_SENTENCES = [
  { label: "Salah partikel 好き", text: "私は日本語を好きです", meaning: "Saya suka bahasa Jepang" },
  { label: "Salah partikel 行く", text: "明日、東京を行きます", meaning: "Besok saya pergi ke Tokyo" },
  { label: "Salah partikel 分かる", text: "漢字を少し分かります", meaning: "Saya sedikit mengerti Kanji" },
];

const SCENARIOS = [
  {
    id: "tokutei_interview",
    title: "Wawancara Tokutei Ginou",
    opening: {
      jp: "こんにちは！本日は面接にお越しいただきありがとうございます。まずは自己紹介をお願いします。",
      reading: "こんにちは！ほんじつは めんせつに おこしいただき ありがとうございます。まずは じこしょうかいを おねがいします。",
      id: "Halo! Terima kasih sudah datang wawancara hari ini. Pertama, silakan perkenalkan diri Anda.",
      suggested: "初めまして、ブディと申します。インドネシアから来ました。",
    },
  },
  {
    id: "restaurant",
    title: "Pesan Makanan di Restoran",
    opening: {
      jp: "いらっしゃいませ！ご注文はお決まりでしょうか。",
      reading: "いらっしゃいませ！ごちゅうもんは おきまりでしょうか。",
      id: "Selamat datang! Apakah Anda sudah menentukan pesanan?",
      suggested: "すみません、ラーメンを一つお願いします。",
    },
  },
  {
    id: "station",
    title: "Bertanya Arah di Stasiun",
    opening: {
      jp: "こんにちは、駅員です。何かお困りですか。",
      reading: "こんにちは、えきいんです。なにか おこまりですか。",
      id: "Halo, saya petugas stasiun. Ada yang bisa saya bantu?",
      suggested: "すみません、新宿駅へ行きたいんですが、どの電車に乗ればいいですか。",
    },
  },
];

function localFallbackCorrection(sentence: string, politeness: string): CorrectionResult {
  let corrected = sentence.trim();
  const issues: { type: string; detail: string }[] = [];
  if (/を([^。！？、]{0,6})(好き|すき)/.test(corrected)) {
    corrected = corrected.replace(/を([^。！？、]{0,6})(好き|すき)/g, "が$1$2");
    issues.push({
      type: "Partikel (が vs を)",
      detail: "Kata sifat 好き selalu menggunakan partikel が, bukan を.",
    });
  }
  if (/を(行き|いき|来|き|帰り|かえり)/.test(corrected)) {
    corrected = corrected.replace(/を(行き|いき|来|き|帰り|かえり)/g, "へ$1");
    issues.push({
      type: "Partikel Arah (へ/に)",
      detail: "Gunakan へ atau に untuk tujuan dengan kata kerja perpindahan tempat.",
    });
  }
  if (/を([^。！？、]{0,6})(分かり|わかり|でき|出来)/.test(corrected)) {
    corrected = corrected.replace(/を([^。！？、]{0,6})(分かり|わかり|でき|出来)/g, "が$1$2");
    issues.push({
      type: "Partikel Kemampuan (が)",
      detail: "Kata kerja kemampuan (分かる / できる) berpasangan dengan partikel が.",
    });
  }
  if (!/[。！？?]$/.test(corrected)) {
    corrected += "。";
    issues.push({ type: "Tanda Baca", detail: "Tambahkan tanda titik Jepang (。) di akhir kalimat." });
  }
  if (issues.length === 0) {
    issues.push({ type: "Sudah Bagus!", detail: "Struktur kalimatmu sudah rapi dan jelas." });
  }
  return {
    engine: "local_analyzer",
    original: sentence,
    corrected,
    natural_alternative: corrected,
    score: Math.max(60, 100 - issues.length * 12),
    politeness,
    issues,
    tip_id: "Hubungkan backend dengan GEMINI_API_KEY di .env untuk koreksi nuansa native AI penuh.",
  };
}

export default function AiSenseiPage() {
  const [tab, setTab] = useState<"correct" | "kaiwa">("correct");

  // Correction state
  const [sentence, setSentence] = useState("私は日本語を好きです");
  const [intendedMeaning, setIntendedMeaning] = useState("Saya suka bahasa Jepang");
  const [jlptLevel, setJlptLevel] = useState("N4");
  const [politeness, setPoliteness] = useState("teineigo");
  const [loadingCorrect, setLoadingCorrect] = useState(false);
  const [result, setResult] = useState<CorrectionResult | null>(null);

  // Kaiwa state
  const [scenarioId, setScenarioId] = useState(SCENARIOS[0].id);
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: "assistant",
      text: SCENARIOS[0].opening.jp,
      reading: SCENARIOS[0].opening.reading,
      translation: SCENARIOS[0].opening.id,
      suggested: SCENARIOS[0].opening.suggested,
    },
  ]);
  const [chatInput, setChatInput] = useState("");
  const [sendingChat, setSendingChat] = useState(false);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sendingChat]);

  const handleCorrect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sentence.trim()) return;
    setLoadingCorrect(true);
    try {
      const res = await fetch(`${API_BASE}/ai-sensei/correct`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sentence,
          intended_meaning: intendedMeaning,
          jlpt_level: jlptLevel,
          politeness,
        }),
      });
      if (!res.ok) throw new Error();
      setResult((await res.json()) as CorrectionResult);
    } catch {
      setResult(localFallbackCorrection(sentence, politeness));
    }
    setLoadingCorrect(false);
  };

  const switchScenario = (id: string) => {
    const sc = SCENARIOS.find((s) => s.id === id) || SCENARIOS[0];
    setScenarioId(sc.id);
    setMessages([
      {
        role: "assistant",
        text: sc.opening.jp,
        reading: sc.opening.reading,
        translation: sc.opening.id,
        suggested: sc.opening.suggested,
      },
    ]);
  };

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || sendingChat) return;
    const userMsg: ChatMsg = { role: "user", text: chatInput.trim() };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setChatInput("");
    setSendingChat(true);

    try {
      const res = await fetch(`${API_BASE}/ai-sensei/kaiwa`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scenario: scenarioId,
          message: userMsg.text,
          history: nextHistory.map((m) => ({ role: m.role, text: m.text })),
        }),
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: data.reply_jp,
          reading: data.reply_reading,
          translation: data.reply_id,
          feedback: data.feedback_id,
          suggested: data.suggested_reply,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "なるほど、よく分かりました！もう少し詳しく教えていただけますか。",
          reading: "なるほど、よく わかりました！もうすこし くわしく おしえていただけますか。",
          translation: "Oh begitu, saya mengerti! Bisakah Anda jelaskan sedikit lebih detail?",
          feedback: "Respon yang baik! Pastikan menggunakan bentuk sopan (です・ます).",
          suggested: "はい、毎日一時間日本語を勉強しています。",
        },
      ]);
    }
    setSendingChat(false);
  };

  return (
    <div className="min-h-screen pb-24 md:pb-16">
      <Navbar />

      <main className="mx-auto max-w-4xl space-y-6 px-4 pt-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm">
              <Bot className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-zinc-900 dark:text-white">
                AI Sensei — Koreksi Kalimat &amp; Latihan Kaiwa
              </h1>
              <p className="text-xs text-zinc-500">
                Perbaiki tata bahasa &amp; partikel bahasa Jepangmu secara instan atau berlatih percakapan roleplay.
              </p>
            </div>
          </div>

          <div className="inline-flex rounded-xl bg-zinc-100 p-1 dark:bg-zinc-800">
            <button
              onClick={() => setTab("correct")}
              className={`flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition ${
                tab === "correct"
                  ? "bg-white text-zinc-900 shadow-xs dark:bg-zinc-900 dark:text-white"
                  : "text-zinc-500"
              }`}
            >
              <Wand2 className="h-3.5 w-3.5" /> Koreksi Kalimat
            </button>
            <button
              onClick={() => setTab("kaiwa")}
              className={`flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition ${
                tab === "kaiwa"
                  ? "bg-white text-zinc-900 shadow-xs dark:bg-zinc-900 dark:text-white"
                  : "text-zinc-500"
              }`}
            >
              <MessageSquare className="h-3.5 w-3.5" /> Latihan Kaiwa
            </button>
          </div>
        </div>

        {tab === "correct" ? (
          <div className="space-y-6">
            <form
              onSubmit={handleCorrect}
              className="space-y-4 rounded-3xl border border-zinc-200 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900"
            >
              <div className="flex flex-wrap gap-2">
                <span className="text-xs font-semibold text-zinc-400">Coba contoh:</span>
                {SAMPLE_SENTENCES.map((s) => (
                  <button
                    key={s.label}
                    type="button"
                    onClick={() => {
                      setSentence(s.text);
                      setIntendedMeaning(s.meaning);
                    }}
                    className="rounded-full bg-indigo-50 px-3 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:text-indigo-300"
                  >
                    {s.label}
                  </button>
                ))}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-zinc-600 dark:text-zinc-300">
                  Tulis Kalimat Bahasa Jepang
                </label>
                <textarea
                  rows={3}
                  value={sentence}
                  onChange={(e) => setSentence(e.target.value)}
                  placeholder="Contoh: 私は日本語を好きです"
                  className="w-full rounded-2xl border border-zinc-200 bg-zinc-50 p-4 font-jp text-base outline-none focus:border-indigo-500 dark:border-zinc-700 dark:bg-zinc-800"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div className="sm:col-span-1">
                  <label className="mb-1 block text-xs font-bold text-zinc-600 dark:text-zinc-300">
                    Level Target
                  </label>
                  <select
                    value={jlptLevel}
                    onChange={(e) => setJlptLevel(e.target.value)}
                    className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-xs font-semibold dark:border-zinc-700 dark:bg-zinc-800"
                  >
                    {JLPT_LEVELS.map((l) => (
                      <option key={l} value={l}>
                        JLPT {l}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-1">
                  <label className="mb-1 block text-xs font-bold text-zinc-600 dark:text-zinc-300">
                    Gaya Bahasa
                  </label>
                  <select
                    value={politeness}
                    onChange={(e) => setPoliteness(e.target.value)}
                    className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-xs font-semibold dark:border-zinc-700 dark:bg-zinc-800"
                  >
                    <option value="teineigo">Sopan (です・ます)</option>
                    <option value="keigo">Bisnis / Keigo (敬語)</option>
                    <option value="casual">Kasual / Teman</option>
                  </select>
                </div>

                <div className="sm:col-span-1">
                  <label className="mb-1 block text-xs font-bold text-zinc-600 dark:text-zinc-300">
                    Maksud (Indonesia, opsional)
                  </label>
                  <input
                    value={intendedMeaning}
                    onChange={(e) => setIntendedMeaning(e.target.value)}
                    placeholder="Saya ingin bilang..."
                    className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-xs dark:border-zinc-700 dark:bg-zinc-800"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loadingCorrect}
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 py-3 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-60"
              >
                <Sparkles className="h-4 w-4" />
                {loadingCorrect ? "Menganalisis Kalimat..." : "Periksa dengan AI Sensei"}
              </button>
            </form>

            {result && (
              <div className="space-y-4 rounded-3xl border border-indigo-200 bg-white p-6 shadow-xs dark:border-indigo-900/60 dark:bg-zinc-900">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Skor Kealamian: {result.score}/100
                  </span>
                  <span className="text-[11px] font-medium text-zinc-400">
                    Engine: {result.engine}
                  </span>
                </div>

                <div className="rounded-2xl bg-emerald-50/70 p-4 dark:bg-emerald-950/30">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                        Kalimat yang Disarankan
                      </p>
                      <p className="mt-1 font-jp text-xl font-bold text-zinc-900 dark:text-white">
                        {result.corrected}
                      </p>
                    </div>
                    <button
                      onClick={() => speakJapanese(result.corrected)}
                      className="rounded-xl bg-white p-2.5 text-indigo-600 shadow-xs hover:bg-indigo-50 dark:bg-zinc-900 dark:text-indigo-400"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                    Analisis &amp; Catatan Perbaikan
                  </p>
                  {result.issues.map((iss, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-zinc-100 bg-zinc-50 p-3.5 text-xs dark:border-zinc-800 dark:bg-zinc-800/60"
                    >
                      <span className="font-bold text-indigo-700 dark:text-indigo-300">
                        {iss.type}:
                      </span>{" "}
                      <span className="text-zinc-700 dark:text-zinc-300">{iss.detail}</span>
                    </div>
                  ))}
                </div>

                <p className="text-xs text-zinc-500">💡 {result.tip_id}</p>
              </div>
            )}
          </div>
        ) : (
          /* Kaiwa Roleplay Tab */
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {SCENARIOS.map((sc) => (
                <button
                  key={sc.id}
                  onClick={() => switchScenario(sc.id)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                    scenarioId === sc.id
                      ? "bg-indigo-600 text-white"
                      : "border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
                  }`}
                >
                  {sc.title}
                </button>
              ))}
            </div>

            <div className="rounded-3xl border border-zinc-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
              <div className="max-h-[420px] space-y-4 overflow-y-auto pr-1">
                {messages.map((m, i) => (
                  <div
                    key={i}
                    className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl p-4 text-sm ${
                        m.role === "user"
                          ? "bg-indigo-600 text-white"
                          : "border border-zinc-200 bg-zinc-50 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-jp font-semibold leading-relaxed">{m.text}</p>
                        {m.role === "assistant" && (
                          <button
                            onClick={() => speakJapanese(m.text)}
                            className="shrink-0 rounded-lg p-1 text-indigo-600 hover:bg-indigo-100 dark:text-indigo-400 dark:hover:bg-indigo-950"
                          >
                            <Volume2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                      {m.reading && (
                        <p className="mt-1 font-jp text-xs text-zinc-500 dark:text-zinc-400">
                          {m.reading}
                        </p>
                      )}
                      {m.translation && (
                        <p className="mt-1.5 text-xs text-zinc-600 dark:text-zinc-300">
                          🇮🇩 {m.translation}
                        </p>
                      )}
                      {m.feedback && (
                        <p className="mt-2 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-[11px] font-medium text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
                          ✓ {m.feedback}
                        </p>
                      )}
                      {m.suggested && (
                        <button
                          type="button"
                          onClick={() => setChatInput(m.suggested || "")}
                          className="mt-2 block text-left text-[11px] font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                        >
                          💡 Pakai saran balasan: {m.suggested}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
                {sendingChat && (
                  <div className="flex justify-start">
                    <div className="rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-2.5 text-xs text-zinc-500 dark:border-zinc-700 dark:bg-zinc-800">
                      AI Sensei sedang mengetik...
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              <form onSubmit={handleSendChat} className="mt-4 flex gap-2 border-t border-zinc-100 pt-4 dark:border-zinc-800">
                <input
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Ketik balasan dalam bahasa Jepang..."
                  className="flex-1 rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-2.5 font-jp text-sm outline-none focus:border-indigo-500 dark:border-zinc-700 dark:bg-zinc-800"
                />
                <button
                  type="submit"
                  disabled={sendingChat}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                  <Send className="h-4 w-4" /> Kirim
                </button>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
