import React, { useMemo, useState } from "react";
import { BookOpen, Plus, Search, Sparkles, X } from "lucide-react";
import { KitabNodeModal } from "../components/ModalsAndSheets";
import { useUkhuwwah } from "../context/UkhuwwahContext";
import { filterKitab, KITAB_CATEGORIES } from "../data/kitabCatalog";
import type { KitabEntry } from "../types/ukhuwwah";

export const KitabScreen: React.FC = () => {
  const { theme, kitabCatalog, submitKnowledgeDoc } = useUkhuwwah();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Semua");
  const [selectedKitab, setSelectedKitab] = useState<KitabEntry | null>(null);
  const [showSubmitModal, setShowSubmitModal] = useState(false);

  const [title, setTitle] = useState("");
  const [sourceOriginal, setSourceOriginal] = useState("");
  const [author, setAuthor] = useState("");
  const [pageRef, setPageRef] = useState("");
  const [docCategory, setDocCategory] = useState("Fikih");
  const [contentSnippet, setContentSnippet] = useState("");

  const filtered = useMemo(
    () => filterKitab(kitabCatalog, query, category),
    [kitabCatalog, query, category]
  );

  const handleSubmitDoc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || contentSnippet.trim().length < 10) return;
    submitKnowledgeDoc({
      title,
      sourceOriginal: sourceOriginal || title,
      author: author || "Kontributor Pesantren",
      publisher: "Jaringan Pesantren Jember",
      edition: "2026",
      year: "2026",
      pageRef,
      hadithNumber: "",
      category: docCategory,
      contentSnippet,
    });
    setTitle("");
    setSourceOriginal("");
    setAuthor("");
    setPageRef("");
    setContentSnippet("");
    setShowSubmitModal(false);
  };

  return (
    <div className="space-y-4 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-extrabold flex items-center gap-2" style={{ color: theme.onBackground }}>
            <BookOpen className="w-5 h-5" style={{ color: theme.accent }} />
            Pustaka Kitab Kuning & Referensi
          </h1>
          <p className="text-xs mt-0.5" style={{ color: theme.onSurfaceMuted }}>
            Katalog turats pesantren & rujukan jaringan terverifikasi untuk Nyantri AI.
          </p>
        </div>
        <button
          onClick={() => setShowSubmitModal(true)}
          className="px-3.5 py-2 rounded-2xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          style={{ backgroundColor: theme.accent, color: theme.onAccent }}
        >
          <Plus className="w-4 h-4" />
          Ajukan Referensi
        </button>
      </div>

      {/* Search */}
      <div
        className="nyantri-glass flex items-center gap-2 px-3.5 py-2.5 rounded-2xl border"
        style={{ backgroundColor: theme.surface, borderColor: theme.glassBorder, boxShadow: theme.glassShadow }}
      >
        <Search className="w-4 h-4" style={{ color: theme.onSurfaceMuted }} />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari judul kitab, pengarang, atau pembahasan..."
          className="w-full bg-transparent text-sm outline-none"
          style={{ color: theme.onSurface }}
        />
      </div>

      {/* Categories */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {KITAB_CATEGORIES.map((cat) => {
          const active = category === cat;
          return (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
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

      {/* List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {filtered.map((kitab) => (
          <button
            key={kitab.id}
            onClick={() => setSelectedKitab(kitab)}
            className="nyantri-glass text-left p-4 rounded-3xl border space-y-2 transition-transform hover:-translate-y-0.5 cursor-pointer"
            style={{ backgroundColor: theme.surface, borderColor: theme.glassBorder, boxShadow: theme.glassShadow }}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-0.5">
                <span
                  className="inline-block px-2 py-0.5 rounded-lg text-[10px] font-bold"
                  style={{
                    backgroundColor: theme.surfaceElevated,
                    color: theme.emphasisText,
                  }}
                >
                  {kitab.category} • {kitab.level}
                </span>
                <h3 className="text-base font-bold pt-1" style={{ color: theme.onSurface }}>
                  {kitab.title}
                </h3>
                <p className="text-xs" style={{ color: theme.onSurfaceMuted }}>
                  {kitab.author}
                </p>
              </div>
              {kitab.arabicTitle && (
                <span dir="rtl" className="font-arabic text-xl leading-[2.2] shrink-0" style={{ color: theme.emphasisText }}>
                  {kitab.arabicTitle}
                </span>
              )}
            </div>
            <p className="text-xs line-clamp-2 leading-relaxed" style={{ color: theme.onSurfaceMuted }}>
              {kitab.summary}
            </p>
            <div className="flex items-center justify-between pt-1 text-[11px] font-semibold" style={{ color: theme.accent }}>
              <span>{kitab.chapters.length} Bab Pilihan</span>
              <span className="flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" />
                Baca & Tanya AI
              </span>
            </div>
          </button>
        ))}
      </div>

      <KitabNodeModal kitab={selectedKitab} onClose={() => setSelectedKitab(null)} />

      {showSubmitModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 backdrop-blur-md"
          onClick={() => setShowSubmitModal(false)}
        >
          <form
            onSubmit={handleSubmitDoc}
            className="nyantri-glass-reading backdrop-blur-xl w-full max-w-lg rounded-3xl p-5 border space-y-3"
            style={{ backgroundColor: theme.surfaceReading, borderColor: theme.glassBorder, boxShadow: theme.glassShadow }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold" style={{ color: theme.onSurface }}>
                Ajukan Referensi Kitab Terverifikasi
              </h3>
              <button type="button" onClick={() => setShowSubmitModal(false)} className="p-1 cursor-pointer">
                <X className="w-5 h-5" style={{ color: theme.onSurfaceMuted }} />
              </button>
            </div>
            <p className="text-xs" style={{ color: theme.onSurfaceMuted }}>
              Kutipan yang disetujui Admin akan masuk ke Pustaka Jaringan dan menjadi rujukan RAG Nyantri AI.
            </p>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Judul Pembahasan / Bab"
              className="w-full px-3 py-2 rounded-xl border text-sm outline-none"
              style={{
                backgroundColor: theme.surfaceElevated,
                borderColor: theme.borderSubtle,
                color: theme.onSurface,
              }}
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                value={sourceOriginal}
                onChange={(e) => setSourceOriginal(e.target.value)}
                placeholder="Nama Kitab Sumber"
                className="px-3 py-2 rounded-xl border text-sm outline-none"
                style={{
                  backgroundColor: theme.surfaceElevated,
                  borderColor: theme.borderSubtle,
                  color: theme.onSurface,
                }}
              />
              <input
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Pengarang / Muallif"
                className="px-3 py-2 rounded-xl border text-sm outline-none"
                style={{
                  backgroundColor: theme.surfaceElevated,
                  borderColor: theme.borderSubtle,
                  color: theme.onSurface,
                }}
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={docCategory}
                onChange={(e) => setDocCategory(e.target.value)}
                className="px-3 py-2 rounded-xl border text-sm outline-none"
                style={{
                  backgroundColor: theme.surfaceElevated,
                  borderColor: theme.borderSubtle,
                  color: theme.onSurface,
                }}
              >
                <option value="Fikih">Fikih</option>
                <option value="Akidah">Akidah</option>
                <option value="Hadis">Hadis</option>
                <option value="Tafsir">Tafsir</option>
                <option value="Adab & Tasawuf">Adab & Tasawuf</option>
              </select>
              <input
                value={pageRef}
                onChange={(e) => setPageRef(e.target.value)}
                placeholder="Halaman / Nomor Hadis"
                className="px-3 py-2 rounded-xl border text-sm outline-none"
                style={{
                  backgroundColor: theme.surfaceElevated,
                  borderColor: theme.borderSubtle,
                  color: theme.onSurface,
                }}
              />
            </div>
            <textarea
              required
              rows={4}
              value={contentSnippet}
              onChange={(e) => setContentSnippet(e.target.value)}
              placeholder="Tuliskan teks kutipan ibarat / terjemahan ringkas yang terverifikasi (minimal 10 karakter)..."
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
              Kirim untuk Kurasi Admin
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
