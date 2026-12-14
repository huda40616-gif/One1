import type { KitabEntry, VerifiedKnowledgeDoc } from "../types/ukhuwwah";

export const KITAB_CATEGORIES: string[] = [
  "Semua",
  "Fikih",
  "Akidah",
  "Adab & Tasawuf",
  "Hadis",
  "Tafsir",
  "Nahwu & Sharaf",
  "Referensi Jaringan",
];

export const CLASSIC_KITAB_LIST: KitabEntry[] = [
  {
    id: "kitab_safinah",
    title: "Safinatun Najah",
    arabicTitle: "سفينة النجاة",
    author: "Syekh Salim bin Sumair al-Hadhrami",
    category: "Fikih",
    level: "Dasar (Ibtidaiyah)",
    summary:
      "Kitab dasar fikih mazhab Syafi'i yang merangkum rukun Islam, rukun iman, bersuci (thaharah), salat, hingga pengurusan jenazah dan zakat secara ringkas.",
    chapters: [
      {
        title: "Fashl Rukun Islam & Rukun Iman",
        arabicExcerpt:
          "أَرْكَانُ الإِسْلَامِ خَمْسَةٌ: شَهَادَةُ أَنْ لَا إِلَهَ إِلَّا اللهُ وَأَنَّ مُحَمَّدًا رَسُولُ اللهِ...",
        explanation:
          "Menjelaskan 5 rukun Islam, 6 rukun iman, serta tanda-tanda balig sebagai syarat awal mukalaf dalam fikih ibadah.",
      },
      {
        title: "Fashl Syarat & Rukun Wudu serta Salat",
        arabicExcerpt:
          "فُرُوضُ الْوُضُوءِ سِتَّةٌ: الأَوَّلُ النِّيَّةُ، الثَّانِي غَسْلُ الْوَجْهِ...",
        explanation:
          "Memerinci 6 fardu wudu, perkara yang membatalkan wudu, rukun salat 17 perkara, serta hal-hal yang membatalkan salat.",
      },
    ],
  },
  {
    id: "kitab_fathul_qorib",
    title: "Fathul Qorib (Matan At-Taqrib)",
    arabicTitle: "فتح القريب المجيب",
    author: "Syekh Muhammad bin Qasim al-Ghazi (Syarah Abu Syuja')",
    category: "Fikih",
    level: "Menengah (Wustha)",
    summary:
      "Syarah Matan al-Ghayah wa at-Taqrib yang menjadi rujukan utama santri pesantren dalam fikih ibadah, muamalah, munakahat, dan jinayat.",
    chapters: [
      {
        title: "Kitab Thaharah & Pembagian Air",
        arabicExcerpt:
          "الْمِيَاهُ الَّتِي يَجُوزُ التَّطْهِيرُ بِهَا سَبْعُ مِيَاهٍ: مَاءُ السَّمَاءِ وَمَاءُ الْبَحْرِ...",
        explanation:
          "Menguraikan 7 jenis air suci menyucikan serta 4 kategori air dalam fikih Syafi'iyah (suci menyucikan, makruh, musta'mal, dan mutanajjis).",
      },
      {
        title: "Kitab Buyu' (Jual Beli & Muamalah)",
        arabicExcerpt:
          "الْبُيُوعُ ثَلَاثَةُ أَشْيَاءَ: بَيْعُ عَيْنٍ مُشَاهَدَةٍ فَجَائِزٌ...",
        explanation:
          "Membahas syarat sah jual beli, larangan riba dalam emas/perak/bahan makanan, dan prinsip kerelaan ('an taradhin).",
      },
    ],
  },
  {
    id: "kitab_fathul_muin",
    title: "Fathul Mu'in",
    arabicTitle: "فتح المعين بشرح قرة العين",
    author: "Syekh Zainuddin al-Malibari",
    category: "Fikih",
    level: "Lanjutan (Ulya)",
    summary:
      "Kitab fikih Syafi'i tingkat lanjutan yang menjadi bahan utama Bahtsul Masail pesantren di Nusantara untuk persoalan fikih kontemporer.",
    chapters: [
      {
        title: "Bab Shalatul Jama'ah & Qashar-Jama'",
        arabicExcerpt: "وَتُسَنُّ الْجَمَاعَةُ فِي الْمَكْتُوبَاتِ غَيْرِ الْجُمُعَةِ...",
        explanation:
          "Ketentuan salat berjamaah, kriteria imam dan makmum, serta syarat jarak perjalanan (marhalatain) untuk rukhsah jamak dan qasar.",
      },
    ],
  },
  {
    id: "kitab_talim",
    title: "Ta'limul Muta'allim",
    arabicTitle: "تعليم المتعلم طريق التعلم",
    author: "Imam Burhanuddin az-Zarnuji",
    category: "Adab & Tasawuf",
    level: "Dasar - Menengah",
    summary:
      "Pedoman klasik etika dan adab menuntut ilmu di pesantren: keikhlasan niat, memilih guru dan sahabat, menghormati ilmu, serta istiqamah muthala'ah.",
    chapters: [
      {
        title: "Fashl Mengagungkan Ilmu & Ahli Ilmu",
        arabicExcerpt:
          "اعْلَمْ أَنَّ طَالِبَ الْعِلْمِ لَا يَنَالُ الْعِلْمَ وَلَا يَنْتَفِعُ بِهِ إِلَّا بِتَعْظِيمِ الْعِلْمِ وَأَهْلِهِ...",
        explanation:
          "Penuntut ilmu tidak akan memperoleh keberkahan ilmu kecuali dengan memuliakan ilmu, kitab, dan menghormati guru/ustaz.",
      },
      {
        title: "Fashl Syarat Meraih Ilmu (Syair Imam Syafi'i)",
        arabicExcerpt:
          "أَلَا لَا تَنَالُ الْعِلْمَ إِلَّا بِسِتَّةٍ: ذَكَاءٌ وَحِرْصٌ وَاصْطِبَارٌ وَبُلْغَةٌ وَإِرْشَادُ أُسْتَاذٍ وَطُولُ زَمَانٍ",
        explanation:
          "Enam syarat keberhasilan belajar: kecerdasan, semangat tinggi, kesabaran, bekal cukup, bimbingan guru, dan waktu yang panjang.",
      },
    ],
  },
  {
    id: "kitab_bidayatul_hidayah",
    title: "Bidayatul Hidayah",
    arabicTitle: "بداية الهداية",
    author: "Hujjatul Islam Imam al-Ghazali",
    category: "Adab & Tasawuf",
    level: "Menengah (Wustha)",
    summary:
      "Panduan amaliah harian santri dari bangun tidur hingga malam hari, menjaga adab ketaatan, menjauhi maksiat lahir batin, serta tata krama pergaulan.",
    chapters: [
      {
        title: "Adab Bangun Tidur & Masuk Masjid",
        arabicExcerpt:
          "إِذَا اسْتَيْقَظْتَ مِنَ النَّوْمِ فَاجْتَهِدْ أَنْ تَسْتَيْقَظَ قَبْلَ طُلُوعِ الْفَجْرِ...",
        explanation:
          "Membiasakan qiyamul lail sebelum Subuh, berzikir, menjaga pandangan, dan tata tertib berdoa ketika memasuki masjid.",
      },
    ],
  },
  {
    id: "kitab_aqidatul_awam",
    title: "Aqidatul Awam",
    arabicTitle: "عقيدة العوام",
    author: "Syekh Ahmad al-Marzuqi al-Maliki",
    category: "Akidah",
    level: "Dasar (Ibtidaiyah)",
    summary:
      "Nazam tauhid Ahlussunnah wal Jama'ah yang memuat sifat wajib, mustahil, dan jaiz bagi Allah dan Rasul, 25 nabi/rasul, 10 malaikat, serta sirah singkat Nabi Muhammad SAW.",
    chapters: [
      {
        title: "Sifat Wajib Allah (20 Sifat)",
        arabicExcerpt:
          "فَاللَّهُ مَوْجُودٌ قَدِيمٌ بَاقِي — مُخَالِفٌ لِلْخَلْقِ بِالْإِطْلَاقِ",
        explanation:
          "Pembuka nazam akidah yang menegaskan Allah Maha Ada, Terdahulu tanpa awal, Kekal, dan berbeda dengan seluruh makhluk.",
      },
    ],
  },
  {
    id: "kitab_arbain_nawawi",
    title: "Al-Arba'in an-Nawawiyah",
    arabicTitle: "الأربعون النووية",
    author: "Imam Yahya bin Syaraf an-Nawawi",
    category: "Hadis",
    level: "Dasar - Menengah",
    summary:
      "Kumpulan 42 hadis pokok ajaran Islam tentang niat, rukun Islam/iman/ihsan, halal-haram, nasihat, ukhuwah Islamiyah, dan akhlak mulia.",
    chapters: [
      {
        title: "Hadis 1: Niat & Keikhlasan Amal",
        arabicExcerpt:
          "إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى...",
        explanation:
          "Segala amal perbuatan bergantung pada niatnya; menjadi kaidah pokok seluruh ibadah dan perjuangan menuntut ilmu.",
      },
      {
        title: "Hadis 35: Persaudaraan Mukmin (Ukhuwwah)",
        arabicExcerpt:
          "لَا تَحَاسَدُوا وَلَا تَنَاجَشُوا وَلَا تَبَاغَضُوا... وَكُونُوا عِبَادَ اللهِ إِخْوَانًا",
        explanation:
          "Larangan saling mendengki, bermusuhan, dan mengkhianati sesama Muslim; perintah menjaga persaudaraan (ukhuwah).",
      },
    ],
  },
  {
    id: "kitab_riyadhus_shalihin",
    title: "Riyadhus Shalihin",
    arabicTitle: "رياض الصالحين",
    author: "Imam Yahya bin Syaraf an-Nawawi",
    category: "Hadis",
    level: "Menengah - Lanjutan",
    summary:
      "Ensiklopedia hadis akhlak, adab, targhib wa tarhib, kesabaran, sedekah, ilmu, dan silaturahmi yang menjadi bacaan rutin pesantren.",
    chapters: [
      {
        title: "Bab Al-Ikhlas wa Ihdhar an-Niyyah",
        arabicExcerpt: "وَمَا أُمِرُوا إِلَّا لِيَعْبُدُوا اللَّهَ مُخْلِصِينَ لَهُ الدِّينَ...",
        explanation:
          "Menggabungkan ayat Al-Qur'an dan hadis sahih mengenai keikhlasan hati dalam setiap amal saleh dan dakwah.",
      },
    ],
  },
  {
    id: "kitab_tafsir_jalalain",
    title: "Tafsir al-Jalalain",
    arabicTitle: "تفسير الجلالين",
    author: "Imam Jalaluddin al-Mahalli & Jalaluddin as-Suyuthi",
    category: "Tafsir",
    level: "Menengah - Lanjutan",
    summary:
      "Kitab tafsir Al-Qur'an ringkas, padat, dan lugas yang paling banyak dikaji di pondok pesantren salaf dan modern di Indonesia.",
    chapters: [
      {
        title: "Tafsir QS. Al-Hujurat: 10 (Persaudaraan Mukmin)",
        arabicExcerpt:
          "إِنَّمَا الْمُؤْمِنُونَ إِخْوَةٌ فَأَصْلِحُوا بَيْنَ أَخَوَيْكُمْ...",
        explanation:
          "Menjelaskan kewajiban menjaga ikatan ukhuwah sesama mukmin dan mendamaikan pihak yang berselisih dengan ketakwaan.",
      },
    ],
  },
  {
    id: "kitab_jurumiyah",
    title: "Matan Al-Jurumiyah",
    arabicTitle: "المقدمة الآجرومية",
    author: "Imam Abu Abdillah Muhammad bin Muhammad ash-Shinhaji",
    category: "Nahwu & Sharaf",
    level: "Dasar (Ibtidaiyah)",
    summary:
      "Kitab gramatika bahasa Arab dasar tentang pembagian kalam, i'rab (rafa', nashab, khafadh, jazm), marfu'atul asma, dan nawasikh sebagai kunci membaca kitab gundul.",
    chapters: [
      {
        title: "Bab Al-Kalam & Pembagian Kata",
        arabicExcerpt:
          "الْكَلَامُ هُوَ اللَّفْظُ الْمُرَكَّبُ الْمُفِيدُ بِالْوَضْعِ، وَأَقْسَامُهُ ثَلَاثَةٌ: اسْمٌ وَفِعْلٌ وَحَرْفٌ...",
        explanation:
          "Definisi kalimat bermakna dalam bahasa Arab beserta tiga unsur kata: Isim (kata benda), Fi'il (kata kerja), dan Huruf.",
      },
    ],
  },
  {
    id: "kitab_alfiyah",
    title: "Alfiyah Ibnu Malik",
    arabicTitle: "ألفية ابن مالك",
    author: "Imam Jamaluddin Muhammad bin Abdullah bin Malik",
    category: "Nahwu & Sharaf",
    level: "Lanjutan (Ulya)",
    summary:
      "1002 bait nazam kaidah Nahwu dan Sharaf yang dihafal dan dikaji santri tingkat lanjut untuk mendalami struktur sintaksis dan morfologi Arab.",
    chapters: [
      {
        title: "Bait Pembuka Al-Kalam wa ma Yata'allafu Minhu",
        arabicExcerpt:
          "كَـلَامُنَا لَـفْظٌ مُفِيدٌ كَاسْتَقِمْ — وَاسْمٌ وَفِعْلٌ ثُمَّ حَرْفٌ الْكَلِمْ",
        explanation:
          "Bait masyhur yang meringkas definisi kalam dan unsur pembentuk kalimat dengan contoh kata kerja perintah 'Istaqim'.",
      },
    ],
  },
  {
    id: "kitab_nashaihul_ibad",
    title: "Nashaihul 'Ibad",
    arabicTitle: "نصائح العباد",
    author: "Syekh Nawawi al-Bantani",
    category: "Adab & Tasawuf",
    level: "Menengah (Wustha)",
    summary:
      "Karya ulama besar Nusantara asal Banten berisi nasihat hikmah berpasangan (dua perkara hingga sepuluh perkara) untuk penyucian jiwa dan adab sosial.",
    chapters: [
      {
        title: "Nasihat Dua Perkara Utama",
        arabicExcerpt:
          "لَيْسَ خَصْلَتَانِ أَحَبَّ إِلَى اللهِ مِنْ خَصْلَتَيْنِ: الإِيمَانُ بِاللهِ وَالنَّفْعُ لِلْمُسْلِمِينَ...",
        explanation:
          "Dua amal paling dicintai Allah adalah iman kepada-Nya serta memberi kemanfaatan nyata bagi sesama manusia.",
      },
    ],
  },
];

export function buildKitabCatalog(approvedNetworkDocs: VerifiedKnowledgeDoc[]): KitabEntry[] {
  const networkEntries: KitabEntry[] = approvedNetworkDocs.map((doc) => ({
    id: `rag_${doc.id}`,
    title: doc.title,
    arabicTitle: "",
    author: doc.author,
    category: "Referensi Jaringan",
    level: `${doc.category} • v${doc.version}`,
    summary: [
      doc.sourceOriginal,
      doc.publisher ? `(${doc.publisher})` : "",
      doc.pageRef ? `• Hal/Bab: ${doc.pageRef}` : "",
      doc.hadithNumber ? `• Hadis No. ${doc.hadithNumber}` : "",
    ]
      .filter(Boolean)
      .join(" "),
    chapters: [
      {
        title: `Kutipan Terverifikasi (${doc.category})`,
        arabicExcerpt: "",
        explanation: doc.contentSnippet,
      },
    ],
    isFromNetworkRag: true,
  }));
  return [...CLASSIC_KITAB_LIST, ...networkEntries];
}

export function filterKitab(
  items: KitabEntry[],
  query: string,
  category: string
): KitabEntry[] {
  const cleanQuery = query.trim().toLowerCase();
  return items.filter((kitab) => {
    const matchCat =
      category === "Semua" ||
      kitab.category.toLowerCase() === category.toLowerCase() ||
      (category === "Referensi Jaringan" && kitab.isFromNetworkRag);
    const matchQuery =
      !cleanQuery ||
      kitab.title.toLowerCase().includes(cleanQuery) ||
      kitab.arabicTitle.toLowerCase().includes(cleanQuery) ||
      kitab.author.toLowerCase().includes(cleanQuery) ||
      kitab.category.toLowerCase().includes(cleanQuery) ||
      kitab.summary.toLowerCase().includes(cleanQuery) ||
      kitab.chapters.some(
        (c) =>
          c.title.toLowerCase().includes(cleanQuery) ||
          c.explanation.toLowerCase().includes(cleanQuery)
      );
    return matchCat && matchQuery;
  });
}
