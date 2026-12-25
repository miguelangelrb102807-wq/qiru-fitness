"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  Camera,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  LineChart,
  Trophy,
} from "lucide-react";
import QiruHeader from "@/components/QiruHeader";
import { ClientRecord, getActiveClient, loadQiruState } from "@/lib/qiruStore";

export default function ProgresoHubPage() {
  const [client, setClient] = useState<ClientRecord | null>(null);
  const [monthIdx, setMonthIdx] = useState(0);

  useEffect(() => {
    const id = setTimeout(() => {
      const loaded = loadQiruState();
      const active = getActiveClient(loaded);
      setClient(active);
      setMonthIdx(Math.max(0, active.monthlyMetrics.length - 1));
    }, 0);
    return () => clearTimeout(id);
  }, []);

  const metrics = client?.monthlyMetrics || [];
  const current = metrics[monthIdx];
  const prev = monthIdx > 0 ? metrics[monthIdx - 1] : null;

  const formatDiff = (currVal: number, prevVal: number | undefined, unit: string) => {
    if (prevVal === undefined) return "Mes base inicial";
    const diff = Number((currVal - prevVal).toFixed(1));
    if (diff === 0) return `Sin cambio (${unit})`;
    const sign = diff > 0 ? "+" : "";
    return `${sign}${diff} ${unit} vs mes ant.`;
  };

  return (
    <div className="min-h-screen flex justify-center bg-[#050507] md:py-6">
      <div className="w-full max-w-[440px] min-h-screen md:min-h-[820px] bg-[#09090B] md:rounded-[34px] md:border md:border-[#272730] flex flex-col overflow-hidden shadow-2xl">
        <QiruHeader subtitle="Mi Progreso" backHref="/inicio" backLabel="Inicio" />

        <main className="flex-1 p-4 space-y-4 overflow-y-auto">
          {/* Selector Mes a Mes */}
          <div className="bg-[#131317] border border-[#D4AF37]/35 rounded-2xl p-3 flex items-center justify-between">
            <button
              onClick={() => setMonthIdx((i) => Math.max(0, i - 1))}
              disabled={monthIdx <= 0}
              className="w-9 h-9 rounded-xl bg-[#09090B] border border-[#272730] flex items-center justify-center text-zinc-300 disabled:opacity-30 hover:border-[#D4AF37] cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="text-center">
              <span className="text-[10px] uppercase tracking-widest text-zinc-500 font-semibold">
                Evaluación Mensual
              </span>
              <h1 className="text-sm font-bold text-[#F3D06B]">
                {current?.label || "Sin registros"}
              </h1>
            </div>
            <button
              onClick={() => setMonthIdx((i) => Math.min(metrics.length - 1, i + 1))}
              disabled={monthIdx >= metrics.length - 1}
              className="w-9 h-9 rounded-xl bg-[#09090B] border border-[#272730] flex items-center justify-center text-zinc-300 disabled:opacity-30 hover:border-[#D4AF37] cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Resumen Rápido del Mes */}
          {current && (
            <div className="grid grid-cols-2 gap-2.5">
              <div className="bg-[#131317] border border-[#272730] rounded-2xl p-3">
                <div className="text-[11px] text-zinc-400">Peso Corporal</div>
                <div className="text-lg font-bold text-white mt-0.5">{current.weightKg} kg</div>
                <div className="text-[10px] text-[#D4AF37]">
                  {formatDiff(current.weightKg, prev?.weightKg, "kg")}
                </div>
              </div>
              <div className="bg-[#131317] border border-[#272730] rounded-2xl p-3">
                <div className="text-[11px] text-zinc-400">Talla</div>
                <div className="text-lg font-bold text-white mt-0.5">{current.heightM} m</div>
                <div className="text-[10px] text-zinc-500">Estatura base</div>
              </div>
              <div className="bg-[#131317] border border-[#272730] rounded-2xl p-3">
                <div className="text-[11px] text-zinc-400">% Grasa Corporal</div>
                <div className="text-lg font-bold text-[#F3D06B] mt-0.5">{current.bodyFatPct} %</div>
                <div className="text-[10px] text-emerald-400">
                  {formatDiff(current.bodyFatPct, prev?.bodyFatPct, "%")}
                </div>
              </div>
              <div className="bg-[#131317] border border-[#272730] rounded-2xl p-3">
                <div className="text-[11px] text-zinc-400">% Tejido Muscular</div>
                <div className="text-lg font-bold text-white mt-0.5">{current.musclePct} %</div>
                <div className="text-[10px] text-emerald-400">
                  {formatDiff(current.musclePct, prev?.musclePct, "%")}
                </div>
              </div>
            </div>
          )}

          {/* Subdivisión en las 4 Sub-interfaces de Progreso */}
          <div className="space-y-2.5 pt-1">
            <h2 className="text-xs uppercase tracking-wider text-zinc-400 font-semibold">
              Secciones de Progreso
            </h2>

            <Link
              href="/progreso/medidas"
              className="bg-[#131317] border border-[#272730] hover:border-[#D4AF37]/70 rounded-2xl p-3.5 flex items-center justify-between transition group"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#D4AF37]/12 border border-[#D4AF37]/30 flex items-center justify-center text-[#D4AF37]">
                  <LineChart className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-white">Antropometría y Gráficas</div>
                  <div className="text-[11px] text-zinc-400">Peso, % grasa, % músculo mes a mes</div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-zinc-500 group-hover:text-[#D4AF37]" />
            </Link>

            <Link
              href="/progreso/fotos"
              className="bg-[#131317] border border-[#272730] hover:border-[#D4AF37]/70 rounded-2xl p-3.5 flex items-center justify-between transition group"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#D4AF37]/12 border border-[#D4AF37]/30 flex items-center justify-center text-[#D4AF37]">
                  <Camera className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-white">Galería Privada & Comparador</div>
                  <div className="text-[11px] text-zinc-400">Fotos frente, perfil, espalda + Antes/Después</div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-zinc-500 group-hover:text-[#D4AF37]" />
            </Link>

            <Link
              href="/progreso/marcas"
              className="bg-[#131317] border border-[#272730] hover:border-[#D4AF37]/70 rounded-2xl p-3.5 flex items-center justify-between transition group"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#D4AF37]/12 border border-[#D4AF37]/30 flex items-center justify-center text-[#F3D06B]">
                  <Trophy className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-white">Récords (PRs) y 1RM</div>
                  <div className="text-[11px] text-zinc-400">Marcas máximas en gimnasio y fuerza</div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-zinc-500 group-hover:text-[#D4AF37]" />
            </Link>

            <Link
              href="/progreso/tests"
              className="bg-[#131317] border border-[#272730] hover:border-[#D4AF37]/70 rounded-2xl p-3.5 flex items-center justify-between transition group"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#D4AF37]/12 border border-[#D4AF37]/30 flex items-center justify-center text-[#D4AF37]">
                  <ClipboardCheck className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-white">Tests Genéricos</div>
                  <div className="text-[11px] text-zinc-400">Evaluaciones iniciales y reevaluación</div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-zinc-500 group-hover:text-[#D4AF37]" />
            </Link>
          </div>

          {/* Nota del Entrenador */}
          {current?.notes && (
            <div className="bg-[#131317] border border-[#272730] rounded-2xl p-3.5 space-y-1">
              <div className="text-[10px] uppercase tracking-wider text-[#D4AF37] font-bold flex items-center gap-1">
                <Activity className="w-3.5 h-3.5" /> Observación del mes ({current.label})
              </div>
              <p className="text-xs text-zinc-300 leading-relaxed">{current.notes}</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}