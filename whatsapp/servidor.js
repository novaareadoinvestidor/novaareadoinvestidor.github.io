// Emília (assistente da B3) no WhatsApp: servidor do webhook da WhatsApp Cloud API (Meta).
//
//   GET  /webhook  confirmação do webhook pela Meta (hub.verify_token)
//   POST /webhook  mensagens recebidas (assinatura X-Hub-Signature-256 conferida com WA_APP_SECRET)
//   GET  /pin      página segura para digitar o PIN (link de uso único, vale 10 minutos)
//   POST /pin      confere o PIN e responde no WhatsApp
//   GET  /saude    para o serviço de hospedagem saber que está no ar
//
// As respostas vêm do mesmo motor do site (js/wa-bot.js), então o WhatsApp responde igual ao celular simulado da B3 Pro.
// Variáveis de ambiente: veja whatsapp/README.md e whatsapp/.env.exemplo.
import http from "node:http";
import fs from "node:fs";
import crypto from "node:crypto";
import { carregarNucleo } from "./nucleo.js";
import * as V from "./vinculos.js";
import * as Meta from "./meta.js";
import { gerarPdf } from "./pdf.js";
import { embutirLogos } from "./logos.js";
import { transcrever, ouveAudio } from "./audio.js";

const E = process.env;
const PORTA = +(E.PORT || 8787);
const SITE = E.SITE_URL || "https://novaareadoinvestidor.github.io/";
const PUBLICO = (E.PUBLIC_URL || E.RENDER_EXTERNAL_URL || `http://localhost:${PORTA}`).replace(/\/$/, ""); // o Render informa o próprio endereço
const nucleo = carregarNucleo();
const W = nucleo.WABOT;
const log = (...a) => console.log(new Date().toISOString(), ...a);

// Sem as chaves da Meta o servidor sobe mesmo assim, em modo "aguardando configuração":
// dá para hospedar antes e colar as chaves depois, sem novo deploy de código.
const FALTANDO = ["WA_TOKEN", "WA_PHONE_ID", "WA_VERIFY_TOKEN", "WA_APP_SECRET", "WA_HASH_SECRET"].filter((v) => !E[v]);
const CONFIGURADO = FALTANDO.length === 0;
if (!CONFIGURADO) console.warn(`Aguardando configuração. Faltam: ${FALTANDO.join(", ")}. Veja whatsapp/README.md.`);

// Demonstração na banca: liga um número já na partida (útil em hospedagem gratuita, que apaga arquivos ao reiniciar).
if (E.WA_HASH_SECRET && E.WA_DEMO_NUMERO && E.WA_DEMO_INV && E.WA_DEMO_PIN && !V.obter(E.WA_DEMO_NUMERO)) { V.vincular(E.WA_DEMO_NUMERO, E.WA_DEMO_INV, E.WA_DEMO_PIN); log("número de demonstração ligado:", V.mascarar(E.WA_DEMO_NUMERO), "→", E.WA_DEMO_INV); }

// ---------------------------------------------------------------- verificação
// Por enquanto a demonstração roda SEM PIN: as carteiras são fictícias e qualquer número que escrever
// conversa com o investidor de teste. WA_EXIGIR_PIN=sim volta a exigir ativação e PIN.
const EXIGIR_PIN = E.WA_EXIGIR_PIN === "sim";
const abertos = new Map();                       // número → vínculo de demonstração (só em memória)
const vinculoDe = (n) => {
  if (EXIGIR_PIN) return V.obter(n);
  if (!abertos.has(n)) abertos.set(n, { inv: E.WA_DEMO_INV || "INV-035", alertas: { ...V.ALERTAS_PADRAO } });
  return abertos.get(n);
};

// ---------------------------------------------------------------- IA (opcional)
// Sem ANTHROPIC_API_KEY o assistente usa só as respostas prontas, como no site publicado.
let ia = null;
if (E.ANTHROPIC_API_KEY) {
  const { default: Anthropic } = await import("@anthropic-ai/sdk");
  const cliente = new Anthropic();
  const MODELO = E.WA_MODEL || "claude-haiku-5-5";
  const SISTEMA = `Você é a Emília, assistente da Área do Investidor da B3 no WhatsApp (protótipo com dados fictícios).
Responda em português do Brasil, simpática e direta, bem curto (até 40 palavras), simples, sem tabelas e sem markdown além de *negrito*.
Use só os números do <contexto>. Nunca invente valores. Se não souber, diga que não sabe.
Nunca recomende comprar, vender ou manter um investimento. Nunca peça senha, CPF ou código.`;
  ia = async (pergunta) => {
    try {
      const r = await cliente.messages.create({
        model: MODELO, max_tokens: 400, system: SISTEMA,
        messages: [{ role: "user", content: `<contexto>${JSON.stringify(nucleo.CHAT.contexto())}</contexto>\n\n${pergunta}` }],
      });
      return r.content.filter((b) => b.type === "text").map((b) => b.text).join("\n").trim() || null;
    } catch (e) { log("IA indisponível:", e.status || "", e.message); return null; }
  };
}

// ---------------------------------------------------------------- estado em memória
const sessoes = new Map();                       // número → sessão do motor (PIN liberado, erros, pedido pendente)
const sessaoDe = (n) => { if (!sessoes.has(n)) sessoes.set(n, W.novaSessao()); const s = sessoes.get(n); if (!EXIGIR_PIN) s.ate = Number.MAX_SAFE_INTEGER; return s; };
const tokensPin = new Map();                     // token → { numero, expira }
const vistos = new Map();                        // id da mensagem → hora (a Meta pode reenviar)
const ritmo = new Map();                         // número → horários das últimas mensagens
const limpar = () => { const t = Date.now(); for (const [k, v] of tokensPin) if (v.expira < t) tokensPin.delete(k); for (const [k, v] of vistos) if (t - v > 3600e3) vistos.delete(k); };
setInterval(limpar, 60e3).unref();
function passouLimite(n) { const t = Date.now(), l = (ritmo.get(n) || []).filter((x) => t - x < 60e3); l.push(t); ritmo.set(n, l); return l.length > 20; }

// O motor usa um investidor "atual"; a fila garante uma conversa por vez.
let fila = Promise.resolve();
const naFila = (f) => (fila = fila.then(f, f));

// ---------------------------------------------------------------- envio da resposta
// Imagem e PDF demoram mais para chegar que texto: espera a Meta confirmar o envio antes de perguntar "mais alguma coisa?".
const aguardando = new Map();                    // id da mensagem enviada → libera a espera
const ESPERA = () => (E.WA_ESPERA_MS === undefined ? 6000 : +E.WA_ESPERA_MS);
function chegou(resposta) {
  const id = resposta && resposta.messages && resposta.messages[0] && resposta.messages[0].id;
  if (!id || !ESPERA()) return Promise.resolve();
  return new Promise((ok) => { const fim = () => { clearTimeout(t); aguardando.delete(id); setTimeout(ok, 700); }; const t = setTimeout(fim, ESPERA()); aguardando.set(id, fim); });
}
async function enviar(para, r) {
  if (r.pedirPin) {
    const token = crypto.randomBytes(24).toString("base64url");
    tokensPin.set(token, { numero: para, expira: Date.now() + 10 * 60e3 });
    return Meta.botaoLink(para, r.texto, "Digitar PIN", `${PUBLICO}/pin?t=${token}`);
  }
  // resposta em duas mensagens: a primeira vai limpa (para encaminhar) e a segunda traz a instrução
  if (r.depois) {
    if (r.pdf) await chegou(await Meta.enviarPdf(para, r.pdf, "Resumo-da-minha-carteira.pdf", "Resumo da minha carteira"));
    else await Meta.texto(para, r.texto);
    return enviar(para, r.depois);
  }
  if (r.lista) return Meta.lista(para, r.texto, "Ver opções", W.OPCOES);
  const lista = (r.botoes || []).filter((b) => b !== "Digitar PIN");
  if (r.img) {
    const id = await Meta.subirImagem(Meta.svgParaPng(await embutirLogos(r.img)));
    const enviada = await Meta.imagem(para, id, r.texto);
    if (lista.length) { await chegou(enviada); await Meta.botoes(para, "Quer mais alguma coisa?", lista); }
    return;
  }
  if (lista.length && r.texto.length <= 1024) return Meta.botoes(para, r.texto, lista);
  return Meta.texto(para, r.texto);
}

function contexto(numero, v) {
  return {
    id: v.inv, site: SITE, sessao: sessaoDe(numero), alertas: v.alertas, ia,
    sair: async () => { V.remover(numero); abertos.delete(numero); sessoes.delete(numero); log("desligado", V.mascarar(numero)); },
  };
}

// Resumo para o assessor: no WhatsApp vai em PDF (se o PDF falhar, segue o texto).
async function comPdf(r) {
  if (!r.depois) return r;
  try { r.pdf = await gerarPdf(nucleo.dadosResumo()); r.depois = { texto: "Prontinho ✅ Para mandar ao assessor, segure o PDF e toque em *Encaminhar*.\n\nQuer mais alguma coisa?", botoes: ["Menu"] }; }
  catch (e) { log("não deu para gerar o PDF:", e.message); }
  return r;
}

async function tratarMensagem(m) {
  const numero = m.from;
  if (vistos.has(m.id)) return; vistos.set(m.id, Date.now());
  Meta.lida(m.id);
  let txt = m.type === "text" ? m.text.body
    : m.type === "interactive" ? (m.interactive.button_reply || m.interactive.list_reply || {}).id
    : m.type === "button" ? (m.button.payload || m.button.text) : null;
  if (passouLimite(numero)) return log("limite de mensagens", V.mascarar(numero));
  if (m.type === "audio") {
    if (!ouveAudio()) return Meta.texto(numero, "Ainda não consigo ouvir áudio por aqui. Pode escrever a sua pergunta?");
    try { txt = await transcrever(m.audio.id); } catch (e) { log("áudio não transcrito:", e.message); }
    if (!txt) return Meta.texto(numero, "Não consegui entender o áudio. Pode gravar de novo ou escrever?");
    log("áudio transcrito", V.mascarar(numero));
  }
  if (!txt) return Meta.texto(numero, "Por enquanto eu entendo texto e áudio. Escreva *menu* para ver as opções.");
  const v = vinculoDe(numero);
  if (!v) return Meta.texto(numero, `Este número ainda não está ligado a uma conta da Área do Investidor.\n\nPara ativar, entre na Área do Investidor, abra *B3 Pro › Emília no WhatsApp* e siga os passos: ${SITE}#/pro/whatsapp\n\nA B3 nunca pede senha, CPF ou código por mensagem.`);
  const r = await naFila(async () => { nucleo.usar(v.inv); return comPdf(await W.responder(String(txt).slice(0, 500), contexto(numero, v))); });
  log("respondido", V.mascarar(numero), r.pedirPin ? "(pediu PIN)" : r.img ? "(gráfico)" : "");
  await enviar(numero, r);
}

// ---------------------------------------------------------------- página do PIN
const pagina = (titulo, corpo) => `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${titulo}</title>
<style>body{margin:0;font-family:system-ui,-apple-system,sans-serif;background:#f4f6fa;color:#14213d;display:grid;place-items:center;min-height:100vh}main{background:#fff;border-radius:18px;padding:28px 24px;max-width:360px;width:calc(100% - 32px);box-shadow:0 8px 30px rgba(16,32,64,.1);text-align:center}h1{font-size:20px;margin:6px 0 8px}p{color:#44526b;font-size:15px}input{width:100%;box-sizing:border-box;height:56px;font-size:28px;letter-spacing:.5em;text-align:center;border:1px solid #cbd3df;border-radius:12px;margin:12px 0}button{width:100%;height:50px;border:0;border-radius:25px;background:#06377b;color:#fff;font-size:17px;font-weight:600}.erro{color:#b3261e}.marca{font-weight:800;color:#06377b;letter-spacing:.04em}small{display:block;margin-top:14px;color:#6b7890}</style></head><body><main><div class="marca">[B]³ Área do Investidor</div>${corpo}</main></body></html>`;
const formPin = (t, erro) => pagina("Confirme seu PIN", `<h1>Confirme que é você</h1><p>Digite o PIN de 4 dígitos que você criou ao ativar a Emília no WhatsApp.</p>${erro ? `<p class="erro" role="alert">${erro}</p>` : ""}
<form method="post" action="/pin" autocomplete="off"><input type="hidden" name="t" value="${t}"><input name="pin" type="password" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" required autofocus aria-label="PIN de 4 dígitos"><button>Confirmar</button></form><small>O PIN não fica salvo na conversa. A B3 nunca pede seu PIN por mensagem.</small>`);
const fim = (msg) => pagina("Emília · B3", `<h1>${msg}</h1><p>Pode voltar para o WhatsApp.</p>`);

async function tratarPin(req, res, corpo) {
  const p = new URLSearchParams(corpo), t = p.get("t") || "", pin = p.get("pin") || "", tok = tokensPin.get(t);
  if (!tok || tok.expira < Date.now()) return responder(res, 410, fim("Este link expirou. Peça de novo no WhatsApp."));
  const { numero } = tok, v = V.obter(numero);
  if (!v) { tokensPin.delete(t); return responder(res, 410, fim("Este número não está mais ligado.")); }
  const ok = V.conferirPin(numero, pin);
  const r = await naFila(async () => { nucleo.usar(v.inv); const x = W.confirmarPin(ok, contexto(numero, v)); if (x.ok) await comPdf(x.ok); return x; });
  if (r.erro) return responder(res, 200, formPin(t, r.erro));
  tokensPin.delete(t);
  await enviar(numero, r.ok || r.bloqueou).catch((e) => log("erro ao enviar:", e.message));
  log(r.ok ? "PIN confirmado" : "bloqueado por PIN", V.mascarar(numero));
  return responder(res, 200, fim(r.ok ? "PIN confirmado" : "Acesso bloqueado por 15 minutos"));
}

// ---------------------------------------------------------------- HTTP
function responder(res, status, corpo, tipo = "text/html; charset=utf-8") {
  res.writeHead(status, {
    "Content-Type": tipo, "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", "Referrer-Policy": "no-referrer", "X-Frame-Options": "DENY",
    "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'",
  });
  res.end(corpo);
}
function lerCorpo(req, max = 1e6) {
  return new Promise((ok, erro) => { const partes = []; let n = 0;
    req.on("data", (c) => { n += c.length; if (n > max) { erro(new Error("corpo grande demais")); req.destroy(); } else partes.push(c); });
    req.on("end", () => ok(Buffer.concat(partes))); req.on("error", erro); });
}
function assinaturaValida(bruto, cab) {
  const esperado = "sha256=" + crypto.createHmac("sha256", E.WA_APP_SECRET).update(bruto).digest("hex");
  const a = Buffer.from(String(cab || "")), b = Buffer.from(esperado);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

const servidor = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://x");
  try {
    if (req.method === "GET" && url.pathname === "/saude") return responder(res, 200, JSON.stringify({ ok: true, configurado: CONFIGURADO, faltando: FALTANDO, ia: !!ia, audio: ouveAudio() }), "application/json");
    if (!CONFIGURADO) return responder(res, 503, "aguardando configuração (veja /saude)", "text/plain");
    if (req.method === "GET" && url.pathname === "/webhook") {
      const ok = url.searchParams.get("hub.mode") === "subscribe" && url.searchParams.get("hub.verify_token") === E.WA_VERIFY_TOKEN;
      return responder(res, ok ? 200 : 403, ok ? url.searchParams.get("hub.challenge") || "" : "proibido", "text/plain");
    }
    if (req.method === "POST" && url.pathname === "/webhook") {
      const bruto = await lerCorpo(req);
      if (!assinaturaValida(bruto, req.headers["x-hub-signature-256"])) { log("assinatura inválida"); return responder(res, 401, "assinatura inválida", "text/plain"); }
      responder(res, 200, "ok", "text/plain"); // a Meta precisa do 200 rápido; o processamento segue depois
      const dados = JSON.parse(bruto.toString("utf8"));
      for (const ent of dados.entry || []) for (const ch of ent.changes || []) for (const m of (ch.value && ch.value.messages) || [])
        tratarMensagem(m).catch((e) => log("erro na mensagem:", e.message));
      // status de entrega das mensagens enviadas (ajuda a descobrir por que algo não chegou)
      for (const ent of dados.entry || []) for (const ch of ent.changes || []) for (const st of (ch.value && ch.value.statuses) || [])
      {
        if (aguardando.has(st.id) && st.status !== "read") aguardando.get(st.id)();
        log("status", st.status, V.mascarar(st.recipient_id || ""), (st.errors || []).map((e) => `erro ${e.code}: ${e.title}${e.error_data && e.error_data.details ? " · " + e.error_data.details : ""}`).join(" | "));
      }
      log("webhook recebido:", (dados.entry || []).flatMap((e) => (e.changes || []).map((c) => c.field)).join(","));
      return;
    }
    if (url.pathname === "/pin") {
      if (req.method === "GET") { const t = url.searchParams.get("t") || "", tok = tokensPin.get(t);
        return tok && tok.expira > Date.now() ? responder(res, 200, formPin(t.replace(/[^\w-]/g, ""))) : responder(res, 410, fim("Este link expirou. Peça de novo no WhatsApp.")); }
      if (req.method === "POST") return tratarPin(req, res, (await lerCorpo(req, 4096)).toString("utf8"));
    }
    responder(res, 404, "não encontrado", "text/plain");
  } catch (e) { log("erro:", e.message); if (!res.headersSent) responder(res, 500, "erro", "text/plain"); }
});

servidor.listen(PORTA, () => log(`Emília (WhatsApp) ouvindo na porta ${PORTA} · ${CONFIGURADO ? "Meta configurada" : "aguardando as chaves da Meta"} · IA ${ia ? "ligada" : "desligada (respostas prontas)"} · áudio ${ouveAudio() ? "ligado" : "sem GROQ_API_KEY"}`));

// No Render gratuito o serviço dorme após 15 min sem visitas. Chamar o próprio endereço público o mantém acordado.
// RENDER_EXTERNAL_URL é preenchida pelo Render; fora dele (e nos testes) nada acontece.
if (E.RENDER_EXTERNAL_URL) setInterval(() => { fetch(E.RENDER_EXTERNAL_URL + "/saude").catch((e) => log("não deu para se manter acordado:", e.message)); }, 10 * 60 * 1000).unref();

// Ao ligar: confere o número na Meta, registra se ainda não estiver pronto e assina a conta no webhook.
// Assim um número novo fica pronto só trocando WA_PHONE_ID (e WA_WABA_ID) no Render, sem mexer no token.
async function prepararNumero() {
  if (!CONFIGURADO || E.WA_PREPARAR === "nao" || !/^https:/.test(E.GRAPH_URL || "https:")) return;
  try {
    // aceita mais de um ID separado por vírgula (a Meta separa conta do WhatsApp e conta de mensagens)
    for (const id of String(E.WA_WABA_ID || "").split(",").map((x) => x.trim()).filter(Boolean)) {
      try { await Meta.assinarConta(id); log("conta assinada no webhook:", id); }
      catch (e) { log("não deu para assinar a conta", id, "·", e.message); }
    }
  } catch (e) { log("não deu para assinar a conta:", e.message); }
  try {
    let s = await Meta.situacaoNumero();
    log("número na Meta:", (s.display_phone_number || "").replace(/\d(?=\d{4})/g, "•"), "· status", s.status, "· nome", s.verified_name, `(${s.name_status})`);
    if (s.status !== "CONNECTED") {
      // PIN de duas etapas do número: vem de WA_REGISTRO_PIN ou é derivado do segredo do servidor (nunca aparece no log).
      const pin6 = /^\d{6}$/.test(E.WA_REGISTRO_PIN || "") ? E.WA_REGISTRO_PIN
        : String(parseInt(crypto.createHmac("sha256", E.WA_HASH_SECRET).update("registro-numero").digest("hex").slice(0, 8), 16) % 1e6).padStart(6, "0");
      await Meta.registrarNumero(pin6);
      s = await Meta.situacaoNumero();
      log("número registrado na Cloud API · status agora", s.status);
    }
  } catch (e) { log("não deu para preparar o número:", e.message); }
  try {
    const mudou = await Meta.aplicarPerfil(fs.readFileSync(new URL("./perfil.jpg", import.meta.url)), {
      about: "Emília · assistente de investimentos (protótipo acadêmico)",
      description: "Oi! Sou a Emília, assistente de investimentos. Protótipo acadêmico do squad Satoshis (Link School of Business). Não é um serviço oficial. Dados fictícios.",
      vertical: "EDU", websites: [SITE],
    });
    log(mudou ? "perfil do WhatsApp atualizado (foto e descrição)" : "perfil do WhatsApp já estava em dia");
  } catch (e) { log("não deu para atualizar o perfil:", e.message); }
}
prepararNumero();
export default servidor;
