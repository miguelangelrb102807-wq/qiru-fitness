export type MuscleGroup =
  | "Calentamiento"
  | "Pecho"
  | "Espalda"
  | "Hombros"
  | "Manguito Rotador"
  | "Bíceps"
  | "Tríceps"
  | "Cuádriceps"
  | "Isquiotibiales"
  | "Glúteos"
  | "Aductores"
  | "Pantorrillas"
  | "Zona Media / Core"
  | "Yoga / Movilidad";

export const MUSCLE_CATALOG: { key: MuscleGroup; subtitle: string; joint: string }[] = [
  { key: "Calentamiento", subtitle: "Preparación del cuerpo", joint: "Multarticular" },
  { key: "Pecho", subtitle: "Pectoral", joint: "Art. Hombro" },
  { key: "Espalda", subtitle: "Dorsal y espalda alta", joint: "Hombro y escápulas" },
  { key: "Hombros", subtitle: "Anterior, medio y posterior", joint: "Art. Hombro" },
  { key: "Manguito Rotador", subtitle: "Estabilizadores profundos", joint: "Art. Hombro" },
  { key: "Bíceps", subtitle: "Parte delantera del brazo", joint: "Art. Codo" },
  { key: "Tríceps", subtitle: "Parte trasera del brazo", joint: "Art. Codo" },
  { key: "Cuádriceps", subtitle: "Parte delantera del muslo", joint: "Art. Rodilla" },
  { key: "Isquiotibiales", subtitle: "Parte trasera del muslo", joint: "Rodilla y cadera" },
  { key: "Glúteos", subtitle: "Extensión y abducción", joint: "Art. Cadera" },
  { key: "Aductores", subtitle: "Parte interna del muslo", joint: "Art. Cadera" },
  { key: "Pantorrillas", subtitle: "Gemelos y sóleo", joint: "Art. Tobillo" },
  { key: "Zona Media / Core", subtitle: "Abdomen, oblicuos y lumbar", joint: "Columna / Tronco" },
  { key: "Yoga / Movilidad", subtitle: "Flexibilidad y control", joint: "Cuerpo completo" },
];

export interface DiplomaItem {
  id: string;
  title: string;
  institution: string;
  year: string;
  imageUrl: string;
}

export interface CoachProfile {
  fullName: string;
  registrationType: string;
  registrationNumber: string;
  academicStatus: string;
  bio: string;
  whatIDo: string;
  diplomas: DiplomaItem[];
  legalAcceptanceText: string;
  legalTerms: string;
  privacyPolicy: string;
  parqText: string;
}

export interface Exercise {
  id: string;
  name: string;
  muscleGroup: MuscleGroup;
  environment: "Gimnasio" | "Casa" | "Parque";
  materials: string;
  pattern: string;
  cues: string;
  errors: string;
  shortVideoUrl: string;
  longVideoUrl: string;
}

export interface SetLog {
  weightKg: string;
  reps: string;
  rpe: string;
  done: boolean;
}

export interface WorkoutExercise {
  slotId: string;
  exerciseId: string;
  sets: number;
  repsTarget: string;
  restSeconds: number;
  tempo: string;
  lastWeekRef: string;
  coachNote: string;
  logs: SetLog[];
}

export interface WorkoutDay {
  id: string;
  dayLabel: string;
  title: string;
  environment: string;
  durationMin: number;
  exercises: WorkoutExercise[];
}

export interface MonthlyMetric {
  id: string;
  label: string;
  weightKg: number;
  heightM: number;
  bodyFatPct: number;
  musclePct: number;
  tests: { name: string; result: string }[];
  photos: { front: string; side: string; back: string };
  notes: string;
}

export interface ClientRecord {
  id: string;
  fullName: string;
  phone: string;
  accessCode: string;
  pin: string;
  environment: "Gimnasio" | "Casa" | "Parque";
  goal: string;
  streakDays: number;
  nextAssessmentDate: string;
  parqNotes: string;
  legalAcceptedAt: string | null;
  isActive: boolean;
  workouts: WorkoutDay[];
  monthlyMetrics: MonthlyMetric[];
}

export interface QiruState {
  coach: CoachProfile;
  exercises: Exercise[];
  workoutTemplates: WorkoutDay[];
  clients: ClientRecord[];
}

const DEFAULT_EXERCISES: Exercise[] = [
  {
    id: "ex10",
    name: "Gato-Camello + Círculos Articulares",
    muscleGroup: "Calentamiento",
    environment: "Casa",
    materials: "Peso corporal / Colchoneta",
    pattern: "calentamiento",
    cues: "Movimientos amplios y fluidos respirando profundo para lubricar articulaciones.",
    errors: "Hacer movimientos bruscos sin control.",
    shortVideoUrl: "",
    longVideoUrl: "",
  },
  {
    id: "ex1",
    name: "Press de Banca Plano con Barra",
    muscleGroup: "Pecho",
    environment: "Gimnasio",
    materials: "Barra y banco plano",
    pattern: "empuje_horizontal",
    cues: "Escápulas retraídas, pies firmes en el suelo y descenso controlado hacia el esternón.",
    errors: "Abrir codos a 90° o rebotar la barra en el pecho.",
    shortVideoUrl: "",
    longVideoUrl: "",
  },
  {
    id: "ex2",
    name: "Flexiones (Push-Ups) Controladas",
    muscleGroup: "Pecho",
    environment: "Casa",
    materials: "Peso corporal",
    pattern: "empuje_horizontal",
    cues: "Cuerpo en bloque recto, codos a 45° respecto al torso.",
    errors: "Dejar caer la cadera o adelantar la cabeza.",
    shortVideoUrl: "",
    longVideoUrl: "",
  },
  {
    id: "ex3",
    name: "Fondos en Paralelas",
    muscleGroup: "Tríceps",
    environment: "Parque",
    materials: "Barras paralelas",
    pattern: "empuje_horizontal",
    cues: "Hombros lejos de las orejas, controla la bajada hasta 90° en codos.",
    errors: "Encoger los hombros hacia el cuello.",
    shortVideoUrl: "",
    longVideoUrl: "",
  },
  {
    id: "ex5",
    name: "Dominadas Pronas",
    muscleGroup: "Espalda",
    environment: "Parque",
    materials: "Barra fija",
    pattern: "traccion_vertical",
    cues: "Inicia deprimiendo escápulas y lleva el pecho hacia la barra.",
    errors: "Balancear las piernas para subir con impulso.",
    shortVideoUrl: "",
    longVideoUrl: "",
  },
  {
    id: "ex4",
    name: "Press Militar con Mancuernas",
    muscleGroup: "Hombros",
    environment: "Gimnasio",
    materials: "Mancuernas y banco",
    pattern: "empuje_vertical",
    cues: "Abdomen firme para no arquear la espalda baja y empuje vertical controlado.",
    errors: "Hiperextender la zona lumbar.",
    shortVideoUrl: "",
    longVideoUrl: "",
  },
  {
    id: "ex11",
    name: "Rotación Externa de Hombro",
    muscleGroup: "Manguito Rotador",
    environment: "Casa",
    materials: "Banda elástica",
    pattern: "manguito",
    cues: "Codo pegado al costado a 90°, rota el antebrazo hacia afuera con poco peso y control.",
    errors: "Despegar el codo del torso o girar el tronco.",
    shortVideoUrl: "",
    longVideoUrl: "",
  },
  {
    id: "ex12",
    name: "Curl de Bíceps con Mancuernas",
    muscleGroup: "Bíceps",
    environment: "Gimnasio",
    materials: "Mancuernas",
    pattern: "flexion_codo",
    cues: "Codos fijos a los costados, sube sin balancear la espalda.",
    errors: "Mover los hombros hacia adelante para ayudar a subir.",
    shortVideoUrl: "",
    longVideoUrl: "",
  },
  {
    id: "ex6",
    name: "Sentadilla Profunda con Barra",
    muscleGroup: "Cuádriceps",
    environment: "Gimnasio",
    materials: "Barra y rack",
    pattern: "rodilla",
    cues: "Rodillas siguen la línea de la punta de los pies, talones firmes en el piso.",
    errors: "Meter rodillas hacia adentro al subir.",
    shortVideoUrl: "",
    longVideoUrl: "",
  },
  {
    id: "ex7",
    name: "Sentadilla Búlgara",
    muscleGroup: "Glúteos",
    environment: "Casa",
    materials: "Silla o banco + mancuernas (opcional)",
    pattern: "rodilla",
    cues: "Desciende verticalmente manteniendo el 80% del apoyo en la pierna delantera.",
    errors: "Empujar demasiado con el pie trasero.",
    shortVideoUrl: "",
    longVideoUrl: "",
  },
  {
    id: "ex13",
    name: "Peso Muerto Rumano",
    muscleGroup: "Isquiotibiales",
    environment: "Gimnasio",
    materials: "Barra o mancuernas",
    pattern: "bisagra_cadera",
    cues: "Lleva la cadera hacia atrás rozando los muslos con la carga y espalda neutra.",
    errors: "Redondear la espalda baja al bajar.",
    shortVideoUrl: "",
    longVideoUrl: "",
  },
  {
    id: "ex14",
    name: "Sentadilla Sumo con Mancuerna",
    muscleGroup: "Aductores",
    environment: "Casa",
    materials: "Mancuerna o peso corporal",
    pattern: "cadera_aductor",
    cues: "Pies abiertos con puntas hacia afuera, rodillas siguen dirección de los dedos.",
    errors: "Dejar caer el torso demasiado adelante.",
    shortVideoUrl: "",
    longVideoUrl: "",
  },
  {
    id: "ex15",
    name: "Elevación de Talones de Pie",
    muscleGroup: "Pantorrillas",
    environment: "Casa",
    materials: "Escalón + peso corporal o mancuerna",
    pattern: "tobillo",
    cues: "Pausa de 1 segundo abajo estirando y 1 segundo arriba en punta máxima.",
    errors: "Rebotar rápido sin control del rango.",
    shortVideoUrl: "",
    longVideoUrl: "",
  },
  {
    id: "ex8",
    name: "Plancha Isométrica RKC",
    muscleGroup: "Zona Media / Core",
    environment: "Casa",
    materials: "Colchoneta / Peso corporal",
    pattern: "core",
    cues: "Tensa glúteos y abdomen empujando el piso con los antebrazos.",
    errors: "Hundir la zona lumbar o subir demasiado la cadera.",
    shortVideoUrl: "",
    longVideoUrl: "",
  },
  {
    id: "ex9",
    name: "Perro Boca Abajo y Postura del Niño",
    muscleGroup: "Yoga / Movilidad",
    environment: "Casa",
    materials: "Tapete o colchoneta",
    pattern: "movilidad",
    cues: "Respiración nasal lenta, alarga la columna empujando el tapete con las manos.",
    errors: "Contener la respiración o forzar el cuello.",
    shortVideoUrl: "",
    longVideoUrl: "",
  },
];

const TEMPLATE_WORKOUTS: WorkoutDay[] = [
  {
    id: "tpl-gym-1",
    dayLabel: "Día 1 · Lunes",
    title: "Empuje & Fuerza",
    environment: "Gimnasio",
    durationMin: 50,
    exercises: [
      {
        slotId: "s1",
        exerciseId: "ex1",
        sets: 4,
        repsTarget: "8-10",
        restSeconds: 90,
        tempo: "2-1-1-0",
        lastWeekRef: "60 kg × 10",
        coachNote: "Si completas 10 reps sólidas en todas las series, sube 2.5 kg la próxima semana.",
        logs: [
          { weightKg: "60", reps: "10", rpe: "8", done: false },
          { weightKg: "60", reps: "9", rpe: "8.5", done: false },
          { weightKg: "", reps: "", rpe: "", done: false },
          { weightKg: "", reps: "", rpe: "", done: false },
        ],
      },
      {
        slotId: "s2",
        exerciseId: "ex4",
        sets: 3,
        repsTarget: "10-12",
        restSeconds: 75,
        tempo: "2-0-1-0",
        lastWeekRef: "16 kg × 11",
        coachNote: "Controla la bajada hasta la altura de las orejas.",
        logs: [
          { weightKg: "16", reps: "12", rpe: "8", done: false },
          { weightKg: "", reps: "", rpe: "", done: false },
          { weightKg: "", reps: "", rpe: "", done: false },
        ],
      },
      {
        slotId: "s3",
        exerciseId: "ex5",
        sets: 3,
        repsTarget: "6-8",
        restSeconds: 90,
        tempo: "2-1-1-0",
        lastWeekRef: "Peso corporal × 8",
        coachNote: "Pausa de 1 segundo arriba en cada repetición.",
        logs: [
          { weightKg: "0", reps: "8", rpe: "8.5", done: false },
          { weightKg: "", reps: "", rpe: "", done: false },
          { weightKg: "", reps: "", rpe: "", done: false },
        ],
      },
      {
        slotId: "s4",
        exerciseId: "ex8",
        sets: 3,
        repsTarget: "40 seg",
        restSeconds: 45,
        tempo: "Isométrico",
        lastWeekRef: "40 seg",
        coachNote: "Respiración corta manteniendo tensión abdominal.",
        logs: [
          { weightKg: "0", reps: "40", rpe: "8", done: false },
          { weightKg: "", reps: "", rpe: "", done: false },
          { weightKg: "", reps: "", rpe: "", done: false },
        ],
      },
    ],
  },
  {
    id: "tpl-gym-2",
    dayLabel: "Día 2 · Miércoles",
    title: "Tren Inferior (Dominante Rodilla)",
    environment: "Gimnasio",
    durationMin: 55,
    exercises: [
      {
        slotId: "s5",
        exerciseId: "ex6",
        sets: 4,
        repsTarget: "6-8",
        restSeconds: 120,
        tempo: "3-1-1-0",
        lastWeekRef: "85 kg × 8",
        coachNote: "Profundidad completa rompiendo el paralelo.",
        logs: [
          { weightKg: "85", reps: "8", rpe: "8.5", done: false },
          { weightKg: "", reps: "", rpe: "", done: false },
          { weightKg: "", reps: "", rpe: "", done: false },
          { weightKg: "", reps: "", rpe: "", done: false },
        ],
      },
      {
        slotId: "s6",
        exerciseId: "ex7",
        sets: 3,
        repsTarget: "10 c/u",
        restSeconds: 75,
        tempo: "2-1-1-0",
        lastWeekRef: "14 kg × 10",
        coachNote: "Usa apoyo de mano solo para equilibrio si hace falta.",
        logs: [
          { weightKg: "14", reps: "10", rpe: "8", done: false },
          { weightKg: "", reps: "", rpe: "", done: false },
          { weightKg: "", reps: "", rpe: "", done: false },
        ],
      },
    ],
  },
];

const DEFAULT_STATE: QiruState = {
  coach: {
    fullName: "Tu Nombre Completo",
    registrationType: "Registro Provisional COCED",
    registrationNumber: "REG-PROV-XXXXX",
    academicStatus: "Estudiante activo de Profesional en Deporte",
    bio: "Entrenador deportivo en formación profesional enfocado en llevar la ciencia del ejercicio y la biomecánica a procesos reales, medibles y seguros para cada persona.",
    whatIDo:
      "Diseño planificaciones personalizadas adaptadas al entorno de cada alumno (gimnasio, casa o parque de calistenia), con seguimiento mensual antropométrico, análisis de cargas y corrección técnica por video.",
    diplomas: [
      {
        id: "dip-1",
        title: "Acreditación / Registro Provisional COCED",
        institution: "Colegio Colombiano de Entrenamiento Deportivo",
        year: "2026",
        imageUrl: "",
      },
      {
        id: "dip-2",
        title: "Certificación en Entrenamiento de Fuerza y Acondicionamiento",
        institution: "Institución Formadora",
        year: "2025",
        imageUrl: "",
      },
    ],
    legalAcceptanceText:
      "Al acceder y utilizar Qirú Fitness, declaras haber leído, comprendido y aceptado de manera libre, previa, expresa e informada la Política de Tratamiento de Datos Personales y Datos Sensibles conforme a la Ley 1581 de 2012 y el Decreto 1074 de 2015 de la República de Colombia, autorizando el almacenamiento privado de tus medidas antropométricas, fotografías de control mensual y registros de entrenamiento únicamente para el seguimiento de tu proceso deportivo. Asimismo, declaras estar apto físicamente para realizar actividad física (cuestionario PAR-Q+) y comprendes que este servicio corresponde exclusivamente a entrenamiento deportivo (Leyes 2210 de 2022 y 2521 de 2025), sin reemplazar valoraciones médicas, fisioterapéuticas ni nutricionales.",
    legalTerms:
      "El acceso a las rutinas, planes descargables y biblioteca técnica de Qirú Fitness es personal e intransferible. Queda prohibida la reproducción, distribución o comercialización total o parcial del contenido audiovisual.",
    privacyPolicy:
      "Tus datos sensibles (peso, talla, porcentajes corporales, condiciones de salud y fotografías de control) se almacenan de forma privada y confidencial. Puedes solicitar su actualización o eliminación definitiva en cualquier momento.",
    parqText:
      "Confirmo no presentar patologías cardíacas, dolores torácicos ni restricciones médicas no informadas que impidan la práctica segura del ejercicio físico, y me comprometo a reportar cualquier molestia al entrenador.",
  },
  exercises: DEFAULT_EXERCISES,
  workoutTemplates: TEMPLATE_WORKOUTS,
  clients: [
    {
      id: "cli-mateo",
      fullName: "Mateo Gómez",
      phone: "3001112233",
      accessCode: "mateo-8f2a",
      pin: "1234",
      environment: "Gimnasio",
      goal: "Hipertrofia y Fuerza",
      streakDays: 12,
      nextAssessmentDate: "30 de Octubre",
      parqNotes: "Sin restricciones médicas reportadas.",
      legalAcceptedAt: "2026-08-01",
      isActive: true,
      workouts: JSON.parse(JSON.stringify(TEMPLATE_WORKOUTS)),
      monthlyMetrics: [
        {
          id: "m-ago",
          label: "Agosto 2026",
          weightKg: 76.8,
          heightM: 1.75,
          bodyFatPct: 16.9,
          musclePct: 43.1,
          tests: [
            { name: "Sentadillas 1 min", result: "36 reps" },
            { name: "Plancha Máxima", result: "55 seg" },
            { name: "Flexiones Máximas", result: "22 reps" },
          ],
          photos: { front: "", side: "", back: "" },
          notes: "Inicio del proceso. Buena movilidad general.",
        },
        {
          id: "m-sep",
          label: "Septiembre 2026",
          weightKg: 75.6,
          heightM: 1.75,
          bodyFatPct: 16.0,
          musclePct: 43.6,
          tests: [
            { name: "Sentadillas 1 min", result: "41 reps" },
            { name: "Plancha Máxima", result: "1m 10s" },
            { name: "Flexiones Máximas", result: "26 reps" },
          ],
          photos: { front: "", side: "", back: "" },
          notes: "Mejora clara de estabilidad en sentadilla.",
        },
        {
          id: "m-oct",
          label: "Octubre 2026",
          weightKg: 74.2,
          heightM: 1.75,
          bodyFatPct: 14.8,
          musclePct: 44.5,
          tests: [
            { name: "Sentadillas 1 min", result: "47 reps" },
            { name: "Plancha Máxima", result: "1m 30s" },
            { name: "Flexiones Máximas", result: "31 reps" },
          ],
          photos: { front: "", side: "", back: "" },
          notes: "Excelente recomposición corporal y subida de cargas.",
        },
      ],
    },
    {
      id: "cli-sofia",
      fullName: "Sofía Ramírez",
      phone: "3004445566",
      accessCode: "sofia-4k9p",
      pin: "4821",
      environment: "Casa",
      goal: "Tonificación y Salud",
      streakDays: 8,
      nextAssessmentDate: "05 de Noviembre",
      parqNotes: "Molestia leve antigua en rodilla izquierda (evitar impactos altos).",
      legalAcceptedAt: "2026-09-05",
      isActive: true,
      workouts: [
        {
          id: "sof-1",
          dayLabel: "Día 1 · Lunes",
          title: "Cuerpo Completo en Casa",
          environment: "Casa",
          durationMin: 40,
          exercises: [
            {
              slotId: "ss1",
              exerciseId: "ex2",
              sets: 3,
              repsTarget: "10-12",
              restSeconds: 60,
              tempo: "2-1-1-0",
              lastWeekRef: "10 reps",
              coachNote: "Si cuesta mucho, apoya rodillas manteniendo bloque recto.",
              logs: [
                { weightKg: "0", reps: "10", rpe: "7.5", done: false },
                { weightKg: "", reps: "", rpe: "", done: false },
                { weightKg: "", reps: "", rpe: "", done: false },
              ],
            },
            {
              slotId: "ss2",
              exerciseId: "ex7",
              sets: 3,
              repsTarget: "10 c/u",
              restSeconds: 75,
              tempo: "2-1-1-0",
              lastWeekRef: "Sin peso × 10",
              coachNote: "Cuida alineación de rodilla izquierda.",
              logs: [
                { weightKg: "0", reps: "10", rpe: "7", done: false },
                { weightKg: "", reps: "", rpe: "", done: false },
                { weightKg: "", reps: "", rpe: "", done: false },
              ],
            },
            {
              slotId: "ss3",
              exerciseId: "ex8",
              sets: 3,
              repsTarget: "30 seg",
              restSeconds: 45,
              tempo: "Isométrico",
              lastWeekRef: "30 seg",
              coachNote: "Respira continuo.",
              logs: [
                { weightKg: "0", reps: "30", rpe: "7", done: false },
                { weightKg: "", reps: "", rpe: "", done: false },
                { weightKg: "", reps: "", rpe: "", done: false },
              ],
            },
          ],
        },
      ],
      monthlyMetrics: [
        {
          id: "ms-sep",
          label: "Septiembre 2026",
          weightKg: 62.4,
          heightM: 1.63,
          bodyFatPct: 24.5,
          musclePct: 36.2,
          tests: [
            { name: "Sentadillas 1 min", result: "30 reps" },
            { name: "Plancha Máxima", result: "40 seg" },
          ],
          photos: { front: "", side: "", back: "" },
          notes: "Inicio en casa con mancuernas livianas.",
        },
        {
          id: "ms-oct",
          label: "Octubre 2026",
          weightKg: 61.5,
          heightM: 1.63,
          bodyFatPct: 23.4,
          musclePct: 37.0,
          tests: [
            { name: "Sentadillas 1 min", result: "35 reps" },
            { name: "Plancha Máxima", result: "55 seg" },
          ],
          photos: { front: "", side: "", back: "" },
          notes: "Cero dolor en rodilla y mejor control postural.",
        },
      ],
    },
  ],
};

const STORAGE_KEY = "qiru_fitness_state_v5";
const SESSION_CLIENT_KEY = "qiru_remembered_client_id";
const CLOUD_TS_KEY = "qiru_cloud_updated_at";

export function loadQiruState(): QiruState {
  if (typeof window === "undefined") return DEFAULT_STATE;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    return JSON.parse(raw) as QiruState;
  } catch {
    return DEFAULT_STATE;
  }
}

export function saveQiruState(state: QiruState): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    fetch("/api/cloud", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ state }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.updated_at) {
          localStorage.setItem(CLOUD_TS_KEY, data.updated_at);
        }
      })
      .catch(() => {});
  } catch {
    // ignore storage errors
  }
}

export function applyCloudState(state: QiruState, updatedAt: string): boolean {
  if (typeof window === "undefined") return false;
  try {
    const currentTs = localStorage.getItem(CLOUD_TS_KEY);
    if (currentTs === updatedAt) return false;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    localStorage.setItem(CLOUD_TS_KEY, updatedAt);
    return true;
  } catch {
    return false;
  }
}

export function hasLocalQiruData(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return localStorage.getItem(STORAGE_KEY) !== null;
  } catch {
    return false;
  }
}

export function getRememberedClientId(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem(SESSION_CLIENT_KEY);
  } catch {
    return null;
  }
}

export function setRememberedClientId(clientId: string | null): void {
  if (typeof window === "undefined") return;
  try {
    if (clientId) localStorage.setItem(SESSION_CLIENT_KEY, clientId);
    else localStorage.removeItem(SESSION_CLIENT_KEY);
  } catch {
    // ignore
  }
}

export function getActiveClient(state: QiruState): ClientRecord {
  const rememberedId = getRememberedClientId();
  if (rememberedId) {
    const found = state.clients.find((c) => c.id === rememberedId);
    if (found) return found;
  }
  return state.clients[0];
}

export function findClientByToken(state: QiruState, token: string): ClientRecord | undefined {
  return state.clients.find((c) => c.accessCode === token.trim());
}

export function findClientByPhone(state: QiruState, phone: string): ClientRecord | undefined {
  const clean = phone.replace(/\s+/g, "");
  return state.clients.find((c) => c.phone.replace(/\s+/g, "") === clean);
}