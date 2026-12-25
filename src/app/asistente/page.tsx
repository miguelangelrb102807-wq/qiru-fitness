"use client";

import { useEffect, useRef, useState } from "react";
import { AlertCircle, Bot, Loader2, Send, ShieldCheck, Sparkles, User } from "lucide-react";
import QiruHeader from "@/components/QiruHeader";
import { ClientRecord, getActiveClient, loadQiruState, QiruState } from "@/lib/qiruStore";

interface ChatMsg {
  id: string;
  role: "assistant" | "user";
  text: string;
  isWarning?: boolean;
}

const QUICK_PROMPTS = [
  "¿Qué me toca entrenar hoy?",
  "¿Qué significa RPE y Tempo?",
  "¿Cómo hago la Sentadilla Profunda?",
  "Me duele el hombro al bajar",
];

function isMedicalAlert(question: string): boolean {
  const q = question.toLowerCase();
  return (
    q.includes("dolor") ||
    q.includes("duele") ||
    q.includes("molestia") ||
    q.includes("pinchazo") ||
    q.includes("lesion") ||
    q.includes("lesión") ||
    q.includes("mareo")
  );
}

export default function AsistentePage() {
  const [state, setState] = useState<QiruState | null>(null);
  const [client, setClient] = useState<ClientRecord | null>(null);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      id: "m0",
      role: "assistant",
      text: "¡Hola! Soy Qirú IA, tu asistente técnico conectado en vivo. Pregúntame sobre tu rutina de hoy, técnica de ejercicios, RPE/Tempo o variantes según tu espacio.",
    },
  ]);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const id = setTimeout(() => {
      const loaded = loadQiruState();
      setState(loaded);
      setClient(getActiveClient(loaded));
    }, 0);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const sendMessage = async (textToSend?: string) => {
    const txt = (textToSend ?? input).trim();
    if (!txt || !state || !client || isLoading) return;

    const userMsg: ChatMsg = { id: `u-${Date.now()}`, role: "user", text: txt };
    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput("");

    // Barrera inmediata de seguridad médica (sin enviar a IA externa)
    if (isMedicalAlert(txt)) {
      setMessages((prev) => [
        ...prev,
        {
          id: `w-${Date.now() + 1}`,
          role: "assistant",
          isWarning: true,
          text: "⚠️ Detén inmediatamente el ejercicio si sientes dolor agudo, pinchazo o mareo. Como asistente de entrenamiento no puedo diagnosticar lesiones ni indicar terapias. Registra esta molestia, avísale a tu entrenador o consulta a un médico/fisioterapeuta.",
        },
      ]);
      return;
    }

    setIsLoading(true);
    try {
      // Contexto 100% anonimizado (Ley 1581 y Circular 002/2024 SIC)
      const today = client.workouts[0];
      const todayList = today
        ? today.exercises
            .map((slot) => {
              const ex = state.exercises.find((e) => e.id === slot.exerciseId);
              return `${ex?.name || "Ejercicio"} (${slot.sets}x${slot.repsTarget}, ${slot.tempo})`;
            })
            .join("; ")
        : "Sin sesión asignada";

      const contextSummary = `Espacio habitual: ${client.environment}. Objetivo: ${client.goal}. Notas PAR-Q+: ${client.parqNotes}. Rutina actual (${today?.title || "General"}): ${todayList}.`;

      const res = await fetch("/api/qiru-ia", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "chat",
          question: txt,
          contextSummary,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Error consultando IA");
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `b-${Date.now() + 1}`,
          role: "assistant",
          text: data.answer,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now() + 1}`,
          role: "assistant",
          isWarning: true,
          text: `No pude conectar con la IA en este momento (${
            err instanceof Error ? err.message : "error de red"
          }). Verifica tu conexión o consulta a tu entrenador.`,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex justify-center bg-[#050507] md:py-6">
      <div className="w-full max-w-[440px] h-screen md:h-[820px] bg-[#09090B] md:rounded-[34px] md:border md:border-[#272730] flex flex-col overflow-hidden shadow-2xl">
        <QiruHeader subtitle="Qirú IA (En Vivo)" backHref="/inicio" backLabel="Inicio" />

        <div className="bg-[#131317] border-b border-[#272730] px-4 py-2 flex items-center gap-2 text-[10px] text-zinc-400">
          <ShieldCheck className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
          <span>IA conectada · Datos anonimizados · No reemplaza criterio médico.</span>
        </div>

        <div className="flex-1 p-4 space-y-3 overflow-y-auto">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex gap-2.5 ${m.role === "user" ? "justify-end" : "justify-start"}`}
            >
              {m.role === "assistant" && (
                <div
                  className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                    m.isWarning
                      ? "bg-red-500/20 border border-red-500/50 text-red-400"
                      : "bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[#D4AF37]"
                  }`}
                >
                  {m.isWarning ? <AlertCircle className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>
              )}

              <div
                className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line ${
                  m.role === "user"
                    ? "bg-[#D4AF37] text-black font-medium rounded-br-sm"
                    : m.isWarning
                    ? "bg-red-950/40 border border-red-500/40 text-red-200 rounded-bl-sm"
                    : "bg-[#131317] border border-[#272730] text-zinc-200 rounded-bl-sm"
                }`}
              >
                {m.text}
              </div>

              {m.role === "user" && (
                <div className="w-7 h-7 rounded-lg bg-[#1B1B22] border border-[#272730] flex items-center justify-center text-zinc-300 shrink-0 mt-0.5">
                  <User className="w-3.5 h-3.5" />
                </div>
              )}
            </div>
          ))}

          {isLoading && (
            <div className="flex items-center gap-2 text-xs text-[#F3D06B] pl-1">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Qirú IA está analizando...</span>
            </div>
          )}

          <div ref={endRef} />
        </div>

        <div className="p-3 bg-[#131317]/95 border-t border-[#272730] space-y-2.5">
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {QUICK_PROMPTS.map((qp) => (
              <button
                key={qp}
                onClick={() => sendMessage(qp)}
                className="px-2.5 py-1.5 rounded-xl bg-[#09090B] border border-[#272730] hover:border-[#D4AF37] text-[11px] text-zinc-300 whitespace-nowrap flex items-center gap-1 cursor-pointer transition"
              >
                <Sparkles className="w-3 h-3 text-[#D4AF37]" />
                <span>{qp}</span>
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Pregunta sobre tu rutina o técnica..."
              className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#09090B] border border-[#272730] focus:border-[#D4AF37] focus:outline-none text-xs text-white"
            />
            <button
              type="submit"
              disabled={isLoading}
              className="px-3.5 rounded-xl gold-gradient text-black flex items-center justify-center cursor-pointer disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}