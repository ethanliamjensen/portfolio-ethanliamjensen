/**
 * Tradução online (português → inglês) usada pelo painel administrativo.
 * Usa o serviço público MyMemory, que libera CORS e não exige chave.
 * O texto é dividido em pedaços curtos por causa do limite por requisição.
 */
const ENDPOINT = "https://api.mymemory.translated.net/get";
const MAX_LEN = 480;
/** Informar um e-mail amplia a cota diária gratuita do serviço. */
const CONTACT = "ethan.liam.jensen.bs@gmail.com";

function decodeEntities(text: string): string {
  return text
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ");
}

/** Quebra o texto em frases, agrupando até caber no limite do serviço. */
function splitChunks(text: string): string[] {
  if (text.length <= MAX_LEN) return [text];
  const parts = text.split(/(?<=[.!?;:])\s+/);
  const chunks: string[] = [];
  let buffer = "";
  for (const part of parts) {
    if (buffer && `${buffer} ${part}`.length > MAX_LEN) {
      chunks.push(buffer.trim());
      buffer = part;
    } else {
      buffer = buffer ? `${buffer} ${part}` : part;
    }
  }
  if (buffer.trim()) chunks.push(buffer.trim());
  return chunks;
}

async function requestChunk(text: string, from: string, to: string): Promise<string> {
  const url = `${ENDPOINT}?q=${encodeURIComponent(text)}&langpair=${from}|${to}&de=${encodeURIComponent(CONTACT)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = (await res.json()) as { responseData?: { translatedText?: string } };
  const out = data?.responseData?.translatedText;
  if (!out || typeof out !== "string" || /MYMEMORY WARNING/i.test(out)) {
    throw new Error("sem resposta do tradutor");
  }
  return decodeEntities(out);
}

/** Traduz um texto (padrão: português → inglês). Lança erro se o serviço falhar. */
export async function translateText(text: string, from = "pt", to = "en"): Promise<string> {
  const clean = (text ?? "").trim();
  if (!clean) return "";
  const translated: string[] = [];
  for (const chunk of splitChunks(clean)) {
    translated.push(await requestChunk(chunk, from, to));
  }
  return translated.join(" ").replace(/\s+/g, " ").trim();
}
