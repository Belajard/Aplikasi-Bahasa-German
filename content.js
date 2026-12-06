/* Konten minggu pertama (hari 1-5 materi, hari 6 ujian mingguan, hari 7 review).
   Format kata: [Jerman, artikel, jamak, arti Indonesia, contoh kalimat, terjemah contoh]
   Disusun oleh Claude. Perlu diperiksa pemilik sebelum dipakai serius. */
const DAYS = {
  1: {
    theme: 'Sapaan dan perkenalan',
    gtitle: 'Bunyi dan ejaan',
    notes: [
      'Semua kata benda ditulis dengan huruf awal besar: der Name, die Frau.',
      'ä dibaca mirip "e" (Bär). Untuk ö dan ü, bulatkan bibir: ucapkan "e" untuk ö dan "i" untuk ü.',
      'ß dibaca "s" panjang. z dibaca "ts" (Zeit), w dibaca "v" (Wasser), v biasanya dibaca "f" (viel).',
      'ei dibaca "ai" (nein), ie dibaca "i" panjang (Wiedersehen), eu dan äu dibaca "oi" (heute).',
      'sch dibaca "sy" (Schule). ch setelah a, o, u seperti "h" serak (Buch), setelah vokal lain lebih lembut (ich).'
    ],
    words: [
      ['Hallo', '', '', 'halo', 'Hallo, ich bin Rina.', 'Halo, aku Rina.'],
      ['Guten Morgen', '', '', 'selamat pagi', 'Guten Morgen, Herr Weber!', 'Selamat pagi, Pak Weber!'],
      ['Guten Tag', '', '', 'selamat siang; halo (formal, siang hari)', 'Guten Tag, Frau Becker.', 'Selamat siang, Bu Becker.'],
      ['Guten Abend', '', '', 'selamat malam (petang sampai malam)', 'Guten Abend, Herr Weber.', 'Selamat malam, Pak Weber.'],
      ['Gute Nacht', '', '', 'selamat tidur; selamat malam (saat berpisah)', 'Gute Nacht, bis morgen!', 'Selamat tidur, sampai besok!'],
      ['Tschüss', '', '', 'dadah; sampai jumpa (santai)', 'Tschüss, bis später!', 'Dadah, sampai nanti!'],
      ['Auf Wiedersehen', '', '', 'sampai jumpa (formal)', 'Auf Wiedersehen, Herr Weber.', 'Sampai jumpa, Pak Weber.'],
      ['bitte', '', '', 'tolong; silakan; sama-sama', 'Einen Kaffee, bitte.', 'Satu kopi, tolong.'],
      ['danke', '', '', 'terima kasih', 'Danke für Ihre Hilfe.', 'Terima kasih atas bantuan Anda.'],
      ['ja', '', '', 'ya', 'Ja, das stimmt.', 'Ya, itu benar.'],
      ['nein', '', '', 'tidak', 'Nein, danke.', 'Tidak, terima kasih.'],
      ['Entschuldigung', 'die', 'Entschuldigungen', 'maaf; permisi', 'Entschuldigung, wo ist die Toilette?', 'Permisi, di mana toilet?'],
      ['Name', 'der', 'Namen', 'nama', 'Mein Name ist Rina.', 'Namaku Rina.'],
      ['ich heiße', '', '', 'nama saya (harfiah: aku bernama)', 'Ich heiße Rina.', 'Namaku Rina.'],
      ["Wie geht's?", '', '', 'apa kabar? (santai)', "Hallo Tom, wie geht's?", 'Halo Tom, apa kabar?'],
      ['gut', '', '', 'baik', 'Mir geht es gut.', 'Aku baik-baik saja.'],
      ['schlecht', '', '', 'buruk', 'Das Wetter ist schlecht.', 'Cuacanya buruk.'],
      ['und', '', '', 'dan', 'Ich lerne und arbeite.', 'Aku belajar dan bekerja.'],
      ['aber', '', '', 'tetapi', 'Ich lerne, aber ich arbeite auch.', 'Aku belajar, tetapi aku juga bekerja.'],
      ['oder', '', '', 'atau', 'Kaffee oder Tee?', 'Kopi atau teh?']
    ]
  },
  2: {
    theme: 'Angka dan waktu',
    gtitle: 'Angka dan waktu',
    notes: [
      '13 sampai 19 = angka + zehn: dreizehn, vierzehn, fünfzehn. Puluhan memakai -zig: zwanzig, dreißig, vierzig.',
      'Satuan disebut lebih dulu: 21 = einundzwanzig (harfiah "satu dan dua puluh").',
      'Menyebut jam: Es ist drei Uhr. Menanyakan jam: Wie viel Uhr ist es?',
      'Durasi memakai Stunde: zwei Stunden. Uhr dipakai untuk jam di dinding atau waktu pukul berapa.'
    ],
    words: [
      ['null', '', '', 'nol', 'Es sind null Grad.', 'Suhunya nol derajat.'],
      ['eins', '', '', 'satu', 'Eins, zwei, drei!', 'Satu, dua, tiga!'],
      ['zwei', '', '', 'dua', 'Ich habe zwei Kinder.', 'Aku punya dua anak.'],
      ['drei', '', '', 'tiga', 'Es ist drei Uhr.', 'Sekarang jam tiga.'],
      ['vier', '', '', 'empat', 'Ich arbeite vier Stunden.', 'Aku bekerja empat jam.'],
      ['fünf', '', '', 'lima', 'Es ist fünf Uhr.', 'Sekarang jam lima.'],
      ['sechs', '', '', 'enam', 'Es ist sechs Uhr.', 'Sekarang jam enam.'],
      ['sieben', '', '', 'tujuh', 'Eine Woche hat sieben Tage.', 'Seminggu punya tujuh hari.'],
      ['acht', '', '', 'delapan', 'Ich arbeite acht Stunden.', 'Aku bekerja delapan jam.'],
      ['neun', '', '', 'sembilan', 'Es ist neun Uhr.', 'Sekarang jam sembilan.'],
      ['zehn', '', '', 'sepuluh', 'Es ist zehn Uhr.', 'Sekarang jam sepuluh.'],
      ['elf', '', '', 'sebelas', 'Es ist elf Uhr.', 'Sekarang jam sebelas.'],
      ['zwölf', '', '', 'dua belas', 'Es ist zwölf Uhr.', 'Sekarang jam dua belas.'],
      ['Zahl', 'die', 'Zahlen', 'angka; bilangan', 'Welche Zahl ist das?', 'Angka berapa ini?'],
      ['Jahr', 'das', 'Jahre', 'tahun', 'Ein Jahr hat zwölf Monate.', 'Setahun punya dua belas bulan.'],
      ['Tag', 'der', 'Tage', 'hari', 'Ein Tag hat vierundzwanzig Stunden.', 'Sehari punya dua puluh empat jam.'],
      ['Woche', 'die', 'Wochen', 'minggu', 'Eine Woche hat sieben Tage.', 'Seminggu punya tujuh hari.'],
      ['Monat', 'der', 'Monate', 'bulan', 'Ein Monat hat vier Wochen.', 'Sebulan kira-kira empat minggu.'],
      ['Uhr', 'die', 'Uhren', 'jam (waktu pukul); arloji', 'Wie viel Uhr ist es?', 'Jam berapa sekarang?'],
      ['Stunde', 'die', 'Stunden', 'jam (lamanya waktu)', 'Ich lerne zwei Stunden.', 'Aku belajar dua jam.']
    ]
  },
  3: {
    theme: 'Perkenalan diri dan asal',
    gtitle: 'Kata kerja sein dan asal',
    notes: [
      'sein (adalah): ich bin, du bist, er/sie/es ist, wir sind, ihr seid, sie/Sie sind.',
      'du untuk teman dan keluarga. Sie (huruf besar) untuk orang asing, atasan, dan situasi formal.',
      'kommen dan wohnen beraturan: ich komme, du kommst, er kommt, wir kommen, ihr kommt, sie kommen.',
      'Pola perkenalan: Ich heiße ... Ich komme aus ... Ich wohne in ...'
    ],
    words: [
      ['ich bin', '', '', 'aku adalah', 'Ich bin Rina.', 'Aku Rina.'],
      ['du bist', '', '', 'kamu adalah', 'Du bist mein Freund.', 'Kamu temanku.'],
      ['er/sie/es ist', '', '', 'dia adalah', 'Sie ist meine Freundin.', 'Dia temanku (perempuan).'],
      ['wir/sie/Sie sind', '', '', 'kami/mereka/Anda adalah', 'Wir sind Freunde.', 'Kami berteman.'],
      ['ihr seid', '', '', 'kalian adalah', 'Ihr seid hier.', 'Kalian ada di sini.'],
      ['woher', '', '', 'dari mana', 'Woher kommst du?', 'Kamu dari mana?'],
      ['kommen', '', '', 'datang; berasal', 'Wir kommen aus Indonesien.', 'Kami berasal dari Indonesia.'],
      ['wohnen', '', '', 'tinggal', 'Wo wohnst du?', 'Kamu tinggal di mana?'],
      ['Mann', 'der', 'Männer', 'pria; suami', 'Der Mann wohnt hier.', 'Pria itu tinggal di sini.'],
      ['Frau', 'die', 'Frauen', 'wanita; istri; Ibu (sapaan)', 'Die Frau kommt aus Deutschland.', 'Wanita itu berasal dari Jerman.'],
      ['Kind', 'das', 'Kinder', 'anak', 'Das Kind ist hier.', 'Anak itu ada di sini.'],
      ['Freund', 'der', 'Freunde', 'teman (laki-laki); pacar', 'Mein Freund wohnt in Berlin.', 'Temanku tinggal di Berlin.'],
      ['Freundin', 'die', 'Freundinnen', 'teman (perempuan); pacar', 'Meine Freundin kommt aus Indonesien.', 'Temanku berasal dari Indonesia.'],
      ['Land', 'das', 'Länder', 'negara', 'Deutschland ist ein Land.', 'Jerman adalah sebuah negara.'],
      ['Stadt', 'die', 'Städte', 'kota', 'Berlin ist eine Stadt.', 'Berlin adalah sebuah kota.'],
      ['Indonesien', '', '', 'Indonesia', 'Indonesien ist mein Land.', 'Indonesia adalah negaraku.'],
      ['Deutschland', '', '', 'Jerman', 'Ich möchte in Deutschland arbeiten.', 'Aku ingin bekerja di Jerman.'],
      ['aus', '', '', 'dari (asal)', 'Ich komme aus Indonesien.', 'Aku berasal dari Indonesia.'],
      ['in', '', '', 'di; ke dalam', 'Ich wohne in Berlin.', 'Aku tinggal di Berlin.'],
      ['hier', '', '', 'di sini', 'Ich bin hier.', 'Aku ada di sini.']
    ]
  },
  4: {
    theme: 'Barang sehari-hari',
    gtitle: 'Kata kerja haben dan kein',
    notes: [
      'haben (punya): ich habe, du hast, er/sie/es hat, wir haben, ihr habt, sie/Sie haben.',
      'der/die/das berarti "si/yang tertentu". ein/eine berarti "sebuah". Kata benda netral: das Auto, ein Auto.',
      'Menolak kata benda memakai kein/keine: Ich habe kein Geld (aku tidak punya uang).',
      'Untuk benda maskulin sebagai objek, ein berubah menjadi einen (Ich habe einen Schlüssel). Alasannya dipelajari di Blok 2 (Akkusativ).'
    ],
    words: [
      ['ich habe', '', '', 'aku punya', 'Ich habe ein Handy.', 'Aku punya HP.'],
      ['du hast', '', '', 'kamu punya', 'Du hast Zeit.', 'Kamu punya waktu.'],
      ['er/sie/es hat', '', '', 'dia punya', 'Sie hat einen Schlüssel.', 'Dia punya kunci.'],
      ['wir/sie/Sie haben', '', '', 'kami/mereka/Anda punya', 'Wir haben ein Auto.', 'Kami punya mobil.'],
      ['ihr habt', '', '', 'kalian punya', 'Ihr habt Zeit.', 'Kalian punya waktu.'],
      ['Handy', 'das', 'Handys', 'HP; ponsel', 'Mein Handy ist hier.', 'HP-ku ada di sini.'],
      ['Schlüssel', 'der', 'Schlüssel', 'kunci', 'Wo ist mein Schlüssel?', 'Di mana kunciku?'],
      ['Tasche', 'die', 'Taschen', 'tas', 'Ich habe eine Tasche.', 'Aku punya sebuah tas.'],
      ['Buch', 'das', 'Bücher', 'buku', 'Ich lese ein Buch.', 'Aku membaca sebuah buku.'],
      ['Stift', 'der', 'Stifte', 'pulpen; pensil', 'Ich brauche einen Stift.', 'Aku butuh sebuah pulpen.'],
      ['Geld', 'das', '', 'uang', 'Ich habe kein Geld.', 'Aku tidak punya uang.'],
      ['Auto', 'das', 'Autos', 'mobil', 'Mein Auto ist hier.', 'Mobilku ada di sini.'],
      ['Fahrrad', 'das', 'Fahrräder', 'sepeda', 'Ich habe ein Fahrrad.', 'Aku punya sepeda.'],
      ['Tisch', 'der', 'Tische', 'meja', 'Der Tisch ist hier.', 'Mejanya ada di sini.'],
      ['Stuhl', 'der', 'Stühle', 'kursi', 'Ich brauche einen Stuhl.', 'Aku butuh sebuah kursi.'],
      ['Zimmer', 'das', 'Zimmer', 'kamar; ruangan', 'Das Zimmer ist hier.', 'Kamarnya ada di sini.'],
      ['Tür', 'die', 'Türen', 'pintu', 'Die Tür ist hier.', 'Pintunya ada di sini.'],
      ['Fenster', 'das', 'Fenster', 'jendela', 'Das Fenster ist hier.', 'Jendelanya ada di sini.'],
      ['Zeit', 'die', '', 'waktu', 'Ich habe keine Zeit.', 'Aku tidak punya waktu.'],
      ['viel', '', '', 'banyak', 'Ich habe viel Zeit.', 'Aku punya banyak waktu.']
    ]
  },
  5: {
    theme: 'Kata kerja sehari-hari',
    gtitle: 'Kata kerja beraturan',
    notes: [
      'Akhiran: ich -e, du -st, er/sie/es -t, wir -en, ihr -t, sie/Sie -en. Contoh: lernen, ich lerne, du lernst, er lernt.',
      'Kata kerja berakar -t atau -d menambah e: arbeiten, du arbeitest, er arbeitet. Juga warten, du wartest.',
      'Beberapa kata kerja berubah vokal pada du dan er/sie/es: sprechen (du sprichst, er spricht), essen (du isst, er isst), lesen (du liest, er liest), sehen (du siehst, er sieht), schlafen (du schläfst, er schläft).',
      'Kata kerja berada di posisi kedua kalimat: Ich lerne Deutsch. Heute lerne ich Deutsch.'
    ],
    words: [
      ['machen', '', '', 'membuat; melakukan', 'Was machst du?', 'Kamu sedang apa?'],
      ['arbeiten', '', '', 'bekerja', 'Ich arbeite in Berlin.', 'Aku bekerja di Berlin.'],
      ['lernen', '', '', 'belajar', 'Ich lerne Deutsch.', 'Aku belajar bahasa Jerman.'],
      ['sprechen', '', '', 'berbicara (du sprichst, er spricht)', 'Sprichst du Deutsch?', 'Apakah kamu bisa berbahasa Jerman?'],
      ['trinken', '', '', 'minum', 'Ich trinke Wasser.', 'Aku minum air.'],
      ['essen', '', '', 'makan (du isst, er isst)', 'Ich esse Brot.', 'Aku makan roti.'],
      ['schlafen', '', '', 'tidur (du schläfst, er schläft)', 'Ich schlafe sieben Stunden.', 'Aku tidur tujuh jam.'],
      ['spielen', '', '', 'bermain', 'Das Kind spielt hier.', 'Anak itu bermain di sini.'],
      ['kaufen', '', '', 'membeli', 'Ich kaufe ein Buch.', 'Aku membeli sebuah buku.'],
      ['brauchen', '', '', 'membutuhkan', 'Ich brauche Zeit.', 'Aku butuh waktu.'],
      ['fragen', '', '', 'bertanya', 'Ich frage den Mann.', 'Aku bertanya pada pria itu.'],
      ['antworten', '', '', 'menjawab', 'Ich antworte: Ja.', 'Aku menjawab: ya.'],
      ['hören', '', '', 'mendengar', 'Ich höre Musik.', 'Aku mendengarkan musik.'],
      ['lesen', '', '', 'membaca (du liest, er liest)', 'Du liest viel.', 'Kamu banyak membaca.'],
      ['schreiben', '', '', 'menulis', 'Ich schreibe fünf Sätze.', 'Aku menulis lima kalimat.'],
      ['sehen', '', '', 'melihat (du siehst, er sieht)', 'Ich sehe einen Mann.', 'Aku melihat seorang pria.'],
      ['gehen', '', '', 'pergi; berjalan', 'Ich gehe jetzt.', 'Aku pergi sekarang.'],
      ['kochen', '', '', 'memasak', 'Ich koche heute.', 'Aku memasak hari ini.'],
      ['warten', '', '', 'menunggu', 'Ich warte hier.', 'Aku menunggu di sini.'],
      ['verstehen', '', '', 'mengerti', 'Ich verstehe das.', 'Aku mengerti itu.']
    ]
  }
};

const BLOCKS = [
  { n: 1, lv: 'A1 awal', a: 1, b: 30, t: 'Bunyi dan ejaan, salam, angka, sein dan haben, kalimat dasar' },
  { n: 2, lv: 'A1 akhir', a: 31, b: 60, t: 'Akkusativ, kata kerja modal, kata kerja terpisah, jam dan tanggal' },
  { n: 3, lv: 'A2 awal', a: 61, b: 90, t: 'Dativ, preposisi, Perfekt, tema kerja dan kesehatan' },
  { n: 4, lv: 'A2 akhir', a: 91, b: 120, t: 'Kalimat bawahan weil dan dass, perbandingan, kata kerja refleksif' },
  { n: 5, lv: 'B1 awal', a: 121, b: 150, t: 'Relativsatz, Passiv, Konjunktiv II, email formal, pendapat' },
  { n: 6, lv: 'B1 akhir', a: 151, b: 180, t: 'Latihan format ujian, konektor, presentasi, simulasi penuh' }
];
