// Teste de ponta a ponta sem precisar da Meta: sobe uma "Meta de mentira" que recebe o que o servidor enviaria
// ao WhatsApp, simula mensagens chegando no webhook (com assinatura válida) e confere cada resposta.
// Uso: npm test
import http from "node:http";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const DADOS = fs.mkdtempSync(path.join(os.tmpdir(), "wa-teste-"));
const P_META = 18901, P_SRV = 18902, PHONE = "123456789", NUM = "5511987654321";
const env = {
  ...process.env, PORT: String(P_SRV), WA_TOKEN: "token-teste", WA_PHONE_ID: PHONE, WA_VERIFY_TOKEN: "verifica-teste",
  WA_APP_SECRET: "segredo-do-app-teste", WA_EXIGIR_PIN: "sim", WA_HASH_SECRET: "segredo-de-hash-com-mais-de-16", WA_DADOS: DADOS,
  PUBLIC_URL: `http://localhost:${P_SRV}`, GRAPH_URL: `http://localhost:${P_META}`, GRAPH_VERSION: "v25.0", ANTHROPIC_API_KEY: "", LOGOS: "nao", WA_ESPERA_MS: "0", GROQ_API_KEY: "chave-teste", STT_URL: `http://localhost:${P_META}/stt`,
};
Object.assign(process.env, { WA_HASH_SECRET: env.WA_HASH_SECRET, WA_DADOS: DADOS });
const V = await import("./vinculos.js");

// ---------- Meta de mentira ----------
const recebidas = [];
let png = null, pdf = null;
const meta = http.createServer((req, res) => {
  const partes = []; req.on("data", (c) => partes.push(c)); req.on("end", () => {
    const corpo = Buffer.concat(partes);
    const j200 = (o) => { res.writeHead(200, { "Content-Type": "application/json" }); res.end(JSON.stringify(o)); };
    if (req.url === "/stt") return j200({ text: "Quanto eu tenho?" });
    if (req.url.endsWith("/aud-1")) return j200({ url: `http://localhost:${P_META}/arquivo-audio`, mime_type: "audio/ogg; codecs=opus", file_size: 1000 });
    if (req.url === "/arquivo-audio") { res.writeHead(200, { "Content-Type": "audio/ogg" }); return res.end(Buffer.from("OggS-teste")); }
    if (req.headers.authorization !== "Bearer token-teste") { res.writeHead(401); return res.end("{}"); }
    if (req.url.endsWith("/media")) { const k = corpo.indexOf("%PDF"); if (k >= 0) { pdf = corpo.subarray(k, corpo.lastIndexOf("%%EOF") + 5); res.writeHead(200, { "Content-Type": "application/json" }); return res.end(JSON.stringify({ id: "midia-pdf" })); } }
    if (req.url.endsWith("/media")) { const i = corpo.indexOf(Buffer.from([0x89, 0x50, 0x4e, 0x47])); png = i >= 0 ? corpo.subarray(i) : null; res.writeHead(200, { "Content-Type": "application/json" }); return res.end(JSON.stringify({ id: "midia-1" })); }
    const j = JSON.parse(corpo.toString()); if (!j.status) recebidas.push(j);
    res.writeHead(200, { "Content-Type": "application/json" }); res.end(JSON.stringify({ messages: [{ id: "wamid.ok" }] }));
  });
});
await new Promise((ok) => meta.listen(P_META, ok));

// ---------- servidor real ----------
const srv = spawn(process.execPath, [path.join(AQUI, "servidor.js")], { env, stdio: ["ignore", "pipe", "pipe"] });
let saida = ""; srv.stdout.on("data", (d) => (saida += d)); srv.stderr.on("data", (d) => (saida += d));
const espera = (ms) => new Promise((ok) => setTimeout(ok, ms));
for (let i = 0; i < 50 && !saida.includes("ouvindo"); i++) await espera(100);

let n = 0, falhas = 0;
const confere = (nome, ok, extra = "") => { n++; if (!ok) falhas++; console.log(`${ok ? "ok  " : "FALHOU"} ${nome}${extra ? " · " + extra : ""}`); };
const base = `http://localhost:${P_SRV}`;
let idMsg = 0;
async function manda(texto, de = NUM, opts = {}) {
  const m = opts.audio ? { from: de, id: "m" + ++idMsg, type: "audio", audio: { id: texto } }
    : opts.botao ? { from: de, id: "m" + ++idMsg, type: "interactive", interactive: { type: "button_reply", button_reply: { id: texto, title: texto.slice(0, 20) } } }
    : { from: de, id: opts.id || "m" + ++idMsg, type: "text", text: { body: texto } };
  const corpo = JSON.stringify({ object: "whatsapp_business_account", entry: [{ changes: [{ value: { messages: [m] } }] }] });
  const sig = "sha256=" + crypto.createHmac("sha256", env.WA_APP_SECRET).update(corpo).digest("hex");
  const antes = recebidas.length;
  const r = await fetch(base + "/webhook", { method: "POST", headers: { "Content-Type": "application/json", "X-Hub-Signature-256": opts.assinatura || sig }, body: corpo });
  for (let i = 0; i < 40 && recebidas.length === antes; i++) await espera(100);
  await espera(150);
  return { status: r.status, novas: recebidas.slice(antes) };
}
const corpoDe = (m) => (m.text && m.text.body) || (m.interactive && m.interactive.body && m.interactive.body.text) || (m.image && m.image.caption) || "";

try {
  // confirmação do webhook
  let r = await fetch(`${base}/webhook?hub.mode=subscribe&hub.verify_token=verifica-teste&hub.challenge=123`);
  confere("Meta confirma o webhook", r.status === 200 && (await r.text()) === "123");
  r = await fetch(`${base}/webhook?hub.mode=subscribe&hub.verify_token=errado&hub.challenge=123`);
  confere("token de verificação errado é recusado", r.status === 403);

  // assinatura
  let x = await manda("oi", NUM, { assinatura: "sha256=" + "0".repeat(64) });
  confere("mensagem com assinatura falsa é recusada", x.status === 401 && x.novas.length === 0);

  // número não ligado
  x = await manda("oi", "5511900000000");
  confere("número não ligado recebe instrução para ativar", /ainda não está ligado/.test(corpoDe(x.novas[0] || {})));

  V.vincular(NUM, "INV-035", "2580");

  x = await manda("oi");
  const menu = x.novas[0] || {};
  confere("oi abre o menu em lista", menu.type === "interactive" && menu.interactive.type === "list" && /Emília/.test(corpoDe(menu)) && menu.interactive.action.sections.flatMap((s) => s.rows).length === 8);

  x = await manda("quanto eu tenho?");
  const cta = x.novas[0] || {};
  const link = cta.interactive && cta.interactive.action && cta.interactive.action.parameters && cta.interactive.action.parameters.url;
  confere("valor pede PIN por botão com link (sem PIN na conversa)", cta.interactive && cta.interactive.type === "cta_url" && /\/pin\?t=/.test(link || ""));

  x = await manda("2580");
  confere("PIN digitado na conversa é recusado", /não digite o PIN na conversa/.test(corpoDe(x.novas[0] || {})));

  const token = new URL(link).searchParams.get("t");
  r = await fetch(`${base}/pin?t=${token}`);
  const pag = await r.text();
  confere("página do PIN abre", r.status === 200 && /Confirme que é você/.test(pag) && r.headers.get("content-security-policy").includes("default-src 'none'"));
  r = await fetch(`${base}/pin`, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: `t=${token}&pin=1111` });
  confere("PIN errado mostra tentativas restantes", /Você tem mais 2/.test(await r.text()));
  let antes = recebidas.length;
  r = await fetch(`${base}/pin`, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: `t=${token}&pin=2580` });
  const fimPin = await r.text();
  for (let i = 0; i < 30 && recebidas.length === antes; i++) await espera(100);
  const saldo = recebidas.slice(antes).map(corpoDe).join("\n");
  confere("PIN certo libera e o WhatsApp recebe o saldo", /PIN confirmado/.test(fimPin) && /Seu patrimônio hoje/.test(saldo), saldo.split("\n").slice(2, 4).join(" "));
  r = await fetch(`${base}/pin`, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: `t=${token}&pin=2580` });
  confere("link do PIN é de uso único", r.status === 410);

  x = await manda("Gráfico da carteira", NUM, { botao: true });
  const img = x.novas.find((m) => m.type === "image");
  confere("botão Gráfico da carteira envia imagem PNG", !!img && img.image.id === "midia-1" && png && png.length > 5000, png ? `${Math.round(png.length / 1024)} KB` : "");
  if (png) fs.writeFileSync(path.join(DADOS, "grafico.png"), png);

  x = await manda("evolução desde o início");
  confere("evolução vira gráfico de linha", x.novas.some((m) => m.type === "image") && /desde o começo/.test(x.novas.map(corpoDe).join(" ")));

  x = await manda("PETR4");
  confere("ativo pelo código", /PETR4/.test(x.novas.map(corpoDe).join(" ")) && /Quantidade/.test(x.novas.map(corpoDe).join(" ")));

  x = await manda("devo vender minhas ações?");
  confere("recusa recomendação", /Não posso recomendar/.test(x.novas.map(corpoDe).join(" ")));

  x = await manda("o que é data-com?");
  confere("dúvida geral pela assistente do site", /Data-com/.test(x.novas.map(corpoDe).join(" ")));

  x = await manda("manda um resumo para eu mandar pro meu assessor");
  const doc = x.novas[0] || {};
  confere("resumo para o assessor vai como PDF encaminhável", x.novas.length === 2 && doc.type === "document" && doc.document.id === "midia-pdf" && pdf && pdf.length > 20000, pdf ? `${Math.round(pdf.length / 1024)} KB` : "");
  if (pdf) fs.writeFileSync(path.join(DADOS, "resumo.pdf"), pdf);

  x = await manda("aud-1", NUM, { audio: true });
  const falas = x.novas.map(corpoDe).join(" ");
  confere("áudio é respondido sem repetir a transcrição", !/Entendi/.test(falas) && /patrimônio hoje|PIN/.test(falas));

  x = await manda("me fala como tá minhas coisas hoje");
  const hoje = x.novas.map(corpoDe).join(" ");
  confere("como estão minhas coisas hoje traz resumo e gráfico", x.novas.some((m) => m.type === "image") && /patrimônio hoje|PIN/.test(hoje));

  x = await manda("oi");
  const segundo = corpoDe(x.novas[0] || {});
  confere("segundo oi vem sem nova apresentação e sem saldo", !/Sou a/.test(segundo) && !/R\$/.test(segundo) && /Escolha uma opção/.test(segundo));
  x = await manda("oi tudo bem emilia");
  confere("saudação nunca expõe o saldo", !/R\$/.test(x.novas.map(corpoDe).join(" ")));
  for (const q of ["Próximos proventos", "Rentabilidade x CDI", "Meus alertas"]) {
    x = await manda(q, NUM, { botao: true });
    confere(`${q}: manda imagem e depois pergunta se quer mais`, x.novas[0] && x.novas[0].type === "image" && /Quer mais alguma coisa/.test(x.novas.map(corpoDe).join(" ")));
  }

  x = await manda("repetida", NUM, { id: "fixa" }); const n1 = x.novas.length;
  x = await manda("repetida", NUM, { id: "fixa" });
  confere("mensagem repetida pela Meta é ignorada", n1 >= 1 && x.novas.length === 0);

  x = await manda("SAIR");
  confere("SAIR desliga e apaga o vínculo", /desligad[oa]/.test(x.novas.map(corpoDe).join(" ")) && V.obter(NUM) === null);

  // modo sem PIN (padrão da demonstração)
  srv.kill(); await espera(300);
  const aberto = spawn(process.execPath, [path.join(AQUI, "servidor.js")], { env: { ...env, WA_EXIGIR_PIN: "" }, stdio: ["ignore", "pipe", "pipe"] });
  let saida2 = ""; aberto.stdout.on("data", (d) => (saida2 += d));
  for (let i = 0; i < 50 && !saida2.includes("ouvindo"); i++) await espera(100);
  x = await manda("quanto eu tenho?", "5511911112222");
  aberto.kill();
  confere("sem PIN, qualquer número recebe o saldo direto", /Seu patrimônio hoje/.test(x.novas.map(corpoDe).join(" ")) && !x.novas.some((m) => m.interactive && m.interactive.type === "cta_url"));

  const vazou = /5511987654321|987654321/.test(saida);
  confere("número completo nunca aparece no log", !vazou);
} catch (e) { falhas++; console.error("erro no teste:", e); }
finally {
  srv.kill(); meta.close();
  console.log(`\n${n - falhas} de ${n} verificações passaram.${png ? " Arquivos em " + DADOS : ""}`);
  process.exitCode = falhas ? 1 : 0;
}
