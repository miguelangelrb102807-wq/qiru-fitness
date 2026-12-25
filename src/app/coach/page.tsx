"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Award,
  Check,
  ChevronRight,
  Copy,
  Dumbbell,
  Lock,
  PlayCircle,
  Shield,
  Users,
} from "lucide-react";
import { loadQiruState, QiruState } from "@/lib/qiruStore";

export default function CoachDashboardPage() {
  const [state, setState] = useState<QiruState | null>(null);
  const [unlocked, setUnlocked] = useState(false);
  const [coachPin, setCoachPin] = useState("");
  const [pinError, setPinError] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    const id = setTimeout(() => {
      setState(loadQiruState());
      try {
        if (sessionStorage.getItem("qiru_coach_unlocked") === "1") {
          setUnlocked(true);
        }
      } catch {
        // ignore
      }
    }, 0);
    return () => clearTimeout(id);
  }, []);

  const handleUnlockCoach = (e: React.FormEvent) => {
    e.preventDefault();
    if (coachPin.trim() !== "0000") {
      setPinError("PIN de Entrenador incorrecto. (PIN demo: 0000)");
      return;
    }
    setPinError("");
    setUnlocked(true);
    try {
      sessionStorage.setItem("qiru_coach_unlocked", "1");
    } catch {
      // ignore
    }
  };

  const lockCoach = () => {
    setUnlocked(false);
    setCoachPin("");
    try {
      sessionStorage.removeItem("qiru_coach_unlocked");
    } catch {
      // ignore
    }
  };

  const copyClientInvite = (clientId: string, fullName: string, code: string, pin: string) => {
    const origin = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
    const text = `¡Hola ${fullName.split(" ")[0]}! Aquí tienes tu acceso privado a Qirú Fitness:\n🔗 Enlace: ${origin}/?c=${code}\n🔐 Tu PIN personal: ${pin}`;
    navigator.clipboard?.writeText(text);
    setCopiedId(clientId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (!unlocked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#050507] p-4">
        <form
          onSubmit={handleUnlockCoach}
          className="w-full max-w-[390px] bg-[#131317] border border-[#D4AF37]/40 rounded-2xl p-6 text-center space-y-4 shadow-2xl"
        >
          <div className="w-12 h-12 mx-auto rounded-2xl bg-[#D4AF37]/15 border border-[#D4AF37]/40 flex items-center justify-center text-[#D4AF37]">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] uppercase tracking-widest text-[#D4AF37] font-bold">
              Zona Privada
            </span>
            <h1 className="text-lg font-bold text-white mt-0.5">Qirú Coach Studio</h1>
            <p className="text-xs text-zinc-400 mt-1">
              Ingresa tu PIN de Entrenador <span className="text-[#F3D06B]">(Demo: 0000)</span>
            </p>
          </div>

          <input
            type="password"
            inputMode="numeric"
            maxLength={4}
            value={coachPin}
            onChange={(e) => setCoachPin(e.target.value)}
            placeholder="••••"
            className="w-full text-center text-2xl tracking-[0.6em] py-3 rounded-xl bg-[#09090B] border border-[#272730] focus:border-[#D4AF37] focus:outline-none text-[#F3D06B] font-bold"
          />

          {pinError && <p className="text-xs text-red-400">{pinError}</p>}

          <button
            type="submit"
            className="w-full py-3 rounded-xl gold-gradient text-black font-bold text-sm cursor-pointer"
          >
            ENTRAR AL PANEL
          </button>

          <Link href="/" className="block text-xs text-zinc-400 hover:text-white pt-1">
            ← Volver al acceso de alumnos
          </Link>
        </form>
      </div>
    );
  }

  const activeCount = state?.clients.filter((c) => c.isActive).length || 0;
  const pausedCount = (state?.clients.length || 0) - activeCount;

  return (
    <div className="min-h-screen bg-[#050507] text-white p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <header className="bg-[#131317] border border-[#272730] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/inicio"
              className="px-3 py-2 rounded-xl bg-[#09090B] border border-[#272730] text-xs font-semibold text-zinc-300 hover:border-[#D4AF37] flex items-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4 text-[#D4AF37]" />
              <span>Ver App Cliente</span>
            </Link>
            <div>
              <h1 className="text-base md:text-lg font-bold gold-text uppercase tracking-wider">
                Qirú Coach Studio
              </h1>
              <p className="text-[11px] text-zinc-400">
                Panel de administración 100% modificable · {state?.coach.fullName}
              </p>
            </div>
          </div>

          <button
            onClick={lockCoach}
            className="px-3 py-2 rounded-xl bg-[#09090B] border border-[#272730] hover:border-red-500/50 text-xs text-zinc-300 flex items-center gap-1.5 cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>Bloquear Panel</span>
          </button>
        </header>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="bg-[#131317] border border-[#272730] rounded-2xl p-4">
            <span className="text-[11px] text-zinc-400">Alumnos Activos</span>
            <div className="text-2xl font-bold text-[#F3D06B] mt-1">{activeCount}</div>
          </div>
          <div className="bg-[#131317] border border-[#272730] rounded-2xl p-4">
            <span className="text-[11px] text-zinc-400">Alumnos Pausados</span>
            <div className="text-2xl font-bold text-zinc-400 mt-1">{pausedCount}</div>
          </div>
          <div className="bg-[#131317] border border-[#272730] rounded-2xl p-4">
            <span className="text-[11px] text-zinc-400">Ejercicios en Biblioteca</span>
            <div className="text-2xl font-bold text-white mt-1">{state?.exercises.length || 0}</div>
          </div>
          <div className="bg-[#131317] border border-[#272730] rounded-2xl p-4">
            <span className="text-[11px] text-zinc-400">Diplomas Cargados</span>
            <div className="text-2xl font-bold text-white mt-1">
              {state?.coach.diplomas.length || 0}
            </div>
          </div>
        </div>

        <div>
          <h2 className="text-xs uppercase tracking-wider text-zinc-400 font-semibold mb-3">
            Módulos de Gestión
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <Link
              href="/coach/clientes"
              className="bg-[#131317] border border-[#272730] hover:border-[#D4AF37] rounded-2xl p-4 flex items-center justify-between transition group"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/35 flex items-center justify-center text-[#D4AF37]">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-white">Clientes, Medidas y Fotos</div>
                  <div className="text-xs text-zinc-400">
                    Crear alumnos, cambiar PIN, pausar y cargar evaluaciones
                  </div>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-zinc-500 group-hover:text-[#D4AF37]" />
            </Link>

            <Link
              href="/coach/rutinas"
              className="bg-[#131317] border border-[#272730] hover:border-[#D4AF37] rounded-2xl p-4 flex items-center justify-between transition group"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/35 flex items-center justify-center text-[#D4AF37]">
                  <Dumbbell className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-white">Constructor de Rutinas</div>
                  <div className="text-xs text-zinc-400">
                    Editar días, ejercicios, series, reps, descansos y notas
                  </div>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-zinc-500 group-hover:text-[#D4AF37]" />
            </Link>

            <Link
              href="/coach/biblioteca"
              className="bg-[#131317] border border-[#272730] hover:border-[#D4AF37] rounded-2xl p-4 flex items-center justify-between transition group"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/35 flex items-center justify-center text-[#D4AF37]">
                  <PlayCircle className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-white">Gestor de Biblioteca y Videos</div>
                  <div className="text-xs text-zinc-400">
                    Agregar ejercicios, materiales, espacio y links de video
                  </div>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-zinc-500 group-hover:text-[#D4AF37]" />
            </Link>

            <Link
              href="/coach/perfil"
              className="bg-[#131317] border border-[#272730] hover:border-[#D4AF37] rounded-2xl p-4 flex items-center justify-between transition group"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/35 flex items-center justify-center text-[#F3D06B]">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-white">Mi Perfil, Diplomas y Legal</div>
                  <div className="text-xs text-zinc-400">
                    Editar reseña, COCED, subir fotos de diplomas y textos legales
                  </div>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-zinc-500 group-hover:text-[#D4AF37]" />
            </Link>
          </div>
        </div>

        <div className="bg-[#131317] border border-[#272730] rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs uppercase tracking-wider text-zinc-400 font-semibold">
              Accesos Rápidos de Tus Alumnos
            </h2>
            <Link href="/coach/clientes" className="text-xs text-[#D4AF37] hover:underline">
              Administrar todos →
            </Link>
          </div>

          <div className="space-y-2">
            {state?.clients.map((cli) => (
              <div
                key={cli.id}
                className="bg-[#09090B] border border-[#272730] rounded-xl p-3 flex flex-wrap items-center justify-between gap-2"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-white">{cli.fullName}</span>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-md font-bold ${
                        cli.isActive
                          ? "bg-emerald-500/15 text-emerald-400"
                          : "bg-red-500/15 text-red-400"
                      }`}
                    >
                      {cli.isActive ? "Activo" : "Pausado"}
                    </span>
                  </div>
                  <div className="text-[11px] text-zinc-400 mt-0.5">
                    WhatsApp: {cli.phone} · PIN: <b className="text-[#F3D06B]">{cli.pin}</b> ·{" "}
                    {cli.environment}
                  </div>
                </div>

                <button
                  onClick={() => copyClientInvite(cli.id, cli.fullName, cli.accessCode, cli.pin)}
                  className="px-3 py-1.5 rounded-xl bg-[#131317] border border-[#D4AF37]/40 hover:border-[#D4AF37] text-xs font-semibold text-[#F3D06B] flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedId === cli.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span>¡Copiado!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copiar Link + PIN</span>
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}