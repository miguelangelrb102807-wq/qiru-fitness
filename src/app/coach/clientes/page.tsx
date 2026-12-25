"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  Copy,
  Plus,
  Save,
  Trash2,
  Upload,
  UserCheck,
  UserPlus,
  UserX,
} from "lucide-react";
import {
  ClientRecord,
  loadQiruState,
  MonthlyMetric,
  QiruState,
  saveQiruState,
} from "@/lib/qiruStore";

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

export default function CoachClientesPage() {
  const [state, setState] = useState<QiruState | null>(null);
  const [selectedId, setSelectedId] = useState<string>("");
  const [showNewForm, setShowNewForm] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState("");

  // Formulario nuevo cliente
  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newPin, setNewPin] = useState("2468");
  const [newEnv, setNewEnv] = useState<ClientRecord["environment"]>("Gimnasio");
  const [newGoal, setNewGoal] = useState("Hipertrofia y Salud");

  // Formulario nueva evaluación mensual
  const [mLabel, setMLabel] = useState("Noviembre 2026");
  const [mWeight, setMWeight] = useState("72.5");
  const [mHeight, setMHeight] = useState("1.75");
  const [mFat, setMFat] = useState("15.0");
  const [mMuscle, setMMuscle] = useState("44.0");
  const [mTest1Name, setMTest1Name] = useState("Sentadillas 1 min");
  const [mTest1Val, setMTest1Val] = useState("45 reps");
  const [mTest2Name, setMTest2Name] = useState("Plancha Máxima");
  const [mTest2Val, setMTest2Val] = useState("1m 15s");
  const [mNotes, setMNotes] = useState("");
  const [mPhotos, setMPhotos] = useState({ front: "", side: "", back: "" });

  useEffect(() => {
    const id = setTimeout(() => {
      const loaded = loadQiruState();
      setState(loaded);
      if (loaded.clients[0]) setSelectedId(loaded.clients[0].id);
    }, 0);
    return () => clearTimeout(id);
  }, []);

  const persist = (next: QiruState, notice?: string) => {
    setState(next);
    saveQiruState(next);
    if (notice) {
      setSavedNotice(notice);
      setTimeout(() => setSavedNotice(""), 2200);
    }
  };

  const selectedClient = state?.clients.find((c) => c.id === selectedId) || null;

  const handleCreateClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!state || !newName.trim() || !newPhone.trim()) return;

    const slug = newName
      .trim()
      .toLowerCase()
      .split(" ")[0]
      .replace(/[^a-z0-9]/g, "");
    const randomCode = Math.random().toString(36).substring(2, 6);
    const created: ClientRecord = {
      id: `cli-${Date.now()}`,
      fullName: newName.trim(),
      phone: newPhone.trim(),
      accessCode: `${slug || "alumno"}-${randomCode}`,
      pin: newPin.trim().padStart(4, "0").slice(0, 4),
      environment: newEnv,
      goal: newGoal.trim() || "Entrenamiento Personalizado",
      streakDays: 0,
      nextAssessmentDate: "Próximo mes",
      parqNotes: "Pendiente valoración inicial.",
      legalAcceptedAt: null,
      isActive: true,
      workouts: JSON.parse(JSON.stringify(state.workoutTemplates)),
      monthlyMetrics: [],
    };

    const next = { ...state, clients: [...state.clients, created] };
    persist(next, "Alumno creado con su rutina base");
    setSelectedId(created.id);
    setShowNewForm(false);
    setNewName("");
    setNewPhone("");
    setNewPin(String(Math.floor(1000 + Math.random() * 9000)));
  };

  const updateSelectedField = <K extends keyof ClientRecord>(field: K, value: ClientRecord[K]) => {
    if (!state || !selectedClient) return;
    const updatedClients = state.clients.map((c) =>
      c.id === selectedClient.id ? { ...c, [field]: value } : c
    );
    persist({ ...state, clients: updatedClients });
  };

  const handleAddMetric = (e: React.FormEvent) => {
    e.preventDefault();
    if (!state || !selectedClient || !mLabel.trim()) return;

    const tests: { name: string; result: string }[] = [];
    if (mTest1Name.trim() && mTest1Val.trim()) tests.push({ name: mTest1Name.trim(), result: mTest1Val.trim() });
    if (mTest2Name.trim() && mTest2Val.trim()) tests.push({ name: mTest2Name.trim(), result: mTest2Val.trim() });

    const newMetric: MonthlyMetric = {
      id: `m-${Date.now()}`,
      label: mLabel.trim(),
      weightKg: Number(mWeight) || 0,
      heightM: Number(mHeight) || 1.7,
      bodyFatPct: Number(mFat) || 0,
      musclePct: Number(mMuscle) || 0,
      tests,
      photos: { ...mPhotos },
      notes: mNotes.trim(),
    };

    const updatedClients = state.clients.map((c) =>
      c.id === selectedClient.id
        ? { ...c, monthlyMetrics: [...c.monthlyMetrics, newMetric] }
        : c
    );
    persist({ ...state, clients: updatedClients }, `Evaluación de ${mLabel} guardada`);
    setMNotes("");
    setMPhotos({ front: "", side: "", back: "" });
  };

  const deleteMetric = (metricId: string) => {
    if (!state || !selectedClient) return;
    const updatedClients = state.clients.map((c) =>
      c.id === selectedClient.id
        ? { ...c, monthlyMetrics: c.monthlyMetrics.filter((m) => m.id !== metricId) }
        : c
    );
    persist({ ...state, clients: updatedClients }, "Evaluación eliminada");
  };

  const deleteClient = (id: string) => {
    if (!state || state.clients.length <= 1) {
      alert("Debes mantener al menos 1 alumno en el sistema.");
      return;
    }
    if (!confirm("¿Seguro que deseas eliminar este alumno y su historial?")) return;
    const remaining = state.clients.filter((c) => c.id !== id);
    persist({ ...state, clients: remaining }, "Alumno eliminado");
    setSelectedId(remaining[0]?.id || "");
  };

  const copyInvite = (cli: ClientRecord) => {
    const origin = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
    const msg = `¡Hola ${cli.fullName.split(" ")[0]}! Tu acceso a Qirú Fitness:\n🔗 ${origin}/?c=${cli.accessCode}\n🔐 PIN: ${cli.pin}`;
    navigator.clipboard?.writeText(msg);
    setCopiedId(cli.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="min-h-screen bg-[#050507] text-white p-4 md:p-8">
      <div className="max-w-5xl mx-auto space-y-5">
        {/* Cabecera */}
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
                Clientes, Medidas y Fotos
              </h1>
              <p className="text-[11px] text-zinc-400">
                Crea accesos personalizados y carga evaluaciones mensuales
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {savedNotice && (
              <span className="px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-xs text-emerald-300 font-medium">
                ✓ {savedNotice}
              </span>
            )}
            <button
              onClick={() => setShowNewForm((s) => !s)}
              className="px-3.5 py-2 rounded-xl gold-gradient text-black font-bold text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>Nuevo Alumno</span>
            </button>
          </div>
        </header>

        {/* Formulario Nuevo Alumno */}
        {showNewForm && (
          <form
            onSubmit={handleCreateClient}
            className="bg-[#131317] border border-[#D4AF37]/50 rounded-2xl p-4 space-y-3"
          >
            <h2 className="text-sm font-bold text-[#F3D06B]">Registrar Nuevo Alumno</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="text-zinc-400 block mb-1">Nombre Completo</label>
                <input
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Ej. Laura Torres"
                  className="w-full px-3 py-2 rounded-xl bg-[#09090B] border border-[#272730] text-white"
                />
              </div>
              <div>
                <label className="text-zinc-400 block mb-1">WhatsApp</label>
                <input
                  required
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  placeholder="Ej. 3105558899"
                  className="w-full px-3 py-2 rounded-xl bg-[#09090B] border border-[#272730] text-white"
                />
              </div>
              <div>
                <label className="text-zinc-400 block mb-1">PIN Personal (4 dígitos)</label>
                <input
                  required
                  maxLength={4}
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#09090B] border border-[#272730] text-[#F3D06B] font-bold"
                />
              </div>
              <div>
                <label className="text-zinc-400 block mb-1">Espacio de Entrenamiento</label>
                <select
                  value={newEnv}
                  onChange={(e) => setNewEnv(e.target.value as ClientRecord["environment"])}
                  className="w-full px-3 py-2 rounded-xl bg-[#09090B] border border-[#272730] text-white"
                >
                  <option value="Gimnasio">Gimnasio</option>
                  <option value="Casa">Casa</option>
                  <option value="Parque">Parque / Calistenia</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="text-zinc-400 block mb-1">Objetivo Principal</label>
                <input
                  value={newGoal}
                  onChange={(e) => setNewGoal(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#09090B] border border-[#272730] text-white"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowNewForm(false)}
                className="px-4 py-2 rounded-xl bg-[#09090B] border border-[#272730] text-xs text-zinc-400 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl gold-gradient text-black font-bold text-xs cursor-pointer"
              >
                Crear Alumno + Generar Link
              </button>
            </div>
          </form>
        )}

        {/* Contenido en 2 columnas (Lista + Editor) */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          {/* Lista de Alumnos */}
          <div className="md:col-span-4 space-y-2">
            {state?.clients.map((cli) => (
              <button
                key={cli.id}
                onClick={() => setSelectedId(cli.id)}
                className={`w-full text-left p-3.5 rounded-2xl border transition cursor-pointer ${
                  selectedId === cli.id
                    ? "bg-[#D4AF37]/12 border-[#D4AF37]"
                    : "bg-[#131317] border-[#272730] hover:border-[#D4AF37]/50"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-white">{cli.fullName}</span>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                      cli.isActive
                        ? "bg-emerald-500/15 text-emerald-400"
                        : "bg-red-500/15 text-red-400"
                    }`}
                  >
                    {cli.isActive ? "Activo" : "Pausado"}
                  </span>
                </div>
                <div className="text-[11px] text-zinc-400 mt-1">
                  PIN: <b className="text-[#F3D06B]">{cli.pin}</b> · {cli.environment}
                </div>
              </button>
            ))}
          </div>

          {/* Ficha Editable del Alumno */}
          {selectedClient && (
            <div className="md:col-span-8 space-y-4">
              {/* Bloque 1: Datos y Control de Acceso */}
              <div className="bg-[#131317] border border-[#272730] rounded-2xl p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#272730]">
                  <h2 className="text-sm font-bold text-white">
                    Ficha de {selectedClient.fullName}
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => copyInvite(selectedClient)}
                      className="px-3 py-1.5 rounded-xl bg-[#09090B] border border-[#D4AF37]/40 text-xs text-[#F3D06B] font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      {copiedId === selectedClient.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" /> Copiado
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" /> Copiar Link + PIN
                        </>
                      )}
                    </button>

                    <button
                      onClick={() => updateSelectedField("isActive", !selectedClient.isActive)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1 cursor-pointer border ${
                        selectedClient.isActive
                          ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-300"
                          : "bg-red-500/10 border-red-500/40 text-red-300"
                      }`}
                    >
                      {selectedClient.isActive ? (
                        <>
                          <UserCheck className="w-3.5 h-3.5" /> Activo
                        </>
                      ) : (
                        <>
                          <UserX className="w-3.5 h-3.5" /> Pausado
                        </>
                      )}
                    </button>

                    <button
                      onClick={() => deleteClient(selectedClient.id)}
                      className="p-1.5 rounded-xl bg-[#09090B] border border-red-500/30 text-red-400 cursor-pointer"
                      title="Eliminar alumno"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <label className="text-zinc-400 block mb-1">Nombre</label>
                    <input
                      value={selectedClient.fullName}
                      onChange={(e) => updateSelectedField("fullName", e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#09090B] border border-[#272730] text-white"
                    />
                  </div>
                  <div>
                    <label className="text-zinc-400 block mb-1">WhatsApp</label>
                    <input
                      value={selectedClient.phone}
                      onChange={(e) => updateSelectedField("phone", e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#09090B] border border-[#272730] text-white"
                    />
                  </div>
                  <div>
                    <label className="text-zinc-400 block mb-1">PIN Personal (4 dígitos)</label>
                    <input
                      maxLength={4}
                      value={selectedClient.pin}
                      onChange={(e) => updateSelectedField("pin", e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#09090B] border border-[#272730] text-[#F3D06B] font-bold"
                    />
                  </div>
                  <div>
                    <label className="text-zinc-400 block mb-1">Espacio</label>
                    <select
                      value={selectedClient.environment}
                      onChange={(e) =>
                        updateSelectedField("environment", e.target.value as ClientRecord["environment"])
                      }
                      className="w-full px-3 py-2 rounded-xl bg-[#09090B] border border-[#272730] text-white"
                    >
                      <option value="Gimnasio">Gimnasio</option>
                      <option value="Casa">Casa</option>
                      <option value="Parque">Parque / Calistenia</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-zinc-400 block mb-1">Objetivo</label>
                    <input
                      value={selectedClient.goal}
                      onChange={(e) => updateSelectedField("goal", e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#09090B] border border-[#272730] text-white"
                    />
                  </div>
                  <div>
                    <label className="text-zinc-400 block mb-1">Próxima Evaluación</label>
                    <input
                      value={selectedClient.nextAssessmentDate}
                      onChange={(e) => updateSelectedField("nextAssessmentDate", e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#09090B] border border-[#272730] text-white"
                    />
                  </div>
                </div>

                <div className="text-xs">
                  <label className="text-zinc-400 block mb-1">Notas PAR-Q+ / Lesiones</label>
                  <input
                    value={selectedClient.parqNotes}
                    onChange={(e) => updateSelectedField("parqNotes", e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#09090B] border border-[#272730] text-white"
                  />
                </div>
              </div>

              {/* Bloque 2: Cargar Evaluación Mensual (Medidas, Tests y Fotos) */}
              <form
                onSubmit={handleAddMetric}
                className="bg-[#131317] border border-[#D4AF37]/30 rounded-2xl p-4 space-y-3"
              >
                <h3 className="text-sm font-bold text-[#F3D06B] flex items-center gap-1.5">
                  <Plus className="w-4 h-4" /> Cargar Evaluación del Mes (Medidas, Tests y Fotos)
                </h3>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-xs">
                  <div className="col-span-2 sm:col-span-1">
                    <label className="text-zinc-400 block mb-1">Mes</label>
                    <input
                      required
                      value={mLabel}
                      onChange={(e) => setMLabel(e.target.value)}
                      className="w-full px-2.5 py-2 rounded-xl bg-[#09090B] border border-[#272730] text-white"
                    />
                  </div>
                  <div>
                    <label className="text-zinc-400 block mb-1">Peso (kg)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={mWeight}
                      onChange={(e) => setMWeight(e.target.value)}
                      className="w-full px-2.5 py-2 rounded-xl bg-[#09090B] border border-[#272730] text-white"
                    />
                  </div>
                  <div>
                    <label className="text-zinc-400 block mb-1">Talla (m)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={mHeight}
                      onChange={(e) => setMHeight(e.target.value)}
                      className="w-full px-2.5 py-2 rounded-xl bg-[#09090B] border border-[#272730] text-white"
                    />
                  </div>
                  <div>
                    <label className="text-zinc-400 block mb-1">% Grasa</label>
                    <input
                      type="number"
                      step="0.1"
                      value={mFat}
                      onChange={(e) => setMFat(e.target.value)}
                      className="w-full px-2.5 py-2 rounded-xl bg-[#09090B] border border-[#272730] text-white"
                    />
                  </div>
                  <div>
                    <label className="text-zinc-400 block mb-1">% Músculo</label>
                    <input
                      type="number"
                      step="0.1"
                      value={mMuscle}
                      onChange={(e) => setMMuscle(e.target.value)}
                      className="w-full px-2.5 py-2 rounded-xl bg-[#09090B] border border-[#272730] text-white"
                    />
                  </div>
                </div>

                {/* Tests Genéricos */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                  <input
                    value={mTest1Name}
                    onChange={(e) => setMTest1Name(e.target.value)}
                    placeholder="Test 1"
                    className="px-2.5 py-2 rounded-xl bg-[#09090B] border border-[#272730] text-zinc-300"
                  />
                  <input
                    value={mTest1Val}
                    onChange={(e) => setMTest1Val(e.target.value)}
                    placeholder="Resultado 1"
                    className="px-2.5 py-2 rounded-xl bg-[#09090B] border border-[#272730] text-white"
                  />
                  <input
                    value={mTest2Name}
                    onChange={(e) => setMTest2Name(e.target.value)}
                    placeholder="Test 2"
                    className="px-2.5 py-2 rounded-xl bg-[#09090B] border border-[#272730] text-zinc-300"
                  />
                  <input
                    value={mTest2Val}
                    onChange={(e) => setMTest2Val(e.target.value)}
                    placeholder="Resultado 2"
                    className="px-2.5 py-2 rounded-xl bg-[#09090B] border border-[#272730] text-white"
                  />
                </div>

                {/* Fotos de control */}
                <div className="grid grid-cols-3 gap-2 text-xs">
                  {(
                    [
                      { k: "front", label: "Foto Frente" },
                      { k: "side", label: "Foto Perfil" },
                      { k: "back", label: "Foto Espalda" },
                    ] as const
                  ).map((p) => (
                    <label
                      key={p.k}
                      className="bg-[#09090B] border border-dashed border-[#D4AF37]/40 rounded-xl p-2.5 flex flex-col items-center justify-center gap-1 cursor-pointer hover:border-[#D4AF37]"
                    >
                      {mPhotos[p.k] ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={mPhotos[p.k]}
                          alt={p.label}
                          className="w-full h-16 object-cover rounded-lg"
                        />
                      ) : (
                        <Upload className="w-4 h-4 text-[#D4AF37]" />
                      )}
                      <span className="text-[11px] text-zinc-300">{p.label}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          if (!f) return;
                          const url = await compressImage(f);
                          setMPhotos((prev) => ({ ...prev, [p.k]: url }));
                        }}
                      />
                    </label>
                  ))}
                </div>

                <input
                  value={mNotes}
                  onChange={(e) => setMNotes(e.target.value)}
                  placeholder="Observación técnica del mes..."
                  className="w-full px-3 py-2 rounded-xl bg-[#09090B] border border-[#272730] text-xs text-white"
                />

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl gold-gradient text-black font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Guardar Evaluación del Mes</span>
                </button>
              </form>

              {/* Historial cargado */}
              <div className="bg-[#131317] border border-[#272730] rounded-2xl p-4 space-y-2">
                <h3 className="text-xs uppercase tracking-wider text-zinc-400 font-semibold">
                  Meses Cargados ({selectedClient.monthlyMetrics.length})
                </h3>
                {selectedClient.monthlyMetrics.map((m) => (
                  <div
                    key={m.id}
                    className="bg-[#09090B] border border-[#272730] rounded-xl px-3 py-2 flex items-center justify-between text-xs"
                  >
                    <div>
                      <span className="font-bold text-[#F3D06B]">{m.label}</span>
                      <span className="text-zinc-400 ml-2">
                        {m.weightKg} kg · {m.bodyFatPct}% grasa · {m.musclePct}% músculo
                      </span>
                    </div>
                    <button
                      onClick={() => deleteMetric(m.id)}
                      className="text-red-400 hover:text-red-300 p-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}