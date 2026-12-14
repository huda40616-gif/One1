import React, { useState } from "react";
import {
  ArrowLeft,
  CalendarDays,
  Megaphone,
  Newspaper,
  Plus,
  Send,
  X,
} from "lucide-react";
import { useUkhuwwah } from "../context/UkhuwwahContext";
import { JEMBER_DISTRICTS } from "../data/jemberSeedData";
import type { IslamicArticle } from "../types/ukhuwwah";

export const TanyaPondokScreen: React.FC = () => {
  const {
    theme,
    goBack,
    navigate,
    verifiedPesantren,
    questions,
    askNetworkQuestion,
  } = useUkhuwwah();

  const [questionText, setQuestionText] = useState("");
  const [scope, setScope] = useState<"SINGLE" | "MULTI" | "ALL">("SINGLE");
  const [selectedTargets, setSelectedTargets] = useState<string[]>(() =>
    verifiedPesantren[0] ? [verifiedPesantren[0].id] : []
  );

  const toggleTarget = (id: string) => {
    if (scope === "SINGLE") {
      setSelectedTargets([id]);
    } else {
      setSelectedTargets((prev) =>
        prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
      );
    }
  };

  const handleSendQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!questionText.trim()) return;
    const qId = askNetworkQuestion({
      questionText,
      scope,
      targetIds: selectedTargets,
    });
    setQuestionText("");
    navigate({ name: "questionForum", initialQuestionId: qId });
  };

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
          <div>
            <h1 className="text-lg font-extrabold" style={{ color: theme.onBackground }}>
              Kirim Pertanyaan ke Jaringan Pondok
            </h1>
            <p className="text-xs" style={{ color: theme.onSurfaceMuted }}>
              Ajukan pertanyaan fikih atau kepesantrenan ke 1 pondok, beberapa, atau seluruh jaringan Jember.
            </p>
          </div>
        </div>
        <button
          onClick={() => navigate({ name: "questionForum" })}
          className="text-xs font-bold underline shrink-0 cursor-pointer"
          style={{ color: theme.highlight }}
        >
          Buka Forum
        </button>
      </div>

      <section
        className="nyantri-glass rounded-3xl p-4 sm:p-5 border space-y-3"
        style={{ backgroundColor: theme.surface, borderColor: theme.glassBorder, boxShadow: theme.glassShadow }}
      >
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: "SINGLE", label: "1 Pondok Tujuan" },
              { id: "MULTI", label: "Pilih Beberapa" },
              { id: "ALL", label: "Semua Pondok Jember" },
            ] as const
          ).map((opt) => {
            const active = scope === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setScope(opt.id)}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer"
                style={{
                  backgroundColor: active ? theme.accent : theme.surfaceElevated,
                  color: active ? theme.onAccent : theme.onSurfaceMuted,
                  border: `1px solid ${active ? theme.accent : theme.borderSubtle}`,
                }}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {scope !== "ALL" && (
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {verifiedPesantren.map((p) => {
              const selected = selectedTargets.includes(p.id);
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => toggleTarget(p.id)}
                  className="shrink-0 px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer"
                  style={{
                    backgroundColor: selected ? theme.accentDark : theme.surfaceElevated,
                    color: selected ? theme.onAccentDark : theme.onSurface,
                    borderColor: selected ? theme.accentDark : theme.borderSubtle,
                  }}
                >
                  {p.shortCode} • {p.kecamatan}
                </button>
              );
            })}
          </div>
        )}

        <form onSubmit={handleSendQuestion} className="flex flex-col sm:flex-row gap-2">
          <textarea
            rows={3}
            value={questionText}
            onChange={(e) => setQuestionText(e.target.value)}
            placeholder="Tulis pertanyaan Bahtsul Masail atau informasi kegiatan untuk pondok tujuan..."
            className="flex-1 px-3.5 py-2.5 rounded-2xl border text-sm outline-none resize-none"
            style={{
              backgroundColor: theme.surfaceElevated,
              borderColor: theme.borderSubtle,
              color: theme.onSurface,
            }}
          />
          <button
            type="submit"
            className="px-5 py-2.5 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 shrink-0 cursor-pointer"
            style={{ backgroundColor: theme.accent, color: theme.onAccent }}
          >
            <Send className="w-4 h-4" />
            Salurkan
          </button>
        </form>
      </section>

      <section
        className="nyantri-glass rounded-3xl p-4 sm:p-5 border space-y-3"
        style={{ backgroundColor: theme.surface, borderColor: theme.glassBorder, boxShadow: theme.glassShadow }}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold" style={{ color: theme.onSurface }}>
            Aktivitas Terbaru Forum Jaringan
          </h2>
          <button
            onClick={() => navigate({ name: "questionForum" })}
            className="text-xs font-semibold underline cursor-pointer"
            style={{ color: theme.emphasisText }}
          >
            Lihat Semua ({questions.length})
          </button>
        </div>
        <div className="space-y-2.5">
          {questions.slice(0, 4).map((q) => (
            <button
              key={q.id}
              onClick={() =>
                navigate({ name: "questionForum", initialQuestionId: q.id })
              }
              className="w-full text-left p-3.5 rounded-2xl border transition-colors hover:brightness-105 cursor-pointer space-y-1.5"
              style={{
                backgroundColor: theme.surfaceElevated,
                borderColor: theme.glassBorder,
              }}
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-bold flex items-center gap-1.5" style={{ color: theme.emphasisText }}>
                  <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: theme.highlight }} />
                  {q.senderPesantrenName}
                </span>
                <span
                  className="px-2.5 py-0.5 rounded-full text-[10px] font-bold"
                  style={{
                    backgroundColor: `${theme.highlight}26`,
                    color: theme.emphasisText,
                    border: `1px solid ${theme.highlight}55`,
                  }}
                >
                  {q.answerCount} Jawaban
                </span>
              </div>
              <p className="text-sm line-clamp-2" style={{ color: theme.onSurface }}>
                {q.questionText}
              </p>
              <p className="text-[11px]" style={{ color: theme.onSurfaceMuted }}>
                Tujuan: {q.targetPesantrenNames.join(", ")}
              </p>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};

export const AgendaPondokScreen: React.FC = () => {
  const { theme, goBack, agendas, addAgenda } = useUkhuwwah();
  const [showAgendaModal, setShowAgendaModal] = useState(false);
  const [agTitle, setAgTitle] = useState("");
  const [agDate, setAgDate] = useState("");
  const [agTime, setAgTime] = useState("");
  const [agLocation, setAgLocation] = useState("");
  const [agKecamatan, setAgKecamatan] = useState("Sumbersari");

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
            <CalendarDays className="w-5 h-5" style={{ color: theme.highlight }} />
            Agenda Pesantren Jember
          </h1>
        </div>
        <button
          onClick={() => setShowAgendaModal(true)}
          className="px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer"
          style={{
            backgroundColor: theme.highlight,
            color: theme.onHighlight,
          }}
        >
          <Plus className="w-3.5 h-3.5" />
          Tambah
        </button>
      </div>

      <div className="space-y-2.5">
        {agendas.map((ag) => (
          <div
            key={ag.id}
            className="nyantri-glass p-4 rounded-2xl border space-y-1"
            style={{
              backgroundColor: theme.surface,
              borderColor: theme.glassBorder,
              boxShadow: theme.glassShadow,
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold" style={{ color: theme.emphasisText }}>
                {ag.pesantrenName}
              </span>
              <span
                className="text-[10px] font-semibold px-2 py-0.5 rounded-lg"
                style={{ backgroundColor: `${theme.highlight}33`, color: theme.onSurface }}
              >
                {ag.category}
              </span>
            </div>
            <div className="text-sm font-bold" style={{ color: theme.onSurface }}>
              {ag.title}
            </div>
            <div className="text-xs" style={{ color: theme.onSurfaceMuted }}>
              {ag.dateText} • {ag.timeText} • {ag.locationText}
            </div>
          </div>
        ))}
      </div>

      {showAgendaModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 backdrop-blur-md"
          onClick={() => setShowAgendaModal(false)}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!agTitle.trim()) return;
              addAgenda({
                title: agTitle,
                category: "Pengajian",
                dateText: agDate || "Segera",
                timeText: agTime || "19:30 WIB",
                locationText: agLocation || "Masjid Pesantren",
                kecamatan: agKecamatan,
                crossPesantren: true,
              });
              setAgTitle("");
              setAgDate("");
              setAgTime("");
              setAgLocation("");
              setShowAgendaModal(false);
            }}
            className="nyantri-glass-reading backdrop-blur-xl w-full max-w-md rounded-3xl p-5 border space-y-3"
            style={{ backgroundColor: theme.surfaceReading, borderColor: theme.glassBorder, boxShadow: theme.glassShadow }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-bold" style={{ color: theme.onSurface }}>
              Tambah Agenda Pesantren
            </h3>
            <input
              required
              value={agTitle}
              onChange={(e) => setAgTitle(e.target.value)}
              placeholder="Nama Acara / Kajian Kitab"
              className="w-full px-3 py-2 rounded-xl border text-sm outline-none"
              style={{
                backgroundColor: theme.surfaceElevated,
                borderColor: theme.borderSubtle,
                color: theme.onSurface,
              }}
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                value={agDate}
                onChange={(e) => setAgDate(e.target.value)}
                placeholder="Tanggal (Ahad, 27 Des)"
                className="px-3 py-2 rounded-xl border text-sm outline-none"
                style={{
                  backgroundColor: theme.surfaceElevated,
                  borderColor: theme.borderSubtle,
                  color: theme.onSurface,
                }}
              />
              <input
                value={agTime}
                onChange={(e) => setAgTime(e.target.value)}
                placeholder="Waktu (08:30 WIB)"
                className="px-3 py-2 rounded-xl border text-sm outline-none"
                style={{
                  backgroundColor: theme.surfaceElevated,
                  borderColor: theme.borderSubtle,
                  color: theme.onSurface,
                }}
              />
            </div>
            <input
              value={agLocation}
              onChange={(e) => setAgLocation(e.target.value)}
              placeholder="Lokasi Acara"
              className="w-full px-3 py-2 rounded-xl border text-sm outline-none"
              style={{
                backgroundColor: theme.surfaceElevated,
                borderColor: theme.borderSubtle,
                color: theme.onSurface,
              }}
            />
            <select
              value={agKecamatan}
              onChange={(e) => setAgKecamatan(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border text-sm outline-none"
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
            <button
              type="submit"
              className="w-full py-2.5 rounded-2xl font-bold text-sm cursor-pointer"
              style={{ backgroundColor: theme.accent, color: theme.onAccent }}
            >
              Simpan Agenda
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export const PengumumanJaringanScreen: React.FC = () => {
  const { theme, goBack, announcements, addAnnouncement } = useUkhuwwah();
  const [showAnnModal, setShowAnnModal] = useState(false);
  const [annTitle, setAnnTitle] = useState("");
  const [annBody, setAnnBody] = useState("");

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
            <Megaphone className="w-5 h-5" style={{ color: theme.highlight }} />
            Pengumuman Jaringan
          </h1>
        </div>
        <button
          onClick={() => setShowAnnModal(true)}
          className="px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer"
          style={{
            backgroundColor: theme.highlight,
            color: theme.onHighlight,
          }}
        >
          <Plus className="w-3.5 h-3.5" />
          Siarkan
        </button>
      </div>

      <div className="space-y-2.5">
        {announcements.map((ann) => (
          <div
            key={ann.id}
            className="nyantri-glass p-4 rounded-2xl border space-y-1.5"
            style={{
              backgroundColor: theme.surface,
              borderColor: theme.glassBorder,
              boxShadow: theme.glassShadow,
            }}
          >
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-bold" style={{ color: theme.emphasisText }}>
                {ann.pesantrenName}
              </span>
              <span style={{ color: theme.onSurfaceMuted }}>{ann.scope}</span>
            </div>
            <div className="text-sm font-bold" style={{ color: theme.onSurface }}>
              {ann.title}
            </div>
            <p className="text-xs leading-relaxed" style={{ color: theme.onSurfaceMuted }}>
              {ann.body}
            </p>
          </div>
        ))}
      </div>

      {showAnnModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 backdrop-blur-md"
          onClick={() => setShowAnnModal(false)}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!annTitle.trim() || !annBody.trim()) return;
              addAnnouncement(annTitle, annBody, "JARINGAN");
              setAnnTitle("");
              setAnnBody("");
              setShowAnnModal(false);
            }}
            className="nyantri-glass-reading backdrop-blur-xl w-full max-w-md rounded-3xl p-5 border space-y-3"
            style={{ backgroundColor: theme.surfaceReading, borderColor: theme.glassBorder, boxShadow: theme.glassShadow }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-bold" style={{ color: theme.onSurface }}>
              Terbitkan Pengumuman Jaringan
            </h3>
            <input
              required
              value={annTitle}
              onChange={(e) => setAnnTitle(e.target.value)}
              placeholder="Judul Pengumuman"
              className="w-full px-3 py-2 rounded-xl border text-sm outline-none"
              style={{
                backgroundColor: theme.surfaceElevated,
                borderColor: theme.borderSubtle,
                color: theme.onSurface,
              }}
            />
            <textarea
              required
              rows={3}
              value={annBody}
              onChange={(e) => setAnnBody(e.target.value)}
              placeholder="Isi pengumuman resmi untuk jaringan pesantren..."
              className="w-full px-3 py-2 rounded-xl border text-sm outline-none resize-none"
              style={{
                backgroundColor: theme.surfaceElevated,
                borderColor: theme.borderSubtle,
                color: theme.onSurface,
              }}
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-2xl font-bold text-sm cursor-pointer"
              style={{ backgroundColor: theme.accent, color: theme.onAccent }}
            >
              Publikasikan Pengumuman
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export const ArtikelIlmuScreen: React.FC = () => {
  const { theme, goBack, articles } = useUkhuwwah();
  const [selectedArticle, setSelectedArticle] = useState<IslamicArticle | null>(null);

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
        <h1 className="text-lg font-extrabold flex items-center gap-2" style={{ color: theme.onBackground }}>
          <Newspaper className="w-5 h-5" style={{ color: theme.highlight }} />
          Wawasan & Artikel Keilmuan
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {articles.map((art) => (
          <button
            key={art.id}
            onClick={() => setSelectedArticle(art)}
            className="nyantri-glass text-left p-4 rounded-3xl border space-y-2 cursor-pointer transition-transform hover:-translate-y-0.5"
            style={{
              backgroundColor: theme.surface,
              borderColor: theme.glassBorder,
              boxShadow: theme.glassShadow,
            }}
          >
            <span
              className="inline-block px-2 py-0.5 rounded-lg text-[10px] font-bold"
              style={{
                backgroundColor: theme.surfaceElevated,
                color: theme.emphasisText,
              }}
            >
              {art.category} • {art.readMinutes} menit baca
            </span>
            <h3 className="text-sm font-bold leading-snug" style={{ color: theme.onSurface }}>
              {art.title}
            </h3>
            <p className="text-xs line-clamp-2" style={{ color: theme.onSurfaceMuted }}>
              {art.summary}
            </p>
          </button>
        ))}
      </div>

      {selectedArticle && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 backdrop-blur-md"
          onClick={() => setSelectedArticle(null)}
        >
          <div
            className="nyantri-glass-reading backdrop-blur-xl w-full max-w-lg rounded-3xl p-5 border space-y-3"
            style={{ backgroundColor: theme.surfaceReading, borderColor: theme.glassBorder, boxShadow: theme.glassShadow }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2">
              <span className="text-xs font-bold" style={{ color: theme.emphasisText }}>
                {selectedArticle.category} • {selectedArticle.sourceRef}
              </span>
              <button onClick={() => setSelectedArticle(null)} className="p-1 cursor-pointer">
                <X className="w-5 h-5" style={{ color: theme.onSurfaceMuted }} />
              </button>
            </div>
            <h3 className="text-lg font-bold" style={{ color: theme.onSurface }}>
              {selectedArticle.title}
            </h3>
            <p className="text-sm leading-relaxed" style={{ color: theme.onSurface }}>
              {selectedArticle.content}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
