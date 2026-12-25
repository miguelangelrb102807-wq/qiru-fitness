"use client";

export const dynamic = "force-dynamic";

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
              <div className="bg-[#1313
