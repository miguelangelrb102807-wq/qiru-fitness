"use client";

import { useEffect, useState } from "react";
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Columns2,
  Lock,
  Trash2,
  Upload,
  X,
  ZoomIn,
} from "lucide-react";
import QiruHeader from "@/components/QiruHeader";
import {
  ClientRecord,
  getActiveClient,
  loadQiruState,
  QiruState,
  saveQiruState,
} from "@/lib/qiruStore";

type AngleKey = "front" | "side" | "back";

const ANGLES: { key: AngleKey; label: string; tip: string }[] = [
  { key: "front", label: "Frente", tip: "Postura natural, brazos relajados" },
  { key: "side", label: "Perfil", tip: "Vista lateral, misma distancia" },
  { key: "back", label: "Espalda", tip: "Espalda relajada, luz uniforme" },
];

function compressImage(file: File): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 540;
        const scale = Math.min(1, maxW / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext("2d");
        ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.72));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export default function FotosPage() {
  const [state, setState] = useState<QiruState | null>(null);
  const [client, setClient] = useState<ClientRecord | null>(null);
  const [viewMode, setViewMode] = useState<"galeria" | "comparar">("galeria");
  const [monthIdx, setMonthIdx] = useState(0);

  const [monthA, setMonthA] = useState(0);
  const [monthB, setMonthB] = useState(0);
  const [compareAngle, setCompareAngle] = useState<AngleKey>("front");
  const [sliderPos, setSliderPos] = useState(50);

  const [zoomPhoto, setZoomPhoto] = useState<{ label: string; src: string } | null>(null);

  useEffect(() => {
    const id = setTimeout(() => {
      const loaded = loadQiruState();
      const active = getActiveClient(loaded);
      setState(loaded);
      setClient(active);
      const last = Math.max(0, active.monthlyMetrics.length - 1);
      setMonthIdx(last);
      setMonthA(0);
      setMonthB(last);
    }, 0);
    return () => clearTimeout(id);
  }, []);

  const metrics = client?.monthlyMetrics || [];
  const current = metrics[monthIdx];
  const metricA = metrics[monthA];
  const metricB = metrics[monthB];

  const updatePhotoValue = (angle: AngleKey, value: string) => {
    if (!state || !client || !current) return;
    const updatedClients = state.clients.map((c) => {
      if (c.id !== client.id) return c;
      return {
        ...c,
        monthlyMetrics: c.monthlyMetrics.map((m, idx) =>
          idx === monthIdx ? { ...m, photos: { ...m.photos, [angle]: value } } : m
        ),
      };
    });
    const nextState: QiruState = { ...state, clients: updatedClients };
    setState(nextState);
    setClient(updatedClients.find((c) => c.id === client.id) || null);
    saveQiruState(nextState);
  };

  const handleUploadPhoto = async (angle: AngleKey, file?: File) => {
    if (!file) return;
    const dataUrl = await compressImage(file);
    updatePhotoValue(angle, dataUrl);
  };

  const handleRemovePhoto = (angle: AngleKey) => {
    updatePhotoValue(angle, "");
  };

  return (
    <div className="min-h-screen flex justify-center bg-[#050507] md:py-6">
      <div className="w-full max-w-[440px] min-h-screen md:min-h-[820px] bg-[#09090B] md:rounded-[34px] md:border md:border-[#272730] flex flex-col overflow-hidden shadow-2xl">
        <QiruHeader subtitle="Fotos Privadas" backHref="/progreso" backLabel="Progreso" />

        <main className="flex-1 p-4 space-y-4 overflow-y-auto">
          <div className="bg-[#131317] border border-[#D4AF37]/30 rounded-xl px-3 py-2 flex items-center gap-2 text-[11px] text-zinc-300">
            <Lock className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
            <span>Galería privada (Ley 1581) · Acceso exclusivo cliente y entrenador.</span>
          </div>

          <div className="flex bg-[#131317] p-1 rounded-xl border border-[#272730]">
            <button
              onClick={() => setViewMode("galeria")}
              className={`flex-1 py-2 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition cursor-pointer ${
                viewMode === "galeria" ? "bg-[#D4AF37] text-black" : "text-zinc-400 hover:text-white"
              }`}
            >
              <Camera className="w-3.5 h-3.5" />
              <span>Galería del Mes</span>
            </button>
            <button
              onClick={() => setViewMode("comparar")}
              className={`flex-1 py-2 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition cursor-pointer ${
                viewMode === "comparar" ? "bg-[#D4AF37] text-black" : "text-zinc-400 hover:text-white"
              }`}
            >
              <Columns2 className="w-3.5 h-3.5" />
              <span>Comparador Antes/Después</span>
            </button>
          </div>

          {viewMode === "galeria" ? (
            <>
              <div className="bg-[#131317] border border-[#272730] rounded-2xl p-3 flex items-center justify-between">
                <button
                  onClick={() => setMonthIdx((i) => Math.max(0, i - 1))}
                  disabled={monthIdx <= 0}
                  className="w-8 h-8 rounded-lg bg-[#09090B] border border-[#272730] flex items-center justify-center text-zinc-300 disabled:opacity-30 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <div className="text-center">
                  <span className="text-[10px] uppercase text-zinc-500 block">Control visual</span>
                  <span className="text-sm font-bold text-[#F3D06B]">{current?.label}</span>
                </div>
                <button
                  onClick={() => setMonthIdx((i) => Math.min(metrics.length - 1, i + 1))}
                  disabled={monthIdx >= metrics.length - 1}
                  className="w-8 h-8 rounded-lg bg-[#09090B] border border-[#272730] flex items-center justify-center text-zinc-300 disabled:opacity-30 cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3">
                {ANGLES.map((ang) => {
                  const photoSrc = current?.photos?.[ang.key] || "";
                  return (
                    <div
                      key={ang.key}
                      className="bg-[#131317] border border-[#272730] rounded-2xl p-3.5 flex items-center gap-3.5"
                    >
                      <div
                        onClick={() =>
                          photoSrc && setZoomPhoto({ label: `${ang.label} · ${current?.label}`, src: photoSrc })
                        }
                        className={`w-24 h-28 rounded-xl bg-[#09090B] border border-[#272730] flex flex-col items-center justify-center overflow-hidden shrink-0 relative ${
                          photoSrc ? "cursor-pointer hover:border-[#D4AF37]" : ""
                        }`}
                      >
                        {photoSrc ? (
                          <>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={photoSrc} alt={ang.label} className="w-full h-full object-cover" />
                            <span className="absolute bottom-1 right-1 w-6 h-6 rounded-md bg-black/70 flex items-center justify-center text-[#D4AF37]">
                              <ZoomIn className="w-3.5 h-3.5" />
                            </span>
                          </>
                        ) : (
                          <>
                            <Camera className="w-6 h-6 text-zinc-600 mb-1" />
                            <span className="text-[10px] text-zinc-500">Sin foto</span>
                          </>
                        )}
                      </div>

                      <div className="flex-1 space-y-2.5">
                        <div>
                          <div className="text-sm font-bold text-white">{ang.label}</div>
                          <div className="text-[11px] text-zinc-400">{ang.tip}</div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#09090B] border border-[#D4AF37]/40 hover:border-[#D4AF37] text-[11px] font-semibold text-[#F3D06B] cursor-pointer transition">
                            <Upload className="w-3.5 h-3.5" />
                            <span>{photoSrc ? "Cambiar" : "Subir foto"}</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                handleUploadPhoto(ang.key, e.target.files?.[0]);
                                e.target.value = "";
                              }}
                            />
                          </label>

                          {photoSrc && (
                            <button
                              onClick={() => handleRemovePhoto(ang.key)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#09090B] border border-red-500/30 hover:border-red-500 text-[11px] font-semibold text-red-400 cursor-pointer transition"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Quitar</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2.5">
                <div className="bg-[#131317] border border-[#272730] rounded-xl p-2.5">
                  <label className="text-[10px] uppercase text-zinc-400 block mb-1">Antes</label>
                  <select
                    value={monthA}
                    onChange={(e) => setMonthA(Number(e.target.value))}
                    className="w-full bg-[#09090B] border border-[#272730] rounded-lg px-2 py-1.5 text-xs text-white focus:border-[#D4AF37] focus:outline-none"
                  >
                    {metrics.map((m, idx) => (
                      <option key={m.id} value={idx}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="bg-[#131317] border border-[#D4AF37]/40 rounded-xl p-2.5">
                  <label className="text-[10px] uppercase text-[#D4AF37] block mb-1">Después</label>
                  <select
                    value={monthB}
                    onChange={(e) => setMonthB(Number(e.target.value))}
                    className="w-full bg-[#09090B] border border-[#272730] rounded-lg px-2 py-1.5 text-xs text-[#F3D06B] focus:border-[#D4AF37] focus:outline-none"
                  >
                    {metrics.map((m, idx) => (
                      <option key={m.id} value={idx}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex gap-2">
                {ANGLES.map((a) => (
                  <button
                    key={a.key}
                    onClick={() => setCompareAngle(a.key)}
                    className={`flex-1 py-1.5 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                      compareAngle === a.key
                        ? "bg-[#D4AF37]/15 border-[#D4AF37] text-[#F3D06B]"
                        : "bg-[#131317] border-[#272730] text-zinc-400"
                    }`}
                  >
                    {a.label}
                  </button>
                ))}
              </div>

              <div className="bg-[#131317] border border-[#272730] rounded-2xl p-3 space-y-3">
                <div className="relative aspect-[3/4] rounded-xl overflow-hidden bg-[#09090B] border border-[#272730] select-none">
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center">
                    {metricB?.photos?.[compareAngle] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={metricB.photos[compareAngle]}
                        alt="Después"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="space-y-1">
                        <span className="text-xs font-bold text-[#F3D06B] block">DESPUÉS · {metricB?.label}</span>
                        <span className="text-lg font-bold text-white block">{metricB?.weightKg} kg</span>
                        <span className="text-xs text-zinc-400 block">
                          {metricB?.bodyFatPct}% grasa · {metricB?.musclePct}% músculo
                        </span>
                      </div>
                    )}
                    <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded bg-black/75 text-[10px] font-bold text-[#F3D06B]">
                      {metricB?.label}
                    </span>
                  </div>

                  <div
                    className="absolute inset-0 bg-[#141418] flex flex-col items-center justify-center p-4 text-center border-r-2 border-[#D4AF37]"
                    style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
                  >
                    {metricA?.photos?.[compareAngle] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={metricA.photos[compareAngle]}
                        alt="Antes"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="space-y-1">
                        <span className="text-xs font-bold text-zinc-400 block">ANTES · {metricA?.label}</span>
                        <span className="text-lg font-bold text-zinc-200 block">{metricA?.weightKg} kg</span>
                        <span className="text-xs text-zinc-400 block">
                          {metricA?.bodyFatPct}% grasa · {metricA?.musclePct}% músculo
                        </span>
                      </div>
                    )}
                    <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded bg-black/75 text-[10px] font-bold text-zinc-300">
                      {metricA?.label}
                    </span>
                  </div>

                  <div
                    className="absolute top-0 bottom-0 w-0.5 bg-[#D4AF37] pointer-events-none"
                    style={{ left: `${sliderPos}%` }}
                  >
                    <div className="w-7 h-7 rounded-full gold-gradient text-black font-bold text-xs flex items-center justify-center -ml-3.5 mt-36 shadow-lg">
                      ⇄
                    </div>
                  </div>
                </div>

                <input
                  type="range"
                  min={0}
                  max={100}
                  value={sliderPos}
                  onChange={(e) => setSliderPos(Number(e.target.value))}
                  className="w-full accent-[#D4AF37] cursor-pointer"
                />

                {metricA && metricB && (
                  <div className="grid grid-cols-3 gap-2 text-center text-[11px] bg-[#09090B] rounded-xl p-2.5 border border-[#272730]">
                    <div>
                      <span className="text-zinc-500 block">Peso</span>
                      <span className="font-bold text-white">
                        {(metricB.weightKg - metricA.weightKg).toFixed(1)} kg
                      </span>
                    </div>
                    <div>
                      <span className="text-zinc-500 block">% Grasa</span>
                      <span className="font-bold text-[#F3D06B]">
                        {(metricB.bodyFatPct - metricA.bodyFatPct).toFixed(1)} %
                      </span>
                    </div>
                    <div>
                      <span className="text-zinc-500 block">% Músculo</span>
                      <span className="font-bold text-emerald-400">
                        +{(metricB.musclePct - metricA.musclePct).toFixed(1)} %
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </main>

        {zoomPhoto && (
          <div className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center p-4">
            <div className="w-full max-w-[400px] space-y-3">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-[#F3D06B]">{zoomPhoto.label}</span>
                <button
                  onClick={() => setZoomPhoto(null)}
                  className="w-8 h-8 rounded-full bg-[#131317] flex items-center justify-center text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={zoomPhoto.src}
                alt={zoomPhoto.label}
                className="w-full max-h-[75vh] object-contain rounded-2xl border border-[#272730]"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}