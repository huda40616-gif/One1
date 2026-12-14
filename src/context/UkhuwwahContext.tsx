import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  ALL_114_SURAHS,
  CORE_VERSES,
  DOA_ZIKIR_LIST,
  INITIAL_ARTICLES,
  INITIAL_LEARNING_MODULES,
} from "../data/ibadahSeedData";
import {
  INITIAL_AGENDAS,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_ANSWERS,
  INITIAL_AUDIT_LOGS,
  INITIAL_CHANNELS,
  INITIAL_CHAT_MESSAGES,
  INITIAL_CONNECTION_EVENTS,
  INITIAL_KNOWLEDGE_DOCS,
  INITIAL_NOTIFICATIONS,
  INITIAL_QUESTIONS,
  JEMBER_DEMO_PESANTREN,
} from "../data/jemberSeedData";
import { buildKitabCatalog } from "../data/kitabCatalog";
import {
  calculatePrayerSchedule,
  DEFAULT_JEMBER_COORDS,
  getCurrentHijriDate,
} from "../domain/prayerTimeCalculator";
import {
  formatDateKey,
  UkhuwwahCalendarEngine,
  type CalendarMethodMode,
  type HijriCalculationMethod,
  type PersonalKalenderAgenda,
} from "../domain/kalenderEngine";
import {
  buildSphereGraph,
  matchQueryToSphereCluster,
  type SphereFilterMode,
  type SphereGraph3D,
  type SphereQueryFocus,
} from "../domain/sphere3DEngine";
import {
  getThemeById,
  UKHUWWAH_THEMES,
  type UkhuwwahThemeId,
  type UkhuwwahThemeOption,
} from "../theme/ukhuwwahTheme";
import {
  isAdminRole,
  type AiConversationRecord,
  type AiMessageRecord,
  type AuditLogEntry,
  type ChatChannel,
  type ChatMessage,
  type DailyPrayerSchedule,
  type HijriDateInfo,
  type KitabEntry,
  type NetworkAnnouncement,
  type NetworkAnswer,
  type NetworkNotification,
  type NetworkQuestion,
  type PesantrenAgenda,
  type PesantrenConnectionEvent,
  type PesantrenNode,
  type PrayerCalcMethod,
  type UkhuwwahRole,
  type UkhuwwahRoute,
  type UserProfile,
  type VerificationStatus,
  type VerifiedKnowledgeDoc,
} from "../types/ukhuwwah";

export interface ActiveNetworkSignal {
  fromPesantrenId: string;
  toPesantrenIds: string[];
  label: string;
  triggeredAtMs: number;
}

export interface AiStreamState {
  status: "idle" | "loading" | "streaming" | "error";
  partialText: string;
  errorMessage?: string;
}

interface PersistedState {
  themeId: UkhuwwahThemeId;
  reducedMotion: boolean;
  demoMode: boolean;
  prayerMethod: PrayerCalcMethod;
  locationLat: number;
  locationLng: number;
  locationLabel: string;
  locationUtc: number;
  tasbihSoundEnabled: boolean;
  selectedAdzanId: string;
  userProfile: UserProfile;
  pesantrenList: PesantrenNode[];
  connectionEvents: PesantrenConnectionEvent[];
  questions: NetworkQuestion[];
  answers: NetworkAnswer[];
  notifications: NetworkNotification[];
  channels: ChatChannel[];
  messages: ChatMessage[];
  announcements: NetworkAnnouncement[];
  agendas: PesantrenAgenda[];
  knowledgeDocs: VerifiedKnowledgeDoc[];
  auditLogs: AuditLogEntry[];
  aiConversations: AiConversationRecord[];
  aiMessages: AiMessageRecord[];
  bookmarkedVerses: string[];
  tasbihCount: number;
  tasbihTarget: number;
  completedModules: string[];
  calendarMethodMode: CalendarMethodMode;
  lfnuDayAdjustment: number;
  personalAgendas: PersonalKalenderAgenda[];
}

const STORAGE_KEY = "ukhuwwah_web_state_v1";

const DEFAULT_USER: UserProfile = {
  id: "user_local",
  userId: "user_local",
  displayName: "Santri Jember",
  photoUrl: "",
  role: "PENGURUS",
  pesantrenId: "demo_pp_1",
  pesantrenName: "PP Nurul Islam (NURIS)",
  kecamatan: "Sumbersari",
  kabupaten: "Kabupaten Jember",
};

function createInitialPersistedState(): PersistedState {
  return {
    themeId: "UKHUWWAH_HIJAU",
    reducedMotion: false,
    demoMode: true,
    prayerMethod: "KEMENAG_RI",
    locationLat: DEFAULT_JEMBER_COORDS.latitude,
    locationLng: DEFAULT_JEMBER_COORDS.longitude,
    locationLabel: DEFAULT_JEMBER_COORDS.label,
    locationUtc: 7,
    tasbihSoundEnabled: true,
    selectedAdzanId: "adzan_regular_syech",
    userProfile: DEFAULT_USER,
    pesantrenList: JEMBER_DEMO_PESANTREN,
    connectionEvents: INITIAL_CONNECTION_EVENTS,
    questions: INITIAL_QUESTIONS,
    answers: INITIAL_ANSWERS,
    notifications: INITIAL_NOTIFICATIONS,
    channels: INITIAL_CHANNELS,
    messages: INITIAL_CHAT_MESSAGES,
    announcements: INITIAL_ANNOUNCEMENTS,
    agendas: INITIAL_AGENDAS,
    knowledgeDocs: INITIAL_KNOWLEDGE_DOCS,
    auditLogs: INITIAL_AUDIT_LOGS,
    aiConversations: [
      {
        id: "conv_default",
        title: "Konsultasi Keilmuan & Fikih",
        lastQuestion: "Apa adab utama penuntut ilmu dalam Ta'limul Muta'allim?",
        updatedAtMs: Date.now() - 1000 * 60 * 60,
      },
    ],
    aiMessages: [
      {
        id: "aim_welcome_1",
        conversationId: "conv_default",
        role: "model",
        text: "[MODE: REFERENSI ISLAM TERVERIFIKASI]\nAssalamu'alaikum warahmatullahi wabarakatuh. Saya **Nyantri AI**, asisten keislaman resmi ekosistem pesantren Kabupaten Jember dan Nusantara.\n\nSilakan ajukan pertanyaan seputar fikih ibadah, kitab kuning, adab santri, atau jaringan pondok pesantren.\n\nReferensi: Database Al-Qur'an & Kitab Kuning Terverifikasi Nyantri",
        sourceMode: "VERIFIED_ISLAMIC_REF",
        references: ["Database Al-Qur'an & Kitab Kuning Terverifikasi Nyantri"],
        reported: false,
        createdAtMs: Date.now() - 1000 * 60 * 60,
      },
    ],
    bookmarkedVerses: ["1:1", "49:10", "2:255"],
    tasbihCount: 0,
    tasbihTarget: 33,
    completedModules: ["mod_akidah_1"],
    calendarMethodMode: "AUTO",
    lfnuDayAdjustment: -1,
    personalAgendas: [
      {
        id: "ag_personal_1",
        dateKey: formatDateKey(new Date()),
        title: "Kajian Kitab Kuning & Istighotsah",
        timeText: "19:30 WIB",
        category: "Pengajian",
        locationText: "Masjid Jami' Pesantren",
        notes: "Pembacaan Kitab Fathul Qorib dan tahlil bersama.",
        createdAtMs: Date.now() - 1000 * 60 * 30,
      },
    ],
  };
}

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialPersistedState();
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return { ...createInitialPersistedState(), ...parsed };
  } catch {
    return createInitialPersistedState();
  }
}

interface UkhuwwahContextValue {
  route: UkhuwwahRoute;
  navigate: (next: UkhuwwahRoute) => void;
  goBack: () => void;
  banner: string | null;
  showBanner: (msg: string) => void;
  clearBanner: () => void;

  theme: UkhuwwahThemeOption;
  setThemeId: (id: UkhuwwahThemeId) => void;
  cycleNextTheme: () => void;

  reducedMotion: boolean;
  setReducedMotion: (v: boolean) => void;
  demoMode: boolean;
  setDemoMode: (v: boolean) => void;

  userProfile: UserProfile;
  isAdmin: boolean;
  updateUserProfile: (patch: Partial<UserProfile>) => void;
  switchRole: (role: UkhuwwahRole) => void;

  pesantrenList: PesantrenNode[];
  verifiedPesantren: PesantrenNode[];
  registerPesantren: (input: {
    name: string;
    shortCode: string;
    kecamatan: string;
    address: string;
    foundedYear: string;
    pengasuh: string;
    educationPrograms: string;
    description: string;
    contactPhone: string;
  }) => void;
  updatePesantrenVerification: (
    pesantrenId: string,
    status: VerificationStatus,
    reason: string
  ) => void;

  connectionEvents: PesantrenConnectionEvent[];
  activeNetworkSignal: ActiveNetworkSignal | null;
  triggerSignal: (fromId: string, toIds: string[], label: string) => void;

  questions: NetworkQuestion[];
  answers: NetworkAnswer[];
  askNetworkQuestion: (input: {
    questionText: string;
    scope: "SINGLE" | "MULTI" | "ALL";
    targetIds: string[];
  }) => string;
  postAnswer: (questionId: string, answerText: string) => void;

  notifications: NetworkNotification[];
  unreadNotificationCount: number;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;

  channels: ChatChannel[];
  activeChannelId: string;
  setActiveChannelId: (id: string) => void;
  messages: ChatMessage[];
  createAndOpenChannel: (
    title: string,
    channelType: ChatChannel["channelType"],
    pesantrenId: string
  ) => void;
  sendChatMessage: (channelId: string, text: string, attachmentLabel?: string) => void;

  announcements: NetworkAnnouncement[];
  addAnnouncement: (title: string, body: string, scope: "JARINGAN" | "INTERNAL") => void;
  agendas: PesantrenAgenda[];
  addAgenda: (input: Omit<PesantrenAgenda, "id" | "authorUid" | "pesantrenId" | "pesantrenName">) => void;

  knowledgeDocs: VerifiedKnowledgeDoc[];
  approvedKnowledgeDocs: VerifiedKnowledgeDoc[];
  kitabCatalog: KitabEntry[];
  submitKnowledgeDoc: (input: {
    title: string;
    sourceOriginal: string;
    author: string;
    publisher: string;
    edition: string;
    year: string;
    pageRef: string;
    hadithNumber: string;
    category: string;
    contentSnippet: string;
  }) => void;
  reviewKnowledgeDoc: (docId: string, status: "APPROVED" | "REJECTED") => void;
  auditLogs: AuditLogEntry[];

  sphereGraph: SphereGraph3D;
  sphereFilterMode: SphereFilterMode;
  setSphereFilterMode: (m: SphereFilterMode) => void;
  sphereQueryFocus: SphereQueryFocus | null;
  clearSphereQueryFocus: () => void;

  aiConversations: AiConversationRecord[];
  activeConversationId: string;
  setActiveConversationId: (id: string) => void;
  activeAiMessages: AiMessageRecord[];
  aiStreamState: AiStreamState;
  askUkhuwwahAi: (question: string) => Promise<void>;
  startNewAiConversation: () => void;
  reportAiMessage: (messageId: string) => void;

  prayerSchedule: DailyPrayerSchedule;
  hijriDate: HijriDateInfo;
  prayerMethod: PrayerCalcMethod;
  setPrayerMethod: (m: PrayerCalcMethod) => void;
  locationLat: number;
  locationLng: number;
  locationLabel: string;
  setCustomLocation: (
    lat: number,
    lng: number,
    label: string,
    utcOffset?: number
  ) => void;
  detectBrowserLocation: () => void;
  calendarMethodMode: CalendarMethodMode;
  setCalendarMethodMode: (mode: CalendarMethodMode) => void;
  lfnuDayAdjustment: number;
  setLfnuDayAdjustment: (offset: number) => void;
  activeHijriMethod: HijriCalculationMethod;
  personalAgendas: PersonalKalenderAgenda[];
  addPersonalAgenda: (input: {
    dateKey: string;
    title: string;
    timeText: string;
    category: string;
    locationText: string;
    notes: string;
  }) => void;
  deletePersonalAgenda: (id: string) => void;
  tasbihSoundEnabled: boolean;
  setTasbihSoundEnabled: (v: boolean) => void;
  selectedAdzanId: string;
  setSelectedAdzanId: (id: string) => void;

  surahs: typeof ALL_114_SURAHS;
  verses: typeof CORE_VERSES;
  doaList: typeof DOA_ZIKIR_LIST;
  articles: typeof INITIAL_ARTICLES;
  learningModules: typeof INITIAL_LEARNING_MODULES;

  bookmarkedVerses: string[];
  toggleBookmarkVerse: (surahNumber: number, verseNumber: number) => void;
  tasbihCount: number;
  tasbihTarget: number;
  incrementTasbih: () => void;
  resetTasbih: () => void;
  setTasbihTarget: (t: number) => void;
  completedModules: string[];
  completeLearningModule: (moduleId: string) => void;
  findLocalIslamicSnippets: (query: string) => string[];
  resetAllDemoData: () => void;
}

const UkhuwwahContext = createContext<UkhuwwahContextValue | null>(null);

export const UkhuwwahProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [state, setState] = useState<PersistedState>(() => loadState());
  const [history, setHistory] = useState<UkhuwwahRoute[]>([{ name: "home" }]);
  const [banner, setBanner] = useState<string | null>(null);
  const [activeChannelId, setActiveChannelId] = useState<string>(
    () => loadState().channels[0]?.id ?? "ch_jember_utama"
  );
  const [activeConversationId, setActiveConversationId] = useState<string>(
    () => loadState().aiConversations[0]?.id ?? "conv_default"
  );
  const [aiStreamState, setAiStreamState] = useState<AiStreamState>({
    status: "idle",
    partialText: "",
  });
  const [activeNetworkSignal, setActiveNetworkSignal] =
    useState<ActiveNetworkSignal | null>(null);
  const [sphereFilterMode, setSphereFilterMode] =
    useState<SphereFilterMode>("ALL");
  const [sphereQueryFocus, setSphereQueryFocus] =
    useState<SphereQueryFocus | null>(null);
  const [nowTick, setNowTick] = useState<Date>(() => new Date());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    const timer = window.setInterval(() => setNowTick(new Date()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!banner) return;
    const t = window.setTimeout(() => setBanner(null), 4200);
    return () => window.clearTimeout(t);
  }, [banner]);

  const route = history[history.length - 1] ?? { name: "home" };

  const navigate = (next: UkhuwwahRoute) => {
    setHistory((prev) => [...prev.slice(-15), next]);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const goBack = () => {
    setHistory((prev) => (prev.length > 1 ? prev.slice(0, -1) : [{ name: "home" }]));
  };

  const showBanner = (msg: string) => setBanner(msg);
  const clearBanner = () => setBanner(null);

  const theme = useMemo(() => getThemeById(state.themeId), [state.themeId]);

  const setThemeId = (themeId: UkhuwwahThemeId) => {
    setState((s) => ({ ...s, themeId }));
  };

  const cycleNextTheme = () => {
    const idx = UKHUWWAH_THEMES.findIndex((t) => t.id === state.themeId);
    const next = UKHUWWAH_THEMES[(idx + 1) % UKHUWWAH_THEMES.length];
    setThemeId(next.id);
    showBanner(`Tema diubah ke ${next.displayName}`);
  };

  const verifiedPesantren = useMemo(
    () => state.pesantrenList.filter((p) => p.verificationStatus === "VERIFIED"),
    [state.pesantrenList]
  );

  const approvedKnowledgeDocs = useMemo(
    () => state.knowledgeDocs.filter((d) => d.approvalStatus === "APPROVED"),
    [state.knowledgeDocs]
  );

  const kitabCatalog = useMemo(
    () => buildKitabCatalog(approvedKnowledgeDocs),
    [approvedKnowledgeDocs]
  );

  const sphereGraph = useMemo(
    () => buildSphereGraph(kitabCatalog, verifiedPesantren),
    [kitabCatalog, verifiedPesantren]
  );

  const prayerSchedule = useMemo(
    () =>
      calculatePrayerSchedule(
        state.locationLat,
        state.locationLng,
        state.locationLabel,
        state.prayerMethod,
        nowTick,
        state.locationUtc
      ),
    [
      state.locationLat,
      state.locationLng,
      state.locationLabel,
      state.prayerMethod,
      nowTick,
      state.locationUtc,
    ]
  );

  const activeHijriMethod: HijriCalculationMethod = useMemo(() => {
    if (state.calendarMethodMode === "AUTO") {
      return UkhuwwahCalendarEngine.resolveMethodByLocation(
        undefined,
        state.locationLat,
        state.locationLng
      );
    }
    return state.calendarMethodMode;
  }, [state.calendarMethodMode, state.locationLat, state.locationLng]);

  const hijriDate = useMemo(() => getCurrentHijriDate(nowTick), [nowTick]);

  const findLocalIslamicSnippets = (query: string): string[] => {
    const tokens = query
      .toLowerCase()
      .split(/\s+/)
      .filter((t) => t.length >= 3);
    if (tokens.length === 0) return [];
    const results: string[] = [];

    for (const v of CORE_VERSES) {
      const hay = `${v.translationId} ${v.tafsirShort}`.toLowerCase();
      if (tokens.some((t) => hay.includes(t))) {
        const surah = ALL_114_SURAHS.find((s) => s.number === v.surahNumber);
        results.push(
          `QS. ${surah?.nameLatin ?? v.surahNumber}:${v.verseNumber}: "${v.translationId}" (${v.tafsirShort})`
        );
      }
    }
    for (const d of DOA_ZIKIR_LIST) {
      const hay = `${d.title} ${d.translationId} ${d.category}`.toLowerCase();
      if (tokens.some((t) => hay.includes(t))) {
        results.push(`${d.title} (${d.referenceSource}): ${d.translationId}`);
      }
    }
    for (const k of kitabCatalog) {
      const hay = `${k.title} ${k.category} ${k.summary} ${k.chapters.map((c) => c.explanation).join(" ")}`.toLowerCase();
      if (tokens.some((t) => hay.includes(t))) {
        results.push(`${k.title} (${k.author}): ${k.summary}`);
      }
    }
    return results.slice(0, 6);
  };

  const triggerSignal = (fromId: string, toIds: string[], label: string) => {
    setActiveNetworkSignal({
      fromPesantrenId: fromId,
      toPesantrenIds: toIds,
      label,
      triggeredAtMs: Date.now(),
    });
  };

  const askUkhuwwahAi = async (rawQuestion: string) => {
    const question = rawQuestion.trim();
    if (!question) return;

    // Trigger 3D Sphere semantic highlight & focus immediately
    const focus = matchQueryToSphereCluster(question, sphereGraph);
    setSphereQueryFocus(focus);

    let convId = activeConversationId;
    if (!state.aiConversations.some((c) => c.id === convId)) {
      convId = `conv_${Date.now()}`;
    }

    const userMsg: AiMessageRecord = {
      id: `aim_${Date.now()}_u`,
      conversationId: convId,
      role: "user",
      text: question,
      sourceMode: "GENERAL_KNOWLEDGE",
      references: [],
      reported: false,
      createdAtMs: Date.now(),
    };

    const existingConvMessages = state.aiMessages.filter(
      (m) => m.conversationId === convId
    );
    const historyPairs: { question: string; answer: string }[] = [];
    for (let i = 0; i < existingConvMessages.length - 1; i++) {
      const cur = existingConvMessages[i];
      const nxt = existingConvMessages[i + 1];
      if (cur.role === "user" && nxt.role === "model") {
        historyPairs.push({ question: cur.text, answer: nxt.text });
      }
    }

    setState((s) => {
      const hasConv = s.aiConversations.some((c) => c.id === convId);
      const updatedConvs = hasConv
        ? s.aiConversations.map((c) =>
            c.id === convId
              ? { ...c, lastQuestion: question, updatedAtMs: Date.now() }
              : c
          )
        : [
            {
              id: convId,
              title: question.slice(0, 48),
              lastQuestion: question,
              updatedAtMs: Date.now(),
            },
            ...s.aiConversations,
          ];
      return {
        ...s,
        aiConversations: updatedConvs,
        aiMessages: [...s.aiMessages, userMsg],
      };
    });

    setAiStreamState({ status: "loading", partialText: "" });

    try {
      const localSnippets = findLocalIslamicSnippets(question);
      const apiBase = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/+$/, "");
      const response = await fetch(`${apiBase}/api/ai/stream`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question,
          historyPairs,
          approvedDocs: approvedKnowledgeDocs,
          localIslamicSnippets: localSnippets,
        }),
      });

      if (!response.ok) {
        const errPayload = (await response.json().catch(() => ({}))) as {
          error?: string;
        };
        throw new Error(
          errPayload.error || `Gagal menghubungi server AI (${response.status}).`
        );
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error("Stream respons AI tidak tersedia.");

      const decoder = new TextDecoder();
      let buffer = "";
      let finalFullText = "";
      let finalMode: "VERIFIED_ISLAMIC_REF" | "GENERAL_KNOWLEDGE" =
        "GENERAL_KNOWLEDGE";
      let finalRefs: string[] = [];

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n\n");
        buffer = lines.pop() ?? "";

        for (const chunk of lines) {
          const dataLine = chunk
            .split("\n")
            .find((l) => l.startsWith("data: "));
          if (!dataLine) continue;
          const payload = JSON.parse(dataLine.slice(6)) as {
            type: "delta" | "done" | "error";
            text?: string;
            fullText?: string;
            sourceMode?: "VERIFIED_ISLAMIC_REF" | "GENERAL_KNOWLEDGE";
            references?: string[];
            error?: string;
          };

          if (payload.type === "delta" && payload.text) {
            setAiStreamState({ status: "streaming", partialText: payload.text });
            finalFullText = payload.text;
          } else if (payload.type === "done") {
            finalFullText = payload.fullText ?? finalFullText;
            finalMode = payload.sourceMode ?? "GENERAL_KNOWLEDGE";
            finalRefs = payload.references ?? [];
          } else if (payload.type === "error") {
            throw new Error(payload.error || "Terjadi kesalahan pada Nyantri AI.");
          }
        }
      }

      const modelMsg: AiMessageRecord = {
        id: `aim_${Date.now()}_m`,
        conversationId: convId,
        role: "model",
        text: finalFullText || "Maaf, tidak ada jawaban yang diterima.",
        sourceMode: finalMode,
        references: finalRefs,
        reported: false,
        createdAtMs: Date.now(),
      };

      setState((s) => ({
        ...s,
        aiMessages: [...s.aiMessages, modelMsg],
      }));
      setAiStreamState({ status: "idle", partialText: "" });
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Gagal memproses pertanyaan AI.";
      setAiStreamState({ status: "error", partialText: "", errorMessage: msg });
    }
  };

  const value: UkhuwwahContextValue = {
    route,
    navigate,
    goBack,
    banner,
    showBanner,
    clearBanner,
    theme,
    setThemeId,
    cycleNextTheme,
    reducedMotion: state.reducedMotion,
    setReducedMotion: (reducedMotion) =>
      setState((s) => ({ ...s, reducedMotion })),
    demoMode: state.demoMode,
    setDemoMode: (demoMode) => setState((s) => ({ ...s, demoMode })),
    userProfile: state.userProfile,
    isAdmin: isAdminRole(state.userProfile.role),
    updateUserProfile: (patch) => {
      setState((s) => ({
        ...s,
        userProfile: { ...s.userProfile, ...patch },
      }));
      showBanner("Profil pengguna berhasil diperbarui.");
    },
    switchRole: (role) => {
      setState((s) => ({
        ...s,
        userProfile: { ...s.userProfile, role },
      }));
      showBanner(`Peran aktif diubah ke ${role.replace(/_/g, " ")}.`);
    },
    pesantrenList: state.pesantrenList,
    verifiedPesantren,
    registerPesantren: (input) => {
      const id = `pp_${Date.now()}`;
      const node: PesantrenNode = {
        id,
        ownerUid: state.userProfile.userId,
        name: input.name.trim(),
        shortCode: input.shortCode.trim().toUpperCase().slice(0, 8) || "PP",
        kabupaten: "Kabupaten Jember",
        kecamatan: input.kecamatan,
        address: input.address,
        latitude: -8.1724 + (Math.random() - 0.5) * 0.08,
        longitude: 113.7007 + (Math.random() - 0.5) * 0.08,
        foundedYear: input.foundedYear || "2000",
        pengasuh: input.pengasuh,
        registrarName: state.userProfile.displayName,
        publishedStaff: `Pengurus ${input.name}`,
        description: input.description,
        history: input.description,
        visionMission: "Mencetak generasi Qur'ani dan berakhlakul karimah.",
        educationPrograms: input.educationPrograms || "Diniyah & Tahfidz",
        contactPhone: input.contactPhone || "0331-000000",
        authorityProofUrl: "",
        authorityProofNote: "Diajukan melalui portal web Nyantri",
        additionalInfo: "",
        logoUrl: "",
        adminUids: [state.userProfile.userId],
        memberUids: [state.userProfile.userId],
        verificationStatus: "PENDING_VERIFICATION",
        verificationReason: "",
        verifiedByUid: "",
        onlineStatus: "ONLINE",
        memberCount: 150,
        networkAngleDeg: Math.floor(Math.random() * 360),
        networkRing: 2,
        demoOnly: false,
      };
      setState((s) => ({
        ...s,
        pesantrenList: [node, ...s.pesantrenList],
        auditLogs: [
          {
            id: `log_${Date.now()}`,
            actorUid: s.userProfile.userId,
            action: "REGISTER_PESANTREN",
            targetPath: `pesantren/${id}`,
            details: `Pendaftaran ${node.name} menunggu verifikasi admin.`,
            createdAtMs: Date.now(),
          },
          ...s.auditLogs,
        ],
      }));
      showBanner(
        `Pendaftaran ${node.name} berhasil dikirim dan menunggu verifikasi Admin.`
      );
    },
    updatePesantrenVerification: (pesantrenId, status, reason) => {
      setState((s) => ({
        ...s,
        pesantrenList: s.pesantrenList.map((p) =>
          p.id === pesantrenId
            ? {
                ...p,
                verificationStatus: status,
                verificationReason: reason,
                verifiedByUid: s.userProfile.userId,
              }
            : p
        ),
        auditLogs: [
          {
            id: `log_${Date.now()}`,
            actorUid: s.userProfile.userId,
            action: `SET_STATUS_${status}`,
            targetPath: `pesantren/${pesantrenId}`,
            details: reason || `Status diubah menjadi ${status}`,
            createdAtMs: Date.now(),
          },
          ...s.auditLogs,
        ],
      }));
      showBanner(`Status verifikasi pondok diperbarui menjadi ${status}.`);
    },
    connectionEvents: state.connectionEvents,
    activeNetworkSignal,
    triggerSignal,
    questions: state.questions,
    answers: state.answers,
    askNetworkQuestion: ({ questionText, scope, targetIds }) => {
      const qId = `q_${Date.now()}`;
      const targets =
        scope === "ALL"
          ? verifiedPesantren
          : verifiedPesantren.filter((p) => targetIds.includes(p.id));
      const finalTargets = targets.length > 0 ? targets : verifiedPesantren.slice(0, 1);
      const targetNames = finalTargets.map((p) => p.name);
      const finalTargetIds = finalTargets.map((p) => p.id);

      const newQ: NetworkQuestion = {
        id: qId,
        senderUid: state.userProfile.userId,
        senderName: state.userProfile.displayName,
        senderPesantrenId: state.userProfile.pesantrenId || "demo_pp_1",
        senderPesantrenName:
          state.userProfile.pesantrenName || "Komunitas Nyantri",
        questionText: questionText.trim(),
        distributionScope: scope,
        targetPesantrenIds: finalTargetIds,
        targetPesantrenNames: targetNames,
        receivedByPesantrenIds: finalTargetIds,
        status: "DISPATCHED",
        answerCount: 0,
        createdAtMs: Date.now(),
      };

      const newEvents: PesantrenConnectionEvent[] = finalTargets.slice(0, 3).map((t, i) => ({
        id: `evt_${Date.now()}_${i}`,
        senderUid: state.userProfile.userId,
        fromPesantrenId: newQ.senderPesantrenId,
        fromPesantrenName: newQ.senderPesantrenName,
        toPesantrenId: t.id,
        toPesantrenName: t.name,
        eventType: "PERTANYAAN_JARINGAN",
        summary: questionText.trim().slice(0, 90),
        createdAtMs: Date.now(),
      }));

      const newNotif: NetworkNotification = {
        id: `notif_${Date.now()}`,
        targetPesantrenId: finalTargetIds[0] ?? "demo_pp_1",
        title: "Pertanyaan Jaringan Dikirim",
        body: `Pertanyaan menuju ${targetNames.join(", ")}: "${questionText.trim().slice(0, 80)}"`,
        notifType: "QUESTION_RECEIVED",
        referenceId: qId,
        read: false,
        createdAtMs: Date.now(),
      };

      setState((s) => ({
        ...s,
        questions: [newQ, ...s.questions],
        connectionEvents: [...newEvents, ...s.connectionEvents].slice(0, 20),
        notifications: [newNotif, ...s.notifications],
      }));

      triggerSignal(
        newQ.senderPesantrenId,
        finalTargetIds,
        `Menyalurkan pertanyaan ke ${finalTargets.length} pondok`
      );
      showBanner(`Pertanyaan disalurkan ke ${finalTargets.length} pondok pesantren.`);
      return qId;
    },
    postAnswer: (questionId, answerText) => {
      const clean = answerText.trim();
      if (!clean) return;
      const ans: NetworkAnswer = {
        id: `ans_${Date.now()}`,
        questionId,
        responderUid: state.userProfile.userId,
        responderName: state.userProfile.displayName,
        responderRole: state.userProfile.role.replace(/_/g, " "),
        pesantrenId: state.userProfile.pesantrenId || "demo_pp_1",
        pesantrenName:
          state.userProfile.pesantrenName || "PP Nurul Islam (NURIS)",
        answerText: clean,
        verifiedResponder: state.userProfile.role !== "PENGGUNA_UMUM",
        createdAtMs: Date.now(),
      };
      setState((s) => ({
        ...s,
        answers: [...s.answers, ans],
        questions: s.questions.map((q) =>
          q.id === questionId
            ? { ...q, answerCount: q.answerCount + 1, status: "ANSWERED" }
            : q
        ),
      }));
      showBanner("Jawaban berhasil dipublikasikan ke Forum Jaringan.");
    },
    notifications: state.notifications,
    unreadNotificationCount: state.notifications.filter((n) => !n.read).length,
    markNotificationRead: (id) =>
      setState((s) => ({
        ...s,
        notifications: s.notifications.map((n) =>
          n.id === id ? { ...n, read: true } : n
        ),
      })),
    markAllNotificationsRead: () =>
      setState((s) => ({
        ...s,
        notifications: s.notifications.map((n) => ({ ...n, read: true })),
      })),
    channels: state.channels,
    activeChannelId,
    setActiveChannelId,
    messages: state.messages,
    createAndOpenChannel: (title, channelType, pesantrenId) => {
      const existing = state.channels.find(
        (c) => c.title.toLowerCase() === title.toLowerCase()
      );
      if (existing) {
        setActiveChannelId(existing.id);
        return;
      }
      const newChannel: ChatChannel = {
        id: `ch_${Date.now()}`,
        title,
        channelType,
        pesantrenId,
        lastMessage: "Kanal komunikasi baru dibuka.",
        lastSenderName: state.userProfile.displayName,
        updatedAtMs: Date.now(),
      };
      setState((s) => ({
        ...s,
        channels: [newChannel, ...s.channels],
      }));
      setActiveChannelId(newChannel.id);
    },
    sendChatMessage: (channelId, text, attachmentLabel) => {
      const clean = text.trim();
      if (!clean) return;
      const msg: ChatMessage = {
        id: `msg_${Date.now()}`,
        channelId,
        senderUid: state.userProfile.userId,
        senderName: state.userProfile.displayName,
        senderRole: state.userProfile.role.replace(/_/g, " "),
        senderPesantrenName:
          state.userProfile.pesantrenName || "Komunitas Jember",
        text: clean,
        attachmentLabel,
        createdAtMs: Date.now(),
      };
      setState((s) => ({
        ...s,
        messages: [...s.messages, msg],
        channels: s.channels.map((c) =>
          c.id === channelId
            ? {
                ...c,
                lastMessage: clean,
                lastSenderName: s.userProfile.displayName,
                updatedAtMs: Date.now(),
              }
            : c
        ),
      }));
    },
    announcements: state.announcements,
    addAnnouncement: (title, body, scope) => {
      const item: NetworkAnnouncement = {
        id: `ann_${Date.now()}`,
        authorUid: state.userProfile.userId,
        authorName: state.userProfile.displayName,
        pesantrenId: state.userProfile.pesantrenId || "demo_pp_1",
        pesantrenName:
          state.userProfile.pesantrenName || "PP Nurul Islam (NURIS)",
        scope,
        title: title.trim(),
        body: body.trim(),
        createdAtMs: Date.now(),
      };
      setState((s) => ({
        ...s,
        announcements: [item, ...s.announcements],
      }));
      showBanner("Pengumuman jaringan berhasil diterbitkan.");
    },
    agendas: state.agendas,
    addAgenda: (input) => {
      const item: PesantrenAgenda = {
        ...input,
        id: `ag_${Date.now()}`,
        authorUid: state.userProfile.userId,
        pesantrenId: state.userProfile.pesantrenId || "demo_pp_1",
        pesantrenName:
          state.userProfile.pesantrenName || "PP Nurul Islam (NURIS)",
      };
      setState((s) => ({
        ...s,
        agendas: [item, ...s.agendas],
      }));
      showBanner("Agenda pesantren berhasil ditambahkan.");
    },
    knowledgeDocs: state.knowledgeDocs,
    approvedKnowledgeDocs,
    kitabCatalog,
    submitKnowledgeDoc: (input) => {
      const doc: VerifiedKnowledgeDoc = {
        id: `kdoc_${Date.now()}`,
        authorUid: state.userProfile.userId,
        ...input,
        approvalStatus: "PENDING",
        version: 1,
      };
      setState((s) => ({
        ...s,
        knowledgeDocs: [doc, ...s.knowledgeDocs],
      }));
      showBanner(
        "Referensi kitab berhasil diajukan untuk kurasi Admin di Dashboard."
      );
    },
    reviewKnowledgeDoc: (docId, status) => {
      setState((s) => ({
        ...s,
        knowledgeDocs: s.knowledgeDocs.map((d) =>
          d.id === docId
            ? { ...d, approvalStatus: status, version: d.version + 1 }
            : d
        ),
        auditLogs: [
          {
            id: `log_${Date.now()}`,
            actorUid: s.userProfile.userId,
            action: `REVIEW_KNOWLEDGE_${status}`,
            targetPath: `knowledge_docs/${docId}`,
            details: `Dokumen referensi diubah menjadi ${status}`,
            createdAtMs: Date.now(),
          },
          ...s.auditLogs,
        ],
      }));
      showBanner(`Status referensi kitab diperbarui menjadi ${status}.`);
    },
    auditLogs: state.auditLogs,
    sphereGraph,
    sphereFilterMode,
    setSphereFilterMode,
    sphereQueryFocus,
    clearSphereQueryFocus: () => setSphereQueryFocus(null),
    aiConversations: state.aiConversations,
    activeConversationId,
    setActiveConversationId,
    activeAiMessages: state.aiMessages.filter(
      (m) => m.conversationId === activeConversationId
    ),
    aiStreamState,
    askUkhuwwahAi,
    startNewAiConversation: () => {
      const id = `conv_${Date.now()}`;
      setState((s) => ({
        ...s,
        aiConversations: [
          {
            id,
            title: "Sesi Konsultasi Baru",
            lastQuestion: "Belum ada pertanyaan",
            updatedAtMs: Date.now(),
          },
          ...s.aiConversations,
        ],
      }));
      setActiveConversationId(id);
    },
    reportAiMessage: (messageId) => {
      setState((s) => ({
        ...s,
        aiMessages: s.aiMessages.map((m) =>
          m.id === messageId ? { ...m, reported: true } : m
        ),
      }));
      showBanner("Laporan jawaban AI telah dicatat untuk peninjauan asatidz.");
    },
    prayerSchedule,
    hijriDate,
    prayerMethod: state.prayerMethod,
    setPrayerMethod: (prayerMethod) =>
      setState((s) => ({ ...s, prayerMethod })),
    locationLat: state.locationLat,
    locationLng: state.locationLng,
    locationLabel: state.locationLabel,
    setCustomLocation: (locationLat, locationLng, locationLabel, utcOffset) =>
      setState((s) => ({
        ...s,
        locationLat,
        locationLng,
        locationLabel,
        locationUtc: utcOffset ?? s.locationUtc,
      })),
    detectBrowserLocation: () => {
      if (!navigator.geolocation) {
        showBanner("Browser tidak mendukung geolokasi, menggunakan Jember.");
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const offsetHours = Math.round(-new Date().getTimezoneOffset() / 60);
          setState((s) => ({
            ...s,
            locationLat: pos.coords.latitude,
            locationLng: pos.coords.longitude,
            locationLabel: `GPS (${pos.coords.latitude.toFixed(3)}, ${pos.coords.longitude.toFixed(3)})`,
            locationUtc: offsetHours >= 7 && offsetHours <= 9 ? offsetHours : 7,
          }));
          showBanner("Koordinat lokasi berhasil diperbarui via GPS.");
        },
        () => {
          showBanner("Izin lokasi ditolak, tetap menggunakan Kabupaten Jember.");
        }
      );
    },
    calendarMethodMode: state.calendarMethodMode,
    setCalendarMethodMode: (calendarMethodMode) =>
      setState((s) => ({ ...s, calendarMethodMode })),
    lfnuDayAdjustment: state.lfnuDayAdjustment,
    setLfnuDayAdjustment: (lfnuDayAdjustment) =>
      setState((s) => ({ ...s, lfnuDayAdjustment })),
    activeHijriMethod,
    personalAgendas: state.personalAgendas,
    addPersonalAgenda: (input) => {
      const next: PersonalKalenderAgenda = {
        id: `ag_p_${Date.now()}`,
        dateKey: input.dateKey,
        title: input.title,
        timeText: input.timeText || "08:00 WIB",
        category: input.category || "Pribadi",
        locationText: input.locationText || "Pesantren / Rumah",
        notes: input.notes,
        createdAtMs: Date.now(),
      };
      setState((s) => ({
        ...s,
        personalAgendas: [next, ...s.personalAgendas],
      }));
      showBanner("Agenda berhasil ditambahkan ke Kalender.");
    },
    deletePersonalAgenda: (id) => {
      setState((s) => ({
        ...s,
        personalAgendas: s.personalAgendas.filter((a) => a.id !== id),
      }));
      showBanner("Agenda dihapus dari Kalender.");
    },
    tasbihSoundEnabled: state.tasbihSoundEnabled,
    setTasbihSoundEnabled: (tasbihSoundEnabled) =>
      setState((s) => ({ ...s, tasbihSoundEnabled })),
    selectedAdzanId: state.selectedAdzanId,
    setSelectedAdzanId: (selectedAdzanId) =>
      setState((s) => ({ ...s, selectedAdzanId })),
    surahs: ALL_114_SURAHS,
    verses: CORE_VERSES,
    doaList: DOA_ZIKIR_LIST,
    articles: INITIAL_ARTICLES,
    learningModules: INITIAL_LEARNING_MODULES,
    bookmarkedVerses: state.bookmarkedVerses,
    toggleBookmarkVerse: (surahNumber, verseNumber) => {
      const key = `${surahNumber}:${verseNumber}`;
      setState((s) => {
        const exists = s.bookmarkedVerses.includes(key);
        return {
          ...s,
          bookmarkedVerses: exists
            ? s.bookmarkedVerses.filter((x) => x !== key)
            : [...s.bookmarkedVerses, key],
        };
      });
    },
    tasbihCount: state.tasbihCount,
    tasbihTarget: state.tasbihTarget,
    incrementTasbih: () => {
      setState((s) => {
        const nextCount = (s.tasbihCount + 1) % (s.tasbihTarget + 1);
        if (s.tasbihSoundEnabled && typeof Audio !== "undefined") {
          const audioSrc =
            nextCount === s.tasbihTarget
              ? "/assets/nu/sounds/tasbih_stop.wav"
              : "/assets/nu/sounds/tasbih_click.wav";
          try {
            const audio = new Audio(audioSrc);
            audio.volume = 0.7;
            void audio.play().catch(() => {});
          } catch {
            // ignore playback errors
          }
        }
        return {
          ...s,
          tasbihCount: nextCount,
        };
      });
    },
    resetTasbih: () => setState((s) => ({ ...s, tasbihCount: 0 })),
    setTasbihTarget: (tasbihTarget) =>
      setState((s) => ({ ...s, tasbihTarget, tasbihCount: 0 })),
    completedModules: state.completedModules,
    completeLearningModule: (moduleId) => {
      setState((s) =>
        s.completedModules.includes(moduleId)
          ? s
          : { ...s, completedModules: [...s.completedModules, moduleId] }
      );
      showBanner("Selamat! Modul pembelajaran ditandai selesai.");
    },
    findLocalIslamicSnippets,
    resetAllDemoData: () => {
      const fresh = createInitialPersistedState();
      setState(fresh);
      setActiveChannelId(fresh.channels[0].id);
      setActiveConversationId(fresh.aiConversations[0].id);
      setSphereQueryFocus(null);
      showBanner("Data lokal dikembalikan ke kondisi awal.");
    },
  };

  return (
    <UkhuwwahContext.Provider value={value}>
      {children}
    </UkhuwwahContext.Provider>
  );
};

export function useUkhuwwah() {
  const ctx = useContext(UkhuwwahContext);
  if (!ctx) throw new Error("useUkhuwwah must be used within UkhuwwahProvider");
  return ctx;
}
