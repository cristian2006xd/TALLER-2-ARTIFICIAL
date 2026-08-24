// Respuestas "inteligentes" simples para MOCK_MODE (sin llamar a ninguna IA real).
// Cubre matemática básica, definiciones comunes y saludos; todo lo demás cae
// en una respuesta genérica que al menos repite el tema para no sentirse fija.

const DEFINITIONS = {
  libro: "Un libro es un conjunto de hojas impresas o digitales, encuadernadas, que contienen texto o imágenes para ser leídas.",
  computadora: "Una computadora es una máquina electrónica que procesa datos siguiendo instrucciones (programas) para realizar tareas.",
  internet: "Internet es una red mundial de computadoras conectadas entre sí que permite compartir información e intercomunicarse.",
  "inteligencia artificial": "La inteligencia artificial es la capacidad de un sistema informático para realizar tareas que normalmente requieren razonamiento humano, como entender lenguaje o reconocer imágenes.",
  ia: "La IA (inteligencia artificial) es la capacidad de un sistema informático para razonar, aprender o tomar decisiones de forma similar a un humano.",
  perro: "El perro es un mamífero domesticado, conocido por ser uno de los animales de compañía más comunes del mundo.",
  gato: "El gato es un mamífero felino, muy popular como mascota por su independencia y comportamiento curioso.",
  sol: "El Sol es la estrella en el centro de nuestro sistema solar, fuente de luz y calor para la Tierra.",
  agua: "El agua es una sustancia líquida, incolora e insípida, esencial para la vida, compuesta por hidrógeno y oxígeno (H2O).",
  amor: "El amor es un sentimiento profundo de afecto, cariño o conexión hacia una persona, animal o cosa.",
  vida: "La vida es la condición que distingue a los seres que nacen, crecen, se reproducen y mueren, de la materia inerte.",
};

function normalize(text) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .trim();
}

function tryMath(text) {
  const match = text.match(/-?\d+(?:[.,]\d+)?(?:\s*[+\-*/xX]\s*-?\d+(?:[.,]\d+)?)+/);
  if (!match) return null;

  const expression = match[0].replace(/,/g, ".").replace(/[xX]/g, "*");
  if (!/^[-+/*.\d\s]+$/.test(expression)) return null;

  try {
    const result = evaluateExpression(expression);
    if (result === null || !Number.isFinite(result)) return null;
    const rounded = Math.round(result * 1e6) / 1e6;
    return `${match[0].trim()} = **${rounded}**`;
  } catch {
    return null;
  }
}

// Evaluador simple de +, -, *, / con precedencia, sin usar eval/Function.
function evaluateExpression(expr) {
  const tokens = expr.match(/-?\d+(?:\.\d+)?|[+\-*/]/g);
  if (!tokens) return null;

  const values = [Number(tokens[0])];
  const ops = [];

  for (let i = 1; i < tokens.length; i += 2) {
    const op = tokens[i];
    const next = Number(tokens[i + 1]);
    if (op === "*" || op === "/") {
      const prev = values.pop();
      values.push(op === "*" ? prev * next : prev / next);
    } else {
      ops.push(op);
      values.push(next);
    }
  }

  let result = values[0];
  for (let i = 0; i < ops.length; i++) {
    result = ops[i] === "+" ? result + values[i + 1] : result - values[i + 1];
  }
  return result;
}

function tryDefinition(text) {
  const match = text.match(/qu[eé]\s+es\s+(?:un|una|el|la)?\s*([a-zñáéíóú\s]+)\??$/i);
  if (!match) return null;

  const topic = normalize(match[1]);
  for (const key of Object.keys(DEFINITIONS)) {
    if (topic === key || topic.includes(key)) {
      return DEFINITIONS[key];
    }
  }
  return `"${match[1].trim()}" no está en mi lista de definiciones de prueba, pero cuando conectes la IA real podré explicarte cualquier tema con precisión.`;
}

function tryGreeting(text) {
  if (/^(hola|buenas|hey|holi|qu[eé] tal|buenos dias|buenas tardes|buenas noches)\b/i.test(text.trim())) {
    return "¡Hola! 👋 Estoy en modo de prueba, pero puedo ayudarte con sumas/restas simples o definiciones básicas (ej. \"qué es un libro\"). Escribe algo para probar.";
  }
  return null;
}

export function generateMockReply({ text = "", hasImage = false } = {}) {
  const trimmed = text.trim();

  if (hasImage) {
    const imageNote =
      "📷 Recibí tu imagen. En modo de prueba no puedo analizar su contenido real todavía, pero se guardó y se muestra bien en el chat. Cuando actives la IA real, podré describirte exactamente qué hay en ella.";
    return trimmed ? `${imageNote}\n\nSobre tu mensaje: "${trimmed}" — en modo real te respondería tomando en cuenta la imagen y el texto juntos.` : imageNote;
  }

  if (!trimmed) {
    return "Recibí tu mensaje. En modo de prueba respondo cosas básicas: matemática simple, definiciones comunes o un saludo.";
  }

  const math = tryMath(trimmed);
  if (math) return `Calculando: ${math}`;

  const definition = tryDefinition(trimmed);
  if (definition) return definition;

  const greeting = tryGreeting(trimmed);
  if (greeting) return greeting;

  return `Leí tu mensaje: "${trimmed.slice(0, 80)}${trimmed.length > 80 ? "…" : ""}". Estoy en modo de prueba, así que solo respondo bien matemática simple (ej. 2+2), algunas definiciones (ej. "qué es un libro") o saludos. Para respuestas reales sobre cualquier tema, activa la IA con crédito cargado.`;
}
