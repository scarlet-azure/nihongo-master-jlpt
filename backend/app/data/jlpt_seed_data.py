"""
Curated JLPT N5–N1 dataset for Indonesian learners.
Includes Vocabularies (Goi), Kanji, Grammar (Bunpou), Choukai dialogues, and JLPT Questions.
"""

VOCABULARIES = [
    # ==================== N5 ====================
    {
        "slug": "taberu-n5",
        "jlpt_level": "N5",
        "word": "食べる",
        "reading": "たべる",
        "romaji": "taberu",
        "meaning_id": "Makan",
        "part_of_speech": "Kata Kerja",
        "example_sentence_jp": "毎朝パンと卵を食べます。",
        "example_sentence_reading": "まいあさ パンと たまごを たべます。",
        "example_sentence_id": "Setiap pagi saya makan roti dan telur.",
        "nuance_note": "Kata kerja Ichidan (golongan 2). Bentuk sopan: 食べます (tabemasu)."
    },
    {
        "slug": "nomu-n5",
        "jlpt_level": "N5",
        "word": "飲む",
        "reading": "のむ",
        "romaji": "nomu",
        "meaning_id": "Minum",
        "part_of_speech": "Kata Kerja",
        "example_sentence_jp": "冷たいお茶を飲みませんか。",
        "example_sentence_reading": "つめたい おちゃを のみませんか。",
        "example_sentence_id": "Maukah minum teh dingin?",
        "nuance_note": "Juga digunakan untuk minum obat (薬を飲む / kusuri o nomu)."
    },
    {
        "slug": "gakusei-n5",
        "jlpt_level": "N5",
        "word": "学生",
        "reading": "がくせい",
        "romaji": "gakusei",
        "meaning_id": "Pelajar / Mahasiswa",
        "part_of_speech": "Kata Benda",
        "example_sentence_jp": "私はインドネシアの大学生です。",
        "example_sentence_reading": "わたしは インドネシアの だいがくせいです。",
        "example_sentence_id": "Saya adalah mahasiswa Indonesia.",
        "nuance_note": "Umumnya merujuk pada siswa SMP/SMA hingga mahasiswa universitas."
    },
    {
        "slug": "sensei-n5",
        "jlpt_level": "N5",
        "word": "先生",
        "reading": "せんせい",
        "romaji": "sensei",
        "meaning_id": "Guru / Dosen / Dokter",
        "part_of_speech": "Kata Benda",
        "example_sentence_jp": "田中先生はとても親切です。",
        "example_sentence_reading": "たなかせんせいは とても しんせつです。",
        "example_sentence_id": "Guru Tanaka sangat ramah.",
        "nuance_note": "Tidak digunakan untuk menyebut diri sendiri; gunakan 教師 (kyoushi) untuk profesi guru."
    },
    {
        "slug": "oishii-n5",
        "jlpt_level": "N5",
        "word": "美味しい",
        "reading": "おいしい",
        "romaji": "oishii",
        "meaning_id": "Enak / Lezat",
        "part_of_speech": "Kata Sifat",
        "example_sentence_jp": "このラーメンは本当に美味しいですね。",
        "example_sentence_reading": "このラーメンは ほんとうに おいしいですね。",
        "example_sentence_id": "Ramen ini benar-benar enak ya.",
        "nuance_note": "Kata sifat-i (い形容詞). Biasanya ditulis dalam hiragana (おいしい)."
    },
    {
        "slug": "atarashii-n5",
        "jlpt_level": "N5",
        "word": "新しい",
        "reading": "あたらしい",
        "romaji": "atarashii",
        "meaning_id": "Baru",
        "part_of_speech": "Kata Sifat",
        "example_sentence_jp": "昨日、新しいパソコンを買いました。",
        "example_sentence_reading": "きのう、あたらしい パソコンを かいました。",
        "example_sentence_id": "Kemarin saya membeli laptop baru.",
        "nuance_note": "Lawan katanya adalah 古い (furui / lama)."
    },
    {
        "slug": "eki-n5",
        "jlpt_level": "N5",
        "word": "駅",
        "reading": "えき",
        "romaji": "eki",
        "meaning_id": "Stasiun kereta",
        "part_of_speech": "Kata Benda",
        "example_sentence_jp": "駅から会社まで歩いて十分です。",
        "example_sentence_reading": "えきから かいしゃまで あるいて じゅっぷんです。",
        "example_sentence_id": "Dari stasiun ke kantor jalan kaki 10 menit.",
        "nuance_note": "Sering muncul dalam soal Choukai tentang arah dan jadwal."
    },
    {
        "slug": "yoroshiku-onegaishimasu-n5",
        "jlpt_level": "N5",
        "word": "よろしくお願いします",
        "reading": "よろしくおねがいします",
        "romaji": "yoroshiku onegaishimasu",
        "meaning_id": "Mohon bantuannya / Senang berkenalan",
        "part_of_speech": "Ungkapan",
        "example_sentence_jp": "初めまして、ブディです。よろしくお願いします。",
        "example_sentence_reading": "はじめまして、ブディです。よろしくおねがいします。",
        "example_sentence_id": "Perkenalkan, saya Budi. Mohon kerja samanya.",
        "nuance_note": "Ungkapan serbaguna saat perkenalan, meminta tolong, atau menutup email kerja."
    },
    {
        "slug": "kiku-n5",
        "jlpt_level": "N5",
        "word": "聞く",
        "reading": "きく",
        "romaji": "kiku",
        "meaning_id": "Mendengar / Bertanya",
        "part_of_speech": "Kata Kerja",
        "example_sentence_jp": "毎日日本語のラジオを聞いています。",
        "example_sentence_reading": "まいにち にほんごの ラジオを きいています。",
        "example_sentence_id": "Setiap hari saya mendengarkan radio bahasa Jepang.",
        "nuance_note": "Dengan partikel に (先生に聞く) artinya 'bertanya kepada guru'."
    },
    {
        "slug": "shizuka-n5",
        "jlpt_level": "N5",
        "word": "静か",
        "reading": "しずか",
        "romaji": "shizuka",
        "meaning_id": "Tenang / Sepi",
        "part_of_speech": "Kata Sifat",
        "example_sentence_jp": "この図書館はとても静かです。",
        "example_sentence_reading": "この としょかんは とても しずかです。",
        "example_sentence_id": "Perpustakaan ini sangat tenang.",
        "nuance_note": "Kata sifat-na (な形容詞), diikuti な saat menerangkan kata benda: 静かな部屋."
    },

    # ==================== N4 ====================
    {
        "slug": "junbi-n4",
        "jlpt_level": "N4",
        "word": "準備",
        "reading": "じゅんび",
        "romaji": "junbi",
        "meaning_id": "Persiapan",
        "part_of_speech": "Kata Benda",
        "example_sentence_jp": "JLPTの試験に向けて準備をしています。",
        "example_sentence_reading": "JLPTの しけんに むけて じゅんびを しています。",
        "example_sentence_id": "Saya sedang melakukan persiapan menghadapi ujian JLPT.",
        "nuance_note": "Sering digabung dengan する menjadi 準備する (mempersiapkan)."
    },
    {
        "slug": "keiken-n4",
        "jlpt_level": "N4",
        "word": "経験",
        "reading": "けいけん",
        "romaji": "keiken",
        "meaning_id": "Pengalaman",
        "part_of_speech": "Kata Benda",
        "example_sentence_jp": "日本で働いた経験がありますか。",
        "example_sentence_reading": "にほんで はたらいた けいけんが ありますか。",
        "example_sentence_id": "Apakah Anda memiliki pengalaman bekerja di Jepang?",
        "nuance_note": "Sangat sering dipakai dalam wawancara kerja Tokutei Ginou / LPK."
    },
    {
        "slug": "tetsudau-n4",
        "jlpt_level": "N4",
        "word": "手伝う",
        "reading": "てつだう",
        "romaji": "tetsudau",
        "meaning_id": "Membantu (pekerjaan/tugas)",
        "part_of_speech": "Kata Kerja",
        "example_sentence_jp": "荷物が重そうですね。手伝いましょうか。",
        "example_sentence_reading": "にもつが おもそうですね。てつだいましょうか。",
        "example_sentence_id": "Barang bawaannya kelihatan berat ya. Boleh saya bantu?",
        "nuance_note": "Beda dengan 助ける (tasukeru) yang berarti menyelamatkan/menolong dalam keadaan darurat."
    },
    {
        "slug": "fukuzatsu-n4",
        "jlpt_level": "N4",
        "word": "複雑",
        "reading": "ふくざつ",
        "romaji": "fukuzatsu",
        "meaning_id": "Rumit / Kompleks",
        "part_of_speech": "Kata Sifat",
        "example_sentence_jp": "東京の電車の乗り換えは少し複雑です。",
        "example_sentence_reading": "とうきょうの でんしゃの のりかえは すこし ふくざつです。",
        "example_sentence_id": "Transit kereta di Tokyo agak rumit.",
        "nuance_note": "Lawan katanya adalah 簡単 (kantan / mudah)."
    },
    {
        "slug": "otsukaresama-n4",
        "jlpt_level": "N4",
        "word": "お疲れ様です",
        "reading": "おつかれさまです",
        "romaji": "otsukaresama desu",
        "meaning_id": "Terima kasih atas kerja kerasnya",
        "part_of_speech": "Ungkapan",
        "example_sentence_jp": "今日も一日お疲れ様でした。",
        "example_sentence_reading": "きょうも いちにち おつかれさまでした。",
        "example_sentence_id": "Terima kasih atas kerja kerasnya hari ini.",
        "nuance_note": "Salam wajib di lingkungan kerja Jepang saat bertemu rekan atau pulang kerja."
    },
    {
        "slug": "yoyaku-n4",
        "jlpt_level": "N4",
        "word": "予約",
        "reading": "よやく",
        "romaji": "yoyaku",
        "meaning_id": "Reservasi / Pemesanan",
        "part_of_speech": "Kata Benda",
        "example_sentence_jp": "レストランを七時に予約しました。",
        "example_sentence_reading": "レストランを しちじに よやくしました。",
        "example_sentence_id": "Saya sudah mereservasi restoran untuk jam tujuh.",
        "nuance_note": "Bisa digunakan untuk hotel, dokter, tiket, maupun restoran."
    },
    {
        "slug": "erabu-n4",
        "jlpt_level": "N4",
        "word": "選ぶ",
        "reading": "えらぶ",
        "romaji": "erabu",
        "meaning_id": "Memilih",
        "part_of_speech": "Kata Kerja",
        "example_sentence_jp": "正しい答えを一つ選んでください。",
        "example_sentence_reading": "ただしい こたえを ひとつ えらんでください。",
        "example_sentence_id": "Silakan pilih satu jawaban yang benar.",
        "nuance_note": "Instruksi standar yang selalu muncul di lembar soal JLPT."
    },
    {
        "slug": "shinpai-n4",
        "jlpt_level": "N4",
        "word": "心配",
        "reading": "しんぱい",
        "romaji": "shinpai",
        "meaning_id": "Khawatir",
        "part_of_speech": "Kata Sifat",
        "example_sentence_jp": "試験の結果が心配です。",
        "example_sentence_reading": "しけんの けっかが しんぱいです。",
        "example_sentence_id": "Saya khawatir dengan hasil ujian.",
        "nuance_note": "Bisa berfungsi sebagai kata sifat-na maupun kata kerja する (心配する)."
    },

    # ==================== N3 ====================
    {
        "slug": "eikyou-n3",
        "jlpt_level": "N3",
        "word": "影響",
        "reading": "えいきょう",
        "romaji": "eikyou",
        "meaning_id": "Pengaruh / Dampak",
        "part_of_speech": "Kata Benda",
        "example_sentence_jp": "台風の影響で電車が止まりました。",
        "example_sentence_reading": "たいふうの えいきょうで でんしゃが とまりました。",
        "example_sentence_id": "Kereta berhenti akibat dampak angin topan.",
        "nuance_note": "Kolokasi umum: 影響を与える (memberi pengaruh), 影響を受ける (menerima pengaruh)."
    },
    {
        "slug": "kaiketsu-n3",
        "jlpt_level": "N3",
        "word": "解決",
        "reading": "かいけつ",
        "romaji": "kaiketsu",
        "meaning_id": "Penyelesaian / Solusi",
        "part_of_speech": "Kata Benda",
        "example_sentence_jp": "チームで話し合って問題を解決しました。",
        "example_sentence_reading": "チームで はなしあって もんだいを かいけつしました。",
        "example_sentence_id": "Kami berdiskusi dalam tim dan menyelesaikan masalahnya.",
        "nuance_note": "Sering dipasangkan dengan 問題 (mondai / masalah)."
    },
    {
        "slug": "tsuzukeru-n3",
        "jlpt_level": "N3",
        "word": "続ける",
        "reading": "つづける",
        "romaji": "tsuzukeru",
        "meaning_id": "Melanjutkan (transitif)",
        "part_of_speech": "Kata Kerja",
        "example_sentence_jp": "諦めずに勉強を続けることが大切です。",
        "example_sentence_reading": "あきらめずに べんきょうを つづけることが たいせつです。",
        "example_sentence_id": "Penting untuk terus melanjutkan belajar tanpa menyerah.",
        "nuance_note": "Pasangan intransitifnya adalah 続く (tsuzuku / berlanjut)."
    },
    {
        "slug": "igai-n3",
        "jlpt_level": "N3",
        "word": "意外",
        "reading": "いがい",
        "romaji": "igai",
        "meaning_id": "Tak terduga / Di luar dugaan",
        "part_of_speech": "Kata Sifat",
        "example_sentence_jp": "この試験は意外と簡単でした。",
        "example_sentence_reading": "この しけんは いがいと かんたんでした。",
        "example_sentence_id": "Ujian ini ternyata di luar dugaan cukup mudah.",
        "nuance_note": "Bentuk 意外と (igai to) sangat sering dipakai dalam percakapan sehari-hari."
    },
    {
        "slug": "sekinin-n3",
        "jlpt_level": "N3",
        "word": "責任",
        "reading": "せきにん",
        "romaji": "sekinin",
        "meaning_id": "Tanggung jawab",
        "part_of_speech": "Kata Benda",
        "example_sentence_jp": "自分の仕事に責任を持つべきです。",
        "example_sentence_reading": "じぶんの しごとに せきにんを もつべきです。",
        "example_sentence_id": "Seharusnya bertanggung jawab atas pekerjaan sendiri.",
        "nuance_note": "Kolokasi: 責任を持つ (memiliki tanggung jawab), 責任を取る (mengambil tanggung jawab)."
    },
    {
        "slug": "ki-o-tsukeru-n3",
        "jlpt_level": "N3",
        "word": "気をつける",
        "reading": "きをつける",
        "romaji": "ki o tsukeru",
        "meaning_id": "Berhati-hati / Memperhatikan",
        "part_of_speech": "Ungkapan",
        "example_sentence_jp": "寒くなってきたので、体調に気をつけてください。",
        "example_sentence_reading": "さむくなってきたので、たいちょうに きをつけてください。",
        "example_sentence_id": "Karena sudah mulai dingin, tolong jaga kondisi tubuh Anda.",
        "nuance_note": "Gunakan partikel に sebelum 気をつける untuk objek yang diwaspadai."
    },
    {
        "slug": "fuan-n3",
        "jlpt_level": "N3",
        "word": "不安",
        "reading": "ふあん",
        "romaji": "fuan",
        "meaning_id": "Cemas / Gelisah",
        "part_of_speech": "Kata Sifat",
        "example_sentence_jp": "初めての海外生活で少し不安を感じています。",
        "example_sentence_reading": "はじめての かいがいせいかつで すこし ふあんを かんじています。",
        "example_sentence_id": "Saya merasa sedikit cemas karena ini pertama kalinya hidup di luar negeri.",
        "nuance_note": "Lebih mendalam dibanding 心配; sering terkait ketidakpastian masa depan."
    },
    {
        "slug": "kanousei-n3",
        "jlpt_level": "N3",
        "word": "可能性",
        "reading": "かのうせい",
        "romaji": "kanousei",
        "meaning_id": "Kemungkinan / Potensi",
        "part_of_speech": "Kata Benda",
        "example_sentence_jp": "明日は雨が降る可能性が高いです。",
        "example_sentence_reading": "あしたは あめが ふる かのうせいが たかいです。",
        "example_sentence_id": "Besok kemungkinan besar akan turun hujan.",
        "nuance_note": "Sering muncul dalam berita cuaca, bisnis, dan teks Dokkai N3."
    },

    # ==================== N2 ====================
    {
        "slug": "kouritsu-n2",
        "jlpt_level": "N2",
        "word": "効率",
        "reading": "こうりつ",
        "romaji": "kouritsu",
        "meaning_id": "Efisiensi",
        "part_of_speech": "Kata Benda",
        "example_sentence_jp": "新しいシステムを導入して、業務の効率が上がりました。",
        "example_sentence_reading": "あたらしい システムを どうにゅうして、ぎょうむの こうりつが あがりました。",
        "example_sentence_id": "Dengan menerapkan sistem baru, efisiensi kerja meningkat.",
        "nuance_note": "Bentuk sifat: 効率的 (kouritsuteki / efisien)."
    },
    {
        "slug": "keikou-n2",
        "jlpt_level": "N2",
        "word": "傾向",
        "reading": "けいこう",
        "romaji": "keikou",
        "meaning_id": "Kecenderungan / Tren",
        "part_of_speech": "Kata Benda",
        "example_sentence_jp": "近年、オンラインで学ぶ人が増える傾向にある。",
        "example_sentence_reading": "きんねん、オンラインで まなぶ ひとが ふえる けいこうに ある。",
        "example_sentence_id": "Belakangan ini ada kecenderungan meningkatnya orang yang belajar secara daring.",
        "nuance_note": "Sangat sering muncul di soal Dokkai (bacaan) N2."
    },
    {
        "slug": "haaku-n2",
        "jlpt_level": "N2",
        "word": "把握",
        "reading": "はあく",
        "romaji": "haaku",
        "meaning_id": "Memahami secara menyeluruh / Menguasai situasi",
        "part_of_speech": "Kata Kerja",
        "example_sentence_jp": "まずは現状を正確に把握する必要があります。",
        "example_sentence_reading": "まずは げんじょうを せいかくに はあくする ひつようが あります。",
        "example_sentence_id": "Pertama-tama, kita perlu memahami kondisi saat ini secara akurat.",
        "nuance_note": "Kata kerja する formal untuk dunia kerja dan akademik."
    },
    {
        "slug": "aimai-n2",
        "jlpt_level": "N2",
        "word": "曖昧",
        "reading": "あいまい",
        "romaji": "aimai",
        "meaning_id": "Samar / Ambigu / Tidak jelas",
        "part_of_speech": "Kata Sifat",
        "example_sentence_jp": "日本語には曖昧な表現が多いと言われます。",
        "example_sentence_reading": "にほんごには あいまいな ひょうげんが おおいと いわれます。",
        "example_sentence_id": "Dikatakan bahwa dalam bahasa Jepang banyak ungkapan yang ambigu.",
        "nuance_note": "Kata sifat-na yang sering digunakan untuk sikap, jawaban, atau ingatan."
    },
    {
        "slug": "kakeru-seika-n2",
        "jlpt_level": "N2",
        "word": "成果",
        "reading": "せいか",
        "romaji": "seika",
        "meaning_id": "Hasil nyata / Pencapaian",
        "part_of_speech": "Kata Benda",
        "example_sentence_jp": "毎日の努力がようやく成果として現れた。",
        "example_sentence_reading": "まいにちの どりょくが ようやく せいかとして あらわれた。",
        "example_sentence_id": "Usaha setiap hari akhirnya terwujud sebagai hasil nyata.",
        "nuance_note": "Berbeda dengan 結果 (kekka / hasil netral), 成果 selalu bernuansa positif atas usaha."
    },
    {
        "slug": "shouchi-itashimashita-n2",
        "jlpt_level": "N2",
        "word": "承知いたしました",
        "reading": "しょうちいたしました",
        "romaji": "shouchi itashimashita",
        "meaning_id": "Baik, saya mengerti (sangat sopan/bisnis)",
        "part_of_speech": "Ungkapan",
        "example_sentence_jp": "ご指示の件、承知いたしました。",
        "example_sentence_reading": "ごしじの けん、しょうちいたしました。",
        "example_sentence_id": "Mengenai instruksi Anda, baik saya mengerti.",
        "nuance_note": "Keigo (Kenjougo) standar untuk atasan atau klien, lebih sopan dari わかりました."
    },

    # ==================== N1 ====================
    {
        "slug": "gaitou-n1",
        "jlpt_level": "N1",
        "word": "該当",
        "reading": "がいとう",
        "romaji": "gaitou",
        "meaning_id": "Memenuhi syarat / Termasuk dalam kategori",
        "part_of_speech": "Kata Kerja",
        "example_sentence_jp": "以下の条件に該当する方は申請できます。",
        "example_sentence_reading": "いかの じょうけんに がいとうする かたは しんせいできます。",
        "example_sentence_id": "Orang yang memenuhi persyaratan berikut dapat mengajukan permohonan.",
        "nuance_note": "Sangat umum di dokumen resmi, syarat beasiswa MEXT, dan peraturan hukum."
    },
    {
        "slug": "mizou-n1",
        "jlpt_level": "N1",
        "word": "未曾有",
        "reading": "みぞう",
        "romaji": "mizou",
        "meaning_id": "Belum pernah terjadi sebelumnya",
        "part_of_speech": "Kata Benda",
        "example_sentence_jp": "未曾有の経済危機に直面している。",
        "example_sentence_reading": "みぞうの けいざいききに ちょくめんしている。",
        "example_sentence_id": "Sedang menghadapi krisis ekonomi yang belum pernah terjadi sebelumnya.",
        "nuance_note": "Bacaan khusus (bukan *mizouu*); sering muncul di soal bacaan Kanji N1."
    },
    {
        "slug": "shinchou-n1",
        "jlpt_level": "N1",
        "word": "慎重",
        "reading": "しんちょう",
        "romaji": "shinchou",
        "meaning_id": "Hati-hati / Penuh pertimbangan",
        "part_of_speech": "Kata Sifat",
        "example_sentence_jp": "契約を結ぶ前に慎重に検討すべきだ。",
        "example_sentence_reading": "けいやくを むすぶ まえに しんちょうに けんとうすべきだ。",
        "example_sentence_id": "Sebelum menandatangani kontrak, sebaiknya dipertimbangkan dengan saksama.",
        "nuance_note": "Homofon dengan 身長 (tinggi badan), perhatikan konteks & kanji."
    },
    {
        "slug": "dakyou-n1",
        "jlpt_level": "N1",
        "word": "妥協",
        "reading": "だきょう",
        "romaji": "dakyou",
        "meaning_id": "Kompromi",
        "part_of_speech": "Kata Kerja",
        "example_sentence_jp": "品質に関しては一切妥協しません。",
        "example_sentence_reading": "ひんしつに かんしては いっさい だきょうしません。",
        "example_sentence_id": "Terkait kualitas, kami sama sekali tidak berkompromi.",
        "nuance_note": "Sering dipasangkan dengan 妥協点 (titik kompromi)."
    },
    {
        "slug": "kanshin-n1",
        "jlpt_level": "N1",
        "word": "顕著",
        "reading": "けんちょ",
        "romaji": "kencho",
        "meaning_id": "Mencolok / Sangat terlihat jelas",
        "part_of_speech": "Kata Sifat",
        "example_sentence_jp": "都市部では少子化が顕著になっている。",
        "example_sentence_reading": "としぶでは しょうしかが けんちょに なっている。",
        "example_sentence_id": "Di wilayah perkotaan, penurunan angka kelahiran menjadi sangat mencolok.",
        "nuance_note": "Kata sifat-na formal yang sering muncul di esai sosial & berita."
    },
    {
        "slug": "yamu-o-enai-n1",
        "jlpt_level": "N1",
        "word": "やむを得ない",
        "reading": "やむをえない",
        "romaji": "yamu o enai",
        "meaning_id": "Tidak dapat dihindari / Terpaksa",
        "part_of_speech": "Ungkapan",
        "example_sentence_jp": "悪天候のため、中止はやむを得ない判断だった。",
        "example_sentence_reading": "あくてんこうのため、ちゅうしは やむをえない はんだんだった。",
        "example_sentence_id": "Karena cuaca buruk, pembatalan adalah keputusan yang tak terhindarkan.",
        "nuance_note": "Ungkapan formal dari 仕方がない (shikata ga nai)."
    },
]

KANJIS = [
    # N5
    {
        "character": "日",
        "jlpt_level": "N5",
        "onyomi_json": ["ニチ", "ジツ"],
        "kunyomi_json": ["ひ", "-び", "-か"],
        "meaning_id": "Hari / Matahari",
        "stroke_count": 4,
        "radical": "日 (Matahari)",
        "mnemonic_id": "Bentuk jendela kotak dengan satu garis di tengah melambangkan matahari terbit.",
        "compounds_json": [
            {"word": "日本", "reading": "にほん", "meaning": "Jepang"},
            {"word": "毎日", "reading": "まいにち", "meaning": "Setiap hari"},
            {"word": "休日", "reading": "きゅうじつ", "meaning": "Hari libur"},
        ],
    },
    {
        "character": "学",
        "jlpt_level": "N5",
        "onyomi_json": ["ガク"],
        "kunyomi_json": ["まな.ぶ"],
        "meaning_id": "Belajar / Ilmu",
        "stroke_count": 8,
        "radical": "子 (Anak)",
        "mnemonic_id": "Seorang anak (子) di bawah atap sekolah (冖) sedang menyerap ilmu (ツ).",
        "compounds_json": [
            {"word": "学生", "reading": "がくせい", "meaning": "Pelajar"},
            {"word": "大学", "reading": "だいがく", "meaning": "Universitas"},
            {"word": "留学", "reading": "りゅうがく", "meaning": "Studi luar negeri"},
        ],
    },
    {
        "character": "食",
        "jlpt_level": "N5",
        "onyomi_json": ["ショク"],
        "kunyomi_json": ["た.べる", "く.う"],
        "meaning_id": "Makan / Makanan",
        "stroke_count": 9,
        "radical": "食 (Makanan)",
        "mnemonic_id": "Atap (人) di atas mangkuk nasi yang bagus (良).",
        "compounds_json": [
            {"word": "食べる", "reading": "たべる", "meaning": "Makan"},
            {"word": "食事", "reading": "しょくじ", "meaning": "Santapan / Makan"},
            {"word": "食堂", "reading": "しょくどう", "meaning": "Kantin"},
        ],
    },
    {
        "character": "語",
        "jlpt_level": "N5",
        "onyomi_json": ["ゴ"],
        "kunyomi_json": ["かた.る"],
        "meaning_id": "Bahasa / Kata",
        "stroke_count": 14,
        "radical": "言 (Kata)",
        "mnemonic_id": "Kata-kata (言) dari lima (五) mulut (口) membentuk sebuah bahasa.",
        "compounds_json": [
            {"word": "日本語", "reading": "にほんご", "meaning": "Bahasa Jepang"},
            {"word": "英語", "reading": "えいご", "meaning": "Bahasa Inggris"},
            {"word": "単語", "reading": "たんご", "meaning": "Kosakata"},
        ],
    },
    # N4
    {
        "character": "働",
        "jlpt_level": "N4",
        "onyomi_json": ["ドウ"],
        "kunyomi_json": ["はたら.く"],
        "meaning_id": "Bekerja",
        "stroke_count": 13,
        "radical": "亻 (Orang)",
        "mnemonic_id": "Orang (亻) yang bergerak (動) berarti sedang bekerja.",
        "compounds_json": [
            {"word": "働く", "reading": "はたらく", "meaning": "Bekerja"},
            {"word": "労働", "reading": "ろうどう", "meaning": "Tenaga kerja"},
        ],
    },
    {
        "character": "験",
        "jlpt_level": "N4",
        "onyomi_json": ["ケン", "ゲン"],
        "kunyomi_json": [],
        "meaning_id": "Ujian / Pengalaman / Bukti",
        "stroke_count": 18,
        "radical": "馬 (Kuda)",
        "mnemonic_id": "Menguji ketangguhan seekor kuda (馬) sebelum dipakai.",
        "compounds_json": [
            {"word": "試験", "reading": "しけん", "meaning": "Ujian"},
            {"word": "経験", "reading": "けいけん", "meaning": "Pengalaman"},
            {"word": "実験", "reading": "じっけん", "meaning": "Eksperimen"},
        ],
    },
    {
        "character": "習",
        "jlpt_level": "N4",
        "onyomi_json": ["シュウ"],
        "kunyomi_json": ["なら.う"],
        "meaning_id": "Berlatih / Mempelajari",
        "stroke_count": 11,
        "radical": "羽 (Sayap)",
        "mnemonic_id": "Burung mengepakkan sayap (羽) berulang kali di siang hari (白) untuk belajar terbang.",
        "compounds_json": [
            {"word": "練習", "reading": "れんしゅう", "meaning": "Latihan"},
            {"word": "復習", "reading": "ふくしゅう", "meaning": "Mengulang pelajaran"},
            {"word": "予習", "reading": "よしゅう", "meaning": "Persiapan pelajaran"},
        ],
    },
    # N3
    {
        "character": "決",
        "jlpt_level": "N3",
        "onyomi_json": ["ケツ"],
        "kunyomi_json": ["き.める", "き.まる"],
        "meaning_id": "Memutuskan",
        "stroke_count": 7,
        "radical": "氵 (Air)",
        "mnemonic_id": "Air (氵) yang memecah bendungan mengambil keputusan arah aliran.",
        "compounds_json": [
            {"word": "決定", "reading": "けってい", "meaning": "Keputusan"},
            {"word": "解決", "reading": "かいけつ", "meaning": "Penyelesaian"},
            {"word": "決める", "reading": "きめる", "meaning": "Memutuskan"},
        ],
    },
    {
        "character": "責",
        "jlpt_level": "N3",
        "onyomi_json": ["セキ"],
        "kunyomi_json": ["せ.める"],
        "meaning_id": "Tanggung jawab / Menyalahkan",
        "stroke_count": 11,
        "radical": "貝 (Kerang/Uang)",
        "mnemonic_id": "Uang/harta (貝) yang dititipkan di bawah pengawasan menuntut tanggung jawab.",
        "compounds_json": [
            {"word": "責任", "reading": "せきにん", "meaning": "Tanggung jawab"},
            {"word": "責める", "reading": "せめる", "meaning": "Menyalahkan"},
        ],
    },
    {
        "character": "続",
        "jlpt_level": "N3",
        "onyomi_json": ["ゾク"],
        "kunyomi_json": ["つづ.く", "つづ.ける"],
        "meaning_id": "Berlanjut / Menyambung",
        "stroke_count": 13,
        "radical": "糸 (Benang)",
        "mnemonic_id": "Benang (糸) yang terus ditarik dan dijual (売) tanpa putus.",
        "compounds_json": [
            {"word": "続ける", "reading": "つづける", "meaning": "Melanjutkan"},
            {"word": "手続き", "reading": "てつづき", "meaning": "Prosedur / Administrasi"},
        ],
    },
    # N2
    {
        "character": "効",
        "jlpt_level": "N2",
        "onyomi_json": ["コウ"],
        "kunyomi_json": ["き.く"],
        "meaning_id": "Efek / Khasiat / Efisiensi",
        "stroke_count": 8,
        "radical": "力 (Tenaga)",
        "mnemonic_id": "Kombinasi interaksi (交) dengan tenaga (力) menghasilkan efek nyata.",
        "compounds_json": [
            {"word": "効果", "reading": "こうか", "meaning": "Efek"},
            {"word": "効率", "reading": "こうりつ", "meaning": "Efisiensi"},
            {"word": "有効", "reading": "ゆうこう", "meaning": "Berlaku / Efektif"},
        ],
    },
    {
        "character": "傾",
        "jlpt_level": "N2",
        "onyomi_json": ["ケイ"],
        "kunyomi_json": ["かたむ.く", "かたむ.ける"],
        "meaning_id": "Miring / Cenderung",
        "stroke_count": 13,
        "radical": "亻 (Orang)",
        "mnemonic_id": "Orang (亻) yang memiringkan kepalanya (頁) ke satu arah.",
        "compounds_json": [
            {"word": "傾向", "reading": "けいこう", "meaning": "Kecenderungan"},
            {"word": "傾く", "reading": "かたむく", "meaning": "Miring / Condong"},
        ],
    },
    # N1
    {
        "character": "該",
        "jlpt_level": "N1",
        "onyomi_json": ["ガイ"],
        "kunyomi_json": [],
        "meaning_id": "Terkait / Bersangkutan / Memenuhi",
        "stroke_count": 13,
        "radical": "言 (Kata)",
        "mnemonic_id": "Kata-kata (言) yang tertulis secara spesifik untuk hal tersebut (亥).",
        "compounds_json": [
            {"word": "該当", "reading": "がいとう", "meaning": "Memenuhi kriteria"},
            {"word": "当該", "reading": "とうがい", "meaning": "Yang bersangkutan"},
        ],
    },
    {
        "character": "慎",
        "jlpt_level": "N1",
        "onyomi_json": ["シン"],
        "kunyomi_json": ["つつし.む"],
        "meaning_id": "Hati-hati / Menahan diri",
        "stroke_count": 13,
        "radical": "忄 (Hati)",
        "mnemonic_id": "Menjaga hati (忄) tetap lurus dan sungguh-sungguh (真).",
        "compounds_json": [
            {"word": "慎重", "reading": "しんちょう", "meaning": "Penuh kehati-hatian"},
            {"word": "慎む", "reading": "つつしむ", "meaning": "Menahan diri / Bersikap sopan"},
        ],
    },
]

GRAMMARS = [
    # N5
    {
        "slug": "te-imasu-n5",
        "jlpt_level": "N5",
        "pattern": "〜ています",
        "formula": "Kata Kerja bentuk-て + います",
        "meaning_id": "Sedang melakukan / Keadaan yang berlangsung / Kebiasaan",
        "explanation_id": "Digunakan untuk menyatakan aksi yang sedang berlangsung saat ini, status hasil perubahan (misal: menikah, tinggal), atau rutinitas sehari-hari.",
        "examples_json": [
            {
                "jp": "今、日本語を勉強しています。",
                "reading": "いま、にほんごを べんきょうしています。",
                "id": "Sekarang saya sedang belajar bahasa Jepang."
            },
            {
                "jp": "東京に住んでいます。",
                "reading": "とうきょうに すんでいます。",
                "id": "Saya tinggal di Tokyo."
            }
        ]
    },
    {
        "slug": "tai-desu-n5",
        "jlpt_level": "N5",
        "pattern": "〜たいです",
        "formula": "Kata Kerja akar ます + たいです",
        "meaning_id": "Ingin melakukan ...",
        "explanation_id": "Menyatakan keinginan pembicara sendiri. Perubahan konjugasinya mengikuti aturan kata sifat-い (negatif: 〜たくないです).",
        "examples_json": [
            {
                "jp": "来年、日本へ行きたいです。",
                "reading": "らいねん、にほんへ いきたいです。",
                "id": "Tahun depan saya ingin pergi ke Jepang."
            },
            {
                "jp": "おいしいお寿司を食べたいです。",
                "reading": "おいしい おすしを たべたいです。",
                "id": "Saya ingin makan sushi yang enak."
            }
        ]
    },
    # N4
    {
        "slug": "koto-ga-arimasu-n4",
        "jlpt_level": "N4",
        "pattern": "〜たことがあります",
        "formula": "Kata Kerja bentuk-た + ことがあります",
        "meaning_id": "Pernah melakukan ...",
        "explanation_id": "Menyatakan pengalaman di masa lalu. Gunakan bentuk negatif 〜たことがありません untuk 'belum pernah'.",
        "examples_json": [
            {
                "jp": "富士山に登ったことがありますか。",
                "reading": "ふじさんに のぼったことが ありますか。",
                "id": "Apakah kamu pernah mendaki Gunung Fuji?"
            },
            {
                "jp": "納豆を食べたことがありません。",
                "reading": "なっとうを たべたことが ありません。",
                "id": "Saya belum pernah makan natto."
            }
        ]
    },
    {
        "slug": "nakereba-narimasen-n4",
        "jlpt_level": "N4",
        "pattern": "〜なければなりません",
        "formula": "Kata Kerja bentuk-ない (hapus い) + ければなりません",
        "meaning_id": "Harus melakukan ...",
        "explanation_id": "Menyatakan kewajiban atau keharusan. Dalam percakapan kasual sering disingkat menjadi 〜なきゃ atau 〜ないと.",
        "examples_json": [
            {
                "jp": "明日までにレポートを出さなければなりません。",
                "reading": "あしたまでに レポートを ださなければなりません。",
                "id": "Saya harus mengumpulkan laporan paling lambat besok."
            }
        ]
    },
    # N3
    {
        "slug": "okage-de-n3",
        "jlpt_level": "N3",
        "pattern": "〜おかげで",
        "formula": "Kata Kerja/Sifat (bentuk biasa) / Kata Benda の + おかげで",
        "meaning_id": "Berkat ... (sebab dengan hasil positif)",
        "explanation_id": "Menyatakan rasa syukur atas penyebab yang menghasilkan sesuatu yang baik. Lawan katanya untuk hasil negatif adalah 〜せいで (gara-gara).",
        "examples_json": [
            {
                "jp": "先生のおかげで、JLPT N3に合格できました。",
                "reading": "せんせいの おかげで、JLPT N3に ごうかくできました。",
                "id": "Berkat guru, saya bisa lulus JLPT N3."
            }
        ]
    },
    {
        "slug": "you-ni-naru-n3",
        "jlpt_level": "N3",
        "pattern": "〜ようになる",
        "formula": "Kata Kerja (bentuk kamus / ない) + ようになる",
        "meaning_id": "Menjadi bisa / Menjadi terbiasa",
        "explanation_id": "Menunjukkan perubahan kemampuan atau kebiasaan secara bertahap dari waktu ke waktu.",
        "examples_json": [
            {
                "jp": "毎日練習したので、漢字が読めるようになりました。",
                "reading": "まいにち れんしゅうしたので、かんじが よめるように なりました。",
                "id": "Karena berlatih setiap hari, saya jadi bisa membaca Kanji."
            }
        ]
    },
    # N2
    {
        "slug": "ni-tsuite-vs-ni-kanshite-n2",
        "jlpt_level": "N2",
        "pattern": "〜に関して（は）",
        "formula": "Kata Benda + に関して / に関する + Kata Benda",
        "meaning_id": "Mengenai / Terkait dengan ...",
        "explanation_id": "Versi lebih formal dan cakupan lebih luas dari 〜について. Sangat sering muncul di pengumuman resmi, artikel berita, dan email bisnis.",
        "examples_json": [
            {
                "jp": "この計画に関して、何か質問はありますか。",
                "reading": "この けいかくに かんして、なにか しつもんは ありますか。",
                "id": "Terkait rencana ini, apakah ada pertanyaan?"
            }
        ]
    },
    {
        "slug": "wake-dewa-nai-n2",
        "jlpt_level": "N2",
        "pattern": "〜わけではない",
        "formula": "Bentuk biasa (Kata Benda の / Sifat-な な) + わけではない",
        "meaning_id": "Bukan berarti ...",
        "explanation_id": "Digunakan untuk menyangkal sebagian atau meluruskan kesalahpahaman lawan bicara secara halus.",
        "examples_json": [
            {
                "jp": "日本料理が嫌いなわけではないですが、辛いものが好きです。",
                "reading": "にほんりょうりが きらいな わけではないですが、からいものが すきです。",
                "id": "Bukan berarti saya tidak suka masakan Jepang, tapi saya suka makanan pedas."
            }
        ]
    },
    # N1
    {
        "slug": "o-yamu-o-enai-n1",
        "jlpt_level": "N1",
        "pattern": "〜ざるを得ない",
        "formula": "Kata Kerja bentuk-ない (hapus ない) + ざるを得ない (する → せざるを得ない)",
        "meaning_id": "Terpaksa harus / Tidak ada pilihan lain selain ...",
        "explanation_id": "Pola tata bahasa formal N1 untuk menyatakan suatu tindakan yang sebenarnya tidak diinginkan, tetapi harus dilakukan karena situasi.",
        "examples_json": [
            {
                "jp": "予算が足りないため、計画を見直さざるを得ない。",
                "reading": "よさんが たりないため、けいかくを みなおさざるを えない。",
                "id": "Karena anggaran kurang, kami terpaksa meninjau ulang rencana tersebut."
            }
        ]
    },
    {
        "slug": "ni-kakawarazu-n1",
        "jlpt_level": "N1",
        "pattern": "〜にもかかわらず",
        "formula": "Bentuk biasa / Kata Benda + にもかかわらず",
        "meaning_id": "Meskipun / Kendati demikian ...",
        "explanation_id": "Menyatakan hasil yang bertentangan secara mengejutkan dengan kondisi sebelumnya. Lebih formal daripada 〜のに.",
        "examples_json": [
            {
                "jp": "大雨にもかかわらず、多くの人が会場に集まった。",
                "reading": "おおあめに もかかわらず、おおくの ひとが かいじょうに あつまった。",
                "id": "Meskipun hujan deras, banyak orang berkumpul di lokasi acara."
            }
        ]
    },
]

QUESTIONS = [
    # ==================== CHOUKAI (N5 - N1) ====================
    {
        "jlpt_level": "N5",
        "category": "choukai",
        "prompt_text": "Dengarkan percakapan antara dua teman berikut. Pukul berapa mereka akan bertemu di stasiun?",
        "dialogue_json": [
            {
                "speaker": "A (Perempuan)",
                "pitch": 1.18,
                "jp": "明日、一緒に映画を見に行きませんか。",
                "reading": "あした、いっしょに えいがを みに いきませんか。",
                "id": "Besok, mau pergi nonton film bareng tidak?"
            },
            {
                "speaker": "B (Laki-laki)",
                "pitch": 0.85,
                "jp": "いいですね！映画は何時からですか。",
                "reading": "いいですね！えいがは なんじからですか。",
                "id": "Boleh banget! Filmnya mulai jam berapa?"
            },
            {
                "speaker": "A (Perempuan)",
                "pitch": 1.18,
                "jp": "三時からです。だから、二時半に駅で会いましょう。",
                "reading": "さんじからです。だから、にじはんに えきで あいましょう。",
                "id": "Mulai jam tiga. Jadi, ayo bertemu di stasiun jam setengah tiga (2:30)."
            }
        ],
        "options_json": ["Jam 2:00", "Jam 2:30", "Jam 3:00", "Jam 3:30"],
        "correct_index": 1,
        "explanation_id": "Film mulai jam 3:00 (三時), tetapi pembicara A mengajak bertemu di stasiun pada jam 2:30 (二時半 / nijihan)."
    },
    {
        "jlpt_level": "N4",
        "category": "choukai",
        "prompt_text": "Dengarkan percakapan di kantor. Apa yang akan dilakukan laki-laki setelah ini?",
        "dialogue_json": [
            {
                "speaker": "Atasan (Perempuan)",
                "pitch": 1.15,
                "jp": "アディさん、会議の資料はもうコピーしましたか。",
                "reading": "アディさん、かいぎの しりょうは もう コピーしましたか。",
                "id": "Adi, apakah materi rapat sudah difotokopi?"
            },
            {
                "speaker": "Adi (Laki-laki)",
                "pitch": 0.88,
                "jp": "はい、二十部コピーして机の上に置きました。これから会議室を準備します。",
                "reading": "はい、にじゅうぶ コピーして つくえの うえに おきました。これから かいぎしつを じゅんびします。",
                "id": "Ya, sudah saya fotokopi 20 rangkap dan taruh di atas meja. Setelah ini saya akan menyiapkan ruang rapat."
            }
        ],
        "options_json": [
            "Memfotokopi materi rapat",
            "Menyiapkan ruang rapat",
            "Menelpon klien",
            "Pulang ke rumah"
        ],
        "correct_index": 1,
        "explanation_id": "Adi sudah selesai memfotokopi dan berkata 'これから会議室を準備します' (setelah ini akan menyiapkan ruang rapat)."
    },
    {
        "jlpt_level": "N3",
        "category": "choukai",
        "prompt_text": "Dengarkan dialog berikut. Mengapa perempuan itu memutuskan pindah apartemen?",
        "dialogue_json": [
            {
                "speaker": "Teman (Laki-laki)",
                "pitch": 0.86,
                "jp": "来月引っ越すんだって？今の部屋、広くていいのに。",
                "reading": "らいげつ ひっこすんだって？いまの へや、ひろくて いいのに。",
                "id": "Katanya bulan depan pindah ya? Padahal kamar sekarang luas dan bagus."
            },
            {
                "speaker": "Perempuan",
                "pitch": 1.16,
                "jp": "うん、部屋は気に入っているんだけど、駅から歩いて二十分もかかって、雨の日が大変なんだ。",
                "reading": "うん、へやは きにいっているんだけど、えきから あるいて にじゅっぷんも かかって、あめの ひが たいへんなんだ。",
                "id": "Iya, aku suka kamarnya, tapi dari stasiun jalan kaki sampai 20 menit, jadi kalau hari hujan repot banget."
            }
        ],
        "options_json": [
            "Karena sewa kamar terlalu mahal",
            "Karena kamar terlalu sempit",
            "Karena jauh dari stasiun",
            "Karena pindah kantor ke kota lain"
        ],
        "correct_index": 2,
        "explanation_id": "Ia menyebut '駅から歩いて二十分もかかって' (jalan kaki 20 menit dari stasiun) sehingga merepotkan saat hujan."
    },
    {
        "jlpt_level": "N2",
        "category": "choukai",
        "prompt_text": "Dengarkan percakapan di perusahaan. Apa yang diminta oleh manajer?",
        "dialogue_json": [
            {
                "speaker": "Manajer (Laki-laki)",
                "pitch": 0.82,
                "jp": "新製品のアンケート結果、まとまった？",
                "reading": "しんせいひんの アンケートけっか、まとまった？",
                "id": "Hasil survei produk baru sudah dirangkum?"
            },
            {
                "speaker": "Staf (Perempuan)",
                "pitch": 1.12,
                "jp": "はい、データ入力は終わりました。これからグラフを作成します。",
                "reading": "はい、データにゅうりょくは おわりました。これから グラフを さくせいします。",
                "id": "Ya, input data sudah selesai. Setelah ini saya akan membuat grafiknya."
            },
            {
                "speaker": "Manajer (Laki-laki)",
                "pitch": 0.82,
                "jp": "ありがとう。できれば今日の夕方までに共有してもらえると助かるよ。",
                "reading": "ありがとう。できれば きょうの ゆうがたまでに きょうゆうして もらえると たすかるよ。",
                "id": "Terima kasih. Kalau bisa dibagikan paling lambat sore hari ini akan sangat membantu."
            }
        ],
        "options_json": [
            "Mengulang survei ke pelanggan",
            "Membagikan rangkuman grafik sebelum sore ini",
            "Menunda rapat sampai minggu depan",
            "Mencetak brosur produk baru"
        ],
        "correct_index": 1,
        "explanation_id": "Manajer meminta agar hasil (grafik) dibagikan paling lambat sore hari ini (今日の夕方までに共有)."
    },
    {
        "jlpt_level": "N1",
        "category": "choukai",
        "prompt_text": "Dengarkan diskusi mengenai kebijakan kerja jarak jauh. Apa kesimpulan utama pembicara perempuan?",
        "dialogue_json": [
            {
                "speaker": "Laki-laki",
                "pitch": 0.84,
                "jp": "テレワークを導入してから、通勤時間が減って効率が上がったという声が多いですね。",
                "reading": "テレワークを どうにゅうしてから、つうきんじかんが へって こうりつが あがったという こえが おおいですね。",
                "id": "Sejak menerapkan telework, banyak yang bilang waktu komuter berkurang dan efisiensi meningkat ya."
            },
            {
                "speaker": "Perempuan",
                "pitch": 1.1,
                "jp": "ええ、確かに利点は大きいです。ただ、若手社員の育成や部署間の連携に関しては、対面での機会も意図的に設ける必要があると感じます。",
                "reading": "ええ、たしかに りてんは おおきいです。ただ、わかてしゃいんの いくせいや ぶしょかんの れんけいに かんしては、たいめんでの きかいも いとてきに もうける ひつようが あると かんじます。",
                "id": "Ya, manfaatnya memang besar. Namun, terkait pembinaan karyawan muda dan koordinasi antar divisi, saya rasa kita juga perlu sengaja menyediakan kesempatan tatap muka."
            }
        ],
        "options_json": [
            "Telework sebaiknya dihapus total",
            "Semua pelatihan harus dilakukan 100% online",
            "Perlu menggabungkan telework dengan kesempatan tatap muka secara terencana",
            "Efisiensi kerja menurun drastis akibat telework"
        ],
        "correct_index": 2,
        "explanation_id": "Pembicara perempuan mengakui manfaat telework, namun menekankan perlunya menyediakan kesempatan tatap muka (対面での機会も意図的に設ける) untuk pembinaan dan koordinasi."
    },

    # ==================== BUNPOU / SUSUN KALIMAT / DOKKAI ====================
    {
        "jlpt_level": "N5",
        "category": "bunpou",
        "prompt_text": "Pilih partikel yang tepat: 毎朝、バス（　）学校へ行きます。",
        "options_json": ["を", "で", "に", "が"],
        "correct_index": 1,
        "explanation_id": "Partikel で digunakan untuk menyatakan alat transportasi (naik bus = バスで)."
    },
    {
        "jlpt_level": "N5",
        "category": "susun_kalimat",
        "prompt_text": "Susun kalimat (pilih kata pada posisi ★): 昨日 ＿＿ ＿＿ ★ ＿＿ 買いました。\n[1. 新しい / 2. デパートで / 3. 靴を / 4. とても]",
        "options_json": ["新しい", "デパートで", "靴を", "とても"],
        "correct_index": 0,
        "explanation_id": "Urutan tepat: 昨日 デパートで(2) とても(4) 新しい(1/★) 靴を(3) 買いました。 (Kemarin saya membeli sepatu yang sangat baru di department store)."
    },
    {
        "jlpt_level": "N5",
        "category": "dokkai",
        "prompt_text": "Bacalah teks singkat berikut:\n「田中さんは毎日六時に起きます。朝ごはんを食べてから、七時に家を出ます。会社は九時からですが、電車が込むので早く出ます。」\nMengapa Tanaka berangkat cepat dari rumah?",
        "options_json": [
            "Karena kantornya mulai jam 7",
            "Karena keretanya ramai/padat",
            "Karena ia tidak sarapan di rumah",
            "Karena rumahnya sangat dekat"
        ],
        "correct_index": 1,
        "explanation_id": "Di teks tertulis '電車が込むので早く出ます' (karena keretanya penuh/padat, ia berangkat lebih awal)."
    },
    {
        "jlpt_level": "N4",
        "category": "bunpou",
        "prompt_text": "Pilih bentuk yang tepat: 日本へ行った（　）がありますか。",
        "options_json": ["こと", "もの", "とき", "ところ"],
        "correct_index": 0,
        "explanation_id": "Pola 〜たことがあります (pernah melakukan ...) selalu menggunakan こと."
    },
    {
        "jlpt_level": "N4",
        "category": "dokkai",
        "prompt_text": "Bacalah memo berikut:\n「来週の水曜日は会社の健康診断があります。朝ごはんを食べないで来てください。水は少し飲んでもいいです。」\nApa yang boleh dilakukan sebelum pemeriksaan kesehatan?",
        "options_json": [
            "Makan sarapan ringan",
            "Minum kopi dan susu",
            "Minum sedikit air putih",
            "Datang terlambat"
        ],
        "correct_index": 2,
        "explanation_id": "Teks menyatakan '水は少し飲んでもいいです' (boleh minum sedikit air)."
    },
    {
        "jlpt_level": "N3",
        "category": "bunpou",
        "prompt_text": "Pilih pola yang tepat: 皆さんに応援してもらった（　）、試合に勝つことができました。",
        "options_json": ["せいで", "おかげで", "くせに", "わりに"],
        "correct_index": 1,
        "explanation_id": "Karena hasilnya positif (menang pertandingan), gunakan 〜おかげで (berkat ...)."
    },
    {
        "jlpt_level": "N3",
        "category": "dokkai",
        "prompt_text": "Bacalah teks berikut:\n「最近、キャッシュレス決済を使う人が増えている。財布を持たなくていいので便利だが、使いすぎてしまうという意見もある。」\nApa kekurangan pembayaran non-tunai menurut teks?",
        "options_json": [
            "Harus selalu membawa dompet tebal",
            "Tidak diterima di banyak toko",
            "Ada pendapat bahwa orang jadi terlalu boros menggunakannya",
            "Prosesnya terlalu lambat"
        ],
        "correct_index": 2,
        "explanation_id": "Teks menyebut '使いすぎてしまうという意見もある' (ada pula pendapat bahwa pengguna jadi belanja berlebihan)."
    },
    {
        "jlpt_level": "N2",
        "category": "bunpou",
        "prompt_text": "Pilih pola yang tepat: 彼の意見に完全に反対している（　）が、少し修正が必要だと思う。",
        "options_json": ["わけではない", "に違いない", "はずがない", "しかない"],
        "correct_index": 0,
        "explanation_id": "〜わけではない berarti 'bukan berarti sepenuhnya ...', cocok untuk menyangkal sebagian sebelum memberi saran revisi."
    },
    {
        "jlpt_level": "N2",
        "category": "dokkai",
        "prompt_text": "Bacalah paragraf berikut:\n「語学学習において、短期間で完璧を目指すよりも、毎日十分でも継続する方が長期的な成果につながりやすい。」\nPesan utama penulis adalah:",
        "options_json": [
            "Belajar bahasa harus langsung sempurna dalam waktu singkat",
            "Konsistensi harian walau singkat lebih efektif untuk hasil jangka panjang",
            "Belajar 10 menit sehari tidak ada gunanya",
            "Hanya bakat yang menentukan keberhasilan belajar bahasa"
        ],
        "correct_index": 1,
        "explanation_id": "Penulis menekankan '毎日十分でも継続する方が長期的な成果につながりやすい' (konsisten meski 10 menit/hari lebih membuahkan hasil jangka panjang)."
    },
    {
        "jlpt_level": "N1",
        "category": "bunpou",
        "prompt_text": "Pilih pola formal yang tepat: 資金不足のため、プロジェクトの規模を縮小（　）。",
        "options_json": ["せざるを得ない", "するわけにはいかない", "しないとも限らない", "するまい"],
        "correct_index": 0,
        "explanation_id": "する + ざるを得ない berubah menjadi せざるを得ない (terpaksa harus mengecilkan skala proyek)."
    },
    {
        "jlpt_level": "N1",
        "category": "dokkai",
        "prompt_text": "Bacalah kutipan esai berikut:\n「AIの進歩により定型業務の自動化が進む一方、複雑な文脈を読み取り、倫理的判断を下す人間の役割はむしろ重要性を増している。」\nMenurut penulis, bagaimana peran manusia di era AI?",
        "options_json": [
            "Akan sepenuhnya digantikan oleh AI dalam semua bidang",
            "Semakin penting dalam memahami konteks kompleks dan mengambil keputusan etis",
            "Hanya fokus pada pekerjaan rutin yang berulang",
            "Tidak lagi memerlukan keterampilan analisis"
        ],
        "correct_index": 1,
        "explanation_id": "Teks menyatakan peran manusia dalam membaca konteks kompleks dan mengambil keputusan etis justru semakin penting (むしろ重要性を増している)."
    },
]
