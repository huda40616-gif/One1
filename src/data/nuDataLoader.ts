export interface NuSurahMeta {
  id: number;
  name: string;
  translate: string;
  type: "Makkiyah" | "Madaniyah";
  verse_count: number;
  juz_id: number;
}

export interface NuJuzMeta {
  id: number;
  start_text: string;
  end_text: string;
  text: string;
  juz_id: number;
  surah_id: number;
}

export interface NuVerseItem {
  id: number;
  surah_id: number;
  number: number;
  juz_id: number;
  page: number | null;
  text: string;
  text_plain: string;
  transliteration: string;
  translation_id: string;
  tafsir_wajiz: string;
  tafsir_tahlili: string;
}

export interface NuTahlilItem {
  id: number;
  number: number;
  text: string;
  translation_id: string;
  transliteration: string;
}

export interface NuDoaCategory {
  id: number;
  name: string;
  slug: string;
  order: number | null;
  group: string;
  total: number;
}

export interface NuDoaSubCategory {
  id: number;
  parent_id: number;
  name: string;
  slug: string;
  description: string | null;
  order: number;
  parent_name: string;
  total: number;
}

export interface NuDoaReadingItem {
  id: string;
  order: number;
  title: string;
  arabic: string;
  latin: string;
  translation: string;
  repeatCount: number;
}

export interface NuHikmahItem {
  id: number;
  title: string;
  slug: string;
  content: string;
}

export interface NuProvince {
  id: number;
  name: string;
}

export interface NuRegency {
  id: number;
  name: string;
  province_id: number;
  latitude: number;
  longitude: number;
  altitude: number;
  utc: number;
  timezone: "WIB" | "WITA" | "WIT" | string;
}

export interface NuCalendarEvent {
  title: string;
  eventType: string;
  eventCategory: string;
  year: number | null;
  month: number;
  day: number;
  weekday: number | null;
}

export interface NuZiarahItem {
  id: number;
  name: string;
  image?: { thumbnail?: string; medium?: string; full?: string };
  city?: { id: number; name: string; parent_id?: number };
  category?: { id: number; name: string };
}

export interface NuZiarahDetail {
  id: number;
  name: string;
  alias: string | null;
  caption: string | null;
  address: string | null;
  maps: string | null;
  latitude: string | number | null;
  longitude: string | number | null;
  bio: string | null;
  born_city: string | null;
  die_city: string | null;
  city?: { id: number; name: string };
  category?: { id: number; name: string };
}

export interface NuEncyclopediaCategory {
  id: number;
  name: string;
  total: number;
}

export interface NuEncyclopediaItem {
  id: number;
  title: string;
  slug: string;
  content: string;
  category?: { id: number; name: string };
}

export interface NuTutorialCategory {
  id: number;
  name: string;
  total: number;
}

export interface NuTutorialSubCategory {
  id: number;
  name: string;
  category?: { id: number; name: string };
}

export interface NuTutorialItem {
  id: number;
  name: string;
  category?: { id: number; name: string };
  article_id?: number;
  youtube_id?: string;
}

export interface NuTutorialArticle {
  id: number;
  title: string;
  content: string;
  author?: { name?: string };
  category?: { id: number; name: string };
  youtube_id?: string;
}

export interface NuFaqItem {
  id: number;
  title: string;
  slug: string;
  content: string;
}

export interface NuKalamItem {
  id: number;
  title: string;
  url?: string;
  images?: { thumbnail?: string; medium?: string; full?: string };
}

const jsonCache = new Map<string, Promise<unknown>>();

function fetchNuJson<T>(path: string): Promise<T> {
  if (!jsonCache.has(path)) {
    const p = fetch(path).then(async (res) => {
      if (!res.ok) throw new Error(`Gagal memuat ${path} (${res.status})`);
      const txt = await res.text();
      return JSON.parse(txt.replace(/^\uFEFF/, "")) as T;
    });
    jsonCache.set(path, p);
  }
  return jsonCache.get(path) as Promise<T>;
}

export const fetchNuSurahs = () =>
  fetchNuJson<NuSurahMeta[]>("/assets/nu/data/surahs.json");

export const fetchNuJuzs = () =>
  fetchNuJson<NuJuzMeta[]>("/assets/nu/data/juzs.json");

export const fetchNuSurahVerses = (surahId: number) =>
  fetchNuJson<NuVerseItem[]>(`/assets/nu/quran/surah_${surahId}.json`);

export const fetchNuTahlil = () =>
  fetchNuJson<NuTahlilItem[]>("/assets/nu/data/tahlil.json");

export const fetchNuDoaCategories = () =>
  fetchNuJson<NuDoaCategory[]>("/assets/nu/data/doa_categories.json");

export const fetchNuDoaSubCategories = () =>
  fetchNuJson<NuDoaSubCategory[]>("/assets/nu/data/doa_sub_categories.json");

const DOA_CONTENT_FILES = [
  "/assets/nu/data/doa_contents/wirid.json",
  "/assets/nu/data/doa_contents/maulid.json",
  "/assets/nu/data/doa_contents/doa.json",
  "/assets/nu/data/doa_contents/haji_spesial.json",
] as const;

let allDoaContentsPromise: Promise<Record<string, NuDoaReadingItem[]>> | null = null;

export const fetchAllNuDoaContents = (): Promise<Record<string, NuDoaReadingItem[]>> => {
  if (!allDoaContentsPromise) {
    allDoaContentsPromise = Promise.all(
      DOA_CONTENT_FILES.map((file) =>
        fetchNuJson<Record<string, NuDoaReadingItem[]>>(file)
      )
    ).then((parts) => Object.assign({}, ...parts));
  }
  return allDoaContentsPromise;
};

export const fetchNuHikmahHaji = () =>
  fetchNuJson<NuHikmahItem[]>("/assets/nu/data/hikmah_haji.json");

export const fetchNuHikmahUmrah = () =>
  fetchNuJson<NuHikmahItem[]>("/assets/nu/data/hikmah_umrah.json");

export const fetchNuProvinces = () =>
  fetchNuJson<NuProvince[]>("/assets/nu/data/provinces.json");

export const fetchNuRegencies = () =>
  fetchNuJson<NuRegency[]>("/assets/nu/data/regencies.json");

export const fetchNuCalendarEvents = () =>
  fetchNuJson<NuCalendarEvent[]>("/assets/nu/data/calendar.json");

export const fetchNuZiarahList = () =>
  fetchNuJson<NuZiarahItem[]>("/assets/nu/data/ziarah.json");

export const fetchNuZiarahDetails = () =>
  fetchNuJson<Record<string, NuZiarahDetail>>("/assets/nu/data/ziarah_details.json");

export const fetchNuEncyclopediaCategories = () =>
  fetchNuJson<NuEncyclopediaCategory[]>("/assets/nu/data/encyclopedia_categories.json");

export const fetchNuEncyclopedias = () =>
  fetchNuJson<NuEncyclopediaItem[]>("/assets/nu/data/encyclopedias.json");

export const fetchNuTutorialCategories = () =>
  fetchNuJson<NuTutorialCategory[]>("/assets/nu/data/tutorial_categories.json");

export const fetchNuTutorialSubcategories = () =>
  fetchNuJson<Record<string, NuTutorialSubCategory[]>>(
    "/assets/nu/data/tutorial_subcategories.json"
  );

export const fetchNuTutorials = () =>
  fetchNuJson<Record<string, NuTutorialItem>>("/assets/nu/data/tutorials.json");

export const fetchNuTutorialArticles = () =>
  fetchNuJson<Record<string, NuTutorialArticle>>("/assets/nu/data/tutorial_articles.json");

export const fetchNuFaqs = () =>
  fetchNuJson<NuFaqItem[]>("/assets/nu/data/faqs.json");

export const fetchNuKalamList = () =>
  fetchNuJson<NuKalamItem[]>("/assets/nu/data/kalam.json");

export interface NuAudioOption {
  id: string;
  label: string;
  category: "Adzan Reguler" | "Adzan Subuh" | "Tarhim & Penanda";
  src: string;
}

export const NU_AUDIO_OPTIONS: NuAudioOption[] = [
  {
    id: "adzan_regular_syech",
    label: "Adzan Reguler — Syech",
    category: "Adzan Reguler",
    src: "/assets/nu/sounds/adzan_regular_syech.mp3",
  },
  {
    id: "adzan_regular_fikri_jiharkah",
    label: "Adzan Reguler — Ust. Fikri (Jiharkah)",
    category: "Adzan Reguler",
    src: "/assets/nu/sounds/adzan_regular_fikri_jiharkah.mp3",
  },
  {
    id: "adzan_regular_fikri_nahawand",
    label: "Adzan Reguler — Ust. Fikri (Nahawand)",
    category: "Adzan Reguler",
    src: "/assets/nu/sounds/adzan_regular_fikri_nahawand.mp3",
  },
  {
    id: "adzan_regular_rohani",
    label: "Adzan Reguler — Rohani",
    category: "Adzan Reguler",
    src: "/assets/nu/sounds/adzan_regular_rohani.mp3",
  },
  {
    id: "adzan_subuh_syech",
    label: "Adzan Subuh — Syech",
    category: "Adzan Subuh",
    src: "/assets/nu/sounds/adzan_subuh_syech.mp3",
  },
  {
    id: "adzan_subuh_fikri_jiharkah",
    label: "Adzan Subuh — Ust. Fikri (Jiharkah)",
    category: "Adzan Subuh",
    src: "/assets/nu/sounds/adzan_subuh_fikri_jiharkah.mp3",
  },
  {
    id: "adzan_subuh_rohani",
    label: "Adzan Subuh — Rohani",
    category: "Adzan Subuh",
    src: "/assets/nu/sounds/adzan_subuh_rohani.mp3",
  },
  {
    id: "tarhim_imsak",
    label: "Tarhim Imsakiyyah Pesantren",
    category: "Tarhim & Penanda",
    src: "/assets/nu/sounds/tarhim_imsak.mp3",
  },
  {
    id: "bedug",
    label: "Suara Bedug Masjid",
    category: "Tarhim & Penanda",
    src: "/assets/nu/sounds/bedug.mp3",
  },
  {
    id: "kentongan",
    label: "Suara Kentongan Sahur/Masjid",
    category: "Tarhim & Penanda",
    src: "/assets/nu/sounds/kentongan.mp3",
  },
];
