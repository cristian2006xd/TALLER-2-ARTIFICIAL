import "dotenv/config";
import express from "express";
import cors from "cors";
import Anthropic from "@anthropic-ai/sdk";
import { generateMockReply } from "./mockBrain.js";

const app = express();
const PORT = process.env.PORT || 3001;
const MODEL = process.env.ANTHROPIC_MODEL || "claude-sonnet-5";
const MOCK_MODE = process.env.MOCK_MODE === "true";

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function extractLastUserMessage(messages) {
  const last = [...messages].reverse().find((m) => m.role === "user");
  if (!last) return { text: "", hasImage: false };

  const content = Array.isArray(last.content) ? last.content : [{ type: "text", text: last.content }];
  const text = content
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join(" ");
  const hasImage = content.some((b) => b.type === "image");
  return { text, hasImage };
}

async function streamMockReply(res, messages) {
  const { text, hasImage } = extractLastUserMessage(messages);
  const reply = generateMockReply({ text, hasImage });
  const words = reply.split(" ");

  for (const word of words) {
    res.write(`data: ${JSON.stringify({ delta: `${word} ` })}\n\n`);
    await sleep(25);
  }

  res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
  res.end();
}

if (!process.env.ANTHROPIC_API_KEY) {
  console.warn(
    "\n[server] ATENCION: no se encontro ANTHROPIC_API_KEY en el entorno.\n" +
      "         Crea un archivo server/.env con ANTHROPIC_API_KEY=tu_clave\n"
  );
}

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

app.use(cors());
app.use(express.json({ limit: "25mb" }));

const SYSTEM_PROMPT =
  "Eres un asistente de IA amigable, claro y directo dentro de una app de chat moderna. " +
  "Responde en el mismo idioma que el usuario. Usa formato markdown cuando ayude a la claridad " +
  "(listas, negritas, bloques de codigo), pero sin abusar de el.";

function toAnthropicContent(content) {
  if (typeof content === "string") return content;
  return content.map((block) => {
    if (block.type === "image") {
      return {
        type: "image",
        source: {
          type: "base64",
          media_type: block.mediaType,
          data: block.data,
        },
      };
    }
    return { type: "text", text: block.text };
  });
}

app.post("/api/chat", async (req, res) => {
  const { messages } = req.body;

  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: "El campo 'messages' es requerido." });
  }

  if (!MOCK_MODE && !process.env.ANTHROPIC_API_KEY) {
    return res.status(500).json({
      error:
        "Falta configurar ANTHROPIC_API_KEY en el servidor (server/.env). Ver README.",
    });
  }

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();

  if (MOCK_MODE) {
    return streamMockReply(res, messages);
  }

  try {
    const anthropicMessages = messages.map((m) => ({
      role: m.role,
      content: toAnthropicContent(m.content),
    }));

    const stream = anthropic.messages.stream({
      model: MODEL,
      max_tokens: 2048,
      system: SYSTEM_PROMPT,
      messages: anthropicMessages,
    });

    stream.on("text", (chunk) => {
      res.write(`data: ${JSON.stringify({ delta: chunk })}\n\n`);
    });

    await stream.finalMessage();
    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (err) {
    console.error("[/api/chat error]", err);
    const message = err?.error?.message || err.message || "Error desconocido.";
    if (!res.writableEnded) {
      res.write(`data: ${JSON.stringify({ error: message })}\n\n`);
      res.end();
    }
  }
});

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    model: MODEL,
    hasKey: Boolean(process.env.ANTHROPIC_API_KEY),
    mockMode: MOCK_MODE,
  });
});

app.listen(PORT, () => {
  console.log(`[server] Escuchando en http://localhost:${PORT}`);
});
