"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Award,
  BookOpen,
  FileText,
  GraduationCap,
  ShieldCheck,
  UserCog,
  X,
  ZoomIn,
} from "lucide-react";
import { DiplomaItem, loadQiruState, QiruState } from "@/lib/qiruStore";

export default function InfoPage() {
  const router = useRouter();
  const [state, setState] = useState<QiruState | null>(null);
  const [activeTab, setActiveTab] = useState<"perfil" | "legal">("perfil");
  const [selectedDiploma, setSelectedDiploma] = useState<DiplomaItem | null>(null);

  useEffect(() => {
    const id = setTimeout(() => {
      setState(loadQiruState());
      const params = new URLSearchParams(window.location.search);
      if (params.get("tab") === "legal") {
        setActiveTab("legal");
      }
    }, 0);
    return () => clearTimeout(id);
  }, []);

  const coach = state?.coach;

  return (
    <div className="min-h-screen flex justify-center bg-[#050507] md:py-6">
      <div className="w-full max-w-[440px] min-h-screen md:min-h-[820px] bg-[#09090B] md:rounded-[34px] md:border md:border-[#272730] flex flex-col overflow-hidden shadow-2xl">
        <header className="sticky top-0 z-30 bg-[#09090B]/95 backdrop-blur border-b border-[#272730] px-4 py-3 flex items-center justify-between">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#131317] border border-[#272730] text-xs font-semibold text-zinc-200 hover:border-[#D4AF37] transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-[#D4AF37]" />
            <span>Volver</span>
          </button>
          <span className="text-xs font-bold uppercase tracking-wider gold-text">
            Respaldo Qirú
          </span>
          <div className="w-16" />
        </header>

        <div className="px-4 pt-4">
          <div className="flex bg-[#131317] p-1 rounded-xl border border-[#272730]">
            <button
              onClick={() => setActiveTab("perfil")}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition cursor-pointer ${
                activeTab === "perfil" ? "bg-[#D4AF37] text-black" : "text-zinc-400 hover:text-white"
              }`}
            >
              Perfil y Diplomas
            </button>
            <button
              onClick={() => setActiveTab("legal")}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition cursor-pointer ${
                activeTab === "legal" ? "bg-[#D4AF37] text-black" : "text-zinc-400 hover:text-white"
              }`}
            >
              Marco Legal
            </button>
          </div>
        </div>

        <main className="flex-1 p-4 space-y-4 overflow-y-auto">
          {activeTab === "perfil" ? (
            <>
              <div className="bg-gradient-to-br from-[#191920] to-[#111115] border border-[#D4AF37]/45 rounded-2xl p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[10px] uppercase tracking-widest text-[#D4AF37] font-bold">
                      Entrenador Personalizado
                    </span>
                    <h1 className="text-lg font-bold text-white mt-0.5">
                      {coach?.fullName || "Entrenador Qirú"}
                    </h1>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/40 flex items-center justify-center text-[#D4AF37] shrink-0">
                    <Award className="w-5 h-5" />
                  </div>
                </div>

                <div className="bg-[#09090B]/80 border border-[#272730] rounded-xl p-3 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-zinc-400">Acreditación:</span>
                    <span className="text-[#F3D06B] font-semibold">
                      {coach?.registrationType || "Registro Provisional COCED"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-zinc-400">N° Registro:</span>
                    <span className="text-white font-mono text-[11px]">
                      {coach?.registrationNumber || "REG-PROV-XXXXX"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-1 border-t border-[#272730]/70">
                    <span className="text-zinc-400 flex items-center gap-1">
                      <GraduationCap className="w-3.5 h-3.5 text-[#D4AF37]" /> Formación:
                    </span>
                    <span className="text-zinc-200 text-[11px] text-right">
                      {coach?.academicStatus}
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-[#131317] border border-[#272730] rounded-2xl p-4 space-y-2">
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#D4AF37] flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4" /> Reseña Profesional
                </h2>
                <p className="text-xs text-zinc-300 leading-relaxed">{coach?.bio}</p>
              </div>

              <div className="bg-[#131317] border border-[#272730] rounded-2xl p-4 space-y-2">
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#D4AF37]">
                  ¿Qué hago y cómo trabajo contigo?
                </h2>
                <p className="text-xs text-zinc-300 leading-relaxed">{coach?.whatIDo}</p>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                    Diplomas y Soportes ({coach?.diplomas.length || 0})
                  </h2>
                  <span className="text-[10px] text-zinc-500">Toca para ampliar</span>
                </div>

                <div className="grid grid-cols-1 gap-2.5">
                  {coach?.diplomas.map((dip) => (
                    <button
                      key={dip.id}
                      onClick={() => setSelectedDiploma(dip)}
                      className="w-full text-left bg-[#131317] border border-[#272730] hover:border-[#D4AF37]/70 rounded-2xl p-3 flex items-center gap-3 transition cursor-pointer group"
                    >
                      <div className="w-16 h-12 rounded-xl bg-[#09090B] border border-[#D4AF37]/30 flex items-center justify-center overflow-hidden shrink-0">
                        {dip.imageUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={dip.imageUrl} alt={dip.title} className="w-full h-full object-cover" />
                        ) : (
                          <Award className="w-6 h-6 text-[#D4AF37]" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-bold text-white truncate">{dip.title}</div>
                        <div className="text-[11px] text-zinc-400 truncate">
                          {dip.institution} · {dip.year}
                        </div>
                      </div>
                      <ZoomIn className="w-4 h-4 text-zinc-500 group-hover:text-[#D4AF37] shrink-0" />
                    </button>
                  ))}
                </div>
              </div>

              <Link
                href="/coach/perfil"
                className="w-full py-2.5 px-3 rounded-xl bg-[#131317]/60 border border-dashed border-[#D4AF37]/40 hover:border-[#D4AF37] flex items-center justify-center gap-2 text-[11px] text-[#F3D06B] transition"
              >
                <UserCog className="w-3.5 h-3.5" />
                <span>¿Eres el entrenador? Editar perfil y subir imágenes de diplomas</span>
              </Link>
            </>
          ) : (
            <div className="space-y-3">
              <div className="bg-[#131317] border border-[#D4AF37]/40 rounded-2xl p-4 space-y-2">
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#F3D06B] flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#D4AF37]" />
                  Aceptación de Tratamiento de Datos y Consentimiento
                </h2>
                <p className="text-xs text-zinc-300 leading-relaxed whitespace-pre-line">
                  {coach?.legalAcceptanceText}
                </p>
              </div>

              <div className="bg-[#131317] border border-[#272730] rounded-2xl p-4 space-y-1.5">
                <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-[#D4AF37]" />
                  Política de Datos Sensibles (Ley 1581 de 2012)
                </h3>
                <p className="text-[11px] text-zinc-400 leading-relaxed">{coach?.privacyPolicy}</p>
              </div>

              <div className="bg-[#131317] border border-[#272730] rounded-2xl p-4 space-y-1.5">
                <h3 className="text-xs font-bold text-white">Cuestionario PAR-Q+ y Aptitud Física</h3>
                <p className="text-[11px] text-zinc-400 leading-relaxed">{coach?.parqText}</p>
              </div>

              <div className="bg-[#131317] border border-[#272730] rounded-2xl p-4 space-y-1.5">
                <h3 className="text-xs font-bold text-white">Términos de Uso y Propiedad Intelectual</h3>
                <p className="text-[11px] text-zinc-400 leading-relaxed">{coach?.legalTerms}</p>
              </div>
            </div>
          )}
        </main>

        {selectedDiploma && (
          <div className="fixed inset-0 bg-black/90 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="w-full max-w-[400px] bg-[#131317] border border-[#D4AF37]/50 rounded-2xl overflow-hidden shadow-2xl">
              <div className="px-4 py-3 border-b border-[#272730] flex justify-between items-center">
                <span className="text-xs font-bold text-[#F3D06B] truncate pr-2">
                  {selectedDiploma.title}
                </span>
                <button
                  onClick={() => setSelectedDiploma(null)}
                  className="w-7 h-7 rounded-full bg-[#09090B] flex items-center justify-center text-zinc-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-4 space-y-3">
                <div className="aspect-[4/3] rounded-xl bg-[#09090B] border border-[#272730] flex flex-col items-center justify-center overflow-hidden p-4 text-center">
                  {selectedDiploma.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={selectedDiploma.imageUrl}
                      alt={selectedDiploma.title}
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <>
                      <Award className="w-12 h-12 text-[#D4AF37] mb-2" />
                      <p className="text-sm font-bold text-white">{selectedDiploma.title}</p>
                      <p className="text-xs text-[#D4AF37] mt-1">{selectedDiploma.institution}</p>
                      <p className="text-[11px] text-zinc-500 mt-2">
                        (Sube aquí la foto real de tu diploma desde Coach Studio)
                      </p>
                    </>
                  )}
                </div>
                <div className="text-[11px] text-zinc-400 flex justify-between">
                  <span>{selectedDiploma.institution}</span>
                  <span className="text-[#D4AF37] font-semibold">Año {selectedDiploma.year}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
