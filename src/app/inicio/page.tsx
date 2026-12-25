"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  CalendarCheck,
  ChevronRight,
  Dumbbell,
  Flame,
  PlayCircle,
  ShieldCheck,
  Sparkles,
  UserCog,
} from "lucide-react";
import QiruHeader from "@/components/QiruHeader";
import { ClientRecord, getActiveClient, loadQiruState, QiruState } from "@/lib/qiruStore";

export default function InicioPage() {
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

  const todayWorkout = client?.workouts[0];

  return (
    <div className="min-h-screen flex justify-center bg-[#050507] md:py-6">
      <div className="w-full max-w-[440px] min-h-screen md:min-h-[820px] bg-[#09090B] md:rounded-[34px] md:border md:border-[#272730] flex flex-col overflow-hidden shadow-2xl">
        <QiruHeader subtitle="Panel Principal" showLock={true} />

        <main className="flex-1 p-4 space-y-5 overflow-y-auto">
          {/* Saludo y Racha */}
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-zinc-400">Bienvenido de vuelta,</p>
              <h1 className="text-xl font-bold text-white">
                {client?.fullName.split(" ")[0] || "Atleta"}{" "}
                <span className="text-xs font-normal text-[#D4AF37]">· {client?.environment}</span>
              </h1>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#131317] border border-[#D4AF37]/40">
              <Flame className="w-4 h-4 text-[#F3D06B]" />
              <span className="text-xs font-bold text-white">{client?.streakDays || 0} días</span>
            </div>
          </div>

          {/* Tarjeta Hero: Sesión de Hoy */}
          <div className="bg-gradient-to-br from-[#191920] to-[#111115] border border-[#D4AF37]/45 rounded-2xl p-4 space-y-3 shadow-lg">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[10px] uppercase tracking-widest text-[#D4AF37] font-bold">
                  {todayWorkout?.dayLabel || "Sesión de Hoy"}
                </span>
                <h2 className="text-lg font-bold text-white mt-0.5">
                  {todayWorkout?.title || "Plan Personalizado"}
                </h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  {todayWorkout?.exercises.length || 0} ejercicios · ~{todayWorkout?.durationMin || 45} min ·{" "}
                  {todayWorkout?.environment}
                </p>
              </div>
              <span className="px-2 py-1 rounded-lg bg-[#D4AF37]/15 text-[#F3D06B] text-[10px] font-bold">
                ACTIVO
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <Link
                href="/plan/entrenar"
                className="py-3 px-3 rounded-xl gold-gradient text-black font-bold text-xs flex items-center justify-center gap-1.5 active:scale-[0.98] transition"
              >
                <span>Empezar a Entrenar</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
              <Link
                href="/plan"
                className="py-3 px-3 rounded-xl bg-[#09090B] border border-[#272730] text-zinc-200 font-semibold text-xs flex items-center justify-center hover:border-[#D4AF37]/60 transition"
              >
                Ver Plan Completo
              </Link>
            </div>
          </div>

          {/* Subdivisión Principal: Módulos Independientes */}
          <div>
            <h3 className="text-xs uppercase tracking-wider text-zinc-400 font-semibold mb-2.5">
              Explorar Secciones
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <Link
                href="/plan"
                className="bg-[#131317] border border-[#272730] hover:border-[#D4AF37]/70 rounded-2xl p-4 flex flex-col justify-between gap-3 transition group"
              >
                <div className="w-10 h-10 rounded-xl bg-[#D4AF37]/12 border border-[#D4AF37]/30 flex items-center justify-center text-[#D4AF37]">
                  <Dumbbell className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-white flex items-center justify-between">
                    <span>Mi Plan</span>
                    <ChevronRight className="w-4 h-4 text-zinc-500 group-hover:text-[#D4AF37]" />
                  </div>
                  <p className="text-[11px] text-zinc-400 mt-0.5">Mesociclo, días y sesión</p>
                </div>
              </Link>

              <Link
                href="/biblioteca"
                className="bg-[#131317] border border-[#272730] hover:border-[#D4AF37]/70 rounded-2xl p-4 flex flex-col justify-between gap-3 transition group"
              >
                <div className="w-10 h-10 rounded-xl bg-[#D4AF37]/12 border border-[#D4AF37]/30 flex items-center justify-center text-[#D4AF37]">
                  <PlayCircle className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-white flex items-center justify-between">
                    <span>Biblioteca</span>
                    <ChevronRight className="w-4 h-4 text-zinc-500 group-hover:text-[#D4AF37]" />
                  </div>
                  <p className="text-[11px] text-zinc-400 mt-0.5">Videos cortos y largos</p>
                </div>
              </Link>

              <Link
                href="/progreso"
                className="bg-[#131317] border border-[#272730] hover:border-[#D4AF37]/70 rounded-2xl p-4 flex flex-col justify-between gap-3 transition group"
              >
                <div className="w-10 h-10 rounded-xl bg-[#D4AF37]/12 border border-[#D4AF37]/30 flex items-center justify-center text-[#D4AF37]">
                  <BarChart3 className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-white flex items-center justify-between">
                    <span>Mi Progreso</span>
                    <ChevronRight className="w-4 h-4 text-zinc-500 group-hover:text-[#D4AF37]" />
                  </div>
                  <p className="text-[11px] text-zinc-400 mt-0.5">Medidas, fotos, PRs y tests</p>
                </div>
              </Link>

              <Link
                href="/asistente"
                className="bg-[#131317] border border-[#272730] hover:border-[#D4AF37]/70 rounded-2xl p-4 flex flex-col justify-between gap-3 transition group"
              >
                <div className="w-10 h-10 rounded-xl bg-[#D4AF37]/12 border border-[#D4AF37]/30 flex items-center justify-center text-[#F3D06B]">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-white flex items-center justify-between">
                    <span>Qirú IA</span>
                    <ChevronRight className="w-4 h-4 text-zinc-500 group-hover:text-[#D4AF37]" />
                  </div>
                  <p className="text-[11px] text-zinc-400 mt-0.5">Dudas técnicas 24/7</p>
                </div>
              </Link>
            </div>
          </div>

          {/* Recordatorio de Medición */}
          <div className="bg-[#131317] border border-[#272730] rounded-2xl p-3.5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <CalendarCheck className="w-5 h-5 text-[#D4AF37]" />
              <div>
                <p className="text-xs font-bold text-white">Próxima evaluación mensual</p>
                <p className="text-[11px] text-zinc-400">{client?.nextAssessmentDate} · Fotos y antropometría</p>
              </div>
            </div>
            <Link href="/progreso" className="text-[11px] font-semibold text-[#D4AF37] hover:underline">
              Ver →
            </Link>
          </div>

          {/* Respaldo Profesional + Acceso Coach Studio */}
          <div className="space-y-2 pt-1">
            <Link
              href="/info"
              className="w-full bg-[#131317] border border-[#272730] hover:border-[#D4AF37]/50 rounded-xl p-3 flex items-center justify-between transition"
            >
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#D4AF37]" />
                <span className="text-xs text-zinc-300">
                  {state?.coach.fullName || "Entrenador"} · Diplomas y Marco Legal
                </span>
              </div>
              <ChevronRight className="w-4 h-4 text-zinc-500" />
            </Link>

            <Link
              href="/coach"
              className="w-full bg-[#131317]/60 border border-dashed border-[#D4AF37]/40 hover:border-[#D4AF37] rounded-xl p-3 flex items-center justify-between transition"
            >
              <div className="flex items-center gap-2.5">
                <UserCog className="w-4 h-4 text-[#F3D06B]" />
                <span className="text-xs text-[#F3D06B] font-medium">Abrir Coach Studio (Modo Entrenador)</span>
              </div>
              <ChevronRight className="w-4 h-4 text-[#D4AF37]" />
            </Link>
          </div>
        </main>
      </div>
    </div>
  );
}