"use client";

import { Briefcase, MessageCircle, ShieldAlert, Volume2 } from "lucide-react";
import { useState } from "react";
import { Navbar } from "@/components/Navbar";
import { speakJapanese } from "@/lib/speech";

interface WorkTerm {
  jp: string;
  reading: string;
  romaji: string;
  meaning: string;
  example: string;
}

const SECTORS: Record<string, { label: string; desc: string; terms: WorkTerm[] }> = {
  kaigo: {
    label: "Kaigo (Perawat Lansia)",
    desc: "Kosakata & ungkapan wajib bagi perawat lansia (介護 / Caregiver) di Jepang.",
    terms: [
      {
        jp: "お体の調子はいかがですか",
        reading: "おからだの ちょうしは いかがですか",
        romaji: "Okarada no choushi wa ikaga desu ka",
        meaning: "Bagaimana kondisi tubuh Anda hari ini?",
        example: "おはようございます。お体の調子はいかがですか。",
      },
      {
        jp: "車椅子",
        reading: "くるまいす",
        romaji: "kurumaisu",
        meaning: "Kursi roda",
        example: "車椅子を押しますね。ゆっくり進みます。",
      },
      {
        jp: "入浴介助",
        reading: "にゅうよくかいじょ",
        romaji: "nyuuyoku kaijo",
        meaning: "Pendampingan mandi",
        example: "午後二時から入浴介助を行います。",
      },
      {
        jp: "血圧を測ります",
        reading: "けつあつを はかります",
        romaji: "ketsuatsu o hakarimasu",
        meaning: "Mengukur tekanan darah",
        example: "今から血圧を測りますので、腕を出してください。",
      },
    ],
  },
  manufaktur: {
    label: "Manufaktur & Pabrik",
    desc: "Istilah keselamatan kerja (K3 / 安全), SOP, dan laporan kerja pabrik.",
    terms: [
      {
        jp: "安全第一",
        reading: "あんぜんだいいち",
        romaji: "anzen daiichi",
        meaning: "Utamakan keselamatan kerja",
        example: "今日も安全第一で作業を始めましょう。",
      },
      {
        jp: "報連相",
        reading: "ほうれんそう",
        romaji: "hou-ren-sou",
        meaning: "Lapor (報告), Hubungi (連絡), Konsultasi (相談)",
        example: "異常があれば、すぐに報連相を徹底してください。",
      },
      {
        jp: "検品",
        reading: "けんぴん",
        romaji: "kenpin",
        meaning: "Inspeksi / Pemeriksaan kualitas barang",
        example: "出荷前に製品を丁寧に検品します。",
      },
      {
        jp: "不良品",
        reading: "ふりょうひん",
        romaji: "furyouhin",
        meaning: "Produk cacat / NG",
        example: "不良品が見つかったので、リーダーに報告しました。",
      },
    ],
  },
  restoran: {
    label: "Restoran (Inshokuten)",
    desc: "Ungkapan sopan pelayanan pelanggan (接客) & dapur restoran Jepang.",
    terms: [
      {
        jp: "いらっしゃいませ",
        reading: "いらっしゃいませ",
        romaji: "irasshaimase",
        meaning: "Selamat datang (kepada pelanggan)",
        example: "いらっしゃいませ！何名様でしょうか。",
      },
      {
        jp: "少々お待ちくださいませ",
        reading: "しょうしょう おまちくださいませ",
        romaji: "shoushou omachi kudasaimase",
        meaning: "Mohon tunggu sebentar (sangat sopan)",
        example: "お席をご案内いたしますので、少々お待ちくださいませ。",
      },
      {
        jp: "衛生管理",
        reading: "えいせいかんり",
        romaji: "eisei kanri",
        meaning: "Manajemen kebersihan / higiene makanan",
        example: "調理前の手洗いと衛生管理を徹底します。",
      },
      {
        jp: "お会計",
        reading: "おかいけい",
        romaji: "okaikei",
        meaning: "Pembayaran / Tagihan",
        example: "お会計はレジにて承ります。",
      },
    ],
  },
  pertanian: {
    label: "Pertanian & Konstruksi",
    desc: "Kosakata lapangan untuk sektor pertanian (農業) dan konstruksi (建設).",
    terms: [
      {
        jp: "収穫",
        reading: "しゅうかく",
        romaji: "shuukaku",
        meaning: "Panen",
        example: "朝六時からトマトの収穫作業をします。",
      },
      {
        jp: "足場",
        reading: "あしば",
        romaji: "ashiba",
        meaning: "Perancah / Scaffolding",
        example: "足場の上では必ず安全帯をつけてください。",
      },
      {
        jp: "熱中症対策",
        reading: "ねっちゅうしょうたいさく",
        romaji: "necchuushou taisaku",
        meaning: "Pencegahan heatstroke (sengatan panas)",
        example: "夏はこまめに水分補給をして熱中症対策をします。",
      },
    ],
  },
};

const MENSETSU_QA = [
  {
    q_jp: "自己紹介をお願いします。",
    q_read: "じこしょうかいを おねがいします。",
    q_id: "Silakan perkenalkan diri Anda.",
    a_jp: "初めまして、ブディと申します。インドネシアのジャワ島から参りました。年齢は22歳です。日本で技術を学びながら一生懸命働きたいと思っております。よろしくお願いいたします。",
    a_read: "はじめまして、ブディと もうします。インドネシアの ジャワとうから まいりました。ねんれいは 22さいです。にほんで ぎじゅつを まなびながら いっしょうけんめい はたらきたいと おもっております。よろしく おねがいいたします。",
    a_id: "Perkenalkan, nama saya Budi. Saya berasal dari Pulau Jawa, Indonesia. Umur saya 22 tahun. Saya ingin bekerja keras sambil mempelajari keahlian di Jepang. Mohon bimbingannya.",
    tip: "Ucapkan dengan suara jelas, senyum, dan akhiri dengan membungkuk (Ojigi ~30°).",
  },
  {
    q_jp: "なぜ日本で働きたいですか。",
    q_read: "なぜ にほんで はたらきたいですか。",
    q_id: "Mengapa Anda ingin bekerja di Jepang?",
    a_jp: "日本の高い技術と規律正しい働き方に魅力を感じたからです。将来は日本で得た経験を活かして、母国の発展にも貢献したいです。",
    a_read: "にほんの たかい ぎじゅつと きりつただしい はたらきかたに みりょくを かんじたからです。しょうらいは にほんで えた けいけんを いかして、ぼこくの はってんにも こうけんしたいです。",
    a_id: "Karena saya tertarik pada teknologi tinggi dan budaya kerja disiplin di Jepang. Di masa depan saya ingin memanfaatkan pengalaman dari Jepang untuk kemajuan negara saya.",
    tip: "Hindari menjawab hanya 'karena gaji besar'; tekankan semangat belajar & kontribusi.",
  },
  {
    q_jp: "仕事で分からないことがあったらどうしますか。",
    q_read: "しごとで わからないことが あったら どうしますか。",
    q_id: "Apa yang akan Anda lakukan jika ada hal yang tidak dimengerti saat bekerja?",
    a_jp: "自分で勝手に判断せず、すぐに先輩やリーダーに確認してメモを取るようにします。",
    a_read: "じぶんで かってに はんだんせず、すぐに せんぱいや リーダーに かくにんして メモを とるようにします。",
    a_id: "Saya tidak akan memutuskan sendiri secara sembarangan, melainkan segera bertanya/konfirmasi kepada senior atau leader lalu mencatatnya.",
    tip: "Perusahaan Jepang sangat menghargai prinsip 報連相 (Hou-Ren-Sou) dan kebiasaan mencatat.",
  },
  {
    q_jp: "あなたの長所は何ですか。",
    q_read: "あなたの ちょうしょは なんですか。",
    q_id: "Apa kelebihan diri Anda?",
    a_jp: "私の長所は、責任感が強く、時間をしっかり守るところです。どんな作業も最後まで丁寧に取り組みます。",
    a_read: "わたしの ちょうしょは、せきにんかんが つよく、じかんを しっかり まもるところです。どんな さぎょうも さいごまで ていねいに とりくみます。",
    a_id: "Kelebihan saya adalah rasa tanggung jawab yang kuat dan selalu tepat waktu. Saya mengerjakan setiap tugas dengan teliti hingga selesai.",
    tip: "Sebutkan 1–2 sifat yang paling relevan dengan posisi yang dilamar (tepat waktu, teliti, kerja tim).",
  },
];

export default function TokuteiPage() {
  const [tab, setTab] = useState<"vocab" | "mensetsu">("vocab");
  const [sector, setSector] = useState<string>("kaigo");

  const activeSector = SECTORS[sector];

  return (
    <div className="min-h-screen pb-24 md:pb-16">
      <Navbar />

      <main className="mx-auto max-w-5xl space-y-6 px-4 pt-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-600 to-indigo-700 text-white shadow-sm">
              <Briefcase className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-zinc-900 dark:text-white">
                Persiapan Tokutei Ginou (SSW) &amp; Wawancara Kerja
              </h1>
              <p className="text-xs text-zinc-500">
                Kosakata lapangan kerja Jepang (Kaigo, Pabrik, Restoran, Pertanian) &amp; simulasi Mensetsu (面接).
              </p>
            </div>
          </div>

          <div className="inline-flex rounded-xl bg-zinc-100 p-1 dark:bg-zinc-800">
            <button
              onClick={() => setTab("vocab")}
              className={`flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition ${
                tab === "vocab"
                  ? "bg-white text-zinc-900 shadow-xs dark:bg-zinc-900 dark:text-white"
                  : "text-zinc-500"
              }`}
            >
              <ShieldAlert className="h-3.5 w-3.5" /> Kosakata Bidang Kerja
            </button>
            <button
              onClick={() => setTab("mensetsu")}
              className={`flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition ${
                tab === "mensetsu"
                  ? "bg-white text-zinc-900 shadow-xs dark:bg-zinc-900 dark:text-white"
                  : "text-zinc-500"
              }`}
            >
              <MessageCircle className="h-3.5 w-3.5" /> Wawancara (面接)
            </button>
          </div>
        </div>

        {tab === "vocab" ? (
          <div className="space-y-5">
            <div className="flex flex-wrap gap-2">
              {Object.entries(SECTORS).map(([key, val]) => (
                <button
                  key={key}
                  onClick={() => setSector(key)}
                  className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                    sector === key
                      ? "bg-indigo-600 text-white shadow-xs"
                      : "border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
                  }`}
                >
                  {val.label}
                </button>
              ))}
            </div>

            <p className="text-xs font-medium text-zinc-500">{activeSector.desc}</p>

            <div className="grid gap-4 md:grid-cols-2">
              {activeSector.terms.map((t, i) => (
                <div
                  key={i}
                  className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-jp text-xl font-bold text-zinc-900 dark:text-white">
                        {t.jp}
                      </h3>
                      <p className="mt-0.5 font-jp text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                        {t.reading}
                      </p>
                      <p className="text-[11px] text-zinc-400">{t.romaji}</p>
                    </div>
                    <button
                      onClick={() => speakJapanese(t.jp)}
                      className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:text-indigo-300"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="mt-3 text-sm font-bold text-zinc-800 dark:text-zinc-100">
                    {t.meaning}
                  </p>
                  <div className="mt-3 flex items-center justify-between gap-2 rounded-xl bg-zinc-50 p-3 text-xs dark:bg-zinc-800/70">
                    <span className="font-jp text-zinc-700 dark:text-zinc-300">{t.example}</span>
                    <button
                      onClick={() => speakJapanese(t.example)}
                      className="shrink-0 rounded-lg p-1 text-zinc-500 hover:bg-zinc-200 dark:hover:bg-zinc-700"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {MENSETSU_QA.map((item, idx) => (
              <div
                key={idx}
                className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="rounded-md bg-red-50 px-2.5 py-0.5 text-[11px] font-bold text-red-700 dark:bg-red-950/60 dark:text-red-300">
                      Pertanyaan #{idx + 1}
                    </span>
                    <h3 className="mt-2 font-jp text-lg font-bold text-zinc-900 dark:text-white">
                      {item.q_jp}
                    </h3>
                    <p className="font-jp text-xs text-zinc-500">{item.q_read}</p>
                    <p className="mt-1 text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                      🇮🇩 {item.q_id}
                    </p>
                  </div>
                  <button
                    onClick={() => speakJapanese(item.q_jp)}
                    className="shrink-0 rounded-xl bg-red-50 p-2.5 text-red-600 hover:bg-red-100 dark:bg-red-950/50 dark:text-red-400"
                    title="Dengar pertanyaan pewawancara"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-4 rounded-2xl bg-indigo-50/70 p-4 dark:bg-indigo-950/30">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                        Contoh Jawaban Sopan
                      </p>
                      <p className="mt-1.5 font-jp text-sm font-bold leading-relaxed text-zinc-900 dark:text-white">
                        {item.a_jp}
                      </p>
                      <p className="mt-1 font-jp text-xs text-zinc-500">{item.a_read}</p>
                      <p className="mt-2 text-xs text-zinc-700 dark:text-zinc-300">{item.a_id}</p>
                    </div>
                    <button
                      onClick={() => speakJapanese(item.a_jp)}
                      className="shrink-0 rounded-xl bg-white p-2.5 text-indigo-600 shadow-xs hover:bg-indigo-100 dark:bg-zinc-900 dark:text-indigo-300"
                      title="Dengar contoh jawaban"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <p className="mt-3 text-xs text-amber-800 dark:text-amber-300">
                  💡 <strong>Tips Mensetsu:</strong> {item.tip}
                </p>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
