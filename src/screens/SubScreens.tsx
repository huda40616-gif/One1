import React, { useState } from "react";
import {
  ArrowLeft,
  Bell,
  BookCheck,
  Building2,
  CheckCheck,
  CheckCircle2,
  History,
  MapPin,
  MessageSquare,
  Phone,
  RotateCcw,
  Send,
  ShieldAlert,
  ShieldCheck,
  Users,
  XCircle,
} from "lucide-react";
import { PesantrenLogoBadge } from "../components/ModalsAndSheets";
import { NyantriLogotype } from "../components/NyantriBrandLogo";
import { useUkhuwwah } from "../context/UkhuwwahContext";
import { JEMBER_DISTRICTS } from "../data/jemberSeedData";
import { UKHUWWAH_THEMES } from "../theme/ukhuwwahTheme";
import {
  statusDisplayLabel,
  UKHUWWAH_ROLES,
  type UkhuwwahRole,
} from "../types/ukhuwwah";

export const PesantrenProfileScreen: React.FC<{ pesantrenId: string }> = ({
  pesantrenId,
}) => {
  const {
    theme,
    goBack,
    navigate,
    pesantrenList,
    createAndOpenChannel,
  } = useUkhuwwah();
  const node = pesantrenList.find((p) => p.id === pesantrenId);

  if (!node) {
    return (
      <div className="space-y-4">
        <button onClick={goBack} className="flex items-center gap-1.5 text-sm font-bold cursor-pointer" style={{ color: theme.onSurface }}>
          <ArrowLeft className="w-4 h-4" /> Kembali
        </button>
        <p className="text-sm" style={{ color: theme.onSurfaceMuted }}>
          Profil pesantren tidak ditemukan.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-8">
      <button
        onClick={goBack}
        className="flex items-center gap-1.5 px-3 py-2 rounded-2xl border text-xs font-bold cursor-pointer"
        style={{
          backgroundColor: theme.surface,
          borderColor: theme.borderSubtle,
          color: theme.onSurface,
        }}
      >
        <ArrowLeft className="w-4 h-4" />
        Kembali
      </button>

      <div
        className="nyantri-glass rounded-3xl overflow-hidden border"
        style={{ backgroundColor: theme.surface, borderColor: theme.glassBorder, boxShadow: theme.glassShadow }}
      >
        <div className="h-40 relative">
          <img
            src="/assets/images/img_pesantren_banner.jpg"
            alt={node.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />
          <div className="absolute bottom-3 left-4 right-4 flex items-end gap-3 text-white">
            <PesantrenLogoBadge
              shortCode={node.shortCode}
              size="lg"
              online={node.onlineStatus === "ONLINE"}
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h1 className="text-lg font-extrabold truncate">{node.name}</h1>
                {node.verificationStatus === "VERIFIED" && (
                  <ShieldCheck className="w-4 h-4 shrink-0" style={{ color: theme.highlight }} />
                )}
              </div>
              <p className="text-xs text-white/85 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                Kec. {node.kecamatan}, {node.kabupaten}
              </p>
            </div>
          </div>
        </div>

        <div className="p-5 space-y-4">
          <div className="flex flex-wrap gap-2 text-xs">
            <span
              className="px-2.5 py-1 rounded-xl font-bold"
              style={{
                backgroundColor: theme.surfaceElevated,
                color: theme.emphasisText,
              }}
            >
              {statusDisplayLabel(node.verificationStatus)}
            </span>
            <span
              className="px-2.5 py-1 rounded-xl font-semibold"
              style={{
                backgroundColor: theme.surfaceElevated,
                color: theme.onSurface,
              }}
            >
              Berdiri {node.foundedYear}
            </span>
            <span
              className="px-2.5 py-1 rounded-xl font-semibold"
              style={{
                backgroundColor: theme.surfaceElevated,
                color: theme.onSurface,
              }}
            >
              {node.memberCount} Santri
            </span>
          </div>

          <p className="text-sm leading-relaxed" style={{ color: theme.onSurface }}>
            {node.description}
          </p>

          <div
            className="rounded-2xl p-4 border space-y-2 text-xs"
            style={{
              backgroundColor: theme.surfaceElevated,
              borderColor: theme.borderSubtle,
              color: theme.onSurface,
            }}
          >
            <div><strong>Pengasuh:</strong> {node.pengasuh}</div>
            <div><strong>Dewan Pengurus:</strong> {node.publishedStaff}</div>
            <div><strong>Alamat:</strong> {node.address}</div>
            <div><strong>Program Pendidikan:</strong> {node.educationPrograms}</div>
            <div><strong>Visi & Misi:</strong> {node.visionMission}</div>
            <div><strong>Sejarah Singkat:</strong> {node.history}</div>
            <div className="flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5" />
              <span>{node.contactPhone}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              onClick={() => {
                createAndOpenChannel(`Forum ${node.name}`, "ANTAR_PONDOK", node.id);
                navigate({ name: "network", initialTab: 1 });
              }}
              className="py-3 rounded-2xl font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
              style={{ backgroundColor: theme.accentDark, color: theme.onAccentDark }}
            >
              <MessageSquare className="w-4 h-4" />
              Buka Kanal Komunikasi Pondok
            </button>
            <button
              onClick={() =>
                navigate({
                  name: "questionForum",
                  initialTargetPesantrenId: node.id,
                })
              }
              className="py-3 rounded-2xl font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
              style={{ backgroundColor: theme.accent, color: theme.onAccent }}
            >
              <Send className="w-4 h-4" />
              Ajukan Pertanyaan ke Pondok Ini
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const QuestionForumScreen: React.FC<{
  initialQuestionId?: string;
  initialTargetPesantrenId?: string;
}> = ({ initialQuestionId, initialTargetPesantrenId }) => {
  const {
    theme,
    goBack,
    navigate,
    questions,
    answers,
    verifiedPesantren,
    askNetworkQuestion,
    postAnswer,
  } = useUkhuwwah();

  const [selectedQId, setSelectedQId] = useState<string>(
    initialQuestionId || questions[0]?.id || ""
  );
  const [newQText, setNewQText] = useState("");
  const [targetId, setTargetId] = useState<string>(
    initialTargetPesantrenId || verifiedPesantren[0]?.id || ""
  );
  const [answerInput, setAnswerInput] = useState("");

  const activeQuestion =
    questions.find((q) => q.id === selectedQId) ?? questions[0];
  const activeAnswers = answers.filter(
    (a) => a.questionId === activeQuestion?.id
  );

  return (
    <div className="space-y-4 pb-8">
      <div className="flex items-center gap-2">
        <button
          onClick={goBack}
          className="p-2 rounded-2xl border cursor-pointer"
          style={{
            backgroundColor: theme.surface,
            borderColor: theme.borderSubtle,
            color: theme.onSurface,
          }}
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <h1 className="text-lg font-extrabold" style={{ color: theme.onBackground }}>
            Forum Bahtsul Masail & Tanya Jaringan
          </h1>
          <p className="text-xs" style={{ color: theme.onSurfaceMuted }}>
            Diskusi fikih dan kepesantrenan antarpondok Jember dengan penanggap terverifikasi.
          </p>
        </div>
      </div>

      {/* New Question Composer */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!newQText.trim()) return;
          const qId = askNetworkQuestion({
            questionText: newQText,
            scope: targetId === "ALL" ? "ALL" : "SINGLE",
            targetIds: targetId === "ALL" ? [] : [targetId],
          });
          setSelectedQId(qId);
          setNewQText("");
        }}
        className="nyantri-glass rounded-3xl p-4 border space-y-2.5"
        style={{ backgroundColor: theme.surface, borderColor: theme.glassBorder, boxShadow: theme.glassShadow }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold" style={{ color: theme.onSurface }}>
            Ajukan Pertanyaan Baru
          </span>
          <select
            value={targetId}
            onChange={(e) => setTargetId(e.target.value)}
            className="px-2.5 py-1.5 rounded-xl border text-xs outline-none"
            style={{
              backgroundColor: theme.surfaceElevated,
              borderColor: theme.borderSubtle,
              color: theme.onSurface,
            }}
          >
            <option value="ALL">Seluruh Pondok Jember</option>
            {verifiedPesantren.map((p) => (
              <option key={p.id} value={p.id}>
                Tujuan: {p.name}
              </option>
            ))}
          </select>
        </div>
        <div className="flex gap-2">
          <input
            value={newQText}
            onChange={(e) => setNewQText(e.target.value)}
            placeholder="Tulis pertanyaan fikih atau kepesantrenan..."
            className="flex-1 px-3.5 py-2.5 rounded-2xl border text-sm outline-none"
            style={{
              backgroundColor: theme.surfaceElevated,
              borderColor: theme.borderSubtle,
              color: theme.onSurface,
            }}
          />
          <button
            type="submit"
            className="px-4 py-2.5 rounded-2xl font-bold text-xs cursor-pointer"
            style={{ backgroundColor: theme.accent, color: theme.onAccent }}
          >
            Kirim
          </button>
        </div>
      </form>

      {/* Split View: Questions List & Thread */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="space-y-2">
          {questions.map((q) => {
            const active = q.id === activeQuestion?.id;
            return (
              <button
                key={q.id}
                onClick={() => setSelectedQId(q.id)}
                className="w-full text-left p-3.5 rounded-2xl border space-y-1 cursor-pointer"
                style={{
                  backgroundColor: active ? theme.accent : theme.surface,
                  borderColor: active ? theme.accent : theme.borderSubtle,
                  color: active ? theme.onAccent : theme.onSurface,
                }}
              >
                <div className="flex items-center justify-between text-[11px] font-bold">
                  <span className="truncate">{q.senderPesantrenName}</span>
                  <span>{q.answerCount} Jwb</span>
                </div>
                <p className="text-xs line-clamp-2 opacity-95">{q.questionText}</p>
              </button>
            );
          })}
        </div>

        <div
          className="nyantri-glass-reading backdrop-blur-xl lg:col-span-2 rounded-3xl p-4 sm:p-5 border space-y-4"
          style={{ backgroundColor: theme.surfaceReading, borderColor: theme.glassBorder, boxShadow: theme.glassShadow }}
        >
          {activeQuestion && (
            <>
              <div className="space-y-2 pb-3 border-b" style={{ borderColor: theme.borderSubtle }}>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <button
                    onClick={() =>
                      navigate({
                        name: "pesantrenProfile",
                        pesantrenId: activeQuestion.senderPesantrenId,
                      })
                    }
                    className="font-bold underline cursor-pointer"
                    style={{ color: theme.emphasisText }}
                  >
                    {activeQuestion.senderName} • {activeQuestion.senderPesantrenName}
                  </button>
                  <span style={{ color: theme.onSurfaceMuted }}>
                    Tujuan: {activeQuestion.targetPesantrenNames.join(", ")}
                  </span>
                </div>
                <p className="text-base font-bold leading-relaxed" style={{ color: theme.onSurface }}>
                  {activeQuestion.questionText}
                </p>
              </div>

              <div className="space-y-3">
                <h3 className="text-xs font-bold" style={{ color: theme.onSurfaceMuted }}>
                  Tanggapan & Jawaban ({activeAnswers.length})
                </h3>
                {activeAnswers.map((ans) => (
                  <div
                    key={ans.id}
                    className="p-3.5 rounded-2xl border space-y-1.5"
                    style={{
                      backgroundColor: theme.surfaceElevated,
                      borderColor: theme.borderSubtle,
                    }}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-1.5 font-bold" style={{ color: theme.emphasisText }}>
                        <span>{ans.responderName}</span>
                        {ans.verifiedResponder && (
                          <ShieldCheck className="w-3.5 h-3.5" style={{ color: theme.success }} />
                        )}
                      </div>
                      <span className="text-[11px]" style={{ color: theme.onSurfaceMuted }}>
                        {ans.responderRole} • {ans.pesantrenName}
                      </span>
                    </div>
                    <p className="text-sm leading-relaxed" style={{ color: theme.onSurface }}>
                      {ans.answerText}
                    </p>
                  </div>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!answerInput.trim()) return;
                  postAnswer(activeQuestion.id, answerInput);
                  setAnswerInput("");
                }}
                className="flex gap-2 pt-2"
              >
                <input
                  value={answerInput}
                  onChange={(e) => setAnswerInput(e.target.value)}
                  placeholder="Tulis tanggapan berdasar kitab rujukan..."
                  className="flex-1 px-3.5 py-2.5 rounded-2xl border text-sm outline-none"
                  style={{
                    backgroundColor: theme.surfaceElevated,
                    borderColor: theme.borderSubtle,
                    color: theme.onSurface,
                  }}
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-2xl font-bold text-xs cursor-pointer"
                  style={{ backgroundColor: theme.accent, color: theme.onAccent }}
                >
                  Jawab
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export const NotificationsScreen: React.FC = () => {
  const {
    theme,
    goBack,
    navigate,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
  } = useUkhuwwah();

  return (
    <div className="space-y-4 pb-8">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            onClick={goBack}
            className="p-2 rounded-2xl border cursor-pointer"
            style={{
              backgroundColor: theme.surface,
              borderColor: theme.borderSubtle,
              color: theme.onSurface,
            }}
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <h1 className="text-lg font-extrabold flex items-center gap-2" style={{ color: theme.onBackground }}>
            <Bell className="w-5 h-5" style={{ color: theme.accent }} />
            Notifikasi Jaringan
          </h1>
        </div>
        <button
          onClick={markAllNotificationsRead}
          className="px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer"
          style={{
            backgroundColor: theme.surface,
            color: theme.emphasisText,
            border: `1px solid ${theme.borderSubtle}`,
          }}
        >
          <CheckCheck className="w-3.5 h-3.5" />
          Tandai Semua Dibaca
        </button>
      </div>

      <div className="space-y-2.5">
        {notifications.map((n) => (
          <button
            key={n.id}
            onClick={() => {
              markNotificationRead(n.id);
              if (n.notifType === "QUESTION_RECEIVED" || n.notifType === "ANSWER_POSTED") {
                navigate({ name: "questionForum", initialQuestionId: n.referenceId });
              } else {
                navigate({ name: "network", initialTab: 0 });
              }
            }}
            className="nyantri-glass w-full text-left p-4 rounded-2xl border space-y-1 cursor-pointer"
            style={{
              backgroundColor: n.read ? theme.surface : theme.surfaceElevated,
              borderColor: n.read ? theme.glassBorder : theme.highlight,
              boxShadow: theme.glassShadow,
            }}
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold" style={{ color: theme.onSurface }}>
                {n.title}
              </span>
              {!n.read && (
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{
                    backgroundColor: theme.highlight,
                    boxShadow: `0 0 8px ${theme.highlight}`,
                  }}
                />
              )}
            </div>
            <p className="text-xs" style={{ color: theme.onSurfaceMuted }}>
              {n.body}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
};

export const SettingsScreen: React.FC = () => {
  const {
    theme,
    setThemeId,
    goBack,
    navigate,
    userProfile,
    updateUserProfile,
    switchRole,
    isAdmin,
    reducedMotion,
    setReducedMotion,
    pesantrenList,
    resetAllDemoData,
  } = useUkhuwwah();

  const [displayName, setDisplayName] = useState(userProfile.displayName);
  const [kecamatan, setKecamatan] = useState(userProfile.kecamatan);

  return (
    <div className="space-y-4 pb-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            onClick={goBack}
            className="p-2 rounded-2xl border cursor-pointer"
            style={{
              backgroundColor: theme.surface,
              borderColor: theme.borderSubtle,
              color: theme.onSurface,
            }}
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <h1 className="text-lg font-extrabold" style={{ color: theme.onBackground }}>
            Pengaturan & Profil Akun
          </h1>
        </div>

        {isAdmin && (
          <button
            onClick={() => navigate({ name: "admin" })}
            className="px-3 py-2 rounded-2xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            style={{ backgroundColor: theme.accent, color: theme.onAccent }}
          >
            <ShieldAlert className="w-4 h-4" />
            Buka Admin
          </button>
        )}
      </div>

      {/* Theme Picker */}
      <section
        className="nyantri-glass rounded-3xl p-4 sm:p-5 border space-y-3"
        style={{ backgroundColor: theme.surface, borderColor: theme.glassBorder, boxShadow: theme.glassShadow }}
      >
        <h2 className="text-base font-bold" style={{ color: theme.onSurface }}>
          Tema Visual Nyantri (5 Pilihan)
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {UKHUWWAH_THEMES.map((t) => {
            const active = t.id === theme.id;
            return (
              <button
                key={t.id}
                onClick={() => setThemeId(t.id)}
                className="text-left p-3.5 rounded-2xl border-2 flex items-center gap-3 cursor-pointer transition-transform active:scale-98"
                style={{
                  background: t.bgGradient,
                  borderColor: active ? t.highlight : t.glassBorder,
                  color: t.onBackground,
                }}
              >
                <div
                  className="w-8 h-8 rounded-full border-2 shrink-0"
                  style={{ backgroundColor: t.accent, borderColor: t.highlight }}
                />
                <div className="min-w-0">
                  <div className="text-xs font-bold truncate">{t.displayName}</div>
                  <div className="text-[11px] opacity-80 truncate">{t.subtitle}</div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Profile & Role Switcher */}
      <section
        className="nyantri-glass rounded-3xl p-4 sm:p-5 border space-y-3"
        style={{ backgroundColor: theme.surface, borderColor: theme.glassBorder, boxShadow: theme.glassShadow }}
      >
        <h2 className="text-base font-bold" style={{ color: theme.onSurface }}>
          Identitas & Peran Ekosistem
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <input
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="Nama Tampilan"
            className="px-3 py-2 rounded-xl border text-sm outline-none"
            style={{
              backgroundColor: theme.surfaceElevated,
              borderColor: theme.borderSubtle,
              color: theme.onSurface,
            }}
          />
          <select
            value={kecamatan}
            onChange={(e) => setKecamatan(e.target.value)}
            className="px-3 py-2 rounded-xl border text-sm outline-none"
            style={{
              backgroundColor: theme.surfaceElevated,
              borderColor: theme.borderSubtle,
              color: theme.onSurface,
            }}
          >
            {JEMBER_DISTRICTS.filter((d) => d !== "Semua").map((d) => (
              <option key={d} value={d}>
                Kec. {d}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <label className="text-xs font-semibold block mb-1" style={{ color: theme.onSurfaceMuted }}>
              Pondok Pesantren Asal
            </label>
            <select
              value={userProfile.pesantrenId}
              onChange={(e) => {
                const found = pesantrenList.find((p) => p.id === e.target.value);
                if (found) {
                  updateUserProfile({
                    pesantrenId: found.id,
                    pesantrenName: found.name,
                  });
                }
              }}
              className="w-full px-3 py-2 rounded-xl border text-sm outline-none"
              style={{
                backgroundColor: theme.surfaceElevated,
                borderColor: theme.borderSubtle,
                color: theme.onSurface,
              }}
            >
              {pesantrenList.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold block mb-1" style={{ color: theme.onSurfaceMuted }}>
              Peran Aktif (RBAC)
            </label>
            <select
              value={userProfile.role}
              onChange={(e) => switchRole(e.target.value as UkhuwwahRole)}
              className="w-full px-3 py-2 rounded-xl border text-sm outline-none"
              style={{
                backgroundColor: theme.surfaceElevated,
                borderColor: theme.borderSubtle,
                color: theme.onSurface,
              }}
            >
              {UKHUWWAH_ROLES.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.displayName} {r.isAdminTier ? "(Admin)" : ""}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          onClick={() => updateUserProfile({ displayName, kecamatan })}
          className="px-4 py-2.5 rounded-2xl font-bold text-xs cursor-pointer"
          style={{ backgroundColor: theme.accent, color: theme.onAccent }}
        >
          Simpan Perubahan Profil
        </button>
      </section>

      {/* Accessibility & Reset */}
      <section
        className="nyantri-glass rounded-3xl p-4 sm:p-5 border space-y-3"
        style={{ backgroundColor: theme.surface, borderColor: theme.glassBorder, boxShadow: theme.glassShadow }}
      >
        <label className="flex items-center justify-between cursor-pointer">
          <div>
            <div className="text-sm font-bold" style={{ color: theme.onSurface }}>
              Kurangi Animasi (Reduced Motion)
            </div>
            <div className="text-xs" style={{ color: theme.onSurfaceMuted }}>
              Hentikan putaran otomatis Bola Ilmu 3D dan denyut jaringan.
            </div>
          </div>
          <input
            type="checkbox"
            checked={reducedMotion}
            onChange={(e) => setReducedMotion(e.target.checked)}
            className="w-5 h-5"
            style={{ accentColor: theme.highlight }}
          />
        </label>

        <div className="pt-2 border-t flex justify-end" style={{ borderColor: theme.glassBorder }}>
          <button
            onClick={resetAllDemoData}
            className="px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 border cursor-pointer"
            style={{
              backgroundColor: theme.surfaceElevated,
              borderColor: theme.glassBorder,
              color: theme.onSurfaceMuted,
            }}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Data Lokal ke Awal
          </button>
        </div>
      </section>

      {/* Tentang Aplikasi Nyantri */}
      <section
        className="nyantri-glass rounded-3xl p-5 border space-y-3"
        style={{ backgroundColor: theme.surface, borderColor: theme.glassBorder, boxShadow: theme.glassShadow }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <NyantriLogotype theme={theme} size="md" />
          <span
            className="px-3 py-1 rounded-full text-[11px] font-bold"
            style={{ backgroundColor: `${theme.highlight}29`, color: theme.highlight }}
          >
            Ekosistem Pesantren Nusantara
          </span>
        </div>
        <p className="text-xs leading-relaxed" style={{ color: theme.onSurfaceMuted }}>
          Nyantri adalah platform terpadu jaringan pondok pesantren, Al-Qur'an Digital LPMQ Isep Misbah (114 Surah), direktori Tahlil, Doa & Wirid, jadwal salat 489 kota/kabupaten Indonesia, serta asisten keislaman Nyantri AI dengan visualisasi Bola Ilmu 3D.
        </p>
      </section>
    </div>
  );
};

export const AdminDashboardScreen: React.FC = () => {
  const {
    theme,
    goBack,
    pesantrenList,
    updatePesantrenVerification,
    knowledgeDocs,
    reviewKnowledgeDoc,
    auditLogs,
  } = useUkhuwwah();

  const [tab, setTab] = useState<"pondok" | "rag" | "logs">("pondok");

  return (
    <div className="space-y-4 pb-8">
      <div className="flex items-center gap-2">
        <button
          onClick={goBack}
          className="p-2 rounded-2xl border cursor-pointer"
          style={{
            backgroundColor: theme.surface,
            borderColor: theme.borderSubtle,
            color: theme.onSurface,
          }}
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <h1 className="text-lg font-extrabold flex items-center gap-2" style={{ color: theme.onBackground }}>
            <ShieldAlert className="w-5 h-5" style={{ color: theme.highlight }} />
            Dashboard Verifikasi & Tata Kelola Admin
          </h1>
          <p className="text-xs" style={{ color: theme.onSurfaceMuted }}>
            Verifikasi pondok pesantren, kurasi referensi kitab AI, dan log audit sistem.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {[
          { id: "pondok" as const, label: `Pondok (${pesantrenList.length})`, icon: Building2 },
          { id: "rag" as const, label: `Referensi AI (${knowledgeDocs.length})`, icon: BookCheck },
          { id: "logs" as const, label: `Audit Log (${auditLogs.length})`, icon: History },
        ].map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className="py-2.5 px-2 rounded-2xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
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

      {tab === "pondok" && (
        <div className="space-y-2.5">
          {pesantrenList.map((p) => (
            <div
              key={p.id}
              className="nyantri-glass p-4 rounded-3xl border space-y-2.5"
              style={{ backgroundColor: theme.surface, borderColor: theme.glassBorder, boxShadow: theme.glassShadow }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold" style={{ color: theme.onSurface }}>
                    {p.name} ({p.shortCode})
                  </h3>
                  <p className="text-xs" style={{ color: theme.onSurfaceMuted }}>
                    Kec. {p.kecamatan} • Pengasuh: {p.pengasuh}
                  </p>
                </div>
                <span
                  className="px-2.5 py-1 rounded-full text-[11px] font-bold"
                  style={{
                    backgroundColor: theme.surfaceElevated,
                    color: theme.emphasisText,
                  }}
                >
                  {statusDisplayLabel(p.verificationStatus)}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() =>
                    updatePesantrenVerification(p.id, "VERIFIED", "Disetujui Admin Kabupaten")
                  }
                  className="px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer"
                  style={{ backgroundColor: theme.success, color: theme.onHighlight }}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Verifikasi
                </button>
                <button
                  onClick={() =>
                    updatePesantrenVerification(
                      p.id,
                      "REVISION_REQUIRED",
                      "Lengkapi surat tugas pengurus"
                    )
                  }
                  className="px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer"
                  style={{ backgroundColor: theme.highlight, color: theme.onHighlight }}
                >
                  Minta Perbaikan
                </button>
                <button
                  onClick={() =>
                    updatePesantrenVerification(p.id, "REJECTED", "Data belum valid")
                  }
                  className="px-3 py-1.5 rounded-xl text-xs font-bold text-white flex items-center gap-1 cursor-pointer"
                  style={{ backgroundColor: theme.danger }}
                >
                  <XCircle className="w-3.5 h-3.5" />
                  Tolak
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "rag" && (
        <div className="space-y-2.5">
          {knowledgeDocs.map((doc) => (
            <div
              key={doc.id}
              className="nyantri-glass p-4 rounded-3xl border space-y-2"
              style={{ backgroundColor: theme.surface, borderColor: theme.glassBorder, boxShadow: theme.glassShadow }}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold" style={{ color: theme.onSurface }}>
                    {doc.title}
                  </h3>
                  <p className="text-xs" style={{ color: theme.onSurfaceMuted }}>
                    {doc.sourceOriginal} • {doc.author} ({doc.category})
                  </p>
                </div>
                <span
                  className="px-2.5 py-0.5 rounded-full text-[10px] font-bold"
                  style={{
                    backgroundColor: theme.surfaceElevated,
                    color: theme.emphasisText,
                  }}
                >
                  {doc.approvalStatus} v{doc.version}
                </span>
              </div>
              <p className="text-xs leading-relaxed" style={{ color: theme.onSurface }}>
                {doc.contentSnippet}
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => reviewKnowledgeDoc(doc.id, "APPROVED")}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer"
                  style={{ backgroundColor: theme.success, color: theme.onHighlight }}
                >
                  Setujui untuk RAG AI
                </button>
                <button
                  onClick={() => reviewKnowledgeDoc(doc.id, "REJECTED")}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold text-white cursor-pointer"
                  style={{ backgroundColor: theme.danger }}
                >
                  Tolak
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "logs" && (
        <div className="space-y-2">
          {auditLogs.map((log) => (
            <div
              key={log.id}
              className="p-3.5 rounded-2xl border flex items-start justify-between gap-3"
              style={{ backgroundColor: theme.surface, borderColor: theme.borderSubtle }}
            >
              <div>
                <div className="text-xs font-bold" style={{ color: theme.emphasisText }}>
                  {log.action}
                </div>
                <div className="text-xs mt-0.5" style={{ color: theme.onSurface }}>
                  {log.details}
                </div>
                <div className="text-[11px] mt-0.5" style={{ color: theme.onSurfaceMuted }}>
                  {log.targetPath} • Aktor: {log.actorUid}
                </div>
              </div>
              <Users className="w-4 h-4 shrink-0" style={{ color: theme.onSurfaceMuted }} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
