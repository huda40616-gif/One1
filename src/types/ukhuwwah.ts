export type UkhuwwahRole =
  | "PENGGUNA_UMUM"
  | "SANTRI"
  | "ALUMNI"
  | "USTAZ"
  | "PENGURUS"
  | "PENGASUH"
  | "ADMIN_PONDOK"
  | "ADMIN_KECAMATAN"
  | "ADMIN_KABUPATEN"
  | "SUPER_ADMIN";

export const UKHUWWAH_ROLES: {
  id: UkhuwwahRole;
  displayName: string;
  isAdminTier: boolean;
}[] = [
  { id: "PENGGUNA_UMUM", displayName: "Pengguna Umum", isAdminTier: false },
  { id: "SANTRI", displayName: "Santri", isAdminTier: false },
  { id: "ALUMNI", displayName: "Alumni", isAdminTier: false },
  { id: "USTAZ", displayName: "Ustaz", isAdminTier: false },
  { id: "PENGURUS", displayName: "Pengurus", isAdminTier: false },
  { id: "PENGASUH", displayName: "Pengasuh", isAdminTier: false },
  { id: "ADMIN_PONDOK", displayName: "Admin Pondok", isAdminTier: true },
  { id: "ADMIN_KECAMATAN", displayName: "Admin Kecamatan", isAdminTier: true },
  { id: "ADMIN_KABUPATEN", displayName: "Admin Kabupaten", isAdminTier: true },
  { id: "SUPER_ADMIN", displayName: "Super Admin", isAdminTier: true },
];

export function getRoleDisplayName(role: UkhuwwahRole): string {
  return UKHUWWAH_ROLES.find((r) => r.id === role)?.displayName ?? "Pengguna Umum";
}

export function isAdminRole(role: UkhuwwahRole): boolean {
  return UKHUWWAH_ROLES.find((r) => r.id === role)?.isAdminTier ?? false;
}

export interface UserProfile {
  id: string;
  userId: string;
  displayName: string;
  photoUrl: string;
  role: UkhuwwahRole;
  pesantrenId: string;
  pesantrenName: string;
  kecamatan: string;
  kabupaten: string;
}

export type VerificationStatus =
  | "VERIFIED"
  | "PENDING_VERIFICATION"
  | "REVISION_REQUIRED"
  | "REJECTED"
  | "SUSPENDED";

export interface PesantrenNode {
  id: string;
  ownerUid: string;
  name: string;
  shortCode: string;
  kabupaten: string;
  kecamatan: string;
  address: string;
  latitude: number;
  longitude: number;
  foundedYear: string;
  pengasuh: string;
  registrarName: string;
  publishedStaff: string;
  description: string;
  history: string;
  visionMission: string;
  educationPrograms: string;
  contactPhone: string;
  authorityProofUrl: string;
  authorityProofNote: string;
  additionalInfo: string;
  logoUrl: string;
  adminUids: string[];
  memberUids: string[];
  verificationStatus: VerificationStatus;
  verificationReason: string;
  verifiedByUid: string;
  onlineStatus: "ONLINE" | "OFFLINE";
  memberCount: number;
  networkAngleDeg: number;
  networkRing: number;
  demoOnly: boolean;
}

export function statusDisplayLabel(status: VerificationStatus): string {
  switch (status) {
    case "VERIFIED":
      return "Terverifikasi";
    case "PENDING_VERIFICATION":
      return "Menunggu Verifikasi";
    case "REVISION_REQUIRED":
      return "Perlu Perbaikan Data";
    case "REJECTED":
      return "Ditolak";
    case "SUSPENDED":
      return "Ditangguhkan";
  }
}

export interface PesantrenConnectionEvent {
  id: string;
  senderUid: string;
  fromPesantrenId: string;
  fromPesantrenName: string;
  toPesantrenId: string;
  toPesantrenName: string;
  eventType: string;
  summary: string;
  createdAtMs: number;
}

export interface NetworkQuestion {
  id: string;
  senderUid: string;
  senderName: string;
  senderPesantrenId: string;
  senderPesantrenName: string;
  questionText: string;
  distributionScope: "SINGLE" | "MULTI" | "ALL";
  targetPesantrenIds: string[];
  targetPesantrenNames: string[];
  receivedByPesantrenIds: string[];
  status: string;
  answerCount: number;
  createdAtMs: number;
}

export interface NetworkAnswer {
  id: string;
  questionId: string;
  responderUid: string;
  responderName: string;
  responderRole: string;
  pesantrenId: string;
  pesantrenName: string;
  answerText: string;
  verifiedResponder: boolean;
  createdAtMs: number;
}

export interface NetworkNotification {
  id: string;
  targetPesantrenId: string;
  title: string;
  body: string;
  notifType: "QUESTION_RECEIVED" | "ANSWER_POSTED" | "ANNOUNCEMENT" | "VERIFICATION";
  referenceId: string;
  read: boolean;
  createdAtMs: number;
}

export interface ChatChannel {
  id: string;
  title: string;
  channelType: "ANTAR_PONDOK" | "INTERNAL_PONDOK" | "FORUM_UMUM";
  pesantrenId: string;
  lastMessage: string;
  lastSenderName: string;
  updatedAtMs: number;
}

export interface ChatMessage {
  id: string;
  channelId: string;
  senderUid: string;
  senderName: string;
  senderRole: string;
  senderPesantrenName: string;
  text: string;
  attachmentLabel?: string;
  createdAtMs: number;
}

export interface NetworkAnnouncement {
  id: string;
  authorUid: string;
  authorName: string;
  pesantrenId: string;
  pesantrenName: string;
  scope: "JARINGAN" | "INTERNAL";
  title: string;
  body: string;
  createdAtMs: number;
}

export interface PesantrenAgenda {
  id: string;
  authorUid: string;
  pesantrenId: string;
  pesantrenName: string;
  title: string;
  category: string;
  dateText: string;
  timeText: string;
  locationText: string;
  kecamatan: string;
  crossPesantren: boolean;
}

export interface AiConversationRecord {
  id: string;
  title: string;
  lastQuestion: string;
  updatedAtMs: number;
}

export interface AiMessageRecord {
  id: string;
  conversationId: string;
  role: "user" | "model";
  text: string;
  sourceMode: "VERIFIED_ISLAMIC_REF" | "GENERAL_KNOWLEDGE";
  references: string[];
  reported: boolean;
  createdAtMs: number;
}

export interface VerifiedKnowledgeDoc {
  id: string;
  authorUid: string;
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
  approvalStatus: "APPROVED" | "PENDING" | "REJECTED";
  version: number;
}

export interface AuditLogEntry {
  id: string;
  actorUid: string;
  action: string;
  targetPath: string;
  details: string;
  createdAtMs: number;
}

export interface KitabChapter {
  title: string;
  arabicExcerpt: string;
  explanation: string;
}

export interface KitabEntry {
  id: string;
  title: string;
  arabicTitle: string;
  author: string;
  category: string;
  level: string;
  summary: string;
  chapters: KitabChapter[];
  isFromNetworkRag?: boolean;
}

export interface QuranSurah {
  number: number;
  arabicName: string;
  nameLatin: string;
  meaningId: string;
  revelationPlace: "Makkiyah" | "Madaniyah";
  totalVerses: number;
}

export interface QuranVerse {
  surahNumber: number;
  verseNumber: number;
  textArabic: string;
  transliteration: string;
  translationId: string;
  tafsirShort: string;
}

export interface DoaZikir {
  id: string;
  category: string;
  title: string;
  textArabic: string;
  textLatin: string;
  translationId: string;
  referenceSource: string;
  targetCount: number;
}

export interface IslamicArticle {
  id: string;
  category: string;
  title: string;
  summary: string;
  content: string;
  sourceRef: string;
  readMinutes: number;
}

export interface LearningModule {
  id: string;
  track: string;
  title: string;
  description: string;
  keyPoints: string;
  quizQuestion: string;
  quizOptions: string[];
  correctOptionIndex: number;
}

export type PrayerCalcMethod = "KEMENAG_RI" | "MWL" | "EGYPTIAN";

export interface DailyPrayerSchedule {
  locationName: string;
  latitude: number;
  longitude: number;
  methodLabel: string;
  timezoneLabel?: string;
  imsak: string;
  fajr: string;
  sunrise: string;
  dhuhr: string;
  asr: string;
  maghrib: string;
  isha: string;
  nextPrayerName: string;
  nextPrayerTime: string;
  countdownText: string;
  qiblaDirectionDegrees: number;
}

export interface IslamicCalendarEvent {
  hijriDateLabel: string;
  title: string;
  description: string;
}

export interface HijriDateInfo {
  day: number;
  monthNumber: number;
  monthName: string;
  year: number;
  formattedDate: string;
  upcomingEvents: IslamicCalendarEvent[];
}

export type UkhuwwahTab = "home" | "quran" | "ai" | "kitab" | "ibadah";

export type UkhuwwahRoute =
  | { name: "home" }
  | { name: "quran" }
  | { name: "ai" }
  | { name: "kitab" }
  | { name: "ibadah"; initialTab?: number }
  | { name: "kalender" }
  | { name: "tanyaPondok" }
  | { name: "agendaPondok" }
  | { name: "pengumumanJaringan" }
  | { name: "artikelIlmu" }
  | { name: "khazanah"; initialTab?: number }
  | { name: "network"; initialTab?: number }
  | { name: "settings" }
  | { name: "admin" }
  | { name: "pesantrenProfile"; pesantrenId: string }
  | { name: "questionForum"; initialQuestionId?: string; initialTargetPesantrenId?: string }
  | { name: "notifications" };
