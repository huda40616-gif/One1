import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  BookOpenCheck,
  Compass,
  HelpCircle,
  Landmark,
  MapPin,
  Search,
  Sparkles,
} from "lucide-react";
import { useUkhuwwah } from "../context/UkhuwwahContext";
import {
  fetchNuEncyclopediaCategories,
  fetchNuEncyclopedias,
  fetchNuFaqs,
  fetchNuKalamList,
  fetchNuTutorialArticles,
  fetchNuTutorialCategories,
  fetchNuTutorials,
  fetchNuZiarahDetails,
  fetchNuZiarahList,
  type NuEncyclopediaCategory,
  type NuEncyclopediaItem,
  type NuFaqItem,
  type NuKalamItem,
  type NuTutorialArticle,
  type NuTutorialCategory,
  type NuTutorialItem,
  type NuZiarahDetail,
  type NuZiarahItem,
} from "../data/nuDataLoader";
import { htmlToParagraphs } from "../utils/safeHtml";

const hasArabicScript = (text: string) => /[\u0600-\u06FF]/.test(text);

interface ArabicKalamEntry {
  id: string;
  scholar: string;
  kitab: string;
  arabic: string;
  latin: string;
  translation: string;
}

const KALAM_ULAMA_ARABIC: ArabicKalamEntry[] = [
  {
    id: "kalam_1",
    scholar: "Imam Muhammad bin Idris Asy-Syafi'i",
    kitab: "Diwan Al-Imam Asy-Syafi'i",
    arabic: "اَلْعِلْمُ صَيْدٌ وَالْكِتَابَةُ قَيْدُهُ، قَيِّدْ صُيُوْدَكَ بِالْحِبَالِ الْوَاثِقَةِ",
    latin: "Al-‘ilmu shaidun wal-kitâbatu qaiduhu, qayyid shuyûdaka bil-ḫibâlil-wâtsiqah.",
    translation:
      "Ilmu itu ibarat buruan dan tulisan adalah pengikatnya; ikatlah buruanmu dengan tali-tali catatan yang kuat.",
  },
  {
    id: "kalam_2",
    scholar: "Syekh Ibnu ‘Atha’illah As-Sakandari",
    kitab: "Al-Hikam",
    arabic: "مِنْ عَلَامَةِ الِاعْتِمَادِ عَلَى الْعَمَلِ نُقْصَانُ الرَّجَاءِ عِنْدَ وُجُوْدِ الزَّلَلِ",
    latin: "Min ‘alâmatil-i‘timâdi ‘alal-‘amali nuqshânur-rajâ’i ‘inda wujûdiz-zalal.",
    translation:
      "Di antara tanda seseorang bersandar kepada amalnya (bukan kepada rahmat Allah) adalah berkurangnya rasa harap kepada-Nya ketika tergelincir dalam kesalahan.",
  },
  {
    id: "kalam_3",
    scholar: "Hujjatul Islam Imam Al-Ghazali",
    kitab: "Ihya’ ‘Ulumiddin",
    arabic: "اَلْعِلْمُ بِلَا عَمَلٍ جُنُوْنٌ وَالْعَمَلُ بِلَا عِلْمٍ لَا يَكُوْنُ",
    latin: "Al-‘ilmu bilâ ‘amalin junûnun wal-‘amalu bilâ ‘ilmin lâ yakûn.",
    translation:
      "Ilmu tanpa pengamalan adalah kesia-siaan (kegilaan), sedangkan amal tanpa ilmu tidak akan sah dan diterima.",
  },
  {
    id: "kalam_4",
    scholar: "Hadratussyaikh KH. M. Hasyim Asy'ari",
    kitab: "Adabul ‘Alim wal-Muta‘allim",
    arabic: "أَلَا إِنَّ التَّوَاضُعَ يَرْفَعُ الْإِنْسَانَ وَالْكِبْرَ يَضَعُهُ، وَخَيْرُ النَّاسِ أَنْفَعُهُمْ لِلنَّاسِ",
    latin: "Alâ innat-tawâdlu‘a yarfa‘ul-insâna wal-kibra yadla‘uhu, wa khairun-nâsi anfa‘uhum lin-nâs.",
    translation:
      "Ketahuilah bahwa kerendahan hati mengangkat derajat manusia sedangkan kesombongan merendahkannya; dan sebaik-baik manusia adalah yang paling bermanfaat bagi sesama.",
  },
  {
    id: "kalam_5",
    scholar: "Sayyidina ‘Ali bin Abi Thalib KW",
    kitab: "Nahjul Balaghah / Maqalah Hikmah",
    arabic: "مَا أَضْمَرَ أَحَدٌ شَيْئًا إِلَّا ظَهَرَ فِيْ فَلَتَاتِ لِسَانِهِ وَصَفَحَاتِ وَجْهِهِ",
    latin: "Mâ adlmara aḫadun syai’an illâ dhahara fî falatâti lisânihi wa shafaḫâti wajhih.",
    translation:
      "Tiada seorang pun menyimpan sesuatu di dalam hatinya melainkan akan tampak melalui ketergelinciran lisannya dan raut wajahnya.",
  },
  {
    id: "kalam_6",
    scholar: "Imam ‘Abdullah bin ‘Alawi Al-Haddad",
    kitab: "An-Nasha’ih Ad-Diniyyah",
    arabic: "لَا تَسْتَقِلَّ مِنَ الدُّعَاءِ شَيْئًا فَإِنَّ الَّذِيْ بِيَدِهِ الْخَزَائِنُ لَا يَتَعَاظَمُهُ شَيْءٌ",
    latin: "Lâ tastaqilla minad-du‘â’i syai’an fa’innalladzî biyadihil-khazâ’inu lâ yata‘âdhamuhu syai’.",
    translation:
      "Jangan pernah meremehkan doa sekecil apa pun, karena Zat yang di tangan-Nya perbendaharaan langit dan bumi tidak pernah merasa berat mengabulkan sesuatu.",
  },
];

export const KhazanahScreen: React.FC<{ initialTab?: number }> = ({
  initialTab = 0,
}) => {
  const { theme, goBack } = useUkhuwwah();
  const [activeTab, setActiveTab] = useState(initialTab);
  const [search, setSearch] = useState("");

  // Ziarah state
  const [ziarahList, setZiarahList] = useState<NuZiarahItem[]>([]);
  const [ziarahDetails, setZiarahDetails] = useState<
    Record<string, NuZiarahDetail>
  >({});
  const [selectedZiarahId, setSelectedZiarahId] = useState<number | null>(null);

  // Encyclopedia state
  const [encCats, setEncCats] = useState<NuEncyclopediaCategory[]>([]);
  const [encItems, setEncItems] = useState<NuEncyclopediaItem[]>([]);
  const [selectedEncCatId, setSelectedEncCatId] = useState<number>(0);
  const [selectedEncItem, setSelectedEncItem] =
    useState<NuEncyclopediaItem | null>(null);

  // Tutorials & FAQ state
  const [tutCats, setTutCats] = useState<NuTutorialCategory[]>([]);
  const [tutMap, setTutMap] = useState<Record<string, NuTutorialItem>>({});
  const [tutArticles, setTutArticles] = useState<
    Record<string, NuTutorialArticle>
  >({});
  const [selectedTutArticle, setSelectedTutArticle] =
    useState<NuTutorialArticle | null>(null);
  const [faqs, setFaqs] = useState<NuFaqItem[]>([]);
  const [openFaqId, setOpenFaqId] = useState<number | null>(null);

  // Kalam state
  const [kalamList, setKalamList] = useState<NuKalamItem[]>([]);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    fetchNuZiarahList().then(setZiarahList).catch(() => {});
    fetchNuZiarahDetails().then(setZiarahDetails).catch(() => {});
    fetchNuEncyclopediaCategories().then(setEncCats).catch(() => {});
    fetchNuEncyclopedias().then(setEncItems).catch(() => {});
    fetchNuTutorialCategories().then(setTutCats).catch(() => {});
    fetchNuTutorials().then(setTutMap).catch(() => {});
    fetchNuTutorialArticles().then(setTutArticles).catch(() => {});
    fetchNuFaqs().then(setFaqs).catch(() => {});
    fetchNuKalamList().then(setKalamList).catch(() => {});
  }, []);

  const filteredZiarah = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ziarahList.filter((z) => {
      if (!q) return true;
      return (
        z.name.toLowerCase().includes(q) ||
        (z.city?.name ?? "").toLowerCase().includes(q) ||
        (z.category?.name ?? "").toLowerCase().includes(q)
      );
    });
  }, [ziarahList, search]);

  const filteredEnc = useMemo(() => {
    const q = search.trim().toLowerCase();
    return encItems.filter((item) => {
      const matchCat =
        selectedEncCatId === 0 || item.category?.id === selectedEncCatId;
      const matchQ =
        !q ||
        item.title.toLowerCase().includes(q) ||
        (item.category?.name ?? "").toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [encItems, selectedEncCatId, search]);

  const tutorialList = useMemo(() => {
    const q = search.trim().toLowerCase();
    return Object.values(tutMap).filter((t) => {
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        (t.category?.name ?? "").toLowerCase().includes(q)
      );
    });
  }, [tutMap, search]);

  const filteredFaqs = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return faqs;
    return faqs.filter((f) => f.title.toLowerCase().includes(q));
  }, [faqs, search]);

  const tabs = [
    { label: `Ziarah Wali (${ziarahList.length || 276})`, icon: Landmark },
    { label: `Ensiklopedia (${encItems.length || 513})`, icon: BookOpenCheck },
    { label: "Panduan & FAQ", icon: HelpCircle },
    { label: `Kalam Hikmah (${kalamList.length || 50})`, icon: Sparkles },
  ];

  // Detail modal views
  if (selectedZiarahId !== null) {
    const detail = ziarahDetails[String(selectedZiarahId)];
    const summary = ziarahList.find((z) => z.id === selectedZiarahId);
    const bioParas = htmlToParagraphs(detail?.bio);
    return (
      <div className="space-y-4 pb-8">
        <button
          onClick={() => setSelectedZiarahId(null)}
          className="flex items-center gap-1.5 px-3 py-2 rounded-2xl border text-xs font-bold cursor-pointer"
          style={{
            backgroundColor: theme.surface,
            borderColor: theme.borderSubtle,
            color: theme.onSurface,
          }}
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Direktori Ziarah
        </button>

        <div
          className="nyantri-glass-reading rounded-3xl p-5 border space-y-3"
          style={{
            backgroundColor: theme.surfaceReading,
            borderColor: theme.glassBorder,
            boxShadow: theme.glassShadow,
          }}
        >
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2
                className="text-xl font-extrabold"
                style={{ color: theme.onSurface }}
              >
                {detail?.name ?? summary?.name ?? "Tokoh Ziarah"}
              </h2>
              {detail?.alias && (
                <p className="text-xs italic" style={{ color: theme.emphasisText }}>
                  {detail.alias}
                </p>
              )}
            </div>
            {(detail?.category?.name || summary?.category?.name) && (
              <span
                className="px-2.5 py-1 rounded-xl text-xs font-bold"
                style={{
                  backgroundColor: theme.surfaceElevated,
                  color: theme.emphasisText,
                }}
              >
                {detail?.category?.name ?? summary?.category?.name}
              </span>
            )}
          </div>

          {(detail?.address || detail?.city?.name) && (
            <div
              className="flex items-start gap-2 text-xs p-3 rounded-2xl border"
              style={{
                backgroundColor: theme.surfaceElevated,
                borderColor: theme.borderSubtle,
                color: theme.onSurfaceMuted,
              }}
            >
              <MapPin className="w-4 h-4 shrink-0 mt-0.5" style={{ color: theme.accent }} />
              <div>
                <div className="font-bold" style={{ color: theme.onSurface }}>
                  {detail?.city?.name ?? summary?.city?.name}
                </div>
                {detail?.address && <div>{detail.address}</div>}
                {detail?.latitude && detail?.longitude && (
                  <div className="text-[11px] mt-0.5">
                    Koordinat: {detail.latitude}, {detail.longitude}
                  </div>
                )}
              </div>
            </div>
          )}

          {bioParas.length > 0 ? (
            <div className="space-y-2.5">
              {bioParas.map((p, idx) => {
                const isAr = hasArabicScript(p);
                return (
                  <p
                    key={idx}
                    dir={isAr ? "rtl" : undefined}
                    className={
                      isAr
                        ? "font-arabic text-xl sm:text-2xl leading-[2.35] text-right"
                        : "text-sm leading-relaxed font-latin-inter"
                    }
                    style={{ color: theme.onSurface }}
                  >
                    {p}
                  </p>
                );
              })}
            </div>
          ) : (
            <p className="text-xs" style={{ color: theme.onSurfaceMuted }}>
              Biografi rinci lokasi ziarah ini belum tersedia secara offline.
            </p>
          )}
        </div>
      </div>
    );
  }

  if (selectedEncItem) {
    const paras = htmlToParagraphs(selectedEncItem.content);
    return (
      <div className="space-y-4 pb-8">
        <button
          onClick={() => setSelectedEncItem(null)}
          className="flex items-center gap-1.5 px-3 py-2 rounded-2xl border text-xs font-bold cursor-pointer"
          style={{
            backgroundColor: theme.surface,
            borderColor: theme.borderSubtle,
            color: theme.onSurface,
          }}
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Ensiklopedia
        </button>

        <div
          className="nyantri-glass-reading rounded-3xl p-5 border space-y-3"
          style={{
            backgroundColor: theme.surfaceReading,
            borderColor: theme.glassBorder,
            boxShadow: theme.glassShadow,
          }}
        >
          <span
            className="inline-block px-2.5 py-1 rounded-xl text-xs font-bold"
            style={{
              backgroundColor: theme.surfaceElevated,
              color: theme.emphasisText,
            }}
          >
            {selectedEncItem.category?.name ?? "Ensiklopedia"}
          </span>
          <h2 className="text-xl font-extrabold" style={{ color: theme.onSurface }}>
            {selectedEncItem.title}
          </h2>
          <div className="space-y-2.5">
            {paras.map((p, idx) => {
              const isAr = hasArabicScript(p);
              return (
                <p
                  key={idx}
                  dir={isAr ? "rtl" : undefined}
                  className={
                    isAr
                      ? "font-arabic text-xl sm:text-2xl leading-[2.35] text-right"
                      : "text-sm leading-relaxed font-latin-inter"
                  }
                  style={{ color: theme.onSurface }}
                >
                  {p}
                </p>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  if (selectedTutArticle) {
    const paras = htmlToParagraphs(selectedTutArticle.content);
    return (
      <div className="space-y-4 pb-8">
        <button
          onClick={() => setSelectedTutArticle(null)}
          className="flex items-center gap-1.5 px-3 py-2 rounded-2xl border text-xs font-bold cursor-pointer"
          style={{
            backgroundColor: theme.surface,
            borderColor: theme.borderSubtle,
            color: theme.onSurface,
          }}
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Panduan Ibadah
        </button>

        <div
          className="nyantri-glass-reading rounded-3xl p-5 border space-y-3"
          style={{
            backgroundColor: theme.surfaceReading,
            borderColor: theme.glassBorder,
            boxShadow: theme.glassShadow,
          }}
        >
          <span
            className="inline-block px-2.5 py-1 rounded-xl text-xs font-bold"
            style={{
              backgroundColor: theme.surfaceElevated,
              color: theme.emphasisText,
            }}
          >
            {selectedTutArticle.category?.name ?? "Panduan Ibadah"}
          </span>
          <h2 className="text-xl font-extrabold" style={{ color: theme.onSurface }}>
            {selectedTutArticle.title}
          </h2>
          <div className="space-y-2.5">
            {paras.map((p, idx) => {
              const isAr = hasArabicScript(p);
              return (
                <p
                  key={idx}
                  dir={isAr ? "rtl" : undefined}
                  className={
                    isAr
                      ? "font-arabic text-xl sm:text-2xl leading-[2.35] text-right"
                      : "text-sm leading-relaxed font-latin-inter"
                  }
                  style={{ color: theme.onSurface }}
                >
                  {p}
                </p>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-8">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h1
            className="text-xl font-extrabold flex items-center gap-2"
            style={{ color: theme.onBackground }}
          >
            <Compass className="w-5 h-5" style={{ color: theme.accent }} />
            Khazanah Nusantara & Panduan
          </h1>
          <p className="text-xs mt-0.5" style={{ color: theme.onSurfaceMuted }}>
            Direktori Ziarah Wali (276), Ensiklopedia Keislaman (513), Panduan Ibadah, FAQ, dan Kalam Hikmah.
          </p>
        </div>
        <button
          onClick={goBack}
          className="px-3 py-2 rounded-2xl border text-xs font-bold flex items-center gap-1 cursor-pointer"
          style={{
            backgroundColor: theme.surface,
            borderColor: theme.borderSubtle,
            color: theme.onSurface,
          }}
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Kembali
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
        {tabs.map((t, idx) => {
          const Icon = t.icon;
          const active = activeTab === idx;
          return (
            <button
              key={t.label}
              onClick={() => {
                setActiveTab(idx);
                setSearch("");
              }}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-bold shrink-0 cursor-pointer"
              style={{
                backgroundColor: active ? theme.accent : theme.surface,
                color: active ? theme.onAccent : theme.onSurfaceMuted,
                border: `1px solid ${active ? theme.accent : theme.borderSubtle}`,
              }}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {t.label}
            </button>
          );
        })}
      </div>

      {activeTab !== 3 && (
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
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari tokoh wali, kota, judul ensiklopedia, atau panduan..."
            className="w-full bg-transparent text-sm outline-none"
            style={{ color: theme.onSurface }}
          />
        </div>
      )}

      {/* TAB 0: ZIARAH WALI */}
      {activeTab === 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {filteredZiarah.slice(0, 60).map((z) => (
            <button
              key={z.id}
              onClick={() => setSelectedZiarahId(z.id)}
              className="nyantri-glass text-left p-3.5 rounded-2xl border space-y-1.5 hover:-translate-y-0.5 transition-transform cursor-pointer"
              style={{
                backgroundColor: theme.surface,
                borderColor: theme.glassBorder,
                boxShadow: theme.glassShadow,
              }}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="text-sm font-bold" style={{ color: theme.onSurface }}>
                  {z.name}
                </div>
                {z.category?.name && (
                  <span
                    className="px-2 py-0.5 rounded text-[10px] font-bold shrink-0"
                    style={{
                      backgroundColor: theme.surfaceElevated,
                      color: theme.emphasisText,
                    }}
                  >
                    {z.category.name}
                  </span>
                )}
              </div>
              {z.city?.name && (
                <div
                  className="text-xs flex items-center gap-1"
                  style={{ color: theme.onSurfaceMuted }}
                >
                  <MapPin className="w-3 h-3 shrink-0" />
                  {z.city.name}
                </div>
              )}
            </button>
          ))}
        </div>
      )}

      {/* TAB 1: ENSIKLOPEDIA */}
      {activeTab === 1 && (
        <div className="space-y-3">
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
            <button
              onClick={() => setSelectedEncCatId(0)}
              className="px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 cursor-pointer"
              style={{
                backgroundColor:
                  selectedEncCatId === 0 ? theme.accentDark : theme.surface,
                color: selectedEncCatId === 0 ? theme.onAccentDark : theme.onSurfaceMuted,
                border: `1px solid ${theme.borderSubtle}`,
              }}
            >
              Semua ({encItems.length})
            </button>
            {encCats.map((c) => (
              <button
                key={c.id}
                onClick={() => setSelectedEncCatId(c.id)}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0 cursor-pointer"
                style={{
                  backgroundColor:
                    selectedEncCatId === c.id ? theme.accentDark : theme.surface,
                  color:
                    selectedEncCatId === c.id ? theme.onAccentDark : theme.onSurfaceMuted,
                  border: `1px solid ${theme.borderSubtle}`,
                }}
              >
                {c.name} ({c.total})
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {filteredEnc.slice(0, 60).map((item) => (
              <button
                key={item.id}
                onClick={() => setSelectedEncItem(item)}
                className="nyantri-glass text-left p-4 rounded-2xl border space-y-1.5 cursor-pointer hover:brightness-105"
                style={{
                  backgroundColor: theme.surface,
                  borderColor: theme.glassBorder,
                  boxShadow: theme.glassShadow,
                }}
              >
                <span
                  className="text-[10px] font-bold px-2 py-0.5 rounded"
                  style={{
                    backgroundColor: theme.surfaceElevated,
                    color: theme.emphasisText,
                  }}
                >
                  {item.category?.name ?? "Umum"}
                </span>
                <div className="text-sm font-bold" style={{ color: theme.onSurface }}>
                  {item.title}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: PANDUAN IBADAH & FAQ */}
      {activeTab === 2 && (
        <div className="space-y-4">
          <div className="space-y-2.5">
            <h2 className="text-base font-bold" style={{ color: theme.onBackground }}>
              Panduan Praktis Ibadah ({tutCats.length} Kategori)
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {tutorialList.map((t) => {
                const article = t.article_id
                  ? tutArticles[String(t.article_id)]
                  : undefined;
                return (
                  <button
                    key={t.id}
                    onClick={() => article && setSelectedTutArticle(article)}
                    className="nyantri-glass text-left p-3.5 rounded-2xl border space-y-1 cursor-pointer"
                    style={{
                      backgroundColor: theme.surface,
                      borderColor: theme.glassBorder,
                      boxShadow: theme.glassShadow,
                    }}
                  >
                    <span
                      className="text-[10px] font-bold px-2 py-0.5 rounded"
                      style={{
                        backgroundColor: theme.surfaceElevated,
                        color: theme.emphasisText,
                      }}
                    >
                      {t.category?.name ?? "Ibadah"}
                    </span>
                    <div className="text-sm font-bold" style={{ color: theme.onSurface }}>
                      {t.name}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-base font-bold" style={{ color: theme.onBackground }}>
              Tanya Jawab & Panduan Penggunaan ({filteredFaqs.length})
            </h2>
            <div className="space-y-2">
              {filteredFaqs.map((faq) => {
                const open = openFaqId === faq.id;
                const paras = htmlToParagraphs(faq.content);
                return (
                  <div
                    key={faq.id}
                    className="nyantri-glass rounded-2xl border p-3.5"
                    style={{
                      backgroundColor: theme.surface,
                      borderColor: theme.glassBorder,
                      boxShadow: theme.glassShadow,
                    }}
                  >
                    <button
                      onClick={() => setOpenFaqId(open ? null : faq.id)}
                      className="w-full text-left flex items-center justify-between gap-2 text-xs sm:text-sm font-bold cursor-pointer"
                      style={{ color: theme.onSurface }}
                    >
                      <span>{faq.title}</span>
                      <span style={{ color: theme.accent }}>
                        {open ? "−" : "+"}
                      </span>
                    </button>
                    {open && (
                      <div className="mt-2 pt-2 border-t space-y-1.5" style={{ borderColor: theme.borderSubtle }}>
                        {paras.map((p, i) => {
                          const isAr = hasArabicScript(p);
                          return (
                            <p
                              key={i}
                              dir={isAr ? "rtl" : undefined}
                              className={
                                isAr
                                  ? "font-arabic text-lg sm:text-xl leading-[2.3] text-right"
                                  : "text-xs leading-relaxed"
                              }
                              style={{ color: isAr ? theme.onSurface : theme.onSurfaceMuted }}
                            >
                              {p}
                            </p>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: KALAM HIKMAH */}
      {activeTab === 3 && (
        <div className="space-y-4">
          <div className="space-y-2.5">
            <h2 className="text-base font-bold" style={{ color: theme.onBackground }}>
              Maqalah & Kalam Hikmah Ulama Salaf ({KALAM_ULAMA_ARABIC.length})
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {KALAM_ULAMA_ARABIC.map((k) => (
                <div
                  key={k.id}
                  className="nyantri-glass-reading rounded-3xl p-4 sm:p-5 border space-y-2.5"
                  style={{
                    backgroundColor: theme.surfaceReading,
                    borderColor: theme.glassBorder,
                    boxShadow: theme.glassShadow,
                  }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div
                        className="text-xs font-extrabold"
                        style={{ color: theme.emphasisText }}
                      >
                        {k.scholar}
                      </div>
                      <div
                        className="text-[11px]"
                        style={{ color: theme.onSurfaceMuted }}
                      >
                        {k.kitab}
                      </div>
                    </div>
                    <Sparkles
                      className="w-4 h-4 shrink-0 mt-0.5"
                      style={{ color: theme.highlight }}
                    />
                  </div>
                  <p
                    dir="rtl"
                    className="font-arabic text-2xl sm:text-[26px] leading-[2.35] text-right"
                    style={{ color: theme.onSurface }}
                  >
                    {k.arabic}
                  </p>
                  <p
                    className="text-xs italic font-latin-inter leading-relaxed"
                    style={{ color: theme.emphasisText }}
                  >
                    {k.latin}
                  </p>
                  <p
                    className="text-xs sm:text-sm font-latin-inter leading-relaxed pt-1 border-t"
                    style={{
                      color: theme.onSurface,
                      borderColor: theme.borderSubtle,
                    }}
                  >
                    "{k.translation}"
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-base font-bold" style={{ color: theme.onBackground }}>
              Untaian Kalam Hikmah & Nasihat Nusantara ({kalamList.length})
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {kalamList.map((k) => {
                const isAr = hasArabicScript(k.title);
                return (
                  <div
                    key={k.id}
                    className="nyantri-glass-reading rounded-2xl p-4 border space-y-1.5"
                    style={{
                      backgroundColor: theme.surfaceReading,
                      borderColor: theme.glassBorder,
                      boxShadow: theme.glassShadow,
                    }}
                  >
                    <div className="flex items-start gap-2">
                      <Sparkles className="w-4 h-4 shrink-0 mt-0.5" style={{ color: theme.highlight }} />
                      <div
                        dir={isAr ? "rtl" : undefined}
                        className={
                          isAr
                            ? "font-arabic text-xl leading-[2.3] text-right flex-1"
                            : "text-sm font-bold"
                        }
                        style={{ color: theme.onSurface }}
                      >
                        {k.title}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
