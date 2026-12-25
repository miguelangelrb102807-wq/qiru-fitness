"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeftRight,
  CheckCircle2,
  Dumbbell,
  Package,
  Play,
} from "lucide-react";
import QiruHeader from "@/components/QiruHeader";
import {
  Exercise,
  loadQiruState,
  MUSCLE_CATALOG,
  QiruState,
} from "@/lib/qiruStore";

function getYouTubeEmbed(url: string): string | null {
  try {
    if (!url.includes("youtube.com") && !url.includes("youtu.be")) return null;
    const u = new URL(url);
    if (u.hostname.includes("youtu.be")) {
      const id = u.pathname.replace("/", "");
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
    const v = u.searchParams.get("v");
    return v ? `https://www.youtube.com/embed/${v}` : null;
  } catch {
    return null;
  }
}

export default function EjercicioDetallePage() {
  const params = useParams<{ id: string }>();
  const [state, setState] = useState<QiruState | null>(null);
  const [videoMode, setVideoMode] = useState<"corto" | "largo">("corto");

  useEffect(() => {
    const id = setTimeout(() => setState(loadQiruState()), 0);
    return () => clearTimeout(id);
  }, []);

  const ex: Exercise | undefined = state?.exercises.find((e) => e.id === params.id);
  const catalogMeta = MUSCLE_CATALOG.find((m) => m.key === ex?.muscleGroup);
  const alternatives =
    state?.exercises.filter((e) => ex && e.pattern === ex.pattern && e.id !== ex.id) || [];

  const activeUrl = videoMode === "corto" ? ex?.shortVideoUrl || "" : ex?.longVideoUrl || "";
  const ytEmbed = activeUrl ? getYouTubeEmbed(activeUrl) : null;

  return (
    <div className="min-h-screen flex justify-center bg-[#050507] md:py-6">
      <div className="w-full max-w-[440px] min-h-screen md:min-h-[820px] bg-[#09090B] md:rounded-[34px] md:border md:border-[#272730] flex flex-col overflow-hidden shadow-2xl">
        <QiruHeader
          subtitle={ex?.muscleGroup || "Ficha Técnica"}
          backHref="/biblioteca"
          backLabel="Biblioteca"
        />

        <main className="flex-1 p-4 space-y-4 overflow-y-auto">
          {!ex ? (
            <div className="p-6 text-center text-xs text-zinc-400 bg-[#131317] rounded-2xl border border-[#272730]">
              Cargando ejercicio...
            </div>
          ) : (
            <>
              {/* Título y Etiquetas de Espacio / Materiales */}
              <div className="bg-gradient-to-br from-[#191920] to-[#111115] border border-[#D4AF37]/40 rounded-2xl p-4 space-y-2.5">
                <div className="text-[10px] uppercase tracking-widest text-[#D4AF37] font-bold">
                  {ex.muscleGroup} {catalogMeta ? `· ${catalogMeta.joint}` : ""}
                </div>
                <h1 className="text-lg font-bold text-white leading-snug">{ex.name}</h1>

                <div className="flex flex-wrap gap-2 pt-1">
                  <span className="px-2.5 py-1 rounded-lg bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[11px] text-[#F3D06B] font-semibold flex items-center gap-1">
                    <Dumbbell className="w-3.5 h-3.5" /> Espacio: {ex.environment}
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-[#09090B] border border-[#272730] text-[11px] text-zinc-200 flex items-center gap-1">
                    <Package className="w-3.5 h-3.5 text-[#D4AF37]" /> Materiales: {ex.materials}
                  </span>
                </div>
              </div>

              {/* Selector de Video Corto / Largo */}
              <div className="bg-[#131317] border border-[#272730] rounded-2xl p-3.5 space-y-3">
                <div className="flex bg-[#09090B] p-1 rounded-xl border border-[#272730]">
                  <button
                    onClick={() => setVideoMode("corto")}
                    className={`flex-1 py-2 text-xs font-bold rounded-lg transition cursor-pointer ${
                      videoMode === "corto"
                        ? "bg-[#D4AF37] text-black"
                        : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    Clip Corto (10-15s)
                  </button>
                  <button
                    onClick={() => setVideoMode("largo")}
                    className={`flex-1 py-2 text-xs font-bold rounded-lg transition cursor-pointer ${
                      videoMode === "largo"
                        ? "bg-[#D4AF37] text-black"
                        : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    Video Explicativo Largo
                  </button>
                </div>

                <div className="aspect-video rounded-xl bg-black border border-[#272730] overflow-hidden flex flex-col items-center justify-center p-4 text-center">
                  {ytEmbed ? (
                    <iframe
                      src={ytEmbed}
                      title={ex.name}
                      className="w-full h-full rounded-lg"
                      allowFullScreen
                    />
                  ) : activeUrl ? (
                    <video
                      src={activeUrl}
                      controls
                      loop={videoMode === "corto"}
                      autoPlay
                      playsInline
                      className="w-full h-full object-cover rounded-lg"
                    />
                  ) : (
                    <>
                      <div className="w-12 h-12 rounded-full gold-gradient text-black flex items-center justify-center mb-2 shadow-lg">
                        <Play className="w-5 h-5" />
                      </div>
                      <p className="text-xs font-semibold text-[#F3D06B]">
                        {videoMode === "corto"
                          ? "Clip corto en bucle (10-15 seg)"
                          : "Video largo de técnica completa"}
                      </p>
                      <p className="text-[10px] text-zinc-500 mt-1">
                        Pega el enlace de este video desde Coach Studio → Biblioteca
                      </p>
                    </>
                  )}
                </div>
              </div>

              {/* Claves Técnicas y Errores */}
              <div className="space-y-2.5">
                <div className="bg-[#131317] border border-[#272730] rounded-2xl p-4 space-y-1.5">
                  <h2 className="text-xs font-bold text-[#D4AF37] uppercase tracking-wider flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" /> Claves de Ejecución
                  </h2>
                  <p className="text-xs text-zinc-300 leading-relaxed">{ex.cues}</p>
                </div>

                <div className="bg-[#131317] border border-red-500/20 rounded-2xl p-4 space-y-1.5">
                  <h2 className="text-xs font-bold text-red-400 uppercase tracking-wider flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4" /> Errores Comunes a Evitar
                  </h2>
                  <p className="text-xs text-zinc-300 leading-relaxed">{ex.errors}</p>
                </div>
              </div>

              {/* Alternativas Equivalentes */}
              {alternatives.length > 0 && (
                <div className="space-y-2 pt-1">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                    <ArrowLeftRight className="w-3.5 h-3.5 text-[#D4AF37]" /> Alternativas en otros espacios
                  </h2>
                  <div className="space-y-2">
                    {alternatives.map((alt) => (
                      <Link
                        key={alt.id}
                        href={`/biblioteca/${alt.id}`}
                        className="block bg-[#131317] border border-[#272730] hover:border-[#D4AF37] rounded-xl p-3 transition"
                      >
                        <div className="text-xs font-bold text-white">{alt.name}</div>
                        <div className="text-[10px] text-zinc-400 mt-0.5">
                          <span className="text-[#D4AF37]">{alt.environment}</span> · {alt.materials}
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}