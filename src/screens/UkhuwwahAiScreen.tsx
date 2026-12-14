import React, { useEffect, useRef, useState } from "react";
import {
  BookCheck,
  Flag,
  Send,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { KnowledgePesantrenSphere3D } from "../components/KnowledgePesantrenSphere3D";
import {
  KitabNodeModal,
  PondokNodeModal,
} from "../components/ModalsAndSheets";
import { useUkhuwwah } from "../context/UkhuwwahContext";
import type { KitabEntry, PesantrenNode } from "../types/ukhuwwah";

const SUGGESTED_PROMPTS = [
  "Apa saja rukun wudu menurut kitab Safinatun Najah?",
  "Bagaimana hukum jamak dan qasar salat bagi santri musafir menurut Mazhab Syafi'i?",
  "Jelaskan adab menuntut ilmu dan menghormati guru dalam Ta'limul Muta'allim.",
  "Apa dalil Al-Qur'an dan hadis tentang menjaga ukhuwah Islamiyah?",
];

export const UkhuwwahAiScreen: React.FC = () => {
  const {
    theme,
    activeAiMessages,
    aiStreamState,
    askUkhuwwahAi,
    reportAiMessage,
  } = useUkhuwwah();

  const [input, setInput] = useState("");
  const [selectedPondok, setSelectedPondok] = useState<PesantrenNode | null>(null);
  const [selectedKitab, setSelectedKitab] = useState<KitabEntry | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeAiMessages.length, aiStreamState.partialText]);

  const isBusy =
    aiStreamState.status === "loading" || aiStreamState.status === "streaming";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isBusy) return;
    const q = input.trim();
    setInput("");
    askUkhuwwahAi(q);
  };

  const headerTitle = (
    <>
      <h1 className="text-base sm:text-lg font-extrabold flex items-center gap-1.5 leading-tight" style={{ color: theme.onBackground }}>
        <Sparkles className="w-4 h-4 shrink-0" style={{ color: theme.highlight }} />
        Nyantri AI
      </h1>
      <p className="text-[11px] leading-snug" style={{ color: theme.onSurfaceMuted }}>
        Asisten keislaman berbasis referensi Al-Qur'an, Hadis, Ijma', dan Qiyas.
      </p>
    </>
  );

  const unifiedText = "#F7F3EA";
  const unifiedMuted = "rgba(247, 243, 234, 0.78)";

  const messagesInner = (
    <>
      {activeAiMessages.length === 0 && aiStreamState.status === "idle" && (
        <div className="h-full flex flex-col items-center justify-center text-center p-2 sm:p-4 space-y-1.5">
          <Sparkles className="w-6 h-6" style={{ color: theme.highlight }} />
          <p className="text-xs sm:text-sm font-bold" style={{ color: unifiedText }}>
            Mulai Konsultasi Keislaman & Kepesantrenan
          </p>
          <p className="text-[11px] sm:text-xs max-w-md leading-snug" style={{ color: unifiedMuted }}>
            Ajukan pertanyaan fikih, akidah, tasawuf, atau rujukan kitab kuning. Jawaban akan memprioritaskan database terverifikasi Nyantri.
          </p>
        </div>
      )}

      {activeAiMessages.map((msg) => {
        const isUser = msg.role === "user";
        return (
          <div
            key={msg.id}
            className={`flex ${isUser ? "justify-end" : "justify-start"}`}
          >
            <div
              className="max-w-[92%] sm:max-w-[80%] rounded-xl p-2.5 space-y-1.5"
              style={{
                backgroundColor: theme.canvasBg,
                color: unifiedText,
              }}
            >
              {isUser && (
                <div
                  className="text-[10px] font-bold text-right"
                  style={{ color: theme.highlight }}
                >
                  Pertanyaan Anda
                </div>
              )}

              {!isUser && (
                <div className="flex items-center justify-between gap-2 text-[10px] font-bold">
                  <span
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full"
                    style={{
                      backgroundColor: theme.canvasBg,
                      color: theme.highlight,
                    }}
                  >
                    {msg.sourceMode === "VERIFIED_ISLAMIC_REF" ? (
                      <ShieldCheck className="w-3 h-3" />
                    ) : (
                      <BookCheck className="w-3 h-3" />
                    )}
                    {msg.sourceMode === "VERIFIED_ISLAMIC_REF"
                      ? "Referensi Islam Terverifikasi"
                      : "Pengetahuan Umum"}
                  </span>

                  <button
                    onClick={() => reportAiMessage(msg.id)}
                    disabled={msg.reported}
                    className="flex items-center gap-1 opacity-75 hover:opacity-100 cursor-pointer disabled:opacity-40"
                    style={{ color: unifiedMuted }}
                  >
                    <Flag className="w-3 h-3" />
                    {msg.reported ? "Dilaporkan" : "Laporkan"}
                  </button>
                </div>
              )}

              <div className="text-xs sm:text-sm whitespace-pre-wrap leading-relaxed">
                {msg.text}
              </div>

              {!isUser && msg.references.length > 0 && (
                <div
                  className="pt-2 text-[11px] space-y-0.5"
                  style={{ color: unifiedMuted }}
                >
                  <div className="font-bold">Sumber Rujukan:</div>
                  {msg.references.map((r, i) => (
                    <div key={i}>• {r}</div>
                  ))}
                </div>
              )}
            </div>
          </div>
        );
      })}

      {aiStreamState.status === "loading" && (
        <div className="flex justify-start">
          <div
            className="rounded-2xl p-3.5 text-xs animate-pulse"
            style={{
              backgroundColor: theme.canvasBg,
              color: unifiedMuted,
            }}
          >
            Menelusuri kitab rujukan & menyusun jawaban Nyantri AI...
          </div>
        </div>
      )}

      {aiStreamState.status === "streaming" && (
        <div className="flex justify-start">
          <div
            className="max-w-[92%] sm:max-w-[80%] rounded-xl p-2.5 text-xs sm:text-sm whitespace-pre-wrap leading-relaxed"
            style={{
              backgroundColor: theme.canvasBg,
              color: unifiedText,
            }}
          >
            {aiStreamState.partialText}
          </div>
        </div>
      )}

      {aiStreamState.status === "error" && (
        <div
          className="p-2.5 rounded-xl text-xs font-medium"
          style={{
            backgroundColor: theme.canvasBg,
            color: "#F7A89E",
          }}
        >
          {aiStreamState.errorMessage}
        </div>
      )}

      <div ref={endRef} />
    </>
  );

  return (
    <div className="flex-1 min-h-0 flex flex-col gap-1.5 sm:gap-2 overflow-hidden">
      <KnowledgePesantrenSphere3D
        embeddedInAiScreen
        headerContent={headerTitle}
        canvasOverlay={
          <div
            className="flex-1 min-h-0 overflow-y-auto p-2.5 sm:p-3 space-y-2.5"
            style={{
              backgroundColor: theme.canvasBg,
              color: unifiedText,
            }}
          >
            {messagesInner}
          </div>
        }
        onSelectKitab={(k) => setSelectedKitab(k)}
        onSelectPondok={(p) => setSelectedPondok(p)}
        onOpenFullAi={() => {}}
      />

      {/* Composer */}
      <form onSubmit={handleSubmit} className="flex gap-1.5 shrink-0">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Tulis pertanyaan keislaman atau kitab kuning..."
          className="nyantri-glass flex-1 min-w-0 px-3 py-2 rounded-xl border text-xs sm:text-sm outline-none"
          style={{
            backgroundColor: theme.surface,
            borderColor: theme.glassBorder,
            color: theme.onSurface,
          }}
        />
        <button
          type="submit"
          disabled={isBusy || !input.trim()}
          className="px-3.5 py-2 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shrink-0"
          style={{ backgroundColor: theme.accent, color: theme.onAccent }}
        >
          <Send className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          Kirim
        </button>
      </form>

      {/* Suggested Prompts */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar shrink-0">
        {SUGGESTED_PROMPTS.map((p) => (
          <button
            key={p}
            disabled={isBusy}
            onClick={() => askUkhuwwahAi(p)}
            className="px-2.5 py-1 rounded-lg text-[10px] font-medium shrink-0 border cursor-pointer disabled:opacity-50"
            style={{
              backgroundColor: theme.surfaceElevated,
              borderColor: theme.borderSubtle,
              color: theme.emphasisText,
            }}
          >
            {p}
          </button>
        ))}
      </div>

      <PondokNodeModal node={selectedPondok} onClose={() => setSelectedPondok(null)} />
      <KitabNodeModal kitab={selectedKitab} onClose={() => setSelectedKitab(null)} />
    </div>
  );
};
