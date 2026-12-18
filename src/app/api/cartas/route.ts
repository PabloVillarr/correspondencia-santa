import { NextResponse } from "next/server";
import { obtenerCartasRecientesDeFirestore } from "@/lib/firestore";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const cartas = await obtenerCartasRecientesDeFirestore();
    return NextResponse.json({ cartas }, { status: 200 });
  } catch (error) {
    console.error("[cartas] Error al obtener cartas recientes:", error);
    return NextResponse.json(
      { error: "No se pudieron obtener las cartas recientes." },
      { status: 500 }
    );
  }
}
