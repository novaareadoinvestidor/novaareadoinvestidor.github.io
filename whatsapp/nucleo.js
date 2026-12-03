// Carrega no Node os mesmos arquivos do site (dados, cálculos da carteira, assistente e o motor do WhatsApp).
// Assim o WhatsApp de verdade responde exatamente como o celular simulado da B3 Pro.
// Os arquivos do site esperam um navegador; aqui eles rodam numa "janela" de mentira, sem tela.
import vm from "node:vm";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const ARQUIVOS = [
  "js/data.js", "js/catalogo.js", "js/edu-b3.js", "js/util.js", "js/mercado.js", "js/carteira.js",
  "js/cripto.js", "js/rentabilidade.js", "js/proventos.js", "js/feed.js", "js/videos.js",
  "js/trilha.js", "js/chat.js", "js/wa-bot.js",
];

function elementoFalso() {
  const el = {
    addEventListener() {}, removeEventListener() {}, setAttribute() {}, removeAttribute() {}, getAttribute() { return null; },
    appendChild() {}, remove() {}, focus() {}, insertAdjacentHTML() {}, querySelector() { return null; }, querySelectorAll() { return []; },
    closest() { return null; }, classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
    style: {}, dataset: {}, innerHTML: "", textContent: "", value: "",
  };
  return el;
}

export function carregarNucleo() {
  const memoria = new Map();
  const janela = {
    console,
    setTimeout, clearTimeout, setInterval, clearInterval,
    localStorage: { getItem: (k) => (memoria.has(k) ? memoria.get(k) : null), setItem: (k, v) => memoria.set(k, String(v)), removeItem: (k) => memoria.delete(k) },
    sessionStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    location: { hash: "", pathname: "/", origin: "", search: "" },
    navigator: { userAgent: "node" },
    innerWidth: 1200, innerHeight: 800, scrollX: 0, scrollY: 0,
    addEventListener() {}, removeEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {} }),
    requestAnimationFrame: (f) => setTimeout(f, 0),
    speechSynthesis: { cancel() {}, speak() {} },
    fetch: () => Promise.reject(new Error("sem rede no núcleo")),
  };
  janela.window = janela;
  janela.self = janela;
  janela.document = {
    getElementById: () => elementoFalso(), querySelector: () => null, querySelectorAll: () => [],
    createElement: () => elementoFalso(), addEventListener() {}, removeEventListener() {},
    body: elementoFalso(), documentElement: Object.assign(elementoFalso(), { clientWidth: 1200 }), activeElement: null,
  };
  // investidor da conversa atual (trocado a cada mensagem, sempre dentro da fila do servidor)
  let investidor = null;
  janela.APP = { id: () => investidor, render() {} };

  const ctx = vm.createContext(janela);
  for (const f of ARQUIVOS) vm.runInContext(fs.readFileSync(path.join(RAIZ, f), "utf8"), ctx, { filename: f });
  for (const nome of ["B3DATA", "WABOT", "CHAT", "CART", "CONSOL", "U"]) if (!janela[nome]) throw new Error(`núcleo: ${nome} não carregou`);

  return {
    WABOT: janela.WABOT,
    CHAT: janela.CHAT,
    existe: (id) => !!janela.B3DATA.investidores[id],
    usar(id) { investidor = id; },
    // dados para os modelos de alerta (já formatados em português)
    proximoProvento() {
      const U = janela.U, an = janela.CART.resumo(investidor).anunciados.slice().sort((x, y) => (x.data < y.data ? -1 : 1))[0];
      return an ? { tk: an.tk, valor: U.brl(an.valor, true), data: U.data(an.data) } : null;
    },
    variacao7d() { const p = janela.CONSOL.resultado(investidor, "7D").pct; return (p >= 0 ? "+" : "−") + janela.U.num(Math.abs(p), 2) + "%"; },
  };
}
