# La Correspondencia de Santa

Aplicación web interactiva con temática navideña para escribir cartas dirigidas al Polo Norte, recibir una postal de respuesta personalizada generada con IA (Vertex AI / Gemini) y consultar las cartas enviadas recientemente.

## Tecnologías

- **Framework:** Next.js 15 (App Router, `output: 'standalone'`)
- **UI:** React 19, TypeScript, Tailwind CSS 4, `lucide-react`
- **IA Generativa:** `@google/genai` (Vertex AI)
- **Base de datos:** `@google-cloud/firestore`
- **Despliegue:** Docker / Google Cloud Run (puerto `8080`)

## Estructura principal

```text
src/
├── app/
│   ├── api/
│   │   ├── carta/route.ts    # GET y POST para enviar/consultar cartas
│   │   └── cartas/route.ts   # Endpoint de listado de cartas
│   ├── globals.css           # Estilos navideños y animación de nieve
│   ├── layout.tsx            # Layout raíz y tipografías
│   └── page.tsx              # Interfaz principal
├── components/
│   └── Snowfall.tsx          # Efecto de nieve en segundo plano
└── lib/
    ├── firestore.ts          # Conexión y operaciones con Firestore
    └── santa.ts              # Generación de respuestas con Gemini y respaldo local
```

## Cómo ejecutar en local

1. **Instalar dependencias:**
   ```bash
   npm install
   ```

2. **Variables de entorno (opcional en local):**
   Crea un archivo `.env.local` (ignorado por Git) si deseas conectar con Google Cloud / Vertex AI:
   - `GOOGLE_CLOUD_PROJECT`: ID de tu proyecto en Google Cloud
   - `GOOGLE_CLOUD_LOCATION`: Región de Vertex AI (por defecto `us-central1`)
   - `GEMINI_MODEL`: Modelo de Gemini a utilizar

   Para autenticar en local con Application Default Credentials:
   ```bash
   gcloud auth application-default login
   ```

3. **Iniciar en modo desarrollo:**
   ```bash
   npm run dev
   ```
   Disponible en `http://localhost:3000`.

4. **Build de producción:**
   ```bash
   npm run build
   npm run start
   ```
   El servidor de producción escucha en `0.0.0.0:8080`.

## Scripts disponibles

- `npm run dev` — Servidor de desarrollo
- `npm run build` — Compilación de producción
- `npm run start` — Servidor de producción en el puerto `8080`
- `npm run lint` — Análisis de código con ESLint

Para más detalles técnicos, consulta [`SPEC.md`](./SPEC.md).
