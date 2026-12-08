import type { JlptLevel } from "@/types/jlpt";

export interface StudyPlanConfig {
  targetLevel: JlptLevel;
  examDateIso: string; // YYYY-MM-DD
  minutesPerDay: number;
}

export interface DailyTask {
  id: string;
  title: string;
  subtitle: string;
  minutes: number;
  href: string;
}

export interface RoadmapPhase {
  phase: number;
  title: string;
  weeksLabel: string;
  focus: string;
}

export const RECOMMENDED_HOURS: Record<JlptLevel, number> = {
  N5: 150,
  N4: 300,
  N3: 450,
  N2: 600,
  N1: 900,
};

function firstSundayOfMonth(year: number, monthZeroBased: number): Date {
  const d = new Date(year, monthZeroBased, 1);
  const offset = (7 - d.getDay()) % 7;
  d.setDate(1 + offset);
  return d;
}

function toIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/**
 * Returns the next two upcoming official JLPT sessions (First Sunday of July & December).
 */
export function getUpcomingJlptDates(now = new Date()): { label: string; iso: string }[] {
  const candidates: Date[] = [];
  const y = now.getFullYear();
  for (const yr of [y, y + 1]) {
    candidates.push(firstSundayOfMonth(yr, 6)); // July
    candidates.push(firstSundayOfMonth(yr, 11)); // December
  }
  const todayMid = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const upcoming = candidates.filter((d) => d.getTime() > todayMid).slice(0, 2);

  return upcoming.map((d) => {
    const monthName = d.getMonth() === 6 ? "Juli" : "Desember";
    return {
      label: `JLPT ${monthName} ${d.getFullYear()} (${d.getDate()} ${monthName})`,
      iso: toIsoDate(d),
    };
  });
}

export function calculateDaysLeft(examDateIso: string, now = new Date()): number {
  const target = new Date(`${examDateIso}T00:00:00`);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diff = Math.ceil((target.getTime() - today.getTime()) / 86400000);
  return Math.max(0, diff);
}

export function generateStudyPlan(config: StudyPlanConfig, now = new Date()) {
  const daysLeft = calculateDaysLeft(config.examDateIso, now);
  const weeksLeft = Math.max(1, Math.ceil(daysLeft / 7));
  const totalPlannedHours = Math.round((daysLeft * config.minutesPerDay) / 60);
  const targetHours = RECOMMENDED_HOURS[config.targetLevel];
  const coveragePct = Math.min(100, Math.round((totalPlannedHours / targetHours) * 100));

  let readinessStatus: "nyaman" | "ontrack" | "intensif" = "ontrack";
  let readinessAdvice =
    "Ritme belajarmu sudah pas! Jaga konsistensi FSRS harian agar materi tidak mudah lupa.";
  if (coveragePct >= 90) {
    readinessStatus = "nyaman";
    readinessAdvice =
      "Waktu persiapanmu sangat ideal! Fokus pada pemahaman mendalam, Dokkai, dan simulasi Tryout rutin.";
  } else if (coveragePct < 55) {
    readinessStatus = "intensif";
    readinessAdvice = `Target jam JLPT ${config.targetLevel} (±${targetHours} jam) cukup padat untuk ${daysLeft} hari. Pertimbangkan tambah ke ${Math.min(120, config.minutesPerDay + 30)} menit/hari atau fokus ke materi inti.`;
  }

  const mins = config.minutesPerDay;
  const vocabCount = mins >= 60 ? 20 : mins >= 45 ? 15 : mins >= 30 ? 10 : 6;
  const fsrsCount = mins >= 60 ? 30 : mins >= 45 ? 25 : mins >= 30 ? 15 : 10;

  const dailyTasks: DailyTask[] = [
    {
      id: "task-fsrs",
      title: `Review ${fsrsCount} Kartu FSRS Spaced Repetition`,
      subtitle: "Jaga retensi hafalan di atas 90% sebelum belajar materi baru",
      minutes: Math.max(5, Math.round(mins * 0.28)),
      href: "/",
    },
    {
      id: "task-vocab",
      title: `Pelajari ${vocabCount} Kosakata & Kanji JLPT ${config.targetLevel}`,
      subtitle: "Gunakan Flashcard 3D dan Kanvas Menulis Kanji",
      minutes: Math.max(5, Math.round(mins * 0.25)),
      href: "/",
    },
    {
      id: "task-drill",
      title:
        config.targetLevel === "N5"
          ? "Latihan Konjugasi (ます・て・ない) atau Kana"
          : "Drill Konjugasi (Katsuyou) & Pola Bunpou",
      subtitle: "Target minimal 10 jawaban benar beruntun (streak)",
      minutes: Math.max(5, Math.round(mins * 0.22)),
      href: "/katsuyou",
    },
    {
      id: "task-read-speak",
      title: "1 Artikel Ruang Baca Dokkai + 3 Kalimat Shadowing",
      subtitle: "Simpan kata baru dari bacaan langsung ke FSRS & latih pelafalan",
      minutes: Math.max(5, Math.round(mins * 0.25)),
      href: "/dokkai",
    },
  ];

  const p1 = Math.max(1, Math.round(weeksLeft * 0.3));
  const p2 = Math.max(1, Math.round(weeksLeft * 0.3));
  const p3 = Math.max(1, Math.round(weeksLeft * 0.25));
  const p4 = Math.max(1, weeksLeft - p1 - p2 - p3);

  const roadmap: RoadmapPhase[] = [
    {
      phase: 1,
      title: `Fase Fondasi JLPT ${config.targetLevel}`,
      weeksLabel: `Minggu 1 – ${p1}`,
      focus: "Kuasai kosakata inti, Kana/Kanji dasar, dan bangun kebiasaan review FSRS harian.",
    },
    {
      phase: 2,
      title: "Penguatan Tata Bahasa & Konjugasi",
      weeksLabel: `Minggu ${p1 + 1} – ${p1 + p2}`,
      focus: "Tuntaskan pola Bunpou, drill Katsuyou, dan koreksi kalimat lewat AI Sensei.",
    },
    {
      phase: 3,
      title: "Intensif Dokkai, Choukai & Shadowing",
      weeksLabel: `Minggu ${p1 + p2 + 1} – ${p1 + p2 + p3}`,
      focus: "Latih kecepatan baca artikel Dokkai dan telinga Choukai dengan kecepatan 1.0x–1.25x.",
    },
    {
      phase: 4,
      title: "Simulasi Tryout & Evaluasi Skor 0–180",
      weeksLabel: `${p4} Minggu Terakhir`,
      focus: "Kerjakan Full Tryout rutin minimal 2x/minggu hingga konsisten melampaui batas lulus!",
    },
  ];

  return {
    daysLeft,
    weeksLeft,
    totalPlannedHours,
    targetHours,
    coveragePct,
    readinessStatus,
    readinessAdvice,
    dailyTasks,
    roadmap,
  };
}
