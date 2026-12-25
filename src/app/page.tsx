"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Award, ChevronRight, Lock, PlayCircle, Smartphone, UserCog } from "lucide-react";
import {
  ClientRecord,
  findClientByPhone,
  findClientByToken,
  getRememberedClientId,
  loadQiruState,
  QiruState,
  saveQiruState,
  setRememberedClientId,
} from "@/lib/qiruStore";

export default function LoginPage() {
  const router = useRouter();
  const [state, setState] = useState<QiruState | null>(null);
  const [recognizedClient, setRecognizedClient] = useState<ClientRecord | null>(null);
  const [phone, setPhone] = useState("");
  const [pin, setPin] = useState("");
  const [legalAccepted, setLegalAccepted] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const id = setTimeout(() => {
      const loaded = loadQiruState();
      setState(loaded);

      // 1. Revisar si viene por enlace único (?c=codigo)
      const params = new URLSearchParams(window.location.search);
      const token = params.get("c");
      if (token) {
        const byToken = findClientByToken(loaded, token);
        if (byToken) {
          setRecognizedClient(byToken);
          setRememberedClientId(byToken.id);
          return;
        }
      }

      // 2. Revisar si el celular ya recuerda su sesión
      const rememberedId = getRememberedClientId();
      if (rememberedId) {
        const found = loaded.clients.find((c) => c.id === rememberedId);
        if (found) setRecognizedClient(found);
      }
    }, 0);
    return () => clearTimeout(id);
  }, []);

  const switchAccount = () => {
    setRememberedClientId(null);
    setRecognizedClient(null);
    setPin("");
    setPhone("");
    setError("");
  };

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!state) return;

    if (!legalAccepted) {
      setError("Debes aceptar la autorización de datos sensibles (Ley 1581) y el PAR-Q+.");
      return;
    }

    const targetClient = recognizedClient || findClientByPhone(state, phone);
    if (!targetClient) {
      setError("No encontramos un alumno con ese número de WhatsApp.");
      return;
    }

    if (!targetClient.isActive) {
      setError("Tu acceso está pausado temporalmente. Escríbele a tu entrenador para activarlo.");
      return;
    }

    if (pin.trim() !== targetClient.pin) {
      setError("PIN incorrecto. Verifica los 4 dígitos asignados por tu entrenador.");
      return;
    }

    // Guardar sesión recordada + fecha de aceptación legal
    setRememberedClientId(targetClient.id);
    const updatedClients = state.clients.map((c) =>
      c.id === targetClient.id && !c.legalAcceptedAt
        ? { ...c, legalAcceptedAt: new Date().toISOString().slice(0, 10) }
        : c
    );
    saveQiruState({ ...state, clients: updatedClients });

    setError("");
    router.push("/inicio");
  };

  return (
    <div className="min-h-screen flex justify-center bg-[#050507] md:py-6">
      <div className="w-full max-w-[440px] min-h-screen md:min-h-[820px] bg-[#09090B] md:rounded-[34px] md:border md:border-[#272730] flex flex-col justify-between p-6 shadow-2xl">
        {/* Cabecera Logo */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <svg className="w-9 h-9" viewBox="0 0 64 64" fill="none">
              <defs>
                <linearGradient id="qGoldLogin" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#F6DC84" />
                  <stop offset="50%" stopColor="#D4AF37" />
                  <stop offset="100%" stopColor="#9A7817" />
                </linearGradient>
              </defs>
              <ellipse
                cx="32"
                cy="32"
                rx="27"
                ry="11"
                transform="rotate(-28 32 32)"
                stroke="url(#qGoldLogin)"
                strokeWidth="1.8"
                strokeOpacity="0.55"
              />
              <circle cx="32" cy="30" r="16" stroke="url(#qGoldLogin)" strokeWidth="5.2" />
              <path d="M37 36L48 48" stroke="url(#qGoldLogin)" strokeWidth="5.2" strokeLinecap="round" />
              <circle cx="52" cy="20" r="2.2" fill="#F6DC84" />
            </svg>
            <div>
              <h1 className="text-base font-bold tracking-wider uppercase gold-text">Qirú Fitness</h1>
              <p className="text-[11px] text-zinc-400">Ciencia & Biomecánica Aplicada</p>
            </div>
          </div>

          <Link
            href="/info"
            title="Perfil, Diplomas y Legal"
            className="w-8 h-8 rounded-full bg-[#131317] border border-[#272730] flex items-center justify-center text-[#D4AF37] text-xs font-serif font-bold hover:border-[#D4AF37]"
          >
            i
          </Link>
        </div>

        {/* Tarjeta Central de Acceso */}
        <form onSubmit={handleUnlock} className="bg-[#131317] border border-[#D4AF37]/30 rounded-2xl p-6 text-center shadow-lg my-5">
          <div className="w-12 h-12 mx-auto mb-3 rounded-2xl bg-[#D4AF37]/10 border border-[#D4AF37]/40 flex items-center justify-center text-[#D4AF37]">
            <Lock className="w-5 h-5" />
          </div>

          {recognizedClient ? (
            <>
              <h2 className="text-lg font-bold text-white tracking-wide">¡Hola, {recognizedClient.fullName.split(" ")[0]}!</h2>
              <p className="text-xs text-zinc-400 mt-1 mb-4">
                Sesión vinculada. Solo digita tu PIN de 4 dígitos.
                <br />
                <button type="button" onClick={switchAccount} className="text-[#D4AF37] underline mt-1 cursor-pointer">
                  ¿No eres {recognizedClient.fullName.split(" ")[0]}? Cambiar alumno
                </button>
              </p>
            </>
          ) : (
            <>
              <h2 className="text-lg font-bold text-white tracking-wide">ACCESO DE ALUMNO</h2>
              <p className="text-xs text-zinc-400 mt-1 mb-4">
                Ingresa tu número de WhatsApp y tu PIN personal.
                <br />
                <span className="text-[11px] text-[#F3D06B]">Demo: 3001112233 · PIN 1234 (o Sofía: 3004445566 · 4821)</span>
              </p>
              <div className="relative mb-3">
                <Smartphone className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3.5" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Número de WhatsApp"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#09090B] border border-[#272730] focus:border-[#D4AF37] focus:outline-none text-sm text-white"
                />
              </div>
            </>
          )}

          <input
            type="password"
            inputMode="numeric"
            maxLength={4}
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder="••••"
            className="w-full text-center text-2xl tracking-[0.6em] py-3 rounded-xl bg-[#09090B] border border-[#272730] focus:border-[#D4AF37] focus:outline-none text-[#F3D06B] font-bold mb-4"
          />

          <label className="flex items-start gap-2.5 text-left text-[11px] text-zinc-400 mb-4 cursor-pointer bg-[#09090B]/70 p-3 rounded-xl border border-[#272730]">
            <input
              type="checkbox"
              checked={legalAccepted}
              onChange={(e) => setLegalAccepted(e.target.checked)}
              className="mt-0.5 accent-[#D4AF37]"
            />
            <span>
              Acepto el tratamiento de mis datos sensibles (medidas y fotos) bajo la{" "}
              <Link href="/info?tab=legal" className="text-[#D4AF37] underline">
                Ley 1581 de 2012
              </Link>
              , declaro estar apto físicamente (PAR-Q+) y entiendo que este servicio es entrenamiento deportivo (Leyes 2210/2521).
            </span>
          </label>

          {error && <p className="text-xs text-red-400 mb-3">{error}</p>}

          <button
            type="submit"
            className="w-full py-3.5 rounded-xl gold-gradient text-black font-bold text-sm tracking-wide active:scale-[0.99] transition cursor-pointer"
          >
            ENTRAR A MI PLAN
          </button>
        </form>

        {/* Accesos Rápidos + Botón al Perfil del Entrenador y Diplomas */}
        <div className="space-y-2.5">
          <div className="grid grid-cols-2 gap-2.5">
            <Link
              href="/biblioteca"
              className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#131317] border border-[#272730] text-xs text-zinc-300 hover:border-[#D4AF37]/60 transition"
            >
              <PlayCircle className="w-4 h-4 text-[#D4AF37]" />
              <span>Biblioteca</span>
            </Link>
            <Link
              href="/coach"
              className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#131317] border border-[#D4AF37]/40 text-xs text-[#F3D06B] hover:bg-[#D4AF37]/10 transition"
            >
              <UserCog className="w-4 h-4 text-[#D4AF37]" />
              <span>Soy Entrenador</span>
            </Link>
          </div>

          <Link
            href="/info"
            className="w-full py-3 px-3.5 rounded-xl bg-[#131317] border border-[#272730] hover:border-[#D4AF37]/70 flex items-center justify-between transition group"
          >
            <div className="flex items-center gap-2.5 text-left">
              <div className="w-8 h-8 rounded-lg bg-[#D4AF37]/10 border border-[#D4AF37]/30 flex items-center justify-center text-[#D4AF37]">
                <Award className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-white">Perfil del Entrenador & Respaldo</div>
                <div className="text-[10px] text-zinc-400">Ver reseña, diplomas, acreditación y leyes</div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-zinc-500 group-hover:text-[#D4AF37]" />
          </Link>
        </div>
      </div>
    </div>
  );
}