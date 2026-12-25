"use client";

import { useEffect, useState } from "react";
import { Scale, TrendingDown, TrendingUp } from "lucide-react";
import QiruHeader from "@/components/QiruHeader";
import { ClientRecord, getActiveClient, loadQiruState } from "@/lib/qiruStore";

type MetricTab = "peso" | "grasa" | "musculo";

export default function MedidasPage() {
  const [client, setClient] = useState<ClientRecord | null>(null);
  const [chartTab, setChartTab] = useState<MetricTab>("peso");

  useEffect(() => {
    const id = setTimeout(() => {
      const loaded = loadQiruState();
      setClient(getActiveClient(loaded));
    }, 0);
    return () => clearTimeout(id);
  }, []);

  const metrics = client?.monthlyMetrics || [];
  const latest = metrics[metrics.length - 1];
  const first = metrics[0];

  const values = metrics.map((m) =>
    chartTab === "peso" ? m.weightKg : chartTab === "grasa" ? m.bodyFatPct : m.musclePct
  );

  const minVal = values.length ? Math.min(...values) : 0;
  const maxVal = values.length ? Math.max(...values) : 1;
  const range = maxVal - minVal || 1;

  const coords = values.map((val, i) => {
    const x = values.length === 1 ? 150 : 28 + (i * 244) / (values.length - 1);
    const y = 76 - ((val - minVal) / range) * 50;
    return { x, y, val, label: metrics[i].label.slice(0, 3) };
  });

  const polylinePoints = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(" ");

  const latestMuscleKg = latest ? ((latest.weightKg * latest.musclePct) / 100).toFixed(1) : "0";
  const latestFatKg = latest ? ((latest.weightKg * latest.bodyFatPct) / 100).toFixed(1) : "0";
  const latestImc =
    latest && latest.heightM > 0
      ? (latest.weightKg / (latest.heightM * latest.heightM)).toFixed(1)
      : "0";

  const totalDelta =
    latest && first
      ? Number(
          (
            (chartTab === "peso"
              ? latest.weightKg - first.weightKg
              : chartTab === "grasa"
              ? latest.bodyFatPct - first.bodyFatPct
              : latest.musclePct - first.musclePct) || 0
          ).toFixed(1)
        )
      : 0;

  return (
    <div className="min-h-screen flex justify-center bg-[#050507] md:py-6">
      <div className="w-full max-w-[440px] min-h-screen md:min-h-[820px] bg-[#09090B] md:rounded-[34px] md:border md:border-[#272730] flex flex-col overflow-hidden shadow-2xl">
        <QiruHeader subtitle="Antropometría" backHref="/progreso" backLabel="Progreso" />

        <main className="flex-1 p-4 space-y-4 overflow-y-auto">
          {/* Selector de Gráfica */}
          <div className="flex bg-[#131317] p-1 rounded-xl border border-[#272730]">
            {(
              [
                { k: "peso", label: "Peso (kg)" },
                { k: "grasa", label: "% Grasa" },
                { k: "musculo", label: "% Músculo" },
              ] as const
            ).map((t) => (
              <button
                key={t.k}
                onClick={() => setChartTab(t.k)}
                className={`flex-1 py-2 text-xs font-bold rounded-lg transition cursor-pointer ${
                  chartTab === t.k ? "bg-[#D4AF37] text-black" : "text-zinc-400 hover:text-white"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Gráfica Evolutiva */}
          <div className="bg-[#131317] border border-[#D4AF37]/35 rounded-2xl p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white">Curva de Evolución</span>
              <span className="text-[11px] font-semibold text-[#F3D06B] flex items-center gap-1">
                {totalDelta <= 0 ? (
                  <TrendingDown className="w-3.5 h-3.5" />
                ) : (
                  <TrendingUp className="w-3.5 h-3.5" />
                )}
                {totalDelta > 0 ? `+${totalDelta}` : totalDelta}{" "}
                {chartTab === "peso" ? "kg" : "%"} total
              </span>
            </div>

            {metrics.length > 0 ? (
              <svg viewBox="0 0 300 100" className="w-full h-28 overflow-visible pt-2">
                <line x1="20" y1="82" x2="280" y2="82" stroke="#272730" strokeWidth="1" />
                <line
                  x1="20"
                  y1="48"
                  x2="280"
                  y2="48"
                  stroke="#272730"
                  strokeDasharray="3 3"
                  strokeWidth="1"
                />
                {coords.length > 1 && (
                  <polyline
                    fill="none"
                    stroke="#D4AF37"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={polylinePoints}
                  />
                )}
                {coords.map((c, idx) => (
                  <g key={idx}>
                    <circle cx={c.x} cy={c.y} r="4.5" fill="#F3D06B" />
                    <text
                      x={c.x}
                      y={c.y - 9}
                      fill="#F3D06B"
                      fontSize="9"
                      fontWeight="bold"
                      textAnchor="middle"
                    >
                      {c.val}
                    </text>
                    <text x={c.x} y="96" fill="#A1A1AA" fontSize="9" textAnchor="middle">
                      {c.label}
                    </text>
                  </g>
                ))}
              </svg>
            ) : (
              <p className="text-xs text-zinc-500 py-6 text-center">Sin mediciones registradas.</p>
            )}
          </div>

          {/* Composición Corporal Estimada (Último Mes) */}
          {latest && (
            <div className="bg-[#131317] border border-[#272730] rounded-2xl p-4 space-y-2.5">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#D4AF37] flex items-center gap-1.5">
                <Scale className="w-4 h-4" /> Composición ({latest.label})
              </h2>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="bg-[#09090B] border border-[#272730] rounded-xl p-2.5">
                  <div className="text-[10px] text-zinc-400">Masa Muscular</div>
                  <div className="text-sm font-bold text-white mt-0.5">{latestMuscleKg} kg</div>
                </div>
                <div className="bg-[#09090B] border border-[#272730] rounded-xl p-2.5">
                  <div className="text-[10px] text-zinc-400">Masa Grasa</div>
                  <div className="text-sm font-bold text-[#F3D06B] mt-0.5">{latestFatKg} kg</div>
                </div>
                <div className="bg-[#09090B] border border-[#272730] rounded-xl p-2.5">
                  <div className="text-[10px] text-zinc-400">IMC Ref.</div>
                  <div className="text-sm font-bold text-white mt-0.5">{latestImc}</div>
                </div>
              </div>
            </div>
          )}

          {/* Historial Mes a Mes */}
          <div className="space-y-2">
            <h2 className="text-xs uppercase tracking-wider text-zinc-400 font-semibold">
              Historial de Mediciones
            </h2>
            {[...metrics].reverse().map((m) => (
              <div
                key={m.id}
                className="bg-[#131317] border border-[#272730] rounded-2xl p-3.5 space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#F3D06B]">{m.label}</span>
                  <span className="text-[11px] text-zinc-400">Talla: {m.heightM} m</span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs pt-1">
                  <div>
                    <span className="text-[10px] text-zinc-500 block">Peso</span>
                    <span className="font-bold text-white">{m.weightKg} kg</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-zinc-500 block">% Grasa</span>
                    <span className="font-bold text-white">{m.bodyFatPct} %</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-zinc-500 block">% Músculo</span>
                    <span className="font-bold text-white">{m.musclePct} %</span>
                  </div>
                </div>
                {m.notes && <p className="text-[11px] text-zinc-400 pt-1">{m.notes}</p>}
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}