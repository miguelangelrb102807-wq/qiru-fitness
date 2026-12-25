import { NextResponse } from "next/server";
import { extractText, getDocumentProxy } from "unpdf";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No se recibió ningún archivo." }, { status: 400 });
    }

    const fileName = file.name.toLowerCase();

    if (fileName.endsWith(".pdf")) {
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await getDocumentProxy(new Uint8Array(arrayBuffer));
      const { text } = await extractText(pdf, { mergePages: true });
      const cleanText = Array.isArray(text) ? text.join("\n") : String(text || "");

      if (!cleanText.trim()) {
        return NextResponse.json(
          { error: "El PDF no tiene texto seleccionable (parece una imagen escaneada)." },
          { status: 400 }
        );
      }

      return NextResponse.json({ text: cleanText });
    }

    if (fileName.endsWith(".txt") || fileName.endsWith(".csv") || fileName.endsWith(".md")) {
      const text = await file.text();
      return NextResponse.json({ text });
    }

    return NextResponse.json(
      { error: "Por ahora sube un archivo .PDF o .TXT." },
      { status: 400 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Error leyendo el archivo." },
      { status: 500 }
    );
  }
}