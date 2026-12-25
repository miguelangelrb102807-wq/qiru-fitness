"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Printer } from "lucide-react";
import { ClientRecord, getActiveClient, loadQiruState, QiruState } from "@/lib/qiruStore";

export default function PlanPdfPage() {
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

  const formatRest = (sec: number) => {
    if (sec >= 60) {
      const m = Math.floor(sec / 60);
      const r = sec % 60;
      return r > 0 ? `${m}:${String(r).padStart(2, "0")} min` : `${m} min`;
    }
    return `${sec} seg`;
  };

  const getEx = (id: string) => state?.exercises.find((e) => e.id === id);

  return (
    <div className="min-h-screen bg-zinc-900 print:bg-white py-6 px-4 print:p-0">
      {/* Barra superior (se oculta al guardar/imprimir PDF) */}
      <div className="max-w-4xl mx-auto mb-4 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link
          href="/plan"
          className="px-3.5 py-2 rounded-xl bg-[#131317] border border-[#272730] text-xs font-semibold text-zinc-200 hover:border-[#D4AF37] flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4 text-[#D4AF37]" />
          <span>Volver a Mi Plan</span>
        </Link>

        <div className="flex items-center gap-2">
          <span className="text-[11px] text-zinc-400 hidden sm:inline">
            Tip: en Destino elige &quot;Guardar como PDF&quot;
          </span>
          <button
            onClick={() => window.print()}
            className="px-4 py-2 rounded-xl gold-gradient text-black font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-lg"
          >
            <Printer className="w-4 h-4" />
            <span>Guardar / Imprimir PDF</span>
          </button>
        </div>
      </div>

      {/* Hoja Blanca Imprimible */}
      <div className="max-w-4xl mx-auto bg-white text-zinc-900 rounded-2xl print:rounded-none shadow-2xl print:shadow-none p-6 md:p-10 space-y-6">
        {/* Encabezado */}
        <div className="border-b-2 border-[#B89020] pb-4 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold tracking-widest uppercase text-[#9A7817]">
              QIRÚ FITNESS • PROGRAMA DE ENTRENAMIENTO PERSONALIZADO
            </span>
            <span className="text-[11px] text-zinc-500 font-medium">
              {state?.coach.registrationType}
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-zinc-900 leading-tight">
            Planificación de Entrenamiento — {client?.workouts.length || 0} Sesiones Semanales
          </h1>
          <p className="text-xs text-zinc-600">
            <b>Alumno(a):</b> {client?.fullName} &nbsp;|&nbsp; <b>Espacio:</b>{" "}
            {client?.environment} &nbsp;|&nbsp; <b>Entrenador:</b> {state?.coach.fullName}
          </p>
        </div>

        {/* Objetivo */}
        <div className="bg-amber-50/70 border-l-4 border-[#B89020] p-3.5 rounded-r-lg text-xs text-zinc-800 leading-relaxed">
          <b>Objetivo Principal:</b> {client?.goal}. Planificación estructurada con control de
          esfuerzo (RIR/RPE), técnica guiada en video y progresión medible semana a semana.
        </div>

        {/* 1. Tabla Resumen Semanal */}
        <div className="space-y-2 break-inside-avoid">
          <h2 className="text-sm font-bold text-[#9A7817] uppercase tracking-wide">
            1. Guía Mensual y Distribución Semanal
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse border border-zinc-200">
              <thead>
                <tr className="bg-[#18181B] text-[#F3D06B] text-left">
                  <th className="p-2.5 border border-zinc-300">Sesión</th>
                  <th className="p-2.5 border border-zinc-300">Enfoque</th>
                  <th className="p-2.5 border border-zinc-300">Grupos Musculares</th>
                  <th className="p-2.5 border border-zinc-300 text-center">Duración</th>
                  <th className="p-2.5 border border-zinc-300 text-center">Series Totales</th>
                </tr>
              </thead>
              <tbody>
                {client?.workouts.map((day) => {
                  const totalSeries = day.exercises.reduce((a, b) => a + b.sets, 0);
                  const muscles = Array.from(
                    new Set(
                      day.exercises
                        .map((item) => getEx(item.exerciseId)?.muscleGroup)
                        .filter(Boolean)
                    )
                  ).join(", ");
                  return (
                    <tr key={day.id} className="even:bg-zinc-50">
                      <td className="p-2.5 border border-zinc-200 font-bold">{day.dayLabel}</td>
                      <td className="p-2.5 border border-zinc-200 font-semibold">{day.title}</td>
                      <td className="p-2.5 border border-zinc-200 text-zinc-600">{muscles || "-"}</td>
                      <td className="p-2.5 border border-zinc-200 text-center">{day.durationMin} min</td>
                      <td className="p-2.5 border border-zinc-200 text-center font-bold">
                        {totalSeries}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* 2. Calentamiento General */}
        <div className="space-y-1.5 break-inside-avoid">
          <h2 className="text-sm font-bold text-[#9A7817] uppercase tracking-wide">
            2. Calentamiento y Movilidad Articular (Todas las Sesiones — 10 min)
          </h2>
          <ul className="list-disc pl-5 text-xs text-zinc-700 space-y-1">
            <li>
              <b>Movilidad tren superior (5 min):</b> Flexo-extensión, abducción y aducción de
              hombros, rotaciones internas/externas (manguito rotador) y circunducción escapular.
            </li>
            <li>
              <b>Movilidad core y tren inferior (5 min):</b> Flexo-extensión y rotación de cadera,
              retroversión pélvica, dorsiflexión de tobillo y 1 serie de activación ligera.
            </li>
          </ul>
        </div>

        {/* 3+. Detalle de Cada Sesión */}
        {client?.workouts.map((day, idx) => {
          const totalSeries = day.exercises.reduce((a, b) => a + b.sets, 0);
          return (
            <div key={day.id} className="space-y-2 break-inside-avoid pt-2">
              <h2 className="text-sm font-bold text-[#9A7817] uppercase tracking-wide">
                {idx + 3}. {day.dayLabel} — {day.title} ({totalSeries} Series)
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-[11px] border-collapse border border-zinc-200">
                  <thead>
                    <tr className="bg-[#18181B] text-[#F3D06B] text-left">
                      <th className="p-2 border border-zinc-300 text-center w-8">#</th>
                      <th className="p-2 border border-zinc-300">Ejercicio</th>
                      <th className="p-2 border border-zinc-300 text-center">Series</th>
                      <th className="p-2 border border-zinc-300 text-center">Reps / Tiempo</th>
                      <th className="p-2 border border-zinc-300 text-center">Descanso</th>
                      <th className="p-2 border border-zinc-300 text-center">RIR / RPE</th>
                      <th className="p-2 border border-zinc-300">Progresión y Nota Técnica</th>
                    </tr>
                  </thead>
                  <tbody>
                    {day.exercises.map((item, exIdx) => {
                      const ex = getEx(item.exerciseId);
                      return (
                        <tr key={item.slotId} className="even:bg-zinc-50 align-top">
                          <td className="p-2 border border-zinc-200 text-center font-semibold">
                            {exIdx + 1}
                          </td>
                          <td className="p-2 border border-zinc-200">
                            <div className="font-bold text-zinc-900">{ex?.name || "Ejercicio"}</div>
                            <div className="text-[10px] text-zinc-500">
                              {ex?.materials} · {ex?.environment}
                            </div>
                          </td>
                          <td className="p-2 border border-zinc-200 text-center font-bold">
                            {item.sets}
                          </td>
                          <td className="p-2 border border-zinc-200 text-center">
                            {item.repsTarget}
                          </td>
                          <td className="p-2 border border-zinc-200 text-center">
                            {formatRest(item.restSeconds)}
                          </td>
                          <td className="p-2 border border-zinc-200 text-center font-medium">
                            {item.tempo}
                          </td>
                          <td className="p-2 border border-zinc-200 text-zinc-700">
                            {item.coachNote}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })}

        {/* Pie legal y notas */}
        <div className="border-t border-zinc-200 pt-3 text-[10px] text-zinc-500 space-y-1">
          <p>
            <b>Referencias:</b> <b>RIR</b> (Repeticiones en recámara antes del fallo) ·{" "}
            <b>RPE</b> (Esfuerzo percibido del 1 al 10) · <b>BW</b> (Peso corporal). Detén la
            serie si la técnica se deteriora o aparece dolor agudo.
          </p>
          <p className="flex justify-between pt-1">
            <span>Qirú Fitness — Planificación Personalizada ({client?.fullName})</span>
            <span>
              {state?.coach.fullName} · {state?.coach.registrationNumber}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}