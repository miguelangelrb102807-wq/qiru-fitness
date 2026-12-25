"use client";

import { useEffect, useState } from "react";
import { ArrowRight, ClipboardCheck, TrendingUp } from "lucide-react";
import QiruHeader from "@/components/QiruHeader";
import { ClientRecord, getActiveClient, loadQiruState } from "@/lib/qiruStore";

export default function TestsPage() {
  const [client, setClient] = useState<ClientRecord | null>(null);

  useEffect(() => {
    const id = setTimeout(() => {
      const loaded = loadQiruState();
      setClient(getActiveClient(loaded));
    }, 0);
    return () => clearTimeout(id);
  }, []);

  const metrics = client?.monthlyMetrics || [];
  const firstMonth = metrics[0];
  const latestMonth = metrics[metrics.length - 1];

  const comparisonList =
    latestMonth?.tests.map((latestTest) => {
      const initialTest = firstMonth?.tests.find((t) => t.name === latestTest.name);
      return {
        name: latestTest.name,
        initial: initialTest?.result || "-",
        current: latestTest.result,
      };
    }) || [];

  return (
    <div className="min-h-screen flex justify-center bg-[#050507] md:py-6">
      <div className="w-full max-w-[440px] min-h-screen md:min-h-[820px] bg-[#09090B] md:rounded-[34px] md:border md:border-[#272730] flex flex-col overflow-hidden shadow-2xl">
        <QiruHeader subtitle="Tests Genéricos" backHref="/progreso" backLabel="Progreso" />

        <main className="flex-1 p-4 space-y-4 overflow-y-auto">
          {/* Comparativa Inicial vs Actual */}
          <div className="bg-gradient-to-br from-[#191920] to-[#111115] border border-[#D4AF37]/40 rounded-2xl p-4 space-y-3">
            <div>
              <span className="text-[10px] uppercase tracking-widest text-[#D4AF37] font-bold flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5" /> Evolución Funcional
              </span>
              <h1 className="text-base font-bold text-white mt-0.5">
                {firstMonth?.label || "Inicio"} vs. {latestMonth?.label || "Actual"}
              </h1>
            </div>

            {comparisonList.length === 0 ? (
              <p className="text-xs text-zinc-400">Sin tests registrados todavía.</p>
            ) : (
              <div className="space-y-2">
                {comparisonList.map((item) => (
                  <div
                    key={item.name}
                    className="bg-[#09090B]/80 border border-[#272730] rounded-xl p-3 flex items-center justify-between text-xs"
                  >
                    <span className="font-semibold text-zinc-200">{item.name}</span>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-zinc-500">{item.initial}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#D4AF37]" />
                      <span className="font-bold text-[#F3D06B]">{item.current}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Historial Detallado Mes a Mes */}
          <div className="space-y-2.5">
            <h2 className="text-xs uppercase tracking-wider text-zinc-400 font-semibold flex items-center gap-1.5">
              <ClipboardCheck className="w-3.5 h-3.5 text-[#D4AF37]" /> Historial de Evaluaciones
            </h2>

            {[...metrics].reverse().map((m) => (
              <div
                key={m.id}
                className="bg-[#131317] border border-[#272730] rounded-2xl p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#F3D06B]">{m.label}</span>
                  <span className="text-[10px] text-zinc-500">{m.tests.length} pruebas</span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {m.tests.map((t, idx) => (
                    <div
                      key={idx}
                      className="bg-[#09090B] border border-[#272730] rounded-xl p-2.5"
                    >
                      <div className="text-[10px] text-zinc-400">{t.name}</div>
                      <div className="text-sm font-bold text-white mt-0.5">{t.result}</div>
                    </div>
                  ))}
                </div>

                {m.notes && (
                  <p className="text-[11px] text-zinc-400 pt-1 border-t border-[#272730]/60">
                    📝 {m.notes}
                  </p>
                )}
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}