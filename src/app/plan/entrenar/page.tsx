"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeftRight,
  Check,
  CheckCircle2,
  Clock,
  Play,
  RotateCcw,
  X,
} from "lucide-react";
import QiruHeader from "@/components/QiruHeader";
import {
  ClientRecord,
  Exercise,
  getActiveClient,
  loadQiruState,
  QiruState,
  saveQiruState,
  WorkoutDay,
} from "@/lib/qiruStore";

function playBeep() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.25);
  } catch {
    // ignore audio restrictions
  }
}

export default function EntrenarPage() {
  const router = useRouter();
  const [state, setState] = useState<QiruState | null>(null);
  const [client, setClient] = useState<ClientRecord | null>(null);
  const [day, setDay] = useState<WorkoutDay | null>(null);

  const [timerSeconds, setTimerSeconds] = useState(90);
  const [timerRunning, setTimerRunning] = useState(false);

  const [videoModalEx, setVideoModalEx] = useState<Exercise | null>(null);
  const [videoMode, setVideoMode] = useState<"corto" | "largo">("corto");
  const [swapSlot, setSwapSlot] = useState<{ slotId: string; currentEx: Exercise } | null>(null);

  useEffect(() => {
    const id = setTimeout(() => {
      const loaded = loadQiruState();
      const activeClient = getActiveClient(loaded);
      const params = new URLSearchParams(window.location.search);
      const dayId = params.get("day");
      const foundDay = activeClient.workouts.find((w) => w.id === dayId) || activeClient.workouts[0] || null;

      setState(loaded);
      setClient(activeClient);
      setDay(foundDay);
    }, 0);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => {
    if (!timerRunning) return;
    if (timerSeconds <= 0) {
      const id = setTimeout(() => {
        setTimerRunning(false);
        playBeep();
      }, 0);
      return () => clearTimeout(id);
    }
    const id = setTimeout(() => {
      setTimerSeconds((s) => s - 1);
    }, 1000);
    return () => clearTimeout(id);
  }, [timerRunning, timerSeconds]);

  const persistDayUpdate = (updatedDay: WorkoutDay) => {
    if (!state || !client) return;
    const updatedClients = state.clients.map((c) =>
      c.id === client.id
        ? { ...c, workouts: c.workouts.map((w) => (w.id === updatedDay.id ? updatedDay : w)) }
        : c
    );
    const nextState: QiruState = { ...state, clients: updatedClients };
    setState(nextState);
    setDay(updatedDay);
    saveQiruState(nextState);
  };

  const updateLogField = (
    slotId: string,
    setIdx: number,
    field: "weightKg" | "reps" | "rpe",
    value: string
  ) => {
    if (!day) return;
    const updated: WorkoutDay = {
      ...day,
      exercises: day.exercises.map((ex) =>
        ex.slotId === slotId
          ? {
              ...ex,
              logs: ex.logs.map((l, idx) => (idx === setIdx ? { ...l, [field]: value } : l)),
            }
          : ex
      ),
    };
    persistDayUpdate(updated);
  };

  const toggleSetDone = (slotId: string, setIdx: number, restSec: number) => {
    if (!day) return;
    let turnedOn = false;
    const updated: WorkoutDay = {
      ...day,
      exercises: day.exercises.map((ex) => {
        if (ex.slotId !== slotId) return ex;
        return {
          ...ex,
          logs: ex.logs.map((l, idx) => {
            if (idx !== setIdx) return l;
            turnedOn = !l.done;
            return { ...l, done: !l.done };
          }),
        };
      }),
    };
    persistDayUpdate(updated);
    if (turnedOn) {
      setTimerSeconds(restSec);
      setTimerRunning(true);
    }
  };

  const applySwap = (newExId: string) => {
    if (!day || !swapSlot) return;
    const updated: WorkoutDay = {
      ...day,
      exercises: day.exercises.map((ex) =>
        ex.slotId === swapSlot.slotId ? { ...ex, exerciseId: newExId } : ex
      ),
    };
    persistDayUpdate(updated);
    setSwapSlot(null);
  };

  const finishSession = () => {
    if (!state || !client) return;
    const updatedClients = state.clients.map((c) =>
      c.id === client.id ? { ...c, streakDays: c.streakDays + 1 } : c
    );
    saveQiruState({ ...state, clients: updatedClients });
    alert("¡Excelente entrenamiento! Tus marcas se guardaron en Mi Progreso.");
    router.push("/inicio");
  };

  const formatTime = (sec: number) => {
    const m = String(Math.floor(sec / 60)).padStart(2, "0");
    const s = String(sec % 60).padStart(2, "0");
    return `${m}:${s}`;
  };

  const completedSets =
    day?.exercises.reduce((acc, ex) => acc + ex.logs.filter((l) => l.done).length, 0) || 0;
  const totalSets = day?.exercises.reduce((acc, ex) => acc + ex.logs.length, 0) || 0;

  return (
    <div className="min-h-screen flex justify-center bg-[#050507] md:py-6">
      <div className="w-full max-w-[440px] min-h-screen md:min-h-[820px] bg-[#09090B] md:rounded-[34px] md:border md:border-[#272730] flex flex-col overflow-hidden shadow-2xl">
        <QiruHeader subtitle={day?.title || "Sesión Activa"} backHref="/plan" backLabel="Mi Plan" />

        {/* Barra Fija: Temporizador de Descanso + Progreso de Series */}
        <div className="sticky top-[57px] z-20 bg-[#131317]/95 backdrop-blur border-b border-[#D4AF37]/30 px-4 py-2.5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/40 flex items-center justify-center text-[#D4AF37]">
              <Clock className="w-4 h-4" />
            </div>
            <div>
              <span className="block text-[10px] uppercase tracking-wider text-zinc-400">
                Descanso · {completedSets}/{totalSets} series
              </span>
              <span className="font-mono text-lg font-bold text-[#F3D06B] leading-none">
                {formatTime(timerSeconds)}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setTimerSeconds((s) => s + 15)}
              className="px-2 py-1.5 rounded-lg bg-[#09090B] border border-[#272730] text-[11px] text-zinc-300 cursor-pointer"
            >
              +15s
            </button>
            <button
              onClick={() => setTimerRunning((r) => !r)}
              className="px-3 py-1.5 rounded-lg gold-gradient text-black font-bold text-xs cursor-pointer"
            >
              {timerRunning ? "PAUSAR" : "INICIAR"}
            </button>
            <button
              onClick={() => {
                setTimerRunning(false);
                setTimerSeconds(90);
              }}
              className="p-1.5 rounded-lg bg-[#09090B] border border-[#272730] text-zinc-400 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <main className="flex-1 p-4 space-y-4 overflow-y-auto">
          {day?.exercises.map((slot, index) => {
            const ex = state?.exercises.find((e) => e.id === slot.exerciseId);
            if (!ex) return null;
            const allDone = slot.logs.every((l) => l.done);

            return (
              <div
                key={slot.slotId}
                className={`bg-[#131317] border ${
                  allDone ? "border-[#D4AF37]/70" : "border-[#272730]"
                } rounded-2xl p-3.5 space-y-3`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[10px] px-2 py-0.5 rounded bg-[#D4AF37]/15 text-[#D4AF37] font-bold">
                        {index + 1}. {ex.environment}
                      </span>
                      <span className="text-[10px] text-zinc-400">
                        {slot.sets}×{slot.repsTarget} · Tempo {slot.tempo} · {slot.restSeconds}s
                      </span>
                    </div>
                    <h2 className="text-sm font-bold text-white mt-1">{ex.name}</h2>
                    <p className="text-[11px] text-[#F3D06B] mt-0.5">
                      Semana pasada: <b>{slot.lastWeekRef}</b>
                    </p>
                  </div>

                  <div className="flex gap-1.5 shrink-0">
                    <button
                      onClick={() => {
                        setVideoModalEx(ex);
                        setVideoMode("corto");
                      }}
                      className="px-2.5 py-1.5 rounded-xl bg-[#09090B] border border-[#272730] hover:border-[#D4AF37] text-[11px] text-[#F3D06B] font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <Play className="w-3 h-3" /> Video
                    </button>
                    <button
                      onClick={() => setSwapSlot({ slotId: slot.slotId, currentEx: ex })}
                      title="Cambiar por máquina ocupada o entorno"
                      className="p-1.5 rounded-xl bg-[#09090B] border border-[#272730] hover:border-[#D4AF37] text-zinc-300 cursor-pointer"
                    >
                      <ArrowLeftRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {slot.coachNote && (
                  <p className="text-[11px] text-zinc-400 bg-[#09090B]/70 px-2.5 py-1.5 rounded-lg border border-[#272730]/70">
                    💡 {slot.coachNote}
                  </p>
                )}

                {/* Tabla de Series */}
                <div className="space-y-1.5">
                  <div className="grid grid-cols-12 gap-1.5 px-2 text-[10px] text-zinc-500 uppercase">
                    <span className="col-span-2">Serie</span>
                    <span className="col-span-3 text-center">Peso (kg)</span>
                    <span className="col-span-3 text-center">Reps</span>
                    <span className="col-span-2 text-center">RPE</span>
                    <span className="col-span-2 text-right">Ok</span>
                  </div>

                  {slot.logs.map((log, setIdx) => (
                    <div
                      key={setIdx}
                      className={`grid grid-cols-12 gap-1.5 items-center px-2 py-1.5 rounded-xl border ${
                        log.done
                          ? "bg-[#D4AF37]/10 border-[#D4AF37]/40"
                          : "bg-[#09090B]/80 border-[#272730]/70"
                      }`}
                    >
                      <span className="col-span-2 text-xs font-semibold text-zinc-400">#{setIdx + 1}</span>
                      <input
                        type="number"
                        placeholder="kg"
                        value={log.weightKg}
                        onChange={(e) => updateLogField(slot.slotId, setIdx, "weightKg", e.target.value)}
                        className="col-span-3 bg-[#131317] border border-[#272730] rounded-lg py-1 text-center text-xs text-white focus:border-[#D4AF37] focus:outline-none"
                      />
                      <input
                        type="number"
                        placeholder={slot.repsTarget}
                        value={log.reps}
                        onChange={(e) => updateLogField(slot.slotId, setIdx, "reps", e.target.value)}
                        className="col-span-3 bg-[#131317] border border-[#272730] rounded-lg py-1 text-center text-xs text-white focus:border-[#D4AF37] focus:outline-none"
                      />
                      <input
                        type="text"
                        placeholder="8"
                        value={log.rpe}
                        onChange={(e) => updateLogField(slot.slotId, setIdx, "rpe", e.target.value)}
                        className="col-span-2 bg-[#131317] border border-[#272730] rounded-lg py-1 text-center text-xs text-zinc-300 focus:border-[#D4AF37] focus:outline-none"
                      />
                      <div className="col-span-2 flex justify-end">
                        <button
                          onClick={() => toggleSetDone(slot.slotId, setIdx, slot.restSeconds)}
                          className={`w-7 h-7 rounded-lg flex items-center justify-center transition cursor-pointer ${
                            log.done
                              ? "bg-[#D4AF37] text-black"
                              : "bg-[#131317] border border-[#272730] text-zinc-500"
                          }`}
                        >
                          <Check className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}

          <button
            onClick={finishSession}
            className="w-full py-3.5 rounded-2xl gold-gradient text-black font-bold text-sm flex items-center justify-center gap-2 shadow-lg cursor-pointer"
          >
            <CheckCircle2 className="w-5 h-5" />
            <span>FINALIZAR SESIÓN DE HOY</span>
          </button>
        </main>

        {/* Modal Video Rápido (Corto / Largo) */}
        {videoModalEx && (
          <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="w-full max-w-[390px] bg-[#131317] border border-[#D4AF37]/40 rounded-2xl overflow-hidden shadow-2xl">
              <div className="px-4 py-3 border-b border-[#272730] flex justify-between items-center">
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-[#D4AF37] font-bold">
                    {videoModalEx.muscleGroup} · {videoModalEx.environment}
                  </span>
                  <h3 className="text-sm font-bold text-white">{videoModalEx.name}</h3>
                </div>
                <button
                  onClick={() => setVideoModalEx(null)}
                  className="w-7 h-7 rounded-full bg-[#09090B] flex items-center justify-center text-zinc-400 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-4 space-y-3">
                <div className="flex bg-[#09090B] p-1 rounded-xl border border-[#272730]">
                  <button
                    onClick={() => setVideoMode("corto")}
                    className={`flex-1 py-1.5 text-[11px] font-bold rounded-lg cursor-pointer ${
                      videoMode === "corto" ? "bg-[#D4AF37] text-black" : "text-zinc-400"
                    }`}
                  >
                    Clip Corto (10-15s)
                  </button>
                  <button
                    onClick={() => setVideoMode("largo")}
                    className={`flex-1 py-1.5 text-[11px] font-bold rounded-lg cursor-pointer ${
                      videoMode === "largo" ? "bg-[#D4AF37] text-black" : "text-zinc-400"
                    }`}
                  >
                    Video Largo Explicativo
                  </button>
                </div>

                <div className="aspect-video rounded-xl bg-black border border-[#272730] flex flex-col items-center justify-center p-4 text-center">
                  {(videoMode === "corto" ? videoModalEx.shortVideoUrl : videoModalEx.longVideoUrl) ? (
                    <video
                      src={videoMode === "corto" ? videoModalEx.shortVideoUrl : videoModalEx.longVideoUrl}
                      controls
                      loop={videoMode === "corto"}
                      autoPlay
                      playsInline
                      className="w-full h-full rounded-lg object-cover"
                    />
                  ) : (
                    <>
                      <div className="w-11 h-11 rounded-full gold-gradient text-black flex items-center justify-center mb-2">
                        <Play className="w-5 h-5" />
                      </div>
                      <p className="text-xs font-semibold text-[#F3D06B]">
                        {videoMode === "corto" ? "Bucle técnico rápido (10-15s)" : "Explicación detallada completa"}
                      </p>
                      <p className="text-[10px] text-zinc-500 mt-1">
                        Pega el enlace de este video desde tu Coach Studio → Biblioteca
                      </p>
                    </>
                  )}
                </div>

                <div className="bg-[#09090B] rounded-xl p-3 border border-[#272730] space-y-1.5 text-xs">
                  <p className="text-[#D4AF37] font-bold text-[10px] uppercase">Claves técnicas</p>
                  <p className="text-zinc-300">{videoModalEx.cues}</p>
                  <p className="text-red-400/90 text-[11px] pt-1">
                    <b>Evita:</b> {videoModalEx.errors}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Modal Reemplazo Inteligente ($0) */}
        {swapSlot && (
          <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="w-full max-w-[390px] bg-[#131317] border border-[#D4AF37]/40 rounded-2xl overflow-hidden shadow-2xl">
              <div className="px-4 py-3 border-b border-[#272730] flex justify-between items-center">
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-[#D4AF37] font-bold">
                    Alternativas Equivalentes
                  </span>
                  <h3 className="text-sm font-bold text-white">Cambiar {swapSlot.currentEx.name}</h3>
                </div>
                <button
                  onClick={() => setSwapSlot(null)}
                  className="w-7 h-7 rounded-full bg-[#09090B] flex items-center justify-center text-zinc-400 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-4 space-y-2">
                {state?.exercises
                  .filter((e) => e.pattern === swapSlot.currentEx.pattern && e.id !== swapSlot.currentEx.id)
                  .map((alt) => (
                    <button
                      key={alt.id}
                      onClick={() => applySwap(alt.id)}
                      className="w-full text-left p-3 rounded-xl bg-[#09090B] border border-[#272730] hover:border-[#D4AF37] flex justify-between items-center transition cursor-pointer"
                    >
                      <div>
                        <div className="text-xs font-bold text-white">{alt.name}</div>
                        <div className="text-[10px] text-[#D4AF37] mt-0.5">
                          Entorno: {alt.environment} · {alt.muscleGroup}
                        </div>
                      </div>
                      <span className="text-xs font-bold text-[#F3D06B]">Elegir →</span>
                    </button>
                  ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}