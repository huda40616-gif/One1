import {
  CalculationMethod,
  Coordinates,
  Madhab,
  Prayer,
  PrayerTimes,
  Qibla,
} from "adhan";
import type {
  DailyPrayerSchedule,
  HijriDateInfo,
  IslamicCalendarEvent,
  PrayerCalcMethod,
} from "../types/ukhuwwah";

// Default: Alun-Alun Kabupaten Jember, Jawa Timur
export const DEFAULT_JEMBER_COORDS = {
  latitude: -8.1724,
  longitude: 113.7007,
  label: "Kabupaten Jember, Jawa Timur",
};

export const CALC_METHOD_OPTIONS: { id: PrayerCalcMethod; label: string }[] = [
  { id: "KEMENAG_RI", label: "Kemenag RI (20° / 18° + 2m Ihtiyat)" },
  { id: "MWL", label: "Muslim World League" },
  { id: "EGYPTIAN", label: "Egyptian General Authority" },
];

function getAdhanParams(method: PrayerCalcMethod) {
  switch (method) {
    case "KEMENAG_RI": {
      const p = CalculationMethod.Singapore();
      p.fajrAngle = 20.0;
      p.ishaAngle = 18.0;
      p.madhab = Madhab.Shafi;
      return p;
    }
    case "MWL": {
      const p = CalculationMethod.MuslimWorldLeague();
      p.madhab = Madhab.Shafi;
      return p;
    }
    case "EGYPTIAN": {
      const p = CalculationMethod.Egyptian();
      p.madhab = Madhab.Shafi;
      return p;
    }
  }
}

function addMinutes(date: Date, mins: number): Date {
  return new Date(date.getTime() + mins * 60 * 1000);
}

function getTimezoneForUtc(utcOffset?: number): {
  iana: string;
  label: string;
} {
  if (utcOffset === 8) return { iana: "Asia/Makassar", label: "WITA" };
  if (utcOffset === 9) return { iana: "Asia/Jayapura", label: "WIT" };
  return { iana: "Asia/Jakarta", label: "WIB" };
}

function formatRegionalTime(date: Date, timeZone = "Asia/Jakarta"): string {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone,
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(date);
  } catch {
    const h = String(date.getHours()).padStart(2, "0");
    const m = String(date.getMinutes()).padStart(2, "0");
    return `${h}:${m}`;
  }
}

export function calculatePrayerSchedule(
  latitude: number,
  longitude: number,
  locationLabel: string,
  method: PrayerCalcMethod = "KEMENAG_RI",
  now: Date = new Date(),
  utcOffset?: number
): DailyPrayerSchedule {
  const coords = new Coordinates(latitude, longitude);
  const params = getAdhanParams(method);
  const ihtiyat = method === "KEMENAG_RI" ? 2 : 0;
  const tz = getTimezoneForUtc(utcOffset);

  const prayerTimes = new PrayerTimes(coords, now, params);

  const fajrAdj = addMinutes(prayerTimes.fajr, ihtiyat);
  const imsakAdj = addMinutes(fajrAdj, -10);
  const sunriseAdj = prayerTimes.sunrise;
  const dhuhrAdj = addMinutes(prayerTimes.dhuhr, ihtiyat);
  const asrAdj = addMinutes(prayerTimes.asr, ihtiyat);
  const maghribAdj = addMinutes(prayerTimes.maghrib, ihtiyat);
  const ishaAdj = addMinutes(prayerTimes.isha, ihtiyat);

  const nextPrayer = prayerTimes.nextPrayer(now);
  let nextName = "Subuh";
  let nextDate: Date;

  switch (nextPrayer) {
    case Prayer.Fajr:
      nextName = "Subuh";
      nextDate = fajrAdj;
      break;
    case Prayer.Sunrise:
      nextName = "Terbit";
      nextDate = sunriseAdj;
      break;
    case Prayer.Dhuhr:
      nextName = "Zuhur";
      nextDate = dhuhrAdj;
      break;
    case Prayer.Asr:
      nextName = "Asar";
      nextDate = asrAdj;
      break;
    case Prayer.Maghrib:
      nextName = "Magrib";
      nextDate = maghribAdj;
      break;
    case Prayer.Isha:
      nextName = "Isya";
      nextDate = ishaAdj;
      break;
    default: {
      const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
      const tomorrowPt = new PrayerTimes(coords, tomorrow, params);
      nextName = "Subuh";
      nextDate = addMinutes(tomorrowPt.fajr, ihtiyat);
      break;
    }
  }

  const remainingMs = Math.max(0, nextDate.getTime() - now.getTime());
  const hours = Math.floor(remainingMs / (1000 * 60 * 60));
  const minutes = Math.floor((remainingMs / (1000 * 60)) % 60);
  const countdownText =
    hours > 0 ? `${hours}j ${minutes}m lagi` : `${minutes}m lagi`;

  const methodLabel =
    CALC_METHOD_OPTIONS.find((m) => m.id === method)?.label ?? "Kemenag RI";

  return {
    locationName: locationLabel,
    latitude,
    longitude,
    methodLabel,
    timezoneLabel: tz.label,
    imsak: formatRegionalTime(imsakAdj, tz.iana),
    fajr: formatRegionalTime(fajrAdj, tz.iana),
    sunrise: formatRegionalTime(sunriseAdj, tz.iana),
    dhuhr: formatRegionalTime(dhuhrAdj, tz.iana),
    asr: formatRegionalTime(asrAdj, tz.iana),
    maghrib: formatRegionalTime(maghribAdj, tz.iana),
    isha: formatRegionalTime(ishaAdj, tz.iana),
    nextPrayerName: nextName,
    nextPrayerTime: formatRegionalTime(nextDate, tz.iana),
    countdownText,
    qiblaDirectionDegrees: Qibla(coords),
  };
}

const HIJRI_MONTHS = [
  "Muharram",
  "Safar",
  "Rabiul Awal",
  "Rabiul Akhir",
  "Jumadil Awal",
  "Jumadil Akhir",
  "Rajab",
  "Syakban",
  "Ramadan",
  "Syawal",
  "Zulkaidah",
  "Zulhijjah",
];

const UPCOMING_EVENTS: IslamicCalendarEvent[] = [
  {
    hijriDateLabel: "1 Muharram",
    title: "Tahun Baru Hijriah",
    description: "Momentum hijrah, muhasabah, dan doa awal tahun pesantren.",
  },
  {
    hijriDateLabel: "10 Muharram",
    title: "Hari Asyura",
    description: "Puasa sunah Asyura, santunan anak yatim, dan doa bersama.",
  },
  {
    hijriDateLabel: "12 Rabiul Awal",
    title: "Maulid Nabi Muhammad SAW",
    description: "Pembacaan Maulid Al-Barzanji, Diba', dan Simtudduror di seluruh pondok.",
  },
  {
    hijriDateLabel: "22 Oktober (Nasional)",
    title: "Hari Santri Nasional",
    description: "Apel santri Nusantara, istighotsah kubro, dan kirab ukhuwwah.",
  },
  {
    hijriDateLabel: "27 Rajab",
    title: "Isra Mi'raj Nabi Muhammad SAW",
    description: "Peringatan perintah salat lima waktu dan pengajian akbar.",
  },
  {
    hijriDateLabel: "1 Ramadan",
    title: "Awal Puasa Ramadan",
    description: "Pembukaan pesantren kilat & kajian kitab kuning Ramadan.",
  },
  {
    hijriDateLabel: "17 Ramadan",
    title: "Nuzulul Qur'an",
    description: "Khatmil Qur'an bil ghoib dan bin nazhar antarpesantren.",
  },
  {
    hijriDateLabel: "1 Syawal",
    title: "Hari Raya Idul Fitri",
    description: "Salat Id, halal bihalal kiai, santri, dan alumni.",
  },
  {
    hijriDateLabel: "10 Zulhijjah",
    title: "Hari Raya Idul Adha",
    description: "Salat Idul Adha dan penyembelihan kurban untuk masyarakat sekitar.",
  },
];

export function getCurrentHijriDate(date: Date = new Date()): HijriDateInfo {
  try {
    const parts = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", {
      day: "numeric",
      month: "numeric",
      year: "numeric",
    }).formatToParts(date);
    const day = Number(parts.find((p) => p.type === "day")?.value ?? 1);
    const monthNumber = Number(parts.find((p) => p.type === "month")?.value ?? 1);
    const year = Number(parts.find((p) => p.type === "year")?.value ?? 1448);
    const monthName = HIJRI_MONTHS[monthNumber - 1] ?? "Hijriah";
    return {
      day,
      monthNumber,
      monthName,
      year,
      formattedDate: `${day} ${monthName} ${year} H`,
      upcomingEvents: UPCOMING_EVENTS,
    };
  } catch {
    return {
      day: 3,
      monthNumber: 7,
      monthName: "Rajab",
      year: 1448,
      formattedDate: "3 Rajab 1448 H",
      upcomingEvents: UPCOMING_EVENTS,
    };
  }
}
