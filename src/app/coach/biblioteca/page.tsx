"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  PlayCircle,
  Plus,
  Save,
  Search,
  Trash2,
  Video,
} from "lucide-react";
import {
  Exercise,
  loadQiruState,
  MUSCLE_CATALOG,
  MuscleGroup,
  QiruState,
  saveQiruState,
} from "@/lib/qiruStore";

export default function CoachBibliotecaPage() {
  const [state, setState] = useState<QiruState | null>(null);
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const id = setTimeout(() => {
      const loaded = loadQiruState();
      setState(loaded);
      if (loaded.exercises[0]) setSelectedId(loaded.exercises[0].id);
    }, 0);
    return () => clearTimeout(id);
  }, []);

  const persist = (next: QiruState, msg?: string) => {
    setState(next);
    saveQiruState(next);
    if (msg) {
      setNotice(msg);
      setTimeout(() => setNotice(""), 2000);
    }
  };

  const selectedEx = state?.exercises.find((e) => e.id === selectedId) || null;

  const createExercise = () => {
    if (!state) return;
    const newEx: Exercise = {
      id: `ex-${Date.now()}`,
      name: "Nuevo Ejercicio",
      muscleGroup: "Pecho",
      environment: "Gimnasio",
      materials: "Mancuernas",
      pattern: "empuje_horizontal",
      cues: "Describe aquí las claves técnicas principales.",
      errors: "Describe aquí los errores comunes a evitar.",
      shortVideoUrl: "",
      longVideoUrl: "",
    };
    const next = { ...state, exercises: [newEx, ...state.exercises] };
    persist(next, "Ejercicio creado — edítalo a la derecha");
    setSelectedId(newEx.id);
  };

  const updateField = <K extends keyof Exercise>(field: K, value: Exercise[K]) => {
    if (!state || !selectedEx) return;
    const updated = state.exercises.map((e) =>
      e.id === selectedEx.id ? { ...e, [field]: value } : e
    );
    persist({ ...state, exercises: updated });
  };

  const deleteExercise = (id: string) => {
    if (!state || state.exercises.length <= 1) return;
    if (!confirm("¿Eliminar este ejercicio de tu biblioteca?")) return;
    const remaining = state.exercises.filter((e) => e.id !== id);
    persist({ ...state, exercises: remaining }, "Ejercicio eliminado");
    setSelectedId(remaining[0]?.id || "");
  };

  const filtered =
    state?.exercises.filter(
      (e) =>
        e.name.toLowerCase().includes(search.toLowerCase()) ||
        e.muscleGroup.toLowerCase().includes(search.toLowerCase())
    ) || [];

  return (
    <div className="min-h-screen bg-[#050507] text-white p-4 md:p-8">
      <div className="max-w-5xl mx-auto space-y-5">
        <header className="bg-[#131317] border border-[#272730] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/coach"
              className="px-3 py-2 rounded-xl bg-[#09090B] border border-[#272730] text-xs font-semibold text-zinc-300 hover:border-[#D4AF37] flex items-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4 text-[#D4AF37]" />
              <span>Coach Studio</span>
            </Link>
            <div>
              <h1 className="text-base md:text-lg font-bold gold-text uppercase">
                Gestor de Biblioteca y Videos
              </h1>
              <p className="text-[11px] text-zinc-400">
                Pega links de videos cortos/largos, materiales y espacios
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {notice && (
              <span className="px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-xs text-emerald-300">
                ✓ {notice}
              </span>
            )}
            <button
              onClick={createExercise}
              className="px-3.5 py-2 rounded-xl gold-gradient text-black font-bold text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Nuevo Ejercicio</span>
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          {/* Lista izquierda */}
          <div className="md:col-span-4 space-y-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-2.5" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar en biblioteca..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#131317] border border-[#272730] text-xs text-white"
              />
            </div>

            <div className="space-y-1.5 max-h-[560px] overflow-y-auto pr-1">
              {filtered.map((ex) => (
                <button
                  key={ex.id}
                  onClick={() => setSelectedId(ex.id)}
                  className={`w-full text-left p-3 rounded-xl border transition cursor-pointer ${
                    selectedId === ex.id
                      ? "bg-[#D4AF37]/12 border-[#D4AF37]"
                      : "bg-[#131317] border-[#272730] hover:border-[#D4AF37]/50"
                  }`}
                >
                  <div className="text-xs font-bold text-white truncate">{ex.name}</div>
                  <div className="text-[10px] text-zinc-400 mt-0.5 flex justify-between">
                    <span>{ex.muscleGroup}</span>
                    <span className="text-[#D4AF37]">{ex.environment}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Editor derecha */}
          {selectedEx && (
            <div className="md:col-span-8 bg-[#131317] border border-[#272730] rounded-2xl p-4 space-y-4 text-xs">
              <div className="flex items-center justify-between border-b border-[#272730] pb-3">
                <div className="flex items-center gap-2">
                  <PlayCircle className="w-5 h-5 text-[#D4AF37]" />
                  <span className="text-sm font-bold text-white">{selectedEx.name}</span>
                </div>
                <button
                  onClick={() => deleteExercise(selectedEx.id)}
                  className="px-2.5 py-1.5 rounded-xl bg-[#09090B] border border-red-500/30 text-red-400 flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Eliminar
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="text-zinc-400 block mb-1">Nombre del Ejercicio</label>
                  <input
                    value={selectedEx.name}
                    onChange={(e) => updateField("name", e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#09090B] border border-[#272730] text-white font-semibold"
                  />
                </div>

                <div>
                  <label className="text-zinc-400 block mb-1">Grupo Muscular (14 categorías)</label>
                  <select
                    value={selectedEx.muscleGroup}
                    onChange={(e) => updateField("muscleGroup", e.target.value as MuscleGroup)}
                    className="w-full px-3 py-2 rounded-xl bg-[#09090B] border border-[#272730] text-white"
                  >
                    {MUSCLE_CATALOG.map((m) => (
                      <option key={m.key} value={m.key}>
                        {m.key}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-zinc-400 block mb-1">Espacio</label>
                  <select
                    value={selectedEx.environment}
                    onChange={(e) =>
                      updateField("environment", e.target.value as Exercise["environment"])
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#09090B] border border-[#272730] text-white"
                  >
                    <option value="Gimnasio">Gimnasio</option>
                    <option value="Casa">Casa</option>
                    <option value="Parque">Parque / Calistenia</option>
                  </select>
                </div>

                <div>
                  <label className="text-zinc-400 block mb-1">Materiales</label>
                  <input
                    value={selectedEx.materials}
                    onChange={(e) => updateField("materials", e.target.value)}
                    placeholder="Ej. Banda elástica, Mancuernas, Peso corporal"
                    className="w-full px-3 py-2 rounded-xl bg-[#09090B] border border-[#272730] text-white"
                  />
                </div>

                <div>
                  <label className="text-zinc-400 block mb-1">
                    Patrón Motor (para reemplazo automático)
                  </label>
                  <input
                    value={selectedEx.pattern}
                    onChange={(e) => updateField("pattern", e.target.value)}
                    placeholder="empuje_horizontal, rodilla, core..."
                    className="w-full px-3 py-2 rounded-xl bg-[#09090B] border border-[#272730] text-[#F3D06B]"
                  />
                </div>
              </div>

              {/* Links de Videos */}
              <div className="bg-[#09090B] border border-[#D4AF37]/30 rounded-xl p-3.5 space-y-3">
                <div className="font-bold text-[#F3D06B] flex items-center gap-1.5">
                  <Video className="w-4 h-4" /> Enlaces de Video (YouTube, Bunny Stream o MP4)
                </div>
                <div>
                  <label className="text-zinc-400 block mb-1">URL Clip Corto (10–15s)</label>
                  <input
                    value={selectedEx.shortVideoUrl}
                    onChange={(e) => updateField("shortVideoUrl", e.target.value)}
                    placeholder="https://..."
                    className="w-full px-3 py-2 rounded-xl bg-[#131317] border border-[#272730] text-white"
                  />
                </div>
                <div>
                  <label className="text-zinc-400 block mb-1">URL Video Explicativo Largo</label>
                  <input
                    value={selectedEx.longVideoUrl}
                    onChange={(e) => updateField("longVideoUrl", e.target.value)}
                    placeholder="https://..."
                    className="w-full px-3 py-2 rounded-xl bg-[#131317] border border-[#272730] text-white"
                  />
                </div>
              </div>

              <div>
                <label className="text-zinc-400 block mb-1">Claves Técnicas</label>
                <textarea
                  rows={2}
                  value={selectedEx.cues}
                  onChange={(e) => updateField("cues", e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#09090B] border border-[#272730] text-white"
                />
              </div>

              <div>
                <label className="text-zinc-400 block mb-1">Errores Comunes a Evitar</label>
                <textarea
                  rows={2}
                  value={selectedEx.errors}
                  onChange={(e) => updateField("errors", e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#09090B] border border-[#272730] text-white"
                />
              </div>

              <button
                type="button"
                onClick={() => persist(state!, "Cambios guardados en Biblioteca")}
                className="w-full py-2.5 rounded-xl gold-gradient text-black font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Guardar Cambios</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}