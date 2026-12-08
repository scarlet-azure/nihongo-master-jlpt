import type { JlptLevel } from "@/types/jlpt";

export interface DokkaiToken {
  surface: string;
  reading?: string;
  romaji?: string;
  meaning_id?: string;
  pos?: string;
  jlpt?: JlptLevel;
  clickable?: boolean;
}

export interface DokkaiSentence {
  id: string;
  tokens: DokkaiToken[];
  translation_id: string;
}

export interface DokkaiQuestion {
  prompt: string;
  options: string[];
  correct_index: number;
  explanation_id: string;
}

export interface DokkaiArticle {
  id: string;
  jlpt_level: JlptLevel;
  category: string;
  title_jp: string;
  title_reading: string;
  title_id: string;
  read_minutes: number;
  summary_id: string;
  sentences: DokkaiSentence[];
  questions: DokkaiQuestion[];
}

export function sentenceToJapanese(sentence: DokkaiSentence): string {
  return sentence.tokens.map((t) => t.surface).join("");
}

export const DOKKAI_ARTICLES: DokkaiArticle[] = [
  // ==================== N5 (2 ARTICLES) ====================
  {
    id: "n5-konbini-bento",
    jlpt_level: "N5",
    category: "Kehidupan Harian",
    title_jp: "コンビニでお弁当を買います",
    title_reading: "コンビニで おべんとうを かいます",
    title_id: "Membeli Bento di Konbini",
    read_minutes: 2,
    summary_id: "Cerita singkat rutinitas makan siang di minimarket (Konbini) Jepang — lengkap dengan kosakata kasir.",
    sentences: [
      {
        id: "s1",
        translation_id: "Hari ini jam 12 siang, saya pergi ke konbini dekat kantor.",
        tokens: [
          { surface: "今日", reading: "きょう", romaji: "kyou", meaning_id: "Hari ini", pos: "Kata Benda", jlpt: "N5", clickable: true },
          { surface: "の" },
          { surface: "十二時", reading: "じゅうにじ", romaji: "juuniji", meaning_id: "Jam 12", pos: "Waktu", jlpt: "N5", clickable: true },
          { surface: "に、" },
          { surface: "会社", reading: "かいしゃ", romaji: "kaisha", meaning_id: "Kantor / Perusahaan", pos: "Kata Benda", jlpt: "N5", clickable: true },
          { surface: "の" },
          { surface: "近く", reading: "ちかく", romaji: "chikaku", meaning_id: "Dekat", pos: "Kata Benda", jlpt: "N5", clickable: true },
          { surface: "の" },
          { surface: "コンビニ", reading: "コンビニ", romaji: "konbini", meaning_id: "Minimarket 24 jam (Convenience store)", pos: "Kata Benda", jlpt: "N5", clickable: true },
          { surface: "へ" },
          { surface: "行きました", reading: "いきました", romaji: "ikimashita", meaning_id: "Pergi (lampau sopan)", pos: "Kata Kerja", jlpt: "N5", clickable: true },
          { surface: "。" },
        ],
      },
      {
        id: "s2",
        translation_id: "Saya membeli bento ayam dan teh hijau dingin.",
        tokens: [
          { surface: "鳥肉", reading: "とりにく", romaji: "toriniku", meaning_id: "Daging ayam", pos: "Kata Benda", jlpt: "N5", clickable: true },
          { surface: "の" },
          { surface: "お弁当", reading: "おべんとう", romaji: "obentou", meaning_id: "Bento / Nasi kotak", pos: "Kata Benda", jlpt: "N5", clickable: true },
          { surface: "と" },
          { surface: "冷たい", reading: "つめたい", romaji: "tsumetai", meaning_id: "Dingin (benda/minuman)", pos: "Kata Sifat-い", jlpt: "N5", clickable: true },
          { surface: "お茶", reading: "おちゃ", romaji: "ocha", meaning_id: "Teh (biasanya teh hijau)", pos: "Kata Benda", jlpt: "N5", clickable: true },
          { surface: "を" },
          { surface: "買いました", reading: "かいました", romaji: "kaimashita", meaning_id: "Membeli (lampau sopan)", pos: "Kata Kerja", jlpt: "N5", clickable: true },
          { surface: "。" },
        ],
      },
      {
        id: "s3",
        translation_id: "Petugas toko bertanya, 'Apakah bentonya mau dihangatkan?'",
        tokens: [
          { surface: "店員", reading: "てんいん", romaji: "ten'in", meaning_id: "Petugas toko / Kasir", pos: "Kata Benda", jlpt: "N5", clickable: true },
          { surface: "が「" },
          { surface: "お弁当", reading: "おべんとう", romaji: "obentou", meaning_id: "Bento", pos: "Kata Benda", jlpt: "N5", clickable: true },
          { surface: "は" },
          { surface: "温めます", reading: "あたためます", romaji: "atatamemasu", meaning_id: "Menghangatkan", pos: "Kata Kerja", jlpt: "N4", clickable: true },
          { surface: "か」と" },
          { surface: "聞きました", reading: "ききました", romaji: "kikimashita", meaning_id: "Bertanya / Mendengar", pos: "Kata Kerja", jlpt: "N5", clickable: true },
          { surface: "。" },
        ],
      },
      {
        id: "s4",
        translation_id: "Saya menjawab, 'Ya, tolong. Karena saya bawa tas sendiri, tidak perlu kantong plastik.'",
        tokens: [
          { surface: "私", reading: "わたし", romaji: "watashi", meaning_id: "Saya", pos: "Kata Ganti", jlpt: "N5", clickable: true },
          { surface: "は「はい、" },
          { surface: "お願いします", reading: "おねがいします", romaji: "onegaishimasu", meaning_id: "Tolong / Mohon bantuannya", pos: "Frasa Harian", jlpt: "N5", clickable: true },
          { surface: "。" },
          { surface: "エコバッグ", reading: "エコバッグ", romaji: "ekobaggu", meaning_id: "Tas belanja kain (Eco bag)", pos: "Kata Benda", jlpt: "N5", clickable: true },
          { surface: "が" },
          { surface: "あります", reading: "あります", romaji: "arimasu", meaning_id: "Ada / Punya", pos: "Kata Kerja", jlpt: "N5", clickable: true },
          { surface: "から、" },
          { surface: "袋", reading: "ふくろ", romaji: "fukuro", meaning_id: "Kantong plastik", pos: "Kata Benda", jlpt: "N5", clickable: true },
          { surface: "は" },
          { surface: "いりません", reading: "いりません", romaji: "irimasen", meaning_id: "Tidak perlu / Tidak butuh", pos: "Kata Kerja", jlpt: "N5", clickable: true },
          { surface: "」と" },
          { surface: "言いました", reading: "いいました", romaji: "iimashita", meaning_id: "Berkata", pos: "Kata Kerja", jlpt: "N5", clickable: true },
          { surface: "。" },
        ],
      },
    ],
    questions: [
      {
        prompt: "Mengapa penulis tidak membutuhkan kantong plastik (袋)?",
        options: [
          "Karena lupa membawa dompet",
          "Karena sudah membawa tas belanja sendiri (エコバッグ)",
          "Karena makan di dalam konbini",
          "Karena petugas toko kehabisan kantong",
        ],
        correct_index: 1,
        explanation_id: "Pada kalimat terakhir tertulis 'エコバッグがありますから、袋はいりません' (karena punya eco bag, tidak perlu kantong plastik).",
      },
      {
        prompt: "Apa yang dibeli penulis di konbini?",
        options: [
          "Roti dan kopi panas",
          "Ramen dan air mineral",
          "Bento ayam dan teh dingin",
          "Sushi dan jus jeruk",
        ],
        correct_index: 2,
        explanation_id: "Kalimat ke-2 menyebutkan '鳥肉のお弁当と冷たいお茶を買いました' (membeli bento daging ayam dan teh dingin).",
      },
    ],
  },
  {
    id: "n5-weekend-park",
    jlpt_level: "N5",
    category: "Akhir Pekan",
    title_jp: "週末に公園で散歩します",
    title_reading: "しゅうまつに こうえんで さんぽします",
    title_id: "Jalan-Jalan di Taman Saat Akhir Pekan",
    read_minutes: 2,
    summary_id: "Bacaan santai N5 tentang aktivitas akhir pekan, cuaca cerah, dan kafe tenang.",
    sentences: [
      {
        id: "s1",
        translation_id: "Hari Minggu cuacanya sangat bagus, jadi saya berjalan-jalan di taman bersama teman.",
        tokens: [
          { surface: "日曜日", reading: "にちようび", romaji: "nichiyoubi", meaning_id: "Hari Minggu", pos: "Kata Benda", jlpt: "N5", clickable: true },
          { surface: "は" },
          { surface: "天気", reading: "てんき", romaji: "tenki", meaning_id: "Cuaca", pos: "Kata Benda", jlpt: "N5", clickable: true },
          { surface: "がとても" },
          { surface: "よかった", reading: "よかった", romaji: "yokatta", meaning_id: "Bagus (lampau dari いい)", pos: "Kata Sifat-い", jlpt: "N5", clickable: true },
          { surface: "ので、" },
          { surface: "友達", reading: "ともだち", romaji: "tomodachi", meaning_id: "Teman", pos: "Kata Benda", jlpt: "N5", clickable: true },
          { surface: "と" },
          { surface: "公園", reading: "こうえん", romaji: "kouen", meaning_id: "Taman", pos: "Kata Benda", jlpt: "N5", clickable: true },
          { surface: "を" },
          { surface: "散歩しました", reading: "さんぽしました", romaji: "sanpo shimashita", meaning_id: "Berjalan-jalan santai", pos: "Kata Kerja", jlpt: "N5", clickable: true },
          { surface: "。" },
        ],
      },
      {
        id: "s2",
        translation_id: "Di taman ada banyak orang yang mengambil foto bunga sakura.",
        tokens: [
          { surface: "公園", reading: "こうえん", romaji: "kouen", meaning_id: "Taman", pos: "Kata Benda", jlpt: "N5", clickable: true },
          { surface: "には" },
          { surface: "桜", reading: "さくら", romaji: "sakura", meaning_id: "Bunga Sakura", pos: "Kata Benda", jlpt: "N5", clickable: true },
          { surface: "の" },
          { surface: "写真", reading: "しゃしん", romaji: "shashin", meaning_id: "Foto", pos: "Kata Benda", jlpt: "N5", clickable: true },
          { surface: "を" },
          { surface: "撮る", reading: "とる", romaji: "toru", meaning_id: "Mengambil (foto)", pos: "Kata Kerja", jlpt: "N5", clickable: true },
          { surface: "人", reading: "ひと", romaji: "hito", meaning_id: "Orang", pos: "Kata Benda", jlpt: "N5", clickable: true },
          { surface: "がたくさんいました。" },
        ],
      },
      {
        id: "s3",
        translation_id: "Setelah itu, kami minum kopi di kafe yang tenang dekat stasiun.",
        tokens: [
          { surface: "それから、" },
          { surface: "駅", reading: "えき", romaji: "eki", meaning_id: "Stasiun", pos: "Kata Benda", jlpt: "N5", clickable: true },
          { surface: "の" },
          { surface: "近く", reading: "ちかく", romaji: "chikaku", meaning_id: "Dekat", pos: "Kata Benda", jlpt: "N5", clickable: true },
          { surface: "の" },
          { surface: "静かな", reading: "しずかな", romaji: "shizuka na", meaning_id: "Tenang / Sepi", pos: "Kata Sifat-な", jlpt: "N5", clickable: true },
          { surface: "喫茶店", reading: "きっさてん", romaji: "kissaten", meaning_id: "Kafe / Kedai kopi", pos: "Kata Benda", jlpt: "N5", clickable: true },
          { surface: "で" },
          { surface: "コーヒー", reading: "コーヒー", romaji: "koohii", meaning_id: "Kopi", pos: "Kata Benda", jlpt: "N5", clickable: true },
          { surface: "を" },
          { surface: "飲みました", reading: "のみました", romaji: "nomimashita", meaning_id: "Minum (lampau)", pos: "Kata Kerja", jlpt: "N5", clickable: true },
          { surface: "。" },
        ],
      },
    ],
    questions: [
      {
        prompt: "Di mana penulis minum kopi setelah dari taman?",
        options: [
          "Di rumah temannya",
          "Di kafe yang tenang dekat stasiun",
          "Di dalam kereta",
          "Di restoran dekat kantor",
        ],
        correct_index: 1,
        explanation_id: "Kalimat ke-3 menyebut '駅の近くの静かな喫茶店でコーヒーを飲みました'.",
      },
    ],
  },

  // ==================== N4 (2 ARTICLES) ====================
  {
    id: "n4-tokutei-first-day",
    jlpt_level: "N4",
    category: "Tokutei Ginou",
    title_jp: "日本の工場での最初の日",
    title_reading: "にほんの こうじょうでの さいしょの ひ",
    title_id: "Hari Pertama Bekerja di Pabrik Jepang",
    read_minutes: 3,
    summary_id: "Pengalaman hari pertama pekerja Tokutei Ginou Indonesia mengenal keselamatan kerja dan budaya Hou-Ren-Sou.",
    sentences: [
      {
        id: "s1",
        translation_id: "Bulan lalu saya datang ke Jepang dari Indonesia dan mulai bekerja di pabrik makanan.",
        tokens: [
          { surface: "先月", reading: "せんげつ", romaji: "sengetsu", meaning_id: "Bulan lalu", pos: "Kata Benda", jlpt: "N5", clickable: true },
          { surface: "、インドネシアから" },
          { surface: "日本", reading: "にほん", romaji: "nihon", meaning_id: "Jepang", pos: "Kata Benda", jlpt: "N5", clickable: true },
          { surface: "へ" },
          { surface: "来て", reading: "きて", romaji: "kite", meaning_id: "Datang (bentuk-て)", pos: "Kata Kerja", jlpt: "N5", clickable: true },
          { surface: "、" },
          { surface: "食品工場", reading: "しょくひんこうじょう", romaji: "shokuhin koujou", meaning_id: "Pabrik makanan", pos: "Kata Benda", jlpt: "N4", clickable: true },
          { surface: "で" },
          { surface: "働き始めました", reading: "はたらきはじめました", romaji: "hataraki hajimemashita", meaning_id: "Mulai bekerja", pos: "Kata Kerja", jlpt: "N4", clickable: true },
          { surface: "。" },
        ],
      },
      {
        id: "s2",
        translation_id: "Awalnya saya sedikit khawatir karena cara kerja dan mesinnya rumit.",
        tokens: [
          { surface: "最初", reading: "さいしょ", romaji: "saisho", meaning_id: "Awalnya / Pertama", pos: "Kata Benda", jlpt: "N4", clickable: true },
          { surface: "は" },
          { surface: "機械", reading: "きかい", romaji: "kikai", meaning_id: "Mesin", pos: "Kata Benda", jlpt: "N4", clickable: true },
          { surface: "や" },
          { surface: "作業", reading: "さぎょう", romaji: "sagyou", meaning_id: "Pekerjaan / Operasi lapangan", pos: "Kata Benda", jlpt: "N3", clickable: true },
          { surface: "が" },
          { surface: "複雑", reading: "ふくざつ", romaji: "fukuzatsu", meaning_id: "Rumit / Kompleks", pos: "Kata Sifat-な", jlpt: "N4", clickable: true },
          { surface: "で、少し" },
          { surface: "心配", reading: "しんぱい", romaji: "shinpai", meaning_id: "Khawatir", pos: "Kata Sifat-な", jlpt: "N4", clickable: true },
          { surface: "でした。" },
        ],
      },
      {
        id: "s3",
        translation_id: "Namun, senior mengajarkan saya dengan ramah dan berkata, 'Jika ada yang tidak dimengerti, segera konsultasikan ya.'",
        tokens: [
          { surface: "しかし、" },
          { surface: "先輩", reading: "せんぱい", romaji: "senpai", meaning_id: "Senior", pos: "Kata Benda", jlpt: "N4", clickable: true },
          { surface: "が" },
          { surface: "親切に", reading: "しんせつに", romaji: "shinsetsu ni", meaning_id: "Dengan ramah", pos: "Kata Sifat-な", jlpt: "N4", clickable: true },
          { surface: "教えて", reading: "おしえて", romaji: "oshiete", meaning_id: "Mengajarkan", pos: "Kata Kerja", jlpt: "N5", clickable: true },
          { surface: "くれて、「" },
          { surface: "分からない", reading: "わからない", romaji: "wakaranai", meaning_id: "Tidak mengerti", pos: "Kata Kerja", jlpt: "N5", clickable: true },
          { surface: "ことがあったら、すぐに" },
          { surface: "相談", reading: "そうだん", romaji: "soudan", meaning_id: "Konsultasi / Diskusi", pos: "Kata Kerja", jlpt: "N4", clickable: true },
          { surface: "してくださいね」と言いました。" },
        ],
      },
      {
        id: "s4",
        translation_id: "Saya selalu membawa buku catatan agar tidak melupakan penjelasan yang penting.",
        tokens: [
          { surface: "大切な", reading: "たいせつな", romaji: "taisetsu na", meaning_id: "Penting", pos: "Kata Sifat-な", jlpt: "N4", clickable: true },
          { surface: "説明", reading: "せつめい", romaji: "setsumei", meaning_id: "Penjelasan", pos: "Kata Benda", jlpt: "N4", clickable: true },
          { surface: "を" },
          { surface: "忘れない", reading: "わすれない", romaji: "wasurenai", meaning_id: "Tidak lupa", pos: "Kata Kerja", jlpt: "N5", clickable: true },
          { surface: "ように、いつも" },
          { surface: "メモ帳", reading: "メモちょう", romaji: "memochou", meaning_id: "Buku catatan saku", pos: "Kata Benda", jlpt: "N4", clickable: true },
          { surface: "を" },
          { surface: "持っています", reading: "もっています", romaji: "motte imasu", meaning_id: "Membawa / Memiliki", pos: "Kata Kerja", jlpt: "N5", clickable: true },
          { surface: "。" },
        ],
      },
    ],
    questions: [
      {
        prompt: "Apa yang dilakukan penulis agar tidak lupa penjelasan penting di pabrik?",
        options: [
          "Merekam video setiap hari",
          "Selalu membawa buku catatan (メモ帳)",
          "Menghafalkan semuanya tanpa menulis",
          "Pulang lebih awal untuk belajar",
        ],
        correct_index: 1,
        explanation_id: "Kalimat terakhir menyebut '大切な説明を忘れないように、いつもメモ帳を持っています'.",
      },
      {
        prompt: "Bagaimana sikap senior (先輩) kepada penulis?",
        options: [
          "Marah karena penulis lambat",
          "Mengajarkan dengan ramah dan meminta segera konsultasi bila bingung",
          "Meminta penulis belajar sendiri",
          "Tidak pernah berbicara",
        ],
        correct_index: 1,
        explanation_id: "Senior mengajarkan dengan ramah (親切に教えてくれて) dan berpesan agar segera berkonsultasi (すぐに相談してくださいね).",
      },
    ],
  },
  {
    id: "n4-clinic-visit",
    jlpt_level: "N4",
    category: "Kesehatan",
    title_jp: "風邪をひいて病院へ行きました",
    title_reading: "かぜを ひいて びょういんへ いきました",
    title_id: "Pergi ke Klinik Karena Terkena Flu",
    read_minutes: 2,
    summary_id: "Kosakata penting saat sakit di Jepang: demam, dokter, kartu asuransi, dan apotek.",
    sentences: [
      {
        id: "s1",
        translation_id: "Kemarin saya kehujanan saat pulang kerja, sehingga pagi ini saya demam.",
        tokens: [
          { surface: "昨日", reading: "きのう", romaji: "kinou", meaning_id: "Kemarin", pos: "Kata Benda", jlpt: "N5", clickable: true },
          { surface: "、" },
          { surface: "仕事", reading: "しごと", romaji: "shigoto", meaning_id: "Pekerjaan", pos: "Kata Benda", jlpt: "N5", clickable: true },
          { surface: "の帰りに" },
          { surface: "雨", reading: "あめ", romaji: "ame", meaning_id: "Hujan", pos: "Kata Benda", jlpt: "N5", clickable: true },
          { surface: "に" },
          { surface: "濡れて", reading: "ぬれて", romaji: "nurete", meaning_id: "Basah (kehujanan)", pos: "Kata Kerja", jlpt: "N4", clickable: true },
          { surface: "、今朝は" },
          { surface: "熱", reading: "ねつ", romaji: "netsu", meaning_id: "Demam / Panas badan", pos: "Kata Benda", jlpt: "N4", clickable: true },
          { surface: "が出ました。" },
        ],
      },
      {
        id: "s2",
        translation_id: "Saya menghubungi kantor untuk izin istirahat, lalu pergi ke klinik membawa kartu asuransi.",
        tokens: [
          { surface: "会社", reading: "かいしゃ", romaji: "kaisha", meaning_id: "Kantor", pos: "Kata Benda", jlpt: "N5", clickable: true },
          { surface: "に" },
          { surface: "連絡して", reading: "れんらくして", romaji: "renraku shite", meaning_id: "Menghubungi", pos: "Kata Kerja", jlpt: "N4", clickable: true },
          { surface: "休みをもらい、" },
          { surface: "保険証", reading: "ほけんしょう", romaji: "hokenshou", meaning_id: "Kartu asuransi kesehatan", pos: "Kata Benda", jlpt: "N3", clickable: true },
          { surface: "を持って" },
          { surface: "病院", reading: "びょういん", romaji: "byouin", meaning_id: "Rumah sakit / Klinik", pos: "Kata Benda", jlpt: "N5", clickable: true },
          { surface: "へ行きました。" },
        ],
      },
      {
        id: "s3",
        translation_id: "Dokter berkata saya hanya flu ringan, lalu saya mengambil obat di apotek sebelah.",
        tokens: [
          { surface: "医者", reading: "いしゃ", romaji: "isha", meaning_id: "Dokter", pos: "Kata Benda", jlpt: "N5", clickable: true },
          { surface: "に「軽い" },
          { surface: "風邪", reading: "かぜ", romaji: "kaze", meaning_id: "Flu / Masuk angin", pos: "Kata Benda", jlpt: "N5", clickable: true },
          { surface: "ですね」と言われ、隣の" },
          { surface: "薬局", reading: "やっきょく", romaji: "yakkyoku", meaning_id: "Apotek", pos: "Kata Benda", jlpt: "N4", clickable: true },
          { surface: "で" },
          { surface: "薬", reading: "くすり", romaji: "kusuri", meaning_id: "Obat", pos: "Kata Benda", jlpt: "N5", clickable: true },
          { surface: "をもらいました。" },
        ],
      },
    ],
    questions: [
      {
        prompt: "Apa yang dibawa penulis saat pergi ke klinik?",
        options: [
          "Paspor dan payung",
          "Kartu asuransi kesehatan (保険証)",
          "Laporan pekerjaan",
          "Kartu kredit",
        ],
        correct_index: 1,
        explanation_id: "Di kalimat ke-2 tertulis '保険証を持って病院へ行きました' (membawa kartu asuransi kesehatan ke rumah sakit).",
      },
    ],
  },

  // ==================== N3 (2 ARTICLES) ====================
  {
    id: "n3-mottainai-gomi",
    jlpt_level: "N3",
    category: "Budaya & Sosial",
    title_jp: "もったいないの生活とごみの分別",
    title_reading: "もったいないの せいかつと ごみの ぶんべつ",
    title_id: "Gaya Hidup Mottainai & Pemilahan Sampah di Jepang",
    read_minutes: 3,
    summary_id: "Memahami aturan pemilahan sampah (燃えるごみ / 資源ごみ) dan filosofi Mottainai yang wajib diketahui saat tinggal di Jepang.",
    sentences: [
      {
        id: "s1",
        translation_id: "Banyak orang asing yang baru tinggal di Jepang merasa terkejut dengan ketatnya aturan pemilahan sampah.",
        tokens: [
          { surface: "日本", reading: "にほん", romaji: "nihon", meaning_id: "Jepang", pos: "Kata Benda", jlpt: "N5", clickable: true },
          { surface: "に" },
          { surface: "住み始めた", reading: "すみはじめた", romaji: "sumihajimeta", meaning_id: "Mulai tinggal", pos: "Kata Kerja", jlpt: "N4", clickable: true },
          { surface: "ばかりの外国人の多くは、" },
          { surface: "ごみ", reading: "ごみ", romaji: "gomi", meaning_id: "Sampah", pos: "Kata Benda", jlpt: "N4", clickable: true },
          { surface: "の" },
          { surface: "分別", reading: "ぶんべつ", romaji: "bunbetsu", meaning_id: "Pemilahan / Pemisahan", pos: "Kata Benda", jlpt: "N3", clickable: true },
          { surface: "ルールが厳しいことに" },
          { surface: "驚く", reading: "おどろく", romaji: "odoroku", meaning_id: "Terkejut", pos: "Kata Kerja", jlpt: "N4", clickable: true },
          { surface: "。" },
        ],
      },
      {
        id: "s2",
        translation_id: "Sampah dibedakan menjadi sampah bakar, botol plastik, kaleng, dan hari pembuangannya sudah ditentukan.",
        tokens: [
          { surface: "燃えるごみ", reading: "もえるごみ", romaji: "moeru gomi", meaning_id: "Sampah yang bisa dibakar", pos: "Kata Benda", jlpt: "N3", clickable: true },
          { surface: "や" },
          { surface: "ペットボトル", reading: "ペットボトル", romaji: "pettobotoru", meaning_id: "Botol plastik PET", pos: "Kata Benda", jlpt: "N4", clickable: true },
          { surface: "、缶などに分けられ、捨てる" },
          { surface: "曜日", reading: "ようび", romaji: "youbi", meaning_id: "Hari dalam seminggu", pos: "Kata Benda", jlpt: "N5", clickable: true },
          { surface: "も" },
          { surface: "決まっている", reading: "きまっている", romaji: "kimatte iru", meaning_id: "Sudah ditetapkan", pos: "Kata Kerja", jlpt: "N4", clickable: true },
          { surface: "。" },
        ],
      },
      {
        id: "s3",
        translation_id: "Di balik ini terdapat semangat 'Mottainai' untuk menghargai sumber daya dan mendaur ulang barang yang masih bisa dipakai.",
        tokens: [
          { surface: "この背景には、" },
          { surface: "資源", reading: "しげん", romaji: "shigen", meaning_id: "Sumber daya", pos: "Kata Benda", jlpt: "N3", clickable: true },
          { surface: "を大切にし、まだ使えるものを" },
          { surface: "再利用", reading: "さいりよう", romaji: "sairiyou", meaning_id: "Daur ulang / Pakai ulang", pos: "Kata Benda", jlpt: "N3", clickable: true },
          { surface: "する「" },
          { surface: "もったいない", reading: "もったいない", romaji: "mottainai", meaning_id: "Sayang / Mubazir", pos: "Frasa Harian", jlpt: "N3", clickable: true },
          { surface: "」の精神がある。" },
        ],
      },
    ],
    questions: [
      {
        prompt: "Apa semangat budaya di balik ketatnya pemilahan sampah di Jepang menurut teks?",
        options: [
          "Agar biaya sewa apartemen menjadi lebih murah",
          "Semangat 'Mottainai' untuk menghargai sumber daya dan mendaur ulang",
          "Karena di Jepang tidak ada tempat pembuangan sampah",
          "Untuk menghukum pendatang baru",
        ],
        correct_index: 1,
        explanation_id: "Kalimat ke-3 menjelaskan bahwa di baliknya ada semangat 'もったいない' untuk menghargai sumber daya (資源を大切にし) dan mendaur ulang (再利用).",
      },
    ],
  },
  {
    id: "n3-cashless-japan",
    jlpt_level: "N3",
    category: "Kehidupan Modern",
    title_jp: "日本のキャッシュレス決済",
    title_reading: "にほんの キャッシュレス けっさい",
    title_id: "Pembayaran Non-Tunai di Jepang",
    read_minutes: 3,
    summary_id: "Teks khas Dokkai N3 membahas sisi positif dan negatif pembayaran non-tunai (Suica, PayPay, kartu).",
    sentences: [
      {
        id: "s1",
        translation_id: "Belakangan ini di Jepang pun, toko yang menerima pembayaran non-tunai meningkat pesat.",
        tokens: [
          { surface: "最近", reading: "さいきん", romaji: "saikin", meaning_id: "Belakangan ini", pos: "Kata Benda", jlpt: "N4", clickable: true },
          { surface: "、日本でも" },
          { surface: "キャッシュレス", reading: "キャッシュレス", romaji: "kyasshuresu", meaning_id: "Non-tunai (Cashless)", pos: "Kata Benda", jlpt: "N3", clickable: true },
          { surface: "決済", reading: "けっさい", romaji: "kessai", meaning_id: "Pembayaran / Transaksi", pos: "Kata Benda", jlpt: "N2", clickable: true },
          { surface: "が使える店が" },
          { surface: "急激に", reading: "きゅうげきに", romaji: "kyuugeki ni", meaning_id: "Secara drastis / pesat", pos: "Kata Sifat-な", jlpt: "N3", clickable: true },
          { surface: "増えている", reading: "ふえている", romaji: "fuete iru", meaning_id: "Sedang meningkat", pos: "Kata Kerja", jlpt: "N4", clickable: true },
          { surface: "。" },
        ],
      },
      {
        id: "s2",
        translation_id: "Karena tidak perlu mengeluarkan uang receh dan sering mendapat poin, ini sangat praktis.",
        tokens: [
          { surface: "小銭", reading: "こぜに", romaji: "kozeni", meaning_id: "Uang receh / koin", pos: "Kata Benda", jlpt: "N3", clickable: true },
          { surface: "を出す手間がなく、" },
          { surface: "ポイント", reading: "ポイント", romaji: "pointo", meaning_id: "Poin reward", pos: "Kata Benda", jlpt: "N4", clickable: true },
          { surface: "も貯まるのでとても" },
          { surface: "便利", reading: "べんり", romaji: "benri", meaning_id: "Praktis", pos: "Kata Sifat-な", jlpt: "N4", clickable: true },
          { surface: "だ。" },
        ],
      },
      {
        id: "s3",
        translation_id: "Namun, karena tidak terasa uang berkurang, ada pula kecenderungan orang menjadi boros berbelanja.",
        tokens: [
          { surface: "一方で、" },
          { surface: "お金", reading: "おかね", romaji: "okane", meaning_id: "Uang", pos: "Kata Benda", jlpt: "N5", clickable: true },
          { surface: "が減る" },
          { surface: "実感", reading: "じっかん", romaji: "jikkan", meaning_id: "Rasa nyata / Kesadaran langsung", pos: "Kata Benda", jlpt: "N3", clickable: true },
          { surface: "がないため、" },
          { surface: "使いすぎて", reading: "つかいすぎて", romaji: "tsukaisugite", meaning_id: "Terlalu boros memakai", pos: "Kata Kerja", jlpt: "N4", clickable: true },
          { surface: "しまう" },
          { surface: "傾向", reading: "けいこう", romaji: "keikou", meaning_id: "Kecenderungan", pos: "Kata Benda", jlpt: "N2", clickable: true },
          { surface: "もある。" },
        ],
      },
    ],
    questions: [
      {
        prompt: "Apa risiko pembayaran non-tunai yang disebutkan penulis?",
        options: [
          "Tidak bisa mendapatkan poin reward",
          "Cenderung boros karena tidak merasakan uang berkurang secara fisik",
          "Harus selalu membawa banyak uang koin",
          "Hanya bisa dipakai di hari Minggu",
        ],
        correct_index: 1,
        explanation_id: "Kalimat ke-3 menyebut 'お金が減る実感がないため、使いすぎてしまう傾向もある'.",
      },
    ],
  },

  // ==================== N2 (2 ARTICLES) ====================
  {
    id: "n2-no-zangyou-day",
    jlpt_level: "N2",
    category: "Dunia Kerja Jepang",
    title_jp: "ノー残業デーと業務の効率化",
    title_reading: "ノーざんぎょうデーと ぎょうむの こうりつか",
    title_id: "Hari Tanpa Lembur & Efisiensi Kerja",
    read_minutes: 3,
    summary_id: "Artikel bisnis khas JLPT N2 mengenai reformasi gaya kerja (働き方改革) dan peningkatan efisiensi di perusahaan Jepang.",
    sentences: [
      {
        id: "s1",
        translation_id: "Belakangan ini, semakin banyak perusahaan Jepang yang menerapkan 'Hari Tanpa Lembur' sekali seminggu.",
        tokens: [
          { surface: "近年", reading: "きんねん", romaji: "kinnen", meaning_id: "Tahun-tahun belakangan", pos: "Kata Benda", jlpt: "N2", clickable: true },
          { surface: "、週に一度「" },
          { surface: "ノー残業デー", reading: "ノーざんぎょうデー", romaji: "noo zangyou dee", meaning_id: "Hari bebas lembur", pos: "Kata Benda", jlpt: "N2", clickable: true },
          { surface: "」を" },
          { surface: "導入", reading: "どうにゅう", romaji: "dounyuu", meaning_id: "Menerapkan / Memperkenalkan (sistem)", pos: "Kata Kerja", jlpt: "N2", clickable: true },
          { surface: "する日本企業が増えている。" },
        ],
      },
      {
        id: "s2",
        translation_id: "Namun, sekadar menetapkan aturan pulang cepat tidak serta-merta mengurangi beban kerja karyawan.",
        tokens: [
          { surface: "しかし、単に早く帰る規則を設けるだけでは、社員の" },
          { surface: "負担", reading: "ふたん", romaji: "futan", meaning_id: "Beban (kerja/biaya)", pos: "Kata Benda", jlpt: "N2", clickable: true },
          { surface: "が自然に減る" },
          { surface: "わけではない", reading: "わけではない", romaji: "wake dewa nai", meaning_id: "Bukan berarti ...", pos: "Tata Bahasa", jlpt: "N2", clickable: true },
          { surface: "。" },
        ],
      },
      {
        id: "s3",
        translation_id: "Meninjau ulang rapat yang tidak perlu dan meningkatkan efisiensi pekerjaan melalui sistem digital adalah kunci keberhasilannya.",
        tokens: [
          { surface: "不要な" },
          { surface: "打ち合わせ", reading: "うちあわせ", romaji: "uchiawase", meaning_id: "Rapat koordinasi", pos: "Kata Benda", jlpt: "N2", clickable: true },
          { surface: "を" },
          { surface: "見直し", reading: "みなおし", romaji: "minaosh", meaning_id: "Meninjau ulang", pos: "Kata Kerja", jlpt: "N2", clickable: true },
          { surface: "、デジタル化によって業務の" },
          { surface: "効率", reading: "こうりつ", romaji: "kouritsu", meaning_id: "Efisiensi", pos: "Kata Benda", jlpt: "N2", clickable: true },
          { surface: "を高めることこそが、真の" },
          { surface: "成果", reading: "せいか", romaji: "seika", meaning_id: "Hasil nyata / Pencapaian", pos: "Kata Benda", jlpt: "N2", clickable: true },
          { surface: "につながる。" },
        ],
      },
    ],
    questions: [
      {
        prompt: "Menurut penulis, apa kunci agar 'Hari Tanpa Lembur' benar-benar membuahkan hasil nyata?",
        options: [
          "Cukup dengan mematikan lampu kantor lebih awal",
          "Meninjau ulang rapat yang tidak perlu dan meningkatkan efisiensi lewat digitalisasi",
          "Memindahkan semua lembur ke hari Sabtu dan Minggu",
          "Mengurangi jumlah karyawan di perusahaan",
        ],
        correct_index: 1,
        explanation_id: "Kalimat ke-3 menekankan '不要な打ち合わせを見直し、デジタル化によって業務の効率を高めることこそが、真の成果につながる'.",
      },
    ],
  },
  {
    id: "n2-language-consistency",
    jlpt_level: "N2",
    category: "Pendidikan",
    title_jp: "語学学習と継続の力",
    title_reading: "ごがくがくしゅうと けいぞくの ちから",
    title_id: "Kekuatan Konsistensi dalam Belajar Bahasa",
    read_minutes: 3,
    summary_id: "Esai motivasi khas JLPT N2 tentang efektivitas spaced repetition dan belajar singkat setiap hari.",
    sentences: [
      {
        id: "s1",
        translation_id: "Dalam belajar bahasa asing, belajar 15 menit setiap hari jauh lebih efektif dibanding belajar 5 jam sekaligus di akhir pekan.",
        tokens: [
          { surface: "語学学習", reading: "ごがくがくしゅう", romaji: "gogaku gakushuu", meaning_id: "Pembelajaran bahasa asing", pos: "Kata Benda", jlpt: "N2", clickable: true },
          { surface: "においては、週末にまとめて五時間勉強するよりも、毎日十五分" },
          { surface: "継続", reading: "けいぞく", romaji: "keizoku", meaning_id: "Melanjutkan / Konsisten", pos: "Kata Kerja", jlpt: "N2", clickable: true },
          { surface: "する方がはるかに" },
          { surface: "効果的", reading: "こうかてき", romaji: "koukateki", meaning_id: "Efektif", pos: "Kata Sifat-な", jlpt: "N2", clickable: true },
          { surface: "だ。" },
        ],
      },
      {
        id: "s2",
        translation_id: "Otak manusia memperkuat ingatan dengan cara mengulang kembali informasi tepat sebelum dilupakan.",
        tokens: [
          { surface: "人間の脳は、情報を忘れる直前に" },
          { surface: "復習", reading: "ふくしゅう", romaji: "fukushuu", meaning_id: "Mengulang pelajaran (Review)", pos: "Kata Kerja", jlpt: "N4", clickable: true },
          { surface: "を繰り返すことで、" },
          { surface: "記憶", reading: "きおく", romaji: "kioku", meaning_id: "Ingatan / Memori", pos: "Kata Benda", jlpt: "N3", clickable: true },
          { surface: "を強く" },
          { surface: "定着", reading: "ていちゃく", romaji: "teichaku", meaning_id: "Melekat kuat / Menetap", pos: "Kata Kerja", jlpt: "N2", clickable: true },
          { surface: "させる仕組みを持っている。" },
        ],
      },
    ],
    questions: [
      {
        prompt: "Bagaimana cara otak memperkuat ingatan menurut teks di atas?",
        options: [
          "Dengan menghafal sekaligus 5 jam di hari Minggu saja",
          "Dengan mengulang materi tepat sebelum informasi itu terlupakan",
          "Dengan menghindari tidur malam sebelum ujian",
          "Dengan membaca satu kali tanpa pernah diulang",
        ],
        correct_index: 1,
        explanation_id: "Teks menjelaskan '情報を忘れる直前に復習を繰り返すことで、記憶を強く定着させる' — inilah prinsip utama FSRS!",
      },
    ],
  },

  // ==================== N1 (2 ARTICLES) ====================
  {
    id: "n1-shoushika-jinzai",
    jlpt_level: "N1",
    category: "Berita & Editorial",
    title_jp: "少子高齢化と外国人材の受け入れ",
    title_reading: "しょうしこうれいかと がいこくじんざいの うけいれ",
    title_id: "Penurunan Kelahiran & Penerimaan SDM Asing di Jepang",
    read_minutes: 3,
    summary_id: "Tajuk rencana tingkat JLPT N1 tentang tantangan demografi Jepang dan kebijakan integrasi tenaga kerja asing.",
    sentences: [
      {
        id: "s1",
        translation_id: "Di Jepang, penurunan angka kelahiran dan penuaan penduduk semakin mencolok, sehingga kekurangan tenaga kerja menjadi isu serius.",
        tokens: [
          { surface: "日本では" },
          { surface: "少子高齢化", reading: "しょうしこうれいか", romaji: "shoushi koureika", meaning_id: "Penurunan kelahiran & penuaan populasi", pos: "Kata Benda", jlpt: "N1", clickable: true },
          { surface: "が" },
          { surface: "顕著", reading: "けんちょ", romaji: "kencho", meaning_id: "Mencolok / Sangat kentara", pos: "Kata Sifat-な", jlpt: "N1", clickable: true },
          { surface: "になっており、深刻な" },
          { surface: "人手不足", reading: "ひとでぶそく", romaji: "hitode busoku", meaning_id: "Kekurangan tenaga kerja", pos: "Kata Benda", jlpt: "N2", clickable: true },
          { surface: "が課題となっている。" },
        ],
      },
      {
        id: "s2",
        translation_id: "Berdasarkan situasi tersebut, berbagai industri terpaksa meninjau ulang sistem penerimaan tenaga kerja asing.",
        tokens: [
          { surface: "こうした現状を" },
          { surface: "踏まえて", reading: "ふまえて", romaji: "fumaete", meaning_id: "Berdasarkan / Dengan mempertimbangkan", pos: "Tata Bahasa", jlpt: "N1", clickable: true },
          { surface: "、多くの産業が外国人材の受け入れ体制を見直さ" },
          { surface: "ざるを得ない", reading: "ざるをえない", romaji: "zaru o enai", meaning_id: "Terpaksa harus / Tak terhindarkan", pos: "Tata Bahasa", jlpt: "N1", clickable: true },
          { surface: "。" },
        ],
      },
      {
        id: "s3",
        translation_id: "Untuk mewujudkan masyarakat multikultural yang berkelanjutan, dukungan pendidikan bahasa dan lingkungan kerja yang adil mutlak diperlukan.",
        tokens: [
          { surface: "持続可能な" },
          { surface: "共生社会", reading: "きょうせいしゃかい", romaji: "kyousei shakai", meaning_id: "Masyarakat hidup berdampingan (multikultural)", pos: "Kata Benda", jlpt: "N1", clickable: true },
          { surface: "を実現するには、語学支援と公正な労働環境の整備が" },
          { surface: "不可欠", reading: "ふかけつ", romaji: "fukaketsu", meaning_id: "Mutlak diperlukan", pos: "Kata Sifat-な", jlpt: "N1", clickable: true },
          { surface: "だ。" },
        ],
      },
    ],
    questions: [
      {
        prompt: "Apa yang dinilai mutlak diperlukan (不可欠) untuk mewujudkan masyarakat hidup berdampingan yang berkelanjutan?",
        options: [
          "Menghentikan seluruh penerimaan tenaga kerja asing",
          "Dukungan pendidikan bahasa dan penataan lingkungan kerja yang adil",
          "Mewajibkan jam lembur tambahan bagi semua industri",
          "Mengurangi penggunaan teknologi di pabrik",
        ],
        correct_index: 1,
        explanation_id: "Kalimat terakhir menegaskan '語学支援と公正な労働環境の整備が不可欠だ'.",
      },
    ],
  },
  {
    id: "n1-ai-human-role",
    jlpt_level: "N1",
    category: "Teknologi & Etika",
    title_jp: "AI時代における人間の役割",
    title_reading: "AIじだいに おける にんげんの やくわり",
    title_id: "Peran Manusia di Era Kecerdasan Buatan",
    read_minutes: 3,
    summary_id: "Esai reflektif JLPT N1 mengenai keseimbangan otomatisasi AI dan penilaian etis manusia.",
    sentences: [
      {
        id: "s1",
        translation_id: "Meskipun AI dapat memproses data dalam jumlah raksasa dengan sigap, keputusan akhir yang menyangkut nilai kemanusiaan tetap memerlukan pertimbangan hati-hati.",
        tokens: [
          { surface: "AIは膨大なデータを" },
          { surface: "迅速", reading: "じんそく", romaji: "jinsoku", meaning_id: "Cepat tanggap / Sigap", pos: "Kata Sifat-な", jlpt: "N1", clickable: true },
          { surface: "に処理できる" },
          { surface: "にもかかわらず", reading: "にもかかわらず", romaji: "ni mo kakawarazu", meaning_id: "Meskipun / Kendati demikian", pos: "Tata Bahasa", jlpt: "N1", clickable: true },
          { surface: "、人の価値観に関わる最終判断には" },
          { surface: "慎重", reading: "しんちょう", romaji: "shinchou", meaning_id: "Hati-hati / Penuh pertimbangan", pos: "Kata Sifat-な", jlpt: "N1", clickable: true },
          { surface: "な検討が求められる。" },
        ],
      },
      {
        id: "s2",
        translation_id: "Ada kekhawatiran akan ketergantungan berlebih pada algoritma, namun menggunakan AI sebagai mitra berpikir justru membuka kemungkinan baru.",
        tokens: [
          { surface: "アルゴリズムへの過度な依存に対する" },
          { surface: "懸念", reading: "けねん", romaji: "kenen", meaning_id: "Kekhawatiran mendalam", pos: "Kata Benda", jlpt: "N1", clickable: true },
          { surface: "はあるものの、AIを思考の伴走者として活用すれば新たな" },
          { surface: "可能性", reading: "かのうせい", romaji: "kanousei", meaning_id: "Kemungkinan / Potensi", pos: "Kata Benda", jlpt: "N3", clickable: true },
          { surface: "が開ける。" },
        ],
      },
    ],
    questions: [
      {
        prompt: "Bagaimana pandangan penulis terhadap pemanfaatan AI?",
        options: [
          "AI harus dilarang total karena menimbulkan kekhawatiran",
          "AI dapat dipercaya mengambil semua keputusan etis tanpa pengawasan",
          "Tetap perlu kehati-hatian pada keputusan bernilai manusiawi, namun AI sebagai mitra berpikir membuka kemungkinan baru",
          "AI tidak mampu memproses data dalam jumlah besar",
        ],
        correct_index: 2,
        explanation_id: "Penulis menekankan kehati-hatian pada keputusan akhir (慎重な検討), sekaligus melihat potensi baru bila AI dimanfaatkan sebagai mitra berpikir (思考の伴走者).",
      },
    ],
  },
];
