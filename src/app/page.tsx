"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  Mail,
  MapPin,
  Send,
  Snowflake,
  Sparkles,
  Stamp,
  User,
  Clock,
} from "lucide-react";
import type { RegistroCarta } from "@/lib/santa";
import { Snowfall } from "@/components/Snowfall";

const MAX_CARTA_LENGTH = 500;

const SUGERENCIAS_RAPIDAS = [
  "Querido Santa, este año quiero pedir salud, paz y muchos momentos felices junto a mi familia.",
  "Hola Santa, me he esforzado mucho este año y me encantaría recibir un libro de aventuras bajo el árbol.",
  "Querido Santa, deseo que la magia de la Navidad ilumine cada hogar de mi ciudad con alegría y esperanza.",
  "Hola Santa, gracias por todo lo bueno de este año. ¡Saluda a Rodolfo y a los elfos de mi parte!",
];

type TabKey = "postal" | "recientes";

function formatearFecha(iso: string): string {
  try {
    return new Intl.DateTimeFormat("es-ES", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

export default function HomePage() {
  const [nombre, setNombre] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [carta, setCarta] = useState("");

  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [tabActiva, setTabActiva] = useState<TabKey>("postal");
  const [postalActual, setPostalActual] = useState<RegistroCarta | null>(null);
  const [cartasRecientes, setCartasRecientes] = useState<RegistroCarta[]>([]);
  const [cargandoRecientes, setCargandoRecientes] = useState(true);

  async function cargarCartasRecientes() {
    try {
      const res = await fetch("/api/cartas", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { cartas?: RegistroCarta[] };
      if (Array.isArray(data.cartas)) {
        setCartasRecientes(data.cartas);
      }
    } catch {
      // Ignorar errores silenciosos en carga inicial
    } finally {
      setCargandoRecientes(false);
    }
  }

  useEffect(() => {
    void cargarCartasRecientes();
  }, []);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const nombreTrim = nombre.trim();
    const ciudadTrim = ciudad.trim();
    const cartaTrim = carta.trim();

    if (!nombreTrim || !ciudadTrim || !cartaTrim) {
      setError(
        "Por favor completa tu nombre, tu ciudad y tu carta para Santa antes de enviarla."
      );
      return;
    }

    if (cartaTrim.length > MAX_CARTA_LENGTH) {
      setError(
        `Tu carta no puede superar los ${MAX_CARTA_LENGTH} caracteres.`
      );
      return;
    }

    setEnviando(true);
    setTabActiva("postal");

    try {
      const res = await fetch("/api/carta", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: nombreTrim,
          ciudad: ciudadTrim,
          carta: cartaTrim,
        }),
      });

      const data = (await res.json()) as {
        respuesta?: string;
        carta?: RegistroCarta;
        error?: string;
      };

      if (!res.ok || !data.respuesta) {
        setError(
          data.error ?? "Ocurrió un problema al enviar tu carta. Intenta de nuevo."
        );
        return;
      }

      const postal: RegistroCarta = data.carta
        ? { ...data.carta, respuesta: data.respuesta }
        : {
            id: crypto.randomUUID(),
            nombre: nombreTrim,
            ciudad: ciudadTrim,
            carta: cartaTrim,
            respuesta: data.respuesta,
            createdAt: new Date().toISOString(),
          };

      setPostalActual(postal);
      setCartasRecientes((prev) => [
        postal,
        ...prev.filter((c) => c.id !== postal.id),
      ]);
      setCarta("");
    } catch {
      setError(
        "No pudimos comunicarnos con el Polo Norte. Revisa tu conexión e intenta nuevamente."
      );
    } finally {
      setEnviando(false);
    }
  }

  function aplicarSugerencia(texto: string) {
    setError(null);
    setCarta(texto.slice(0, MAX_CARTA_LENGTH));
  }

  const caracteresRestantes = MAX_CARTA_LENGTH - carta.length;

  return (
    <div className="relative min-h-screen aged-paper-bg text-[#261b12]">
      <Snowfall />

      {/* Franja superior decorativa */}
      <div className="relative z-10 h-2.5 w-full airmail-border" aria-hidden="true" />

      <main className="relative z-10 mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        {/* Encabezado */}
        <header className="mb-8 text-center lg:mb-10">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-amber-700/40 bg-[#f6e8cc] px-4 py-1.5 text-xs font-bold tracking-wider text-red-950 uppercase shadow-xs">
            <Snowflake className="h-3.5 w-3.5 text-amber-800" />
            Oficina Postal del Polo Norte
          </div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-red-950 sm:text-4xl lg:text-5xl">
            La Correspondencia de Santa
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-base text-[#3f2e1e] sm:text-lg">
            Escribe tu carta con tus mejores deseos, envíala en trineo expreso y
            recibe una postal navideña directamente desde el taller de Santa.
          </p>
        </header>

        {/* Contenedor principal en dos paneles */}
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-2">
          {/* Panel izquierdo: Formulario */}
          <section
            aria-labelledby="titulo-formulario"
            className="vintage-sheet rounded-3xl border-2 border-amber-700/35 p-6 shadow-xl shadow-amber-950/10 sm:p-8"
          >
            <div className="mb-6 flex items-center gap-3 border-b border-amber-800/20 pb-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-amber-500/40 bg-red-900 text-amber-200 shadow-sm">
                <Mail className="h-5 w-5" />
              </div>
              <div>
                <h2
                  id="titulo-formulario"
                  className="font-display text-xl font-bold text-red-950 sm:text-2xl"
                >
                  Escribe tu carta
                </h2>
                <p className="text-sm text-[#4a3726]">
                  Completa los tres campos para enviarla al Polo Norte.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="nombre"
                    className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-[#261b12]"
                  >
                    <User className="h-4 w-4 text-red-900" />
                    Tu nombre
                  </label>
                  <input
                    id="nombre"
                    name="nombre"
                    type="text"
                    maxLength={80}
                    required
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    placeholder="Ej. Sofía"
                    className="w-full rounded-xl border border-amber-900/25 bg-[#fffaf0] px-4 py-2.5 text-base text-[#1f160f] placeholder:text-[#7c6650] focus:border-red-900 focus:bg-white focus:ring-2 focus:ring-amber-700/30 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="ciudad"
                    className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-[#261b12]"
                  >
                    <MapPin className="h-4 w-4 text-emerald-900" />
                    Tu ciudad
                  </label>
                  <input
                    id="ciudad"
                    name="ciudad"
                    type="text"
                    maxLength={80}
                    required
                    value={ciudad}
                    onChange={(e) => setCiudad(e.target.value)}
                    placeholder="Ej. Santiago"
                    className="w-full rounded-xl border border-amber-900/25 bg-[#fffaf0] px-4 py-2.5 text-base text-[#1f160f] placeholder:text-[#7c6650] focus:border-emerald-900 focus:bg-white focus:ring-2 focus:ring-emerald-900/25 focus:outline-none"
                  />
                </div>
              </div>

              {/* Chips de sugerencias rápidas */}
              <div>
                <p className="mb-2 flex items-center gap-1.5 text-xs font-bold tracking-wide text-amber-900 uppercase">
                  <Sparkles className="h-3.5 w-3.5 text-amber-700" />
                  Sugerencias rápidas
                </p>
                <div className="flex flex-wrap gap-2">
                  {SUGERENCIAS_RAPIDAS.map((sugerencia, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => aplicarSugerencia(sugerencia)}
                      className="cursor-pointer rounded-full border border-amber-700/40 bg-[#f4e4c4] px-3 py-1.5 text-left text-xs font-semibold text-[#3b2714] transition hover:border-red-900 hover:bg-red-900 hover:text-amber-100 focus:ring-2 focus:ring-amber-700/40 focus:outline-none"
                    >
                      {sugerencia.length > 44
                        ? `${sugerencia.slice(0, 44)}…`
                        : sugerencia}
                    </button>
                  ))}
                </div>
              </div>

              {/* Campo de la carta */}
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="carta"
                    className="text-sm font-semibold text-[#261b12]"
                  >
                    Tu carta para Santa
                  </label>
                  <span
                    className={`text-xs font-bold ${
                      caracteresRestantes <= 40
                        ? "text-red-900"
                        : "text-[#5c4632]"
                    }`}
                  >
                    {carta.length}/{MAX_CARTA_LENGTH}
                  </span>
                </div>
                <textarea
                  id="carta"
                  name="carta"
                  rows={5}
                  maxLength={MAX_CARTA_LENGTH}
                  required
                  value={carta}
                  onChange={(e) => setCarta(e.target.value)}
                  placeholder="Querido Santa, este año me gustaría compartir..."
                  className="w-full resize-y rounded-xl border border-amber-900/25 bg-[#fffaf0] px-4 py-3 text-base leading-relaxed text-[#1f160f] placeholder:text-[#7c6650] focus:border-red-900 focus:bg-white focus:ring-2 focus:ring-amber-700/30 focus:outline-none"
                />
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-900/40 bg-red-950/10 px-4 py-3 text-sm font-semibold text-red-950"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={enviando}
                className="flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl border border-amber-500/40 bg-red-900 px-6 py-3.5 text-base font-semibold text-amber-50 shadow-md shadow-red-950/20 transition hover:bg-red-950 focus:ring-4 focus:ring-amber-700/35 focus:outline-none disabled:cursor-not-allowed disabled:opacity-70"
              >
                <Send className="h-4 w-4 text-amber-300" />
                {enviando
                  ? "Enviando al Polo Norte..."
                  : "Enviar carta al Polo Norte"}
              </button>
            </form>
          </section>

          {/* Panel derecho: Buzón postal navideño */}
          <section
            aria-labelledby="titulo-buzon"
            className="vintage-sheet rounded-3xl border-2 border-emerald-900/30 p-6 shadow-xl shadow-amber-950/10 sm:p-8"
          >
            <div className="mb-6 flex flex-col gap-4 border-b border-amber-800/20 pb-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2
                  id="titulo-buzon"
                  className="font-display text-xl font-bold text-emerald-950 sm:text-2xl"
                >
                  Buzón Postal Navideño
                </h2>
                <p className="text-sm text-[#4a3726]">
                  Respuestas y correspondencia recibida.
                </p>
              </div>

              {/* Pestañas */}
              <div
                role="tablist"
                aria-label="Vistas del buzón postal"
                className="inline-flex rounded-xl border border-amber-900/20 bg-[#efe1c6] p-1"
              >
                <button
                  role="tab"
                  type="button"
                  aria-selected={tabActiva === "postal"}
                  onClick={() => setTabActiva("postal")}
                  className={`cursor-pointer rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                    tabActiva === "postal"
                      ? "bg-red-900 text-amber-50 shadow-xs"
                      : "text-[#382718] hover:text-red-950"
                  }`}
                >
                  Postal de Santa
                </button>
                <button
                  role="tab"
                  type="button"
                  aria-selected={tabActiva === "recientes"}
                  onClick={() => {
                    setTabActiva("recientes");
                    void cargarCartasRecientes();
                  }}
                  className={`cursor-pointer rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                    tabActiva === "recientes"
                      ? "bg-emerald-900 text-amber-50 shadow-xs"
                      : "text-[#382718] hover:text-emerald-950"
                  }`}
                >
                  Cartas recientes ({cartasRecientes.length})
                </button>
              </div>
            </div>

            {/* Contenido de pestaña: Postal de Santa */}
            {tabActiva === "postal" && (
              <div>
                {enviando ? (
                  <div className="flex min-h-[320px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-amber-700/45 bg-[#f7ebd2] p-8 text-center">
                    <div className="mb-4 flex h-14 w-14 animate-bounce items-center justify-center rounded-full border border-amber-400/50 bg-red-900 text-amber-200 shadow-md">
                      <Snowflake className="h-7 w-7" />
                    </div>
                    <p className="font-display text-lg font-semibold text-red-950">
                      Los elfos están entregando tu carta...
                    </p>
                    <p className="mt-1.5 text-sm text-[#4a3726]">
                      Rodolfo está preparando el trineo para traer tu postal de
                      vuelta.
                    </p>
                  </div>
                ) : postalActual ? (
                  <article className="overflow-hidden rounded-2xl border-2 border-amber-700/40 bg-[#fffaf0] shadow-md">
                    <div className="h-2.5 w-full airmail-border" />
                    <div className="p-6 sm:p-7">
                      {/* Cabecera de la postal */}
                      <div className="mb-5 flex items-start justify-between gap-4 border-b border-amber-800/20 pb-4">
                        <div>
                          <span className="inline-block rounded-md border border-emerald-900/25 bg-emerald-900/10 px-2.5 py-1 text-xs font-bold tracking-wider text-emerald-950 uppercase">
                            Correo Aéreo • Polo Norte
                          </span>
                          <p className="mt-2 text-sm font-medium text-[#4a3726]">
                            Para:{" "}
                            <span className="font-bold text-[#1f160f]">
                              {postalActual.nombre}
                            </span>{" "}
                            ({postalActual.ciudad})
                          </p>
                        </div>

                        {/* Sello postal */}
                        <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-lg border-2 border-dashed border-red-900/70 bg-[#f9eed8] p-1 text-center text-red-950 shadow-xs">
                          <Stamp className="h-5 w-5 text-red-900" />
                          <span className="mt-0.5 text-[10px] leading-tight font-bold uppercase">
                            Polo Norte
                          </span>
                        </div>
                      </div>

                      {/* Texto de respuesta */}
                      <div className="space-y-3 whitespace-pre-line text-base leading-relaxed text-[#261b12]">
                        {postalActual.respuesta}
                      </div>

                      {/* Firma manuscrita */}
                      <div className="mt-6 flex items-end justify-between border-t border-amber-800/20 pt-4">
                        <span className="text-xs font-medium text-[#5c4632]">
                          Matasellos: {formatearFecha(postalActual.createdAt)}
                        </span>
                        <p className="font-handwriting text-3xl font-bold text-red-900">
                          Santa Claus
                        </p>
                      </div>
                    </div>
                  </article>
                ) : (
                  <div className="flex min-h-[320px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-amber-800/30 bg-[#f6e9cf]/70 p-8 text-center">
                    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-amber-700/35 bg-[#efe0c0] text-amber-900">
                      <Mail className="h-7 w-7" />
                    </div>
                    <h3 className="font-display text-lg font-bold text-red-950">
                      Tu buzón espera tu primera carta
                    </h3>
                    <p className="mt-2 max-w-sm text-sm text-[#4a3726]">
                      Completa el formulario de la izquierda y presiona{" "}
                      <span className="font-semibold text-red-950">
                        &ldquo;Enviar carta al Polo Norte&rdquo;
                      </span>{" "}
                      para ver aquí la postal de respuesta de Santa.
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Contenido de pestaña: Cartas recientes */}
            {tabActiva === "recientes" && (
              <div className="space-y-3">
                {cargandoRecientes ? (
                  <p className="py-10 text-center text-sm text-[#5c4632]">
                    Revisando el saco de correspondencia...
                  </p>
                ) : cartasRecientes.length === 0 ? (
                  <div className="flex min-h-[280px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-amber-800/30 bg-[#f6e9cf]/70 p-8 text-center">
                    <p className="font-display text-lg font-semibold text-emerald-950">
                      Aún no hay cartas recientes
                    </p>
                    <p className="mt-1.5 text-sm text-[#4a3726]">
                      Sé la primera persona en enviar su carta al Polo Norte.
                    </p>
                  </div>
                ) : (
                  <ul className="max-h-[460px] space-y-3 overflow-y-auto pr-1">
                    {cartasRecientes.map((item) => (
                      <li
                        key={item.id}
                        className="rounded-2xl border border-amber-800/25 bg-[#fffaf0] p-4 transition hover:border-amber-700/60 hover:bg-[#fdf3de]"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-[#1f160f]">
                              {item.nombre}
                            </span>
                            <span className="rounded-full border border-emerald-900/20 bg-emerald-900/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-950">
                              {item.ciudad}
                            </span>
                          </div>
                          <span className="flex items-center gap-1 text-xs text-[#5c4632]">
                            <Clock className="h-3 w-3" />
                            {formatearFecha(item.createdAt)}
                          </span>
                        </div>

                        <p className="mt-2 line-clamp-3 text-sm text-[#382718]">
                          &ldquo;{item.carta ?? item.respuesta}&rdquo;
                        </p>

                        <div className="mt-3 flex justify-end">
                          <button
                            type="button"
                            onClick={() => {
                              setPostalActual(item);
                              setTabActiva("postal");
                            }}
                            className="cursor-pointer text-xs font-bold text-red-900 underline-offset-4 hover:underline"
                          >
                            Ver postal de Santa →
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
