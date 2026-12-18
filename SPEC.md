# SPEC: La Correspondencia de Santa

## 1. Objetivo

**La Correspondencia de Santa** es una aplicación web interactiva con temática navideña que permite a cualquier persona escribir una carta dirigida al Polo Norte, enviarla a través de un formulario amigable y recibir de inmediato una postal de respuesta personalizada de Santa Claus, además de consultar las cartas enviadas recientemente.

La aplicación está diseñada desde cero para ser ligera, responsiva, fácil de mantener y lista para desplegarse en **Google Cloud Run**.

---

## 2. Stack técnico

- **Framework:** Next.js `15.5.29` (App Router, `output: 'standalone'`)
- **Librería UI:** React `19.1.0`
- **Lenguaje:** TypeScript `5.8.3`
- **Estilos:** Tailwind CSS `4.1.7` (`@tailwindcss/postcss`), paleta navideña clásica (rojo oscuro, verde pino, dorado) sobre fondo de papel de carta antiguo con animación sutil de nieve en CSS
- **IA Generativa:** SDK oficial `@google/genai` configurado en modo **Vertex AI** (`vertexai: true`) con el modelo `gemini-4-hydrogen` y autenticación vía ADC / cuenta de servicio
- **Iconografía:** `lucide-react`
- **Tipografías:** Google Fonts vía `next/font/google` (`Playfair Display`, `Plus Jakarta Sans`, `Caveat`)
- **Runtime / Contenedor:** Node.js 22 (`node:22-alpine`), Docker multi-etapa escuchando en `0.0.0.0:8080`

---

## 3. Funcionalidades

### Formulario de envío (Panel izquierdo)
- Tres campos obligatorios con validación en cliente y servidor:
  - **Tu nombre** (máximo 80 caracteres)
  - **Tu ciudad** (máximo 80 caracteres)
  - **Tu carta para Santa** (máximo 500 caracteres, con contador en tiempo real)
- **Chips de sugerencias rápidas:** botones predefinidos que permiten rellenar la carta con un clic.
- **Botón "Enviar carta al Polo Norte":** deshabilita el envío mientras procesa la petición y muestra mensajes de error claros si algún campo está vacío o supera el límite permitido.

### Postal de Santa (Panel derecho - Pestaña "Postal de Santa")
- Al enviar la carta, muestra el estado de carga **"Los elfos están entregando tu carta..."**.
- Una vez recibida la respuesta de `POST /api/carta`, renderiza una postal navideña con borde postal clásico, sello del Polo Norte, nombre y ciudad del destinatario, fecha de matasellos, el cuerpo de la respuesta generada por Gemini (o respaldo local) y la firma manuscrita de Santa Claus.

### Cartas recientes (Panel derecho - Pestaña "Cartas recientes")
- Consulta `GET /api/carta` al cargar la página y se actualiza en tiempo real al enviar una nueva carta.
- Lista las cartas almacenadas en la memoria del servidor (hasta un máximo de 50 registros, ordenados del más reciente al más antiguo), mostrando remitente, ciudad, fecha y extracto de la carta.
- Permite hacer clic en **"Ver postal de Santa →"** sobre cualquier carta reciente para visualizar su postal correspondiente.

---

## 4. Estructura de archivos

```text
correspondencia-santa/
├── .dockerignore              # Exclusiones para Docker (node_modules, .next, .git, .env*)
├── .gcloudignore              # Exclusiones para despliegues en Google Cloud
├── .gitignore                 # Reglas estándar de Next.js y exclusión de .env*
├── Dockerfile                 # Build multi-etapa para producción en Cloud Run (puerto 8080)
├── SPEC.md                    # Especificación técnica y funcional del proyecto
├── eslint.config.mjs          # Configuración de ESLint para Next.js + TypeScript
├── next.config.ts             # Configuración de Next.js con output: 'standalone'
├── package.json               # Dependencias y scripts (dev, build, start, lint)
├── postcss.config.mjs         # Plugin de Tailwind CSS v4 para PostCSS
├── tsconfig.json              # Configuración de TypeScript y alias @/*
├── public/
│   └── .gitkeep               # Mantiene el directorio public para el COPY del Dockerfile
└── src/
    ├── app/
    │   ├── api/
    │   │   └── carta/
    │   │       └── route.ts   # Endpoints GET y POST /api/carta con validación
    │   ├── globals.css        # Estilos de papel antiguo, borde postal y animación de nieve
    │   ├── layout.tsx         # Layout raíz, idioma es y carga de fuentes Google
    │   └── page.tsx           # Interfaz principal de dos paneles y lógica de cliente
    ├── components/
    │   └── Snowfall.tsx       # Capa ligera de nieve cayendo en segundo plano
    └── lib/
        └── santa.ts           # Integración con Vertex AI (@google/genai), plantillas de respaldo y store en memoria
```

---

## 5. Cómo correr en local

1. **Instalar dependencias:**
   ```bash
   npm install
   ```

2. **Configurar variables de entorno y credenciales ADC (opcional para usar Vertex AI en local):**
   ```bash
   gcloud auth application-default login
   ```
   Variables de entorno utilizadas en `.env.local` (no versionado):
   - `GOOGLE_CLOUD_PROJECT`: ID de tu proyecto de Google Cloud.
   - `GOOGLE_CLOUD_LOCATION`: Región de Vertex AI (por defecto `us-central1`).
   - `GEMINI_MODEL`: Modelo a utilizar (por defecto `gemini-4-hydrogen`).

   > Si no hay credenciales o proyecto configurado, `generarRespuesta` usará automáticamente las plantillas locales como respaldo.

3. **Iniciar el servidor de desarrollo:**
   ```bash
   npm run dev
   ```
   La aplicación quedará disponible en `http://localhost:3000`.

4. **Probar el build de producción (`standalone`) en local:**
   ```bash
   npm run build
   npm run start
   ```
   El comando `npm run start` levanta el servidor en `0.0.0.0:8080`.

5. **Verificaciones de calidad:**
   ```bash
   npx tsc --noEmit
   npm run lint
   ```

---

## 6. Cómo desplegar en Cloud Run

El proyecto incluye `output: 'standalone'`, `Dockerfile` multi-etapa configurado en `0.0.0.0:8080`, `.dockerignore` y `.gcloudignore`.

Asegúrate de que la cuenta de servicio asignada al servicio de Cloud Run tenga el rol **`roles/aiplatform.user`** (*Vertex AI User*) para autenticar las llamadas sin API keys mediante ADC.

### Opción A: Despliegue directo desde el código fuente
```bash
gcloud run deploy correspondencia-santa \
  --source . \
  --region us-central1 \
  --port 8080 \
  --set-env-vars "GOOGLE_CLOUD_PROJECT=<TU_PROYECTO_GCP>,GOOGLE_CLOUD_LOCATION=us-central1,GEMINI_MODEL=gemini-4-hydrogen" \
  --allow-unauthenticated
```

### Opción B: Construir imagen con Docker y desplegar
```bash
docker build -t gcr.io/<TU_PROYECTO_GCP>/correspondencia-santa:latest .
docker push gcr.io/<TU_PROYECTO_GCP>/correspondencia-santa:latest

gcloud run deploy correspondencia-santa \
  --image gcr.io/<TU_PROYECTO_GCP>/correspondencia-santa:latest \
  --region us-central1 \
  --port 8080 \
  --set-env-vars "GOOGLE_CLOUD_PROJECT=<TU_PROYECTO_GCP>,GOOGLE_CLOUD_LOCATION=us-central1,GEMINI_MODEL=gemini-4-hydrogen" \
  --allow-unauthenticated
```

---

## 7. Decisiones tomadas

- **Respuestas con Gemini en Vertex AI vía `@google/genai` y sin API keys:** La función asíncrona `generarRespuesta({ nombre, ciudad, carta })` en `src/lib/santa.ts` utiliza el SDK oficial `@google/genai` con `vertexai: true`, leyendo `GOOGLE_CLOUD_PROJECT`, `GOOGLE_CLOUD_LOCATION` y `GEMINI_MODEL` (por defecto `gemini-4-hydrogen`) desde variables de entorno y autenticándose con Application Default Credentials (ADC) / cuenta de servicio.
- **Respaldo automático con plantillas locales:** Si faltan credenciales/proyecto o falla la llamada a Vertex AI, `generarRespuesta` captura el error y responde con una de las 5 plantillas cálidas en español para no interrumpir la experiencia del usuario.
- **Almacenamiento en memoria del servidor:** Las cartas se guardan en `globalThis.__cartasSanta` (con un tope de 50 cartas recientes) para evitar dependencias externas en esta versión y conservar el estado durante recargas HMR en desarrollo. Al reiniciar o escalar instancias en Cloud Run, esta lista se reinicia.
- **Build `standalone` para Cloud Run:** Se habilitó `output: 'standalone'` en `next.config.ts` y un `Dockerfile` multi-etapa con usuario no-root (`nextjs`) para reducir el tamaño de la imagen y acelerar el arranque en frío (*cold start*).
- **Validación estricta en el servidor:** Además de la validación en el navegador, `POST /api/carta` valida tipos, campos vacíos tras `.trim()` y el límite máximo de 500 caracteres para `carta`.

---

## 8. Pendientes

- **Guardar las cartas de forma permanente:** Migrar el almacenamiento en memoria hacia una base de datos persistente (como Cloud Firestore, Cloud SQL / PostgreSQL o Supabase) para conservar las cartas entre reinicios y múltiples réplicas en Cloud Run.
- **Moderación y seguridad:** Agregar moderación de contenido antes de publicar en "Cartas recientes" y *rate limiting* en `POST /api/carta` si la aplicación se abre al público general.
