# Nova — Chatbot con IA

Chatbot moderno con streaming de respuestas, envío de imágenes y dictado por voz, conectado a la API de Anthropic (Claude).

## Estructura

- `server/` — API Express que protege tu API key y llama a Anthropic (streaming vía SSE).
- `client/` — Interfaz en React + Vite.

## 1. Configurar la API key

1. Consigue una API key en https://console.anthropic.com/
2. Abre `server/.env` y reemplaza el valor:

   ```
   ANTHROPIC_API_KEY=tu_clave_real_aqui
   ```

## 2. Instalar dependencias

```bash
npm run install:all
```

## 3. Ejecutar en desarrollo

```bash
npm run dev
```

Esto levanta el backend en `http://localhost:3001` y el frontend en `http://localhost:5173` (Vite hace proxy de `/api` hacia el backend). Abre `http://localhost:5173` en tu navegador.

## Funcionalidades

- 💬 Chat con streaming de texto en tiempo real (como escribiendo en vivo).
- 🖼️ Adjuntar una o varias imágenes (el modelo las analiza junto al texto).
- 🎤 Dictado por voz con el micrófono (reconocimiento de voz del navegador — funciona mejor en Chrome/Edge).
- 🗂️ Historial de conversaciones guardado en el navegador (localStorage), con posibilidad de crear y borrar chats.
- 📱 Diseño responsive con menú lateral colapsable en móvil.

## Modo de prueba (sin gastar créditos)

Si aún no tienes crédito cargado en Anthropic, puedes probar toda la interfaz con respuestas simuladas:

```
MOCK_MODE=true
```

en `server/.env`. El chat responderá algo genérico a cualquier mensaje, con el mismo efecto de streaming, para probar imágenes, micrófono y el diseño sin usar la API real. Cuando tengas crédito, cambia a `MOCK_MODE=false` (o borra la línea) y reinicia el servidor.

## Notas

- El micrófono transcribe tu voz a texto usando la Web Speech API del navegador (gratis, sin costo de API extra).
- La API key nunca se expone al navegador: todas las llamadas a Anthropic pasan por el backend.
