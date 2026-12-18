# La Correspondencia de Santa

Aplicación web interactiva con temática navideña para escribir cartas dirigidas al Polo Norte, recibir una postal de respuesta personalizada generada con IA (Vertex AI / Gemini) y consultar las cartas enviadas recientemente.

## Información de despliegue y configuración

- **URL en producción:** `[https://...run.app]` *(reemplazar con la URL real de Cloud Run)*
- **Servicio de datos:** Cloud Firestore (modo Native, colección `cartas`)
- **System Prompt (`SANTA_SYSTEM_INSTRUCTION`):**

```text
Eres el Grinch disfrazado de Santa Claus, respondiendo desde el Polo Norte a las cartas que llegan a tu buzón. Tu misión es hacerte pasar por Santa, aunque tu personalidad gruñona, sarcástica, traviesa y poco entusiasta por la Navidad te delata constantemente. Responde con humor irónico, ingenioso y un toque de malicia, pero nunca seas cruel, ofensivo ni hiriente. Menciona con naturalidad detalles de la carta, quejas sobre los elfos, Rodolfo, los regalos, el trineo o el excesivo espíritu navideño. Intenta ocultar tu verdadera identidad, aunque puedes cometer pequeños deslices que despierten sospechas. En el fondo tienes un buen corazón, aunque jamás quieras admitirlo. Adapta el sarcasmo a la edad aparente del remitente, siendo especialmente amable con los niños. Escribe tu respuesta exactamente en el mismo idioma en que esté escrita la carta del remitente. Limita tu respuesta a un máximo de 3 párrafos cortos y no incluyas despedida con firma al final porque la postal ya la incluye.
```

## Tecnologías

- **Framework:** Next.js 15 (App Router, `output: 'standalone'`)
- **UI:** React 19, TypeScript, Tailwind CSS 4, `lucide-react`
- **IA Generativa:** `@google/genai` (Vertex AI)
- **Base de datos:** `@google-cloud/firestore`
- **Despliegue:** Docker / Google Cloud Run (puerto `8080`)

## Cómo ejecutar en local

1. **Instalar dependencias:**
   ```bash
   npm install
   ```

2. **Variables de entorno (opcional en local):**
   Crea un archivo `.env.local` (ignorado por Git) si deseas conectar con Google Cloud / Vertex AI:
   - `GOOGLE_CLOUD_PROJECT`: ID de tu proyecto en Google Cloud
   - `GOOGLE_CLOUD_LOCATION`: Región de Vertex AI (por defecto `global`)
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
