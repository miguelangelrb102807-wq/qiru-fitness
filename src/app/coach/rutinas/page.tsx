"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Copy,
  Dumbbell,
  FileUp,
  Loader2,
  Plus,
  Printer,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  ClientRecord,
  Exercise,
  loadQiruState,
  MUSCLE_CATALOG,
  MuscleGroup,
  QiruState,
  saveQiruState,
  setRememberedClientId,
  WorkoutDay,
  WorkoutExercise,
} from "@/lib/qiruStore";

interface AiExerciseItem {
  existingExerciseId?: string;
  newExerciseName?: string;
  muscleGroup?: string;
  environment?: string;
  materials?: string;
  sets?: number;
  repsTarget?: string;
  restSeconds?: number;
  tempo?: string;
  coachNote?: string;
}

interface AiSessionItem {
  dayLabel?: string;
  title?: string;
  durationMin?: number;
  exercises?: AiExerciseItem[];
}

export default function CoachRutinasPage() {
  const [state, setState] = useState<QiruState | null>(null);
  const [clientId, setClientId] = useState("");
  const [dayIdx, setDayIdx] = useState(0);
  const [notice, setNotice] = useState("");

  // Panel IA + Subida de PDF/TXT
  const [showAiPanel, setShowAiPanel] = useState(false);
  const [aiPrompt, setAiPrompt] = useState(
    "Principiante, 3 sesiones semanales en casa (Martes Tren Inferior + Core, Miércoles Tren Superior, Viernes Full Body + Core) con peso corporal y banda elástica. Progresión RIR 3 a 2 en 4 semanas."
  );
  const [aiModeReplace, setAiModeReplace] = useState(true);
  const [aiLoading, setAiLoading] = useState(false);
  const [readingFile, setReadingFile] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState("");
  const [aiError, setAiError] = useState("");

  // Agregar ejercicio existente o crear rápido
  const [pickExId, setPickExId] = useState("");
  const [showQuickEx, setShowQuickEx] = useState(false);
  const [qExName, setQExName] = useState("");
  const [qExMuscle, setQExMuscle] = useState<MuscleGroup>("Cuádriceps");
  const [qExEnv, setQExEnv] = useState<Exercise["environment"]>("Casa");
  const [qExMat, setQExMat] = useState("Peso corporal");

  useEffect(() => {
    const id = setTimeout(() => {
      const loaded = loadQiruState();
      setState(loaded);
      if (loaded.clients[0]) setClientId(loaded.clients[0].id);
      if (loaded.exercises[0]) setPickExId(loaded.exercises[0].id);
    }, 0);
    return () => clearTimeout(id);
  }, []);

  const persist = (next: QiruState, msg?: string) => {
    setState(next);
    saveQiruState(next);
    if (msg) {
      setNotice(msg);
      setTimeout(() => setNotice(""), 2400);
    }
  };

  const client: ClientRecord | undefined = state?.clients.find((c) => c.id === clientId);
  const workouts = client?.workouts || [];
  const currentDay: WorkoutDay | undefined = workouts[dayIdx];

  const updateClientWorkouts = (nextWorkouts: WorkoutDay[], msg?: string) => {
    if (!state || !client) return;
    const nextClients = state.clients.map((c) =>
      c.id === client.id ? { ...c, workouts: nextWorkouts } : c
    );
    persist({ ...state, clients: nextClients }, msg);
  };

  const handleFileUpload = async (file?: File) => {
    if (!file) return;
    setReadingFile(true);
    setAiError("");
    setUploadedFileName("");

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/read-file", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "No se pudo leer el archivo");

      setUploadedFileName(file.name);
      setAiPrompt(
        `Extrae y organiza todas las sesiones, ejercicios, series, repeticiones/tiempo, descansos, RIR/RPE y progresión de este archivo:\n\n${data.text}`
      );
    } catch (err) {
      setAiError(err instanceof Error ? err.message : "Error leyendo el archivo");
    } finally {
      setReadingFile(false);
    }
  };

  const handleGenerateWithAi = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!state || !client || !aiPrompt.trim() || aiLoading) return;

    setAiLoading(true);
    setAiError("");
    try {
      const res = await fetch("/api/qiru-ia", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "generate_plan",
          prompt: `Alumno espacio: ${client.environment}, objetivo: ${client.goal}. Solicitud/archivo del entrenador: ${aiPrompt}`,
          availableExercises: state.exercises.map((ex) => ({
            id: ex.id,
            name: ex.name,
            muscleGroup: ex.muscleGroup,
            environment: ex.environment,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error generando el plan");

      const sessions = (data.sessions || []) as AiSessionItem[];
      if (sessions.length === 0)
        throw new Error("La IA no devolvió sesiones válidas. Intenta detallar un poco más.");

      const validGroups = MUSCLE_CATALOG.map((m) => m.key);
      let nextExercises = [...state.exercises];

      const builtDays: WorkoutDay[] = sessions.map((s, sIdx) => {
        const mappedItems: WorkoutExercise[] = (s.exercises || []).map((item, eIdx) => {
          let exId = item.existingExerciseId || "";
          const exists = nextExercises.some((e) => e.id === exId);

          if (!exists) {
            const rawName = (item.newExerciseName || "Ejercicio Nuevo").trim();
            const byName = nextExercises.find(
              (e) => e.name.toLowerCase() === rawName.toLowerCase()
            );
            if (byName) {
              exId = byName.id;
            } else {
              const safeGroup: MuscleGroup = validGroups.includes(item.muscleGroup as MuscleGroup)
                ? (item.muscleGroup as MuscleGroup)
                : "Zona Media / Core";
              const safeEnv: Exercise["environment"] =
                item.environment === "Gimnasio" ||
                item.environment === "Parque" ||
                item.environment === "Casa"
                  ? item.environment
                  : client.environment;

              const createdEx: Exercise = {
                id: `ex-ai-${Date.now()}-${sIdx}-${eIdx}`,
                name: rawName,
                muscleGroup: safeGroup,
                environment: safeEnv,
                materials: item.materials || "Peso corporal",
                pattern: safeGroup.toLowerCase().replace(/\s+/g, "_"),
                cues: "Mantener control postural y rango completo sin dolor.",
                errors: "Acelerar la bajada o perder alineación.",
                shortVideoUrl: "",
                longVideoUrl: "",
              };
              nextExercises = [...nextExercises, createdEx];
              exId = createdEx.id;
            }
          }

          const setsCount = Math.max(1, Math.min(8, Number(item.sets) || 3));
          return {
            slotId: `slot-ai-${Date.now()}-${sIdx}-${eIdx}`,
            exerciseId: exId,
            sets: setsCount,
            repsTarget: item.repsTarget || "10-12",
            restSeconds: Number(item.restSeconds) || 60,
            tempo: item.tempo || "RIR 3 → 2",
            lastWeekRef: item.materials || "Base inicial",
            coachNote: item.coachNote || "Progresión controlada semana a semana.",
            logs: Array.from({ length: setsCount }, () => ({
              weightKg: "",
              reps: "",
              rpe: "",
              done: false,
            })),
          };
        });

        return {
          id: `day-ai-${Date.now()}-${sIdx}`,
          dayLabel: s.dayLabel || `Sesión ${sIdx + 1}`,
          title: s.title || "Entrenamiento Personalizado",
          environment: client.environment,
          durationMin: Number(s.durationMin) || 50,
          exercises: mappedItems,
        };
      });

      const finalWorkouts = aiModeReplace ? builtDays : [...workouts, ...builtDays];
      const nextClients = state.clients.map((c) =>
        c.id === client.id ? { ...c, workouts: finalWorkouts } : c
      );

      persist(
        { ...state, exercises: nextExercises, clients: nextClients },
        `¡${builtDays.length} sesiones cargadas con IA!`
      );
      setDayIdx(0);
      setShowAiPanel(false);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : "Error inesperado generando plan");
    } finally {
      setAiLoading(false);
    }
  };

  const addNewSession = () => {
    if (!state || !client) return;
    const num = workouts.length + 1;
    const newDay: WorkoutDay = {
      id: `day-${Date.now()}`,
      dayLabel: `Sesión ${num} · Día`,
      title: "Nuevo Enfoque (ej. Tren Inferior + Core)",
      environment: client.environment,
      durationMin: 50,
      exercises: [],
    };
    const nextWorkouts = [...workouts, newDay];
    updateClientWorkouts(nextWorkouts, `Sesión ${num} creada`);
    setDayIdx(nextWorkouts.length - 1);
  };

  const updateDayField = <K extends keyof WorkoutDay>(field: K, value: WorkoutDay[K]) => {
    if (!currentDay) return;
    const nextWorkouts = workouts.map((w, idx) =>
      idx === dayIdx ? { ...w, [field]: value } : w
    );
    updateClientWorkouts(nextWorkouts);
  };

  const deleteCurrentSession = () => {
    if (!currentDay) return;
    if (!confirm(`¿Eliminar ${currentDay.dayLabel}?`)) return;
    const nextWorkouts = workouts.filter((_, idx) => idx !== dayIdx);
    updateClientWorkouts(nextWorkouts, "Sesión eliminada");
    setDayIdx(0);
  };

  const addExerciseToSession = (exIdToAdd: string, currentState?: QiruState) => {
    const activeState = currentState || state;
    const activeClient = activeState?.clients.find((c) => c.id === clientId);
    const activeWorkouts = activeClient?.workouts || [];
    const targetDay = activeWorkouts[dayIdx];
    if (!activeState || !activeClient || !targetDay || !exIdToAdd) return;

    const newItem: WorkoutExercise = {
      slotId: `slot-${Date.now()}`,
      exerciseId: exIdToAdd,
      sets: 3,
      repsTarget: "10-12",
      restSeconds: 60,
      tempo: "RIR 3 → 2",
      lastWeekRef: "BW / Carga base",
      coachNote: "Progresión (Sem 1–4): Control técnico.",
      logs: [
        { weightKg: "", reps: "", rpe: "", done: false },
        { weightKg: "", reps: "", rpe: "", done: false },
        { weightKg: "", reps: "", rpe: "", done: false },
      ],
    };

    const nextWorkouts = activeWorkouts.map((w, idx) =>
      idx === dayIdx ? { ...w, exercises: [...w.exercises, newItem] } : w
    );
    const nextClients = activeState.clients.map((c) =>
      c.id === activeClient.id ? { ...c, workouts: nextWorkouts } : c
    );
    persist({ ...activeState, clients: nextClients }, "Ejercicio agregado a la sesión");
  };

  const createQuickExerciseAndAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!state || !qExName.trim()) return;
    const newEx: Exercise = {
      id: `ex-${Date.now()}`,
      name: qExName.trim(),
      muscleGroup: qExMuscle,
      environment: qExEnv,
      materials: qExMat.trim() || "Peso corporal",
      pattern: qExMuscle.toLowerCase().replace(/\s+/g, "_"),
      cues: "Mantener control postural y rango completo sin dolor.",
      errors: "Acelerar la fase excéntrica o perder alineación.",
      shortVideoUrl: "",
      longVideoUrl: "",
    };
    const nextState: QiruState = { ...state, exercises: [...state.exercises, newEx] };
    setPickExId(newEx.id);
    setQExName("");
    setShowQuickEx(false);
    addExerciseToSession(newEx.id, nextState);
  };

  const updateSlot = (slotId: string, patch: Partial<WorkoutExercise>) => {
    if (!currentDay) return;
    const nextWorkouts = workouts.map((w, idx) => {
      if (idx !== dayIdx) return w;
      return {
        ...w,
        exercises: w.exercises.map((item) => {
          if (item.slotId !== slotId) return item;
          const updated = { ...item, ...patch };
          if (patch.sets !== undefined) {
            const count = Math.max(1, Math.min(10, Number(patch.sets) || 1));
            updated.sets = count;
            updated.logs = Array.from({ length: count }, (_, i) =>
              item.logs[i] || { weightKg: "", reps: "", rpe: "", done: false }
            );
          }
          return updated;
        }),
      };
    });
    updateClientWorkouts(nextWorkouts);
  };

  const removeSlot = (slotId: string) => {
    if (!currentDay) return;
    const nextWorkouts = workouts.map((w, idx) =>
      idx === dayIdx
        ? { ...w, exercises: w.exercises.filter((item) => item.slotId !== slotId) }
        : w
    );
    updateClientWorkouts(nextWorkouts, "Ejercicio quitado");
  };

  const saveAsTemplate = () => {
    if (!state || !currentDay) return;
    const tplCopy: WorkoutDay = {
      ...JSON.parse(JSON.stringify(currentDay)),
      id: `tpl-${Date.now()}`,
    };
    persist(
      { ...state, workoutTemplates: [...state.workoutTemplates, tplCopy] },
      "Sesión guardada como plantilla reutilizable"
    );
  };

  const cloneTemplateToClient = (tplId: string) => {
    if (!state || !client) return;
    const tpl = state.workoutTemplates.find((t) => t.id === tplId);
    if (!tpl) return;
    const copy: WorkoutDay = {
      ...JSON.parse(JSON.stringify(tpl)),
      id: `day-${Date.now()}`,
    };
    const nextWorkouts = [...workouts, copy];
    updateClientWorkouts(nextWorkouts, `Plantilla "${tpl.title}" agregada`);
    setDayIdx(nextWorkouts.length - 1);
  };

  const totalSeries = currentDay?.exercises.reduce((acc, e) => acc + e.sets, 0) || 0;

  return (
    <div className="min-h-screen bg-[#050507] text-white p-4 md:p-8">
      <div className="max-w-5xl mx-auto space-y-5">
        {/* Cabecera */}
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
                Constructor de Rutinas (Mesociclo)
              </h1>
              <p className="text-[11px] text-zinc-400">
                Arma manualmente, sube un PDF o genera sesiones con Qirú IA
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {notice && (
              <span className="px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-xs text-emerald-300">
                ✓ {notice}
              </span>
            )}
            <button
              onClick={() => setShowAiPanel((s) => !s)}
              className="px-3.5 py-2 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37] text-xs font-bold text-[#F3D06B] flex items-center gap-1.5 cursor-pointer hover:bg-[#D4AF37] hover:text-black transition"
            >
              <Sparkles className="w-4 h-4" />
              <span>Subir PDF / Crear con IA</span>
            </button>
            <Link
              href="/plan/pdf"
              onClick={() => clientId && setRememberedClientId(clientId)}
              className="px-3 py-2 rounded-xl bg-[#09090B] border border-[#272730] hover:border-[#D4AF37] text-xs font-semibold text-zinc-200 flex items-center gap-1.5"
            >
              <Printer className="w-4 h-4 text-[#D4AF37]" />
              <span>Ver Ficha PDF</span>
            </Link>
          </div>
        </header>

        {/* Panel Generador / Importador de PDF con IA */}
        {showAiPanel && (
          <form
            onSubmit={handleGenerateWithAi}
            className="bg-gradient-to-br from-[#191922] to-[#121216] border border-[#D4AF37]/60 rounded-2xl p-4 space-y-3 text-xs shadow-xl"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-bold text-[#F3D06B] flex items-center gap-1.5 text-sm">
                <Sparkles className="w-4 h-4" /> Importar PDF o Generar Plan con IA
              </div>
              <button
                type="button"
                onClick={() => setShowAiPanel(false)}
                className="text-zinc-400 hover:text-white cursor-pointer"
              >
                Cerrar
              </button>
            </div>

            {/* Subir Archivo PDF o TXT */}
            <div className="flex flex-wrap items-center gap-3 bg-[#09090B]/80 border border-dashed border-[#D4AF37]/40 rounded-xl p-3">
              <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#131317] border border-[#D4AF37] text-xs font-bold text-[#F3D06B] cursor-pointer hover:bg-[#D4AF37] hover:text-black transition">
                {readingFile ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Leyendo archivo...</span>
                  </>
                ) : (
                  <>
                    <FileUp className="w-4 h-4" />
                    <span>Subir archivo (.PDF o .TXT)</span>
                  </>
                )}
                <input
                  type="file"
                  accept=".pdf,.txt,.csv,.md"
                  className="hidden"
                  onChange={(e) => {
                    handleFileUpload(e.target.files?.[0]);
                    e.target.value = "";
                  }}
                />
              </label>

              {uploadedFileName ? (
                <span className="text-emerald-400 font-semibold">
                  ✓ Leído: {uploadedFileName} — Toca &quot;Generar Sesiones Ahora&quot;
                </span>
              ) : (
                <span className="text-[11px] text-zinc-400">
                  Sube un PDF de rutina (como el de Camila) o escribe abajo qué necesitas para{" "}
                  <b className="text-white">{client?.fullName}</b>.
                </span>
              )}
            </div>

            <textarea
              rows={5}
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              className="w-full p-3 rounded-xl bg-[#09090B] border border-[#272730] focus:border-[#D4AF37] focus:outline-none text-white"
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="flex items-center gap-2 text-[11px] text-zinc-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={aiModeReplace}
                  onChange={(e) => setAiModeReplace(e.target.checked)}
                  className="accent-[#D4AF37]"
                />
                <span>Reemplazar sesiones actuales del alumno (si lo desmarcas, se suman)</span>
              </label>
              <button
                type="submit"
                disabled={aiLoading || readingFile}
                className="px-4 py-2.5 rounded-xl gold-gradient text-black font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {aiLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Procesando con IA...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Generar Sesiones Ahora</span>
                  </>
                )}
              </button>
            </div>
            {aiError && <p className="text-red-400 text-[11px]">{aiError}</p>}
          </form>
        )}

        {/* Barra de Alumno + Plantillas */}
        <div className="bg-[#131317] border border-[#272730] rounded-2xl p-4 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div>
            <label className="text-zinc-400 block mb-1">Alumno seleccionado</label>
            <select
              value={clientId}
              onChange={(e) => {
                setClientId(e.target.value);
                setDayIdx(0);
              }}
              className="w-full px-3 py-2 rounded-xl bg-[#09090B] border border-[#D4AF37]/50 text-white font-semibold"
            >
              {state?.clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.fullName} ({c.environment})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-zinc-400 block mb-1">Clonar desde Plantilla Guardada</label>
            <select
              defaultValue=""
              onChange={(e) => {
                if (e.target.value) cloneTemplateToClient(e.target.value);
                e.target.value = "";
              }}
              className="w-full px-3 py-2 rounded-xl bg-[#09090B] border border-[#272730] text-zinc-200"
            >
              <option value="">-- Elegir plantilla para agregar --</option>
              {state?.workoutTemplates.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title} ({t.exercises.length} ej.)
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end gap-2">
            <button
              onClick={addNewSession}
              className="flex-1 py-2 px-3 rounded-xl gold-gradient text-black font-bold flex items-center justify-center gap-1 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Nueva Sesión</span>
            </button>
          </div>
        </div>

        {/* Pestañas de Sesiones del Alumno */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {workouts.map((w, idx) => (
            <button
              key={w.id}
              onClick={() => setDayIdx(idx)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap border transition cursor-pointer ${
                dayIdx === idx
                  ? "bg-[#D4AF37] text-black border-[#D4AF37]"
                  : "bg-[#131317] text-zinc-300 border-[#272730] hover:border-[#D4AF37]/50"
              }`}
            >
              {w.dayLabel} — {w.title}
            </button>
          ))}
        </div>

        {/* Editor de la Sesión Actual */}
        {currentDay ? (
          <div className="space-y-4">
            <div className="bg-[#131317] border border-[#D4AF37]/30 rounded-2xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Dumbbell className="w-4 h-4 text-[#D4AF37]" />
                  <span className="text-sm font-bold text-[#F3D06B]">
                    Configuración de la Sesión · Total: {totalSeries} Series
                  </span>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={saveAsTemplate}
                    className="px-3 py-1.5 rounded-xl bg-[#09090B] border border-[#272730] hover:border-[#D4AF37] text-[11px] text-zinc-200 flex items-center gap-1 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5 text-[#D4AF37]" /> Guardar como Plantilla
                  </button>
                  <button
                    onClick={deleteCurrentSession}
                    className="px-2.5 py-1.5 rounded-xl bg-[#09090B] border border-red-500/30 text-[11px] text-red-400 flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Borrar Sesión
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <label className="text-zinc-400 block mb-1">Sesión / Día</label>
                  <input
                    value={currentDay.dayLabel}
                    onChange={(e) => updateDayField("dayLabel", e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#09090B] border border-[#272730] text-white"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-zinc-400 block mb-1">Enfoque / Título</label>
                  <input
                    value={currentDay.title}
                    onChange={(e) => updateDayField("title", e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#09090B] border border-[#272730] text-white"
                  />
                </div>
                <div>
                  <label className="text-zinc-400 block mb-1">Duración (min)</label>
                  <input
                    type="number"
                    value={currentDay.durationMin}
                    onChange={(e) => updateDayField("durationMin", Number(e.target.value) || 45)}
                    className="w-full px-3 py-2 rounded-xl bg-[#09090B] border border-[#272730] text-white"
                  />
                </div>
              </div>
            </div>

            {/* Ejercicios de la Sesión */}
            <div className="space-y-3">
              {currentDay.exercises.map((item, i) => (
                <div
                  key={item.slotId}
                  className="bg-[#131317] border border-[#272730] rounded-2xl p-4 space-y-3 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[#D4AF37]">Ejercicio #{i + 1}</span>
                    <button
                      onClick={() => removeSlot(item.slotId)}
                      className="text-red-400 hover:text-red-300 flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Quitar
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-6 gap-2.5">
                    <div className="md:col-span-2">
                      <label className="text-[10px] text-zinc-400 block mb-1">Ejercicio</label>
                      <select
                        value={item.exerciseId}
                        onChange={(e) => updateSlot(item.slotId, { exerciseId: e.target.value })}
                        className="w-full px-2.5 py-2 rounded-xl bg-[#09090B] border border-[#272730] text-white"
                      >
                        {state?.exercises.map((ex) => (
                          <option key={ex.id} value={ex.id}>
                            {ex.name} ({ex.environment})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] text-zinc-400 block mb-1">Series</label>
                      <input
                        type="number"
                        min={1}
                        max={10}
                        value={item.sets}
                        onChange={(e) => updateSlot(item.slotId, { sets: Number(e.target.value) })}
                        className="w-full px-2.5 py-2 rounded-xl bg-[#09090B] border border-[#272730] text-white text-center"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] text-zinc-400 block mb-1">Reps / Tiempo</label>
                      <input
                        value={item.repsTarget}
                        onChange={(e) => updateSlot(item.slotId, { repsTarget: e.target.value })}
                        placeholder="12 x pierna"
                        className="w-full px-2.5 py-2 rounded-xl bg-[#09090B] border border-[#272730] text-white"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] text-zinc-400 block mb-1">Descanso (seg)</label>
                      <input
                        type="number"
                        step={15}
                        value={item.restSeconds}
                        onChange={(e) =>
                          updateSlot(item.slotId, { restSeconds: Number(e.target.value) || 60 })
                        }
                        className="w-full px-2.5 py-2 rounded-xl bg-[#09090B] border border-[#272730] text-white text-center"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] text-zinc-400 block mb-1">RIR / RPE / Tempo</label>
                      <input
                        value={item.tempo}
                        onChange={(e) => updateSlot(item.slotId, { tempo: e.target.value })}
                        placeholder="RIR 3 → 2"
                        className="w-full px-2.5 py-2 rounded-xl bg-[#09090B] border border-[#272730] text-[#F3D06B]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    <div>
                      <label className="text-[10px] text-zinc-400 block mb-1">
                        Material / Referencia previa
                      </label>
                      <input
                        value={item.lastWeekRef}
                        onChange={(e) => updateSlot(item.slotId, { lastWeekRef: e.target.value })}
                        placeholder="Ej. Banda Light / BW"
                        className="w-full px-2.5 py-2 rounded-xl bg-[#09090B] border border-[#272730] text-zinc-300"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-zinc-400 block mb-1">
                        Progresión (Sem 1–4) y Nota Técnica
                      </label>
                      <input
                        value={item.coachNote}
                        onChange={(e) => updateSlot(item.slotId, { coachNote: e.target.value })}
                        placeholder="Ej. BW (4 semanas) — Bajada en 3 seg."
                        className="w-full px-2.5 py-2 rounded-xl bg-[#09090B] border border-[#272730] text-white"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Agregar Ejercicio a la Sesión */}
            <div className="bg-[#131317] border border-[#D4AF37]/35 rounded-2xl p-4 space-y-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-[#F3D06B]">+ Agregar Ejercicio a esta Sesión</span>
                <button
                  type="button"
                  onClick={() => setShowQuickEx((s) => !s)}
                  className="text-[11px] text-[#D4AF37] underline cursor-pointer"
                >
                  {showQuickEx ? "Cancelar nuevo ejercicio" : "¿No existe? Crear ejercicio rápido"}
                </button>
              </div>

              {!showQuickEx ? (
                <div className="flex flex-wrap gap-2">
                  <select
                    value={pickExId}
                    onChange={(e) => setPickExId(e.target.value)}
                    className="flex-1 min-w-[220px] px-3 py-2.5 rounded-xl bg-[#09090B] border border-[#272730] text-white"
                  >
                    {state?.exercises.map((ex) => (
                      <option key={ex.id} value={ex.id}>
                        {ex.name} · {ex.muscleGroup} ({ex.environment})
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => addExerciseToSession(pickExId)}
                    className="px-4 py-2.5 rounded-xl gold-gradient text-black font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Agregar</span>
                  </button>
                </div>
              ) : (
                <form onSubmit={createQuickExerciseAndAdd} className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 pt-1">
                  <input
                    required
                    value={qExName}
                    onChange={(e) => setQExName(e.target.value)}
                    placeholder="Nombre (ej. Hamstring Walkouts)"
                    className="sm:col-span-2 px-3 py-2 rounded-xl bg-[#09090B] border border-[#272730] text-white"
                  />
                  <select
                    value={qExMuscle}
                    onChange={(e) => setQExMuscle(e.target.value as MuscleGroup)}
                    className="px-3 py-2 rounded-xl bg-[#09090B] border border-[#272730] text-white"
                  >
                    {MUSCLE_CATALOG.map((m) => (
                      <option key={m.key} value={m.key}>
                        {m.key}
                      </option>
                    ))}
                  </select>
                  <select
                    value={qExEnv}
                    onChange={(e) => setQExEnv(e.target.value as Exercise["environment"])}
                    className="px-3 py-2 rounded-xl bg-[#09090B] border border-[#272730] text-white"
                  >
                    <option value="Gimnasio">Gimnasio</option>
                    <option value="Casa">Casa</option>
                    <option value="Parque">Parque</option>
                  </select>
                  <input
                    value={qExMat}
                    onChange={(e) => setQExMat(e.target.value)}
                    placeholder="Materiales (ej. Banda Light)"
                    className="sm:col-span-3 px-3 py-2 rounded-xl bg-[#09090B] border border-[#272730] text-white"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl gold-gradient text-black font-bold cursor-pointer"
                  >
                    Crear y Agregar
                  </button>
                </form>
              )}
            </div>
          </div>
        ) : (
          <div className="bg-[#131317] border border-[#272730] rounded-2xl p-6 text-center text-xs text-zinc-400">
            Este alumno no tiene sesiones todavía. Toca <b>&quot;+ Nueva Sesión&quot;</b> o{" "}
            <b>&quot;✨ Subir PDF / Crear con IA&quot;</b> arriba.
          </div>
        )}
      </div>
    </div>
  );
}