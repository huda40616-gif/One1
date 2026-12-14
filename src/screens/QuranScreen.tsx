import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  Bookmark,
  BookOpen,
  History,
  Layers,
  Moon,
  Pause,
  Play,
  Search,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
  Sparkles,
  Square,
  Sun,
  Volume2,
} from "lucide-react";
import { useUkhuwwah } from "../context/UkhuwwahContext";
import {
  fetchNuJuzs,
  fetchNuSurahs,
  fetchNuSurahVerses,
  type NuJuzMeta,
  type NuSurahMeta,
  type NuVerseItem,
} from "../data/nuDataLoader";
import type { QuranSurah } from "../types/ukhuwwah";

type TafsirViewMode = "none" | "wajiz" | "tahlili";
type ArabicFontChoice = "LPMQ" | "NotoNaskhArabic" | "ArefRuqaa" | "Amiri";
type QuranDisplayMode = "terjemah" | "mushaf";

interface LastReadAyah {
  surahNumber: number;
  surahName: string;
  ayahNumber: number;
  updatedAtMs: number;
}

const LAST_READ_STORAGE_KEY = "nyantri_quran_last_read_v1";

function loadLastReadAyah(): LastReadAyah | null {
  try {
    const raw = localStorage.getItem(LAST_READ_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LastReadAyah>;
    if (
      typeof parsed.surahNumber === "number" &&
      typeof parsed.ayahNumber === "number" &&
      typeof parsed.surahName === "string"
    ) {
      return {
        surahNumber: parsed.surahNumber,
        surahName: parsed.surahName,
        ayahNumber: parsed.ayahNumber,
        updatedAtMs: typeof parsed.updatedAtMs === "number" ? parsed.updatedAtMs : Date.now(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

const QARI_OPTIONS = [
  { id: "ar.alafasy", label: "Syaikh Mishary Rashid Alafasy" },
  { id: "ar.husary", label: "Syaikh Mahmoud Khalil Al-Husary" },
  { id: "ar.minshawi", label: "Syaikh Muhammad Siddiq Al-Minshawi" },
  { id: "ar.abdurrahmaansudais", label: "Syaikh Abdurrahman As-Sudais" },
];

const ARABIC_INDIC_DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];

function toArabicIndic(num: number): string {
  return String(num)
    .split("")
    .map((d) => ARABIC_INDIC_DIGITS[Number(d)] ?? d)
    .join("");
}

/**
 * End-of-Ayah ornamental round medallion with Arabic-Indic verse number inside.
 */
const AyahEndOrnament: React.FC<{
  ayahNumber: number;
  accentColor: string;
  textColor: string;
  size?: number;
}> = ({ ayahNumber, accentColor, textColor, size = 34 }) => {
  const digits = toArabicIndic(ayahNumber);
  const fontSize = digits.length >= 3 ? 9 : digits.length === 2 ? 11 : 12.5;
  return (
    <span
      className="inline-flex items-center justify-center align-middle mx-1.5 select-none"
      style={{ width: size, height: size }}
      aria-label={`Ayat ${ayahNumber}`}
    >
      <svg
        viewBox="0 0 40 40"
        width={size}
        height={size}
        className="overflow-visible"
      >
        <circle
          cx="20"
          cy="20"
          r="17"
          fill="none"
          stroke={accentColor}
          strokeWidth="1.4"
        />
        <circle
          cx="20"
          cy="20"
          r="13.2"
          fill="none"
          stroke={accentColor}
          strokeWidth="1"
          strokeDasharray="2 1.5"
        />
        <path
          d="M20 1.5 L22 5.2 L18 5.2 Z M20 38.5 L22 34.8 L18 34.8 Z M1.5 20 L5.2 18 L5.2 22 Z M38.5 20 L34.8 18 L34.8 22 Z"
          fill={accentColor}
        />
        <text
          x="20"
          y="20.5"
          textAnchor="middle"
          dominantBaseline="central"
          fill={textColor}
          fontSize={fontSize}
          fontWeight="700"
          fontFamily='"LPMQ Isep Misbah", NotoNaskhArabic, Amiri, serif'
        >
          {digits}
        </text>
      </svg>
    </span>
  );
};

export const QuranScreen: React.FC = () => {
  const {
    theme,
    surahs,
    verses: fallbackCoreVerses,
    bookmarkedVerses,
    toggleBookmarkVerse,
    askUkhuwwahAi,
    navigate,
  } = useUkhuwwah();

  const [nuSurahs, setNuSurahs] = useState<NuSurahMeta[] | null>(null);
  const [nuJuzs, setNuJuzs] = useState<NuJuzMeta[]>([]);
  const [browseMode, setBrowseMode] = useState<"surah" | "juz">("surah");
  const [query, setQuery] = useState("");
  const [placeFilter, setPlaceFilter] = useState<
    "Semua" | "Makkiyah" | "Madaniyah" | "Bookmark"
  >("Semua");

  const [selectedSurah, setSelectedSurah] = useState<QuranSurah | null>(null);
  const [loadedVerses, setLoadedVerses] = useState<NuVerseItem[] | null>(null);
  const [loadingVerses, setLoadingVerses] = useState(false);

  // Typography, Mushaf/Terjemah mode & Dark Mode state
  const [displayMode, setDisplayMode] = useState<QuranDisplayMode>("terjemah");
  const [mushafDarkMode, setMushafDarkMode] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showHarakat, setShowHarakat] = useState(true);
  const [showTranslit, setShowTranslit] = useState(true);
  const [showTranslation, setShowTranslation] = useState(true);
  const [tafsirMode, setTafsirMode] = useState<TafsirViewMode>("wajiz");
  const [expandedTafsirVerse, setExpandedTafsirVerse] = useState<number | null>(
    null
  );
  const [arabicFont, setArabicFont] =
    useState<ArabicFontChoice>("LPMQ");
  const [arabicFontSize, setArabicFontSize] = useState<number>(30);
  const [arabicLineHeight, setArabicLineHeight] = useState<number>(2.35);

  // Murottal Audio Player state (per ayat / berlanjut per surah)
  const [selectedQari, setSelectedQari] = useState<string>(QARI_OPTIONS[0].id);
  const [playingAyahNumber, setPlayingAyahNumber] = useState<number | null>(
    null
  );
  const [isAudioPaused, setIsAudioPaused] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const murottalRef = useRef<HTMLAudioElement | null>(null);
  const versesRef = useRef<NuVerseItem[]>([]);

  // Bacaan Terakhir (last-read ayah) state & jump refs
  const [lastRead, setLastRead] = useState<LastReadAyah | null>(() => loadLastReadAyah());
  const [highlightedAyah, setHighlightedAyah] = useState<number | null>(null);
  const pendingJumpAyahRef = useRef<number | null>(null);
  const jumpHoldUntilRef = useRef<number>(0);

  const saveLastRead = (surahNumber: number, surahName: string, ayahNumber: number) => {
    const entry: LastReadAyah = {
      surahNumber,
      surahName,
      ayahNumber,
      updatedAtMs: Date.now(),
    };
    setLastRead(entry);
    try {
      localStorage.setItem(LAST_READ_STORAGE_KEY, JSON.stringify(entry));
    } catch {
      // ignore storage errors
    }
  };

  useEffect(() => {
    let active = true;
    fetchNuSurahs()
      .then((data) => {
        if (active) setNuSurahs(data);
      })
      .catch(() => {});
    fetchNuJuzs()
      .then((data) => {
        if (active) setNuJuzs(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (murottalRef.current) {
        murottalRef.current.pause();
        murottalRef.current = null;
      }
    };
  }, []);

  const stopMurottal = () => {
    if (murottalRef.current) {
      murottalRef.current.pause();
      murottalRef.current.src = "";
      murottalRef.current = null;
    }
    setPlayingAyahNumber(null);
    setIsAudioPaused(false);
    setAudioError(null);
  };

  const playAyahAudio = (
    ayahNum: number,
    qariOverride?: string
  ) => {
    const list = versesRef.current;
    const verseObj = list.find((v) => v.number === ayahNum);
    if (!verseObj) return;

    const qari = qariOverride ?? selectedQari;
    const audioUrl = `https://cdn.islamic.network/quran/audio/128/${qari}/${verseObj.id}.mp3`;

    if (murottalRef.current) {
      murottalRef.current.pause();
    }

    const audio = new Audio(audioUrl);
    murottalRef.current = audio;
    setAudioError(null);
    setPlayingAyahNumber(ayahNum);
    setIsAudioPaused(false);
    if (selectedSurah) {
      saveLastRead(selectedSurah.number, selectedSurah.nameLatin, ayahNum);
    }

    audio.onended = () => {
      const next = list.find((v) => v.number === ayahNum + 1);
      if (next) {
        playAyahAudio(next.number, qari);
      } else {
        setPlayingAyahNumber(null);
        setIsAudioPaused(false);
      }
    };

    audio.onerror = () => {
      setAudioError("Audio murottal tidak dapat dimuat (periksa koneksi).");
      setIsAudioPaused(true);
    };

    void audio.play().catch(() => {
      setAudioError("Pemutaran audio diblokir browser. Tekan Putar lagi.");
      setIsAudioPaused(true);
    });
  };

  const togglePlayPauseCurrent = () => {
    if (!murottalRef.current && loadedVerses && loadedVerses.length > 0) {
      playAyahAudio(loadedVerses[0].number);
      return;
    }
    if (!murottalRef.current) return;
    if (isAudioPaused) {
      void murottalRef.current.play().catch(() => {});
      setIsAudioPaused(false);
    } else {
      murottalRef.current.pause();
      setIsAudioPaused(true);
    }
  };

  // Merge surah metadata
  const mergedSurahs: (QuranSurah & { juzId?: number })[] = useMemo(() => {
    if (!nuSurahs || nuSurahs.length === 0) return surahs;
    return nuSurahs.map((ns) => {
      const legacy = surahs.find((s) => s.number === ns.id);
      return {
        number: ns.id,
        arabicName: legacy?.arabicName ?? ns.name,
        nameLatin: ns.name,
        meaningId: ns.translate,
        revelationPlace: ns.type,
        totalVerses: ns.verse_count,
        juzId: ns.juz_id,
      };
    });
  }, [nuSurahs, surahs]);

  useEffect(() => {
    stopMurottal();
    if (!selectedSurah) {
      setLoadedVerses(null);
      versesRef.current = [];
      return;
    }
    let active = true;
    setLoadingVerses(true);
    fetchNuSurahVerses(selectedSurah.number)
      .then((list) => {
        if (active) {
          setLoadedVerses(list);
          versesRef.current = list;
          setExpandedTafsirVerse(null);
        }
      })
      .catch(() => {
        if (active) {
          const fallback = fallbackCoreVerses
            .filter((v) => v.surahNumber === selectedSurah.number)
            .map((v) => ({
              id: v.surahNumber * 1000 + v.verseNumber,
              surah_id: v.surahNumber,
              number: v.verseNumber,
              juz_id: 1,
              page: null,
              text: v.textArabic,
              text_plain: v.textArabic,
              transliteration: v.transliteration,
              translation_id: v.translationId,
              tafsir_wajiz: v.tafsirShort,
              tafsir_tahlili: v.tafsirShort,
            }));
          setLoadedVerses(fallback);
          versesRef.current = fallback;
        }
      })
      .finally(() => {
        if (active) setLoadingVerses(false);
      });

    return () => {
      active = false;
    };
  }, [selectedSurah, fallbackCoreVerses]);

  // Jump & scroll directly to target ayah when opening "Bacaan Terakhir"
  useEffect(() => {
    if (!selectedSurah || loadingVerses || !loadedVerses || loadedVerses.length === 0) return;

    const targetAyah = pendingJumpAyahRef.current;
    if (targetAyah !== null) {
      pendingJumpAyahRef.current = null;
      jumpHoldUntilRef.current = Date.now() + 900;
      setHighlightedAyah(targetAyah);

      const timer = window.setTimeout(() => {
        const el = document.querySelector<HTMLElement>(
          `[data-ayah-number="${targetAyah}"]`
        );
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }, 80);

      const clearTimer = window.setTimeout(() => {
        setHighlightedAyah((cur) => (cur === targetAyah ? null : cur));
      }, 3200);

      return () => {
        window.clearTimeout(timer);
        window.clearTimeout(clearTimer);
      };
    }

    // Track last-read ayah automatically as user scrolls through verses
    const elements = Array.from(
      document.querySelectorAll<HTMLElement>("[data-ayah-number]")
    );
    if (elements.length === 0) return;

    if (Date.now() > jumpHoldUntilRef.current) {
      const firstNum = loadedVerses[0]?.number ?? 1;
      setLastRead((prev) => {
        if (prev && prev.surahNumber === selectedSurah.number) return prev;
        const entry: LastReadAyah = {
          surahNumber: selectedSurah.number,
          surahName: selectedSurah.nameLatin,
          ayahNumber: firstNum,
          updatedAtMs: Date.now(),
        };
        try {
          localStorage.setItem(LAST_READ_STORAGE_KEY, JSON.stringify(entry));
        } catch {
          // ignore
        }
        return entry;
      });
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (Date.now() < jumpHoldUntilRef.current) return;
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        const topEntry = visible[0];
        if (!topEntry) return;
        const ayahNum = Number(
          (topEntry.target as HTMLElement).dataset.ayahNumber
        );
        if (!Number.isNaN(ayahNum) && ayahNum > 0) {
          saveLastRead(selectedSurah.number, selectedSurah.nameLatin, ayahNum);
        }
      },
      {
        root: null,
        rootMargin: "-12% 0px -55% 0px",
        threshold: 0.1,
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [selectedSurah, loadingVerses, loadedVerses, displayMode]);

  const handleOpenLastRead = () => {
    const targetSurahNum = lastRead?.surahNumber ?? 1;
    const targetAyahNum = lastRead?.ayahNumber ?? 1;
    const targetSurah =
      mergedSurahs.find((s) => s.number === targetSurahNum) ?? mergedSurahs[0];
    if (!targetSurah) return;
    pendingJumpAyahRef.current = targetAyahNum;
    setSelectedSurah(targetSurah);
  };

  const filteredSurahs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return mergedSurahs.filter((s) => {
      const matchPlace =
        placeFilter === "Semua"
          ? true
          : placeFilter === "Bookmark"
          ? bookmarkedVerses.some((b) => b.startsWith(`${s.number}:`))
          : s.revelationPlace === placeFilter;
      const matchQ =
        !q ||
        s.nameLatin.toLowerCase().includes(q) ||
        s.meaningId.toLowerCase().includes(q) ||
        String(s.number) === q;
      return matchPlace && matchQ;
    });
  }, [mergedSurahs, query, placeFilter, bookmarkedVerses]);

  const arabicFontClass =
    arabicFont === "ArefRuqaa"
      ? "font-arabic-ruqaa"
      : arabicFont === "Amiri"
      ? "font-arabic-amiri"
      : arabicFont === "NotoNaskhArabic"
      ? "font-arabic-naskh"
      : "font-arabic-lpmq";

  if (selectedSurah) {
    const versesList = loadedVerses ?? [];
    const showBasmalahBanner =
      selectedSurah.number !== 1 && selectedSurah.number !== 9;
    const surahLigatureCode = `surah${String(selectedSurah.number).padStart(
      3,
      "0"
    )}`;

    // Reading surface with crisp legibility for LPMQ Isep Misbah & optional dark mode
    const readerBg = mushafDarkMode
      ? theme.canvasBg
      : displayMode === "mushaf" && theme.isLight
      ? "#FAF6EE"
      : theme.surfaceReading;
    const readerElevatedBg = mushafDarkMode ? "#172B3F" : theme.surfaceElevated;
    const readerBorder = mushafDarkMode ? "rgba(255, 248, 232, 0.22)" : theme.glassBorder;
    const readerText = mushafDarkMode ? "#F7F3EA" : theme.onSurface;
    const readerMuted = mushafDarkMode ? "#CBD5DE" : theme.onSurfaceMuted;
    const readerAccent = mushafDarkMode ? theme.highlight : theme.emphasisText;
    const ornamentStroke = mushafDarkMode ? theme.highlight : theme.highlight;

    return (
      <div className="space-y-4 pb-10">
        {/* Top Action Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            onClick={() => setSelectedSurah(null)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-2xl border text-xs font-bold cursor-pointer"
            style={{
              backgroundColor: theme.surface,
              borderColor: theme.borderSubtle,
              color: theme.onSurface,
            }}
          >
            <ArrowLeft className="w-4 h-4" />
            Daftar 114 Surah
          </button>

          <div className="flex flex-wrap items-center gap-1.5">
            {/* Mode Mushaf vs Terjemah */}
            <div
              className="inline-flex rounded-2xl border p-0.5"
              style={{
                backgroundColor: theme.surface,
                borderColor: theme.borderSubtle,
              }}
            >
              <button
                onClick={() => setDisplayMode("terjemah")}
                className="px-2.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer"
                style={{
                  backgroundColor:
                    displayMode === "terjemah" ? theme.accent : "transparent",
                  color:
                    displayMode === "terjemah"
                      ? theme.onAccent
                      : theme.onSurfaceMuted,
                }}
              >
                Terjemah
              </button>
              <button
                onClick={() => setDisplayMode("mushaf")}
                className="px-2.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer"
                style={{
                  backgroundColor:
                    displayMode === "mushaf" ? theme.accent : "transparent",
                  color:
                    displayMode === "mushaf"
                      ? theme.onAccent
                      : theme.onSurfaceMuted,
                }}
              >
                Mushaf
              </button>
            </div>

            {/* Dark Mode Toggle */}
            <button
              onClick={() => setMushafDarkMode((v) => !v)}
              className="flex items-center gap-1 px-2.5 py-2 rounded-2xl border text-xs font-bold cursor-pointer"
              style={{
                backgroundColor: mushafDarkMode ? theme.canvasBg : theme.surface,
                borderColor: mushafDarkMode ? theme.highlight : theme.borderSubtle,
                color: mushafDarkMode ? theme.highlight : theme.onSurface,
              }}
              title="Mode Gelap Baca Al-Qur'an"
            >
              {mushafDarkMode ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
              <span className="hidden sm:inline">
                {mushafDarkMode ? "Terang" : "Gelap"}
              </span>
            </button>

            {/* aA Settings Toggle */}
            <button
              onClick={() => setShowSettings((s) => !s)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-2xl border text-xs font-bold cursor-pointer"
              style={{
                backgroundColor: showSettings ? theme.accent : theme.surface,
                borderColor: showSettings ? theme.accent : theme.borderSubtle,
                color: showSettings ? theme.onAccent : theme.onSurface,
              }}
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>aA</span>
            </button>

            <button
              onClick={() => {
                navigate({ name: "ai" });
                askUkhuwwahAi(
                  `Berikan ringkasan kandungan pokok, asbabun nuzul, dan hikmah Surah ${selectedSurah.nameLatin} (QS. ${selectedSurah.number}) beserta kaitannya dengan adab santri.`
                );
              }}
              className="flex items-center gap-1.5 px-3 py-2 rounded-2xl text-xs font-bold cursor-pointer"
              style={{ backgroundColor: theme.accent, color: theme.onAccent }}
            >
              <Sparkles className="w-4 h-4" />
              <span className="hidden sm:inline">Tadabbur AI</span>
            </button>
          </div>
        </div>

        {/* aA Typography & Tafsir Settings Drawer */}
        {showSettings && (
          <div
            className="nyantri-glass rounded-3xl p-4 border space-y-3"
            style={{
              backgroundColor: theme.surface,
              borderColor: theme.glassBorder,
              boxShadow: theme.glassShadow,
            }}
          >
            <div className="flex flex-wrap gap-2">
              {[
                { label: "Harakat Lengkap", val: showHarakat, set: setShowHarakat },
                { label: "Teks Latin", val: showTranslit, set: setShowTranslit },
                {
                  label: "Terjemahan ID",
                  val: showTranslation,
                  set: setShowTranslation,
                },
              ].map((item) => (
                <button
                  key={item.label}
                  onClick={() => item.set(!item.val)}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer"
                  style={{
                    backgroundColor: item.val
                      ? theme.accent
                      : theme.surfaceElevated,
                    color: item.val ? theme.onAccent : theme.onSurfaceMuted,
                    borderColor: item.val ? theme.accent : theme.borderSubtle,
                  }}
                >
                  {item.val ? "✓ " : ""}
                  {item.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div>
                <label
                  className="text-[11px] font-bold block mb-1"
                  style={{ color: theme.onSurfaceMuted }}
                >
                  Font Rasm Arab
                </label>
                <select
                  value={arabicFont}
                  onChange={(e) =>
                    setArabicFont(e.target.value as ArabicFontChoice)
                  }
                  className="w-full px-3 py-2 rounded-xl border text-xs font-semibold outline-none"
                  style={{
                    backgroundColor: theme.surfaceElevated,
                    borderColor: theme.borderSubtle,
                    color: theme.onSurface,
                  }}
                >
                  <option value="LPMQ">
                    LPMQ Isep Misbah (Resmi Kemenag RI)
                  </option>
                  <option value="NotoNaskhArabic">
                    Noto Naskh Arabic (Rasm Standar)
                  </option>
                  <option value="ArefRuqaa">Aref Ruqaa (Kaligrafi)</option>
                  <option value="Amiri">Amiri Naskh</option>
                </select>
              </div>

              <div>
                <label
                  className="text-[11px] font-bold block mb-1"
                  style={{ color: theme.onSurfaceMuted }}
                >
                  Tafsir Kemenag RI
                </label>
                <select
                  value={tafsirMode}
                  onChange={(e) =>
                    setTafsirMode(e.target.value as TafsirViewMode)
                  }
                  className="w-full px-3 py-2 rounded-xl border text-xs font-semibold outline-none"
                  style={{
                    backgroundColor: theme.surfaceElevated,
                    borderColor: theme.borderSubtle,
                    color: theme.onSurface,
                  }}
                >
                  <option value="wajiz">Tafsir Wajiz (Ringkas)</option>
                  <option value="tahlili">Tafsir Tahlili (Mendalam)</option>
                  <option value="none">Sembunyikan Tafsir</option>
                </select>
              </div>

              <div>
                <label
                  className="text-[11px] font-bold block mb-1"
                  style={{ color: theme.onSurfaceMuted }}
                >
                  Ukuran Huruf Arab: {arabicFontSize}px
                </label>
                <input
                  type="range"
                  min={22}
                  max={42}
                  step={2}
                  value={arabicFontSize}
                  onChange={(e) => setArabicFontSize(Number(e.target.value))}
                  className="w-full"
                  style={{ accentColor: theme.accent }}
                />
              </div>

              <div>
                <label
                  className="text-[11px] font-bold block mb-1"
                  style={{ color: theme.onSurfaceMuted }}
                >
                  Spasi Baris Harakat: {arabicLineHeight.toFixed(2)}x
                </label>
                <input
                  type="range"
                  min={1.9}
                  max={2.9}
                  step={0.1}
                  value={arabicLineHeight}
                  onChange={(e) => setArabicLineHeight(Number(e.target.value))}
                  className="w-full"
                  style={{ accentColor: theme.accent }}
                />
              </div>
            </div>
          </div>
        )}

        {/* Murottal Audio Player Bar */}
        <div
          className="nyantri-glass-reading backdrop-blur-lg rounded-2xl p-3 border flex flex-wrap items-center justify-between gap-2"
          style={{
            backgroundColor: readerBg,
            borderColor: readerBorder,
            boxShadow: theme.glassShadow,
            color: readerText,
          }}
        >
          <div className="flex items-center gap-2 min-w-0">
            <Volume2 className="w-4 h-4 shrink-0" style={{ color: ornamentStroke }} />
            <select
              value={selectedQari}
              onChange={(e) => {
                const nextQ = e.target.value;
                setSelectedQari(nextQ);
                if (playingAyahNumber !== null) {
                  playAyahAudio(playingAyahNumber, nextQ);
                }
              }}
              className="text-xs font-bold rounded-xl px-2.5 py-1.5 border outline-none max-w-[230px]"
              style={{
                backgroundColor: readerElevatedBg,
                borderColor: readerBorder,
                color: readerText,
              }}
            >
              {QARI_OPTIONS.map((q) => (
                <option key={q.id} value={q.id}>
                  {q.label}
                </option>
              ))}
            </select>
            {playingAyahNumber !== null && (
              <span className="text-[11px] font-bold" style={{ color: readerAccent }}>
                Memutar Ayat {playingAyahNumber} / {selectedSurah.totalVerses}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() =>
                playingAyahNumber &&
                playingAyahNumber > 1 &&
                playAyahAudio(playingAyahNumber - 1)
              }
              disabled={!playingAyahNumber || playingAyahNumber <= 1}
              className="p-2 rounded-xl border disabled:opacity-40 cursor-pointer"
              style={{
                backgroundColor: readerElevatedBg,
                borderColor: readerBorder,
              }}
              title="Ayat Sebelumnya"
            >
              <SkipBack className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={togglePlayPauseCurrent}
              disabled={versesList.length === 0}
              className="px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              style={{
                backgroundColor: theme.accentDark,
                color: theme.onAccentDark,
              }}
            >
              {playingAyahNumber !== null && !isAudioPaused ? (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  Jeda
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" />
                  {playingAyahNumber ? "Lanjut" : "Putar Surah"}
                </>
              )}
            </button>

            <button
              onClick={() =>
                playingAyahNumber &&
                playingAyahNumber < versesList.length &&
                playAyahAudio(playingAyahNumber + 1)
              }
              disabled={!playingAyahNumber || playingAyahNumber >= versesList.length}
              className="p-2 rounded-xl border disabled:opacity-40 cursor-pointer"
              style={{
                backgroundColor: readerElevatedBg,
                borderColor: readerBorder,
              }}
              title="Ayat Berikutnya"
            >
              <SkipForward className="w-3.5 h-3.5" />
            </button>

            {playingAyahNumber !== null && (
              <button
                onClick={stopMurottal}
                className="p-2 rounded-xl border cursor-pointer"
                style={{
                  backgroundColor: readerElevatedBg,
                  borderColor: readerBorder,
                  color: theme.danger,
                }}
                title="Hentikan Audio"
              >
                <Square className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          {audioError && (
            <p className="w-full text-[11px] font-semibold" style={{ color: theme.highlight }}>
              {audioError}
            </p>
          )}
        </div>

        {/* Calligraphic Surah Header Ornament */}
        <div
          className="rounded-3xl p-5 border-2 text-center space-y-2 relative overflow-hidden"
          style={{
            backgroundColor: mushafDarkMode ? theme.canvasBg : theme.accentDark,
            borderColor: theme.highlight,
            color: theme.onAccentDark,
          }}
        >
          <div
            className="font-surah-name text-5xl sm:text-6xl select-none"
            style={{ color: theme.highlight }}
            aria-label={selectedSurah.nameLatin}
          >
            {surahLigatureCode}
          </div>
          <h2 className="text-lg sm:text-xl font-extrabold font-latin-inter">
            {selectedSurah.number}. {selectedSurah.nameLatin}
          </h2>
          <p className="text-xs opacity-85">
            {selectedSurah.meaningId} • {selectedSurah.revelationPlace} •{" "}
            {selectedSurah.totalVerses} Ayat
          </p>
          {showBasmalahBanner && (
            <div className="pt-2 border-t border-white/15">
              <p
                className={`${arabicFontClass} text-2xl sm:text-3xl`}
                style={{ lineHeight: 1.9, color: theme.highlight }}
              >
                بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ
              </p>
            </div>
          )}
        </div>

        {/* Quran Body */}
        {loadingVerses ? (
          <div
            className="rounded-3xl p-6 border text-center text-sm"
            style={{
              backgroundColor: readerBg,
              borderColor: readerBorder,
              color: readerMuted,
            }}
          >
            Memuat seluruh {selectedSurah.totalVerses} ayat Surah{" "}
            {selectedSurah.nameLatin}...
          </div>
        ) : displayMode === "mushaf" ? (
          /* MODE MUSHAF: Flowing RTL Arabic text with clickable End-of-Ayah rosettes */
          <div
            className="nyantri-glass-reading backdrop-blur-md rounded-3xl p-5 sm:p-8 border-2"
            style={{
              backgroundColor: readerBg,
              borderColor: theme.highlight,
              boxShadow: theme.glassShadow,
              color: readerText,
            }}
            dir="rtl"
          >
            <div
              className={`${arabicFontClass} text-justify`}
              style={{
                fontSize: `${arabicFontSize}px`,
                lineHeight: arabicLineHeight,
              }}
            >
              {versesList.map((v) => {
                const isPlaying = playingAyahNumber === v.number;
                const isJumpHighlighted = highlightedAyah === v.number;
                return (
                  <span
                    key={`${v.surah_id}:${v.number}`}
                    data-ayah-number={v.number}
                    onClick={() => playAyahAudio(v.number)}
                    title={`Ketuk untuk memutar Ayat ${v.number}`}
                    className="cursor-pointer rounded-lg transition-colors px-0.5"
                    style={{
                      backgroundColor:
                        isPlaying || isJumpHighlighted
                          ? mushafDarkMode
                            ? `${theme.highlight}2E`
                            : `${theme.accent}20`
                          : "transparent",
                    }}
                  >
                    {showHarakat ? v.text : v.text_plain}
                    <AyahEndOrnament
                      ayahNumber={v.number}
                      accentColor={ornamentStroke}
                      textColor={readerText}
                      size={Math.max(30, Math.round(arabicFontSize * 1.12))}
                    />
                  </span>
                );
              })}
            </div>
            <p
              className="text-center text-[11px] mt-5 pt-3 border-t font-latin-inter"
              dir="ltr"
              style={{ borderColor: readerBorder, color: readerMuted }}
            >
              Ketuk ayat mana saja di Mode Mushaf untuk langsung mendengarkan murottal dari ayat tersebut.
            </p>
          </div>
        ) : (
          /* MODE TERJEMAH: Per Ayat with Ornament, Latin, Translation, Tafsir & Audio */
          <div className="space-y-3">
            {versesList.map((v) => {
              const key = `${v.surah_id}:${v.number}`;
              const bookmarked = bookmarkedVerses.includes(key);
              const isPlaying = playingAyahNumber === v.number;
              const isLastReadHere =
                lastRead?.surahNumber === v.surah_id &&
                lastRead?.ayahNumber === v.number;
              const isJumpHighlighted = highlightedAyah === v.number;
              const tafsirContent =
                tafsirMode === "tahlili" ? v.tafsir_tahlili : v.tafsir_wajiz;
              const isTafsirOpen = expandedTafsirVerse === v.number;

              return (
                <div
                  key={key}
                  data-ayah-number={v.number}
                  className="nyantri-glass-reading rounded-3xl p-4 sm:p-5 border space-y-3 transition-colors"
                  style={{
                    backgroundColor: readerBg,
                    borderColor:
                      isPlaying || isJumpHighlighted
                        ? theme.highlight
                        : readerBorder,
                    boxShadow: isJumpHighlighted
                      ? `0 0 0 2px ${theme.highlight}66, ${theme.glassShadow}`
                      : theme.glassShadow,
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="px-2.5 py-1 rounded-xl text-xs font-bold"
                        style={{
                          backgroundColor: readerElevatedBg,
                          color: readerAccent,
                        }}
                      >
                        {v.surah_id}:{v.number}
                      </span>
                      <span
                        className="text-[11px] font-medium"
                        style={{ color: readerMuted }}
                      >
                        Juz {v.juz_id}
                        {v.page ? ` • Hal. ${v.page}` : ""}
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() =>
                          saveLastRead(
                            v.surah_id,
                            selectedSurah.nameLatin,
                            v.number
                          )
                        }
                        className="px-2 py-1.5 rounded-xl cursor-pointer flex items-center gap-1 text-[11px] font-semibold"
                        style={{
                          backgroundColor: isLastReadHere
                            ? `${theme.highlight}26`
                            : "transparent",
                          color: isLastReadHere ? theme.highlight : readerMuted,
                        }}
                        title={`Tandai QS. ${selectedSurah.nameLatin}:${v.number} sebagai Bacaan Terakhir`}
                      >
                        <History className="w-3.5 h-3.5" />
                        {isLastReadHere && (
                          <span className="hidden sm:inline">Terakhir</span>
                        )}
                      </button>

                      <button
                        onClick={() => {
                          if (isPlaying && !isAudioPaused) {
                            togglePlayPauseCurrent();
                          } else {
                            playAyahAudio(v.number);
                          }
                        }}
                        className="p-2 rounded-xl cursor-pointer"
                        style={{
                          color: isPlaying ? theme.highlight : readerMuted,
                        }}
                        title={`Putar murottal Ayat ${v.number}`}
                      >
                        {isPlaying && !isAudioPaused ? (
                          <Pause className="w-4 h-4" />
                        ) : (
                          <Play className="w-4 h-4" />
                        )}
                      </button>

                      <button
                        onClick={() => toggleBookmarkVerse(v.surah_id, v.number)}
                        className="p-2 rounded-xl cursor-pointer"
                        style={{
                          color: bookmarked ? theme.highlight : readerMuted,
                        }}
                        title="Tandai Ayat"
                      >
                        <Bookmark
                          className="w-4 h-4"
                          fill={bookmarked ? theme.highlight : "none"}
                        />
                      </button>
                    </div>
                  </div>

                  <p
                    className={`${arabicFontClass} text-right`}
                    style={{
                      color: readerText,
                      fontSize: `${arabicFontSize}px`,
                      lineHeight: arabicLineHeight,
                    }}
                  >
                    {showHarakat ? v.text : v.text_plain}
                    <AyahEndOrnament
                      ayahNumber={v.number}
                      accentColor={ornamentStroke}
                      textColor={readerText}
                      size={Math.max(30, Math.round(arabicFontSize * 1.1))}
                    />
                  </p>

                  {showTranslit && v.transliteration && (
                    <p
                      className="text-xs italic font-latin-inter leading-relaxed"
                      style={{ color: readerAccent }}
                    >
                      {v.transliteration}
                    </p>
                  )}

                  {showTranslation && v.translation_id && (
                    <p
                      className="text-sm leading-relaxed font-latin-inter"
                      style={{ color: readerText }}
                    >
                      "{v.translation_id}"
                    </p>
                  )}

                  {tafsirMode !== "none" && tafsirContent && (
                    <div
                      className="rounded-2xl p-3 text-xs border space-y-1.5"
                      style={{
                        backgroundColor: readerElevatedBg,
                        borderColor: readerBorder,
                        color: readerMuted,
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="font-bold"
                          style={{ color: readerAccent }}
                        >
                          {tafsirMode === "tahlili"
                            ? "Tafsir Tahlili Kemenag"
                            : "Tafsir Wajiz Kemenag"}
                        </span>
                        <button
                          onClick={() =>
                            setExpandedTafsirVerse(isTafsirOpen ? null : v.number)
                          }
                          className="font-bold underline cursor-pointer"
                          style={{ color: mushafDarkMode ? theme.highlight : theme.accent }}
                        >
                          {isTafsirOpen ? "Tutup" : "Baca Tafsir"}
                        </button>
                      </div>
                      {isTafsirOpen && (
                        <p className="leading-relaxed whitespace-pre-line font-latin-inter">
                          {tafsirContent}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1
            className="text-xl font-extrabold flex items-center gap-2"
            style={{ color: theme.onBackground }}
          >
            <BookOpen className="w-5 h-5" style={{ color: theme.accent }} />
            Al-Qur'an Digital Lengkap (6.236 Ayat)
          </h1>
          <p className="text-xs mt-0.5" style={{ color: theme.onSurfaceMuted }}>
            "Siapa saja yang membaca satu huruf dari Kitabullah (Al-Qur'an), maka baginya satu kebaikan, dan satu kebaikan itu dilipatgandakan menjadi sepuluh kali lipat." (HR. At-Tirmidzi).
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => setBrowseMode("surah")}
            className="px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer"
            style={{
              backgroundColor:
                browseMode === "surah" ? theme.accent : theme.surface,
              color:
                browseMode === "surah" ? theme.onAccent : theme.onSurfaceMuted,
              border: `1px solid ${
                browseMode === "surah" ? theme.accent : theme.borderSubtle
              }`,
            }}
          >
            114 Surah
          </button>
          <button
            onClick={() => setBrowseMode("juz")}
            className="px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer"
            style={{
              backgroundColor:
                browseMode === "juz" ? theme.accent : theme.surface,
              color:
                browseMode === "juz" ? theme.onAccent : theme.onSurfaceMuted,
              border: `1px solid ${
                browseMode === "juz" ? theme.accent : theme.borderSubtle
              }`,
            }}
          >
            <Layers className="w-3.5 h-3.5" />
            30 Juz
          </button>
          <button
            onClick={handleOpenLastRead}
            title={
              lastRead
                ? `Lanjutkan membaca QS. ${lastRead.surahName} Ayat ${lastRead.ayahNumber}`
                : "Mulai baca Al-Qur'an dari QS. Al-Fatihah Ayat 1"
            }
            className="px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-transform active:scale-95"
            style={{
              backgroundColor: lastRead ? `${theme.highlight}24` : theme.surface,
              color: lastRead ? theme.highlight : theme.onSurfaceMuted,
              border: `1px solid ${
                lastRead ? theme.highlight : theme.borderSubtle
              }`,
            }}
          >
            <History className="w-3.5 h-3.5 shrink-0" />
            <span>Bacaan Terakhir</span>
            {lastRead && (
              <span className="opacity-85 text-[10px]">
                ({lastRead.surahNumber}:{lastRead.ayahNumber})
              </span>
            )}
          </button>
        </div>
      </div>

      {browseMode === "juz" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {nuJuzs.map((juz) => {
            const targetSurah = mergedSurahs.find(
              (s) => s.number === juz.surah_id
            );
            return (
              <button
                key={juz.id}
                onClick={() => targetSurah && setSelectedSurah(targetSurah)}
                className="nyantri-glass flex items-center justify-between gap-3 p-3.5 rounded-2xl border text-left transition-transform hover:-translate-y-0.5 cursor-pointer"
                style={{
                  backgroundColor: theme.surface,
                  borderColor: theme.glassBorder,
                  boxShadow: theme.glassShadow,
                }}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center font-extrabold text-xs shrink-0"
                    style={{
                      backgroundColor: theme.surfaceElevated,
                      color: theme.emphasisText,
                      border: `1px solid ${theme.borderSubtle}`,
                    }}
                  >
                    J{juz.juz_id}
                  </div>
                  <div className="min-w-0">
                    <div
                      className="font-bold text-sm"
                      style={{ color: theme.onSurface }}
                    >
                      Juz {juz.juz_id}
                    </div>
                    <div
                      className="text-xs truncate"
                      style={{ color: theme.onSurfaceMuted }}
                    >
                      {juz.start_text} – {juz.end_text}
                    </div>
                  </div>
                </div>
                <div
                  className="font-arabic-lpmq text-lg shrink-0"
                  dir="rtl"
                  style={{ color: theme.emphasisText }}
                >
                  {juz.text}
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <>
          {/* Search & Filter */}
          <div className="space-y-2.5">
            <div
              className="nyantri-glass flex items-center gap-2 px-3.5 py-2.5 rounded-2xl border"
              style={{
                backgroundColor: theme.surface,
                borderColor: theme.glassBorder,
                boxShadow: theme.glassShadow,
              }}
            >
              <Search className="w-4 h-4" style={{ color: theme.onSurfaceMuted }} />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari nama surah, arti, atau nomor (1-114)..."
                className="w-full bg-transparent text-sm outline-none"
                style={{ color: theme.onSurface }}
              />
            </div>

            <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
              {(["Semua", "Makkiyah", "Madaniyah", "Bookmark"] as const).map(
                (tab) => {
                  const active = placeFilter === tab;
                  return (
                    <button
                      key={tab}
                      onClick={() => setPlaceFilter(tab)}
                      className="px-3.5 py-1.5 rounded-xl text-xs font-semibold shrink-0 cursor-pointer"
                      style={{
                        backgroundColor: active ? theme.accent : theme.surface,
                        color: active ? theme.onAccent : theme.onSurfaceMuted,
                        border: `1px solid ${
                          active ? theme.accent : theme.borderSubtle
                        }`,
                      }}
                    >
                      {tab === "Bookmark"
                        ? `Bookmark (${bookmarkedVerses.length})`
                        : tab}
                    </button>
                  );
                }
              )}
            </div>
          </div>

          {/* Surah Grid with SurahName Calligraphy */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {filteredSurahs.map((s) => (
              <button
                key={s.number}
                onClick={() => setSelectedSurah(s)}
                className="nyantri-glass flex items-center justify-between gap-3 p-3.5 rounded-2xl border text-left transition-transform hover:-translate-y-0.5 cursor-pointer"
                style={{
                  backgroundColor: theme.surface,
                  borderColor: theme.glassBorder,
                  boxShadow: theme.glassShadow,
                }}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center font-extrabold text-xs shrink-0"
                    style={{
                      backgroundColor: theme.surfaceElevated,
                      color: theme.emphasisText,
                      border: `1px solid ${theme.borderSubtle}`,
                    }}
                  >
                    {s.number}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span
                        className="font-bold text-sm truncate"
                        style={{ color: theme.onSurface }}
                      >
                        {s.nameLatin}
                      </span>
                    </div>
                    <div
                      className="text-xs truncate"
                      style={{ color: theme.onSurfaceMuted }}
                    >
                      {s.meaningId} • {s.totalVerses} Ayat • {s.revelationPlace}
                    </div>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div
                    className="font-surah-name text-3xl"
                    style={{ color: theme.emphasisText }}
                    aria-label={s.arabicName}
                  >
                    {`surah${String(s.number).padStart(3, "0")}`}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};
