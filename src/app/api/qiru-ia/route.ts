import { NextResponse } from "next/server";

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";

export async function POST(req: Request) {
  try {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "Falta configurar GROQ_API_KEY en .env.local y reiniciar el servidor." },
        { status: 500 }
      );
    }

    const body = await req.json();
    const mode = body.mode as "chat" | "generate_plan";

    if (mode === "chat") {
      const { question, contextSummary } = body as {
        question: string;
        contextSummary?: string;
      };

      const systemPrompt = `Eres el Asistente Técnico de Qirú Fitness (Colombia), supervisado por el entrenador deportivo.
REGLAS ESTRICTAS DE SEGURIDAD Y ALCANCE:
1. Responde únicamente sobre entrenamiento deportivo, técnica de ejercicios, RPE/RIR, Tempo, descansos y variantes de equipamiento.
2. PROHIBIDO diagnosticar lesiones, recetar medicamentos, suplementos farmacológicos o prescribir dietas clínicas.
3. Si el usuario reporta dolor agudo, pinchazo, mareo o lesión, indícale detener el ejercicio de inmediato y avisar a su entrenador o consultar a un médico/fisioterapeuta.
4. Responde en español claro, amable, directo y conciso (máximo 130 palabras).
Contexto anonimizado del entrenamiento: ${contextSummary || "Sin contexto adicional."}`;

      const groqRes = await fetch(GROQ_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "openai/gpt-oss-20b",
          temperature: 0.4,
          reasoning_effort: "low",
          max_completion_tokens: 700,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: question },
          ],
        }),
      });

      if (!groqRes.ok) {
        const errText = await groqRes.text();
        return NextResponse.json(
          {
            error:
              groqRes.status === 429
                ? "Límite de consultas gratuitas alcanzado temporalmente. Intenta en unos segundos."
                : errText,
          },
          { status: groqRes.status }
        );
      }

      const data = await groqRes.json();
      const answer = data.choices?.[0]?.message?.content || "No pude generar respuesta.";
      return NextResponse.json({ answer });
    }

    if (mode === "generate_plan") {
      const { prompt, availableExercises } = body as {
        prompt: string;
        availableExercises: { id: string; name: string; muscleGroup: string; environment: string }[];
      };

      const systemPrompt = `Eres un planificador experto en entrenamiento deportivo para Qirú Fitness.
Analiza la solicitud o documento del entrenador y devuelve ÚNICAMENTE un JSON válido con esta estructura exacta:
{
  "sessions": [
    {
      "dayLabel": "Sesión 1 · Martes",
      "title": "Tren Inferior + Core",
      "durationMin": 50,
      "exercises": [
        {
          "existingExerciseId": "",
          "newExerciseName": "Sentadilla con excéntrica lenta",
          "muscleGroup": "Cuádriceps",
          "environment": "Casa",
          "materials": "Peso corporal",
          "sets": 3,
          "repsTarget": "12",
          "restSeconds": 60,
          "tempo": "RIR 3 → 2",
          "coachNote": "BW (4 semanas) — Bajada en 3 seg."
        }
      ]
    }
  ]
}

REGLAS:
- Incluye TODAS las sesiones y TODOS los ejercicios del documento (sin omitir ninguno).
- "muscleGroup" debe ser uno de estos exactamente: "Calentamiento", "Pecho", "Espalda", "Hombros", "Manguito Rotador", "Bíceps", "Tríceps", "Cuádriceps", "Isquiotibiales", "Glúteos", "Aductores", "Pantorrillas", "Zona Media / Core", "Yoga / Movilidad".
- "environment" debe ser "Gimnasio", "Casa" o "Parque".
- "restSeconds" debe ser un número entero en segundos (ej. 1 min = 60, 1:30 min = 90, 45 seg = 45).
- Si el ejercicio coincide exactamente con uno de la biblioteca abajo, pon su "existingExerciseId"; si no, deja "existingExerciseId": "" y pon "newExerciseName".

Biblioteca existente:
${JSON.stringify(availableExercises)}`;

      const groqRes = await fetch(GROQ_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "openai/gpt-oss-120b",
          temperature: 0.2,
          reasoning_effort: "low",
          max_completion_tokens: 6000,
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: prompt },
          ],
        }),
      });

      if (!groqRes.ok) {
        const errText = await groqRes.text();
        return NextResponse.json(
          {
            error:
              groqRes.status === 429
                ? "Límite de Groq alcanzado temporalmente. Intenta en un minuto."
                : errText,
          },
          { status: groqRes.status }
        );
      }

      const data = await groqRes.json();
      const raw = data.choices?.[0]?.message?.content || "{}";
      const start = raw.indexOf("{");
      const end = raw.lastIndexOf("}");
      const jsonStr = start !== -1 && end !== -1 ? raw.slice(start, end + 1) : raw;
      const parsed = JSON.parse(jsonStr);

      if (!Array.isArray(parsed.sessions) || parsed.sessions.length === 0) {
        return NextResponse.json(
          { error: "La IA no encontró sesiones en el texto. Revisa que el PDF tenga las tablas visibles." },
          { status: 422 }
        );
      }

      return NextResponse.json(parsed);
    }

    return NextResponse.json({ error: "Modo inválido" }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Error conectando con Groq IA" },
      { status: 500 }
    );
  }
}