"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Dumbbell, Flame, Trophy } from "lucide-react";
import QiruHeader from "@/components/QiruHeader";
import { ClientRecord, getActiveClient, loadQiruState, QiruState } from "@/lib/qiruStore";

interface ExercisePR {
  exerciseId: string;
  name: string;
  muscleGroup: string;
  bestWeight: number;
  bestReps: number;
  estimated1RM: number;
  bestSetVolume: number;
}

export default function MarcasPage() {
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

  const prsMap = new Map<string, ExercisePR>();
  let totalTonnage = 0;

  client?.workouts.forEach((day) => {
    day.exercises.forEach((slot) => {
      const ex = state?.exercises.find((e) => e.id === slot.exerciseId);
      if (!ex) return;

      slot.logs.forEach((log) => {
        const w = Number(log.weightKg) || 0;
        const r = Number(log.reps) || 0;
        if (w <= 0 && r <= 0) return;

        totalTonnage += w * r;
        const est1RM = w > 0 && r > 0 ? (r === 1 ? w : Math.round(w * (1 + r / 30))) : 0;
        const setVol = w * r;

        const existing = prsMap.get(ex.id);
        if (
          !existing ||
          w > existing.bestWeight ||
          (w === existing.bestWeight && r > existing.bestReps)
        ) {
          prsMap.set(ex.id, {
            exerciseId: ex.id,
            name: ex.name,
            muscleGroup: ex.muscleGroup,
            bestWeight: w,
            bestReps: r,
            estimated1RM: est1RM,
            bestSetVolume: setVol,
          });
        }
      });
    });
  });

  const prs = Array.from(prsMap.values());

  return (
    <div className="min-h-screen flex justify-center bg-[#050507] md:py-6">
      <div className="w-full max-w-[440px] min-h-screen md:min-h-[820px] bg-[#09090B] md:rounded-[34px] md:border md:border-[#272730] flex flex-col overflow-hidden shadow-2xl">
        <QiruHeader subtitle="Marcas y PRs" backHref="/progreso" backLabel="Progreso" />

        <main className="flex-1 p-4 space-y-4 overflow-y-auto">
          {/* Tarjeta Resumen */}
          <div className="bg-gradient-to-br from-[#191920] to-[#111115] border border-[#D4AF37]/40 rounded-2xl p-4 grid grid-cols-2 gap-3">
            <div>
              <span className="text-[10px] uppercase tracking-wider text-[#D4AF37] font-bold flex items-center gap-1">
                <Trophy className="w-3.5 h-3.5" /> Récords activos
              </span>
              <div className="text-2xl font-bold text-white mt-1">{prs.length}</div>
              <div className="text-[10px] text-zinc-400">Ejercicios medidos</div>
            </div>
            <div>
              <span className="text-[10px] uppercase tracking-wider text-[#D4AF37] font-bold flex items-center gap-1">
                <Flame className="w-3.5 h-3.5" /> Tonelaje plan
              </span>
              <div className="text-2xl font-bold text-[#F3D06B] mt-1">
                {totalTonnage.toLocaleString("es-CO")} kg
              </div>
              <div className="text-[10px] text-zinc-400">Carga acumulada</div>
            </div>
          </div>

          {/* Lista de Récords Personales */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="text-xs uppercase tracking-wider text-zinc-400 font-semibold">
                Mejores Marcas por Ejercicio
              </h2>
              <Link href="/plan/entrenar" className="text-[11px] text-[#D4AF37] hover:underline">
                Registrar hoy →
              </Link>
            </div>

            {prs.length === 0 ? (
              <div className="bg-[#131317] border border-[#272730] rounded-2xl p-6 text-center space-y-2">
                <Dumbbell className="w-8 h-8 text-zinc-600 mx-auto" />
                <p className="text-xs text-zinc-400">
                  Aún no hay pesos ni repeticiones registradas en tu rutina actual.
                </p>
                <Link
                  href="/plan/entrenar"
                  className="inline-block px-4 py-2 rounded-xl gold-gradient text-black font-bold text-xs mt-1"
                >
                  Ir a Entrenar
                </Link>
              </div>
            ) : (
              prs.map((pr) => (
                <div
                  key={pr.exerciseId}
                  className="bg-[#131317] border border-[#272730] rounded-2xl p-4 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-[#D4AF37] font-semibold">
                        {pr.muscleGroup}
                      </span>
                      <h3 className="text-sm font-bold text-white mt-0.5">{pr.name}</h3>
                    </div>
                    <span className="px-2.5 py-1 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-xs font-bold text-[#F3D06B] shrink-0">
                      {pr.bestWeight > 0
                        ? `${pr.bestWeight} kg × ${pr.bestReps}`
                        : `${pr.bestReps} reps`}
                    </span>
                  </div>

                  {pr.estimated1RM > 0 && (
                    <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
                      <div className="bg-[#09090B] border border-[#272730] rounded-xl p-2.5">
                        <span className="text-[10px] text-zinc-500 block">1RM Estimado</span>
                        <span className="font-bold text-white">{pr.estimated1RM} kg</span>
                      </div>
                      <div className="bg-[#09090B] border border-[#272730] rounded-xl p-2.5">
                        <span className="text-[10px] text-zinc-500 block">Mejor Serie (Vol.)</span>
                        <span className="font-bold text-white">{pr.bestSetVolume} kg</span>
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </main>
      </div>
    </div>
  );
}