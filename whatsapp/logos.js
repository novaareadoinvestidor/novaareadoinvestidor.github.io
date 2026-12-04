// Logos dos ativos, os mesmos que o site mostra (icons.brapi.dev). Buscados na hora e guardados só em memória.
import { Resvg } from "@resvg/resvg-js";

const guardados = new Map();
const base = () => process.env.LOGOS_URL || "https://icons.brapi.dev/icons";

async function svgDo(cod) {
  if (process.env.LOGOS === "nao" || !/^[A-Z]{4}\d{1,2}$/.test(cod)) return null;
  if (!guardados.has(cod)) {
    guardados.set(cod, fetch(`${base()}/${cod}.svg`, { signal: AbortSignal.timeout(4000) })
      .then(async (r) => { const t = r.ok ? await r.text() : ""; return t.includes("<svg") && t.length < 200000 ? t : null; })
      .catch(() => { guardados.delete(cod); return null; }));
  }
  return guardados.get(cod);
}

export async function logoPng(cod, largura = 96) {
  const s = await svgDo(cod);
  if (!s) return null;
  try { return new Resvg(s, { fitTo: { mode: "width", value: largura } }).render().asPng(); } catch (e) { return null; }
}

// Troca os endereços de logo de uma imagem SVG pelo próprio desenho (o conversor para PNG não acessa a internet).
export async function embutirLogos(svg) {
  const cods = [...new Set([...svg.matchAll(/https:\/\/icons\.brapi\.dev\/icons\/([A-Z0-9]+)\.svg/g)].map((m) => m[1]))];
  for (const cod of cods) {
    const png = await logoPng(cod, 128), re = new RegExp(`<image href="https://icons\\.brapi\\.dev/icons/${cod}\\.svg"[^>]*/>`, "g");
    svg = png ? svg.split(`https://icons.brapi.dev/icons/${cod}.svg`).join(`data:image/png;base64,${png.toString("base64")}`) : svg.replace(re, "");
  }
  return svg;
}
