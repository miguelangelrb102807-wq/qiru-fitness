"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ChevronRight,
  Dumbbell,
  Home,
  Info,
  Package,
  Search,
  Trees,
} from "lucide-react";
import {
  Exercise,
  loadQiruState,
  MUSCLE_CATALOG,
  MuscleGroup,
  QiruState,
} from "@/lib/qiruStore";

const MATERIAL_FILTERS = [
  "Todos",
  "Peso corporal",
  "Mancuernas",
  "Barra / Paralelas",
  "Banda elástica",
] as const;

export default function BibliotecaPage() {
  const router = useRouter();
  const [state, setState] = useState<QiruState | null>(null);
  const [search, setSearch] = useState("");
  const [envFilter, setEnvFilter] = useState<"Todos" | Exercise["environment"]>("Todos");
  const [matFilter, setMatFilter] = useState<(typeof MATERIAL_FILTERS)[number]>("Todos");
  const [muscleFilter, setMuscleFilter] = useState<"Todos" | MuscleGroup>("Todos");

  useEffect(() => {
    const id = setTimeout(() => setState(loadQiruState()), 0);
    return () => clearTimeout(id);
  }, []);

  const exercises = state?.exercises || [];

  const matchMaterial = (matText: string) => {
    if (matFilter === "Todos") return true;
    const m = matText.toLowerCase();
    if (matFilter === "Peso corporal") {
      return m.includes("peso corporal") || m.includes("colchoneta") || m.includes("tapete");
    }
    if (matFilter === "Mancuernas") return m.includes("mancuerna");
    if (matFilter === "Barra / Paralelas") return m.includes("barra") || m.includes("paralelas");
    if (matFilter === "Banda elástica") return m.includes("banda");
    return true;
  };

  const filtered = exercises.filter((ex) => {
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      ex.name.toLowerCase().includes(q) ||
      ex.muscleGroup.toLowerCase().includes(q) ||
      ex.materials.toLowerCase().includes(q);
    const matchEnv = envFilter === "Todos" || ex.environment === envFilter;
    const matchMuscle = muscleFilter === "Todos" || ex.muscleGroup === muscleFilter;
    return matchSearch && matchEnv && matchMuscle && matchMaterial(ex.materials);
  });

  return (
    <div className="min-h-screen flex justify-center bg-[#050507] md:py-6">
      <div className="w-full max-w-[440px] min-h-screen md:min-h-[820px] bg-[#09090B] md:rounded-[34px] md:border md:border-[#272730] flex flex-col overflow-hidden shadow-2xl">
        {/* Cabecera */}
        <header className="sticky top-0 z-30 bg-[#09090B]/95 backdrop-blur border-b border-[#272730] px-4 py-3 flex items-center justify-between">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#131317] border border-[#272730] text-xs font-semibold text-zinc-200 hover:border-[#D4AF37] transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-[#D4AF37]" />
            <span>Volver</span>
          </button>
          <span className="text-xs font-semibold text-zinc-400">Biblioteca Técnica</span>
          <Link
            href="/info"
            className="w-8 h-8 rounded-full bg-[#131317] border border-[#272730] flex items-center justify-center text-[#D4AF37] hover:border-[#D4AF37]"
          >
            <Info className="w-4 h-4" />
          </Link>
        </header>

        <main className="flex-1 p-4 space-y-4 overflow-y-auto">
          <div>
            <h1 className="text-lg font-bold text-white">Biblioteca de Ejercicios</h1>
            <p className="text-[11px] text-zinc-400">
              Filtra por grupo muscular, espacio o materiales disponibles
            </p>
          </div>

          {/* Buscador */}
          <div className="relative">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar ejercicio, músculo o material (ej. banda)..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#131317] border border-[#272730] text-xs text-white placeholder-zinc-500 focus:border-[#D4AF37] focus:outline-none"
            />
          </div>

          {/* Filtro por Espacio */}
          <div className="space-y-1.5">
            <span className="text-[10px] uppercase tracking-wider text-zinc-500 font-semibold">
              Espacio
            </span>
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {(["Todos", "Gimnasio", "Casa", "Parque"] as const).map((env) => (
                <button
                  key={env}
                  onClick={() => setEnvFilter(env)}
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-semibold flex items-center gap-1 whitespace-nowrap transition cursor-pointer ${
                    envFilter === env
                      ? "bg-[#D4AF37] text-black"
                      : "bg-[#131317] border border-[#272730] text-zinc-300 hover:border-[#D4AF37]/50"
                  }`}
                >
                  {env === "Gimnasio" && <Dumbbell className="w-3 h-3" />}
                  {env === "Casa" && <Home className="w-3 h-3" />}
                  {env === "Parque" && <Trees className="w-3 h-3" />}
                  <span>{env === "Parque" ? "Parque / Calistenia" : env}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Filtro por Materiales */}
          <div className="space-y-1.5">
            <span className="text-[10px] uppercase tracking-wider text-zinc-500 font-semibold">
              Materiales
            </span>
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {MATERIAL_FILTERS.map((mat) => (
                <button
                  key={mat}
                  onClick={() => setMatFilter(mat)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium whitespace-nowrap transition cursor-pointer ${
                    matFilter === mat
                      ? "bg-[#D4AF37]/20 border border-[#D4AF37] text-[#F3D06B]"
                      : "bg-[#131317] border border-[#272730] text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  {mat}
                </button>
              ))}
            </div>
          </div>

          {/* Las 14 Categorías Compactas */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase tracking-wider text-zinc-500 font-semibold">
                Grupos Musculares y Enfoque
              </span>
              {muscleFilter !== "Todos" && (
                <button
                  onClick={() => setMuscleFilter("Todos")}
                  className="text-[11px] text-[#D4AF37] underline cursor-pointer"
                >
                  Ver los 14
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2">
              {MUSCLE_CATALOG.map((item) => {
                const active = muscleFilter === item.key;
                const count = exercises.filter((e) => e.muscleGroup === item.key).length;
                return (
                  <button
                    key={item.key}
                    onClick={() => setMuscleFilter(active ? "Todos" : item.key)}
                    className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                      active
                        ? "bg-[#D4AF37]/15 border-[#D4AF37]"
                        : "bg-[#131317] border-[#272730] hover:border-[#D4AF37]/50"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-bold text-white truncate">{item.key}</span>
                      <span className="text-[10px] text-[#D4AF37] font-mono shrink-0">{count}</span>
                    </div>
                    <div className="text-[10px] text-zinc-400 truncate mt-0.5">{item.subtitle}</div>
                    <div className="text-[9px] text-zinc-500 truncate">{item.joint}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Lista de Ejercicios Filtrados */}
          <div className="space-y-2 pt-1">
            <div className="text-xs font-semibold text-zinc-400">
              {filtered.length} ejercicios ({muscleFilter} · {envFilter})
            </div>

            {filtered.length === 0 ? (
              <div className="p-6 text-center text-xs text-zinc-500 bg-[#131317] rounded-2xl border border-[#272730]">
                No hay ejercicios con esa combinación de filtros.
              </div>
            ) : (
              filtered.map((ex) => (
                <Link
                  key={ex.id}
                  href={`/biblioteca/${ex.id}`}
                  className="w-full bg-[#131317] border border-[#272730] hover:border-[#D4AF37]/70 rounded-2xl p-3.5 flex items-center justify-between transition group"
                >
                  <div className="min-w-0 pr-2 space-y-1">
                    <div className="text-xs font-bold text-white truncate">{ex.name}</div>
                    <div className="text-[10px] text-zinc-400">{ex.muscleGroup}</div>
                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                      <span className="text-[10px] px-2 py-0.5 rounded-md bg-[#D4AF37]/12 text-[#F3D06B] font-medium">
                        Espacio: {ex.environment}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-md bg-[#09090B] border border-[#272730] text-zinc-300 flex items-center gap-1">
                        <Package className="w-2.5 h-2.5 text-[#D4AF37]" />
                        {ex.materials}
                      </span>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-zinc-500 group-hover:text-[#D4AF37] shrink-0" />
                </Link>
              ))
            )}
          </div>
        </main>
      </div>
    </div>
  );
}