/**
 * Japanese Verb & Adjective Conjugation Engine (Katsuyou / 活用)
 * Supports Godan (Group 1), Ichidan (Group 2), Irregular (する / 来る),
 * i-Adjectives (including いい exception), and na-Adjectives.
 */

export type WordGroup = "godan" | "ichidan" | "suru" | "kuru" | "i_adj" | "na_adj";

export type VerbFormId =
  | "masu"
  | "masen"
  | "te"
  | "nai"
  | "ta"
  | "potential"
  | "volitional"
  | "conditional"
  | "passive"
  | "causative";

export type AdjFormId = "adj_neg" | "adj_past" | "adj_past_neg" | "adj_te";

export type ConjugationFormId = VerbFormId | AdjFormId;

export interface KatsuyouWord {
  id: string;
  word: string;
  reading: string;
  meaning_id: string;
  group: WordGroup;
  jlpt_level: "N5" | "N4" | "N3";
  trapNote?: string;
}

export interface ConjugationFormMeta {
  id: ConjugationFormId;
  category: "verb" | "adj";
  name: string;
  jpName: string;
  jlpt: "N5" | "N4" | "N3";
  shortDesc: string;
  usageExample: string;
}

export interface ConjugationResult {
  kanji: string;
  reading: string;
  romaji: string;
  ruleExplanation: string;
}

export const CONJUGATION_FORMS: ConjugationFormMeta[] = [
  // Verb forms
  {
    id: "masu",
    category: "verb",
    name: "Bentuk Sopan (〜ます)",
    jpName: "ます形",
    jlpt: "N5",
    shortDesc: "Bahasa sopan sehari-hari (Teineigo)",
    usageExample: "Dipakai berbicara dengan guru, rekan kerja, atau orang baru.",
  },
  {
    id: "masen",
    category: "verb",
    name: "Sopan Negatif (〜ません)",
    jpName: "ません形",
    jlpt: "N5",
    shortDesc: "Tidak melakukan ... (sopan)",
    usageExample: "Contoh: お酒を飲みません (Saya tidak minum alkohol).",
  },
  {
    id: "te",
    category: "verb",
    name: "Bentuk て (〜て)",
    jpName: "て形",
    jlpt: "N5",
    shortDesc: "Menyambung kalimat, meminta (〜てください), sedang (〜ています)",
    usageExample: "Fondasi paling penting di JLPT N5–N4!",
  },
  {
    id: "nai",
    category: "verb",
    name: "Negatif Kasual (〜ない)",
    jpName: "ない形",
    jlpt: "N5",
    shortDesc: "Tidak melakukan ... (kasual / dasar pola 〜ないで, 〜なければ)",
    usageExample: "Contoh: 食べない (tidak makan), 行かない (tidak pergi).",
  },
  {
    id: "ta",
    category: "verb",
    name: "Lampau Kasual (〜た)",
    jpName: "た形",
    jlpt: "N5",
    shortDesc: "Sudah melakukan ... (dasar pola 〜たことがある / pernah)",
    usageExample: "Aturan perubahannya persis sama dengan Bentuk て (て→た, で→だ).",
  },
  {
    id: "potential",
    category: "verb",
    name: "Bentuk Bisa / Potensial",
    jpName: "可能形",
    jlpt: "N4",
    shortDesc: "Bisa melakukan ...",
    usageExample: "Godan ubah vokal u→e + る; Ichidan hapus る + られる.",
  },
  {
    id: "volitional",
    category: "verb",
    name: "Bentuk Ajakan (Ayo!)",
    jpName: "意向形",
    jlpt: "N4",
    shortDesc: "Ayo melakukan ... / Bermaksud ... (〜ようと思う)",
    usageExample: "Versi kasual dari 〜ましょう (行こう! = Ayo pergi!).",
  },
  {
    id: "conditional",
    category: "verb",
    name: "Bentuk Syarat (〜ば / Jika)",
    jpName: "条件形",
    jlpt: "N4",
    shortDesc: "Kalau / Jika melakukan ...",
    usageExample: "Ubah vokal akhir u→e + ば (急げば間に合う = Kalau buru-buru sempat).",
  },
  {
    id: "passive",
    category: "verb",
    name: "Bentuk Pasif (Di-...)",
    jpName: "受身形",
    jlpt: "N4",
    shortDesc: "Dikenai tindakan (di-...)",
    usageExample: "Contoh: 先生に褒められる (dipuji oleh guru).",
  },
  {
    id: "causative",
    category: "verb",
    name: "Bentuk Kausatif (Menyuruh)",
    jpName: "使役形",
    jlpt: "N4",
    shortDesc: "Menyuruh / Membiarkan seseorang melakukan ...",
    usageExample: "Contoh: 野菜を食べさせる (menyuruh makan sayur).",
  },
  // Adjective forms
  {
    id: "adj_neg",
    category: "adj",
    name: "Sifat Negatif (Tidak ...)",
    jpName: "否定形",
    jlpt: "N5",
    shortDesc: "い → くない | な → じゃない",
    usageExample: "Hati-hati pengecualian: いい → よくない.",
  },
  {
    id: "adj_past",
    category: "adj",
    name: "Sifat Lampau (Dulu ...)",
    jpName: "過去形",
    jlpt: "N5",
    shortDesc: "い → かった | な → だった",
    usageExample: "Contoh: 美味しかった (tadi enak), 静かだった (dulu tenang).",
  },
  {
    id: "adj_past_neg",
    category: "adj",
    name: "Sifat Lampau Negatif",
    jpName: "過去否定",
    jlpt: "N5",
    shortDesc: "い → くなかった | な → じゃなかった",
    usageExample: "Contoh: 高くなかった (tadi tidak mahal).",
  },
  {
    id: "adj_te",
    category: "adj",
    name: "Sifat Sambung (〜くて / 〜で)",
    jpName: "て形（形容詞）",
    jlpt: "N5",
    shortDesc: "Menyambung 2 kata sifat (enak dan murah)",
    usageExample: "Contoh: 安くて美味しい (murah dan enak), 静かで便利 (tenang dan praktis).",
  },
];

export const KATSUYOU_WORDS: KatsuyouWord[] = [
  // Godan (all 9 endings + exceptions + ichidan-looking traps!)
  { id: "v-kau", word: "買う", reading: "かう", meaning_id: "Membeli", group: "godan", jlpt_level: "N5" },
  { id: "v-au", word: "会う", reading: "あう", meaning_id: "Bertemu", group: "godan", jlpt_level: "N5" },
  { id: "v-tsukau", word: "使う", reading: "つかう", meaning_id: "Menggunakan", group: "godan", jlpt_level: "N5" },
  { id: "v-tetsudau", word: "手伝う", reading: "てつだう", meaning_id: "Membantu", group: "godan", jlpt_level: "N4" },
  { id: "v-matsu", word: "待つ", reading: "まつ", meaning_id: "Menunggu", group: "godan", jlpt_level: "N5" },
  { id: "v-motsu", word: "持つ", reading: "もつ", meaning_id: "Membawa / Memegang", group: "godan", jlpt_level: "N5" },
  {
    id: "v-kaeru",
    word: "帰る",
    reading: "かえる",
    meaning_id: "Pulang",
    group: "godan",
    jlpt_level: "N5",
    trapNote: "Jebakan! Berakhiran -eru tapi termasuk Godan (Golongan 1), bukan Ichidan.",
  },
  {
    id: "v-hashiru",
    word: "走る",
    reading: "はしる",
    meaning_id: "Berlari",
    group: "godan",
    jlpt_level: "N5",
    trapNote: "Jebakan! Berakhiran -iru tapi termasuk Godan (Golongan 1).",
  },
  {
    id: "v-hairu",
    word: "入る",
    reading: "はいる",
    meaning_id: "Masuk",
    group: "godan",
    jlpt_level: "N5",
    trapNote: "Jebakan! Berakhiran -iru tapi termasuk Godan (入って / 入らない).",
  },
  {
    id: "v-shiru",
    word: "知る",
    reading: "しる",
    meaning_id: "Mengetahui",
    group: "godan",
    jlpt_level: "N5",
    trapNote: "Jebakan! Termasuk Godan (知っている / 知らない).",
  },
  { id: "v-toru", word: "取る", reading: "とる", meaning_id: "Mengambil", group: "godan", jlpt_level: "N5" },
  { id: "v-asobu", word: "遊ぶ", reading: "あそぶ", meaning_id: "Bermain", group: "godan", jlpt_level: "N5" },
  { id: "v-erabu", word: "選ぶ", reading: "えらぶ", meaning_id: "Memilih", group: "godan", jlpt_level: "N4" },
  { id: "v-nomu", word: "飲む", reading: "のむ", meaning_id: "Minum", group: "godan", jlpt_level: "N5" },
  { id: "v-yomu", word: "読む", reading: "よむ", meaning_id: "Membaca", group: "godan", jlpt_level: "N5" },
  { id: "v-yasumu", word: "休む", reading: "やすむ", meaning_id: "Beristirahat", group: "godan", jlpt_level: "N5" },
  { id: "v-shinu", word: "死ぬ", reading: "しぬ", meaning_id: "Meninggal / Mati", group: "godan", jlpt_level: "N5" },
  { id: "v-kaku", word: "書く", reading: "かく", meaning_id: "Menulis", group: "godan", jlpt_level: "N5" },
  { id: "v-kiku", word: "聞く", reading: "きく", meaning_id: "Mendengar / Bertanya", group: "godan", jlpt_level: "N5" },
  { id: "v-hataraku", word: "働く", reading: "はたらく", meaning_id: "Bekerja", group: "godan", jlpt_level: "N4" },
  {
    id: "v-iku",
    word: "行く",
    reading: "いく",
    meaning_id: "Pergi",
    group: "godan",
    jlpt_level: "N5",
    trapNote: "Pengecualian khusus! Bentuk て/た menjadi 行って / 行った (bukan 行いて).",
  },
  { id: "v-oyogu", word: "泳ぐ", reading: "およぐ", meaning_id: "Berenang", group: "godan", jlpt_level: "N5" },
  { id: "v-isogu", word: "急ぐ", reading: "いそぐ", meaning_id: "Buru-buru", group: "godan", jlpt_level: "N4" },
  { id: "v-hanasu", word: "話す", reading: "はなす", meaning_id: "Berbicara", group: "godan", jlpt_level: "N5" },
  { id: "v-dasu", word: "出す", reading: "だす", meaning_id: "Mengumpulkan / Mengeluarkan", group: "godan", jlpt_level: "N5" },
  {
    id: "v-aru",
    word: "ある",
    reading: "ある",
    meaning_id: "Ada (benda mati)",
    group: "godan",
    jlpt_level: "N5",
    trapNote: "Pengecualian khusus! Bentuk negatif kasual adalah ない (bukan あらない).",
  },

  // Ichidan (Group 2)
  { id: "v-taberu", word: "食べる", reading: "たべる", meaning_id: "Makan", group: "ichidan", jlpt_level: "N5" },
  { id: "v-miru", word: "見る", reading: "みる", meaning_id: "Melihat", group: "ichidan", jlpt_level: "N5" },
  { id: "v-neru", word: "寝る", reading: "ねる", meaning_id: "Tidur", group: "ichidan", jlpt_level: "N5" },
  { id: "v-okiru", word: "起きる", reading: "おきる", meaning_id: "Bangun tidur", group: "ichidan", jlpt_level: "N5" },
  { id: "v-oshieru", word: "教える", reading: "おしえる", meaning_id: "Mengajar / Memberi tahu", group: "ichidan", jlpt_level: "N5" },
  { id: "v-oboeru", word: "覚える", reading: "おぼえる", meaning_id: "Menghafal / Mengingat", group: "ichidan", jlpt_level: "N5" },
  { id: "v-wasureru", word: "忘れる", reading: "わすれる", meaning_id: "Lupa", group: "ichidan", jlpt_level: "N5" },
  { id: "v-shiraberu", word: "調べる", reading: "しらべる", meaning_id: "Memeriksa / Mencari tahu", group: "ichidan", jlpt_level: "N4" },
  { id: "v-tsuzukeru", word: "続ける", reading: "つづける", meaning_id: "Melanjutkan", group: "ichidan", jlpt_level: "N3" },
  { id: "v-okureru", word: "遅れる", reading: "おくれる", meaning_id: "Terlambat", group: "ichidan", jlpt_level: "N4" },

  // Irregular (Group 3)
  { id: "v-suru", word: "する", reading: "する", meaning_id: "Melakukan", group: "suru", jlpt_level: "N5" },
  { id: "v-benkyousuru", word: "勉強する", reading: "べんきょうする", meaning_id: "Belajar", group: "suru", jlpt_level: "N5" },
  { id: "v-junbisuru", word: "準備する", reading: "じゅんびする", meaning_id: "Mempersiapkan", group: "suru", jlpt_level: "N4" },
  { id: "v-renrakusuru", word: "連絡する", reading: "れんらくする", meaning_id: "Menghubungi", group: "suru", jlpt_level: "N4" },
  { id: "v-kakuninsuru", word: "確認する", reading: "かくにんする", meaning_id: "Mengonfirmasi", group: "suru", jlpt_level: "N3" },
  {
    id: "v-kuru",
    word: "来る",
    reading: "くる",
    meaning_id: "Datang",
    group: "kuru",
    jlpt_level: "N5",
    trapNote: "Golongan 3 (Irregular): bunyi く berubah jadi き (来ます/来て) atau こ (来ない/来られる).",
  },

  // i-Adjectives
  { id: "a-oishii", word: "美味しい", reading: "おいしい", meaning_id: "Enak / Lezat", group: "i_adj", jlpt_level: "N5" },
  { id: "a-atarashii", word: "新しい", reading: "あたらしい", meaning_id: "Baru", group: "i_adj", jlpt_level: "N5" },
  { id: "a-takai", word: "高い", reading: "たかい", meaning_id: "Mahal / Tinggi", group: "i_adj", jlpt_level: "N5" },
  { id: "a-yasui", word: "安い", reading: "やすい", meaning_id: "Murah", group: "i_adj", jlpt_level: "N5" },
  { id: "a-isogashii", word: "忙しい", reading: "いそがしい", meaning_id: "Sibuk", group: "i_adj", jlpt_level: "N5" },
  { id: "a-samui", word: "寒い", reading: "さむい", meaning_id: "Dingin (cuaca)", group: "i_adj", jlpt_level: "N5" },
  { id: "a-omoshiroi", word: "面白い", reading: "おもしろい", meaning_id: "Menarik / Lucu", group: "i_adj", jlpt_level: "N5" },
  {
    id: "a-ii",
    word: "いい",
    reading: "いい",
    meaning_id: "Bagus / Baik",
    group: "i_adj",
    jlpt_level: "N5",
    trapNote: "Pengecualian khusus! Saat dikonjugasi, いい berubah dari bentuk asli よい → よくない / よかった / よくて.",
  },

  // na-Adjectives (including い-ending traps like きれい & 有名!)
  { id: "a-shizuka", word: "静か", reading: "しずか", meaning_id: "Tenang / Sepi", group: "na_adj", jlpt_level: "N5" },
  { id: "a-benri", word: "便利", reading: "べんり", meaning_id: "Praktis", group: "na_adj", jlpt_level: "N4" },
  { id: "a-genki", word: "元気", reading: "げんき", meaning_id: "Sehat / Bersemangat", group: "na_adj", jlpt_level: "N5" },
  { id: "a-suki", word: "好き", reading: "すき", meaning_id: "Suka", group: "na_adj", jlpt_level: "N5" },
  { id: "a-shinsetsu", word: "親切", reading: "しんせつ", meaning_id: "Ramah / Baik hati", group: "na_adj", jlpt_level: "N4" },
  {
    id: "a-kirei",
    word: "きれい",
    reading: "きれい",
    meaning_id: "Cantik / Bersih",
    group: "na_adj",
    jlpt_level: "N5",
    trapNote: "Jebakan! Berakhiran い tapi termasuk Kata Sifat-な (きれいじゃない, bukan きれくない).",
  },
  {
    id: "a-yuumei",
    word: "有名",
    reading: "ゆうめい",
    meaning_id: "Terkenal",
    group: "na_adj",
    jlpt_level: "N5",
    trapNote: "Jebakan! Dibaca berakhiran -ei tapi termasuk Kata Sifat-な (有名じゃない).",
  },
];

// Godan vowel row maps
const GODAN_I: Record<string, string> = {
  う: "い",
  つ: "ち",
  る: "り",
  ぶ: "び",
  む: "み",
  ぬ: "に",
  く: "き",
  ぐ: "ぎ",
  す: "し",
};
const GODAN_A: Record<string, string> = {
  う: "わ",
  つ: "た",
  る: "ら",
  ぶ: "ば",
  む: "ま",
  ぬ: "な",
  く: "か",
  ぐ: "が",
  す: "さ",
};
const GODAN_E: Record<string, string> = {
  う: "え",
  つ: "て",
  る: "れ",
  ぶ: "べ",
  む: "め",
  ぬ: "ね",
  く: "け",
  ぐ: "げ",
  す: "せ",
};
const GODAN_O: Record<string, string> = {
  う: "おう",
  つ: "とう",
  る: "ろう",
  ぶ: "ぼう",
  む: "もう",
  ぬ: "のう",
  く: "こう",
  ぐ: "ごう",
  す: "そう",
};
const GODAN_TE: Record<string, string> = {
  う: "って",
  つ: "って",
  る: "って",
  ぶ: "んで",
  む: "んで",
  ぬ: "んで",
  く: "いて",
  ぐ: "いで",
  す: "して",
};
const GODAN_TA: Record<string, string> = {
  う: "った",
  つ: "った",
  る: "った",
  ぶ: "んだ",
  む: "んだ",
  ぬ: "んだ",
  く: "いた",
  ぐ: "いだ",
  す: "した",
};

// Lightweight Hiragana -> Romaji converter for typing validation & display
const DIGRAPH_MAP: Record<string, string> = {
  きゃ: "kya", きゅ: "kyu", きょ: "kyo",
  しゃ: "sha", しゅ: "shu", しょ: "sho",
  ちゃ: "cha", ちゅ: "chu", ちょ: "cho",
  にゃ: "nya", にゅ: "nyu", にょ: "nyo",
  ひゃ: "hya", ひゅ: "hyu", ひょ: "hyo",
  みゃ: "mya", みゅ: "myu", みょ: "myo",
  りゃ: "rya", りゅ: "ryu", りょ: "ryo",
  ぎゃ: "gya", ぎゅ: "gyu", ぎょ: "gyo",
  じゃ: "ja", じゅ: "ju", じょ: "jo",
  びゃ: "bya", びゅ: "byu", びょ: "byo",
  ぴゃ: "pya", ぴゅ: "pyu", ぴょ: "pyo",
};

const HIRA_MAP: Record<string, string> = {
  あ: "a", い: "i", う: "u", え: "e", お: "o",
  か: "ka", き: "ki", く: "ku", け: "ke", こ: "ko",
  さ: "sa", し: "shi", す: "su", せ: "se", そ: "so",
  た: "ta", ち: "chi", つ: "tsu", て: "te", と: "to",
  な: "na", に: "ni", ぬ: "nu", ね: "ne", の: "no",
  は: "ha", ひ: "hi", ふ: "fu", へ: "he", ほ: "ho",
  ま: "ma", み: "mi", む: "mu", め: "me", も: "mo",
  や: "ya", ゆ: "yu", よ: "yo",
  ら: "ra", り: "ri", る: "ru", れ: "re", ろ: "ro",
  わ: "wa", を: "wo", ん: "n",
  が: "ga", ぎ: "gi", ぐ: "gu", げ: "ge", ご: "go",
  ざ: "za", じ: "ji", ず: "zu", ぜ: "ze", ぞ: "zo",
  だ: "da", ぢ: "ji", づ: "zu", で: "de", ど: "do",
  ば: "ba", び: "bi", ぶ: "bu", べ: "be", ぼ: "bo",
  ぱ: "pa", ぴ: "pi", ぷ: "pu", ぺ: "pe", ぽ: "po",
  ー: "-",
};

export function hiraganaToRomaji(hira: string): string {
  let out = "";
  let i = 0;
  while (i < hira.length) {
    const ch = hira[i];
    if (ch === "っ" && i + 1 < hira.length) {
      const nextPair = hira.slice(i + 1, i + 3);
      const nextRomaji = DIGRAPH_MAP[nextPair] || HIRA_MAP[hira[i + 1]] || "";
      if (nextRomaji) out += nextRomaji[0];
      i += 1;
      continue;
    }
    const pair = hira.slice(i, i + 2);
    if (DIGRAPH_MAP[pair]) {
      out += DIGRAPH_MAP[pair];
      i += 2;
      continue;
    }
    out += HIRA_MAP[ch] ?? ch;
    i += 1;
  }
  return out;
}

export function conjugateWord(word: KatsuyouWord, form: ConjugationFormId): ConjugationResult {
  const { word: w, reading: r, group } = word;

  // ==================== ADJECTIVES ====================
  if (group === "i_adj") {
    const isIi = w === "いい" || r === "いい";
    const kStem = isIi ? "よ" : w.slice(0, -1);
    const rStem = isIi ? "よ" : r.slice(0, -1);
    const iiNote = isIi ? " (pengecualian: いい berasal dari よい → stem よ)" : "";

    let suffix = "";
    let rule = "";
    switch (form) {
      case "adj_neg":
        suffix = "くない";
        rule = `Kata sifat-い: hapus い + くない${iiNote}.`;
        break;
      case "adj_past":
        suffix = "かった";
        rule = `Kata sifat-い: hapus い + かった${iiNote}.`;
        break;
      case "adj_past_neg":
        suffix = "くなかった";
        rule = `Kata sifat-い: hapus い + くなかった${iiNote}.`;
        break;
      case "adj_te":
      default:
        suffix = "くて";
        rule = `Kata sifat-い: hapus い + くて${iiNote}.`;
        break;
    }
    const reading = rStem + suffix;
    return { kanji: kStem + suffix, reading, romaji: hiraganaToRomaji(reading), ruleExplanation: rule };
  }

  if (group === "na_adj") {
    let suffix = "";
    let rule = "";
    switch (form) {
      case "adj_neg":
        suffix = "じゃない";
        rule = "Kata sifat-な: langsung tambahkan じゃない (sopan: じゃありません / ではありません).";
        break;
      case "adj_past":
        suffix = "だった";
        rule = "Kata sifat-な: langsung tambahkan だった (sopan: でした).";
        break;
      case "adj_past_neg":
        suffix = "じゃなかった";
        rule = "Kata sifat-な: langsung tambahkan じゃなかった (sopan: じゃありませんでした).";
        break;
      case "adj_te":
      default:
        suffix = "で";
        rule = "Kata sifat-な: langsung tambahkan で untuk menyambung dua sifat.";
        break;
    }
    const reading = r + suffix;
    return { kanji: w + suffix, reading, romaji: hiraganaToRomaji(reading), ruleExplanation: rule };
  }

  // ==================== IRREGULAR: SURU ====================
  if (group === "suru") {
    const kPre = w.slice(0, -2);
    const rPre = r.slice(0, -2);
    const map: Record<VerbFormId, [string, string]> = {
      masu: ["します", "Irregular (Golongan 3): する → します."],
      masen: ["しません", "Irregular (Golongan 3): する → しません."],
      te: ["して", "Irregular (Golongan 3): する → して."],
      nai: ["しない", "Irregular (Golongan 3): する → しない."],
      ta: ["した", "Irregular (Golongan 3): する → した."],
      potential: ["できる", "Irregular (Golongan 3): bentuk bisa dari する adalah できる."],
      volitional: ["しよう", "Irregular (Golongan 3): する → しよう."],
      conditional: ["すれば", "Irregular (Golongan 3): する → すれば."],
      passive: ["される", "Irregular (Golongan 3): pasif する → される."],
      causative: ["させる", "Irregular (Golongan 3): kausatif する → させる."],
    };
    const [suf, rule] = map[form as VerbFormId];
    const reading = rPre + suf;
    return { kanji: kPre + suf, reading, romaji: hiraganaToRomaji(reading), ruleExplanation: rule };
  }

  // ==================== IRREGULAR: KURU (来る) ====================
  if (group === "kuru") {
    const map: Record<VerbFormId, [string, string, string]> = {
      masu: ["来ます", "きます", "Irregular (来る): くる → 来ます (きます)."],
      masen: ["来ません", "きません", "Irregular (来る): くる → 来ません (きません)."],
      te: ["来て", "きて", "Irregular (来る): くる → 来て (きて)."],
      nai: ["来ない", "こない", "Irregular (来る): bunyi く berubah jadi こ → 来ない (こない)."],
      ta: ["来た", "きた", "Irregular (来る): くる → 来た (きた)."],
      potential: ["来られる", "こられる", "Irregular (来る): bentuk bisa → 来られる (こられる)."],
      volitional: ["来よう", "こよう", "Irregular (来る): bentuk ajakan → 来よう (こよう)."],
      conditional: ["来れば", "くれば", "Irregular (来る): bentuk syarat → 来れば (くれば)."],
      passive: ["来られる", "こられる", "Irregular (来る): bentuk pasif → 来られる (こられる)."],
      causative: ["来させる", "こさせる", "Irregular (来る): bentuk kausatif → 来させる (こさせる)."],
    };
    const [kanji, reading, rule] = map[form as VerbFormId];
    return { kanji, reading, romaji: hiraganaToRomaji(reading), ruleExplanation: rule };
  }

  // ==================== ICHIDAN (Group 2) ====================
  if (group === "ichidan") {
    const kStem = w.slice(0, -1);
    const rStem = r.slice(0, -1);
    const map: Record<VerbFormId, [string, string]> = {
      masu: ["ます", "Ichidan (Golongan 2): hapus る + ます."],
      masen: ["ません", "Ichidan (Golongan 2): hapus る + ません."],
      te: ["て", "Ichidan (Golongan 2): hapus る + て."],
      nai: ["ない", "Ichidan (Golongan 2): hapus る + ない."],
      ta: ["た", "Ichidan (Golongan 2): hapus る + た."],
      potential: ["られる", "Ichidan (Golongan 2): hapus る + られる."],
      volitional: ["よう", "Ichidan (Golongan 2): hapus る + よう."],
      conditional: ["れば", "Ichidan (Golongan 2): hapus る + れば."],
      passive: ["られる", "Ichidan (Golongan 2): hapus る + られる."],
      causative: ["させる", "Ichidan (Golongan 2): hapus る + させる."],
    };
    const [suf, rule] = map[form as VerbFormId];
    const reading = rStem + suf;
    return { kanji: kStem + suf, reading, romaji: hiraganaToRomaji(reading), ruleExplanation: rule };
  }

  // ==================== GODAN (Group 1) ====================
  const last = r.slice(-1);
  const kStem = w.slice(0, -1);
  const rStem = r.slice(0, -1);
  const isIku = w === "行く" || r === "いく";
  const isAru = w === "ある" && r === "ある";

  let suf = "";
  let rule = "";

  switch (form as VerbFormId) {
    case "masu":
      suf = GODAN_I[last] + "ます";
      rule = `Godan (Golongan 1): ubah akhiran ${last} → baris-i (${GODAN_I[last]}) + ます.`;
      break;
    case "masen":
      suf = GODAN_I[last] + "ません";
      rule = `Godan (Golongan 1): ubah akhiran ${last} → baris-i (${GODAN_I[last]}) + ません.`;
      break;
    case "te":
      if (isIku) {
        suf = "って";
        rule = "Pengecualian Godan khusus! 行く menjadi 行って (bukan 行いて).";
      } else {
        suf = GODAN_TE[last];
        rule = `Godan (Golongan 1): akhiran ${last} → ${GODAN_TE[last]}.`;
      }
      break;
    case "ta":
      if (isIku) {
        suf = "った";
        rule = "Pengecualian Godan khusus! 行く menjadi 行った (bukan 行いた).";
      } else {
        suf = GODAN_TA[last];
        rule = `Godan (Golongan 1): akhiran ${last} → ${GODAN_TA[last]}.`;
      }
      break;
    case "nai":
      if (isAru) {
        return {
          kanji: "ない",
          reading: "ない",
          romaji: "nai",
          ruleExplanation: "Pengecualian khusus! Bentuk negatif dari ある adalah langsung ない (bukan あらない).",
        };
      }
      suf = GODAN_A[last] + "ない";
      rule =
        last === "う"
          ? "Godan akhiran う: berubah menjadi わ (bukan あ) + ない!"
          : `Godan (Golongan 1): ubah akhiran ${last} → baris-a (${GODAN_A[last]}) + ない.`;
      break;
    case "potential":
      suf = GODAN_E[last] + "る";
      rule = `Godan (Golongan 1): ubah akhiran ${last} → baris-e (${GODAN_E[last]}) + る.`;
      break;
    case "volitional":
      suf = GODAN_O[last];
      rule = `Godan (Golongan 1): ubah akhiran ${last} → baris-o (${GODAN_O[last]}).`;
      break;
    case "conditional":
      suf = GODAN_E[last] + "ば";
      rule = `Godan (Golongan 1): ubah akhiran ${last} → baris-e (${GODAN_E[last]}) + ば.`;
      break;
    case "passive":
      suf = GODAN_A[last] + "れる";
      rule = `Godan (Golongan 1): ubah akhiran ${last} → baris-a (${GODAN_A[last]}) + れる.`;
      break;
    case "causative":
      suf = GODAN_A[last] + "せる";
      rule = `Godan (Golongan 1): ubah akhiran ${last} → baris-a (${GODAN_A[last]}) + せる.`;
      break;
  }

  const reading = rStem + suf;
  return { kanji: kStem + suf, reading, romaji: hiraganaToRomaji(reading), ruleExplanation: rule };
}

/**
 * Generates realistic learner-trap distractors (wrong conjugation endings!)
 * instead of random unrelated words.
 */
export function generateSmartDistractors(
  word: KatsuyouWord,
  form: ConjugationFormId,
  correct: ConjugationResult
): { kanji: string; reading: string }[] {
  const candidates: { kanji: string; reading: string }[] = [];
  const wStem = word.word.slice(0, -1);
  const rStem = word.reading.slice(0, -1);

  const pushUnique = (kanji: string, reading: string) => {
    if (
      kanji !== correct.kanji &&
      reading !== correct.reading &&
      !candidates.some((c) => c.kanji === kanji || c.reading === reading)
    ) {
      candidates.push({ kanji, reading });
    }
  };

  if (word.group === "i_adj") {
    const rawK = word.word.slice(0, -1);
    const rawR = word.reading.slice(0, -1);
    // Common traps: forgetting いい->よ, mixing na-adj じゃない/だった, wrong past
    pushUnique(rawK + "くない", rawR + "くない");
    pushUnique(rawK + "かった", rawR + "かった");
    pushUnique(rawK + "くて", rawR + "くて");
    pushUnique(word.word + "じゃない", word.reading + "じゃない");
    pushUnique(word.word + "だった", word.reading + "だった");
    pushUnique(rawK + "くなかった", rawR + "くなかった");
  } else if (word.group === "na_adj") {
    // Common traps: conjugating na-adj like i-adj!
    pushUnique(wStem + "くない", rStem + "くない");
    pushUnique(wStem + "かった", rStem + "かった");
    pushUnique(word.word + "じゃない", word.reading + "じゃない");
    pushUnique(word.word + "だった", word.reading + "だった");
    pushUnique(word.word + "じゃなかった", word.reading + "じゃなかった");
    pushUnique(word.word + "で", word.reading + "で");
    pushUnique(word.word + "くて", word.reading + "くて");
  } else if (word.group === "kuru") {
    pushUnique("来ります", "くります");
    pushUnique("来います", "くいます");
    pushUnique("来らない", "くらない");
    pushUnique("来って", "くって");
    pushUnique("来った", "くった");
    pushUnique("来れる", "くられる");
    pushUnique("来ろう", "くろう");
    pushUnique("来せば", "くれば");
    pushUnique("来らせる", "くらせる");
  } else if (word.group === "suru") {
    const kPre = word.word.slice(0, -2);
    const rPre = word.reading.slice(0, -2);
    pushUnique(kPre + "すます", rPre + "すます");
    pushUnique(kPre + "すて", rPre + "すて");
    pushUnique(kPre + "さない", rPre + "さない");
    pushUnique(kPre + "しられる", rPre + "しられる");
    pushUnique(kPre + "すよう", rPre + "すよう");
    pushUnique(kPre + "せば", rPre + "せば");
    pushUnique(kPre + "される", rPre + "される");
    pushUnique(kPre + "させる", rPre + "させる");
  } else {
    // Godan & Ichidan realistic traps (wrong te-form ending, treating Godan as Ichidan or vice versa!)
    const teTraps = ["って", "んで", "いて", "いで", "して", "て"];
    const taTraps = ["った", "んだ", "いた", "いだ", "した", "た"];
    const naiTraps = ["わない", "らない", "かない", "まない", "ない", "あない"];
    const masuTraps = ["ります", "います", "きます", "みます", "ます"];

    if (form === "te") {
      teTraps.forEach((t) => pushUnique(wStem + t, rStem + t));
    } else if (form === "ta") {
      taTraps.forEach((t) => pushUnique(wStem + t, rStem + t));
    } else if (form === "nai") {
      naiTraps.forEach((t) => pushUnique(wStem + t, rStem + t));
    } else if (form === "masu" || form === "masen") {
      const end = form === "masu" ? "ます" : "ません";
      ["り", "い", "き", "み", ""].forEach((m) => pushUnique(wStem + m + end, rStem + m + end));
      masuTraps.forEach((t) => pushUnique(wStem + t, rStem + t));
    } else if (form === "potential" || form === "passive") {
      ["られる", "れる", "える", "ける", "める", "かれる"].forEach((t) =>
        pushUnique(wStem + t, rStem + t)
      );
    } else if (form === "volitional") {
      ["よう", "ろう", "おう", "こう", "もう"].forEach((t) => pushUnique(wStem + t, rStem + t));
    } else if (form === "conditional") {
      ["れば", "えば", "けば", "めば", "ば"].forEach((t) => pushUnique(wStem + t, rStem + t));
    } else if (form === "causative") {
      ["させる", "らせる", "わせる", "かせる", "ませる"].forEach((t) =>
        pushUnique(wStem + t, rStem + t)
      );
    }
  }

  // Fallback with other conjugated forms of the same word if fewer than 3
  const fallbackForms: ConjugationFormId[] =
    word.group === "i_adj" || word.group === "na_adj"
      ? ["adj_neg", "adj_past", "adj_past_neg", "adj_te"]
      : ["masu", "te", "nai", "ta", "potential", "volitional"];

  for (const f of fallbackForms) {
    if (candidates.length >= 6) break;
    if (f !== form) {
      const alt = conjugateWord(word, f);
      pushUnique(alt.kanji, alt.reading);
    }
  }

  return candidates.sort(() => Math.random() - 0.5).slice(0, 3);
}

export function normalizeAnswer(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/。/g, "")
    .replace(/ou/g, "ou");
}

export function isTypedAnswerCorrect(input: string, correct: ConjugationResult): boolean {
  const norm = normalizeAnswer(input);
  if (!norm) return false;
  if (norm === normalizeAnswer(correct.kanji)) return true;
  if (norm === normalizeAnswer(correct.reading)) return true;
  if (norm === normalizeAnswer(correct.romaji)) return true;
  // Also accept Hepburn/Kunrei variants like si/shi, ti/chi, tu/tsu, hu/fu, zi/ji
  const altRomaji = correct.romaji
    .replaceAll("shi", "si")
    .replaceAll("chi", "ti")
    .replaceAll("tsu", "tu")
    .replaceAll("fu", "hu");
  return norm === normalizeAnswer(altRomaji);
}
