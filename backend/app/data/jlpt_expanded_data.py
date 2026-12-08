"""
Expanded JLPT N5–N1 Dataset:
- Daily-life phrases (Frasa Harian: Konbini, Kereta, Kafe, Kantor, Kesehatan)
- Additional Vocabularies, Kanji, Grammar (Bunpou), Choukai, Dokkai & Susun Kalimat (★)
"""

EXTRA_VOCABULARIES = [
    # ==================== N5 EXTRA & FRASA HARIAN ====================
    {
        "slug": "sumimasen-n5",
        "jlpt_level": "N5",
        "word": "すみません",
        "reading": "すみません",
        "romaji": "sumimasen",
        "meaning_id": "Permisi / Maaf / Terima kasih (ringan)",
        "part_of_speech": "Frasa Harian",
        "example_sentence_jp": "すみません、駅はどこですか。",
        "example_sentence_reading": "すみません、えきは どこですか。",
        "example_sentence_id": "Permisi, di mana stasiun kereta?",
        "nuance_note": "Kata paling serbaguna di Jepang: dipakai memanggil pelayan, minta maaf ringan, dan berterima kasih saat dibukakan pintu."
    },
    {
        "slug": "fukuro-wa-irimasu-ka-n5",
        "jlpt_level": "N5",
        "word": "袋はいりません",
        "reading": "ふくろは いりません",
        "romaji": "fukuro wa irimasen",
        "meaning_id": "Tidak perlu kantong plastik",
        "part_of_speech": "Frasa Harian",
        "example_sentence_jp": "エコバッグがあるので、袋はいりません。",
        "example_sentence_reading": "エコバッグが あるので、ふくろは いりません。",
        "example_sentence_id": "Karena saya bawa tas belanja sendiri, tidak perlu kantong plastik.",
        "nuance_note": "Sangat sering dipakai di kasir Konbini (7-Eleven, Lawson, FamilyMart) karena kantong plastik berbayar di Jepang."
    },
    {
        "slug": "atatamemasu-ka-n5",
        "jlpt_level": "N5",
        "word": "温めてください",
        "reading": "あたためて ください",
        "romaji": "atatamete kudasai",
        "meaning_id": "Tolong hangatkan (makanan/bento)",
        "part_of_speech": "Frasa Harian",
        "example_sentence_jp": "このお弁当を温めてください。",
        "example_sentence_reading": "この おべんとうを あたためて ください。",
        "example_sentence_id": "Tolong hangatkan bento ini.",
        "nuance_note": "Kasir konbini biasanya bertanya '温めますか？' (Mau dihangatkan?). Jawab 'はい、お願いします' atau '温めてください'."
    },
    {
        "slug": "okaikei-onegaishimasu-n5",
        "jlpt_level": "N5",
        "word": "お会計お願いします",
        "reading": "おかいけい おねがいします",
        "romaji": "okaikei onegaishimasu",
        "meaning_id": "Tolong tagihannya / Mau bayar",
        "part_of_speech": "Frasa Harian",
        "example_sentence_jp": "すみません、お会計お願いします。カードで払えますか。",
        "example_sentence_reading": "すみません、おかいけい おねがいします。カードで はらえますか。",
        "example_sentence_id": "Permisi, mau bayar. Bisa bayar pakai kartu?",
        "nuance_note": "Ungkapan sopan saat selesai makan di restoran atau kafe Jepang."
    },
    {
        "slug": "mochi-kaeri-n5",
        "jlpt_level": "N5",
        "word": "持ち帰り",
        "reading": "もちかえり",
        "romaji": "mochikaeri",
        "meaning_id": "Bawa pulang / Take away",
        "part_of_speech": "Frasa Harian",
        "example_sentence_jp": "コーヒーを一つ、持ち帰りでお願いします。",
        "example_sentence_reading": "コーヒーを ひとつ、もちかえりで おねがいします。",
        "example_sentence_id": "Tolong satu kopi, dibungkus/bawa pulang.",
        "nuance_note": "Lawan katanya '店内' (tennai / makan di tempat). Pajak konsumsi take away di Jepang 8%, makan di tempat 10%."
    },
    {
        "slug": "kippu-n5",
        "jlpt_level": "N5",
        "word": "切符",
        "reading": "きっぷ",
        "romaji": "kippu",
        "meaning_id": "Tiket (kereta/bus)",
        "part_of_speech": "Kata Benda",
        "example_sentence_jp": "券売機で新宿までの切符を買いました。",
        "example_sentence_reading": "けんばいきで しんじゅくまでの きっぷを かいました。",
        "example_sentence_id": "Saya membeli tiket ke Shinjuku di mesin tiket.",
        "nuance_note": "Untuk tiket konser/bioskop biasanya memakai チケット (chiketto)."
    },
    {
        "slug": "byouin-n5",
        "jlpt_level": "N5",
        "word": "病院",
        "reading": "びょういん",
        "romaji": "byouin",
        "meaning_id": "Rumah sakit",
        "part_of_speech": "Kata Benda",
        "example_sentence_jp": "熱があるので、今日病院へ行きます。",
        "example_sentence_reading": "ねつが あるので、きょう びょういんへ いきます。",
        "example_sentence_id": "Karena saya demam, hari ini saya pergi ke rumah sakit.",
        "nuance_note": "Hati-hati jangan tertukar dengan 美容院 (biyouin / salon kecantikan) — sering jadi jebakan Choukai!"
    },
    {
        "slug": "kasa-n5",
        "jlpt_level": "N5",
        "word": "傘",
        "reading": "かさ",
        "romaji": "kasa",
        "meaning_id": "Payung",
        "part_of_speech": "Kata Benda",
        "example_sentence_jp": "電車の中に傘を忘れてしまいました。",
        "example_sentence_reading": "でんしゃの なかに かさを わすれて しまいました。",
        "example_sentence_id": "Saya tidak sengaja meninggalkan payung di dalam kereta.",
        "nuance_note": "Kata kerja memakai payung adalah 傘をさす (kasa o sasu)."
    },
    {
        "slug": "isogashii-n5",
        "jlpt_level": "N5",
        "word": "忙しい",
        "reading": "いそがしい",
        "romaji": "isogashii",
        "meaning_id": "Sibuk",
        "part_of_speech": "Kata Sifat",
        "example_sentence_jp": "今週は仕事がとても忙しいです。",
        "example_sentence_reading": "こんしゅうは しごとが とても いそがしいです。",
        "example_sentence_id": "Minggu ini pekerjaan sangat sibuk.",
        "nuance_note": "Lawan katanya adalah 暇 (hima / senggang)."
    },
    {
        "slug": "kau-n5",
        "jlpt_level": "N5",
        "word": "買う",
        "reading": "かう",
        "romaji": "kau",
        "meaning_id": "Membeli",
        "part_of_speech": "Kata Kerja",
        "example_sentence_jp": "スーパーで野菜と牛乳を買います。",
        "example_sentence_reading": "スーパーで やさいと ぎゅうにゅうを かいます。",
        "example_sentence_id": "Saya membeli sayur dan susu di supermarket.",
        "nuance_note": "Kata kerja Godan berakhiran う; bentuk て adalah 買って (katte)."
    },
    {
        "slug": "tsukau-n5",
        "jlpt_level": "N5",
        "word": "使う",
        "reading": "つかう",
        "romaji": "tsukau",
        "meaning_id": "Menggunakan / Memakai",
        "part_of_speech": "Kata Kerja",
        "example_sentence_jp": "このアプリを使って日本語を勉強しています。",
        "example_sentence_reading": "この アプリを つかって にほんごを べんきょうしています。",
        "example_sentence_id": "Saya belajar bahasa Jepang menggunakan aplikasi ini.",
        "nuance_note": "Juga digunakan untuk menghabiskan uang atau waktu (お金を使う)."
    },
    {
        "slug": "gochisousama-n5",
        "jlpt_level": "N5",
        "word": "ごちそうさまでした",
        "reading": "ごちそうさまでした",
        "romaji": "gochisousama deshita",
        "meaning_id": "Terima kasih atas makanannya (setelah makan)",
        "part_of_speech": "Frasa Harian",
        "example_sentence_jp": "とても美味しかったです。ごちそうさまでした！",
        "example_sentence_reading": "とても おいしかったです。ごちそうさまでした！",
        "example_sentence_id": "Enak sekali. Terima kasih atas hidangannya!",
        "nuance_note": "Pasangan dari いただきます (sebelum makan). Sopan diucapkan ke pemilik kedai saat keluar restoran."
    },

    # ==================== N4 EXTRA & FRASA HARIAN ====================
    {
        "slug": "norikae-n4",
        "jlpt_level": "N4",
        "word": "乗り換え",
        "reading": "のりかえ",
        "romaji": "norikae",
        "meaning_id": "Transit / Pindah kereta atau bus",
        "part_of_speech": "Frasa Harian",
        "example_sentence_jp": "次の渋谷駅で山手線に乗り換えます。",
        "example_sentence_reading": "つぎの しぶやえきで やまのてせんに のりかえます。",
        "example_sentence_id": "Di stasiun Shibuya berikutnya saya pindah ke jalur Yamanote.",
        "nuance_note": "Sangat penting saat naik kereta di Tokyo/Osaka; cari papan bertuliskan のりかえ."
    },
    {
        "slug": "maniau-n4",
        "jlpt_level": "N4",
        "word": "間に合う",
        "reading": "まにあう",
        "romaji": "maniau",
        "meaning_id": "Sempat / Tepat waktu",
        "part_of_speech": "Kata Kerja",
        "example_sentence_jp": "急げば九時の電車に間に合いますよ。",
        "example_sentence_reading": "いそげば くじの でんしゃに まにあいますよ。",
        "example_sentence_id": "Kalau buru-buru, kita masih sempat mengejar kereta jam sembilan.",
        "nuance_note": "Bentuk negatif 間に合わない (tidak keburu/terlambat) sangat sering dipakai sehari-hari."
    },
    {
        "slug": "osaki-ni-shitsurei-n4",
        "jlpt_level": "N4",
        "word": "お先に失礼します",
        "reading": "おさきに しつれいします",
        "romaji": "osaki ni shitsurei shimasu",
        "meaning_id": "Permisi saya pulang duluan",
        "part_of_speech": "Frasa Harian",
        "example_sentence_jp": "仕事が終わりましたので、お先に失礼します。",
        "example_sentence_reading": "しごとが おわりましたので、おさきに しつれいします。",
        "example_sentence_id": "Karena pekerjaan saya sudah selesai, permisi saya pulang duluan.",
        "nuance_note": "Etika wajib di kantor/pabrik Jepang saat pulang lebih awal dari rekan kerja."
    },
    {
        "slug": "renraku-n4",
        "jlpt_level": "N4",
        "word": "連絡",
        "reading": "れんらく",
        "romaji": "renraku",
        "meaning_id": "Menghubungi / Kontak / Kabar",
        "part_of_speech": "Kata Kerja",
        "example_sentence_jp": "遅れるときは必ず会社に連絡してください。",
        "example_sentence_reading": "おくれるときは かならず かいしゃに れんらくして ください。",
        "example_sentence_id": "Jika terlambat, pastikan selalu menghubungi kantor.",
        "nuance_note": "Bagian 'Ren' dari prinsip kerja Jepang 報連相 (Hou-Ren-Sou)."
    },
    {
        "slug": "kaze-o-hiku-n4",
        "jlpt_level": "N4",
        "word": "風邪をひく",
        "reading": "かぜを ひく",
        "romaji": "kaze o hiku",
        "meaning_id": "Masuk angin / Terkena flu",
        "part_of_speech": "Frasa Harian",
        "example_sentence_jp": "昨日雨に濡れて、風邪をひいてしまいました。",
        "example_sentence_reading": "きのう あめに ぬれて、かぜを ひいて しまいました。",
        "example_sentence_id": "Kemarin kehujanan, jadinya saya terkena flu.",
        "nuance_note": "Kata kerja khusus untuk flu adalah ひく (bukan なる)."
    },
    {
        "slug": "osusume-n4",
        "jlpt_level": "N4",
        "word": "おすすめ",
        "reading": "おすすめ",
        "romaji": "osusume",
        "meaning_id": "Rekomendasi",
        "part_of_speech": "Frasa Harian",
        "example_sentence_jp": "このお店のおすすめは何ですか。",
        "example_sentence_reading": "この おみせの おすすめは なんですか。",
        "example_sentence_id": "Apa menu rekomendasi di kedai ini?",
        "nuance_note": "Sangat berguna saat bingung memilih menu di restoran atau tempat wisata di Jepang."
    },
    {
        "slug": "shuumatsu-n4",
        "jlpt_level": "N4",
        "word": "週末",
        "reading": "しゅうまつ",
        "romaji": "shuumatsu",
        "meaning_id": "Akhir pekan",
        "part_of_speech": "Kata Benda",
        "example_sentence_jp": "週末は友達と京都へ旅行に行きます。",
        "example_sentence_reading": "しゅうまつは ともだちと きょうとへ りょこうに いきます。",
        "example_sentence_id": "Akhir pekan saya akan berwisata ke Kyoto bersama teman.",
        "nuance_note": "Lawan katanya adalah 平日 (heijitsu / hari kerja Senin–Jumat)."
    },
    {
        "slug": "yakkyoku-n4",
        "jlpt_level": "N4",
        "word": "薬局",
        "reading": "やっきょく",
        "romaji": "yakkyoku",
        "meaning_id": "Apotek",
        "part_of_speech": "Kata Benda",
        "example_sentence_jp": "駅前の薬局で頭痛薬を買いました。",
        "example_sentence_reading": "えきまえの やっきょくで ずつうやくを かいました。",
        "example_sentence_id": "Saya membeli obat sakit kepala di apotek depan stasiun.",
        "nuance_note": "Di Jepang juga sering disebut ドラッグストア (drugstore) yang menjual obat + kebutuhan harian."
    },
    {
        "slug": "okureru-n4",
        "jlpt_level": "N4",
        "word": "遅れる",
        "reading": "おくれる",
        "romaji": "okureru",
        "meaning_id": "Terlambat / Tertunda",
        "part_of_speech": "Kata Kerja",
        "example_sentence_jp": "人身事故で電車が十分遅れています。",
        "example_sentence_reading": "じんしんじこで でんしゃが じゅっぷん おくれています。",
        "example_sentence_id": "Kereta terlambat 10 menit karena insiden di jalur.",
        "nuance_note": "Gunakan partikel に untuk hal yang membuat kita terlambat (会議に遅れる)."
    },
    {
        "slug": "benri-n4",
        "jlpt_level": "N4",
        "word": "便利",
        "reading": "べんり",
        "romaji": "benri",
        "meaning_id": "Praktis / Nyaman / Serba mudah",
        "part_of_speech": "Kata Sifat",
        "example_sentence_jp": "家の近くにコンビニがあってとても便利です。",
        "example_sentence_reading": "いえの ちかくに コンビニが あって とても べんりです。",
        "example_sentence_id": "Ada konbini dekat rumah jadi sangat praktis.",
        "nuance_note": "Lawan katanya adalah 不便 (fuben / tidak praktis)."
    },

    # ==================== N3 EXTRA & FRASA HARIAN ====================
    {
        "slug": "mottainai-n3",
        "jlpt_level": "N3",
        "word": "もったいない",
        "reading": "もったいない",
        "romaji": "mottainai",
        "meaning_id": "Sayang sekali / Mubazir",
        "part_of_speech": "Frasa Harian",
        "example_sentence_jp": "まだ食べられるのに捨てるのはもったいないよ。",
        "example_sentence_reading": "まだ たべられるのに すてるのは もったいないよ。",
        "example_sentence_id": "Masih bisa dimakan kok dibuang, mubazir banget lho.",
        "nuance_note": "Filosofi budaya Jepang untuk menghargai makanan, waktu, dan benda."
    },
    {
        "slug": "warikan-n3",
        "jlpt_level": "N3",
        "word": "割り勘",
        "reading": "わりかん",
        "romaji": "warikan",
        "meaning_id": "Patungan / Bayar masing-masing (split bill)",
        "part_of_speech": "Frasa Harian",
        "example_sentence_jp": "今日の飲み代はみんなで割り勘にしましょう。",
        "example_sentence_reading": "きょうの のみだいは みんなで わりかんに しましょう。",
        "example_sentence_id": "Biaya makan-minum hari ini kita patungan sama rata ya.",
        "nuance_note": "Sangat umum di antara teman sebaya atau rekan kerja di Jepang."
    },
    {
        "slug": "shuuden-n3",
        "jlpt_level": "N3",
        "word": "終電",
        "reading": "しゅうでん",
        "romaji": "shuuden",
        "meaning_id": "Kereta terakhir (malam hari)",
        "part_of_speech": "Kata Benda",
        "example_sentence_jp": "終電を逃したらタクシーで帰るしかない。",
        "example_sentence_reading": "しゅうでんを のがしたら タクシーで かえるしかない。",
        "example_sentence_id": "Kalau ketinggalan kereta terakhir, terpaksa pulang naik taksi.",
        "nuance_note": "Kereta di Jepang berhenti beroperasi sekitar tengah malam; 終電 sangat krusial diketahui!"
    },
    {
        "slug": "kakunin-n3",
        "jlpt_level": "N3",
        "word": "確認",
        "reading": "かくにん",
        "romaji": "kakunin",
        "meaning_id": "Konfirmasi / Pengecekan",
        "part_of_speech": "Kata Kerja",
        "example_sentence_jp": "メールを送信する前に誤字がないか確認します。",
        "example_sentence_reading": "メールを そうしんする まえに ごじが ないか かくにんします。",
        "example_sentence_id": "Sebelum mengirim email, saya mengecek apakah ada salah ketik.",
        "nuance_note": "Frasa kerja populer: ご確認のほどよろしくお願いいたします (Mohon berkenan memeriksa)."
    },
    {
        "slug": "wazawaza-n3",
        "jlpt_level": "N3",
        "word": "わざわざ",
        "reading": "わざわざ",
        "romaji": "wazawaza",
        "meaning_id": "Repot-repot / Sengaja menyempatkan",
        "part_of_speech": "Frasa Harian",
        "example_sentence_jp": "わざわざ駅まで迎えに来てくれてありがとう。",
        "example_sentence_reading": "わざわざ えきまで むかえに きてくれて ありがとう。",
        "example_sentence_id": "Terima kasih sudah repot-repot datang menjemput ke stasiun.",
        "nuance_note": "Sangat menghangatkan percakapan saat berterima kasih atas usaha orang lain."
    },
    {
        "slug": "sekkaku-n3",
        "jlpt_level": "N3",
        "word": "せっかく",
        "reading": "せっかく",
        "romaji": "sekkaku",
        "meaning_id": "Mumpung sudah / Padahal sudah susah payah",
        "part_of_speech": "Frasa Harian",
        "example_sentence_jp": "せっかく日本に来たのだから、富士山を見たい。",
        "example_sentence_reading": "せっかく にほんに きたのだから、ふじさんを みたい。",
        "example_sentence_id": "Mumpung sudah jauh-jauh datang ke Jepang, saya ingin melihat Gunung Fuji.",
        "nuance_note": "Dipakai baik untuk rasa syukur kesempatan ('mumpung') maupun rasa kecewa ('padahal sudah...')."
    },
    {
        "slug": "shimekiri-n3",
        "jlpt_level": "N3",
        "word": "締め切り",
        "reading": "しめきり",
        "romaji": "shimekiri",
        "meaning_id": "Tenggat waktu / Deadline",
        "part_of_speech": "Kata Benda",
        "example_sentence_jp": "奨学金の応募締め切りは来週の金曜日です。",
        "example_sentence_reading": "しょうがくきんの おうぼ しめきりは らいしゅうの きんようびです。",
        "example_sentence_id": "Batas akhir pendaftaran beasiswa adalah Jumat minggu depan.",
        "nuance_note": "Sering muncul di pengumuman kampus, pendaftaran JLPT, dan deadline kantor."
    },
    {
        "slug": "mushiatsui-n3",
        "jlpt_level": "N3",
        "word": "蒸し暑い",
        "reading": "むしあつい",
        "romaji": "mushiatsui",
        "meaning_id": "Panas lembap / Gerah",
        "part_of_speech": "Kata Sifat",
        "example_sentence_jp": "日本の夏は本当に蒸し暑いですね。",
        "example_sentence_reading": "にほんの なつは ほんとうに むしあついですね。",
        "example_sentence_id": "Musim panas di Jepang benar-benar panas dan lembap ya.",
        "nuance_note": "Topik basa-basi (small talk) favorit orang Jepang saat musim panas Juli–Agustus."
    },
    {
        "slug": "chinamini-n3",
        "jlpt_level": "N3",
        "word": "ちなみに",
        "reading": "ちなみに",
        "romaji": "chinamini",
        "meaning_id": "Ngomong-ngomong / Sebagai tambahan info",
        "part_of_speech": "Frasa Harian",
        "example_sentence_jp": "明日は会議があります。ちなみに、昼ごはんは用意されています。",
        "example_sentence_reading": "あしたは かいぎが あります。ちなみに、ひるごはんは よういされています。",
        "example_sentence_id": "Besok ada rapat. Ngomong-ngomong, makan siang sudah disediakan.",
        "nuance_note": "Penghubung super natural untuk menyelipkan info tambahan yang masih berkaitan."
    },
    {
        "slug": "shouganai-n3",
        "jlpt_level": "N3",
        "word": "しょうがない",
        "reading": "しょうがない",
        "romaji": "shouganai",
        "meaning_id": "Mau bagaimana lagi / Tidak bisa dihindari",
        "part_of_speech": "Frasa Harian",
        "example_sentence_jp": "雨が降ってきたから、試合が中止になってもしょうがない。",
        "example_sentence_reading": "あめが ふってきたから、しあいが ちゅうしに なっても しょうがない。",
        "example_sentence_id": "Karena hujan turun, mau bagaimana lagi kalau pertandingan dibatalkan.",
        "nuance_note": "Versi kasual dari 仕方がない (shikata ga nai)."
    },

    # ==================== N2 EXTRA & FRASA HARIAN ====================
    {
        "slug": "uchiawase-n2",
        "jlpt_level": "N2",
        "word": "打ち合わせ",
        "reading": "うちあわせ",
        "romaji": "uchiawase",
        "meaning_id": "Rapat koordinasi / Diskusi singkat kerja",
        "part_of_speech": "Kata Benda",
        "example_sentence_jp": "午後三時からクライアントと打ち合わせがあります。",
        "example_sentence_reading": "ごご さんじから クライアントと うちあわせが あります。",
        "example_sentence_id": "Jam 3 sore ada diskusi koordinasi dengan klien.",
        "nuance_note": "Lebih santai/praktis daripada 会議 (kaigi / rapat formal)."
    },
    {
        "slug": "sasuga-ni-n2",
        "jlpt_level": "N2",
        "word": "さすがに",
        "reading": "さすがに",
        "romaji": "sasuga ni",
        "meaning_id": "Seperti diduga / Bagaimanapun juga (ada batasnya)",
        "part_of_speech": "Frasa Harian",
        "example_sentence_jp": "三日連続で残業したので、さすがに疲れた。",
        "example_sentence_reading": "みっか れんぞくで ざんぎょうしたので、さすがに つかれた。",
        "example_sentence_id": "Karena lembur 3 hari berturut-turut, bagaimanapun juga saya lelah.",
        "nuance_note": "Bisa bermakna pujian ('memang pantas') atau pengakuan keterbatasan ('tetap saja...')."
    },
    {
        "slug": "ichiou-n2",
        "jlpt_level": "N2",
        "word": "一応",
        "reading": "いちおう",
        "romaji": "ichiou",
        "meaning_id": "Untuk jaga-jaga / Secara garis besar sudah",
        "part_of_speech": "Frasa Harian",
        "example_sentence_jp": "晴れていますが、一応折り畳み傘を持っていきます。",
        "example_sentence_reading": "はれていますが、いちおう おりたたみがさを もっていきます。",
        "example_sentence_id": "Cuaca cerah sih, tapi untuk jaga-jaga saya bawa payung lipat.",
        "nuance_note": "Kata sehari-hari yang sangat sering diucapkan penutur asli Jepang."
    },
    {
        "slug": "teian-n2",
        "jlpt_level": "N2",
        "word": "提案",
        "reading": "ていあん",
        "romaji": "teian",
        "meaning_id": "Usulan / Proposal",
        "part_of_speech": "Kata Kerja",
        "example_sentence_jp": "コストを下げるための改善案を提案しました。",
        "example_sentence_reading": "コストを さげるための かいぜんあんを ていあんしました。",
        "example_sentence_id": "Saya mengusulkan rencana perbaikan untuk menurunkan biaya.",
        "nuance_note": "Kolokasi kerja: 提案を受け入れる (menerima usulan)."
    },
    {
        "slug": "taiou-n2",
        "jlpt_level": "N2",
        "word": "対応",
        "reading": "たいおう",
        "romaji": "taiou",
        "meaning_id": "Penanganan / Respons / Kompatibel",
        "part_of_speech": "Kata Kerja",
        "example_sentence_jp": "お客様のクレームに迅速に対応しました。",
        "example_sentence_reading": "おきゃくさまの クレームに じんそくに たいおうしました。",
        "example_sentence_id": "Kami menangani keluhan pelanggan dengan cepat.",
        "nuance_note": "Juga dipakai di teknologi: スマホ対応 (kompatibel smartphone)."
    },
    {
        "slug": "osewa-ni-natte-orimasu-n2",
        "jlpt_level": "N2",
        "word": "お世話になっております",
        "reading": "おせわに なっております",
        "romaji": "osewa ni natte orimasu",
        "meaning_id": "Terima kasih atas kerja sama & bantuan Anda selama ini",
        "part_of_speech": "Frasa Harian",
        "example_sentence_jp": "いつもお世話になっております。株式会社〇〇のブディです。",
        "example_sentence_reading": "いつも おせわに なっております。かぶしきがいしゃ 〇〇の ブディです。",
        "example_sentence_id": "Terima kasih atas kerja samanya selama ini. Saya Budi dari PT XX.",
        "nuance_note": "Kalimat pembuka WAJIB di setiap email & telepon bisnis Jepang."
    },
    {
        "slug": "keii-n2",
        "jlpt_level": "N2",
        "word": "経緯",
        "reading": "けいい",
        "romaji": "keii",
        "meaning_id": "Kronologi / Latar belakang kejadian",
        "part_of_speech": "Kata Benda",
        "example_sentence_jp": "問題が発生した経緯を詳しく説明してください。",
        "example_sentence_reading": "もんだいが はっせいした けいいを くわしく せつめいして ください。",
        "example_sentence_id": "Tolong jelaskan secara rinci kronologi terjadinya masalah.",
        "nuance_note": "Jangan tertukar dengan 敬意 (keii / rasa hormat) yang bunyinya sama!"
    },
    {
        "slug": "yoyuu-n2",
        "jlpt_level": "N2",
        "word": "余裕",
        "reading": "よゆう",
        "romaji": "yoyuu",
        "meaning_id": "Kelonggaran (waktu/uang/mental) / Santai bisa",
        "part_of_speech": "Kata Benda",
        "example_sentence_jp": "出発までまだ三十分あるので、時間には余裕があります。",
        "example_sentence_reading": "しゅっぱつまで まだ さんじゅっぷん あるので、じかんには よゆうが あります。",
        "example_sentence_id": "Masih ada 30 menit sebelum berangkat, jadi waktunya masih longgar.",
        "nuance_note": "Dalam percakapan anak muda, '余裕だよ！' artinya 'Gampang banget kok!'."
    },

    # ==================== N1 EXTRA & FRASA HARIAN ====================
    {
        "slug": "kenen-n1",
        "jlpt_level": "N1",
        "word": "懸念",
        "reading": "けねん",
        "romaji": "kenen",
        "meaning_id": "Kekhawatiran mendalam (formal)",
        "part_of_speech": "Kata Benda",
        "example_sentence_jp": "物価上昇による消費の冷え込みが懸念されている。",
        "example_sentence_reading": "ぶっかじょうしょうによる しょうひの ひえこみが けねんされている。",
        "example_sentence_id": "Dikhawatirkan konsumsi melemah akibat kenaikan harga barang.",
        "nuance_note": "Sangat sering muncul di berita NHK, surat kabar Nikkei, dan soal bacaan JLPT N1."
    },
    {
        "slug": "fukaketsu-n1",
        "jlpt_level": "N1",
        "word": "不可欠",
        "reading": "ふかけつ",
        "romaji": "fukaketsu",
        "meaning_id": "Mutlak diperlukan / Tak tergantikan",
        "part_of_speech": "Kata Sifat",
        "example_sentence_jp": "国際競争力を高めるには人材育成が不可欠だ。",
        "example_sentence_reading": "こくさいきょうそうりょくを たかめるには じんざいいくせいが ふかけつだ。",
        "example_sentence_id": "Untuk meningkatkan daya saing global, pengembangan SDM mutlak diperlukan.",
        "nuance_note": "Kata sifat-na formal, sinonim lebih kuat dari 必要不可欠."
    },
    {
        "slug": "fumaeru-n1",
        "jlpt_level": "N1",
        "word": "踏まえる",
        "reading": "ふまえる",
        "romaji": "fumaeru",
        "meaning_id": "Berdasarkan / Dengan mempertimbangkan",
        "part_of_speech": "Kata Kerja",
        "example_sentence_jp": "今回の調査結果を踏まえて、新たな方針を決定します。",
        "example_sentence_reading": "こんかいの ちょうさけっかを ふまえて、あらたな ほうしんを けっていします。",
        "example_sentence_id": "Berdasarkan hasil survei kali ini, kami akan menetapkan kebijakan baru.",
        "nuance_note": "Bentuk 〜を踏まえて sangat populer di presentasi kerja & dokumen akademik."
    },
    {
        "slug": "jinsoku-n1",
        "jlpt_level": "N1",
        "word": "迅速",
        "reading": "じんそく",
        "romaji": "jinsoku",
        "meaning_id": "Cepat tanggap / Sigap",
        "part_of_speech": "Kata Sifat",
        "example_sentence_jp": "災害時には迅速な情報共有が命を守る。",
        "example_sentence_reading": "さいがいじには じんそくな じょうほうきょうゆうが いのちを まもる。",
        "example_sentence_id": "Saat bencana, berbagi informasi secara sigap menyelamatkan nyawa.",
        "nuance_note": "Versi formal dari 速い; kolokasi: 迅速な対応 (penanganan sigap)."
    },
    {
        "slug": "osoreirimasu-n1",
        "jlpt_level": "N1",
        "word": "恐れ入りますが",
        "reading": "おそれいりますが",
        "romaji": "osoreirimasu ga",
        "meaning_id": "Mohon maaf merepotkan, namun ... (Keigo tingkat tinggi)",
        "part_of_speech": "Frasa Harian",
        "example_sentence_jp": "恐れ入りますが、お名前をもう一度伺ってもよろしいでしょうか。",
        "example_sentence_reading": "おそれいりますが、おなまえを もういちど うかがっても よろしいでしょうか。",
        "example_sentence_id": "Mohon maaf merepotkan, bolehkah saya menanyakan nama Anda sekali lagi?",
        "nuance_note": "Frasa emas di layanan pelanggan, perhotelan, dan komunikasi eksekutif Jepang."
    },
    {
        "slug": "moura-n1",
        "jlpt_level": "N1",
        "word": "網羅",
        "reading": "もうら",
        "romaji": "moura",
        "meaning_id": "Mencakup secara menyeluruh / Komprehensif",
        "part_of_speech": "Kata Kerja",
        "example_sentence_jp": "この教材はJLPTの出題範囲をすべて網羅している。",
        "example_sentence_reading": "この きょうざいは JLPTの しゅつだいはんいを すべて もうらしている。",
        "example_sentence_id": "Materi ini mencakup seluruh cakupan soal JLPT secara menyeluruh.",
        "nuance_note": "Secara harfiah berarti 'menjaring semua dengan jala (網)'."
    },
    {
        "slug": "kenkai-n1",
        "jlpt_level": "N1",
        "word": "見解",
        "reading": "けんかい",
        "romaji": "kenkai",
        "meaning_id": "Pandangan / Pendapat resmi",
        "part_of_speech": "Kata Benda",
        "example_sentence_jp": "専門家の間でも見解が分かれている。",
        "example_sentence_reading": "せんもんかの あいだでも けんかいが わかれている。",
        "example_sentence_id": "Di kalangan para ahli pun pandangan masih terbelah.",
        "nuance_note": "Lebih resmi dibanding 意見 (iken); sering dipakai untuk pemerintah/peneliti."
    },
]

EXTRA_KANJIS = [
    # N5
    {
        "character": "電",
        "jlpt_level": "N5",
        "onyomi_json": ["デン"],
        "kunyomi_json": [],
        "meaning_id": "Listrik",
        "stroke_count": 13,
        "radical": "雨 (Hujan)",
        "mnemonic_id": "Awan hujan (雨) yang menyambar petir berekor (乚) menghasilkan listrik.",
        "compounds_json": [
            {"word": "電車", "reading": "でんしゃ", "meaning": "Kereta listrik"},
            {"word": "電話", "reading": "でんわ", "meaning": "Telepon"},
            {"word": "電気", "reading": "でんき", "meaning": "Listrik / Lampu"},
        ],
    },
    {
        "character": "駅",
        "jlpt_level": "N5",
        "onyomi_json": ["エキ"],
        "kunyomi_json": [],
        "meaning_id": "Stasiun",
        "stroke_count": 14,
        "radical": "馬 (Kuda)",
        "mnemonic_id": "Dahulu stasiun adalah tempat perhentian kuda (馬) setiap jarak satu shaku (尺).",
        "compounds_json": [
            {"word": "駅前", "reading": "えきまえ", "meaning": "Depan stasiun"},
            {"word": "東京駅", "reading": "とうきょうえき", "meaning": "Stasiun Tokyo"},
            {"word": "駅員", "reading": "えきいん", "meaning": "Petugas stasiun"},
        ],
    },
    {
        "character": "時",
        "jlpt_level": "N5",
        "onyomi_json": ["ジ"],
        "kunyomi_json": ["とき"],
        "meaning_id": "Waktu / Jam",
        "stroke_count": 10,
        "radical": "日 (Matahari)",
        "mnemonic_id": "Matahari (日) di atas kuil (寺) menandakan berjalannya waktu.",
        "compounds_json": [
            {"word": "時間", "reading": "じかん", "meaning": "Waktu / Durasi"},
            {"word": "時計", "reading": "とけい", "meaning": "Jam tangan/dinding"},
            {"word": "時々", "reading": "ときどき", "meaning": "Kadang-kadang"},
        ],
    },
    # N4
    {
        "character": "病",
        "jlpt_level": "N4",
        "onyomi_json": ["ビョウ"],
        "kunyomi_json": ["や.む", "やまい"],
        "meaning_id": "Sakit / Penyakit",
        "stroke_count": 10,
        "radical": "疒 (Sakit)",
        "mnemonic_id": "Seseorang di bawah atap ranjang penyakit (疒).",
        "compounds_json": [
            {"word": "病院", "reading": "びょういん", "meaning": "Rumah sakit"},
            {"word": "病気", "reading": "びょうき", "meaning": "Penyakit / Sakit"},
        ],
    },
    {
        "character": "便",
        "jlpt_level": "N4",
        "onyomi_json": ["ベン", "ビン"],
        "kunyomi_json": ["たよ.り"],
        "meaning_id": "Praktis / Pos / Penerbangan",
        "stroke_count": 9,
        "radical": "亻 (Orang)",
        "mnemonic_id": "Orang (亻) yang memperbarui (更) cara agar hidup lebih praktis.",
        "compounds_json": [
            {"word": "便利", "reading": "べんり", "meaning": "Praktis"},
            {"word": "不便", "reading": "ふべん", "meaning": "Tidak praktis"},
            {"word": "郵便局", "reading": "ゆうびんきょく", "meaning": "Kantor pos"},
        ],
    },
    {
        "character": "連",
        "jlpt_level": "N4",
        "onyomi_json": ["レン"],
        "kunyomi_json": ["つ.れる", "つら.なる"],
        "meaning_id": "Menghubungkan / Membawa serta / Beruntun",
        "stroke_count": 10,
        "radical": "辶 (Jalan)",
        "mnemonic_id": "Kereta (車) yang melaju beriringan di jalan (辶).",
        "compounds_json": [
            {"word": "連絡", "reading": "れんらく", "meaning": "Menghubungi"},
            {"word": "連続", "reading": "れんぞく", "meaning": "Berturut-turut"},
        ],
    },
    # N3
    {
        "character": "確",
        "jlpt_level": "N3",
        "onyomi_json": ["カク"],
        "kunyomi_json": ["たし.か", "たし.かめる"],
        "meaning_id": "Pasti / Memastikan",
        "stroke_count": 15,
        "radical": "石 (Batu)",
        "mnemonic_id": "Sekeras dan sekokoh batu (石) yang tidak goyah.",
        "compounds_json": [
            {"word": "確認", "reading": "かくにん", "meaning": "Konfirmasi"},
            {"word": "確実", "reading": "かくじつ", "meaning": "Pasti / Terjamin"},
            {"word": "正確", "reading": "せいかく", "meaning": "Akurat"},
        ],
    },
    {
        "character": "締",
        "jlpt_level": "N3",
        "onyomi_json": ["テイ"],
        "kunyomi_json": ["し.める", "し.まる"],
        "meaning_id": "Mengencangkan / Menutup batas",
        "stroke_count": 15,
        "radical": "糸 (Benang)",
        "mnemonic_id": "Mengikat erat benang (糸) seperti titah kaisar (帝).",
        "compounds_json": [
            {"word": "締め切り", "reading": "しめきり", "meaning": "Deadline / Batas akhir"},
            {"word": "締める", "reading": "しめる", "meaning": "Mengencangkan (dasi/sabuk)"},
        ],
    },
    # N2
    {
        "character": "対",
        "jlpt_level": "N2",
        "onyomi_json": ["タイ", "ツイ"],
        "kunyomi_json": [],
        "meaning_id": "Terhadap / Berhadapan / Lawan",
        "stroke_count": 7,
        "radical": "寸 (Ukuran)",
        "mnemonic_id": "Berhadapan langsung untuk menanggapi secara terukur (寸).",
        "compounds_json": [
            {"word": "対応", "reading": "たいおう", "meaning": "Penanganan / Respons"},
            {"word": "対策", "reading": "たいさく", "meaning": "Langkah penanggulangan"},
            {"word": "反対", "reading": "はんたい", "meaning": "Menentang / Berlawanan"},
        ],
    },
    {
        "character": "提",
        "jlpt_level": "N2",
        "onyomi_json": ["テイ"],
        "kunyomi_json": ["さ.げる"],
        "meaning_id": "Mengajukan / Menawarkan",
        "stroke_count": 12,
        "radical": "扌 (Tangan)",
        "mnemonic_id": "Mengangkat dengan tangan (扌) sebuah gagasan yang benar (是).",
        "compounds_json": [
            {"word": "提案", "reading": "ていあん", "meaning": "Proposal / Usulan"},
            {"word": "提出", "reading": "ていしゅつ", "meaning": "Pengumpulan dokumen"},
            {"word": "提供", "reading": "ていきょう", "meaning": "Penyediaan"},
        ],
    },
    # N1
    {
        "character": "懸",
        "jlpt_level": "N1",
        "onyomi_json": ["ケン", "ケ"],
        "kunyomi_json": ["か.ける"],
        "meaning_id": "Menggantung / Mencemaskan / Mempertaruhkan",
        "stroke_count": 20,
        "radical": "心 (Hati)",
        "mnemonic_id": "Hati (心) yang menggantung cemas menunggu kepastian.",
        "compounds_json": [
            {"word": "懸念", "reading": "けねん", "meaning": "Kekhawatiran mendalam"},
            {"word": "一生懸命", "reading": "いっしょうけんめい", "meaning": "Dengan sekuat tenaga"},
        ],
    },
    {
        "character": "迅",
        "jlpt_level": "N1",
        "onyomi_json": ["ジン"],
        "kunyomi_json": [],
        "meaning_id": "Cepat / Kilat",
        "stroke_count": 6,
        "radical": "辶 (Jalan)",
        "mnemonic_id": "Meluncur di jalan (辶) secepat kilat.",
        "compounds_json": [
            {"word": "迅速", "reading": "じんそく", "meaning": "Sigap / Cepat tanggap"},
        ],
    },
]

EXTRA_GRAMMARS = [
    # N5
    {
        "slug": "te-kudasai-n5",
        "jlpt_level": "N5",
        "pattern": "〜てください",
        "formula": "Kata Kerja bentuk-て + ください",
        "meaning_id": "Tolong lakukan ... (permintaan sopan)",
        "explanation_id": "Pola dasar untuk meminta bantuan atau memberi instruksi secara sopan dalam kehidupan sehari-hari.",
        "examples_json": [
            {
                "jp": "すみません、もう少しゆっくり話してください。",
                "reading": "すみません、もうすこし ゆっくり はなしてください。",
                "id": "Maaf, tolong berbicara sedikit lebih pelan."
            },
            {
                "jp": "ここに名前を書いてください。",
                "reading": "ここに なまえを かいてください。",
                "id": "Tolong tulis nama Anda di sini."
            }
        ]
    },
    {
        "slug": "kara-riyu-n5",
        "jlpt_level": "N5",
        "pattern": "〜から（理由）",
        "formula": "Kalimat alasan + から、Kalimat hasil",
        "meaning_id": "Karena ...",
        "explanation_id": "Menyatakan alasan atau sebab. Dapat digunakan setelah bentuk sopan (です/ます) maupun bentuk biasa.",
        "examples_json": [
            {
                "jp": "雨が降っていますから、タクシーで帰りましょう。",
                "reading": "あめが ふっていますから、タクシーで かえりましょう。",
                "id": "Karena sedang hujan, ayo pulang naik taksi."
            }
        ]
    },
    # N4
    {
        "slug": "te-shimau-n4",
        "jlpt_level": "N4",
        "pattern": "〜てしまいます",
        "formula": "Kata Kerja bentuk-て + しまいます",
        "meaning_id": "Telanjur / Tidak sengaja ... / Selesai sepenuhnya",
        "explanation_id": "Memiliki 2 nuansa: (1) menyesal/tidak sengaja melakukan sesuatu, atau (2) menyelesaikan suatu pekerjaan sampai tuntas.",
        "examples_json": [
            {
                "jp": "電車の中にスマホを忘れてしまいました。",
                "reading": "でんしゃの なかに スマホを わすれて しまいました。",
                "id": "Saya tidak sengaja meninggalkan HP di dalam kereta."
            },
            {
                "jp": "この本は一日で全部読んでしまいました。",
                "reading": "この ほんは いちにちで ぜんぶ よんで しまいました。",
                "id": "Buku ini sudah selesai saya baca semuanya dalam sehari."
            }
        ]
    },
    {
        "slug": "you-ni-suru-n4",
        "jlpt_level": "N4",
        "pattern": "〜ようにしています",
        "formula": "Kata Kerja bentuk kamus / ない + ようにしています",
        "meaning_id": "Berusaha membiasakan diri untuk ...",
        "explanation_id": "Menyatakan usaha sadar yang dilakukan secara rutin demi menjaga kesehatan, belajar, atau disiplin.",
        "examples_json": [
            {
                "jp": "毎日三十分は日本語を聞くようにしています。",
                "reading": "まいにち さんじゅっぷんは にほんごを きくように しています。",
                "id": "Saya berusaha membiasakan diri mendengar bahasa Jepang 30 menit setiap hari."
            }
        ]
    },
    # N3
    {
        "slug": "hazu-da-n3",
        "jlpt_level": "N3",
        "pattern": "〜はずです",
        "formula": "Bentuk biasa (Kata Benda の / Sifat-な な) + はずです",
        "meaning_id": "Seharusnya / Pasti (berdasarkan alasan logis)",
        "explanation_id": "Digunakan ketika pembicara yakin akan sesuatu berdasarkan jadwal, bukti, atau pengalaman sebelumnya.",
        "examples_json": [
            {
                "jp": "昨日送ったので、明日には荷物が届くはずです。",
                "reading": "きのう おくったので、あしたには にもつが とどくはずです。",
                "id": "Karena dikirim kemarin, seharusnya paketnya sampai besok."
            }
        ]
    },
    {
        "slug": "kawari-ni-n3",
        "jlpt_level": "N3",
        "pattern": "〜代わりに",
        "formula": "Kata Kerja bentuk biasa / Kata Benda の + 代わりに",
        "meaning_id": "Sebagai gantinya / Alih-alih ...",
        "explanation_id": "Bisa berarti menggantikan peran/benda lain, atau menunjukkan timbal balik ('sebagai gantinya...').",
        "examples_json": [
            {
                "jp": "今日はコーヒーの代わりに緑茶を飲みました。",
                "reading": "きょうは コーヒーの かわりに りょくちゃを のみました。",
                "id": "Hari ini saya minum teh hijau sebagai pengganti kopi."
            }
        ]
    },
    # N2
    {
        "slug": "ni-tsurete-n2",
        "jlpt_level": "N2",
        "pattern": "〜につれて",
        "formula": "Kata Kerja bentuk kamus / Kata Benda + につれて",
        "meaning_id": "Seiring dengan ... (perubahan berjalan paralel)",
        "explanation_id": "Menunjukkan ketika hal A berubah ke satu arah, hal B ikut berubah secara alami.",
        "examples_json": [
            {
                "jp": "日本語が上達するにつれて、日本での生活が楽しくなってきた。",
                "reading": "にほんごが じょうたつする につれて、にほんでの せいかつが たのしく なってきた。",
                "id": "Seiring membaiknya bahasa Jepang saya, kehidupan di Jepang makin menyenangkan."
            }
        ]
    },
    {
        "slug": "koto-ni-natte-iru-n2",
        "jlpt_level": "N2",
        "pattern": "〜ことになっている",
        "formula": "Kata Kerja bentuk kamus / ない + ことになっている",
        "meaning_id": "Sudah menjadi aturan / Dijadwalkan untuk ...",
        "explanation_id": "Sangat sering dipakai untuk menjelaskan peraturan perusahaan, aturan asrama, atau jadwal resmi.",
        "examples_json": [
            {
                "jp": "この工場ではヘルメットを着用することになっています。",
                "reading": "この こうじょうでは ヘルメットを ちゃくようする ことに なっています。",
                "id": "Di pabrik ini aturannya wajib mengenakan helm pengaman."
            }
        ]
    },
    # N1
    {
        "slug": "o-fumaete-n1",
        "jlpt_level": "N1",
        "pattern": "〜を踏まえて",
        "formula": "Kata Benda + を踏まえて / を踏まえた + Kata Benda",
        "meaning_id": "Berdasarkan / Dengan berpijak pada ...",
        "explanation_id": "Ungkapan formal untuk membuat keputusan atau analisis berdasarkan fakta, data, atau pengalaman sebelumnya.",
        "examples_json": [
            {
                "jp": "昨年の失敗を踏まえて、安全基準を大幅に強化した。",
                "reading": "さくねんの しっぱいを ふまえて、あんぜんきじゅんを おおはばに きょうかした。",
                "id": "Berdasarkan kegagalan tahun lalu, standar keselamatan diperketat secara signifikan."
            }
        ]
    },
    {
        "slug": "ni-hoka-naranai-n1",
        "jlpt_level": "N1",
        "pattern": "〜にほかならない",
        "formula": "Kata Benda + にほかならない",
        "meaning_id": "Tiada lain adalah / Semata-mata karena ...",
        "explanation_id": "Digunakan untuk menegaskan secara kuat satu-satunya penyebab atau hakikat dari sesuatu.",
        "examples_json": [
            {
                "jp": "彼が合格できたのは、毎日の地道な努力の結果にほかならない。",
                "reading": "かれが ごうかくできたのは、まいにちの じみちな どりょくの けっかに ほかならない。",
                "id": "Keberhasilannya lulus tiada lain adalah buah dari usaha tekun setiap hari."
            }
        ]
    },
]

EXTRA_QUESTIONS = [
    # ==================== CHOUKAI EXTRA ====================
    {
        "jlpt_level": "N5",
        "category": "choukai",
        "prompt_text": "Dengarkan percakapan di konbini. Apa yang diminta oleh pembeli?",
        "dialogue_json": [
            {
                "speaker": "Kasir (Perempuan)",
                "pitch": 1.18,
                "jp": "いらっしゃいませ。お弁当は温めますか。",
                "reading": "いらっしゃいませ。おべんとうは あたためますか。",
                "id": "Selamat datang. Apakah bentonya mau dihangatkan?"
            },
            {
                "speaker": "Pembeli (Laki-laki)",
                "pitch": 0.85,
                "jp": "はい、お願いします。あ、袋はいりません。",
                "reading": "はい、おねがいします。あ、ふくろは いりません。",
                "id": "Ya, tolong. Oh, kantong plastiknya tidak usah."
            }
        ],
        "options_json": [
            "Menghangatkan bento dan memakai kantong plastik",
            "Menghangatkan bento tanpa kantong plastik",
            "Tidak menghangatkan bento dan minta kantong plastik",
            "Membatalkan pembelian bento"
        ],
        "correct_index": 1,
        "explanation_id": "Pembeli menjawab 'はい、お願いします' (mau dihangatkan) lalu menambahkan '袋はいりません' (tidak perlu kantong plastik)."
    },
    {
        "jlpt_level": "N4",
        "category": "choukai",
        "prompt_text": "Dengarkan percakapan di telepon. Mengapa Budi menghubungi kantor?",
        "dialogue_json": [
            {
                "speaker": "Budi (Laki-laki)",
                "pitch": 0.88,
                "jp": "おはようございます。ブディです。すみません、電車が事故で止まってしまって、十分くらい遅れそうです。",
                "reading": "おはようございます。ブディです。すみません、でんしゃが じこで とまってしまって、じゅっぷんくらい おくれそうです。",
                "id": "Selamat pagi, saya Budi. Mohon maaf, kereta berhenti karena insiden, sepertinya saya akan terlambat sekitar 10 menit."
            },
            {
                "speaker": "Atasan (Perempuan)",
                "pitch": 1.14,
                "jp": "分かりました。気をつけて来てくださいね。",
                "reading": "わかりました。きをつけて きてくださいね。",
                "id": "Baik, dimengerti. Hati-hati di jalan ya."
            }
        ],
        "options_json": [
            "Ingin izin cuti sakit seharian",
            "Melaporkan akan terlambat sekitar 10 menit karena kereta berhenti",
            "Menanyakan jadwal rapat besok",
            "Salah sambung ke nomor restoran"
        ],
        "correct_index": 1,
        "explanation_id": "Budi melapor '電車が事故で止まってしまって、十分くらい遅れそうです' (kereta berhenti, kira-kira telat 10 menit)."
    },
    {
        "jlpt_level": "N3",
        "category": "choukai",
        "prompt_text": "Dengarkan percakapan dua rekan kerja. Bagaimana mereka membayar makan malam?",
        "dialogue_json": [
            {
                "speaker": "Laki-laki",
                "pitch": 0.86,
                "jp": "お会計、全部で八千円だね。今日は僕が多く出すよ。",
                "reading": "おかいけい、ぜんぶで はっせんえんだね。きょうは ぼくが おおく だすよ。",
                "id": "Tagihannya total 8.000 yen ya. Hari ini biar aku yang bayar lebih banyak."
            },
            {
                "speaker": "Perempuan",
                "pitch": 1.15,
                "jp": "いやいや、悪いよ！普通に割り勘にしよう。一人四千円ね。",
                "reading": "いやいや、わるいよ！ふつうに わりかんに しよう。ひとり よんせんえんね。",
                "id": "Jangan ah, nggak enak! Kita patungan rata biasa aja ya. Satu orang 4.000 yen."
            }
        ],
        "options_json": [
            "Laki-laki membayar semuanya 8.000 yen",
            "Perempuan membayar semuanya",
            "Patungan rata masing-masing 4.000 yen",
            "Membayar besok di kantor"
        ],
        "correct_index": 2,
        "explanation_id": "Perempuan mengusulkan '普通に割り勘にしよう。一人四千円ね' (patungan rata 4.000 yen per orang)."
    },
    {
        "jlpt_level": "N2",
        "category": "choukai",
        "prompt_text": "Dengarkan pengumuman singkat di perusahaan. Apa perubahan jadwal rapat?",
        "dialogue_json": [
            {
                "speaker": "Staf (Perempuan)",
                "pitch": 1.12,
                "jp": "お疲れ様です。午後二時からの打ち合わせですが、会議室の都合で三時からに変更になりました。場所は変わらず第三会議室です。",
                "reading": "おつかれさまです。ごご にじからの うちあわせですが、かいぎしつの つごうで さんじからに へんこうに なりました。ばしょは かわらず だいさんかいぎしつです。",
                "id": "Permisi. Rapat koordinasi jam 2 siang diubah menjadi mulai jam 3 karena ketersediaan ruangan. Tempatnya tetap di ruang rapat 3."
            }
        ],
        "options_json": [
            "Jam tetap 2 siang, ruangan pindah ke ruang 2",
            "Pindah menjadi jam 3 sore di ruang rapat 3",
            "Rapat dibatalkan sampai besok",
            "Pindah menjadi jam 3 sore secara online"
        ],
        "correct_index": 1,
        "explanation_id": "Waktu diubah menjadi jam 3 (三時からに変更) dan lokasi tidak berubah di ruang rapat 3 (場所は変わらず第三会議室)."
    },
    {
        "jlpt_level": "N1",
        "category": "choukai",
        "prompt_text": "Dengarkan ulasan berita ekonomi berikut. Apa yang dikhawatirkan oleh para ahli?",
        "dialogue_json": [
            {
                "speaker": "Penyiar (Laki-laki)",
                "pitch": 0.85,
                "jp": "原材料費の高騰を受け、多くの食品メーカーが値上げに踏み切りました。専門家の間では、賃金の伸びが追いつかない場合、個人消費の冷え込みにつながるのではないかとの懸念が広がっています。",
                "reading": "げんざいりょうひの こうとうを うけ、おおくの しょくひんメーカーが ねあげに ふみきりました。せんもんかの あいだでは、ちんぎんの のびが おいつかない ばあい、こじんしょうひの ひえこみに つながるのではないかとの けねんが ひろがっています。",
                "id": "Menyusul lonjakan biaya bahan baku, banyak produsen makanan menaikkan harga. Di kalangan ahli meluas kekhawatiran bahwa jika kenaikan upah tidak mengejar, konsumsi pribadi akan melemah."
            }
        ],
        "options_json": [
            "Harga bahan baku turun terlalu drastis",
            "Konsumsi masyarakat melemah jika kenaikan upah kalah dari kenaikan harga",
            "Produsen makanan berhenti memproduksi barang",
            "Upah pekerja naik terlalu cepat dibanding inflasi"
        ],
        "correct_index": 1,
        "explanation_id": "Para ahli mengkhawatirkan (懸念が広がっています) melemahnya konsumsi pribadi bila kenaikan gaji tak mengejar kenaikan harga."
    },

    # ==================== BUNPOU / SUSUN KALIMAT / DOKKAI EXTRA ====================
    {
        "jlpt_level": "N5",
        "category": "bunpou",
        "prompt_text": "Pilih partikel yang benar: 私はコーヒー（　）好きです。",
        "options_json": ["を", "が", "に", "で"],
        "correct_index": 1,
        "explanation_id": "Kata sifat 好き (suka) selalu menggunakan partikel が untuk objek yang disukai."
    },
    {
        "jlpt_level": "N5",
        "category": "bunpou",
        "prompt_text": "Pilih bentuk sopan yang benar: すみません、ここに名前を書いて（　）。",
        "options_json": ["ください", "あります", "います", "します"],
        "correct_index": 0,
        "explanation_id": "Pola 〜てください digunakan untuk permintaan sopan ('Tolong tulis nama di sini')."
    },
    {
        "jlpt_level": "N5",
        "category": "dokkai",
        "prompt_text": "Bacalah pengumuman di depan toko:\n「あしたは やすみです。あさっては じゅうじから はちじまで あいています。」\nKapan toko tersebut buka?",
        "options_json": [
            "Besok jam 10 sampai jam 8",
            "Lusa jam 10 sampai jam 8",
            "Setiap hari 24 jam",
            "Lusa libur seharian"
        ],
        "correct_index": 1,
        "explanation_id": "あした (besok) libur, sedangkan あさって (lusa) buka dari jam 10 sampai jam 8 (じゅうじから はちじまで)."
    },
    {
        "jlpt_level": "N4",
        "category": "bunpou",
        "prompt_text": "Pilih pola yang tepat: 傘を持たないで出たので、雨に濡れて（　）。",
        "options_json": ["しまいました", "おきました", "みました", "あげました"],
        "correct_index": 0,
        "explanation_id": "〜てしまいました menyatakan kejadian tidak diinginkan/penyesalan (jadi basah kuyup kehujanan)."
    },
    {
        "jlpt_level": "N4",
        "category": "susun_kalimat",
        "prompt_text": "Susun kalimat (pilih kata pada posisi ★): 健康のために ＿＿ ＿＿ ★ ＿＿ います。\n[1. 毎日 / 2. するように / 3. 野菜を / 4. 食べる]",
        "options_json": ["毎日", "するように", "野菜を", "食べる"],
        "correct_index": 3,
        "explanation_id": "Urutan benar: 健康のために 毎日(1) 野菜を(3) 食べる(4/★) ように(2) しています (Berusaha makan sayur tiap hari demi kesehatan)."
    },
    {
        "jlpt_level": "N3",
        "category": "bunpou",
        "prompt_text": "Pilih kata yang paling tepat: 彼女は毎日練習していたから、きっと試験に合格する（　）。",
        "options_json": ["はずだ", "せいだ", "わけがない", "ところだ"],
        "correct_index": 0,
        "explanation_id": "〜はずだ menyatakan keyakinan berdasarkan bukti/alasan logis (karena rajin latihan setiap hari, pasti/seharusnya lulus)."
    },
    {
        "jlpt_level": "N3",
        "category": "susun_kalimat",
        "prompt_text": "Susun kalimat (pilih kata pada posisi ★): 今日は ＿＿ ＿＿ ★ ＿＿ 行きました。\n[1. バスの / 2. 自転車で / 3. 代わりに / 4. 学校へ]",
        "options_json": ["バスの", "自転車で", "代わりに", "学校へ"],
        "correct_index": 1,
        "explanation_id": "Urutan benar: 今日は バスの(1) 代わりに(3) 自転車で(2/★) 学校へ(4) 行きました (Hari ini ke sekolah naik sepeda sebagai pengganti bus)."
    },
    {
        "jlpt_level": "N2",
        "category": "bunpou",
        "prompt_text": "Pilih pola yang tepat: 年を取る（　）、朝早く目が覚めるようになった。",
        "options_json": ["につれて", "に関して", "おかげで", "どころか"],
        "correct_index": 0,
        "explanation_id": "〜につれて berarti 'seiring dengan bertambahnya usia, makin mudah terbangun pagi'."
    },
    {
        "jlpt_level": "N2",
        "category": "dokkai",
        "prompt_text": "Bacalah pesan Slack kantor:\n「来月から毎週水曜日は『ノー残業デー』にすることになりました。業務が残っている場合は、前日までに調整をお願いします。」\nApa yang harus dilakukan karyawan jika pekerjaan belum selesai di hari Rabu?",
        "options_json": [
            "Tetap lembur seperti biasa setiap Rabu",
            "Mengatur/menyesuaikan jadwal kerja paling lambat sehari sebelumnya (Selasa)",
            "Menyerahkan semua pekerjaan ke atasan",
            "Tidak perlu masuk kantor hari Rabu"
        ],
        "correct_index": 1,
        "explanation_id": "Tertulis '前日までに調整をお願いします' (mohon sesuaikan jadwal paling lambat sehari sebelumnya)."
    },
    {
        "jlpt_level": "N1",
        "category": "bunpou",
        "prompt_text": "Pilih pola formal N1: 利用者からの意見（　）、アプリの設計を全面的に見直した。",
        "options_json": ["を踏まえて", "にもかかわらず", "にほかならない", "ざるを得ない"],
        "correct_index": 0,
        "explanation_id": "〜を踏まえて berarti 'berdasarkan masukan pengguna, desain aplikasi ditinjau ulang menyeluruh'."
    },
    {
        "jlpt_level": "N1",
        "category": "bunpou",
        "prompt_text": "Pilih pola formal N1: この成功は、チーム全員の協力の賜物（　）。",
        "options_json": ["にほかならない", "わけにはいかない", "を踏まえて", "につれて"],
        "correct_index": 0,
        "explanation_id": "〜にほかならない berarti 'tiada lain adalah hasil kerja sama seluruh tim'."
    },
]
