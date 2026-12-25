"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Award,
  ExternalLink,
  Plus,
  Save,
  ShieldCheck,
  Trash2,
  Upload,
} from "lucide-react";
import {
  CoachProfile,
  DiplomaItem,
  loadQiruState,
  QiruState,
  saveQiruState,
} from "@/lib/qiruStore";

function compressDiploma(file: File): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 900;
        const scale = Math.min(1, maxW / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext("2d");
        ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.8));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export default function CoachPerfilPage() {
  const [state, setState] = useState<QiruState | null>(null);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const id = setTimeout(() => setState(loadQiruState()), 0);
    return () => clearTimeout(id);
  }, []);

  const coach = state?.coach;

  const persistCoach = (nextCoach: CoachProfile, msg?: string) => {
    if (!state) return;
    const nextState: QiruState = { ...state, coach: nextCoach };
    setState(nextState);
    saveQiruState(nextState);
    if (msg) {
      setNotice(msg);
      setTimeout(() => setNotice(""), 2200);
    }
  };

  const updateField = <K extends keyof CoachProfile>(field: K, value: CoachProfile[K]) => {
    if (!coach) return;
    persistCoach({ ...coach, [field]: value });
  };

  const addDiploma = () => {
    if (!coach) return;
    const item: DiplomaItem = {
      id: `dip-${Date.now()}`,
      title: "Nuevo Diploma o Certificado",
      institution: "Institución Formadora",
      year: "2026",
      imageUrl: "",
    };
    persistCoach({ ...coach, diplomas: [...coach.diplomas, item] }, "Diploma agregado");
  };

  const updateDiploma = (id: string, patch: Partial<DiplomaItem>) => {
    if (!coach) return;
    persistCoach({
      ...coach,
      diplomas: coach.diplomas.map((d) => (d.id === id ? { ...d, ...patch } : d)),
    });
  };

  const removeDiploma = (id: string) => {
    if (!coach) return;
    persistCoach(
      { ...coach, diplomas: coach.diplomas.filter((d) => d.id !== id) },
      "Diploma eliminado"
    );
  };

  return (
    <div className="min-h-screen bg-[#050507] text-white p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-5">
        <header className="bg-[#131317] border border-[#272730] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/coach"
              className="px-3 py-2 rounded-xl bg-[#09090B] border border-[#272730] text-xs font-semibold text-zinc-300 hover:border-[#D4AF37] flex items-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4 text-[#D4AF37]" />
              <span>Coach Studio</span>
            </Link>
            <div>
              <h1 className="text-base md:text-lg font-bold gold-text uppercase">
                Mi Perfil, Diplomas y Textos Legales
              </h1>
              <p className="text-[11px] text-zinc-400">
                Lo que cambies aquí se muestra al instante en el botón ⓘ de tus clientes
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {notice && (
              <span className="px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-xs text-emerald-300">
                ✓ {notice}
              </span>
            )}
            <Link
              href="/info"
              className="px-3 py-2 rounded-xl bg-[#09090B] border border-[#D4AF37]/40 text-xs font-semibold text-[#F3D06B] flex items-center gap-1.5"
            >
              <span>Ver como Cliente</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        </header>

        {coach && (
          <div className="space-y-5 text-xs">
            {/* 1. Acreditación y Reseña */}
            <div className="bg-[#131317] border border-[#272730] rounded-2xl p-5 space-y-4">
              <h2 className="text-sm font-bold text-[#F3D06B] flex items-center gap-2">
                <Award className="w-4 h-4" /> Acreditación Profesional y Reseña
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="text-zinc-400 block mb-1">Tu Nombre Completo</label>
                  <input
                    value={coach.fullName}
                    onChange={(e) => updateField("fullName", e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#09090B] border border-[#272730] text-white font-semibold"
                  />
                </div>
                <div>
                  <label className="text-zinc-400 block mb-1">Tipo de Registro COCED</label>
                  <select
                    value={coach.registrationType}
                    onChange={(e) => updateField("registrationType", e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#09090B] border border-[#272730] text-[#F3D06B]"
                  >
                    <option value="Registro Provisional COCED">Registro Provisional COCED</option>
                    <option value="Tarjeta de Entrenador Deportivo COCED">
                      Tarjeta de Entrenador Deportivo COCED
                    </option>
                  </select>
                </div>
                <div>
                  <label className="text-zinc-400 block mb-1">Número de Registro / Tarjeta</label>
                  <input
                    value={coach.registrationNumber}
                    onChange={(e) => updateField("registrationNumber", e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#09090B] border border-[#272730] text-white font-mono"
                  />
                </div>
                <div>
                  <label className="text-zinc-400 block mb-1">Formación Académica Actual</label>
                  <input
                    value={coach.academicStatus}
                    onChange={(e) => updateField("academicStatus", e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#09090B] border border-[#272730] text-white"
                  />
                </div>
              </div>

              <div>
                <label className="text-zinc-400 block mb-1">Mi Reseña Profesional</label>
                <textarea
                  rows={3}
                  value={coach.bio}
                  onChange={(e) => updateField("bio", e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#09090B] border border-[#272730] text-white"
                />
              </div>

              <div>
                <label className="text-zinc-400 block mb-1">¿Qué hago y cómo trabajo?</label>
                <textarea
                  rows={3}
                  value={coach.whatIDo}
                  onChange={(e) => updateField("whatIDo", e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#09090B] border border-[#272730] text-white"
                />
              </div>
            </div>

            {/* 2. Diplomas e Imágenes */}
            <div className="bg-[#131317] border border-[#272730] rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-[#F3D06B]">
                  Imágenes de Mis Diplomas y Soportes
                </h2>
                <button
                  onClick={addDiploma}
                  className="px-3 py-1.5 rounded-xl gold-gradient text-black font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Agregar Diploma
                </button>
              </div>

              <div className="space-y-3">
                {coach.diplomas.map((dip) => (
                  <div
                    key={dip.id}
                    className="bg-[#09090B] border border-[#272730] rounded-xl p-3.5 flex flex-col md:flex-row gap-3.5 items-start"
                  >
                    <div className="w-full md:w-36 h-24 rounded-xl bg-[#131317] border border-[#272730] flex flex-col items-center justify-center overflow-hidden shrink-0">
                      {dip.imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={dip.imageUrl}
                          alt={dip.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Award className="w-7 h-7 text-[#D4AF37]/60" />
                      )}
                    </div>

                    <div className="flex-1 w-full space-y-2.5">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <input
                          value={dip.title}
                          onChange={(e) => updateDiploma(dip.id, { title: e.target.value })}
                          placeholder="Título del diploma"
                          className="sm:col-span-2 px-3 py-1.5 rounded-lg bg-[#131317] border border-[#272730] text-white font-semibold"
                        />
                        <input
                          value={dip.year}
                          onChange={(e) => updateDiploma(dip.id, { year: e.target.value })}
                          placeholder="Año"
                          className="px-3 py-1.5 rounded-lg bg-[#131317] border border-[#272730] text-white"
                        />
                      </div>
                      <input
                        value={dip.institution}
                        onChange={(e) => updateDiploma(dip.id, { institution: e.target.value })}
                        placeholder="Institución / Entidad"
                        className="w-full px-3 py-1.5 rounded-lg bg-[#131317] border border-[#272730] text-zinc-300"
                      />

                      <div className="flex flex-wrap items-center gap-2">
                        <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#131317] border border-[#D4AF37]/40 hover:border-[#D4AF37] text-[#F3D06B] font-semibold cursor-pointer">
                          <Upload className="w-3.5 h-3.5" />
                          <span>{dip.imageUrl ? "Cambiar imagen" : "Subir foto del diploma"}</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              const url = await compressDiploma(file);
                              updateDiploma(dip.id, { imageUrl: url });
                              e.target.value = "";
                            }}
                          />
                        </label>

                        {dip.imageUrl && (
                          <button
                            onClick={() => updateDiploma(dip.id, { imageUrl: "" })}
                            className="px-2.5 py-1.5 rounded-lg bg-[#131317] border border-zinc-700 text-zinc-400 cursor-pointer"
                          >
                            Quitar foto
                          </button>
                        )}

                        <button
                          onClick={() => removeDiploma(dip.id)}
                          className="px-2.5 py-1.5 rounded-lg bg-[#131317] border border-red-500/30 text-red-400 flex items-center gap-1 cursor-pointer ml-auto"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Borrar
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 3. Textos Legales */}
            <div className="bg-[#131317] border border-[#272730] rounded-2xl p-5 space-y-3">
              <h2 className="text-sm font-bold text-[#F3D06B] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4" /> Textos Legales (Ley 1581, PAR-Q+ y Alcance)
              </h2>

              <div>
                <label className="text-zinc-400 block mb-1">
                  Texto Principal de Aceptación Legal (visible en /info)
                </label>
                <textarea
                  rows={4}
                  value={coach.legalAcceptanceText}
                  onChange={(e) => updateField("legalAcceptanceText", e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#09090B] border border-[#272730] text-zinc-200 leading-relaxed"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="text-zinc-400 block mb-1">Política de Datos Sensibles</label>
                  <textarea
                    rows={3}
                    value={coach.privacyPolicy}
                    onChange={(e) => updateField("privacyPolicy", e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#09090B] border border-[#272730] text-zinc-300"
                  />
                </div>
                <div>
                  <label className="text-zinc-400 block mb-1">Cuestionario PAR-Q+</label>
                  <textarea
                    rows={3}
                    value={coach.parqText}
                    onChange={(e) => updateField("parqText", e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#09090B] border border-[#272730] text-zinc-300"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => persistCoach(coach, "Perfil y textos legales guardados")}
                className="w-full py-3 rounded-xl gold-gradient text-black font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Guardar Cambios de Perfil</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}