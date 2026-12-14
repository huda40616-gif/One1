import type { NuCalendarEvent } from "../data/nuDataLoader";

export type HijriCalculationMethod = "LFNU" | "UMMUL_QURA";
export type CalendarMethodMode = "AUTO" | HijriCalculationMethod;

export const HIJRI_METHOD_LABELS: Record<HijriCalculationMethod, string> = {
  LFNU: "Lembaga Falakiyah Nahdlatul Ulama (LFNU)",
  UMMUL_QURA: "Ummul Qura (Arab Saudi)",
};

export const HIJRI_METHOD_SHORT_BADGE: Record<HijriCalculationMethod, string> = {
  LFNU: "Metode Hisab: LFNU (Indonesia)",
  UMMUL_QURA: "Metode Hisab: Ummul Qura (Internasional)",
};

export const PASARAN_LIST = ["Legi", "Pahing", "Pon", "Wage", "Kliwon"] as const;
export type PasaranJawa = (typeof PASARAN_LIST)[number];

export const HARI_MINGGU_LIST = [
  "Ahad",
  "Senin",
  "Selasa",
  "Rabu",
  "Kamis",
  "Jumat",
  "Sabtu",
] as const;

export const BULAN_MASEHI_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
] as const;

export const HIJRI_MONTH_NAMES_ID = [
  "Muharram",
  "Safar",
  "Rabiul Awal",
  "Rabiul Akhir",
  "Jumadil Awal",
  "Jumadal Akhirah",
  "Rajab",
  "Sya'ban",
  "Ramadhan",
  "Syawal",
  "Zulkaidah",
  "Zulhijjah",
] as const;

export interface HijriDateParts {
  day: number;
  month: number; // 1..12
  monthName: string;
  year: number;
}

export interface CalendarDayCell {
  gregorianDate: Date;
  dateKey: string; // YYYY-MM-DD
  dayNumber: number;
  dayOfWeek: number; // 0 = Ahad .. 6 = Sabtu
  hijriDay: number;
  hijriMonth: number;
  hijriMonthName: string;
  hijriYear: number;
  pasaranJawa: PasaranJawa;
  isCurrentMonth: boolean;
  isToday: boolean;
  isHoliday: boolean;
  hasAgenda: boolean;
  hasHariBesar: boolean;
  hasPuasaSunnah: boolean;
}

export interface CalendarHariBesarItem {
  id: string;
  date: Date;
  dateKey: string;
  dayNumber: number;
  monthShort: string;
  title: string;
  category: "holiday" | "islamicday" | "importantday";
  categoryLabel: string;
  gregorianLabel: string;
  hijriLabel: string;
  pasaranJawa: PasaranJawa;
  description: string;
}

export interface CalendarPuasaItem {
  id: string;
  date: Date;
  dateKey: string;
  dayNumber: number;
  monthShort: string;
  titles: string[];
  primaryTitle: string;
  gregorianLabel: string;
  hijriLabel: string;
  pasaranJawa: PasaranJawa;
}

export interface PuasaGuideDetail {
  title: string;
  niatArabic: string;
  niatLatin: string;
  niatMeaning: string;
  virtue: string;
}

export interface PersonalKalenderAgenda {
  id: string;
  dateKey: string; // YYYY-MM-DD
  title: string;
  timeText: string;
  category: string;
  locationText: string;
  notes: string;
  createdAtMs: number;
}

export function formatDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function addDaysLocal(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

export function formatGregorianFullWithPasaran(date: Date): string {
  const dayName = HARI_MINGGU_LIST[date.getDay()];
  const pasaran = UkhuwwahCalendarEngine.getPasaranJawa(date);
  const dayNum = date.getDate();
  const monthName = BULAN_MASEHI_ID[date.getMonth()];
  const year = date.getFullYear();
  return `${dayName} ${pasaran}, ${dayNum} ${monthName} ${year}`;
}

function daysBetweenLocal(ref: Date, target: Date): number {
  const utcRef = Date.UTC(ref.getFullYear(), ref.getMonth(), ref.getDate());
  const utcTarget = Date.UTC(
    target.getFullYear(),
    target.getMonth(),
    target.getDate(),
  );
  return Math.round((utcTarget - utcRef) / 86400000);
}

function getHariBesarDescription(ev: NuCalendarEvent): string {
  const lower = ev.title.toLowerCase();
  if (lower.includes("maulid")) {
    return "Peringatan kelahiran Nabi Muhammad SAW, lazim diisi pembacaan Maulid Al-Barzanji, Diba', Simtudduror, dan kajian sirah nabawiyah.";
  }
  if (lower.includes("isra")) {
    return "Peringatan perjalanan agung Isra' dan Mi'raj Nabi Muhammad SAW serta turunnya perintah salat lima waktu.";
  }
  if (lower.includes("tahun baru hijriah")) {
    return "Awal tahun baru kalender Islam (1 Muharram); momentum hijrah, refleksi amal, dan doa akhir/awal tahun di pesantren.";
  }
  if (lower.includes("nisfu sya'ban")) {
    return "Malam pertengahan bulan Sya'ban yang dimuliakan dengan pembacaan Surah Yasin tiga kali, istighfar, dan doa kebaikan.";
  }
  if (lower.includes("ramadhan") || lower.includes("ramadan")) {
    return "Momentum ibadah agung bulan suci Ramadhan dengan tadarus Al-Qur'an, tarawih, dan pengajian kitab kuning.";
  }
  if (lower.includes("idul fitri")) {
    return "Hari Raya kemenangan 1 Syawal; salat Id berjamaah, zakat fitrah, dan silaturahmi halal bihalal.";
  }
  if (lower.includes("idul adha")) {
    return "Hari Raya Kurban 10 Zulhijjah; meneladani pengorbanan Nabi Ibrahim AS dan Nabi Ismail AS.";
  }
  if (lower.includes("hari santri")) {
    return "Peringatan Resolusi Jihad 22 Oktober untuk mengenang peran ulama dan santri dalam menjaga kedaulatan bangsa.";
  }
  if (lower.includes("nahdlatul ulama") || lower.includes("nu")) {
    return "Peringatan bersejarah Nahdlatul Ulama yang meneguhkan khidmah keagamaan Ahlussunnah wal Jama'ah an-Nahdliyah dan kebangsaan.";
  }
  if (lower.includes("wafatnya") || lower.includes("kh ") || lower.includes("rais")) {
    return "Haul dan mengenang keteladanan keilmuan, akhlak, serta perjuangan ulama sepuh Nusantara.";
  }
  if (ev.eventCategory === "holiday") {
    return "Hari libur resmi nasional/keagamaan yang tercatat dalam kalender peringatan Nusantara.";
  }
  return "Hari penting keislaman, kepesantrenan, dan khazanah ulama Nusantara.";
}

export const UkhuwwahCalendarEngine = {
  /**
   * Deteksi otomatis: Wilayah Indonesia menggunakan LFNU, luar negeri menggunakan Ummul Qura
   */
  resolveMethodByLocation(
    countryCode: string | null | undefined,
    latitude: number,
    longitude: number,
  ): HijriCalculationMethod {
    const isIndonesiaBoundingBox =
      latitude >= -11.5 &&
      latitude <= 6.5 &&
      longitude >= 94.5 &&
      longitude <= 141.5;
    if (countryCode?.toUpperCase() === "ID" || isIndonesiaBoundingBox) {
      return "LFNU";
    }
    return "UMMUL_QURA";
  },

  /**
   * Menghitung Pasaran Jawa secara akurat berdasarkan selisih hari dari epoch referensi
   * Referensi: 14 Desember 2026 adalah Senin Kliwon (index 4)
   */
  getPasaranJawa(date: Date): PasaranJawa {
    const refDate = new Date(2026, 11, 14);
    const daysDiff = daysBetweenLocal(refDate, date);
    const index = (((4 + daysDiff) % 5) + 5) % 5;
    return PASARAN_LIST[index];
  },

  /**
   * Konversi tanggal Masehi ke Hijriah (LFNU Offset / Ummul Qura)
   */
  toHijriDate(
    date: Date,
    method: HijriCalculationMethod,
    lfnuDayAdjustment = -1,
  ): HijriDateParts {
    const effectiveDate =
      method === "LFNU" ? addDaysLocal(date, lfnuDayAdjustment) : date;

    try {
      const parts = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", {
        day: "numeric",
        month: "numeric",
        year: "numeric",
      }).formatToParts(effectiveDate);
      const day = Number(parts.find((p) => p.type === "day")?.value ?? 1);
      const month = Number(parts.find((p) => p.type === "month")?.value ?? 1);
      const year = Number(parts.find((p) => p.type === "year")?.value ?? 1448);
      const monthName = HIJRI_MONTH_NAMES_ID[month - 1] ?? "Hijriah";
      return { day, month, monthName, year };
    } catch {
      return {
        day: 4,
        month: 7,
        monthName: "Rajab",
        year: 1448,
      };
    }
  },

  /**
   * Deteksi otomatis jadwal Puasa Sunnah (Senin, Kamis, dan Ayyamul Bidh 13-15 Hijriah)
   */
  getPuasaSunnahList(
    date: Date,
    hijriDay: number,
    hijriMonth: number,
  ): string[] {
    // Tidak ada puasa sunnah pada Hari Raya Idul Fitri (1 Syawal) & Idul Adha + Hari Tasyrik (10-13 Zulhijjah)
    if (
      (hijriMonth === 10 && hijriDay === 1) ||
      (hijriMonth === 12 && hijriDay >= 10 && hijriDay <= 13)
    ) {
      return [];
    }
    const list: string[] = [];
    const dow = date.getDay();
    if (dow === 1) list.push("Puasa Sunnah Senin");
    if (dow === 4) list.push("Puasa Sunnah Kamis");
    if (hijriDay >= 13 && hijriDay <= 15) {
      list.push("Puasa Sunnah Ayyamul Bidh");
    }
    // Puasa sunnah tahunan penting (dengan pengecualian Ramadan wajib)
    if (hijriMonth === 1 && hijriDay === 9) list.push("Puasa Tasu'a");
    if (hijriMonth === 1 && hijriDay === 10) list.push("Puasa Asyura");
    if (hijriMonth === 10 && hijriDay >= 2 && hijriDay <= 7) {
      list.push("Puasa Sunnah Syawal");
    }
    if (hijriMonth === 12 && hijriDay === 8) list.push("Puasa Tarwiyah");
    if (hijriMonth === 12 && hijriDay === 9) list.push("Puasa Arafah");
    return list;
  },

  getPuasaGuideDetail(title: string): PuasaGuideDetail {
    const lower = title.toLowerCase();
    if (lower.includes("ayyamul bidh")) {
      return {
        title: "Puasa Sunnah Ayyamul Bidh (13, 14, 15 Hijriah)",
        niatArabic: "نَوَيْتُ صَوْمَ أَيَّامِ الْبِيْضِ لِلّٰهِ تَعَالَى",
        niatLatin: "Nawaitu shauma ayyâmil bîdh lillâhi ta'âlâ.",
        niatMeaning:
          "Saya niat puasa sunnah Ayyamul Bidh (hari-hari putih) karena Allah Ta'ala.",
        virtue:
          "Rasulullah SAW bersabda bahwa berpuasa tiga hari setiap bulan Hijriah (tanggal 13, 14, dan 15) setara pahalanya dengan berpuasa sepanjang tahun (HR. Bukhari & Muslim).",
      };
    }
    if (lower.includes("senin")) {
      return {
        title: "Puasa Sunnah Senin",
        niatArabic: "نَوَيْتُ صَوْمَ يَوْمِ الِاثْنَيْنِ لِلّٰهِ تَعَالَى",
        niatLatin: "Nawaitu shauma yaumil itsnaini lillâhi ta'âlâ.",
        niatMeaning: "Saya niat puasa sunnah hari Senin karena Allah Ta'ala.",
        virtue:
          "Hari Senin adalah hari kelahiran Rasulullah SAW, hari turunnya wahyu pertama, serta hari dilaporkannya amal hamba kepada Allah SWT (HR. Muslim & Tirmidzi).",
      };
    }
    if (lower.includes("kamis")) {
      return {
        title: "Puasa Sunnah Kamis",
        niatArabic: "نَوَيْتُ صَوْمَ يَوْمِ الْخَمِيْسِ لِلّٰهِ تَعَالَى",
        niatLatin: "Nawaitu shauma yaumil khamîsi lillâhi ta'âlâ.",
        niatMeaning: "Saya niat puasa sunnah hari Kamis karena Allah Ta'ala.",
        virtue:
          "Amal perbuatan manusia diangkat dan diperiksa pada hari Senin dan Kamis, sehingga Rasulullah SAW senang amal beliau diangkat dalam keadaan berpuasa (HR. Tirmidzi).",
      };
    }
    if (lower.includes("asyura") || lower.includes("tasu'a")) {
      return {
        title: title,
        niatArabic: "نَوَيْتُ صَوْمَ عَاشُوْرَاءَ سُنَّةً لِلّٰهِ تَعَالَى",
        niatLatin: "Nawaitu shauma 'Âsyûrâ'a sunnatan lillâhi ta'âlâ.",
        niatMeaning: "Saya niat puasa sunnah Asyura karena Allah Ta'ala.",
        virtue:
          "Puasa Asyura tanggal 10 Muharram diiringi Tasu'a 9 Muharram diharapkan dapat menghapus dosa setahun yang lalu (HR. Muslim).",
      };
    }
    if (lower.includes("arafah") || lower.includes("tarwiyah")) {
      return {
        title: title,
        niatArabic: "نَوَيْتُ صَوْمَ عَرَفَةَ سُنَّةً لِلّٰهِ تَعَالَى",
        niatLatin: "Nawaitu shauma 'Arafata sunnatan lillâhi ta'âlâ.",
        niatMeaning: "Saya niat puasa sunnah Arafah karena Allah Ta'ala.",
        virtue:
          "Puasa hari Arafah (9 Zulhijjah) bagi yang tidak berhaji menghapus dosa satu tahun sebelumnya dan satu tahun sesudahnya (HR. Muslim).",
      };
    }
    return {
      title: title,
      niatArabic: "نَوَيْتُ صَوْمَ غَدٍ عَنْ أَدَاءِ سُنَّةِ الشَّوَّالِ لِلّٰهِ تَعَالَى",
      niatLatin: "Nawaitu shauma ghadin 'an adâ'i sunnatisy Syawwâli lillâhi ta'âlâ.",
      niatMeaning: "Saya niat puasa sunnah Syawal karena Allah Ta'ala.",
      virtue:
        "Barangsiapa berpuasa Ramadhan kemudian mengikutinya dengan enam hari di bulan Syawal, maka ia seperti berpuasa sepanjang masa (HR. Muslim).",
    };
  },

  getMonthHijriRangeLabel(
    year: number,
    month0: number,
    method: HijriCalculationMethod,
    lfnuDayAdjustment = -1,
  ): string {
    const first = new Date(year, month0, 1);
    const last = new Date(year, month0 + 1, 0);
    const hStart = this.toHijriDate(first, method, lfnuDayAdjustment);
    const hEnd = this.toHijriDate(last, method, lfnuDayAdjustment);

    if (hStart.year !== hEnd.year) {
      return `${hStart.monthName} ${hStart.year} - ${hEnd.monthName} ${hEnd.year}`;
    }
    if (hStart.month !== hEnd.month) {
      return `${hStart.monthName} - ${hEnd.monthName} ${hEnd.year}`;
    }
    return `${hStart.monthName} ${hStart.year}`;
  },

  resolveMonthHariBesar(
    year: number,
    month0: number,
    nuEvents: NuCalendarEvent[],
    method: HijriCalculationMethod,
    lfnuDayAdjustment = -1,
  ): CalendarHariBesarItem[] {
    const daysInMonth = new Date(year, month0 + 1, 0).getDate();
    const monthShort = BULAN_MASEHI_ID[month0].slice(0, 3);
    const items: CalendarHariBesarItem[] = [];
    const seen = new Set<string>();

    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month0, day);
      const dateKey = formatDateKey(date);
      const hijri = this.toHijriDate(date, method, lfnuDayAdjustment);
      const pasaranJawa = this.getPasaranJawa(date);

      for (const ev of nuEvents) {
        if (ev.eventCategory === "fasting") continue;

        let matches = false;
        if (ev.eventType === "annualGregorian") {
          matches = ev.month === month0 + 1 && ev.day === day;
        } else if (ev.eventType === "once") {
          matches =
            ev.year === year && ev.month === month0 + 1 && ev.day === day;
        } else if (ev.eventType === "annualHijri") {
          matches = ev.month === hijri.month && ev.day === hijri.day;
        }

        if (!matches) continue;

        const dedupKey = `${dateKey}|${ev.title}`;
        if (seen.has(dedupKey)) continue;
        seen.add(dedupKey);

        const category: "holiday" | "islamicday" | "importantday" =
          ev.eventCategory === "holiday"
            ? "holiday"
            : ev.eventCategory === "islamicday"
              ? "islamicday"
              : "importantday";

        const categoryLabel =
          category === "holiday"
            ? "Hari Libur & Besar"
            : category === "islamicday"
              ? "Hari Islam"
              : "Ulama & NU";

        items.push({
          id: `hb_${dateKey}_${items.length}`,
          date,
          dateKey,
          dayNumber: day,
          monthShort,
          title: ev.title,
          category,
          categoryLabel,
          gregorianLabel: `${HARI_MINGGU_LIST[date.getDay()]} ${pasaranJawa}, ${day} ${BULAN_MASEHI_ID[month0]} ${year}`,
          hijriLabel: `${hijri.day} ${hijri.monthName} ${hijri.year} H`,
          pasaranJawa,
          description: getHariBesarDescription(ev),
        });
      }
    }

    return items.sort((a, b) => a.dayNumber - b.dayNumber);
  },

  resolveMonthPuasa(
    year: number,
    month0: number,
    method: HijriCalculationMethod,
    lfnuDayAdjustment = -1,
  ): CalendarPuasaItem[] {
    const daysInMonth = new Date(year, month0 + 1, 0).getDate();
    const monthShort = BULAN_MASEHI_ID[month0].slice(0, 3);
    const items: CalendarPuasaItem[] = [];

    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month0, day);
      const hijri = this.toHijriDate(date, method, lfnuDayAdjustment);
      const list = this.getPuasaSunnahList(date, hijri.day, hijri.month);
      if (list.length === 0) continue;

      const pasaranJawa = this.getPasaranJawa(date);
      items.push({
        id: `puasa_${formatDateKey(date)}`,
        date,
        dateKey: formatDateKey(date),
        dayNumber: day,
        monthShort,
        titles: list,
        primaryTitle: list.join(" + "),
        gregorianLabel: `${HARI_MINGGU_LIST[date.getDay()]} ${pasaranJawa}, ${day} ${BULAN_MASEHI_ID[month0]} ${year}`,
        hijriLabel: `${hijri.day} ${hijri.monthName} ${hijri.year} H`,
        pasaranJawa,
      });
    }

    return items;
  },

  buildMonthGrid(
    year: number,
    month0: number,
    method: HijriCalculationMethod,
    lfnuDayAdjustment: number,
    hariBesarKeys: Set<string>,
    holidayKeys: Set<string>,
    puasaKeys: Set<string>,
    agendaKeys: Set<string>,
  ): CalendarDayCell[] {
    const firstOfMonth = new Date(year, month0, 1);
    const startWeekday = firstOfMonth.getDay(); // 0 = Ahad .. 6 = Sabtu
    const daysInMonth = new Date(year, month0 + 1, 0).getDate();
    const totalCells = Math.ceil((startWeekday + daysInMonth) / 7) * 7;
    const todayKey = formatDateKey(new Date());

    const cells: CalendarDayCell[] = [];
    for (let i = 0; i < totalCells; i++) {
      const date = new Date(year, month0, 1 - startWeekday + i);
      const dateKey = formatDateKey(date);
      const hijri = this.toHijriDate(date, method, lfnuDayAdjustment);
      const isCurrentMonth =
        date.getFullYear() === year && date.getMonth() === month0;
      const puasaForDay =
        isCurrentMonth && puasaKeys.has(dateKey)
          ? true
          : !isCurrentMonth &&
            this.getPuasaSunnahList(date, hijri.day, hijri.month).length > 0;

      cells.push({
        gregorianDate: date,
        dateKey,
        dayNumber: date.getDate(),
        dayOfWeek: date.getDay(),
        hijriDay: hijri.day,
        hijriMonth: hijri.month,
        hijriMonthName: hijri.monthName,
        hijriYear: hijri.year,
        pasaranJawa: this.getPasaranJawa(date),
        isCurrentMonth,
        isToday: dateKey === todayKey,
        isHoliday: date.getDay() === 0 || holidayKeys.has(dateKey),
        hasAgenda: agendaKeys.has(dateKey),
        hasHariBesar: hariBesarKeys.has(dateKey),
        hasPuasaSunnah: puasaForDay,
      });
    }

    return cells;
  },
};
