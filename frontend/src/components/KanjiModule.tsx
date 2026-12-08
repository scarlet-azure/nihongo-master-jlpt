"use client";

import Link from "next/link";
import {
  CheckCircle2,
  Eraser,
  ExternalLink,
  Eye,
  EyeOff,
  Undo2,
  Volume2,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useApp } from "@/components/Providers";
import { speakJapanese } from "@/lib/speech";
import type { KanjiItem } from "@/types/jlpt";

export function KanjiModule({ items }: { items: KanjiItem[] }) {
  const { progress, toggleMastered } = useApp();
  const [selected, setSelected] = useState<KanjiItem | null>(items[0] || null);
  const [showGuide, setShowGuide] = useState(true);
  const [strokeCountDrawn, setStrokeCountDrawn] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const historyRef = useRef<ImageData[]>([]);

  useEffect(() => {
    setSelected(items[0] || null);
  }, [items]);

  useEffect(() => {
    clearCanvas();
  }, [selected?.id]);

  const getCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    historyRef.current.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
    drawingRef.current = true;
    canvas.setPointerCapture(e.pointerId);

    const { x, y } = getCoords(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#1e1b4b";
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const { x, y } = getCoords(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    setStrokeCountDrawn((c) => c + 1);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    historyRef.current = [];
    setStrokeCountDrawn(0);
  };

  const undoStroke = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || historyRef.current.length === 0) return;
    const last = historyRef.current.pop();
    if (last) {
      ctx.putImageData(last, 0, 0);
      setStrokeCountDrawn((c) => Math.max(0, c - 1));
    }
  };

  if (!selected) {
    return (
      <div className="rounded-2xl border border-dashed border-zinc-300 p-10 text-center text-sm text-zinc-500">
        Belum ada data Kanji untuk level ini.
      </div>
    );
  }

  const mastered = progress.masteredIds.includes(`kanji-${selected.id}`);

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left: Kanji Selector */}
      <div className="space-y-3 lg:col-span-4">
        <p className="text-xs font-bold uppercase tracking-wider text-zinc-500">
          Pilih Kanji ({items.length})
        </p>
        <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 lg:grid-cols-3">
          {items.map((k) => {
            const isSelected = selected.id === k.id;
            const isDone = progress.masteredIds.includes(`kanji-${k.id}`);
            return (
              <button
                key={k.id}
                onClick={() => setSelected(k)}
                className={`relative flex flex-col items-center rounded-2xl border p-3 transition ${
                  isSelected
                    ? "border-red-500 bg-red-50/70 ring-2 ring-red-500/20 dark:bg-red-950/30"
                    : "border-zinc-200 bg-white hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900"
                }`}
              >
                {isDone && (
                  <CheckCircle2 className="absolute top-1.5 right-1.5 h-3.5 w-3.5 text-emerald-500" />
                )}
                <span className="font-jp text-3xl font-bold text-zinc-900 dark:text-white">
                  {k.character}
                </span>
                <span className="mt-1 line-clamp-1 text-[11px] font-medium text-zinc-500">
                  {k.meaning_id.split("/")[0]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right: Kanji Details + Interactive Drawing Pad */}
      <div className="grid gap-6 rounded-3xl border border-zinc-200 bg-white p-6 shadow-xs md:grid-cols-2 lg:col-span-8 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-red-100 px-2 py-0.5 text-xs font-bold text-red-700 dark:bg-red-950 dark:text-red-300">
                  {selected.jlpt_level}
                </span>
                <span className="text-xs text-zinc-500">{selected.stroke_count} goresan</span>
                <Link
                  href={`/kanji/${encodeURIComponent(selected.character)}`}
                  className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                >
                  Halaman Kanji <ExternalLink className="h-3 w-3" />
                </Link>
              </div>
              <h3 className="mt-2 text-2xl font-extrabold text-zinc-900 dark:text-white">
                {selected.meaning_id}
              </h3>
              {selected.radical && (
                <p className="text-xs text-zinc-500">Radikal: {selected.radical}</p>
              )}
            </div>

            <button
              onClick={() => toggleMastered(`kanji-${selected.id}`)}
              className={`rounded-xl px-3 py-2 text-xs font-semibold transition ${
                mastered
                  ? "bg-emerald-600 text-white"
                  : "bg-zinc-100 text-zinc-600 hover:bg-emerald-50 hover:text-emerald-700 dark:bg-zinc-800 dark:text-zinc-300"
              }`}
            >
              {mastered ? "✓ Dikuasai" : "Tandai Hafal"}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-zinc-50 p-3 dark:bg-zinc-800/70">
              <p className="text-[11px] font-bold uppercase text-zinc-400">Onyomi (音読み)</p>
              <p className="mt-1 font-jp text-sm font-semibold text-indigo-700 dark:text-indigo-300">
                {selected.onyomi_json.length > 0 ? selected.onyomi_json.join("、") : "—"}
              </p>
            </div>
            <div className="rounded-xl bg-zinc-50 p-3 dark:bg-zinc-800/70">
              <p className="text-[11px] font-bold uppercase text-zinc-400">Kunyomi (訓読み)</p>
              <p className="mt-1 font-jp text-sm font-semibold text-red-600 dark:text-red-400">
                {selected.kunyomi_json.length > 0 ? selected.kunyomi_json.join("、") : "—"}
              </p>
            </div>
          </div>

          {selected.mnemonic_id && (
            <div className="rounded-xl border border-amber-200/70 bg-amber-50/70 p-3 text-xs leading-relaxed text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
              <strong>Tips Mengingat:</strong> {selected.mnemonic_id}
            </div>
          )}

          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-zinc-400">
              Kata Majemuk (Jukugo)
            </p>
            <div className="space-y-2">
              {selected.compounds_json.map((c, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between rounded-xl border border-zinc-100 px-3 py-2 dark:border-zinc-800"
                >
                  <div>
                    <span className="font-jp font-bold text-zinc-900 dark:text-white">
                      {c.word}
                    </span>{" "}
                    <span className="font-jp text-xs text-zinc-500">({c.reading})</span>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400">{c.meaning}</p>
                  </div>
                  <button
                    onClick={() => speakJapanese(c.word)}
                    className="rounded-lg p-1.5 text-indigo-600 hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-950"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Drawing Pad */}
        <div className="flex flex-col items-center justify-between rounded-2xl border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/50">
          <div className="flex w-full items-center justify-between">
            <span className="text-xs font-bold text-zinc-600 dark:text-zinc-300">
              Kanvas Latihan Menulis
            </span>
            <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-zinc-600 ring-1 ring-zinc-200 dark:bg-zinc-900 dark:text-zinc-300 dark:ring-zinc-700">
              Goresan: {strokeCountDrawn} / {selected.stroke_count}
            </span>
          </div>

          <div className="relative my-3 aspect-square w-full max-w-[260px] overflow-hidden rounded-2xl border-2 border-dashed border-zinc-300 bg-white shadow-inner dark:border-zinc-700">
            {/* Crosshair Grid */}
            <div className="pointer-events-none absolute inset-0">
              <div className="absolute top-1/2 left-0 h-px w-full border-t border-dashed border-zinc-200" />
              <div className="absolute top-0 left-1/2 h-full w-px border-l border-dashed border-zinc-200" />
            </div>

            {/* Ghost Kanji Guide */}
            {showGuide && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center select-none">
                <span className="font-jp text-[180px] leading-none font-normal text-zinc-200/80">
                  {selected.character}
                </span>
              </div>
            )}

            <canvas
              ref={canvasRef}
              width={260}
              height={260}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
              className="relative z-10 h-full w-full touch-none cursor-crosshair"
            />
          </div>

          <div className="flex w-full items-center justify-center gap-2">
            <button
              onClick={() => setShowGuide(!showGuide)}
              className="flex items-center gap-1 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
            >
              {showGuide ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              {showGuide ? "Sembunyi" : "Panduan"}
            </button>
            <button
              onClick={undoStroke}
              className="flex items-center gap-1 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
            >
              <Undo2 className="h-3.5 w-3.5" /> Undo
            </button>
            <button
              onClick={clearCanvas}
              className="flex items-center gap-1 rounded-xl bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-700"
            >
              <Eraser className="h-3.5 w-3.5" /> Hapus
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
