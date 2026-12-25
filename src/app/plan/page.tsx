"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Calendar, ChevronRight, Clock, Download, Dumbbell, Play, Target } from "lucide-react";
import QiruHeader from "@/components/QiruHeader";
import { ClientRecord, getActiveClient, loadQiruState, QiruState } from "@/lib/qiruStore";

export default function PlanPage() {
  const [state, setState] = useState<QiruState | null>(null);
  const [client, setClient] = useState<ClientRecord | null>(null);

  useEffect(() => {
    const id = setTimeout(() => {
      const loaded = loadQiruState();
      setState(loaded);
      setClient(getActiveClient(loaded));
    }, 0);
    return () => clearTimeout(id);
  }, []);

  const getExerciseName = (exerciseId: string) => {
    return state?.exercises.find((e) => e.id === exerciseId)?.name || "Ejercicio";
  };

  return (
    <div className="min-h-screen flex justify-center bg-[#050507] md:py-6">
      <div className="w-full max-w-[440px] min-h-screen md:min-h-[820px] bg-[#09090B] md:rounded-[34px] md:border md:border-[#272730] flex flex-col overflow-hidden shadow-2xl">
        <QiruHeader subtitle="Mi Plan" backHref="/inicio" backLabel="Inicio" />

        <main className="flex-1 p-4 space-y-4 overflow-y-auto">
          {/* Resumen del Mesociclo */}
          <div className="bg-gradient-to-br from-[#191920] to-[#111115] border border-[#D4AF37]/40 rounded-2xl p-4 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[10px] uppercase tracking-widest text-[#D4AF37] font-bold">
                  Mesociclo Actual
                </span>
                <h1 className="text-lg font-bold text-white mt-0.5">Plan de {client?.fullName.split(" ")[0]}</h1>
              </div>
              <button
                onClick={() => window.print()}
                className="px-3 py-1.5 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/50 text-[11px] font-semibold text-[#F3D06B] flex items-center gap-1.5 hover:bg-[#D4AF37] hover:text-black transition cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Guardar PDF</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="bg-[#09090B]/70 border border-[#272730] rounded-xl p-2.5 flex items-center gap-2">
                <Target className="w-4 h-4 text-[#D4AF37] shrink-0" />
                <div className="min-w-0">
                  <div className="text-[10px] text-zinc-400">Objetivo</div>
                  <div className="font-semibold text-white truncate">{client?.goal}</div>
                </div>
              </div>
              <div className="bg-[#09090B]/70 border border-[#272730] rounded-xl p-2.5 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#D4AF37] shrink-0" />
                <div className="min-w-0">
                  <div className="text-[10px] text-zinc-400">Frecuencia</div>
                  <div className="font-semibold text-white truncate">
                    {client?.workouts.length || 0} días / semana
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Lista de Días de la Rutina */}
          <div className="space-y-3">
            <h2 className="text-xs uppercase tracking-wider text-zinc-400 font-semibold">
              Días de Entrenamiento
            </h2>

            {client?.workouts.map((day, idx) => (
              <div
                key={day.id}
                className={`bg-[#131317] border ${
                  idx === 0 ? "border-[#D4AF37]/50" : "border-[#272730]"
                } rounded-2xl p-4 space-y-3`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-[#D4AF37] font-bold">
                      {day.dayLabel}
                    </span>
                    <h3 className="text-base font-bold text-white mt-0.5">{day.title}</h3>
                    <div className="flex items-center gap-3 text-[11px] text-zinc-400 mt-1">
                      <span className="flex items-center gap-1">
                        <Dumbbell className="w-3.5 h-3.5 text-[#D4AF37]" /> {day.exercises.length} ejercicios
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-[#D4AF37]" /> ~{day.durationMin} min
                      </span>
                    </div>
                  </div>
                  {idx === 0 && (
                    <span className="px-2 py-0.5 rounded-md bg-[#D4AF37]/15 text-[#F3D06B] text-[10px] font-bold">
                      HOY
                    </span>
                  )}
                </div>

                {/* Vista previa de los ejercicios del día */}
                <div className="bg-[#09090B]/70 border border-[#272730] rounded-xl p-3 space-y-1.5">
                  {day.exercises.map((item, exIdx) => (
                    <div key={item.slotId} className="flex items-center justify-between text-xs">
                      <span className="text-zinc-300 truncate pr-2">
                        {exIdx + 1}. {getExerciseName(item.exerciseId)}
                      </span>
                      <span className="text-[11px] text-[#D4AF37] font-mono shrink-0">
                        {item.sets}×{item.repsTarget}
                      </span>
                    </div>
                  ))}
                </div>

                <Link
                  href={`/plan/entrenar?day=${day.id}`}
                  className={`w-full py-2.5 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition ${
                    idx === 0
                      ? "gold-gradient text-black"
                      : "bg-[#1B1B22] border border-[#272730] text-white hover:border-[#D4AF37]"
                  }`}
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Abrir Sesión de Entrenamiento</span>
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}