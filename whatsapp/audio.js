// Áudio no WhatsApp: baixa a mensagem de voz na Meta e transforma em texto (Whisper, pela API da Groq).
// Sem GROQ_API_KEY a Emília avisa que ainda não consegue ouvir. O áudio não é guardado.
import { baixarMidia } from "./meta.js";

const URL_STT = () => process.env.STT_URL || "https://api.groq.com/openai/v1/audio/transcriptions";
export const ouveAudio = () => !!process.env.GROQ_API_KEY;

export async function transcrever(idMidia) {
  const { bytes, tipo } = await baixarMidia(idMidia);
  const f = new FormData();
  f.append("file", new Blob([bytes], { type: tipo }), tipo.includes("mp4") ? "audio.m4a" : tipo.includes("mpeg") ? "audio.mp3" : "audio.ogg");
  f.append("model", process.env.STT_MODEL || "whisper-large-v3-turbo");
  f.append("language", "pt");
  f.append("response_format", "json");
  f.append("temperature", "0");
  f.append("prompt", "Pergunta de um investidor brasileiro: saldo, carteira, gráfico, proventos, CDI, Ibovespa, Tesouro Direto, FIIs, PETR4, MXRF11, resumo para o assessor.");
  const r = await fetch(URL_STT(), { method: "POST", headers: { Authorization: `Bearer ${process.env.GROQ_API_KEY}` }, body: f, signal: AbortSignal.timeout(30000) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`transcrição ${r.status}${j.error ? ": " + j.error.message : ""}`);
  return String(j.text || "").trim();
}
