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
    // dados do resumo em PDF, do investidor da conversa
    dadosResumo() {
      const U = janela.U, K = janela.CONSOL, id = investidor, r = janela.CART.resumo(id);
      const its = K.itens(id, true).slice().sort((a, b) => b.valor - a.valor), total = its.reduce((a, i) => a + i.valor, 0);
      const R = (v) => U.brl(v, true), pc = (v) => U.num(v, 1) + "%", sp = (v) => (v >= 0 ? "+" : "−") + U.num(Math.abs(v), 2) + "%";
      const ul = (s) => (s.length ? s[s.length - 1][1] : 0), nome = (x) => x.cod || x.nome, ct = K.contribuicao(id, "30D");
      const top = its.slice(0, 3);
      return {
        total: R(total), dataRef: U.data(janela.B3DATA.dataBase), dataIni: U.data(r.dataIni),
        periodos: [["30D", "Últimos 30 dias"], ["6M", "Últimos 6 meses"], ["12M", "Últimos 12 meses"]].map(([p, rotulo]) => { const x = K.resultado(id, p); return { rotulo, pct: sp(x.pct), valor: (x.ganho >= 0 ? "+" : "−") + R(Math.abs(x.ganho)) }; }),
        ajudou: nome(ct[0]), pesou: nome(ct[ct.length - 1]),
        pizza: janela.WABOT.graficoPizza(id), linha: janela.WABOT.graficoLinha(id, "12M"),
        classes: K.porClasse(id).map((c) => ({ nome: c.nome, valor: R(c.valor), pct: pc(c.pct) })),
        casas: K.porCorretora(id).slice().sort((a, b) => b.valor - a.valor).map((c) => ({ nome: c.nome, valor: R(c.valor), pct: pc(c.pct) })),
        rentab: [["Minha carteira", sp(ul(r.rent))], ["Minha carteira com proventos", sp(ul(r.rentProv))], ["CDI", sp(ul(r.cdi))], ["Ibovespa", sp(ul(r.ibov))]],
        ativos: its.map((i) => {
          const c = i.cod && janela.MERCADO.cotacoes[i.cod], s = c ? c.serie.slice(-90).map((p) => p[1]) : null;
          const cor = (K.porClasse(id).find((k) => k.chave === i.classe || k.nome === i.classe) || {}).cor || "#06377b";
          const perc = (n) => (s && s.length > n ? (s[s.length - 1] / s[s.length - 1 - n] - 1) * 100 : null);
          return {
            nome: nome(i), sigla: /^Tesouro/.test(nome(i)) ? "TD" : /^Deb/.test(nome(i)) ? "DEB" : i.cod && /\d/.test(i.cod) && !/ /.test(i.cod) ? i.cod.replace(/\d+$/, "") : nome(i).split(" ")[0].slice(0, 4).toUpperCase(),
            descricao: c && i.nome !== nome(i) ? i.nome : i.sub === "Titulo publico" ? "Tesouro Direto" : i.classe === "Renda fixa" ? "Renda fixa" : i.nome !== nome(i) ? i.nome : i.classe,
            detalhe: i.tipo === "b3" && i.sub !== "Titulo publico" && i.q && i.preco ? `${U.num(i.q, 0)} x ${R(i.preco)}` : "", casa: i.corretora, cor,
            valor: R(i.valor), peso: total ? (i.valor / total) * 100 : 0, pct: pc(total ? (i.valor / total) * 100 : 0), serie: s,
            var30: perc(21) === null ? null : sp(perc(21)), varDia: c ? sp(c.var) : null, var12: c ? sp(c.var12m) : null,
          };
        }),
        posicoes: its.map((i) => ({ nome: nome(i), detalhe: i.tipo === "b3" && i.sub !== "Titulo publico" && i.q && i.preco ? `${U.num(i.q, 0)} x ${R(i.preco)}` : "—", casa: i.corretora, valor: R(i.valor), pct: pc(total ? (i.valor / total) * 100 : 0) })),
        top: top.map(nome).join(", "), topPct: pc(total ? (top.reduce((a, i) => a + i.valor, 0) / total) * 100 : 0),
        recebidos: R(r.recebidos12.reduce((a, p) => a + p.valor, 0)),
        anunciados: r.anunciados.slice().sort((a, b) => (a.data < b.data ? -1 : 1)).map((p) => ({ tk: p.tk, data: U.data(p.data), valor: R(p.valor) })),
      };
    },
    // dados para os modelos de alerta (já formatados em português)
    proximoProvento() {
      const U = janela.U, an = janela.CART.resumo(investidor).anunciados.slice().sort((x, y) => (x.data < y.data ? -1 : 1))[0];
      return an ? { tk: an.tk, valor: U.brl(an.valor, true), data: U.data(an.data) } : null;
    },
    variacao7d() { const p = janela.CONSOL.resultado(investidor, "7D").pct; return (p >= 0 ? "+" : "−") + janela.U.num(Math.abs(p), 2) + "%"; },
  };
}
