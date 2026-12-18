import { NextRequest, NextResponse } from "next/server";
import { guardarCartaEnFirestore } from "@/lib/firestore";
import {
  MAX_CARTA_LENGTH,
  MAX_FIELD_LENGTH,
  generarRespuesta,
  type RegistroCarta,
} from "@/lib/santa";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "El cuerpo de la solicitud debe ser JSON válido." },
      { status: 400 }
    );
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json(
      { error: "Datos de carta inválidos." },
      { status: 400 }
    );
  }

  const raw = body as Record<string, unknown>;
  const nombre = typeof raw.nombre === "string" ? raw.nombre.trim() : "";
  const ciudad = typeof raw.ciudad === "string" ? raw.ciudad.trim() : "";
  const carta = typeof raw.carta === "string" ? raw.carta.trim() : "";

  if (!nombre || !ciudad || !carta) {
    return NextResponse.json(
      {
        error:
          "Por favor completa tu nombre, tu ciudad y tu carta para Santa antes de enviarla.",
      },
      { status: 400 }
    );
  }

  if (nombre.length > MAX_FIELD_LENGTH || ciudad.length > MAX_FIELD_LENGTH) {
    return NextResponse.json(
      {
        error: `El nombre y la ciudad no pueden superar los ${MAX_FIELD_LENGTH} caracteres.`,
      },
      { status: 400 }
    );
  }

  if (carta.length > MAX_CARTA_LENGTH) {
    return NextResponse.json(
      {
        error: `Tu carta no puede superar los ${MAX_CARTA_LENGTH} caracteres.`,
      },
      { status: 400 }
    );
  }

  const respuesta = await generarRespuesta({ nombre, ciudad, carta });

  let id: string;
  try {
    id = await guardarCartaEnFirestore({ nombre, ciudad, carta, respuesta });
  } catch (error) {
    console.error("[carta] Error al guardar la carta en Firestore:", error);
    id = crypto.randomUUID();
  }

  const registro: RegistroCarta = {
    id,
    nombre,
    ciudad,
    carta,
    respuesta,
    createdAt: new Date().toISOString(),
  };

  return NextResponse.json({ respuesta, carta: registro }, { status: 201 });
}
