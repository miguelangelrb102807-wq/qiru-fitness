import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

function cleanEnv(val: string | undefined, keyName: string) {
  let v = (val || "").trim().replace(/^["']|["']$/g, "");
  if (v.toUpperCase().startsWith(keyName.toUpperCase() + "=")) {
    v = v.slice(keyName.length + 1).trim().replace(/^["']|["']$/g, "");
  }
  return v;
}

function getSupabaseServer() {
  const url = cleanEnv(process.env.SUPABASE_URL, "SUPABASE_URL");
  const key = cleanEnv(process.env.SUPABASE_SECRET_KEY, "SUPABASE_SECRET_KEY");
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function GET() {
  try {
    const supabase = getSupabaseServer();
    if (!supabase) {
      return NextResponse.json({ empty: true, reason: "missing_env" });
    }

    const { data, error } = await supabase
      .from("qiru_cloud")
      .select("data, updated_at")
      .eq("id", "main")
      .maybeSingle();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    if (!data) {
      return NextResponse.json({ empty: true });
    }

    return NextResponse.json({
      empty: false,
      state: data.data,
      updated_at: data.updated_at,
    });
  } catch (err) {
    const rawUrl = (process.env.SUPABASE_URL || "").trim();
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Error leyendo Supabase",
        debugUrlStart: rawUrl.slice(0, 22),
        debugUrlLength: rawUrl.length,
      },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const supabase = getSupabaseServer();
    if (!supabase) {
      return NextResponse.json(
        { error: "Faltan SUPABASE_URL o SUPABASE_SECRET_KEY en variables." },
        { status: 500 }
      );
    }

    const body = await req.json();
    const state = body?.state;
    if (!state) {
      return NextResponse.json({ error: "Falta el objeto state." }, { status: 400 });
    }

    const now = new Date().toISOString();
    const { error } = await supabase
      .from("qiru_cloud")
      .upsert({ id: "main", data: state, updated_at: now }, { onConflict: "id" });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true, updated_at: now });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Error guardando en Supabase" },
      { status: 500 }
    );
  }
}