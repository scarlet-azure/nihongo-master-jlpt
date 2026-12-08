"use client";

import { Award, Download, Share2, Smartphone } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useApp } from "@/components/Providers";
import type { JlptLevel } from "@/types/jlpt";

export interface CertificateScoreData {
  jlpt_level: JlptLevel;
  score_goi: number;
  score_bunpou: number;
  score_dokkai: number;
  score_choukai: number;
  total_scaled_score: number;
  passing_threshold: number;
  passed: boolean;
  dateLabel?: string;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function renderCertificateCanvas(
  canvas: HTMLCanvasElement,
  data: CertificateScoreData,
  learnerName: string,
  layout: "landscape" | "story"
) {
  const isStory = layout === "story";
  const W = isStory ? 1080 : 1200;
  const H = isStory ? 1350 : 630;
  canvas.width = W;
  canvas.height = H;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // 1. Background gradient (Sumi-Indigo Japanese aesthetic)
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#0f172a");
  bg.addColorStop(0.55, "#1e1b4b");
  bg.addColorStop(1, "#0f172a");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Decorative glowing circles
  const glow1 = ctx.createRadialGradient(W * 0.85, H * 0.15, 10, W * 0.85, H * 0.15, 360);
  glow1.addColorStop(0, "rgba(220, 38, 38, 0.24)");
  glow1.addColorStop(1, "rgba(220, 38, 38, 0)");
  ctx.fillStyle = glow1;
  ctx.fillRect(0, 0, W, H);

  const glow2 = ctx.createRadialGradient(W * 0.15, H * 0.88, 10, W * 0.15, H * 0.88, 340);
  glow2.addColorStop(0, "rgba(99, 102, 241, 0.22)");
  glow2.addColorStop(1, "rgba(99, 102, 241, 0)");
  ctx.fillStyle = glow2;
  ctx.fillRect(0, 0, W, H);

  // 2. Gold Double Border Frame
  const pad = isStory ? 44 : 28;
  ctx.strokeStyle = "rgba(251, 191, 36, 0.55)";
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, pad, pad, W - pad * 2, H - pad * 2, 28);
  ctx.stroke();

  ctx.strokeStyle = "rgba(251, 191, 36, 0.22)";
  ctx.lineWidth = 1.5;
  drawRoundedRect(ctx, pad + 12, pad + 12, W - (pad + 12) * 2, H - (pad + 12) * 2, 20);
  ctx.stroke();

  // 3. Brand Header
  const topY = isStory ? 115 : 88;
  ctx.fillStyle = "#dc2626";
  drawRoundedRect(ctx, pad + 42, topY - 34, 48, 48, 12);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 28px 'Noto Sans JP', sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("日", pad + 66, topY);

  ctx.textAlign = "left";
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 26px system-ui, -apple-system, sans-serif";
  ctx.fillText("NihongoMaster", pad + 104, topY - 8);
  ctx.fillStyle = "#a5b4fc";
  ctx.font = "600 15px system-ui, -apple-system, sans-serif";
  ctx.fillText("belajarjepang.id  •  Simulasi Resmi JLPT Indonesia", pad + 104, topY + 14);

  // Level Pill Top Right
  ctx.fillStyle = "rgba(255,255,255,0.12)";
  drawRoundedRect(ctx, W - pad - 205, topY - 32, 165, 44, 22);
  ctx.fill();
  ctx.fillStyle = "#fde68a";
  ctx.font = "800 19px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(`JLPT ${data.jlpt_level}`, W - pad - 122, topY - 3);

  // 4. Certificate Title & Learner Name
  const nameBlockY = isStory ? 260 : 182;
  ctx.textAlign = "center";
  ctx.fillStyle = "#cbd5e1";
  ctx.font = "700 15px system-ui, sans-serif";
  ctx.fillText("SERTIFIKAT PREDIKSI SKOR TRYOUT JLPT", W / 2, nameBlockY);

  const safeName = (learnerName.trim() || "Pejuang JLPT").slice(0, 32);
  ctx.fillStyle = "#ffffff";
  ctx.font = isStory ? "800 48px system-ui, sans-serif" : "800 42px system-ui, sans-serif";
  ctx.fillText(safeName, W / 2, nameBlockY + (isStory ? 66 : 54));

  // Status Pill
  const pillW = data.passed ? 320 : 350;
  const pillY = nameBlockY + (isStory ? 96 : 74);
  ctx.fillStyle = data.passed ? "rgba(16, 185, 129, 0.22)" : "rgba(245, 158, 11, 0.22)";
  drawRoundedRect(ctx, W / 2 - pillW / 2, pillY, pillW, 40, 20);
  ctx.fill();
  ctx.strokeStyle = data.passed ? "#34d399" : "#fbbf24";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = data.passed ? "#6ee7b7" : "#fde68a";
  ctx.font = "800 16px system-ui, sans-serif";
  ctx.fillText(
    data.passed ? "✓ LULUS SIMULASI (合格)" : "⚡ TERUS BERLATIH (挑戦中)",
    W / 2,
    pillY + 26
  );

  // 5. Big Scaled Score + Hanko Stamp
  const scoreY = isStory ? 540 : 366;
  ctx.fillStyle = "#ffffff";
  ctx.font = isStory ? "900 128px system-ui, sans-serif" : "900 96px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(`${data.total_scaled_score}`, W / 2 - (isStory ? 45 : 35), scoreY);

  ctx.fillStyle = "#94a3b8";
  ctx.font = isStory ? "700 42px system-ui, sans-serif" : "700 32px system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("/ 180", W / 2 + (isStory ? 72 : 58), scoreY - 8);

  ctx.textAlign = "center";
  ctx.fillStyle = "#94a3b8";
  ctx.font = "600 16px system-ui, sans-serif";
  ctx.fillText(
    `Ambang batas kelulusan JLPT ${data.jlpt_level}: ${data.passing_threshold} / 180`,
    W / 2,
    scoreY + 34
  );

  // Red Japanese Hanko Stamp
  const stampX = isStory ? W - 180 : W - 155;
  const stampY = isStory ? 490 : 320;
  ctx.save();
  ctx.translate(stampX, stampY);
  ctx.rotate(-0.14);
  ctx.strokeStyle = data.passed ? "#ef4444" : "#f59e0b";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(0, 0, isStory ? 62 : 52, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, isStory ? 54 : 45, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = data.passed ? "#ef4444" : "#f59e0b";
  ctx.font = isStory ? "900 36px 'Noto Sans JP', serif" : "900 30px 'Noto Sans JP', serif";
  ctx.textAlign = "center";
  ctx.fillText(data.passed ? "合格" : "挑戦", 0, 12);
  ctx.restore();

  // 6. 4 Section Breakdown Cards
  const sections = [
    { label: "Goi (Kosakata)", val: data.score_goi, max: 40, color: "#38bdf8" },
    { label: "Bunpou (Tata Bahasa)", val: data.score_bunpou, max: 40, color: "#818cf8" },
    { label: "Dokkai (Bacaan)", val: data.score_dokkai, max: 40, color: "#34d399" },
    { label: "Choukai (Mendengar)", val: data.score_choukai, max: 60, color: "#fb7185" },
  ];

  if (isStory) {
    // 2x2 grid for vertical story
    const cardW = 420;
    const cardH = 140;
    const gap = 28;
    const startX = (W - (cardW * 2 + gap)) / 2;
    const startY = 670;
    sections.forEach((sec, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = startX + col * (cardW + gap);
      const y = startY + row * (cardH + gap);

      ctx.fillStyle = "rgba(255,255,255,0.08)";
      drawRoundedRect(ctx, x, y, cardW, cardH, 20);
      ctx.fill();

      ctx.textAlign = "left";
      ctx.fillStyle = "#cbd5e1";
      ctx.font = "700 18px system-ui, sans-serif";
      ctx.fillText(sec.label, x + 24, y + 40);

      ctx.fillStyle = "#ffffff";
      ctx.font = "900 38px system-ui, sans-serif";
      ctx.fillText(`${sec.val}`, x + 24, y + 88);
      ctx.fillStyle = "#94a3b8";
      ctx.font = "600 20px system-ui, sans-serif";
      ctx.fillText(`/ ${sec.max}`, x + 90, y + 88);

      // Progress bar
      ctx.fillStyle = "rgba(255,255,255,0.14)";
      drawRoundedRect(ctx, x + 24, y + 108, cardW - 48, 12, 6);
      ctx.fill();
      ctx.fillStyle = sec.color;
      const pct = Math.max(0.04, Math.min(1, sec.val / sec.max));
      drawRoundedRect(ctx, x + 24, y + 108, (cardW - 48) * pct, 12, 6);
      ctx.fill();
    });
  } else {
    // 4-column strip for landscape
    const cardW = 248;
    const cardH = 104;
    const gap = 18;
    const startX = (W - (cardW * 4 + gap * 3)) / 2;
    const startY = 434;
    sections.forEach((sec, idx) => {
      const x = startX + idx * (cardW + gap);
      ctx.fillStyle = "rgba(255,255,255,0.08)";
      drawRoundedRect(ctx, x, startY, cardW, cardH, 16);
      ctx.fill();

      ctx.textAlign = "left";
      ctx.fillStyle = "#cbd5e1";
      ctx.font = "700 13px system-ui, sans-serif";
      ctx.fillText(sec.label, x + 18, startY + 28);

      ctx.fillStyle = "#ffffff";
      ctx.font = "900 30px system-ui, sans-serif";
      ctx.fillText(`${sec.val}`, x + 18, startY + 66);
      ctx.fillStyle = "#94a3b8";
      ctx.font = "600 16px system-ui, sans-serif";
      ctx.fillText(`/ ${sec.max}`, x + 66, startY + 66);

      ctx.fillStyle = "rgba(255,255,255,0.14)";
      drawRoundedRect(ctx, x + 18, startY + 80, cardW - 36, 9, 4.5);
      ctx.fill();
      ctx.fillStyle = sec.color;
      const pct = Math.max(0.04, Math.min(1, sec.val / sec.max));
      drawRoundedRect(ctx, x + 18, startY + 80, (cardW - 36) * pct, 9, 4.5);
      ctx.fill();
    });
  }

  // 7. Footer Branding + Date
  const footerY = isStory ? H - 115 : H - 56;
  const dateStr =
    data.dateLabel ||
    new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });

  ctx.textAlign = "left";
  ctx.fillStyle = "#94a3b8";
  ctx.font = "600 15px system-ui, sans-serif";
  ctx.fillText(`Tanggal Ujian: ${dateStr}`, pad + 42, footerY);

  ctx.textAlign = "right";
  ctx.fillStyle = "#fde68a";
  ctx.font = "700 16px system-ui, sans-serif";
  ctx.fillText("Coba Tryout Gratis di https://belajarjepang.id/tryout", W - pad - 42, footerY);
}

export function TryoutCertificate({ data }: { data: CertificateScoreData }) {
  const { user } = useApp();
  const [learnerName, setLearnerName] = useState(user?.name || "Pejuang JLPT");
  const [previewLayout, setPreviewLayout] = useState<"landscape" | "story">("landscape");
  const [shareMsg, setShareMsg] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (user?.name) setLearnerName(user.name);
  }, [user?.name]);

  useEffect(() => {
    if (!canvasRef.current) return;
    renderCertificateCanvas(canvasRef.current, data, learnerName, previewLayout);
  }, [data, learnerName, previewLayout]);

  const downloadPng = (layout: "landscape" | "story") => {
    const offscreen = document.createElement("canvas");
    renderCertificateCanvas(offscreen, data, learnerName, layout);
    const url = offscreen.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = `sertifikat-jlpt-${data.jlpt_level.toLowerCase()}-${data.total_scaled_score}-${layout}.png`;
    a.click();
    setShareMsg(`Sertifikat PNG (${layout === "story" ? "IG Story/WA Status" : "Landscape"}) berhasil diunduh!`);
  };

  const shareToWhatsApp = () => {
    const statusText = data.passed ? "LULUS (合格) 🎉" : "Sedang berjuang 🔥";
    const text = `Hasil Simulasi Tryout JLPT ${data.jlpt_level} saya di NihongoMaster (belajarjepang.id):\n\nSkor: ${data.total_scaled_score} / 180 — ${statusText}\n• Goi: ${data.score_goi}/40\n• Bunpou: ${data.score_bunpou}/40\n• Dokkai: ${data.score_dokkai}/40\n• Choukai: ${data.score_choukai}/60\n\nCoba tes level & tryout JLPT gratis di sini: https://belajarjepang.id/tryout`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  };

  const handleNativeShare = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
      if (blob && navigator.share && navigator.canShare) {
        const file = new File([blob], `sertifikat-jlpt-${data.jlpt_level}.png`, {
          type: "image/png",
        });
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: `Sertifikat Tryout JLPT ${data.jlpt_level} — belajarjepang.id`,
            text: `Skor Simulasi Tryout JLPT ${data.jlpt_level} saya: ${data.total_scaled_score}/180!`,
            files: [file],
          });
          return;
        }
      }
      shareToWhatsApp();
    } catch {
      // user cancelled share dialog
    }
  };

  return (
    <div className="space-y-4 rounded-3xl border border-amber-200/80 bg-white p-5 shadow-xs sm:p-6 dark:border-amber-900/50 dark:bg-zinc-900">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="rounded-xl bg-amber-100 p-2 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
            <Award className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-zinc-900 dark:text-white">
              Kartu Sertifikat Hasil Tryout (PNG)
            </h3>
            <p className="text-xs text-zinc-500">
              Unduh atau bagikan pencapaian JLPT {data.jlpt_level} kamu ke WhatsApp Status, IG Story, atau TikTok!
            </p>
          </div>
        </div>

        <div className="inline-flex rounded-xl bg-zinc-100 p-0.5 dark:bg-zinc-800">
          <button
            type="button"
            onClick={() => setPreviewLayout("landscape")}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              previewLayout === "landscape"
                ? "bg-white text-indigo-600 shadow-2xs dark:bg-zinc-900 dark:text-indigo-400"
                : "text-zinc-500"
            }`}
          >
            Landscape
          </button>
          <button
            type="button"
            onClick={() => setPreviewLayout("story")}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              previewLayout === "story"
                ? "bg-white text-indigo-600 shadow-2xs dark:bg-zinc-900 dark:text-indigo-400"
                : "text-zinc-500"
            }`}
          >
            IG Story / WA
          </button>
        </div>
      </div>

      {/* Inline Name Customization */}
      <div className="flex flex-wrap items-center gap-2">
        <label className="text-xs font-bold text-zinc-600 dark:text-zinc-300">
          Nama di Sertifikat:
        </label>
        <input
          value={learnerName}
          onChange={(e) => setLearnerName(e.target.value)}
          maxLength={32}
          placeholder="Tulis namamu..."
          className="flex-1 min-w-[180px] rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs font-semibold outline-none focus:border-indigo-500 dark:border-zinc-700 dark:bg-zinc-800"
        />
      </div>

      {/* Live Canvas Preview */}
      <div className="flex justify-center overflow-hidden rounded-2xl border border-zinc-200 bg-slate-950 p-2 dark:border-zinc-800">
        <canvas
          ref={canvasRef}
          className={`h-auto rounded-xl shadow-lg ${
            previewLayout === "story" ? "max-h-[420px] w-auto" : "w-full max-w-2xl"
          }`}
        />
      </div>

      {shareMsg && (
        <p className="text-center text-xs font-semibold text-emerald-600 dark:text-emerald-400">
          ✓ {shareMsg}
        </p>
      )}

      {/* Download & Share Buttons */}
      <div className="grid gap-2.5 sm:grid-cols-3">
        <button
          type="button"
          onClick={() => downloadPng("landscape")}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-indigo-700"
        >
          <Download className="h-4 w-4" /> Download PNG (Feed)
        </button>

        <button
          type="button"
          onClick={() => downloadPng("story")}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-slate-800 dark:bg-white dark:text-zinc-900"
        >
          <Smartphone className="h-4 w-4" /> Download Story (4:5)
        </button>

        <button
          type="button"
          onClick={handleNativeShare}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
        >
          <Share2 className="h-4 w-4" /> Bagikan / WhatsApp
        </button>
      </div>
    </div>
  );
}
