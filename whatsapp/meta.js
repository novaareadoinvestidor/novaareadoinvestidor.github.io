// Envio de mensagens pela WhatsApp Business Platform (Cloud API) da Meta.
// Documentação: https://developers.facebook.com/docs/whatsapp/cloud-api
import { Resvg } from "@resvg/resvg-js";
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);
const GRAPH = () => `${process.env.GRAPH_URL || "https://graph.facebook.com"}/${process.env.GRAPH_VERSION || "v25.0"}`;
const PHONE_ID = () => process.env.WA_PHONE_ID;
const cabecalho = () => ({ Authorization: `Bearer ${process.env.WA_TOKEN}` });

// Fonte embutida: servidores Linux nem sempre têm fontes, e sem elas o texto do gráfico some.
const PASTA_FONTE = path.join(path.dirname(require.resolve("dejavu-fonts-ttf/package.json")), "ttf");
const FONTES = [path.join(PASTA_FONTE, "DejaVuSans.ttf"), path.join(PASTA_FONTE, "DejaVuSans-Bold.ttf")];

async function chamar(caminho, corpo) {
  const r = await fetch(`${GRAPH()}/${PHONE_ID()}/${caminho}`, {
    method: "POST", headers: { ...cabecalho(), "Content-Type": "application/json" }, body: JSON.stringify({ messaging_product: "whatsapp", ...corpo }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`Meta ${r.status}: ${j.error ? j.error.message : "erro"}`);
  return j;
}

const corta = (t, n) => (t.length > n ? t.slice(0, n - 1) + "…" : t);

export function svgParaPng(svg) {
  const r = new Resvg(svg, { fitTo: { mode: "width", value: 1080 }, font: { fontFiles: FONTES, loadSystemFonts: false, defaultFontFamily: "DejaVu Sans" }, background: "#ffffff" });
  return r.render().asPng();
}

export async function subirImagem(png) {
  const f = new FormData();
  f.append("messaging_product", "whatsapp");
  f.append("type", "image/png");
  f.append("file", new Blob([png], { type: "image/png" }), "grafico.png");
  const r = await fetch(`${GRAPH()}/${PHONE_ID()}/media`, { method: "POST", headers: cabecalho(), body: f });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.id) throw new Error(`Meta mídia ${r.status}`);
  return j.id;
}

export const texto = (para, body) => chamar("messages", { to: para, type: "text", text: { body: corta(body, 4096), preview_url: true } });

// Até 3 botões de resposta rápida. O título tem no máximo 20 caracteres; o id leva o texto completo.
export const botoes = (para, body, lista) => chamar("messages", {
  to: para, type: "interactive",
  interactive: { type: "button", body: { text: corta(body, 1024) }, action: { buttons: lista.slice(0, 3).map((b) => ({ type: "reply", reply: { id: corta(b, 256), title: corta(b, 20) } })) } },
});

// Menu em lista: um botão que abre até 10 opções. O id leva o texto do comando.
export const lista = (para, body, rotulo, secoes) => chamar("messages", {
  to: para, type: "interactive",
  interactive: { type: "list", body: { text: corta(body, 1024) }, action: { button: corta(rotulo, 20), sections: secoes.map(([titulo, itens]) => ({ title: corta(titulo, 24), rows: itens.map(([n, d]) => ({ id: n, title: corta(n, 24), description: corta(d, 72) })) })) } },
});

// Botão que abre um link (usado para o PIN, que nunca é digitado na conversa).
export const botaoLink = (para, body, rotulo, url) => chamar("messages", {
  to: para, type: "interactive",
  interactive: { type: "cta_url", body: { text: corta(body, 1024) }, action: { name: "cta_url", parameters: { display_text: corta(rotulo, 20), url } } },
});

export const imagem = (para, mediaId, legenda) => chamar("messages", { to: para, type: "image", image: { id: mediaId, caption: corta(legenda || "", 1024) } });

// Documento (PDF): sobe como mídia e vai como arquivo encaminhável.
export async function enviarPdf(para, pdf, nome, legenda) {
  const f = new FormData();
  f.append("messaging_product", "whatsapp");
  f.append("type", "application/pdf");
  f.append("file", new Blob([pdf], { type: "application/pdf" }), nome);
  const r = await fetch(`${GRAPH()}/${PHONE_ID()}/media`, { method: "POST", headers: cabecalho(), body: f });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.id) throw new Error(`Meta mídia ${r.status}`);
  return chamar("messages", { to: para, type: "document", document: { id: j.id, filename: nome, caption: corta(legenda || "", 1024) } });
}

// Baixa uma mídia recebida (a Meta devolve um endereço temporário que exige o token).
export async function baixarMidia(id) {
  const info = await fetch(`${GRAPH()}/${encodeURIComponent(id)}`, { headers: cabecalho() }).then((r) => r.json());
  if (!info.url) throw new Error("Meta não devolveu o endereço da mídia");
  if (info.file_size > 16e6) throw new Error("áudio grande demais");
  const r = await fetch(info.url, { headers: cabecalho() });
  if (!r.ok) throw new Error(`Meta download ${r.status}`);
  return { bytes: Buffer.from(await r.arrayBuffer()), tipo: String(info.mime_type || "audio/ogg").split(";")[0] };
}

export const lida = (idMensagem) => chamar("messages", { status: "read", message_id: idMensagem }).catch(() => null);

// Mensagem iniciada pela B3 (fora da janela de 24 h): só com modelo aprovado pela Meta.
export const modelo = (para, nome, parametros, idioma = "pt_BR") => chamar("messages", {
  to: para, type: "template",
  template: { name: nome, language: { code: idioma }, components: parametros.length ? [{ type: "body", parameters: parametros.map((t) => ({ type: "text", text: String(t) })) }] : [] },
});

// ---------- Preparação do número (roda quando o servidor liga) ----------
async function graph(metodo, caminho, corpo) {
  const r = await fetch(`${GRAPH()}/${caminho}`, {
    method: metodo, headers: { ...cabecalho(), ...(corpo ? { "Content-Type": "application/json" } : {}) }, body: corpo ? JSON.stringify(corpo) : undefined,
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`Meta ${r.status}: ${j.error ? `${j.error.message} (${j.error.code})` : "erro"}`);
  return j;
}

// Situação do número na Meta (CONNECTED quando já está pronto para mandar e receber).
export const situacaoNumero = () => graph("GET", `${PHONE_ID()}?fields=display_phone_number,verified_name,status,name_status,code_verification_status,quality_rating`);

// Registra o número na Cloud API. O PIN aqui é a verificação em duas etapas do número (6 dígitos), não o PIN do investidor.
export const registrarNumero = (pin6) => graph("POST", `${PHONE_ID()}/register`, { messaging_product: "whatsapp", pin: pin6 });

// Faz a conta do WhatsApp entregar as mensagens recebidas no webhook deste app.
export const assinarConta = (wabaId) => graph("POST", `${wabaId}/subscribed_apps`);

// ---------- Perfil público do número (foto, recado e descrição) ----------
const lerPerfil = async () => ((await graph("GET", `${PHONE_ID()}/whatsapp_business_profile?fields=about,description,profile_picture_url,websites`)).data || [])[0] || {};

// A foto sobe em duas etapas pela API de upload da Meta e vira um "handle" usado no perfil.
async function subirFotoPerfil(bytes) {
  const app = await graph("GET", "app");
  const sessao = await graph("POST", `${app.id}/uploads?file_length=${bytes.length}&file_type=image/jpeg&file_name=emilia.jpg`);
  const r = await fetch(`${GRAPH()}/${sessao.id}`, { method: "POST", headers: { Authorization: `OAuth ${process.env.WA_TOKEN}`, file_offset: "0" }, body: bytes });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.h) throw new Error(`Meta upload ${r.status}`);
  return j.h;
}

export async function aplicarPerfil(foto, dados) {
  const atual = await lerPerfil();
  const mesmoSite = (atual.websites || []).join() === (dados.websites || []).join();
  if (atual.profile_picture_url && atual.description === dados.description && atual.about === dados.about && mesmoSite) return false;
  const handle = await subirFotoPerfil(foto);
  await graph("POST", `${PHONE_ID()}/whatsapp_business_profile`, { messaging_product: "whatsapp", profile_picture_handle: handle, ...dados });
  return true;
}
