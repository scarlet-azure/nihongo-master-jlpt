import { Building2, Check, Crown, Sparkles } from "lucide-react";
import { Navbar } from "@/components/Navbar";

const PLANS = [
  {
    name: "Gratis",
    price: "Rp 0",
    period: "selamanya",
    desc: "Cocok untuk pemula yang baru mulai mengenal Hiragana, Katakana, dan dasar JLPT N5.",
    highlight: false,
    features: [
      "Akses penuh materi dasar JLPT N5",
      "Flashcard 3D & Kanvas Menulis Kanji",
      "Tes Level JLPT Gratis (5 Menit)",
      "2 Kuis harian & audio Web Speech",
    ],
    cta: "Sedang Aktif",
  },
  {
    name: "Pro Persiapan Ujian",
    price: "Rp 49.000",
    period: "/ bulan (atau Rp 199.000 / 6 bln)",
    desc: "Paket terlaris untuk pejuang JLPT N4–N1, Tokutei Ginou, dan pemburu beasiswa MEXT.",
    highlight: true,
    features: [
      "Akses penuh seluruh materi JLPT N5 – N1",
      "FSRS Spaced Repetition tak terbatas",
      "Simulasi Tryout JLPT (Skala 0–180) unlimited",
      "Audio Choukai kualitas native & transkrip penuh",
      "Pembayaran mudah via QRIS, VA, GoPay, OVO",
    ],
    cta: "Upgrade ke Pro",
  },
  {
    name: "Institusi LPK & Bimbel",
    price: "Rp 19.000",
    period: "/ siswa / bulan",
    desc: "Dirancang khusus untuk LPK Jepang, sekolah bahasa, dan program magang/Tokutei Ginou.",
    highlight: false,
    features: [
      "Semua fitur Pro untuk seluruh siswa",
      "Dashboard Sensei untuk pantau progres & streak",
      "Laporan nilai Tryout JLPT per kelas (CSV/PDF)",
      "Manajemen batch siswa & dukungan prioritas",
    ],
    cta: "Hubungi Tim B2B",
  },
];

export default function PricingPage() {
  return (
    <div className="min-h-screen pb-24 md:pb-16">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 pt-12 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3.5 py-1 text-xs font-bold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
            <Crown className="h-3.5 w-3.5" /> Investasi Masa Depan ke Jepang
          </span>
          <h1 className="mt-3 text-3xl font-black tracking-tight text-zinc-900 sm:text-4xl dark:text-white">
            Pilih Paket Belajar yang Sesuai Target JLPT-mu
          </h1>
          <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
            Mulai gratis tanpa kartu kredit. Upgrade kapan saja lewat QRIS, Virtual Account, atau e-Wallet lokal.
          </p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {PLANS.map((plan) => (
            <div
              key={plan.name}
              className={`relative flex flex-col justify-between rounded-3xl border p-7 ${
                plan.highlight
                  ? "border-indigo-600 bg-gradient-to-b from-indigo-950 to-slate-900 text-white shadow-xl"
                  : "border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900"
              }`}
            >
              {plan.highlight && (
                <span className="absolute -top-3 right-6 inline-flex items-center gap-1 rounded-full bg-red-600 px-3 py-1 text-[11px] font-bold text-white shadow-xs">
                  <Sparkles className="h-3 w-3" /> Paling Populer
                </span>
              )}

              <div>
                <h2 className="text-lg font-extrabold">{plan.name}</h2>
                <div className="mt-3 flex items-baseline gap-1.5">
                  <span className="text-3xl font-black">{plan.price}</span>
                  <span
                    className={`text-xs ${plan.highlight ? "text-indigo-200" : "text-zinc-500"}`}
                  >
                    {plan.period}
                  </span>
                </div>
                <p
                  className={`mt-3 text-xs leading-relaxed ${
                    plan.highlight ? "text-indigo-100/80" : "text-zinc-600 dark:text-zinc-400"
                  }`}
                >
                  {plan.desc}
                </p>

                <ul className="mt-6 space-y-3 text-sm">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5">
                      <Check
                        className={`mt-0.5 h-4 w-4 shrink-0 ${
                          plan.highlight ? "text-emerald-400" : "text-indigo-600"
                        }`}
                      />
                      <span className="text-xs leading-relaxed">{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                className={`mt-8 w-full rounded-2xl py-3 text-sm font-bold transition ${
                  plan.highlight
                    ? "bg-red-600 text-white hover:bg-red-700"
                    : "bg-zinc-100 text-zinc-800 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
                }`}
              >
                {plan.cta}
              </button>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 rounded-3xl border border-zinc-200 bg-white p-6 sm:flex-row dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-center gap-3.5">
            <div className="rounded-2xl bg-indigo-50 p-3 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-300">
              <Building2 className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-zinc-900 dark:text-white">
                Pengelola LPK atau Bimbel Bahasa Jepang?
              </h3>
              <p className="text-xs text-zinc-500">
                Dapatkan demo Dashboard Sensei gratis untuk memantau progres hafalan &amp; tryout siswa secara real-time.
              </p>
            </div>
          </div>
          <span className="rounded-xl bg-zinc-900 px-4 py-2 text-xs font-bold text-white dark:bg-white dark:text-zinc-900">
            lpk@nihongomaster.id
          </span>
        </div>
      </main>
    </div>
  );
}
