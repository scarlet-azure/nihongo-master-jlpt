/**
 * Japanese Pronunciation & Shadowing Similarity Engine.
 * Compares Speech-to-Text transcript against both Kanji surface and Hiragana reading
 * so learners are scored fairly regardless of whether the STT outputs kanji or kana.
 */

export interface ShadowingDrill {
  id: string;
  track: "harian" | "tokutei" | "mensetsu" | "keigo";
  jlpt_level: "N5" | "N4" | "N3" | "N2";
  jp: string;
  reading: string;
  romaji: string;
  meaning_id: string;
  tip_id: string;
}

export interface PronunciationScore {
  score: number; // 0..100
  grade: "sempurna" | "bagus" | "cukup" | "ulangi";
  label: string;
  matchedBase: string;
  charChecks: { char: string; matched: boolean }[];
}

export const SHADOWING_TRACKS: { id: ShadowingDrill["track"]; label: string; desc: string }[] = [
  { id: "harian", label: "Harian & Konbini (N5)", desc: "Frasa wajib belanja, kafe, stasiun, & perkenalan" },
  { id: "tokutei", label: "Kerja & Tokutei Ginou (N4)", desc: "Laporan kerja, Hou-Ren-Sou, pabrik & kaigo" },
  { id: "mensetsu", label: "Wawancara Kerja (面接)", desc: "Latihan jawab pewawancara perusahaan Jepang" },
  { id: "keigo", label: "Bisnis & Keigo (N3–N2)", desc: "Ungkapan sangat sopan untuk kantor & klien" },
];

export const SHADOWING_DRILLS: ShadowingDrill[] = [
  // Harian N5
  {
    id: "sh-1",
    track: "harian",
    jlpt_level: "N5",
    jp: "すみません、駅はどこですか。",
    reading: "すみませんえきはどこですか",
    romaji: "Sumimasen, eki wa doko desu ka.",
    meaning_id: "Permisi, di mana stasiun kereta?",
    tip_id: "Ucapkan 'sumimasen' dengan intonasi lembut dan naikkan sedikit nada di akhir 'ka'.",
  },
  {
    id: "sh-2",
    track: "harian",
    jlpt_level: "N5",
    jp: "このお弁当を温めてください。",
    reading: "このおべんとうをあたためてください",
    romaji: "Kono obentou o atatamete kudasai.",
    meaning_id: "Tolong hangatkan bento ini.",
    tip_id: "Perhatikan panjang vokal 'o-ben-too' dan pelafalan jelas 'a-ta-ta-me-te'.",
  },
  {
    id: "sh-3",
    track: "harian",
    jlpt_level: "N5",
    jp: "袋はいりません。カードで払います。",
    reading: "ふくろはいりませんカードではらいます",
    romaji: "Fukuro wa irimasen. Kaado de haraimasu.",
    meaning_id: "Tidak perlu kantong plastik. Saya bayar pakai kartu.",
    tip_id: "Jeda singkat setelah 'irimasen' agar terdengar natural di kasir konbini.",
  },
  {
    id: "sh-4",
    track: "harian",
    jlpt_level: "N5",
    jp: "コーヒーを一つ、持ち帰りでお願いします。",
    reading: "コーヒーをひとつもちかえりでおねがいします",
    romaji: "Koohii o hitotsu, mochikaeri de onegaishimasu.",
    meaning_id: "Tolong satu kopi, bawa pulang.",
    tip_id: "Panjangkan bunyi 'koo-hii' agar tidak terdengar pendek.",
  },
  {
    id: "sh-5",
    track: "harian",
    jlpt_level: "N5",
    jp: "とても美味しかったです。ごちそうさまでした。",
    reading: "とてもおいしかったですごちそうさまでした",
    romaji: "Totemo oishikatta desu. Gochisousama deshita.",
    meaning_id: "Enak sekali. Terima kasih atas hidangannya.",
    tip_id: "Tekan jeda ganda 'tt' pada 'oishikatta' sebelum lanjut 'desu'.",
  },

  // Tokutei Ginou N4
  {
    id: "sh-6",
    track: "tokutei",
    jlpt_level: "N4",
    jp: "おはようございます。今日もよろしくお願いします。",
    reading: "おはようございますきょうもよろしくおねがいします",
    romaji: "Ohayou gozaimasu. Kyou mo yoroshiku onegaishimasu.",
    meaning_id: "Selamat pagi. Mohon kerja samanya hari ini juga.",
    tip_id: "Ucapkan dengan suara lantang dan bertenaga — sangat dihargai di pabrik & kaigo Jepang!",
  },
  {
    id: "sh-7",
    track: "tokutei",
    jlpt_level: "N4",
    jp: "すみません、電車が遅れて十分くらい遅れそうです。",
    reading: "すみませんでんしゃがおくれてじゅっぷんくらいおくれそうです",
    romaji: "Sumimasen, densha ga okurete juppun kurai okuresou desu.",
    meaning_id: "Maaf, kereta terlambat jadi sepertinya saya telat sekitar 10 menit.",
    tip_id: "Fokus pada jeda ganda 'juppun' (じゅっぷん) dan nada sopan saat melapor.",
  },
  {
    id: "sh-8",
    track: "tokutei",
    jlpt_level: "N4",
    jp: "作業が終わりました。確認をお願いします。",
    reading: "さぎょうがおわりましたかくにんをおねがいします",
    romaji: "Sagyou ga owarimashita. Kakunin o onegaishimasu.",
    meaning_id: "Tugasnya sudah selesai. Mohon pemeriksaannya.",
    tip_id: "Inti dari Hou-Ren-Sou (lapor langsung begitu pekerjaan rampung).",
  },
  {
    id: "sh-9",
    track: "tokutei",
    jlpt_level: "N4",
    jp: "お体の調子はいかがですか。",
    reading: "おからだのちょうしはいかがですか",
    romaji: "Okarada no choushi wa ikaga desu ka.",
    meaning_id: "Bagaimana kondisi tubuh Anda hari ini?",
    tip_id: "Gunakan nada hangat & sedikit lebih lambat saat berbicara dengan lansia (Kaigo).",
  },
  {
    id: "sh-10",
    track: "tokutei",
    jlpt_level: "N4",
    jp: "お疲れ様でした。お先に失礼します。",
    reading: "おつかれさまでしたおさきにしつれいします",
    romaji: "Otsukaresama deshita. Osaki ni shitsurei shimasu.",
    meaning_id: "Terima kasih atas kerja kerasnya. Permisi saya pulang duluan.",
    tip_id: "Salam wajib sebelum meninggalkan ruang kerja atau shift pabrik.",
  },

  // Mensetsu (Wawancara Kerja)
  {
    id: "sh-11",
    track: "mensetsu",
    jlpt_level: "N4",
    jp: "初めまして、インドネシアから参りました。",
    reading: "はじめましてインドネシアからまいりました",
    romaji: "Hajimemashite, Indoneshia kara mairimashita.",
    meaning_id: "Perkenalkan, saya datang dari Indonesia.",
    tip_id: "Gunakan 'mairimashita' (lebih sopan dari 'kimashita') saat wawancara resmi.",
  },
  {
    id: "sh-12",
    track: "mensetsu",
    jlpt_level: "N4",
    jp: "日本で技術を学びながら一生懸命働きたいです。",
    reading: "にほんでぎじゅつをまなびながらいっしょうけんめいはたらきたいです",
    romaji: "Nihon de gijutsu o manabinagara isshoukenmei hatarakitai desu.",
    meaning_id: "Saya ingin bekerja keras sambil mempelajari keahlian di Jepang.",
    tip_id: "Latih kata panjang 'isshoukenmei' (いっしょうけんめい) secara perlahan lalu percepat.",
  },
  {
    id: "sh-13",
    track: "mensetsu",
    jlpt_level: "N4",
    jp: "分からないことがあったら、すぐに先輩に確認します。",
    reading: "わからないことがあったらすぐにせんぱいにかくにんします",
    romaji: "Wakaranai koto ga attara, sugu ni senpai ni kakunin shimasu.",
    meaning_id: "Jika ada hal yang tidak saya mengerti, saya segera konfirmasi ke senior.",
    tip_id: "Jeda tipis pada koma setelah 'attara' membuat jawaban terdengar tenang dan meyakinkan.",
  },
  {
    id: "sh-14",
    track: "mensetsu",
    jlpt_level: "N4",
    jp: "私の長所は、時間をしっかり守るところです。",
    reading: "わたしのちょうしょはじかんをしっかりまもるところです",
    romaji: "Watashi no chousho wa, jikan o shikkari mamoru tokoro desu.",
    meaning_id: "Kelebihan saya adalah selalu menjaga ketepatan waktu.",
    tip_id: "Tekankan bunyi ganda 'shikkari' (しっかり) agar mantap.",
  },

  // Bisnis & Keigo N3-N2
  {
    id: "sh-15",
    track: "keigo",
    jlpt_level: "N3",
    jp: "いつもお世話になっております。",
    reading: "いつもおせわになっております",
    romaji: "Itsumo osewa ni natte orimasu.",
    meaning_id: "Terima kasih atas kerja sama dan bantuan Anda selama ini.",
    tip_id: "Pembuka standar telepon dan rapat bisnis di Jepang.",
  },
  {
    id: "sh-16",
    track: "keigo",
    jlpt_level: "N2",
    jp: "ご指示の件、承知いたしました。",
    reading: "ごしじのけんしょうちいたしました",
    romaji: "Goshiji no ken, shouchi itashimashita.",
    meaning_id: "Mengenai instruksi Anda, baik saya mengerti.",
    tip_id: "Versi profesional dari 'wakarimashita' — ucapkan jelas 'shouchi itashimashita'.",
  },
  {
    id: "sh-17",
    track: "keigo",
    jlpt_level: "N2",
    jp: "恐れ入りますが、もう一度お願いできますでしょうか。",
    reading: "おそれいりますがもういちどおねがいできますでしょうか",
    romaji: "Osoreirimasu ga, mou ichido onegai dekimasu deshou ka.",
    meaning_id: "Mohon maaf merepotkan, bisakah diulangi sekali lagi?",
    tip_id: "Sangat berguna saat wawancara atau rapat bila lawan bicara terlalu cepat.",
  },
];

export function cleanJapaneseForCompare(text: string): string {
  return text
    .trim()
    .replace(/[\s　。、！？.,!?「」『』（）()・\-ー]/g, "")
    .toLowerCase();
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const dp: number[] = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const temp = dp[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + cost);
      prev = temp;
    }
  }
  return dp[n];
}

function similarityRatio(spoken: string, target: string): number {
  if (!spoken || !target) return 0;
  const dist = levenshtein(spoken, target);
  const maxLen = Math.max(spoken.length, target.length);
  return Math.max(0, Math.round(((maxLen - dist) / maxLen) * 100));
}

export function evaluatePronunciation(
  spokenRaw: string,
  targetJp: string,
  targetReading: string
): PronunciationScore {
  const spoken = cleanJapaneseForCompare(spokenRaw);
  const jpClean = cleanJapaneseForCompare(targetJp);
  const readClean = cleanJapaneseForCompare(targetReading);

  const scoreJp = similarityRatio(spoken, jpClean);
  const scoreRead = similarityRatio(spoken, readClean);
  const useJp = scoreJp >= scoreRead;
  const score = Math.max(scoreJp, scoreRead);
  const matchedBase = useJp ? jpClean : readClean;

  // Build simple character-level feedback against chosen reference
  const spokenChars = new Set(spoken.split(""));
  const charChecks = matchedBase.split("").map((char) => ({
    char,
    matched: spokenChars.has(char),
  }));

  let grade: PronunciationScore["grade"] = "ulangi";
  let label = "Coba ulangi pelan-pelan";
  if (score >= 88) {
    grade = "sempurna";
    label = "素晴らしい！Pelafalan Sangat Jelas!";
  } else if (score >= 72) {
    grade = "bagus";
    label = "Bagus! Hampir sempurna";
  } else if (score >= 50) {
    grade = "cukup";
    label = "Lumayan, perhatikan artikulasi";
  }

  return { score, grade, label, matchedBase, charChecks };
}
