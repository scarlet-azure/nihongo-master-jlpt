"use client";

import { Pencil, Plus, Trash2, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import {
  JLPT_LEVELS,
  type GrammarItem,
  type KanjiItem,
  type QuestionItem,
  type VocabItem,
} from "@/types/jlpt";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

export type CmsType = "vocabularies" | "kanjis" | "grammars" | "questions";

const POS_OPTIONS = ["Frasa Harian", "Kata Benda", "Kata Kerja", "Kata Sifat", "Ungkapan"];
const Q_CATEGORIES = ["goi", "bunpou", "dokkai", "choukai", "susun_kalimat"];

export function AdminContentTab({
  token,
  cmsType,
  onMutated,
}: {
  token: string;
  cmsType: CmsType;
  onMutated: () => void;
}) {
  const [level, setLevel] = useState("ALL");
  const [items, setItems] = useState<(VocabItem | KanjiItem | GrammarItem | QuestionItem)[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  // Unified form state
  const [jlptLevel, setJlptLevel] = useState("N5");
  // Vocab fields
  const [word, setWord] = useState("");
  const [reading, setReading] = useState("");
  const [romaji, setRomaji] = useState("");
  const [meaningId, setMeaningId] = useState("");
  const [pos, setPos] = useState("Kata Benda");
  const [exJp, setExJp] = useState("");
  const [exRead, setExRead] = useState("");
  const [exId, setExId] = useState("");
  const [nuance, setNuance] = useState("");
  // Kanji fields
  const [character, setCharacter] = useState("");
  const [onyomiText, setOnyomiText] = useState("");
  const [kunyomiText, setKunyomiText] = useState("");
  const [strokeCount, setStrokeCount] = useState(6);
  const [radical, setRadical] = useState("");
  const [mnemonic, setMnemonic] = useState("");
  // Grammar fields
  const [pattern, setPattern] = useState("");
  const [formula, setFormula] = useState("");
  const [explanationId, setExplanationId] = useState("");
  // Question fields
  const [qCategory, setQCategory] = useState("bunpou");
  const [promptText, setPromptText] = useState("");
  const [opt0, setOpt0] = useState("");
  const [opt1, setOpt1] = useState("");
  const [opt2, setOpt2] = useState("");
  const [opt3, setOpt3] = useState("");
  const [correctIndex, setCorrectIndex] = useState(0);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      const qs = level !== "ALL" ? `?level=${level}` : "";
      const res = await fetch(`${API_BASE}/admin/${cmsType}${qs}`, {
        headers: { Authorization: `Bearer ${token}` },
        credentials: "include",
      });
      if (res.ok) setItems(await res.json());
    } finally {
      setLoading(false);
    }
  }, [token, cmsType, level]);

  useEffect(() => {
    setItems([]);
    setMsg(null);
    void fetchItems();
  }, [fetchItems]);

  const resetForm = () => {
    setEditingId(null);
    setJlptLevel(level === "ALL" ? "N5" : level);
    setWord("");
    setReading("");
    setRomaji("");
    setMeaningId("");
    setPos("Kata Benda");
    setExJp("");
    setExRead("");
    setExId("");
    setNuance("");
    setCharacter("");
    setOnyomiText("");
    setKunyomiText("");
    setStrokeCount(6);
    setRadical("");
    setMnemonic("");
    setPattern("");
    setFormula("");
    setExplanationId("");
    setQCategory("bunpou");
    setPromptText("");
    setOpt0("");
    setOpt1("");
    setOpt2("");
    setOpt3("");
    setCorrectIndex(0);
  };

  const openCreate = () => {
    resetForm();
    setModalOpen(true);
  };

  const openEdit = (item: VocabItem | KanjiItem | GrammarItem | QuestionItem) => {
    resetForm();
    setEditingId(item.id);
    setJlptLevel(item.jlpt_level);

    if (cmsType === "vocabularies") {
      const v = item as VocabItem;
      setWord(v.word);
      setReading(v.reading);
      setRomaji(v.romaji);
      setMeaningId(v.meaning_id);
      setPos(v.part_of_speech);
      setExJp(v.example_sentence_jp);
      setExRead(v.example_sentence_reading);
      setExId(v.example_sentence_id);
      setNuance(v.nuance_note || "");
    } else if (cmsType === "kanjis") {
      const k = item as KanjiItem;
      setCharacter(k.character || "");
      setOnyomiText((k.onyomi_json || []).join(", "));
      setKunyomiText((k.kunyomi_json || []).join(", "));
      setMeaningId(k.meaning_id || "");
      setStrokeCount(k.stroke_count || 1);
      setRadical(k.radical || "");
      setMnemonic(k.mnemonic_id || "");
    } else if (cmsType === "grammars") {
      const g = item as GrammarItem;
      setPattern(g.pattern || "");
      setFormula(g.formula || "");
      setMeaningId(g.meaning_id || "");
      setExplanationId(g.explanation_id || "");
      if (g.examples_json?.[0]) {
        setExJp(g.examples_json[0].jp);
        setExRead(g.examples_json[0].reading);
        setExId(g.examples_json[0].id);
      }
    } else {
      const q = item as QuestionItem;
      setQCategory(q.category || "bunpou");
      setPromptText(q.prompt_text || "");
      setOpt0(q.options_json?.[0] || "");
      setOpt1(q.options_json?.[1] || "");
      setOpt2(q.options_json?.[2] || "");
      setOpt3(q.options_json?.[3] || "");
      setCorrectIndex(q.correct_index ?? 0);
      setExplanationId(q.explanation_id || "");
    }
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    let body: Record<string, unknown> = {};

    if (cmsType === "vocabularies") {
      body = {
        jlpt_level: jlptLevel,
        word,
        reading,
        romaji,
        meaning_id: meaningId,
        part_of_speech: pos,
        example_sentence_jp: exJp,
        example_sentence_reading: exRead,
        example_sentence_id: exId,
        nuance_note: nuance || null,
      };
    } else if (cmsType === "kanjis") {
      body = {
        character,
        jlpt_level: jlptLevel,
        onyomi_json: onyomiText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        kunyomi_json: kunyomiText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        meaning_id: meaningId,
        stroke_count: Number(strokeCount),
        radical: radical || null,
        mnemonic_id: mnemonic || null,
        compounds_json: [],
      };
    } else if (cmsType === "grammars") {
      body = {
        jlpt_level: jlptLevel,
        pattern,
        formula,
        meaning_id: meaningId,
        explanation_id: explanationId,
        examples_json: exJp.trim() ? [{ jp: exJp, reading: exRead, id: exId }] : [],
      };
    } else {
      body = {
        jlpt_level: jlptLevel,
        category: qCategory,
        prompt_text: promptText,
        options_json: [opt0, opt1, opt2, opt3],
        correct_index: Number(correctIndex),
        explanation_id: explanationId,
      };
    }

    const url = editingId
      ? `${API_BASE}/admin/${cmsType}/${editingId}`
      : `${API_BASE}/admin/${cmsType}`;
    const res = await fetch(url, {
      method: editingId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      credentials: "include",
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setMsg(`Error: ${data.detail || "Gagal menyimpan materi."}`);
      return;
    }
    setModalOpen(false);
    setMsg(editingId ? "Materi berhasil diperbarui." : "Materi baru berhasil ditambahkan ke database!");
    await fetchItems();
    onMutated();
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Yakin ingin menghapus materi ini dari database?")) return;
    const res = await fetch(`${API_BASE}/admin/${cmsType}/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
      credentials: "include",
    });
    if (res.ok) {
      setMsg("Materi berhasil dihapus.");
      await fetchItems();
      onMutated();
    }
  };

  const titleLabel =
    cmsType === "vocabularies"
      ? "Kosakata & Frasa"
      : cmsType === "kanjis"
        ? "Kanji"
        : cmsType === "grammars"
          ? "Tata Bahasa (Bunpou)"
          : "Bank Soal JLPT";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {(["ALL", ...JLPT_LEVELS] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setLevel(lvl)}
              className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
                level === lvl
                  ? "bg-indigo-600 text-white"
                  : "border border-zinc-200 bg-white text-zinc-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
              }`}
            >
              {lvl === "ALL" ? "Semua Level" : lvl}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" /> Tambah {titleLabel}
        </button>
      </div>

      {msg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200">
          {msg}
        </div>
      )}

      <div className="space-y-2.5">
        {loading ? (
          <div className="rounded-2xl border border-zinc-200 bg-white p-8 text-center text-xs text-zinc-400 dark:border-zinc-800 dark:bg-zinc-900">
            Memuat {titleLabel}...
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-300 p-8 text-center text-xs text-zinc-400 dark:border-zinc-700">
            Belum ada data {titleLabel} pada filter ini.
          </div>
        ) : (
          items.map((item) => (
            <div
              key={item.id}
              className="flex items-start justify-between gap-3 rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
            >
              <div className="min-w-0 flex-1 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded bg-indigo-100 px-2 py-0.5 text-[10px] font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                    {item.jlpt_level}
                  </span>
                  {cmsType === "vocabularies" && (
                    <span className="rounded bg-zinc-100 px-2 py-0.5 text-[10px] font-semibold text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                      {(item as VocabItem).part_of_speech}
                    </span>
                  )}
                  {cmsType === "questions" && (
                    <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                      {(item as QuestionItem).category}
                    </span>
                  )}
                </div>

                {cmsType === "vocabularies" && (
                  <>
                    <p className="mt-1.5 font-jp text-base font-bold text-zinc-900 dark:text-white">
                      {(item as VocabItem).word}{" "}
                      <span className="text-xs font-normal text-zinc-500">
                        ({(item as VocabItem).reading} / {(item as VocabItem).romaji})
                      </span>
                    </p>
                    <p className="font-semibold text-zinc-700 dark:text-zinc-300">
                      {(item as VocabItem).meaning_id}
                    </p>
                  </>
                )}

                {cmsType === "kanjis" && (
                  <div className="mt-1.5 flex items-center gap-3">
                    <span className="font-jp text-3xl font-bold text-red-600 dark:text-red-400">
                      {(item as KanjiItem).character}
                    </span>
                    <div>
                      <p className="text-sm font-bold text-zinc-900 dark:text-white">
                        {(item as KanjiItem).meaning_id} ({(item as KanjiItem).stroke_count} goresan)
                      </p>
                      <p className="font-jp text-zinc-500">
                        On: {(item as KanjiItem).onyomi_json?.join("、") || "-"} • Kun:{" "}
                        {(item as KanjiItem).kunyomi_json?.join("、") || "-"}
                      </p>
                    </div>
                  </div>
                )}

                {cmsType === "grammars" && (
                  <>
                    <p className="mt-1.5 font-jp text-base font-bold text-zinc-900 dark:text-white">
                      {(item as GrammarItem).pattern}
                    </p>
                    <p className="font-semibold text-indigo-600 dark:text-indigo-400">
                      {(item as GrammarItem).meaning_id}
                    </p>
                    <p className="mt-0.5 line-clamp-2 text-zinc-500">
                      {(item as GrammarItem).explanation_id}
                    </p>
                  </>
                )}

                {cmsType === "questions" && (
                  <>
                    <p className="mt-1.5 line-clamp-2 whitespace-pre-line font-jp text-sm font-bold text-zinc-900 dark:text-white">
                      {(item as QuestionItem).prompt_text}
                    </p>
                    <p className="mt-1 text-emerald-700 dark:text-emerald-400">
                      Jawaban Benar:{" "}
                      <strong>
                        {(item as QuestionItem).options_json?.[(item as QuestionItem).correct_index] || "-"}
                      </strong>
                    </p>
                  </>
                )}
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  className="rounded-xl bg-zinc-100 p-2 text-zinc-600 hover:bg-indigo-100 hover:text-indigo-700 dark:bg-zinc-800 dark:text-zinc-300"
                  title="Edit"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item.id)}
                  className="rounded-xl bg-zinc-100 p-2 text-zinc-600 hover:bg-red-100 hover:text-red-600 dark:bg-zinc-800 dark:text-zinc-300"
                  title="Hapus"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-zinc-200 bg-white p-6 shadow-xl dark:border-zinc-700 dark:bg-zinc-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold">
                {editingId ? `Edit ${titleLabel}` : `Tambah ${titleLabel} Baru`}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="h-4 w-4 text-zinc-400" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="mb-1 block font-bold text-zinc-500">Level JLPT</label>
                  <select
                    value={jlptLevel}
                    onChange={(e) => setJlptLevel(e.target.value)}
                    className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 font-bold dark:border-zinc-700 dark:bg-zinc-800"
                  >
                    {JLPT_LEVELS.map((l) => (
                      <option key={l} value={l}>
                        JLPT {l}
                      </option>
                    ))}
                  </select>
                </div>

                {cmsType === "vocabularies" && (
                  <div>
                    <label className="mb-1 block font-bold text-zinc-500">Kategori</label>
                    <select
                      value={pos}
                      onChange={(e) => setPos(e.target.value)}
                      className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 font-bold dark:border-zinc-700 dark:bg-zinc-800"
                    >
                      {POS_OPTIONS.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {cmsType === "questions" && (
                  <div>
                    <label className="mb-1 block font-bold text-zinc-500">Kategori Soal</label>
                    <select
                      value={qCategory}
                      onChange={(e) => setQCategory(e.target.value)}
                      className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 font-bold dark:border-zinc-700 dark:bg-zinc-800"
                    >
                      {Q_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c.toUpperCase()}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {cmsType === "vocabularies" && (
                <>
                  <div className="grid grid-cols-2 gap-2.5">
                    <input
                      required
                      value={word}
                      onChange={(e) => setWord(e.target.value)}
                      placeholder="Kata Jepang (mis. 食べる)"
                      className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 font-jp dark:border-zinc-700 dark:bg-zinc-800"
                    />
                    <input
                      required
                      value={reading}
                      onChange={(e) => setReading(e.target.value)}
                      placeholder="Bacaan Kana (mis. たべる)"
                      className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 font-jp dark:border-zinc-700 dark:bg-zinc-800"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <input
                      required
                      value={romaji}
                      onChange={(e) => setRomaji(e.target.value)}
                      placeholder="Romaji (mis. taberu)"
                      className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-800"
                    />
                    <input
                      required
                      value={meaningId}
                      onChange={(e) => setMeaningId(e.target.value)}
                      placeholder="Arti Bahasa Indonesia"
                      className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-800"
                    />
                  </div>
                  <input
                    value={exJp}
                    onChange={(e) => setExJp(e.target.value)}
                    placeholder="Contoh kalimat Jepang"
                    className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 font-jp dark:border-zinc-700 dark:bg-zinc-800"
                  />
                  <input
                    value={exRead}
                    onChange={(e) => setExRead(e.target.value)}
                    placeholder="Bacaan contoh kalimat (Hiragana)"
                    className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 font-jp dark:border-zinc-700 dark:bg-zinc-800"
                  />
                  <input
                    value={exId}
                    onChange={(e) => setExId(e.target.value)}
                    placeholder="Terjemahan contoh kalimat (ID)"
                    className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-800"
                  />
                  <input
                    value={nuance}
                    onChange={(e) => setNuance(e.target.value)}
                    placeholder="Catatan nuansa / tips (opsional)"
                    className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-800"
                  />
                </>
              )}

              {cmsType === "kanjis" && (
                <>
                  <div className="grid grid-cols-3 gap-2.5">
                    <input
                      required
                      maxLength={4}
                      value={character}
                      onChange={(e) => setCharacter(e.target.value)}
                      placeholder="Kanji (mis. 水)"
                      className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 font-jp text-lg font-bold dark:border-zinc-700 dark:bg-zinc-800"
                    />
                    <input
                      required
                      type="number"
                      min={1}
                      max={64}
                      value={strokeCount}
                      onChange={(e) => setStrokeCount(Number(e.target.value))}
                      placeholder="Jml Goresan"
                      className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-800"
                    />
                    <input
                      value={radical}
                      onChange={(e) => setRadical(e.target.value)}
                      placeholder="Radikal"
                      className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-800"
                    />
                  </div>
                  <input
                    required
                    value={meaningId}
                    onChange={(e) => setMeaningId(e.target.value)}
                    placeholder="Arti Kanji (Bahasa Indonesia)"
                    className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-800"
                  />
                  <div className="grid grid-cols-2 gap-2.5">
                    <input
                      value={onyomiText}
                      onChange={(e) => setOnyomiText(e.target.value)}
                      placeholder="Onyomi (pisahkan koma: スイ)"
                      className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 font-jp dark:border-zinc-700 dark:bg-zinc-800"
                    />
                    <input
                      value={kunyomiText}
                      onChange={(e) => setKunyomiText(e.target.value)}
                      placeholder="Kunyomi (pisahkan koma: みず)"
                      className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 font-jp dark:border-zinc-700 dark:bg-zinc-800"
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={mnemonic}
                    onChange={(e) => setMnemonic(e.target.value)}
                    placeholder="Tips mengingat / Mnemonik Bahasa Indonesia"
                    className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-800"
                  />
                </>
              )}

              {cmsType === "grammars" && (
                <>
                  <input
                    required
                    value={pattern}
                    onChange={(e) => setPattern(e.target.value)}
                    placeholder="Pola Tata Bahasa (mis. 〜てみる)"
                    className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 font-jp dark:border-zinc-700 dark:bg-zinc-800"
                  />
                  <input
                    required
                    value={formula}
                    onChange={(e) => setFormula(e.target.value)}
                    placeholder="Rumus (mis. Kata Kerja bentuk-て + みる)"
                    className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-800"
                  />
                  <input
                    required
                    value={meaningId}
                    onChange={(e) => setMeaningId(e.target.value)}
                    placeholder="Arti singkat (mis. Mencoba melakukan ...)"
                    className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-800"
                  />
                  <textarea
                    required
                    rows={3}
                    value={explanationId}
                    onChange={(e) => setExplanationId(e.target.value)}
                    placeholder="Penjelasan lengkap Bahasa Indonesia"
                    className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-800"
                  />
                  <input
                    value={exJp}
                    onChange={(e) => setExJp(e.target.value)}
                    placeholder="Contoh kalimat Jepang (opsional)"
                    className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 font-jp dark:border-zinc-700 dark:bg-zinc-800"
                  />
                  <input
                    value={exRead}
                    onChange={(e) => setExRead(e.target.value)}
                    placeholder="Bacaan Hiragana contoh"
                    className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 font-jp dark:border-zinc-700 dark:bg-zinc-800"
                  />
                  <input
                    value={exId}
                    onChange={(e) => setExId(e.target.value)}
                    placeholder="Terjemahan contoh (ID)"
                    className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-800"
                  />
                </>
              )}

              {cmsType === "questions" && (
                <>
                  <textarea
                    required
                    rows={3}
                    value={promptText}
                    onChange={(e) => setPromptText(e.target.value)}
                    placeholder="Pertanyaan soal JLPT..."
                    className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 font-jp dark:border-zinc-700 dark:bg-zinc-800"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      required
                      value={opt0}
                      onChange={(e) => setOpt0(e.target.value)}
                      placeholder="Opsi 1"
                      className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 font-jp dark:border-zinc-700 dark:bg-zinc-800"
                    />
                    <input
                      required
                      value={opt1}
                      onChange={(e) => setOpt1(e.target.value)}
                      placeholder="Opsi 2"
                      className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 font-jp dark:border-zinc-700 dark:bg-zinc-800"
                    />
                    <input
                      required
                      value={opt2}
                      onChange={(e) => setOpt2(e.target.value)}
                      placeholder="Opsi 3"
                      className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 font-jp dark:border-zinc-700 dark:bg-zinc-800"
                    />
                    <input
                      required
                      value={opt3}
                      onChange={(e) => setOpt3(e.target.value)}
                      placeholder="Opsi 4"
                      className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 font-jp dark:border-zinc-700 dark:bg-zinc-800"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-bold text-zinc-500">Jawaban yang Benar</label>
                    <select
                      value={correctIndex}
                      onChange={(e) => setCorrectIndex(Number(e.target.value))}
                      className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 font-bold dark:border-zinc-700 dark:bg-zinc-800"
                    >
                      <option value={0}>Opsi 1</option>
                      <option value={1}>Opsi 2</option>
                      <option value={2}>Opsi 3</option>
                      <option value={3}>Opsi 4</option>
                    </select>
                  </div>
                  <textarea
                    required
                    rows={2}
                    value={explanationId}
                    onChange={(e) => setExplanationId(e.target.value)}
                    placeholder="Pembahasan jawaban dalam Bahasa Indonesia"
                    className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-800"
                  />
                </>
              )}

              <button
                type="submit"
                className="w-full rounded-xl bg-indigo-600 py-2.5 text-sm font-bold text-white hover:bg-indigo-700"
              >
                {editingId ? "Simpan Perubahan" : "Simpan ke Database"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
