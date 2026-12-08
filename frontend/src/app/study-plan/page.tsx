"use client";

import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Circle,
  Clock,
  Flame,
  Sparkles,
  Target,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { useApp } from "@/components/Providers";
import {
  generateStudyPlan,
  getUpcomingJlptDates,
  type StudyPlanConfig,
} from "@/lib/studyPlan";
import { JLPT_LEVELS, type JlptLevel } from "@/types/jlpt";

const PLAN_STORAGE_KEY = "nihongomaster_study_plan_v1";
const CHECKLIST_STORAGE_KEY = "nihongomaster_daily_checklist_v1";

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export default function StudyPlanPage() {
  const { updateProgress } = useApp();
  const upcoming = useMemo(() => getUpcomingJlptDates(), []);

  const [config, setConfig] = useState<StudyPlanConfig>({
    targetLevel: "N4",
    examDateIso: upcoming[0]?.iso || "2027-07-04",
    minutesPerDay: 30,
  });
  const [checkedIds, setCheckedIds] = useState<string[]>([]);
  const [bonusClaimed, setBonusClaimed] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(PLAN_STORAGE_KEY);
      if (saved) setConfig(JSON.parse(saved) as StudyPlanConfig);
      const rawCheck = window.localStorage.getItem(CHECKLIST_STORAGE_KEY);
      if (rawCheck) {
        const parsed = JSON.parse(rawCheck) as { date: string; ids: string[]; claimed?: boolean };
        if (parsed.date === todayKey()) {
          setCheckedIds(parsed.ids || []);
          setBonusClaimed(!!parsed.claimed);
        }
      }
    } catch {
      // ignore invalid storage
    }
  }, []);

  const saveConfig = (next: StudyPlanConfig) => {
    setConfig(next);
    window.localStorage.setItem(PLAN_STORAGE_KEY, JSON.stringify(next));
  };

  const plan = useMemo(() => generateStudyPlan(config), [config]);

  const toggleTask = (id: string) => {
    setCheckedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      const allDone = plan.dailyTasks.every((t) => next.includes(t.id));
      let claimed = bonusClaimed;
      if (allDone && !bonusClaimed) {
        claimed = true;
        setBonusClaimed(true);
        updateProgress((p) => ({
          ...p,
          xp: p.xp + 25,
          dailyReviewed: p.dailyReviewed + 5,
        }));
      }
      window.localStorage.setItem(
        CHECKLIST_STORAGE_KEY,
        JSON.stringify({ date: todayKey(), ids: next, claimed })
      );
      return next;
    });
  };

  const completedPct = Math.round((checkedIds.length / plan.dailyTasks.length) * 100);

  return (
    <div className="min-h-screen pb-24 md:pb-16">
      <Navbar />

      <main className="mx-auto max-w-5xl space-y-6 px-4 pt-6 sm:px-6 sm:pt-8">
        {/* Countdown Hero Banner */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-950 via-slate-900 to-indigo-950 p-6 text-white shadow-lg sm:p-8">
          <div className="pointer-events-none absolute -top-20 -right-20 h-64 w-64 rounded-full bg-amber-500/20 blur-3xl" />
          <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-amber-300">
                <CalendarDays className="h-3.5 w-3.5" /> JLPT Exam Countdown &amp; Study Plan
              </span>
              <h1 className="mt-3 text-2xl font-black sm:text-3xl">
                Target Lulus JLPT {config.targetLevel}
              </h1>
              <p className="mt-1.5 max-w-xl text-xs leading-relaxed text-indigo-100/80 sm:text-sm">
                {plan.readinessAdvice}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-4 rounded-2xl bg-white/10 px-6 py-4 backdrop-blur-xs">
              <div className="text-center">
                <p className="text-4xl font-black text-amber-300 sm:text-5xl">
                  {plan.daysLeft}
                </p>
                <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-200">
                  Hari Lagi
                </p>
              </div>
              <div className="h-12 w-px bg-white/20" />
              <div className="text-xs space-y-1">
                <p className="font-bold text-white">
                  Est. {plan.totalPlannedHours} / {plan.targetHours} jam
                </p>
                <p className="text-indigo-200">
                  {config.minutesPerDay} menit / hari ({plan.weeksLeft} mgg)
                </p>
                <span
                  className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                    plan.readinessStatus === "nyaman"
                      ? "bg-emerald-500/30 text-emerald-200"
                      : plan.readinessStatus === "ontrack"
                        ? "bg-sky-500/30 text-sky-200"
                        : "bg-amber-500/30 text-amber-200"
                  }`}
                >
                  {plan.readinessStatus === "nyaman"
                    ? "✓ Sangat Ideal"
                    : plan.readinessStatus === "ontrack"
                      ? "⚡ On Track"
                      : "🔥 Mode Intensif"}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Configuration Controls */}
        <section className="grid gap-4 rounded-3xl border border-zinc-200 bg-white p-5 shadow-xs md:grid-cols-3 dark:border-zinc-800 dark:bg-zinc-900">
          <div>
            <label className="mb-1.5 block text-xs font-bold text-zinc-600 dark:text-zinc-300">
              1. Target Level JLPT
            </label>
            <div className="grid grid-cols-5 gap-1.5">
              {JLPT_LEVELS.map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => saveConfig({ ...config, targetLevel: lvl as JlptLevel })}
                  className={`rounded-xl py-2 text-xs font-black transition ${
                    config.targetLevel === lvl
                      ? "bg-indigo-600 text-white"
                      : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300"
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-zinc-600 dark:text-zinc-300">
              2. Tanggal Ujian JLPT
            </label>
            <input
              type="date"
              value={config.examDateIso}
              onChange={(e) => saveConfig({ ...config, examDateIso: e.target.value })}
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs font-semibold outline-none focus:border-indigo-500 dark:border-zinc-700 dark:bg-zinc-800"
            />
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {upcoming.map((u) => (
                <button
                  key={u.iso}
                  type="button"
                  onClick={() => saveConfig({ ...config, examDateIso: u.iso })}
                  className="rounded-lg bg-indigo-50 px-2 py-1 text-[10px] font-bold text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:text-indigo-300"
                >
                  {u.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-zinc-600 dark:text-zinc-300">
              3. Waktu Luang per Hari
            </label>
            <div className="grid grid-cols-4 gap-1.5">
              {[15, 30, 45, 60].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => saveConfig({ ...config, minutesPerDay: m })}
                  className={`rounded-xl py-2 text-xs font-bold transition ${
                    config.minutesPerDay === m
                      ? "bg-indigo-600 text-white"
                      : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300"
                  }`}
                >
                  {m}m
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Daily Mission Checklist + 4-Phase Roadmap */}
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Daily Checklist */}
          <section className="space-y-4 rounded-3xl border border-zinc-200 bg-white p-6 shadow-xs lg:col-span-7 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="flex items-center gap-2 text-base font-extrabold text-zinc-900 dark:text-white">
                  <Target className="h-5 w-5 text-red-600" /> Misi Belajar Hari Ini
                </h2>
                <p className="text-xs text-zinc-500">
                  Selesaikan semua misi harian untuk bonus <strong>+25 XP</strong>!
                </p>
              </div>
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-black text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                {completedPct}%
              </span>
            </div>

            <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all"
                style={{ width: `${completedPct}%` }}
              />
            </div>

            <div className="space-y-2.5">
              {plan.dailyTasks.map((t) => {
                const done = checkedIds.includes(t.id);
                return (
                  <div
                    key={t.id}
                    className={`flex items-start justify-between gap-3 rounded-2xl border p-4 transition ${
                      done
                        ? "border-emerald-200 bg-emerald-50/50 dark:border-emerald-900/60 dark:bg-emerald-950/20"
                        : "border-zinc-200 bg-zinc-50/70 dark:border-zinc-800 dark:bg-zinc-800/40"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleTask(t.id)}
                      className="flex flex-1 items-start gap-3 text-left"
                    >
                      {done ? (
                        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                      ) : (
                        <Circle className="mt-0.5 h-5 w-5 shrink-0 text-zinc-400" />
                      )}
                      <div>
                        <p
                          className={`text-sm font-bold ${
                            done
                              ? "text-emerald-800 line-through dark:text-emerald-300"
                              : "text-zinc-900 dark:text-white"
                          }`}
                        >
                          {t.title}
                        </p>
                        <p className="mt-0.5 text-xs text-zinc-500">{t.subtitle}</p>
                        <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
                          <Clock className="h-3 w-3" /> ±{t.minutes} menit
                        </p>
                      </div>
                    </button>

                    <Link
                      href={t.href}
                      className="shrink-0 rounded-xl bg-white px-3 py-2 text-xs font-bold text-indigo-600 shadow-2xs ring-1 ring-zinc-200 hover:bg-indigo-50 dark:bg-zinc-900 dark:text-indigo-300 dark:ring-zinc-700"
                    >
                      Mulai <ArrowRight className="inline h-3.5 w-3.5" />
                    </Link>
                  </div>
                );
              })}
            </div>

            {bonusClaimed && (
              <div className="flex items-center justify-center gap-2 rounded-2xl bg-emerald-100 p-3 text-xs font-extrabold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                <Sparkles className="h-4 w-4" /> Semua misi hari ini tuntas! Bonus +25 XP telah ditambahkan!
              </div>
            )}
          </section>

          {/* 4-Phase Roadmap */}
          <section className="space-y-4 rounded-3xl border border-zinc-200 bg-white p-6 shadow-xs lg:col-span-5 dark:border-zinc-800 dark:bg-zinc-900">
            <h2 className="flex items-center gap-2 text-base font-extrabold text-zinc-900 dark:text-white">
              <Flame className="h-5 w-5 text-amber-500" /> Peta Jalan Menuju Ujian
            </h2>
            <div className="space-y-3">
              {plan.roadmap.map((r) => (
                <div
                  key={r.phase}
                  className="rounded-2xl border border-zinc-100 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-800/50"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-lg bg-indigo-600 px-2 py-0.5 text-[10px] font-black text-white">
                      FASE {r.phase}
                    </span>
                    <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400">
                      {r.weeksLabel}
                    </span>
                  </div>
                  <h3 className="mt-2 text-sm font-extrabold text-zinc-900 dark:text-white">
                    {r.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {r.focus}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
