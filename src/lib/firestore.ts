import { FieldValue, Firestore, Timestamp } from "@google-cloud/firestore";

const GCP_PROJECT = "gdp-event-ujouxb";
const CARTAS_COLLECTION = "cartas";
const RECENT_LETTERS_LIMIT = 20;

export interface NuevaCartaFirestore {
  nombre: string;
  ciudad: string;
  carta: string;
  respuesta: string;
}

export interface CartaPublica {
  id: string;
  nombre: string;
  ciudad: string;
  respuesta: string;
  createdAt: string;
}

declare global {
  var __firestoreSanta: Firestore | undefined;
}

function getFirestoreClient(): Firestore {
  if (!globalThis.__firestoreSanta) {
    const projectId = process.env.GOOGLE_CLOUD_PROJECT?.trim() || GCP_PROJECT;
    // Usa Application Default Credentials (ADC) sin API keys ni archivos JSON.
    globalThis.__firestoreSanta = new Firestore({ projectId });
  }
  return globalThis.__firestoreSanta;
}

function serializeTimestamp(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (value instanceof Date) {
    return value.toISOString();
  }
  if (typeof value === "string") {
    return value;
  }
  return new Date().toISOString();
}

export async function guardarCartaEnFirestore(
  data: NuevaCartaFirestore
): Promise<string> {
  const db = getFirestoreClient();
  const docRef = await db.collection(CARTAS_COLLECTION).add({
    nombre: data.nombre,
    ciudad: data.ciudad,
    carta: data.carta,
    respuesta: data.respuesta,
    createdAt: FieldValue.serverTimestamp(),
  });
  return docRef.id;
}

export async function obtenerCartasRecientesDeFirestore(): Promise<
  CartaPublica[]
> {
  const db = getFirestoreClient();
  const snapshot = await db
    .collection(CARTAS_COLLECTION)
    .orderBy("createdAt", "desc")
    .limit(RECENT_LETTERS_LIMIT)
    .select("nombre", "ciudad", "respuesta", "createdAt")
    .get();

  return snapshot.docs.map((doc) => {
    const raw = doc.data();
    return {
      id: doc.id,
      nombre: typeof raw.nombre === "string" ? raw.nombre : "",
      ciudad: typeof raw.ciudad === "string" ? raw.ciudad : "",
      respuesta: typeof raw.respuesta === "string" ? raw.respuesta : "",
      createdAt: serializeTimestamp(raw.createdAt),
    };
  });
}
