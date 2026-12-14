import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  Building2,
  MapPin,
  MessageSquare,
  Paperclip,
  Plus,
  Search,
  Send,
  ShieldCheck,
  Users,
} from "lucide-react";
import { AnimatedPondokNetworkCanvas } from "../components/AnimatedPondokNetworkCanvas";
import {
  PesantrenLogoBadge,
  PondokNodeModal,
  RegisterPesantrenModal,
} from "../components/ModalsAndSheets";
import { useUkhuwwah } from "../context/UkhuwwahContext";
import { JEMBER_DISTRICTS } from "../data/jemberSeedData";
import type { PesantrenNode } from "../types/ukhuwwah";

export const PesantrenNetworkScreen: React.FC<{ initialTab?: number }> = ({
  initialTab = 0,
}) => {
  const {
    theme,
    goBack,
    navigate,
    verifiedPesantren,
    channels,
    activeChannelId,
    setActiveChannelId,
    messages,
    sendChatMessage,
    createAndOpenChannel,
    userProfile,
  } = useUkhuwwah();

  const [activeTab, setActiveTab] = useState(initialTab);
  const [district, setDistrict] = useState("Semua");
  const [search, setSearch] = useState("");
  const [selectedPondok, setSelectedPondok] = useState<PesantrenNode | null>(
    null
  );
  const [showRegister, setShowRegister] = useState(false);

  // Chat state
  const [chatText, setChatText] = useState("");
  const [attachmentLabel, setAttachmentLabel] = useState("");
  const [showNewChannel, setShowNewChannel] = useState(false);
  const [newChannelTitle, setNewChannelTitle] = useState("");

  const filteredPondok = useMemo(() => {
    const q = search.trim().toLowerCase();
    return verifiedPesantren.filter((p) => {
      const matchDist = district === "Semua" || p.kecamatan === district;
      const matchQ =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.kecamatan.toLowerCase().includes(q) ||
        p.pengasuh.toLowerCase().includes(q);
      return matchDist && matchQ;
    });
  }, [verifiedPesantren, district, search]);

  const activeChannel =
    channels.find((c) => c.id === activeChannelId) ?? channels[0];
  const channelMessages = messages.filter(
    (m) => m.channelId === activeChannel?.id
  );

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeChannel || !chatText.trim()) return;
    sendChatMessage(
      activeChannel.id,
      chatText,
      attachmentLabel.trim() || undefined
    );
    setChatText("");
    setAttachmentLabel("");
  };

  return (
    <div className="space-y-4 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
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
              Jaringan & Komunikasi Pesantren
            </h1>
            <p className="text-xs" style={{ color: theme.onSurfaceMuted }}>
              {verifiedPesantren.length} Pondok Pesantren Terverifikasi Kabupaten Jember
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowRegister(true)}
          className="px-3.5 py-2 rounded-2xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          style={{ backgroundColor: theme.accent, color: theme.onAccent }}
        >
          <Plus className="w-4 h-4" />
          Daftarkan Pondok
        </button>
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={() => setActiveTab(0)}
          className="py-2.5 px-3 rounded-2xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
          style={{
            backgroundColor: activeTab === 0 ? theme.accent : theme.surface,
            color: activeTab === 0 ? theme.onAccent : theme.onSurfaceMuted,
            border: `1px solid ${activeTab === 0 ? theme.accent : theme.borderSubtle}`,
          }}
        >
          <Users className="w-4 h-4" />
          Jaringan Pondok ({verifiedPesantren.length})
        </button>
        <button
          onClick={() => setActiveTab(1)}
          className="py-2.5 px-3 rounded-2xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
          style={{
            backgroundColor: activeTab === 1 ? theme.accent : theme.surface,
            color: activeTab === 1 ? theme.onAccent : theme.onSurfaceMuted,
            border: `1px solid ${activeTab === 1 ? theme.accent : theme.borderSubtle}`,
          }}
        >
          <MessageSquare className="w-4 h-4" />
          Komunikasi Pondok ({channels.length})
        </button>
      </div>

      {activeTab === 0 ? (
        <div className="space-y-4">
          <AnimatedPondokNetworkCanvas
            nodes={filteredPondok.length > 0 ? filteredPondok : verifiedPesantren}
            onNodeClick={(n) => setSelectedPondok(n)}
          />

          {/* Search & District Filter */}
          <div className="space-y-2">
            <div
              className="nyantri-glass flex items-center gap-2 px-3.5 py-2.5 rounded-2xl border"
              style={{ backgroundColor: theme.surface, borderColor: theme.glassBorder, boxShadow: theme.glassShadow }}
            >
              <Search className="w-4 h-4" style={{ color: theme.onSurfaceMuted }} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari pondok, kecamatan, atau nama pengasuh..."
                className="w-full bg-transparent text-sm outline-none"
                style={{ color: theme.onSurface }}
              />
            </div>

            <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
              {JEMBER_DISTRICTS.map((d) => {
                const active = district === d;
                return (
                  <button
                    key={d}
                    onClick={() => setDistrict(d)}
                    className="px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0 cursor-pointer"
                    style={{
                      backgroundColor: active ? theme.accent : theme.surface,
                      color: active ? theme.onAccent : theme.onSurfaceMuted,
                      border: `1px solid ${active ? theme.accent : theme.borderSubtle}`,
                    }}
                  >
                    {d === "Semua" ? "Semua Kecamatan" : d}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Pesantren Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredPondok.map((p) => (
              <div
                key={p.id}
                className="nyantri-glass p-4 rounded-3xl border space-y-3"
                style={{ backgroundColor: theme.surface, borderColor: theme.glassBorder, boxShadow: theme.glassShadow }}
              >
                <div className="flex items-start gap-3">
                  <PesantrenLogoBadge
                    shortCode={p.shortCode}
                    online={p.onlineStatus === "ONLINE"}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <h3 className="text-sm font-bold truncate" style={{ color: theme.onSurface }}>
                        {p.name}
                      </h3>
                      <ShieldCheck className="w-4 h-4 shrink-0" style={{ color: theme.highlight }} />
                    </div>
                    <p className="text-xs flex items-center gap-1 mt-0.5" style={{ color: theme.onSurfaceMuted }}>
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                      Kec. {p.kecamatan} • {p.memberCount} Santri
                    </p>
                    <p className="text-xs mt-1 line-clamp-2" style={{ color: theme.onSurfaceMuted }}>
                      {p.description}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-1">
                  <button
                    onClick={() =>
                      navigate({ name: "pesantrenProfile", pesantrenId: p.id })
                    }
                    className="py-2 rounded-xl text-xs font-bold border cursor-pointer"
                    style={{
                      backgroundColor: theme.surfaceElevated,
                      borderColor: theme.borderSubtle,
                      color: theme.onSurface,
                    }}
                  >
                    Profil
                  </button>
                  <button
                    onClick={() => {
                      createAndOpenChannel(`Forum ${p.name}`, "ANTAR_PONDOK", p.id);
                      setActiveTab(1);
                    }}
                    className="py-2 rounded-xl text-xs font-bold cursor-pointer"
                    style={{ backgroundColor: theme.accentDark, color: theme.onAccentDark }}
                  >
                    Chat
                  </button>
                  <button
                    onClick={() =>
                      navigate({
                        name: "questionForum",
                        initialTargetPesantrenId: p.id,
                      })
                    }
                    className="py-2 rounded-xl text-xs font-bold cursor-pointer"
                    style={{ backgroundColor: theme.accent, color: theme.onAccent }}
                  >
                    Tanya
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* TAB 1: KOMUNIKASI PONDOK */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
          {/* Channels Sidebar */}
          <div
            className="nyantri-glass rounded-3xl p-3.5 border space-y-2.5"
            style={{ backgroundColor: theme.surface, borderColor: theme.glassBorder, boxShadow: theme.glassShadow }}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold" style={{ color: theme.onSurface }}>
                Kanal Komunikasi
              </span>
              <button
                onClick={() => setShowNewChannel((v) => !v)}
                className="px-2 py-1 rounded-lg text-[11px] font-bold cursor-pointer"
                style={{
                  backgroundColor: theme.surfaceElevated,
                  color: theme.emphasisText,
                }}
              >
                + Kanal
              </button>
            </div>

            {showNewChannel && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newChannelTitle.trim()) return;
                  createAndOpenChannel(
                    newChannelTitle.trim(),
                    "ANTAR_PONDOK",
                    userProfile.pesantrenId || "demo_pp_1"
                  );
                  setNewChannelTitle("");
                  setShowNewChannel(false);
                }}
                className="flex gap-1.5"
              >
                <input
                  value={newChannelTitle}
                  onChange={(e) => setNewChannelTitle(e.target.value)}
                  placeholder="Nama kanal baru..."
                  className="flex-1 px-2.5 py-1.5 rounded-xl border text-xs outline-none"
                  style={{
                    backgroundColor: theme.surfaceElevated,
                    borderColor: theme.borderSubtle,
                    color: theme.onSurface,
                  }}
                />
                <button
                  type="submit"
                  className="px-2.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer"
                  style={{ backgroundColor: theme.accent, color: theme.onAccent }}
                >
                  Buat
                </button>
              </form>
            )}

            <div className="space-y-1.5">
              {channels.map((ch) => {
                const active = ch.id === activeChannel?.id;
                return (
                  <button
                    key={ch.id}
                    onClick={() => setActiveChannelId(ch.id)}
                    className="w-full text-left p-2.5 rounded-2xl border cursor-pointer space-y-0.5"
                    style={{
                      backgroundColor: active ? theme.accent : theme.surfaceElevated,
                      borderColor: active ? theme.accent : theme.borderSubtle,
                      color: active ? theme.onAccent : theme.onSurface,
                    }}
                  >
                    <div className="text-xs font-bold truncate">{ch.title}</div>
                    <div className="text-[11px] opacity-80 truncate">
                      {ch.lastSenderName}: {ch.lastMessage}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Chat Room */}
          <div
            className="nyantri-glass-reading backdrop-blur-xl lg:col-span-2 rounded-3xl p-4 border flex flex-col h-[460px]"
            style={{ backgroundColor: theme.surfaceReading, borderColor: theme.glassBorder, boxShadow: theme.glassShadow }}
          >
            {activeChannel && (
              <>
                <div
                  className="pb-3 border-b flex items-center justify-between"
                  style={{ borderColor: theme.borderSubtle }}
                >
                  <div>
                    <h3 className="text-sm font-bold flex items-center gap-1.5" style={{ color: theme.onSurface }}>
                      <Building2 className="w-4 h-4" style={{ color: theme.accent }} />
                      {activeChannel.title}
                    </h3>
                    <span className="text-[11px]" style={{ color: theme.onSurfaceMuted }}>
                      {activeChannel.channelType.replace(/_/g, " ")}
                    </span>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto py-3 space-y-3">
                  {channelMessages.map((m) => {
                    const isMine = m.senderUid === userProfile.userId;
                    return (
                      <div
                        key={m.id}
                        className={`flex ${isMine ? "justify-end" : "justify-start"}`}
                      >
                        <div
                          className="max-w-[82%] rounded-2xl p-3 border space-y-1"
                          style={{
                            backgroundColor: isMine
                              ? theme.accent
                              : theme.surfaceElevated,
                            borderColor: isMine
                              ? theme.accent
                              : theme.borderSubtle,
                            color: isMine ? theme.onAccent : theme.onSurface,
                          }}
                        >
                          <div className="text-[10px] font-bold opacity-85">
                            {m.senderName} • {m.senderPesantrenName}
                          </div>
                          <div className="text-xs leading-relaxed">{m.text}</div>
                          {m.attachmentLabel && (
                            <div className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-black/15 text-[10px] font-semibold">
                              <Paperclip className="w-3 h-3" />
                              {m.attachmentLabel}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <form onSubmit={handleSendChat} className="pt-2 space-y-1.5">
                  <div className="flex gap-2">
                    <input
                      value={chatText}
                      onChange={(e) => setChatText(e.target.value)}
                      placeholder="Tulis pesan antarpesantren dengan santun..."
                      className="flex-1 px-3.5 py-2.5 rounded-2xl border text-xs outline-none"
                      style={{
                        backgroundColor: theme.surfaceElevated,
                        borderColor: theme.borderSubtle,
                        color: theme.onSurface,
                      }}
                    />
                    <button
                      type="submit"
                      className="px-4 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-1 cursor-pointer"
                      style={{ backgroundColor: theme.accent, color: theme.onAccent }}
                    >
                      <Send className="w-3.5 h-3.5" />
                      Kirim
                    </button>
                  </div>
                  <input
                    value={attachmentLabel}
                    onChange={(e) => setAttachmentLabel(e.target.value)}
                    placeholder="Opsional: nama lampiran kitab/dokumen (mis. Undangan.pdf)"
                    className="w-full px-3 py-1.5 rounded-xl border text-[11px] outline-none"
                    style={{
                      backgroundColor: theme.surfaceElevated,
                      borderColor: theme.borderSubtle,
                      color: theme.onSurfaceMuted,
                    }}
                  />
                </form>
              </>
            )}
          </div>
        </div>
      )}

      <PondokNodeModal node={selectedPondok} onClose={() => setSelectedPondok(null)} />
      <RegisterPesantrenModal
        open={showRegister}
        onClose={() => setShowRegister(false)}
      />
    </div>
  );
};
