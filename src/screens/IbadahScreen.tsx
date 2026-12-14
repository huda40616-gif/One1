import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  BookMarked,
  Calculator,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  HandHeart,
  LocateFixed,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Search,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useUkhuwwah } from "../context/UkhuwwahContext";
import {
  fetchAllNuDoaContents,
  fetchNuCalendarEvents,
  fetchNuDoaCategories,
  fetchNuDoaSubCategories,
  fetchNuHikmahHaji,
  fetchNuHikmahUmrah,
  fetchNuProvinces,
  fetchNuRegencies,
  fetchNuTahlil,
  NU_AUDIO_OPTIONS,
  type NuCalendarEvent,
  type NuDoaCategory,
  type NuDoaReadingItem,
  type NuDoaSubCategory,
  type NuHikmahItem,
  type NuProvince,
  type NuRegency,
  type NuTahlilItem,
} from "../data/nuDataLoader";
import {
  CALC_METHOD_OPTIONS,
  DEFAULT_JEMBER_COORDS,
} from "../domain/prayerTimeCalculator";
import { htmlToParagraphs } from "../utils/safeHtml";

const hasArabicScript = (text: string) => /[\u0600-\u06FF]/.test(text);

const MONTH_NAMES_ID = [
  "Semua Bulan",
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
];

const DOA_GROUP_LABELS: Record<string, string> = {
  all: "Semua Kelompok",
  doa: "Doa Harian",
  wirid: "Wirid & Dzikir",
  maulid: "Maulid & Shalawat",
  spesial: "Amalan Khusus",
  "haji-dan-umrah": "Haji & Umrah",
};

export const IbadahScreen: React.FC<{ initialTab?: number }> = ({
  initialTab = 0,
}) => {
  const {
    theme,
    doaList,
    tasbihCount,
    tasbihTarget,
    incrementTasbih,
    resetTasbih,
    setTasbihTarget,
    tasbihSoundEnabled,
    setTasbihSoundEnabled,
    prayerSchedule,
    prayerMethod,
    setPrayerMethod,
    detectBrowserLocation,
    setCustomLocation,
    selectedAdzanId,
    setSelectedAdzanId,
    hijriDate,
    learningModules,
    completedModules,
    completeLearningModule,
  } = useUkhuwwah();

  const [activeTab, setActiveTab] = useState(initialTab);
  const [doaSubTab, setDoaSubTab] = useState<
    "tahlil" | "doa" | "direktori" | "hikmah" | "modul"
  >("tahlil");
  const [doaCategory, setDoaCategory] = useState("Semua");

  // NU Data states
  const [tahlilItems, setTahlilItems] = useState<NuTahlilItem[]>([]);
  const [tahlilShowTranslit, setTahlilShowTranslit] = useState(true);
  const [tahlilShowTranslation, setTahlilShowTranslation] = useState(true);

  const [doaCategories, setDoaCategories] = useState<NuDoaCategory[]>([]);
  const [doaSubCategories, setDoaSubCategories] = useState<NuDoaSubCategory[]>(
    []
  );
  const [doaContentsMap, setDoaContentsMap] = useState<
    Record<string, NuDoaReadingItem[]>
  >({});
  const [doaGroupFilter, setDoaGroupFilter] = useState<string>("all");
  const [selectedDoaCatId, setSelectedDoaCatId] = useState<number | null>(null);
  const [selectedDoaSubCatId, setSelectedDoaSubCatId] = useState<number | null>(
    null
  );
  const [doaSearch, setDoaSearch] = useState("");
  const [direktoriLimit, setDirektoriLimit] = useState(40);
  const [readerArabicSize, setReaderArabicSize] = useState(28);
  const [readerShowLatin, setReaderShowLatin] = useState(true);
  const [readerShowTranslation, setReaderShowTranslation] = useState(true);
  const [readerShowDesc, setReaderShowDesc] = useState(false);
  const [itemTasbihCounts, setItemTasbihCounts] = useState<
    Record<string, number>
  >({});

  const [hikmahHaji, setHikmahHaji] = useState<NuHikmahItem[]>([]);
  const [hikmahUmrah, setHikmahUmrah] = useState<NuHikmahItem[]>([]);
  const [hikmahMode, setHikmahMode] = useState<"haji" | "umrah">("haji");

  // Provinces & Regencies
  const [provinces, setProvinces] = useState<NuProvince[]>([]);
  const [regencies, setRegencies] = useState<NuRegency[]>([]);
  const [selectedProvinceId, setSelectedProvinceId] = useState<number>(35); // Jawa Timur
  const [regencySearch, setRegencySearch] = useState("");

  // Calendar events
  const [calendarEvents, setCalendarEvents] = useState<NuCalendarEvent[]>([]);
  const [calendarMonth, setCalendarMonth] = useState<number>(0);

  // Audio player ref for Adzan preview
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);

  // Zakat calculator state
  const [zakatType, setZakatType] = useState<"maal" | "fitrah">("maal");
  const [hartaTotal, setHartaTotal] = useState("100000000");
  const [hargaEmasGram, setHargaEmasGram] = useState("1500000");
  const [jiwaCount, setJiwaCount] = useState("4");
  const [hargaBerasKg, setHargaBerasKg] = useState("15000");

  // Quiz state per module
  const [selectedQuizAnswers, setSelectedQuizAnswers] = useState<
    Record<string, number>
  >({});

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    fetchNuTahlil().then(setTahlilItems).catch(() => {});
    fetchNuDoaCategories().then(setDoaCategories).catch(() => {});
    fetchNuDoaSubCategories().then(setDoaSubCategories).catch(() => {});
    fetchAllNuDoaContents().then(setDoaContentsMap).catch(() => {});
    fetchNuHikmahHaji().then(setHikmahHaji).catch(() => {});
    fetchNuHikmahUmrah().then(setHikmahUmrah).catch(() => {});
    fetchNuProvinces().then(setProvinces).catch(() => {});
    fetchNuRegencies().then(setRegencies).catch(() => {});
    fetchNuCalendarEvents().then(setCalendarEvents).catch(() => {});

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const handleTasbihFromItem = (itemKey: string, targetRepeat: number) => {
    const safeTarget = Math.max(1, targetRepeat || 1);
    setItemTasbihCounts((prev) => {
      const current = prev[itemKey] ?? 0;
      const next = current >= safeTarget ? 1 : current + 1;
      return { ...prev, [itemKey]: next };
    });
    if (tasbihTarget !== safeTarget) {
      setTasbihTarget(safeTarget);
    }
    incrementTasbih();
  };

  const togglePlayAudio = (optId: string, src: string) => {
    if (playingAudioId === optId && audioRef.current) {
      audioRef.current.pause();
      setPlayingAudioId(null);
      return;
    }
    if (audioRef.current) {
      audioRef.current.pause();
    }
    const audio = new Audio(src);
    audio.onended = () => setPlayingAudioId(null);
    audio.onerror = () => setPlayingAudioId(null);
    audioRef.current = audio;
    setSelectedAdzanId(optId);
    setPlayingAudioId(optId);
    void audio.play().catch(() => setPlayingAudioId(null));
  };

  const legacyDoaCategories = [
    "Semua",
    "Zikir Pagi",
    "Zikir Petang",
    "Doa Harian",
    "Setelah Salat",
    "Tahlil & Yasin",
  ];

  const filteredDoa = doaList.filter(
    (d) => doaCategory === "Semua" || d.category === doaCategory
  );

  const filteredNuDoaCats = useMemo(() => {
    return doaCategories.filter((c) =>
      doaGroupFilter === "all" ? true : c.group === doaGroupFilter
    );
  }, [doaCategories, doaGroupFilter]);

  const filteredNuDoaSubs = useMemo(() => {
    const q = doaSearch.trim().toLowerCase();
    return doaSubCategories.filter((sc) => {
      const matchCat = selectedDoaCatId ? sc.parent_id === selectedDoaCatId : true;
      const matchGroup =
        doaGroupFilter === "all"
          ? true
          : doaCategories.some(
              (c) => c.id === sc.parent_id && c.group === doaGroupFilter
            );
      const readingItems = doaContentsMap[String(sc.id)] ?? [];
      const matchQ =
        !q ||
        sc.name.toLowerCase().includes(q) ||
        sc.parent_name.toLowerCase().includes(q) ||
        (sc.description ?? "").toLowerCase().includes(q) ||
        readingItems.some((r) => r.title.toLowerCase().includes(q));
      return matchCat && matchGroup && matchQ;
    });
  }, [
    doaSubCategories,
    selectedDoaCatId,
    doaGroupFilter,
    doaCategories,
    doaContentsMap,
    doaSearch,
  ]);

  const selectedSubCatIndex = useMemo(
    () =>
      selectedDoaSubCatId === null
        ? -1
        : filteredNuDoaSubs.findIndex((s) => s.id === selectedDoaSubCatId),
    [filteredNuDoaSubs, selectedDoaSubCatId]
  );

  const selectedSubCat = useMemo(
    () =>
      selectedDoaSubCatId === null
        ? null
        : doaSubCategories.find((s) => s.id === selectedDoaSubCatId) ?? null,
    [doaSubCategories, selectedDoaSubCatId]
  );

  const selectedSubCatItems = useMemo(() => {
    if (!selectedSubCat) return [];
    return [...(doaContentsMap[String(selectedSubCat.id)] ?? [])].sort(
      (a, b) => a.order - b.order
    );
  }, [selectedSubCat, doaContentsMap]);

  const filteredRegencies = useMemo(() => {
    const q = regencySearch.trim().toLowerCase();
    if (q) {
      return regencies.filter((r) => r.name.toLowerCase().includes(q)).slice(0, 40);
    }
    return regencies.filter((r) => r.province_id === selectedProvinceId);
  }, [regencies, selectedProvinceId, regencySearch]);

  const filteredCalendarEvents = useMemo(() => {
    if (calendarMonth === 0) return calendarEvents.slice(0, 30);
    return calendarEvents.filter((ev) => ev.month === calendarMonth);
  }, [calendarEvents, calendarMonth]);

  // Zakat calculation
  const nisab85g = (Number(hargaEmasGram) || 0) * 85;
  const totalHartaNum = Number(hartaTotal) || 0;
  const wajibZakatMaal = totalHartaNum >= nisab85g && nisab85g > 0;
  const zakatMaalAmount = wajibZakatMaal
    ? Math.round(totalHartaNum * 0.025)
    : 0;

  const fitrahJiwa = Math.max(1, Number(jiwaCount) || 1);
  const fitrahBerasTotalKg = fitrahJiwa * 2.5;
  const fitrahMoneyTotal = Math.round(
    fitrahBerasTotalKg * (Number(hargaBerasKg) || 0)
  );

  const tabs = [
    { label: "Tahlil, Doa & Tasbih", icon: HandHeart },
    { label: "Salat, Adzan & Kiblat", icon: Compass },
    { label: "Hijriah & Zakat", icon: Calendar },
  ];

  return (
    <div className="space-y-4 pb-8">
      <div>
        <h1
          className="text-xl font-extrabold"
          style={{ color: theme.onBackground }}
        >
          Modul Ibadah & Amaliyah
        </h1>
        <p className="text-xs mt-0.5" style={{ color: theme.onSurfaceMuted }}>
          Tahlil lengkap 39 urutan, direktori doa & wirid, tasbih bersuara, jadwal salat 489 kota/kabupaten Indonesia, audio adzan, kalender, dan zakat.
        </p>
      </div>

      {/* Main Tabs */}
      <div className="grid grid-cols-3 gap-2">
        {tabs.map((t, idx) => {
          const Icon = t.icon;
          const active = activeTab === idx;
          return (
            <button
              key={t.label}
              onClick={() => setActiveTab(idx)}
              className="flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-2xl text-xs font-bold cursor-pointer"
              style={{
                backgroundColor: active ? theme.accent : theme.surface,
                color: active ? theme.onAccent : theme.onSurfaceMuted,
                border: `1px solid ${active ? theme.accent : theme.borderSubtle}`,
              }}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 0: DOA, TAHLIL & TASBIH */}
      {activeTab === 0 && (
        <div className="space-y-4">
          {/* Tasbih Digital Card */}
          <div
            className="rounded-3xl p-5 border backdrop-blur-lg text-center space-y-3"
            style={{
              background: `linear-gradient(145deg, ${theme.accentDark}E8, ${theme.accent}BF)`,
              borderColor: theme.highlight,
              boxShadow: theme.glassShadow,
              color: theme.onAccentDark,
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-white/85">
              <span className="font-bold">Tasbih Digital</span>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setTasbihSoundEnabled(!tasbihSoundEnabled)}
                  className="px-2 py-0.5 rounded-lg text-[11px] font-bold bg-white/15 hover:bg-white/25 flex items-center gap-1 cursor-pointer"
                  title="Suara klik & target tasbih"
                >
                  {tasbihSoundEnabled ? (
                    <Volume2 className="w-3.5 h-3.5" style={{ color: theme.highlight }} />
                  ) : (
                    <VolumeX className="w-3.5 h-3.5 text-white/70" />
                  )}
                  {tasbihSoundEnabled ? "Suara Aktif" : "Senyap"}
                </button>
                {[33, 99, 100].map((target) => (
                  <button
                    key={target}
                    onClick={() => setTasbihTarget(target)}
                    className="px-2 py-0.5 rounded-lg text-[11px] font-bold cursor-pointer"
                    style={{
                      backgroundColor:
                        tasbihTarget === target
                          ? theme.highlight
                          : "rgba(255,255,255,0.15)",
                      color:
                        tasbihTarget === target
                          ? theme.onHighlight
                          : theme.onAccentDark,
                    }}
                  >
                    {target}x
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={incrementTasbih}
              className="mx-auto w-36 h-36 rounded-full border-4 bg-white/10 hover:bg-white/15 active:scale-95 transition-transform flex flex-col items-center justify-center cursor-pointer shadow-lg"
              style={{ borderColor: theme.highlight }}
            >
              <span className="text-4xl font-extrabold">{tasbihCount}</span>
              <span className="text-xs text-white/80">/ {tasbihTarget}</span>
            </button>

            <div className="flex items-center justify-center gap-3">
              <button
                onClick={resetTasbih}
                className="px-3.5 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            </div>
          </div>

          {/* Sub-Tab Selector */}
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
            {[
              { id: "tahlil", label: `Tahlil Lengkap (${tahlilItems.length || 39})` },
              { id: "doa", label: "Doa & Wirid Pilihan" },
              { id: "direktori", label: `Direktori Doa & Maulid (${doaSubCategories.length || 496})` },
              { id: "hikmah", label: "Hikmah Haji & Umrah" },
              { id: "modul", label: `Modul Santri (${completedModules.length}/${learningModules.length})` },
            ].map((st) => {
              const active = doaSubTab === st.id;
              return (
                <button
                  key={st.id}
                  onClick={() => setDoaSubTab(st.id as typeof doaSubTab)}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold shrink-0 cursor-pointer"
                  style={{
                    backgroundColor: active ? theme.accent : theme.surface,
                    color: active ? theme.onAccent : theme.onSurfaceMuted,
                    border: `1px solid ${active ? theme.accent : theme.borderSubtle}`,
                  }}
                >
                  {st.label}
                </button>
              );
            })}
          </div>

          {/* SUB-TAB 1: TAHLIL LENGKAP (39 ITEMS VERBATIM) */}
          {doaSubTab === "tahlil" && (
            <div className="space-y-3">
              <div
                className="rounded-2xl p-3 border flex flex-wrap items-center justify-between gap-2"
                style={{
                  backgroundColor: theme.surface,
                  borderColor: theme.borderSubtle,
                }}
              >
                <span className="text-xs font-bold" style={{ color: theme.onSurface }}>
                  Susunan Bacaan Tahlil & Doa Arwah ({tahlilItems.length} Urutan)
                </span>
                <div className="flex gap-1.5">
                  <button
                    onClick={() => setTahlilShowTranslit((v) => !v)}
                    className="px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer"
                    style={{
                      backgroundColor: tahlilShowTranslit
                        ? theme.accent
                        : theme.surfaceElevated,
                      color: tahlilShowTranslit ? theme.onAccent : theme.onSurfaceMuted,
                      borderColor: theme.borderSubtle,
                    }}
                  >
                    Teks Latin
                  </button>
                  <button
                    onClick={() => setTahlilShowTranslation((v) => !v)}
                    className="px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer"
                    style={{
                      backgroundColor: tahlilShowTranslation
                        ? theme.accent
                        : theme.surfaceElevated,
                      color: tahlilShowTranslation ? theme.onAccent : theme.onSurfaceMuted,
                      borderColor: theme.borderSubtle,
                    }}
                  >
                    Terjemahan
                  </button>
                </div>
              </div>

              {tahlilItems.map((item) => {
                const arabicParas = htmlToParagraphs(item.text);
                const latinParas = htmlToParagraphs(item.transliteration);
                const transParas = htmlToParagraphs(item.translation_id);

                return (
                  <div
                    key={item.number}
                    className="nyantri-glass-reading rounded-3xl p-4 sm:p-5 border space-y-2.5"
                    style={{
                      backgroundColor: theme.surfaceReading,
                      borderColor: theme.glassBorder,
                      boxShadow: theme.glassShadow,
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className="px-2.5 py-1 rounded-xl text-xs font-bold"
                        style={{
                          backgroundColor: theme.surfaceElevated,
                          color: theme.emphasisText,
                        }}
                      >
                        Bacaan ke-{item.number}
                      </span>
                    </div>

                    <div className="space-y-2">
                      {arabicParas.map((p, i) => (
                        <p
                          key={i}
                          dir="rtl"
                          className="font-arabic text-[26px] sm:text-[28px] leading-[2.3] text-right"
                          style={{ color: theme.onSurface }}
                        >
                          {p}
                        </p>
                      ))}
                    </div>

                    {tahlilShowTranslit && latinParas.length > 0 && (
                      <div className="space-y-1">
                        {latinParas.map((p, i) => (
                          <p
                            key={i}
                            className="text-xs italic font-latin-inter leading-relaxed"
                            style={{ color: theme.emphasisText }}
                          >
                            {p}
                          </p>
                        ))}
                      </div>
                    )}

                    {tahlilShowTranslation && transParas.length > 0 && (
                      <div className="space-y-1">
                        {transParas.map((p, i) => (
                          <p
                            key={i}
                            className="text-xs sm:text-sm font-latin-inter leading-relaxed"
                            style={{ color: theme.onSurface }}
                          >
                            {p}
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* SUB-TAB 2: LEGACY DOA & WIRID PILIHAN */}
          {doaSubTab === "doa" && (
            <div className="space-y-3">
              <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
                {legacyDoaCategories.map((cat) => {
                  const active = doaCategory === cat;
                  return (
                    <button
                      key={cat}
                      onClick={() => setDoaCategory(cat)}
                      className="px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0 cursor-pointer"
                      style={{
                        backgroundColor: active ? theme.accent : theme.surface,
                        color: active ? theme.onAccent : theme.onSurfaceMuted,
                        border: `1px solid ${active ? theme.accent : theme.borderSubtle}`,
                      }}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>

              <div className="space-y-3">
                {filteredDoa.map((d) => {
                  const localCount = itemTasbihCounts[`legacy_${d.id}`] ?? 0;
                  return (
                    <div
                      key={d.id}
                      className="nyantri-glass-reading rounded-3xl p-4 border space-y-2.5"
                      style={{
                        backgroundColor: theme.surfaceReading,
                        borderColor: theme.glassBorder,
                        boxShadow: theme.glassShadow,
                      }}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-sm font-bold" style={{ color: theme.onSurface }}>
                          {d.title}
                        </h3>
                        <div className="flex items-center gap-2">
                          <span
                            className="text-[11px] font-semibold"
                            style={{ color: theme.emphasisText }}
                          >
                            {d.category} · {d.targetCount}x
                          </span>
                          <button
                            onClick={() =>
                              handleTasbihFromItem(`legacy_${d.id}`, d.targetCount)
                            }
                            className="px-2.5 py-1 rounded-xl text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                            style={{
                              backgroundColor: theme.accent,
                              color: theme.onAccent,
                            }}
                          >
                            <Plus className="w-3 h-3" />
                            Tasbih ({localCount}/{d.targetCount})
                          </button>
                        </div>
                      </div>
                      <p
                        dir="rtl"
                        className="font-arabic text-[26px] leading-[2.3] text-right"
                        style={{ color: theme.onSurface }}
                      >
                        {d.textArabic}
                      </p>
                      <p className="text-xs italic font-latin-inter" style={{ color: theme.emphasisText }}>
                        {d.textLatin}
                      </p>
                      <p className="text-xs leading-relaxed font-latin-inter" style={{ color: theme.onSurface }}>
                        "{d.translationId}"
                      </p>
                      <p className="text-[11px]" style={{ color: theme.onSurfaceMuted }}>
                        Sumber: {d.referenceSource}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* SUB-TAB 3: DIREKTORI DOA, WIRID, RATIB, ISTIGHOTSAH, MAULID & HAJI/UMRAH */}
          {doaSubTab === "direktori" && (
            <div className="space-y-3">
              {selectedSubCat ? (
                /* FULL READER VIEW */
                <div className="space-y-3">
                  {/* Top Navigation */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      onClick={() => setSelectedDoaSubCatId(null)}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-2xl border text-xs font-bold cursor-pointer"
                      style={{
                        backgroundColor: theme.surface,
                        borderColor: theme.borderSubtle,
                        color: theme.onSurface,
                      }}
                    >
                      <ArrowLeft className="w-4 h-4" />
                      Kembali ke Direktori ({filteredNuDoaSubs.length})
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        disabled={selectedSubCatIndex <= 0}
                        onClick={() => {
                          if (selectedSubCatIndex > 0) {
                            setSelectedDoaSubCatId(
                              filteredNuDoaSubs[selectedSubCatIndex - 1].id
                            );
                          }
                        }}
                        className="px-2.5 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1 disabled:opacity-40 cursor-pointer"
                        style={{
                          backgroundColor: theme.surface,
                          borderColor: theme.borderSubtle,
                          color: theme.onSurface,
                        }}
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                        Sebelumnya
                      </button>
                      <button
                        disabled={
                          selectedSubCatIndex < 0 ||
                          selectedSubCatIndex >= filteredNuDoaSubs.length - 1
                        }
                        onClick={() => {
                          if (
                            selectedSubCatIndex >= 0 &&
                            selectedSubCatIndex < filteredNuDoaSubs.length - 1
                          ) {
                            setSelectedDoaSubCatId(
                              filteredNuDoaSubs[selectedSubCatIndex + 1].id
                            );
                          }
                        }}
                        className="px-2.5 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1 disabled:opacity-40 cursor-pointer"
                        style={{
                          backgroundColor: theme.surface,
                          borderColor: theme.borderSubtle,
                          color: theme.onSurface,
                        }}
                      >
                        Berikutnya
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Header Info & Reader Controls */}
                  <div
                    className="nyantri-glass rounded-3xl p-4 sm:p-5 border space-y-3"
                    style={{
                      backgroundColor: theme.surface,
                      borderColor: theme.glassBorder,
                      boxShadow: theme.glassShadow,
                    }}
                  >
                    <div className="space-y-1">
                      <div
                        className="text-[11px] font-bold"
                        style={{ color: theme.emphasisText }}
                      >
                        {selectedSubCat.parent_name} · {selectedSubCatItems.length} Bacaan
                      </div>
                      <h2
                        className="text-lg sm:text-xl font-extrabold"
                        style={{ color: theme.onSurface }}
                      >
                        {selectedSubCat.name}
                      </h2>
                    </div>

                    {selectedSubCat.description && (
                      <div className="space-y-1">
                        <p
                          className={`text-xs whitespace-pre-line leading-relaxed ${
                            readerShowDesc ? "" : "line-clamp-3"
                          }`}
                          style={{ color: theme.onSurfaceMuted }}
                        >
                          {selectedSubCat.description}
                        </p>
                        {selectedSubCat.description.length > 160 && (
                          <button
                            onClick={() => setReaderShowDesc((v) => !v)}
                            className="text-[11px] font-bold cursor-pointer"
                            style={{ color: theme.emphasisText }}
                          >
                            {readerShowDesc
                              ? "Ringkas keterangan kitab"
                              : "Lihat keterangan kitab selengkapnya"}
                          </button>
                        )}
                      </div>
                    )}

                    <div
                      className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t"
                      style={{ borderColor: theme.borderSubtle }}
                    >
                      <div className="flex items-center gap-1.5">
                        <span
                          className="text-[11px] font-semibold"
                          style={{ color: theme.onSurfaceMuted }}
                        >
                          Ukuran Arab (LPMQ):
                        </span>
                        <button
                          onClick={() =>
                            setReaderArabicSize((s) => Math.max(20, s - 2))
                          }
                          className="p-1.5 rounded-lg border cursor-pointer"
                          style={{
                            backgroundColor: theme.surfaceElevated,
                            borderColor: theme.borderSubtle,
                            color: theme.onSurface,
                          }}
                          title="Perkecil huruf Arab"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span
                          className="text-xs font-bold min-w-[34px] text-center"
                          style={{ color: theme.onSurface }}
                        >
                          {readerArabicSize}px
                        </span>
                        <button
                          onClick={() =>
                            setReaderArabicSize((s) => Math.min(40, s + 2))
                          }
                          className="p-1.5 rounded-lg border cursor-pointer"
                          style={{
                            backgroundColor: theme.surfaceElevated,
                            borderColor: theme.borderSubtle,
                            color: theme.onSurface,
                          }}
                          title="Perbesar huruf Arab"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <div className="flex gap-1.5">
                        <button
                          onClick={() => setReaderShowLatin((v) => !v)}
                          className="px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer"
                          style={{
                            backgroundColor: readerShowLatin
                              ? theme.accent
                              : theme.surfaceElevated,
                            color: readerShowLatin
                              ? theme.onAccent
                              : theme.onSurfaceMuted,
                            borderColor: theme.borderSubtle,
                          }}
                        >
                          Teks Latin
                        </button>
                        <button
                          onClick={() => setReaderShowTranslation((v) => !v)}
                          className="px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer"
                          style={{
                            backgroundColor: readerShowTranslation
                              ? theme.accent
                              : theme.surfaceElevated,
                            color: readerShowTranslation
                              ? theme.onAccent
                              : theme.onSurfaceMuted,
                            borderColor: theme.borderSubtle,
                          }}
                        >
                          Terjemahan
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Sticky Mini Tasbih Bar inside Reader */}
                  <div
                    className="sticky top-2 z-20 rounded-2xl px-4 py-2.5 border flex flex-wrap items-center justify-between gap-2 shadow-sm"
                    style={{
                      backgroundColor: theme.accentDark,
                      borderColor: theme.highlight,
                      color: theme.onAccentDark,
                    }}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-xs font-bold opacity-90">
                        Tasbih Digital
                      </span>
                      <span
                        className="text-base font-extrabold"
                        style={{ color: theme.highlight }}
                      >
                        {tasbihCount} / {tasbihTarget}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={incrementTasbih}
                        className="px-3 py-1 rounded-xl text-xs font-extrabold cursor-pointer active:scale-95 transition-transform"
                        style={{
                          backgroundColor: theme.highlight,
                          color: theme.onHighlight,
                        }}
                      >
                        +1 Dzikir
                      </button>
                      <button
                        onClick={resetTasbih}
                        className="px-2.5 py-1 rounded-xl text-[11px] font-semibold bg-white/15 hover:bg-white/25 cursor-pointer"
                      >
                        Reset
                      </button>
                    </div>
                  </div>

                  {/* Reading Items */}
                  {selectedSubCatItems.length > 0 ? (
                    <div className="space-y-3">
                      {selectedSubCatItems.map((item, idx) => {
                        const itemKey = `${selectedSubCat.id}_${item.id}`;
                        const localCount = itemTasbihCounts[itemKey] ?? 0;
                        const completed = localCount >= item.repeatCount;
                        return (
                          <div
                            key={item.id}
                            className="nyantri-glass-reading rounded-3xl p-4 sm:p-5 border space-y-3"
                            style={{
                              backgroundColor: theme.surfaceReading,
                              borderColor: completed
                                ? theme.highlight
                                : theme.glassBorder,
                              boxShadow: theme.glassShadow,
                            }}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-2 min-w-0">
                                <span
                                  className="px-2 py-0.5 rounded-lg text-[11px] font-extrabold shrink-0"
                                  style={{
                                    backgroundColor: theme.surfaceElevated,
                                    color: theme.emphasisText,
                                  }}
                                >
                                  #{idx + 1}
                                </span>
                                <h3
                                  className="text-sm font-bold"
                                  style={{ color: theme.onSurface }}
                                >
                                  {item.title}
                                </h3>
                              </div>

                              <button
                                onClick={() =>
                                  handleTasbihFromItem(itemKey, item.repeatCount)
                                }
                                className="px-3 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1.5 shrink-0 cursor-pointer active:scale-95 transition-transform"
                                style={{
                                  backgroundColor: completed
                                    ? theme.success
                                    : theme.accent,
                                  color: completed
                                    ? theme.onAccentDark
                                    : theme.onAccent,
                                }}
                                title="Ketuk untuk menghitung dzikir & sinkron ke Tasbih Digital"
                              >
                                {completed ? (
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                ) : (
                                  <Plus className="w-3.5 h-3.5" />
                                )}
                                Hitung {localCount}/{item.repeatCount}x
                              </button>
                            </div>

                            <p
                              dir="rtl"
                              className="font-arabic text-right"
                              style={{
                                color: theme.onSurface,
                                fontSize: `${readerArabicSize}px`,
                                lineHeight: 2.35,
                              }}
                            >
                              {item.arabic}
                            </p>

                            {readerShowLatin && item.latin && (
                              <p
                                className="text-xs sm:text-sm italic font-latin-inter leading-relaxed"
                                style={{ color: theme.emphasisText }}
                              >
                                {item.latin}
                              </p>
                            )}

                            {readerShowTranslation && item.translation && (
                              <p
                                className="text-xs sm:text-sm font-latin-inter leading-relaxed pt-1 border-t"
                                style={{
                                  color: theme.onSurface,
                                  borderColor: theme.borderSubtle,
                                }}
                              >
                                {item.translation}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div
                      className="rounded-2xl p-5 border text-center text-xs"
                      style={{
                        backgroundColor: theme.surface,
                        borderColor: theme.borderSubtle,
                        color: theme.onSurfaceMuted,
                      }}
                    >
                      Memuat teks bacaan...
                    </div>
                  )}
                </div>
              ) : (
                /* DIRECTORY LIST VIEW */
                <div className="space-y-3">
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
                      value={doaSearch}
                      onChange={(e) => {
                        setDoaSearch(e.target.value);
                        setDirektoriLimit(40);
                      }}
                      placeholder="Cari doa, wirid, ratib, istighotsah, maulid, atau manasik..."
                      className="w-full bg-transparent text-sm outline-none"
                      style={{ color: theme.onSurface }}
                    />
                  </div>

                  <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
                    {Object.entries(DOA_GROUP_LABELS).map(([key, label]) => {
                      const active = doaGroupFilter === key;
                      return (
                        <button
                          key={key}
                          onClick={() => {
                            setDoaGroupFilter(key);
                            setSelectedDoaCatId(null);
                            setDirektoriLimit(40);
                          }}
                          className="px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0 cursor-pointer"
                          style={{
                            backgroundColor: active ? theme.accent : theme.surface,
                            color: active ? theme.onAccent : theme.onSurfaceMuted,
                            border: `1px solid ${active ? theme.accent : theme.borderSubtle}`,
                          }}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>

                  {filteredNuDoaCats.length > 0 && (
                    <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
                      <button
                        onClick={() => {
                          setSelectedDoaCatId(null);
                          setDirektoriLimit(40);
                        }}
                        className="px-2.5 py-1 rounded-lg text-[11px] font-bold shrink-0 cursor-pointer"
                        style={{
                          backgroundColor:
                            selectedDoaCatId === null
                              ? theme.accentDark
                              : theme.surfaceElevated,
                          color:
                            selectedDoaCatId === null
                              ? theme.onAccentDark
                              : theme.onSurface,
                        }}
                      >
                        Semua Kategori ({filteredNuDoaCats.length})
                      </button>
                      {filteredNuDoaCats.map((cat) => (
                        <button
                          key={cat.id}
                          onClick={() => {
                            setSelectedDoaCatId(
                              selectedDoaCatId === cat.id ? null : cat.id
                            );
                            setDirektoriLimit(60);
                          }}
                          className="px-2.5 py-1 rounded-lg text-[11px] font-semibold shrink-0 border cursor-pointer"
                          style={{
                            backgroundColor:
                              selectedDoaCatId === cat.id
                                ? theme.accentDark
                                : theme.surfaceElevated,
                            color:
                              selectedDoaCatId === cat.id
                                ? theme.onAccentDark
                                : theme.onSurface,
                            borderColor: theme.borderSubtle,
                          }}
                        >
                          {cat.name}
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {filteredNuDoaSubs.slice(0, direktoriLimit).map((sc) => {
                      const itemsCount =
                        doaContentsMap[String(sc.id)]?.length ?? 0;
                      return (
                        <button
                          key={sc.id}
                          onClick={() => {
                            setSelectedDoaSubCatId(sc.id);
                            setReaderShowDesc(false);
                          }}
                          className="nyantri-glass text-left rounded-2xl p-3.5 border space-y-1.5 hover:-translate-y-0.5 transition-transform cursor-pointer"
                          style={{
                            backgroundColor: theme.surface,
                            borderColor: theme.glassBorder,
                            boxShadow: theme.glassShadow,
                          }}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span
                              className="text-xs sm:text-sm font-extrabold"
                              style={{ color: theme.onSurface }}
                            >
                              {sc.name}
                            </span>
                            <ChevronRight
                              className="w-4 h-4 shrink-0 mt-0.5"
                              style={{ color: theme.accent }}
                            />
                          </div>
                          <div
                            className="text-[11px] font-semibold"
                            style={{ color: theme.emphasisText }}
                          >
                            {sc.parent_name} · {itemsCount} bacaan
                          </div>
                          {sc.description && (
                            <p
                              className="text-[11px] line-clamp-2 leading-relaxed"
                              style={{ color: theme.onSurfaceMuted }}
                            >
                              {sc.description}
                            </p>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {filteredNuDoaSubs.length > direktoriLimit && (
                    <div className="flex flex-col items-center gap-2.5 pt-2 pb-4">
                      <p
                        className="text-xs text-center"
                        style={{ color: theme.onSurfaceMuted }}
                      >
                        Menampilkan {Math.min(direktoriLimit, filteredNuDoaSubs.length)} dari{" "}
                        {filteredNuDoaSubs.length} amalan & doa.
                      </p>
                      <div className="flex flex-wrap items-center justify-center gap-2">
                        <button
                          onClick={() => setDirektoriLimit((n) => n + 60)}
                          className="px-4 py-2.5 rounded-xl text-xs font-bold cursor-pointer shadow-sm"
                          style={{
                            backgroundColor: theme.accent,
                            color: theme.onAccent,
                          }}
                        >
                          Tampilkan Lebih Banyak (+60)
                        </button>
                        <button
                          onClick={() =>
                            setDirektoriLimit(filteredNuDoaSubs.length)
                          }
                          className="px-4 py-2.5 rounded-xl text-xs font-bold border cursor-pointer"
                          style={{
                            backgroundColor: theme.surface,
                            borderColor: theme.borderSubtle,
                            color: theme.onSurface,
                          }}
                        >
                          Tampilkan Semua ({filteredNuDoaSubs.length})
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* SUB-TAB 4: HIKMAH HAJI & UMRAH */}
          {doaSubTab === "hikmah" && (
            <div className="space-y-3">
              <div className="flex gap-2">
                <button
                  onClick={() => setHikmahMode("haji")}
                  className="px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer"
                  style={{
                    backgroundColor:
                      hikmahMode === "haji" ? theme.accent : theme.surface,
                    color:
                      hikmahMode === "haji" ? theme.onAccent : theme.onSurfaceMuted,
                    border: `1px solid ${theme.borderSubtle}`,
                  }}
                >
                  Hikmah Haji ({hikmahHaji.length})
                </button>
                <button
                  onClick={() => setHikmahMode("umrah")}
                  className="px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer"
                  style={{
                    backgroundColor:
                      hikmahMode === "umrah" ? theme.accent : theme.surface,
                    color:
                      hikmahMode === "umrah" ? theme.onAccent : theme.onSurfaceMuted,
                    border: `1px solid ${theme.borderSubtle}`,
                  }}
                >
                  Hikmah Umrah ({hikmahUmrah.length})
                </button>
              </div>

              <div className="space-y-3">
                {(hikmahMode === "haji" ? hikmahHaji : hikmahUmrah).map((item) => (
                  <div
                    key={item.id}
                    className="nyantri-glass-reading rounded-3xl p-4 border space-y-2"
                    style={{
                      backgroundColor: theme.surfaceReading,
                      borderColor: theme.glassBorder,
                      boxShadow: theme.glassShadow,
                    }}
                  >
                    <h3
                      className="text-sm font-bold flex items-center gap-1.5"
                      style={{ color: theme.emphasisText }}
                    >
                      <BookMarked className="w-4 h-4 shrink-0" />
                      {item.title}
                    </h3>
                    <div className="space-y-2">
                      {htmlToParagraphs(item.content).map((p, idx) => {
                        const isAr = hasArabicScript(p);
                        return (
                          <p
                            key={idx}
                            dir={isAr ? "rtl" : undefined}
                            className={
                              isAr
                                ? "font-arabic text-xl sm:text-2xl leading-[2.3] text-right"
                                : "text-xs sm:text-sm leading-relaxed font-latin-inter"
                            }
                            style={{ color: theme.onSurface }}
                          >
                            {p}
                          </p>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SUB-TAB 5: MODUL BELAJAR SANTRI */}
          {doaSubTab === "modul" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {learningModules.map((mod) => {
                const done = completedModules.includes(mod.id);
                const chosen = selectedQuizAnswers[mod.id];
                return (
                  <div
                    key={mod.id}
                    className="nyantri-glass rounded-3xl p-4 border space-y-2.5"
                    style={{
                      backgroundColor: theme.surface,
                      borderColor: theme.glassBorder,
                      boxShadow: theme.glassShadow,
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className="px-2 py-0.5 rounded-lg text-[10px] font-bold"
                        style={{
                          backgroundColor: theme.surfaceElevated,
                          color: theme.emphasisText,
                        }}
                      >
                        {mod.track}
                      </span>
                      {done && (
                        <span
                          className="flex items-center gap-1 text-[11px] font-bold"
                          style={{ color: theme.success }}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Selesai
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm font-bold" style={{ color: theme.onSurface }}>
                      {mod.title}
                    </h3>
                    <p
                      className="text-xs whitespace-pre-line leading-relaxed"
                      style={{ color: theme.onSurfaceMuted }}
                    >
                      {mod.keyPoints}
                    </p>
                    <div
                      className="rounded-2xl p-3 border space-y-2"
                      style={{
                        backgroundColor: theme.surfaceElevated,
                        borderColor: theme.borderSubtle,
                      }}
                    >
                      <div className="text-xs font-bold" style={{ color: theme.onSurface }}>
                        Kuis: {mod.quizQuestion}
                      </div>
                      <div className="grid grid-cols-1 gap-1.5">
                        {mod.quizOptions.map((opt, idx) => {
                          const isPicked = chosen === idx;
                          const isCorrect = idx === mod.correctOptionIndex;
                          return (
                            <button
                              key={idx}
                              onClick={() => {
                                setSelectedQuizAnswers((p) => ({
                                  ...p,
                                  [mod.id]: idx,
                                }));
                                if (isCorrect) completeLearningModule(mod.id);
                              }}
                              className="text-left px-3 py-1.5 rounded-xl text-xs font-medium border cursor-pointer"
                              style={{
                                backgroundColor: isPicked
                                  ? isCorrect
                                    ? theme.success
                                    : theme.danger
                                  : theme.surface,
                                color: isPicked ? theme.onAccentDark : theme.onSurface,
                                borderColor: theme.borderSubtle,
                              }}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 1: SALAT, WILAYAH INDONESIA, AUDIO ADZAN & KIBLAT */}
      {activeTab === 1 && (
        <div className="space-y-4">
          <div
            className="nyantri-glass rounded-3xl p-4 sm:p-5 border space-y-3"
            style={{
              backgroundColor: theme.surface,
              borderColor: theme.glassBorder,
              boxShadow: theme.glassShadow,
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold" style={{ color: theme.onSurface }}>
                  Jadwal Salat • {prayerSchedule.locationName} ({prayerSchedule.timezoneLabel ?? "WIB"})
                </h2>
                <p className="text-xs" style={{ color: theme.onSurfaceMuted }}>
                  Metode: {prayerSchedule.methodLabel} • Berikutnya:{" "}
                  {prayerSchedule.nextPrayerName} ({prayerSchedule.nextPrayerTime})
                </p>
              </div>
              <div className="flex gap-1.5">
                <button
                  onClick={detectBrowserLocation}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer"
                  style={{ backgroundColor: theme.accent, color: theme.onAccent }}
                >
                  <LocateFixed className="w-3.5 h-3.5" />
                  GPS
                </button>
                <button
                  onClick={() =>
                    setCustomLocation(
                      DEFAULT_JEMBER_COORDS.latitude,
                      DEFAULT_JEMBER_COORDS.longitude,
                      DEFAULT_JEMBER_COORDS.label,
                      7
                    )
                  }
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer"
                  style={{
                    backgroundColor: theme.surfaceElevated,
                    borderColor: theme.borderSubtle,
                    color: theme.onSurface,
                  }}
                >
                  Jember
                </button>
              </div>
            </div>

            {/* Region Selector (34 Provinces & 489 Regencies/Cities) */}
            {provinces.length > 0 && regencies.length > 0 && (
              <div
                className="rounded-2xl p-3 border space-y-2"
                style={{
                  backgroundColor: theme.surfaceElevated,
                  borderColor: theme.borderSubtle,
                }}
              >
                <div className="text-[11px] font-bold" style={{ color: theme.emphasisText }}>
                  Pilih Wilayah Indonesia (34 Provinsi • {regencies.length} Kab/Kota)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    value={regencySearch}
                    onChange={(e) => setRegencySearch(e.target.value)}
                    placeholder="Cari nama kab/kota..."
                    className="px-3 py-2 rounded-xl border text-xs outline-none"
                    style={{
                      backgroundColor: theme.surface,
                      borderColor: theme.borderSubtle,
                      color: theme.onSurface,
                    }}
                  />
                  <select
                    value={selectedProvinceId}
                    onChange={(e) => {
                      setSelectedProvinceId(Number(e.target.value));
                      setRegencySearch("");
                    }}
                    className="px-3 py-2 rounded-xl border text-xs font-semibold outline-none"
                    style={{
                      backgroundColor: theme.surface,
                      borderColor: theme.borderSubtle,
                      color: theme.onSurface,
                    }}
                  >
                    {provinces.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                  <select
                    value=""
                    onChange={(e) => {
                      const reg = regencies.find(
                        (r) => r.id === Number(e.target.value)
                      );
                      if (reg) {
                        const provName =
                          provinces.find((p) => p.id === reg.province_id)?.name ??
                          "";
                        setCustomLocation(
                          reg.latitude,
                          reg.longitude,
                          `${reg.name}${provName ? `, ${provName}` : ""}`,
                          reg.utc
                        );
                      }
                    }}
                    className="px-3 py-2 rounded-xl border text-xs font-semibold outline-none"
                    style={{
                      backgroundColor: theme.surface,
                      borderColor: theme.borderSubtle,
                      color: theme.onSurface,
                    }}
                  >
                    <option value="">Pilih Kab/Kota ({filteredRegencies.length})...</option>
                    {filteredRegencies.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name} ({r.timezone})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            <select
              value={prayerMethod}
              onChange={(e) =>
                setPrayerMethod(e.target.value as typeof prayerMethod)
              }
              className="w-full px-3 py-2 rounded-xl border text-xs font-semibold outline-none"
              style={{
                backgroundColor: theme.surfaceElevated,
                borderColor: theme.borderSubtle,
                color: theme.onSurface,
              }}
            >
              {CALC_METHOD_OPTIONS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { label: "Imsak", time: prayerSchedule.imsak },
                { label: "Subuh", time: prayerSchedule.fajr },
                { label: "Terbit", time: prayerSchedule.sunrise },
                { label: "Zuhur", time: prayerSchedule.dhuhr },
                { label: "Asar", time: prayerSchedule.asr },
                { label: "Magrib", time: prayerSchedule.maghrib },
                { label: "Isya", time: prayerSchedule.isha },
              ].map((p) => {
                const isNext = prayerSchedule.nextPrayerName === p.label;
                return (
                  <div
                    key={p.label}
                    className="relative p-3 rounded-2xl border text-center"
                    style={{
                      backgroundColor: isNext
                        ? theme.highlight
                        : theme.surfaceElevated,
                      borderColor: isNext ? theme.highlight : theme.glassBorder,
                      color: isNext ? theme.onHighlight : theme.onSurface,
                    }}
                  >
                    {isNext && (
                      <span
                        className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full border"
                        style={{ backgroundColor: theme.accentDark, borderColor: theme.highlight }}
                      />
                    )}
                    <div className="text-xs opacity-85">{p.label}</div>
                    <div className="text-lg font-extrabold mt-0.5">
                      {p.time}{" "}
                      <span className="text-[10px] font-semibold opacity-75">
                        {prayerSchedule.timezoneLabel ?? "WIB"}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Audio Pengingat Adzan, Tarhim & Bedug */}
          <div
            className="nyantri-glass rounded-3xl p-4 sm:p-5 border space-y-3"
            style={{
              backgroundColor: theme.surface,
              borderColor: theme.glassBorder,
              boxShadow: theme.glassShadow,
            }}
          >
            <div>
              <h3 className="text-base font-bold" style={{ color: theme.onSurface }}>
                Audio Adzan, Tarhim & Penanda Waktu Salat
              </h3>
              <p className="text-xs" style={{ color: theme.onSurfaceMuted }}>
                Pilih dan dengarkan koleksi adzan muadzin Nusantara, tarhim imsakiyah, bedug, serta kentongan masjid.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {NU_AUDIO_OPTIONS.map((opt) => {
                const isPlaying = playingAudioId === opt.id;
                const isSelected = selectedAdzanId === opt.id;
                return (
                  <div
                    key={opt.id}
                    className="flex items-center justify-between gap-2 p-3 rounded-2xl border"
                    style={{
                      backgroundColor: isSelected
                        ? `${theme.accent}15`
                        : theme.surfaceElevated,
                      borderColor: isSelected ? theme.accent : theme.borderSubtle,
                    }}
                  >
                    <div className="min-w-0">
                      <div
                        className="text-xs font-bold truncate"
                        style={{ color: theme.onSurface }}
                      >
                        {opt.label}
                      </div>
                      <div
                        className="text-[10px]"
                        style={{ color: theme.onSurfaceMuted }}
                      >
                        {opt.category}
                      </div>
                    </div>
                    <button
                      onClick={() => togglePlayAudio(opt.id, opt.src)}
                      className="p-2 rounded-xl shrink-0 cursor-pointer"
                      style={{
                        backgroundColor: isPlaying
                          ? theme.danger
                          : theme.accent,
                        color: theme.onAccentDark,
                      }}
                      title={isPlaying ? "Hentikan" : "Putar Audio"}
                    >
                      {isPlaying ? (
                        <Pause className="w-3.5 h-3.5" />
                      ) : (
                        <Play className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Qibla Compass */}
          <div
            className="nyantri-glass rounded-3xl p-5 border text-center space-y-3"
            style={{
              backgroundColor: theme.surface,
              borderColor: theme.glassBorder,
              boxShadow: theme.glassShadow,
            }}
          >
            <h3 className="text-base font-bold" style={{ color: theme.onSurface }}>
              Arah Kiblat Presisi
            </h3>
            <div
              className="relative mx-auto w-44 h-44 rounded-full border-4 flex items-center justify-center"
              style={{
                borderColor: theme.borderSubtle,
                backgroundColor: theme.surfaceElevated,
              }}
            >
              <span
                className="absolute top-2 text-[11px] font-bold"
                style={{ color: theme.onSurfaceMuted }}
              >
                U
              </span>
              <span
                className="absolute bottom-2 text-[11px] font-bold"
                style={{ color: theme.onSurfaceMuted }}
              >
                S
              </span>
              <span
                className="absolute left-2.5 text-[11px] font-bold"
                style={{ color: theme.onSurfaceMuted }}
              >
                B
              </span>
              <span
                className="absolute right-2.5 text-[11px] font-bold"
                style={{ color: theme.onSurfaceMuted }}
              >
                T
              </span>
              <div
                className="w-1 h-32 relative flex flex-col items-center"
                style={{
                  transform: `rotate(${prayerSchedule.qiblaDirectionDegrees}deg)`,
                }}
              >
                <div
                  className="w-0 h-0 border-l-8 border-r-8 border-b-[28px] border-l-transparent border-r-transparent"
                  style={{ borderBottomColor: theme.accent }}
                />
                <div
                  className="w-1.5 flex-1 rounded-b-full"
                  style={{ backgroundColor: theme.highlight }}
                />
              </div>
              <div
                className="absolute w-4 h-4 rounded-full border-2"
                style={{
                  backgroundColor: theme.accentDark,
                  borderColor: theme.highlight,
                }}
              />
            </div>
            <p className="text-sm font-bold" style={{ color: theme.emphasisText }}>
              {prayerSchedule.qiblaDirectionDegrees.toFixed(1)}° dari Utara Searah Jarum Jam (Menuju Ka'bah)
            </p>
          </div>
        </div>
      )}

      {/* TAB 2: HIJRIAH & ZAKAT */}
      {activeTab === 2 && (
        <div className="space-y-4">
          {/* Zakat Calculator */}
          <div
            className="nyantri-glass rounded-3xl p-4 sm:p-5 border space-y-3"
            style={{
              backgroundColor: theme.surface,
              borderColor: theme.glassBorder,
              boxShadow: theme.glassShadow,
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <h2
                className="text-base font-bold flex items-center gap-2"
                style={{ color: theme.onSurface }}
              >
                <Calculator className="w-4 h-4" style={{ color: theme.accent }} />
                Kalkulator Zakat (Maal & Fitrah)
              </h2>
              <div className="flex gap-1">
                {(["maal", "fitrah"] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setZakatType(t)}
                    className="px-3 py-1 rounded-xl text-xs font-bold cursor-pointer"
                    style={{
                      backgroundColor:
                        zakatType === t ? theme.accent : theme.surfaceElevated,
                      color:
                        zakatType === t ? theme.onAccent : theme.onSurfaceMuted,
                    }}
                  >
                    {t === "maal" ? "Zakat Maal" : "Zakat Fitrah"}
                  </button>
                ))}
              </div>
            </div>

            {zakatType === "maal" ? (
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label
                      className="text-xs font-semibold block mb-1"
                      style={{ color: theme.onSurfaceMuted }}
                    >
                      Total Harta Bersih (Rp)
                    </label>
                    <input
                      type="number"
                      value={hartaTotal}
                      onChange={(e) => setHartaTotal(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border text-sm outline-none"
                      style={{
                        backgroundColor: theme.surfaceElevated,
                        borderColor: theme.borderSubtle,
                        color: theme.onSurface,
                      }}
                    />
                  </div>
                  <div>
                    <label
                      className="text-xs font-semibold block mb-1"
                      style={{ color: theme.onSurfaceMuted }}
                    >
                      Harga Emas per Gram (Rp)
                    </label>
                    <input
                      type="number"
                      value={hargaEmasGram}
                      onChange={(e) => setHargaEmasGram(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border text-sm outline-none"
                      style={{
                        backgroundColor: theme.surfaceElevated,
                        borderColor: theme.borderSubtle,
                        color: theme.onSurface,
                      }}
                    />
                  </div>
                </div>
                <div
                  className="rounded-2xl p-4 border space-y-1"
                  style={{
                    backgroundColor: theme.surfaceElevated,
                    borderColor: theme.borderSubtle,
                  }}
                >
                  <div className="text-xs" style={{ color: theme.onSurfaceMuted }}>
                    Nisab (85 gram emas): Rp {nisab85g.toLocaleString("id-ID")}
                  </div>
                  <div
                    className="text-base font-extrabold"
                    style={{ color: theme.emphasisText }}
                  >
                    {wajibZakatMaal
                      ? `Zakat Maal (2,5%): Rp ${zakatMaalAmount.toLocaleString("id-ID")}`
                      : "Belum mencapai nisab (belum wajib zakat maal)"}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label
                      className="text-xs font-semibold block mb-1"
                      style={{ color: theme.onSurfaceMuted }}
                    >
                      Jumlah Jiwa
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={jiwaCount}
                      onChange={(e) => setJiwaCount(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border text-sm outline-none"
                      style={{
                        backgroundColor: theme.surfaceElevated,
                        borderColor: theme.borderSubtle,
                        color: theme.onSurface,
                      }}
                    />
                  </div>
                  <div>
                    <label
                      className="text-xs font-semibold block mb-1"
                      style={{ color: theme.onSurfaceMuted }}
                    >
                      Harga Beras per Kg (Rp)
                    </label>
                    <input
                      type="number"
                      value={hargaBerasKg}
                      onChange={(e) => setHargaBerasKg(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border text-sm outline-none"
                      style={{
                        backgroundColor: theme.surfaceElevated,
                        borderColor: theme.borderSubtle,
                        color: theme.onSurface,
                      }}
                    />
                  </div>
                </div>
                <div
                  className="rounded-2xl p-4 border space-y-1"
                  style={{
                    backgroundColor: theme.surfaceElevated,
                    borderColor: theme.borderSubtle,
                  }}
                >
                  <div className="text-xs" style={{ color: theme.onSurfaceMuted }}>
                    Kadar Beras (2,5 kg / jiwa): {fitrahBerasTotalKg} kg beras
                  </div>
                  <div
                    className="text-base font-extrabold"
                    style={{ color: theme.emphasisText }}
                  >
                    Nominal Zakat Fitrah: Rp {fitrahMoneyTotal.toLocaleString("id-ID")}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Hijri Calendar Events */}
          <div
            className="nyantri-glass rounded-3xl p-4 sm:p-5 border space-y-3"
            style={{
              backgroundColor: theme.surface,
              borderColor: theme.glassBorder,
              boxShadow: theme.glassShadow,
            }}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold" style={{ color: theme.onSurface }}>
                Kalender Hijriah & Hari Besar Pesantren
              </h2>
              <span
                className="px-2.5 py-1 rounded-xl text-xs font-bold"
                style={{
                  backgroundColor: theme.accent,
                  color: theme.onAccent,
                }}
              >
                {hijriDate.formattedDate}
              </span>
            </div>
            <div className="space-y-2">
              {hijriDate.upcomingEvents.map((ev) => (
                <div
                  key={ev.title}
                  className="p-3 rounded-2xl border flex items-start justify-between gap-3"
                  style={{
                    backgroundColor: theme.surfaceElevated,
                    borderColor: theme.borderSubtle,
                  }}
                >
                  <div>
                    <div className="text-sm font-bold" style={{ color: theme.onSurface }}>
                      {ev.title}
                    </div>
                    <div className="text-xs mt-0.5" style={{ color: theme.onSurfaceMuted }}>
                      {ev.description}
                    </div>
                  </div>
                  <span
                    className="shrink-0 text-[11px] font-bold"
                    style={{ color: theme.emphasisText }}
                  >
                    {ev.hijriDateLabel}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* 116 Kalender Peringatan Hari Besar Islam & Ulama */}
          {calendarEvents.length > 0 && (
            <div
              className="nyantri-glass rounded-3xl p-4 sm:p-5 border space-y-3"
              style={{
                backgroundColor: theme.surface,
                borderColor: theme.glassBorder,
                boxShadow: theme.glassShadow,
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold" style={{ color: theme.onSurface }}>
                  Kalender Peringatan Ulama & Nusantara ({calendarEvents.length})
                </h2>
                <select
                  value={calendarMonth}
                  onChange={(e) => setCalendarMonth(Number(e.target.value))}
                  className="px-3 py-1.5 rounded-xl border text-xs font-semibold outline-none"
                  style={{
                    backgroundColor: theme.surfaceElevated,
                    borderColor: theme.borderSubtle,
                    color: theme.onSurface,
                  }}
                >
                  {MONTH_NAMES_ID.map((mName, idx) => (
                    <option key={mName} value={idx}>
                      {mName}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {filteredCalendarEvents.map((ev, i) => (
                  <div
                    key={`${ev.title}_${i}`}
                    className="p-3 rounded-2xl border flex items-start justify-between gap-2"
                    style={{
                      backgroundColor: theme.surfaceElevated,
                      borderColor: theme.borderSubtle,
                    }}
                  >
                    <div className="text-xs font-semibold" style={{ color: theme.onSurface }}>
                      {ev.title}
                    </div>
                    <span
                      className="shrink-0 text-[10px] font-bold px-2 py-0.5 rounded"
                      style={{
                        backgroundColor: theme.surface,
                        color: theme.emphasisText,
                      }}
                    >
                      {ev.day} {MONTH_NAMES_ID[ev.month] ?? `Bln ${ev.month}`}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
