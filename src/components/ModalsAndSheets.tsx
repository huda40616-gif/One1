import React, { useState } from "react";
import {
  BookOpen,
  Building2,
  CheckCircle2,
  MapPin,
  MessageSquare,
  Phone,
  Send,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { JEMBER_DISTRICTS } from "../data/jemberSeedData";
import { useUkhuwwah } from "../context/UkhuwwahContext";
import {
  statusDisplayLabel,
  type KitabEntry,
  type PesantrenNode,
} from "../types/ukhuwwah";

export const PesantrenLogoBadge: React.FC<{
  shortCode: string;
  size?: "sm" | "md" | "lg";
  online?: boolean;
}> = ({ shortCode, size = "md", online = true }) => {
  const { theme } = useUkhuwwah();
  const dims =
    size === "sm"
      ? "w-8 h-8 text-[10px]"
      : size === "lg"
      ? "w-14 h-14 text-sm"
      : "w-11 h-11 text-xs";

  return (
    <div className="relative shrink-0">
      <div
        className={`${dims} rounded-full flex items-center justify-center font-extrabold border-2 shadow-sm`}
        style={{
          backgroundColor: theme.accentDark,
          borderColor: theme.highlight,
          color: theme.onAccentDark,
        }}
      >
        {shortCode.slice(0, 4)}
      </div>
      <span
        className="absolute bottom-0 right-0 w-3 h-3 rounded-full border-2"
        style={{
          backgroundColor: online ? theme.highlight : theme.neutralMuted,
          borderColor: "rgba(255, 248, 232, 0.72)",
          boxShadow: online ? `0 0 8px ${theme.highlight}` : "none",
        }}
      />
    </div>
  );
};

export const PondokNodeModal: React.FC<{
  node: PesantrenNode | null;
  onClose: () => void;
}> = ({ node, onClose }) => {
  const { theme, navigate, createAndOpenChannel } = useUkhuwwah();
  if (!node) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 p-3 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="nyantri-glass-reading backdrop-blur-xl w-full max-w-lg max-h-[85dvh] overflow-y-auto mb-2 sm:mb-0 rounded-3xl p-5 border space-y-4"
        style={{
          backgroundColor: theme.surfaceReading,
          borderColor: theme.glassBorder,
          boxShadow: theme.glassShadow,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <PesantrenLogoBadge
              shortCode={node.shortCode}
              size="lg"
              online={node.onlineStatus === "ONLINE"}
            />
            <div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <h3 className="text-lg font-bold" style={{ color: theme.onSurface }}>
                  {node.name}
                </h3>
                {node.verificationStatus === "VERIFIED" && (
                  <ShieldCheck className="w-4 h-4" style={{ color: theme.success }} />
                )}
              </div>
              <p className="text-xs flex items-center gap-1 mt-0.5" style={{ color: theme.onSurfaceMuted }}>
                <MapPin className="w-3.5 h-3.5" />
                Kec. {node.kecamatan}, {node.kabupaten}
              </p>
              <span
                className="inline-block mt-1 px-2 py-0.5 rounded-lg text-[11px] font-semibold"
                style={{
                  backgroundColor: theme.surfaceElevated,
                  color: theme.emphasisText,
                }}
              >
                {statusDisplayLabel(node.verificationStatus)} • {node.memberCount} Santri
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl cursor-pointer"
            style={{ color: theme.onSurfaceMuted }}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div
          className="rounded-2xl p-3.5 text-sm space-y-2 border"
          style={{
            backgroundColor: theme.surfaceElevated,
            borderColor: theme.borderSubtle,
            color: theme.onSurface,
          }}
        >
          <p className="leading-relaxed">{node.description}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-xs" style={{ color: theme.onSurfaceMuted }}>
            <div className="flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" />
              <span>Pengasuh: {node.pengasuh}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5" />
              <span>{node.contactPhone}</span>
            </div>
            <div className="flex items-center gap-1.5 sm:col-span-2">
              <Building2 className="w-3.5 h-3.5" />
              <span>Program: {node.educationPrograms}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <button
            onClick={() => {
              onClose();
              navigate({ name: "pesantrenProfile", pesantrenId: node.id });
            }}
            className="px-3 py-2.5 rounded-2xl text-xs font-bold border cursor-pointer"
            style={{
              backgroundColor: theme.surfaceElevated,
              borderColor: theme.borderSubtle,
              color: theme.onSurface,
            }}
          >
            Lihat Profil
          </button>
          <button
            onClick={() => {
              createAndOpenChannel(`Forum ${node.name}`, "ANTAR_PONDOK", node.id);
              onClose();
              navigate({ name: "network", initialTab: 1 });
            }}
            className="px-3 py-2.5 rounded-2xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            style={{ backgroundColor: theme.accentDark, color: theme.onAccentDark }}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            Chat Pondok
          </button>
          <button
            onClick={() => {
              onClose();
              navigate({ name: "questionForum", initialTargetPesantrenId: node.id });
            }}
            className="px-3 py-2.5 rounded-2xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            style={{ backgroundColor: theme.accent, color: theme.onAccent }}
          >
            <Send className="w-3.5 h-3.5" />
            Tanya Pondok
          </button>
        </div>
      </div>
    </div>
  );
};

export const KitabNodeModal: React.FC<{
  kitab: KitabEntry | null;
  onClose: () => void;
}> = ({ kitab, onClose }) => {
  const { theme, askUkhuwwahAi, navigate } = useUkhuwwah();
  if (!kitab) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 p-3 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="nyantri-glass-reading backdrop-blur-xl w-full max-w-lg max-h-[85dvh] overflow-y-auto mb-2 sm:mb-0 rounded-3xl p-5 border space-y-4"
        style={{
          backgroundColor: theme.surfaceReading,
          borderColor: theme.glassBorder,
          boxShadow: theme.glassShadow,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5" style={{ color: theme.accent }} />
              <span
                className="px-2 py-0.5 rounded-lg text-[11px] font-bold"
                style={{
                  backgroundColor: theme.surfaceElevated,
                  color: theme.emphasisText,
                }}
              >
                {kitab.category} • {kitab.level}
              </span>
            </div>
            <h3 className="text-lg font-bold mt-1.5" style={{ color: theme.onSurface }}>
              {kitab.title}
            </h3>
            {kitab.arabicTitle && (
              <p dir="rtl" className="font-arabic text-xl leading-[2.25] mt-0.5 text-right" style={{ color: theme.emphasisText }}>
                {kitab.arabicTitle}
              </p>
            )}
            <p className="text-xs mt-1" style={{ color: theme.onSurfaceMuted }}>
              Karya: {kitab.author}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl cursor-pointer"
            style={{ color: theme.onSurfaceMuted }}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-sm leading-relaxed" style={{ color: theme.onSurface }}>
          {kitab.summary}
        </p>

        <div className="space-y-3">
          {kitab.chapters.map((chap, idx) => (
            <div
              key={idx}
              className="rounded-2xl p-3.5 border space-y-2"
              style={{
                backgroundColor: theme.surfaceElevated,
                borderColor: theme.borderSubtle,
              }}
            >
              <div className="text-xs font-bold" style={{ color: theme.emphasisText }}>
                {chap.title}
              </div>
              {chap.arabicExcerpt && (
                <p dir="rtl" className="font-arabic text-xl leading-[2.3] text-right" style={{ color: theme.onSurface }}>
                  {chap.arabicExcerpt}
                </p>
              )}
              <p className="text-xs leading-relaxed" style={{ color: theme.onSurfaceMuted }}>
                {chap.explanation}
              </p>
            </div>
          ))}
        </div>

        <button
          onClick={() => {
            const prompt = `Jelaskan pokok pembahasan kitab ${kitab.title} karya ${kitab.author} dan penerapannya untuk santri masa kini.`;
            onClose();
            navigate({ name: "ai" });
            askUkhuwwahAi(prompt);
          }}
          className="w-full py-3 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 cursor-pointer shadow-sm"
          style={{ backgroundColor: theme.accent, color: theme.onAccent }}
        >
          <Sparkles className="w-4 h-4" style={{ color: theme.highlight }} />
          Diskusikan Kitab Ini dengan Nyantri AI
        </button>
      </div>
    </div>
  );
};

export const RegisterPesantrenModal: React.FC<{
  open: boolean;
  onClose: () => void;
}> = ({ open, onClose }) => {
  const { theme, registerPesantren } = useUkhuwwah();
  const [name, setName] = useState("");
  const [shortCode, setShortCode] = useState("");
  const [kecamatan, setKecamatan] = useState("Sumbersari");
  const [address, setAddress] = useState("");
  const [foundedYear, setFoundedYear] = useState("");
  const [pengasuh, setPengasuh] = useState("");
  const [educationPrograms, setEducationPrograms] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [description, setDescription] = useState("");

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !pengasuh.trim()) return;
    registerPesantren({
      name,
      shortCode,
      kecamatan,
      address,
      foundedYear,
      pengasuh,
      educationPrograms,
      description:
        description || `Pondok Pesantren di Kecamatan ${kecamatan}, Kabupaten Jember.`,
      contactPhone,
    });
    setName("");
    setShortCode("");
    setAddress("");
    setPengasuh("");
    setDescription("");
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 backdrop-blur-md"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        className="nyantri-glass-reading backdrop-blur-xl w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl p-5 border space-y-3"
        style={{
          backgroundColor: theme.surfaceReading,
          borderColor: theme.glassBorder,
          boxShadow: theme.glassShadow,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold" style={{ color: theme.onSurface }}>
            Daftarkan Pondok Pesantren
          </h3>
          <button type="button" onClick={onClose} className="p-1 cursor-pointer">
            <X className="w-5 h-5" style={{ color: theme.onSurfaceMuted }} />
          </button>
        </div>
        <p className="text-xs" style={{ color: theme.onSurfaceMuted }}>
          Pengajuan akan masuk antrean verifikasi Admin Kabupaten Jember sebelum tampil di jaringan publik.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nama Pondok (misal: PP Al-Fatah)"
            className="sm:col-span-2 px-3 py-2 rounded-xl border text-sm outline-none"
            style={{
              backgroundColor: theme.surfaceElevated,
              borderColor: theme.borderSubtle,
              color: theme.onSurface,
            }}
          />
          <input
            value={shortCode}
            onChange={(e) => setShortCode(e.target.value)}
            placeholder="Kode (ALFT)"
            maxLength={8}
            className="px-3 py-2 rounded-xl border text-sm outline-none uppercase"
            style={{
              backgroundColor: theme.surfaceElevated,
              borderColor: theme.borderSubtle,
              color: theme.onSurface,
            }}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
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
          <input
            value={foundedYear}
            onChange={(e) => setFoundedYear(e.target.value)}
            placeholder="Tahun Berdiri (mis. 1998)"
            className="px-3 py-2 rounded-xl border text-sm outline-none"
            style={{
              backgroundColor: theme.surfaceElevated,
              borderColor: theme.borderSubtle,
              color: theme.onSurface,
            }}
          />
        </div>

        <input
          required
          value={pengasuh}
          onChange={(e) => setPengasuh(e.target.value)}
          placeholder="Nama Pengasuh / Kiai"
          className="w-full px-3 py-2 rounded-xl border text-sm outline-none"
          style={{
            backgroundColor: theme.surfaceElevated,
            borderColor: theme.borderSubtle,
            color: theme.onSurface,
          }}
        />
        <input
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Alamat Lengkap Pondok"
          className="w-full px-3 py-2 rounded-xl border text-sm outline-none"
          style={{
            backgroundColor: theme.surfaceElevated,
            borderColor: theme.borderSubtle,
            color: theme.onSurface,
          }}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <input
            value={educationPrograms}
            onChange={(e) => setEducationPrograms(e.target.value)}
            placeholder="Program (Tahfidz, Diniyah...)"
            className="px-3 py-2 rounded-xl border text-sm outline-none"
            style={{
              backgroundColor: theme.surfaceElevated,
              borderColor: theme.borderSubtle,
              color: theme.onSurface,
            }}
          />
          <input
            value={contactPhone}
            onChange={(e) => setContactPhone(e.target.value)}
            placeholder="No. Telepon / WA Resmi"
            className="px-3 py-2 rounded-xl border text-sm outline-none"
            style={{
              backgroundColor: theme.surfaceElevated,
              borderColor: theme.borderSubtle,
              color: theme.onSurface,
            }}
          />
        </div>
        <textarea
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Deskripsi singkat sejarah & profil pesantren..."
          className="w-full px-3 py-2 rounded-xl border text-sm outline-none resize-none"
          style={{
            backgroundColor: theme.surfaceElevated,
            borderColor: theme.borderSubtle,
            color: theme.onSurface,
          }}
        />

        <button
          type="submit"
          className="w-full py-3 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
          style={{ backgroundColor: theme.accent, color: theme.onAccent }}
        >
          <CheckCircle2 className="w-4 h-4" />
          Ajukan Verifikasi Pondok
        </button>
      </form>
    </div>
  );
};
