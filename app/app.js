/* B3 Investidor — app (PWA), versão 2.
 * Mesma base de dados, cálculos e visual do site (../js e ../css), em formato de aplicativo de celular.
 * Abas: Início · Carteira · Proventos · Bolsa · Menu. Telas internas abrem por cima, com botão de voltar.
 * Cotações de índices, moedas, cripto e ranking da B3 são REAIS (widgets do TradingView); a carteira usa dados de teste.
 */
(function () {
  const D = window.B3DATA, C = window.CATALOGO, U = window.U, M = window.MERCADO, CH = window.CH, K = window.CONSOL, CR = window.CRIPTO;
  const RT = window.RENT, P = window.PROV, F = window.FEED, VD = window.VIDEOS, L = window.LISTADOS || [];
  const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
  const qs = new URLSearchParams(location.search).get("inv");
  if (qs && D.investidores[qs]) U.store.set("inv", qs);
  let invId = U.store.get("inv", "INV-035"); if (!D.investidores[invId]) invId = "INV-035";

  // ---------- preferências do app ----------
  const cfg = () => Object.assign({ bio: true, geo: false, notif: true }, U.store.get("app:cfg", {}));
  const setCfg = (k, v) => { const c = cfg(); c[k] = v; U.store.set("app:cfg", c); };
  const nome = () => U.store.get("app:nome", "");
  const WIDGETS = [["assistente", "Emília, sua assistente"], ["carteira", "Minha carteira"], ["indices", "Índices do mercado"], ["acesso", "Acesso rápido"], ["evolucao", "Evolução patrimonial"], ["ativos", "Seus ativos hoje"], ["eventos", "Próximos eventos"], ["aulas", "Continue aprendendo"], ["cursos", "Cursos para você"], ["noticias", "Notícias e conteúdos"]];
  function widgets() {
    const salvo = U.store.get("app:widgets", null), ids = WIDGETS.map((w) => w[0]);
    const lista = (salvo || ids.map((id) => ({ id, on: true }))).filter((w) => ids.includes(w.id));
    ids.forEach((id) => { if (!lista.some((w) => w.id === id)) (id === "assistente" ? lista.unshift({ id, on: true }) : lista.push({ id, on: true })); });
    return lista;
  }

  // ---------- ícones ----------
  const ic = (d, w = 22) => `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const I = {
    inicio: ic('<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>'),
    invest: ic('<path d="M21 12A9 9 0 1 1 12 3v9z"/><path d="M15 3.5A9 9 0 0 1 20.5 9H15z"/>'),
    proventos: ic('<circle cx="12" cy="12" r="9"/><path d="M14.5 9.5c-.5-1-1.5-1.5-2.5-1.5-1.5 0-2.5.8-2.5 2s1 1.6 2.5 2 2.5.8 2.5 2-1 2-2.5 2c-1.2 0-2.2-.6-2.6-1.6M12 6v2m0 8v2"/>'),
    bolsa: ic('<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 6-6"/>'),
    menu: ic('<path d="M4 6h16M4 12h16M4 18h16"/>'),
    olho: ic('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>', 20),
    olhoX: ic('<path d="M3 3l18 18M10.6 5.1A10.4 10.4 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6"/>', 20),
    sino: ic('<path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10.3 20a2 2 0 0 0 3.4 0"/>', 20),
    voltar: ic('<path d="m15 18-6-6 6-6"/>', 24),
    chev: ic('<path d="m9 18 6-6-6-6"/>', 18),
    busca: ic('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>', 18),
    estrela: ic('<path d="M12 3l2.6 5.6L20 9.3l-4 4 1 5.7-5-2.8-5 2.8 1-5.7-4-4 5.4-.7z"/>', 20),
    face: ic('<path d="M7 3H5a2 2 0 0 0-2 2v2M17 3h2a2 2 0 0 1 2 2v2M7 21H5a2 2 0 0 1-2-2v-2M17 21h2a2 2 0 0 0 2-2v-2"/><path d="M9 9v1M15 9v1M12 9v4h-1M9 16c1.7 1.3 4.3 1.3 6 0"/>', 52),
  };
  // ícones de linha no padrão do site (substituem os emojis em botões, menus e listas)
  const SV = {
    "🧾": '<path d="M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
    "💰": '<circle cx="12" cy="12" r="9"/><path d="M14.5 9.5c-.5-1-1.5-1.5-2.5-1.5-1.5 0-2.5.8-2.5 2s1 1.6 2.5 2 2.5.8 2.5 2-1 2-2.5 2c-1.2 0-2.2-.6-2.6-1.6M12 6v2m0 8v2"/>',
    "📈": '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 6-6"/><path d="M15 8h5v5"/>',
    "🏛": '<path d="M3 21h18M4 10h16M12 3 3 8h18z"/><path d="M6 10v8M10 10v8M14 10v8M18 10v8"/>',
    "🎓": '<path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/>',
    "📅": '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
    "📄": '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',
    "✦": '<path d="M12 3l1.9 5.6 5.6 1.9-5.6 1.9L12 18l-1.9-5.6-5.6-1.9 5.6-1.9z"/>',
    "✨": '<path d="M12 3l1.9 5.6 5.6 1.9-5.6 1.9L12 18l-1.9-5.6-5.6-1.9 5.6-1.9z"/>',
    "💼": '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/>',
    "⭐": '<path d="M12 3l2.6 5.6L20 9.3l-4 4 1 5.7-5-2.8-5 2.8 1-5.7-4-4 5.4-.7z"/>',
    "🗞": '<path d="M4 4h13v16H6a2 2 0 0 1-2-2z"/><path d="M17 8h3v10a2 2 0 0 1-2 2M8 8h5M8 12h5M8 16h5"/>',
    "📰": '<path d="M4 4h13v16H6a2 2 0 0 1-2-2z"/><path d="M17 8h3v10a2 2 0 0 1-2 2M8 8h5M8 12h5M8 16h5"/>',
    "🧭": '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
    "🔐": '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    "🔔": '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10.3 20a2 2 0 0 0 3.4 0"/>',
    "📍": '<path d="M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>',
    "🙈": '<path d="M3 3l18 18M10.6 5.1A10.4 10.4 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6"/>',
    "⚙": '<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
    "❓": '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01"/>',
    "📜": '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
    "🖥": '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
    "↩": '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 16l-4-4 4-4M6 12h10"/>',
    "📊": '<path d="M4 20V10M10 20V4M16 20v-7M2 20h20"/>',
    "🔁": '<path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>',
    "⚠": '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
    "🗳": '<path d="M4 14h16v6H4z"/><path d="m8 9 3 3 5-6"/>',
    "📘": '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
    "🎬": '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3z"/>',
    "🧮": '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01M8 18h.01M12 18h.01M16 18h.01"/>',
    "🥧": '<path d="M21 12A9 9 0 1 1 12 3v9z"/><path d="M15 3.5A9 9 0 0 1 20.5 9H15z"/>',
    "📌": '<path d="M9 4h6l-1 6 3 3H7l3-3z"/><path d="M12 13v8"/>',
    "👀": '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    "🛎": '<path d="M4 18h16M6 18a6 6 0 0 1 12 0M12 9V7M10 7h4"/>',
    "💭": '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.4A8 8 0 1 1 21 12z"/>',
    "🚀": '<path d="M5 15c-1.5 1.5-2 5-2 5s3.5-.5 5-2M14 4c3-1 6-1 6-1s0 3-1 6l-7 7-5-5z"/><circle cx="15" cy="9" r="1.5"/>',
    "📉": '<path d="M3 3v18h18"/><path d="m7 9 4 4 3-3 6 6"/><path d="M15 16h5v-5"/>',
    "⏳": '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    "📡": '<path d="M4.9 19.1A10 10 0 0 1 4.9 4.9M19.1 4.9a10 10 0 0 1 0 14.2M7.8 16.2a6 6 0 0 1 0-8.4M16.2 7.8a6 6 0 0 1 0 8.4"/><circle cx="12" cy="12" r="2"/>',
    "🔎": '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    "📗": '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 9h16M4 15h16M10 3v18"/>',
    "✂": '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12"/>',
    "👍": '<path d="M7 10v11M15 5.9 14 10h5.8a2 2 0 0 1 2 2.3l-1.4 7a2 2 0 0 1-2 1.7H7V10l4-8a3 3 0 0 1 4 3.9z"/>',
    "👎": '<path d="M17 14V3M9 18.1l1-4.1H4.2a2 2 0 0 1-2-2.3l1.4-7A2 2 0 0 1 5.6 3H17v11l-4 8a3 3 0 0 1-4-3.9z"/>',
    "🏆": '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
    "🍕": '<path d="M21 12A9 9 0 1 1 12 3v9z"/><path d="M15 3.5A9 9 0 0 1 20.5 9H15z"/>',
    "🤝": '<path d="M11 17l2 2a1.4 1.4 0 0 0 2-2M14 14l2.5 2.5a1.4 1.4 0 0 0 2-2l-3.9-3.9a2.8 2.8 0 0 0-4 0l-.9.9a1.4 1.4 0 0 1-2-2l2.8-2.8a5 5 0 0 1 6 0l.7.4L21 6M3 6l5 5M21 13l-2 2M3 13l5 5"/>',
    "🌳": '<path d="M12 22v-7M9 18h6"/><path d="M12 2a6 6 0 0 0-5.7 7.9A4.5 4.5 0 0 0 8.5 18h7a4.5 4.5 0 0 0 2.2-8.1A6 6 0 0 0 12 2z"/>',
    "☃": '<path d="M3 3v18h18"/><path d="M7 16c3 0 5-1 7-4s4-6 6-7"/>',
    "🧺": '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    "🎢": '<path d="M3 12h3l3-8 6 16 3-8h3"/>',
    "🪙": '<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>',
  };
  const svIc = (e, w = 22) => { const d = SV[String(e).replace(/️/g, "").trim()]; return d ? ic(d, w) : null; };
  function iconizar(raiz) {
    if (!raiz) return;
    raiz.querySelectorAll(".lg.ap-ic, .ap-acoes span, .ap-vazio-ic, .ap-row > span.lg, .ap-bora > .lg, .ap-aulas-banner > span:first-child, .alert > .ic, [data-ic]").forEach((el) => {
      if (el.querySelector("img, svg") || el.children.length) return;
      const s = svIc(el.textContent, el.classList.contains("ap-vazio-ic") ? 34 : 22); if (!s) return;
      el.innerHTML = s; el.classList.add("ap-svg"); el.style.fontSize = "";
    });
    // rede de segurança: textos que vêm de módulos compartilhados com o site não levam emoji no app
    const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT); const re = /(?![↗↑↓→←✓★☆▲▼▶⬇↺✕])\p{Extended_Pictographic}\uFE0F?(\u200D\p{Extended_Pictographic}\uFE0F?)*\s?/gu;
    for (let n = w.nextNode(); n; n = w.nextNode()) if (re.test(n.nodeValue)) { re.lastIndex = 0; n.nodeValue = n.nodeValue.replace(re, ""); }
  }
  const TABS = [["inicio", "Início"], ["invest", "Carteira"], ["proventos", "Proventos"], ["bolsa", "Bolsa"], ["menu", "Menu"]];
  // rotas usadas pela assistente de IA (iguais às do site) → telas do app
  const ALIAS = { carteira: "invest", "visao-geral": "inicio", mercado: "bolsa", aprender: "aulas", "para-voce": "noticias", relatorios: "relatorios", conta: "menu", tutoriais: "ajuda", recebimentos: "proventos", calendario: "eventos" };

  // ---------- helpers visuais ----------
  const fmtY = (v, eixo) => (U.state.hide ? (eixo ? "•••" : "R$ ••••") : eixo ? (U.compacto ? U.compacto(v) : U.num(v, 0)) : U.brl(v));
  const fmtPctY = (v, eixo) => (eixo ? U.num(v, 0) + "%" : (v >= 0 ? "+" : "") + U.num(v, 2) + "%");
  const sinalBrl = (v) => (U.state.hide ? "R$ ••••" : (v >= 0 ? "+" : "−") + U.brl(Math.abs(v)));
  const PALETA = ["#06377b", "#0e7c86", "#7a3db8", "#c27c0e", "#2e8b57", "#c2410c", "#4f6d9a", "#9b2c5e", "#5f7d1f", "#2a6f97"];
  const corItem = (x) => (x.tipo === "cripto" ? (CR.MOEDAS[x.cod] || {}).cor || "#f7931a" : K.CORES[x.classe] || "#06377b");
  const tickerVisivel = (cod) => /^[A-Z0-9]{4}\d{1,2}$/.test(cod);
  const LOGO_TD = "https://www.tesourodireto.com.br/documents/20117/361905/td-logo/b6c3ea54-b264-eb12-8851-e763fecb8761";
  const logoTk = (cod, corBg) => /^Tesouro/.test(cod) ? `<span class="lg lg-td">TD<img src="${LOGO_TD}" alt="" loading="lazy" onerror="this.remove()"></span>` : `<span class="lg" style="background:${corBg || "#06377b"}">${U.esc(cod.replace("Tesouro ", "TD").slice(0, 4))}${tickerVisivel(cod) ? `<img src="https://icons.brapi.dev/icons/${encodeURIComponent(cod)}.svg" alt="" loading="lazy" onerror="this.remove()">` : ""}</span>`;
  const logo = (x) => (x.tipo === "rf" ? `<span class="lg" style="background:${corItem(x)}">${U.esc(x.cod.slice(0, 3).toUpperCase())}</span>` : logoTk(x.cod, corItem(x)));
  const nomeItem = (x) => (x.tipo === "rf" ? x.nome : x.cod);
  const hrefItem = (x) => (x.tipo === "rf" ? "#/invest" : "#/ativo/" + U.slug(x.cod));
  const row = (href, esq, tit, sub, dir, extra = "") => `<a class="ap-row" href="${href}"${extra}>${esq}<div class="grow"><b>${tit}</b><span>${sub}</span></div><div class="ap-right">${dir}</div></a>`;
  const sec = (titulo, link, corpo, id) => `<section class="ap-sec"${id ? ` id="${id}"` : ""}><div class="ap-sec-h"><h2>${titulo}</h2>${link || ""}</div>${corpo}</section>`;
  const seg = (attr, atual, opcoes, cls = "") => `<div class="seg ap-seg ${cls}" role="group">${opcoes.map(([k, t]) => `<button type="button" data-${attr}="${k}" aria-pressed="${k === atual}">${t}</button>`).join("")}</div>`;
  // Reaproveita uma tela do site dentro do app: tira o cabeçalho, as sub-abas e o seletor de instituição do site
  const V = window.VIEWS;
  function embutir(html) {
    const t = document.createElement("div"); t.innerHTML = html;
    t.querySelectorAll(".page-head, nav.subtabs, fieldset.inst-sel").forEach((e) => e.remove());
    // links do site que têm tela própria no app
    return `<div class="ap-site">${t.innerHTML.replace(/#\/mercado\/(comparar|destaques|ofertas)/g, "#/$1").replace(/#\/carteira\/rentabilidade/g, "#/graficos")}</div>`;
  }
  const vazio = (emoji, titulo, texto, acao = "") => `<div class="ap-vazio"><div class="ap-vazio-ic">${emoji}</div><b>${titulo}</b><p>${texto}</p>${acao}</div>`;
  const dataBox = (d) => `<div class="date-box"><b>${d.slice(8)}</b><span>${U.MESES[+d.slice(5, 7) - 1]}</span></div>`;
  const itens = (id) => K.itens(id, true);
  const total = (id) => itens(id).reduce((a, x) => a + x.valor, 0);
  // variação do dia, da semana, do mês e desde a compra (preço atual ÷ preço médio), igual ao site
  function variacoes(x) {
    const ini = RT.posicao(invId, x).preco;
    if (x.tipo === "cripto") { const ch = (CR.MOEDAS[x.cod] || {}).ch || {}; return { d1: ch.d1 ?? 0, d7: ch.d7 ?? 0, d30: ch.d30 ?? 0, ini }; }
    const c = M.cotacoes[x.cod]; if (!c) return null; const s = c.serie, n = s.length, v = (k) => (s[n - 1][1] / s[n - 1 - k][1] - 1) * 100;
    return { d1: c.var, d7: v(5), d30: v(21), ini };
  }
  const PER_MOV = [["d1", "Hoje"], ["d7", "Semana"], ["d30", "Mês"], ["ini", "Desde o início"]];
  const PER_TXT = { d1: "hoje", d7: "na semana", d30: "no mês", ini: "desde o início" };
  function spark(x) {
    if (x.tipo === "cripto") { const ch = (CR.MOEDAS[x.cod] || {}).ch || {}, p = 100; return [p / (1 + (ch.d30 || 0) / 100), p / (1 + (ch.d7 || 0) / 100), p / (1 + (ch.d1 || 0) / 100), p]; }
    const c = M.cotacoes[x.cod]; return c ? c.serie.slice(-30).map((s) => s[1]) : null;
  }
  const rv = (id) => itens(id).filter((x) => (x.tipo === "b3" && M.cotacoes[x.cod]) || x.tipo === "cripto"); // inclui Tesouro Direto
  const infoAtivo = (tk) => { const c = C.ativos[tk]; if (c) return { nome: c.nome, setor: c.setor, tipo: c.tipo, ind: c.ind }; const l = L.find((a) => a[0] === tk); if (l) return { nome: l[1], setor: l[3], tipo: l[2] }; const m = CR.MOEDAS[tk]; return m ? { nome: m.nome, setor: "ETF de Criptomoedas", tipo: "etf" } : null; };

  // ---------- widgets reais do TradingView (carregam quando aparecem na tela) ----------
  function tv(el, tipo, conf) {
    if (!el) return;
    el.innerHTML = '<div class="tv-load">Carregando cotações ao vivo…</div>';
    const montar = () => {
      const box = document.createElement("div"); box.className = "tradingview-widget-container"; box.style.height = "100%";
      const w = document.createElement("div"); w.className = "tradingview-widget-container__widget"; w.style.height = "100%"; box.appendChild(w);
      const s = document.createElement("script"); s.async = true; s.src = `https://s3.tradingview.com/external-embedding/embed-widget-${tipo}.js`;
      s.text = JSON.stringify(Object.assign({ locale: "br", colorTheme: "light", isTransparent: true, width: "100%", height: "100%" }, conf));
      box.appendChild(s); el.innerHTML = ""; el.appendChild(box);
    };
    if (!("IntersectionObserver" in window)) return montar();
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); montar(); } }, { root: $("#app"), rootMargin: "300px" });
    io.observe(el);
  }
  const SIMBOLOS = {
    Brasil: [["BMFBOVESPA:IBOV", "Ibovespa"], ["BMFBOVESPA:IFIX", "IFIX"], ["BMFBOVESPA:SMLL", "Small Caps"], ["BMFBOVESPA:IDIV", "Dividendos"]],
    EUA: [["FOREXCOM:SPXUSD", "S&P 500"], ["FOREXCOM:NSXUSD", "Nasdaq 100"], ["FOREXCOM:DJI", "Dow Jones"]],
    Moedas: [["FX_IDC:USDBRL", "Dólar"], ["FX_IDC:EURBRL", "Euro"], ["FX_IDC:GBPBRL", "Libra"], ["FX:EURUSD", "Euro/Dólar"]],
    Cripto: [["BINANCE:BTCBRL", "Bitcoin"], ["BINANCE:ETHBRL", "Ethereum"], ["BINANCE:SOLBRL", "Solana"]],
  };
  const fita = (el) => tv(el, "ticker-tape", { displayMode: "adaptive", showSymbolLogo: true, symbols: [].concat(SIMBOLOS.Brasil.slice(0, 2), SIMBOLOS.EUA, SIMBOLOS.Moedas.slice(0, 2), SIMBOLOS.Cripto.slice(0, 2)).map(([s, t]) => ({ proName: s, title: t })) });

  // ======================================================================
  // TELAS
  // ======================================================================
  const T = {};

  // ---------- Entrada ----------
  T.login = {
    semAbas: true,
    html: () => `<div class="ap-login"><img src="../assets/b3-logo.png" alt="B3" class="ap-login-logo"><h1>Área do Investidor</h1><p>Tudo o que você tem na bolsa, em um só lugar.</p>
      ${cfg().bio ? `<button class="ap-faceid" id="faceId" aria-label="Entrar com Face ID"><span class="ap-face">${I.face}</span><b>Entrar com Face ID</b></button>` : ""}
      <button class="btn ap-cpf" id="entrarCpf">Entrar com CPF e senha</button><p class="small ap-login-nota">Protótipo · dados de teste · não é o app oficial da B3</p></div>`,
    after() {
      const fb = $("#faceId"); if (fb) fb.onclick = () => { fb.classList.add("lendo"); setTimeout(entrou, 900); };
      $("#entrarCpf").onclick = () => abrirSheet(`<h2>Entrar com CPF</h2><label class="ap-field">CPF<input inputmode="numeric" placeholder="000.000.000-00" id="cpfIn" autocomplete="off"></label><label class="ap-field">Senha<input type="password" placeholder="••••••" id="senhaIn" autocomplete="off"></label><button class="btn primary ap-full" id="cpfOk">Entrar</button><p class="small muted">Simulação: qualquer valor funciona. Não use seus dados reais.</p>`, () => { $("#cpfOk").onclick = () => { fecharSheet(); entrou(); }; });
    },
  };
  function entrou() {
    U.store.set("app:logado", true); go("#/inicio");
    if (!nome()) setTimeout(() => abrirSheet(`<h2>Como podemos te chamar?</h2><p class="muted">Vamos usar o seu nome no início do app.</p><label class="ap-field">Seu nome<input id="nomeIn" maxlength="24" placeholder="Ex.: Nicolas" autocomplete="given-name"></label><button class="btn primary ap-full" id="nomeOk">Continuar</button><button class="btn ghost ap-full" id="nomePular">Agora não</button>`, () => {
      $("#nomeOk").onclick = () => { const v = $("#nomeIn").value.trim(); U.store.set("app:nome", v || " "); fecharSheet(); render(); };
      $("#nomePular").onclick = () => { U.store.set("app:nome", " "); fecharSheet(); };
    }), 350);
  }

  // ---------- Início ----------
  const W = {}; // blocos do Início (personalizáveis)
  W.carteira = (id) => {
    const res = K.resultado(id, "30D"), up = res.ganho >= 0, cl = classes(id);
    return `<a class="card ap-card ap-wcart" href="#/invest"><div class="ap-wcart-t"><div><span class="muted small">Minha carteira</span><b class="ap-big">${U.brl(res.fim)}</b><span class="${up ? "pos" : "neg"}">${up ? "▲" : "▼"} ${sinalBrl(res.ganho)} (${up ? "+" : ""}${U.num(res.pct, 2)}%) <span class="muted">em 30 dias</span></span></div><div class="ap-mini-donut" id="wDonut"></div></div>
      <div class="ap-barra">${cl.map((c) => `<i style="width:${c.pct}%;background:${c.cor}" title="${c.nome}"></i>`).join("")}</div><div class="ap-leg">${cl.slice(0, 4).map((c) => `<span><i style="background:${c.cor}"></i>${c.nome} ${U.num(c.pct, 0)}%</span>`).join("")}</div></a>`;
  };
  W.assistente = () => `<section class="ap-sec"><div class="card ap-card ap-assist"><div class="ap-assist-h"><span class="ap-assist-av">${svIc("✦", 24)}</span><div><b>Tem alguma dúvida?</b><span>Pergunte do seu jeito, escrevendo ou falando. A assistente explica tudo em palavras simples.</span></div></div>
      <div class="ap-assist-in"><button type="button" class="ap-assist-campo" data-ask="">Escreva sua pergunta aqui</button><button type="button" class="ap-assist-mic" id="assistMic" aria-label="Falar a pergunta">${ic('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>', 24)}<span>Falar</span></button></div>
      <div class="ap-assist-sug">${["Quanto ganhei este mês?", "Quanto vou receber?", "Como uso o aplicativo?"].map((q) => `<button type="button" data-ask="${q}">${q}</button>`).join("")}</div></div></section>`;
  W.indices = () => sec("Índices do mercado", '<a href="#/bolsa">Bolsa →</a>', `<div class="card ap-card ap-fita" id="wFita"></div>`);
  W.acesso = () => sec("Acesso rápido", "", `<div class="ap-acoes">${[["#/extrato", "🧾", "Extrato"], ["#/proventos", "💰", "Proventos"], ["#/graficos", "📈", "Rentab."], ["#/bolsa", "🏛️", "Bolsa"], ["#/aulas", "🎓", "Aulas"], ["#/eventos", "📅", "Eventos"], ["#/relatorios", "📄", "Relatórios"], ["ia", "✦", "Assistente"]].map(([h, e, t]) => (h === "ia" ? `<button type="button" data-ask="Como está minha carteira hoje?"><span>${e}</span>${t}</button>` : `<a href="${h}"><span>${e}</span>${t}</a>`)).join("")}</div>`);
  W.evolucao = (id) => { const p = U.store.get("app:perEvo", "6M"); return sec("Evolução patrimonial", "", `<div class="card ap-card"><div class="chart" id="wEvo"></div>${seg("evo", p, [["7D", "7D"], ["30D", "30D"], ["6M", "6M"], ["12M", "12M"], ["24M", "2A"], ["TUDO", "Tudo"]])}</div>`); };
  W.ativos = (id) => {
    let p = U.store.get("mov:per", "d1"); if (!PER_TXT[p]) p = "d1";
    const ls = rv(id).map((x) => Object.assign({ x }, variacoes(x))).sort((a, b) => b[p] - a[p]); if (!ls.length) return "";
    const temTesouro = ls.some((l) => l.x.classe === "Tesouro Direto");
    return sec("Seus ativos hoje", '<a href="#/bolsa">Ver todos</a>', `<div class="card ap-card">${seg("movper", p, PER_MOV, "ap-seg4")}
      <div class="ap-duo"><div class="alert ok"><span class="ic">📈</span><div><b>${U.esc(ls[0].x.cod)}</b><p>${U.sinal(ls[0][p])} <span class="muted small">${PER_TXT[p]}</span></p></div></div><div class="alert"><span class="ic">📉</span><div><b>${U.esc(ls.at(-1).x.cod)}</b><p>${U.sinal(ls.at(-1)[p])} <span class="muted small">${PER_TXT[p]}</span></p></div></div></div>
      ${ls.slice(0, 4).map((l) => row(hrefItem(l.x), logo(l.x), U.esc(l.x.cod), U.esc(l.x.nome), `${U.sinal(l[p])}<span>${PER_TXT[p]}</span>`)).join("")}
      ${temTesouro ? '<p class="small muted" style="margin:8px 0 0">Inclui Tesouro Direto: os títulos ficam guardados na B3 e o preço é atualizado diariamente.</p>' : ""}</div>`);
  };
  W.eventos = (id) => {
    const ev = eventos(id).slice(0, 3);
    return sec("Próximos eventos", '<a href="#/eventos">Agenda</a>', `<div class="card ap-card">${ev.length ? ev.map(linhaEvento).join("") : vazio("📅", "Nada marcado", "Quando seus ativos tiverem proventos ou assembleias, eles aparecem aqui.")}</div>`);
  };
  // ---------- Cursos da B3 Educação (js/edu-b3.js): perfil + tipos de investimento da carteira ----------
  const E = window.EDU;
  // card no formato do B3 Educação: thumb, nível | duração, título, descrição e Acessar (conteúdo original)
  const linhaCurso = (c, rodape = "") => `<article class="ap-b3card"><img src="${c.img}" alt="" loading="lazy"><div class="ap-b3card-b"><div class="ap-b3card-f"><span>${U.esc(c.nivelNome)}</span>${c.dur ? `<i></i><span>${U.esc(c.dur)}</span>` : ""}</div><h3>${U.esc(c.titulo)}</h3><p>${U.esc(c.resumo)}</p><a class="ap-b3card-btn" href="${c.url}" target="_blank" rel="noopener" data-edu="${c.id}">Acessar</a></div>${rodape}</article>`;
  const fileira = (lst) => `<div class="ap-b3fila">${lst.map((c) => linhaCurso(c)).join("")}</div>`;
  // ---------- Trilha (gamificação integrada ao B3 Educação, js/trilha.js) ----------
  const TR = window.TRILHA;
  const cardAula = (a, i, feitas) => { const feita = feitas.has(a.id); return `<article class="ap-b3card"><div class="ap-b3thumb"><img src="${TR.capa(a)}" alt="" loading="lazy">${feita ? '<span class="ap-tr-ok">Concluída</span>' : ""}</div><div class="ap-b3card-b"><div class="ap-b3card-f"><span>Aula ${i + 1}</span><i></i><span>1 min</span><i></i><span>+${TR.XP_AULA} XP</span></div><h3>${U.esc(a.titulo)}</h3><p>${U.esc(TR.resumo(a))}</p><button type="button" class="ap-b3card-btn" data-video="${a.id}">${feita ? "Rever aula" : "Assistir"}</button></div></article>`; };
  const cardCursoTrilha = (x, conc) => { const c = Object.assign({}, x.curso, { nivelNome: E.NIVEL_NOME[x.curso.nivel] }), ok = conc.has(c.id); return linhaCurso(c, `<div class="ap-tr-foot"><span>Ligado à aula <b>${U.esc(x.aula.titulo)}</b></span><button type="button" class="ap-tr-btn${ok ? " ok" : ""}" data-concluir="${c.id}" aria-pressed="${ok}">${ok ? "Concluído · +" + TR.XP_CURSO + " XP" : "Marcar como concluído · +" + TR.XP_CURSO + " XP"}</button></div>`); };
  const topoTrilha = () => { const N = TR.nivel(), Rz = TR.resumoTrilha(); return `<div class="card ap-card ap-trilha"><div class="ap-trilha-t">${TR.selo(N.atual.n, 58)}<div class="grow"><span class="small muted">Sua trilha de aprendizado</span><b>Nível ${N.atual.n} · ${N.atual.nome}</b><div class="ap-trilha-bar"><i style="width:${N.pct}%"></i></div><span class="small muted">${N.xp} XP${N.prox ? ` · faltam ${N.falta} para ${N.prox.nome}` : " · nível máximo"}</span></div></div><div class="ap-trilha-n"><div><b>${Rz.aulas}/${Rz.totAulas}</b><span>aulas rápidas</span></div><div><b>${Rz.cursos}/${Rz.totCursos}</b><span>cursos B3 concluídos</span></div></div>${Rz.proxima ? `<button type="button" class="btn primary ap-full" data-video="${Rz.proxima.id}">${Rz.aulas ? "Continuar trilha" : "Começar trilha"}</button>` : ""}</div>`; };
  W.cursos = (id) => {
    if (!E) return "";
    const f = E.feed(id), lst = f.porTipo.slice(0, 2).map((g) => g.cursos[0] && [g.cursos[0], g.tipo]).filter(Boolean).concat(f.destaques.slice(0, 1).map((c) => [c]));
    return sec("Cursos para você", '<a href="#/cursos">Ver todos</a>', fileira(lst.map(([c]) => c)));
  };
  W.aulas = () => {
    const f = VD.feitos(), prox = VD.AULAS.find((a) => !f.has(a.id)) || VD.AULAS[0];
    const N = TR.nivel();
    return sec("Continue aprendendo", '<a href="#/aulas">Trilha</a>', `<button type="button" class="card ap-card ap-aula2" data-video="${prox.id}"><img src="${TR.capa(prox)}" alt="" loading="lazy"><div class="ap-aula2-b"><span class="muted small">Nível ${N.atual.n} · ${N.atual.nome} · ${N.xp} XP · ${f.size} de ${VD.AULAS.length} aulas</span><b>${U.esc(prox.titulo)}</b><span class="ap-aula2-cta">Assistir · 1 min · +${TR.XP_AULA} XP</span></div></button>`);
  };
  W.noticias = (id) => {
    const its = F.montar(id).itens.filter((i) => i.grupo === "aprender").slice(0, 3);
    return sec("Notícias e conteúdos", '<a href="#/noticias">Ver mais</a>', `<div class="card ap-card">${its.map(linhaConteudo).join("")}</div>`);
  };
  function classes(id) {
    const o = {}; itens(id).forEach((x) => (o[x.classe] = (o[x.classe] || 0) + x.valor)); const t = Object.values(o).reduce((a, b) => a + b, 0) || 1;
    return Object.entries(o).map(([k, v]) => ({ nome: K.ROTULO[k] || k, valor: v, pct: (v / t) * 100, cor: K.CORES[k] || "#888" })).sort((a, b) => b.valor - a.valor);
  }
  const linhaConteudo = (c) => { const es = C.esferas[c.esfera] || C.esferas.area; const emo = { Curso: "🎓", Artigo: "📰", Vídeo: "🎬", Guia: "📘", Simulador: "🧮", Serviço: "🛎️", Notícia: "🗞️" }[c.formato] || "✨"; return `<a class="ap-row" href="${c.url}"${c.url.startsWith("http") ? ' target="_blank" rel="noopener"' : ""}><span class="lg" style="background:${es.cor};font-size:20px">${emo}</span><div class="grow"><b class="wrap2">${U.esc(c.titulo)}</b><span>${U.esc(es.nome)} · ${U.esc(c.formato)}${c.dur && c.dur !== "—" ? " · " + c.dur : ""}</span></div><div class="ap-right">${I.chev}</div></a>`; };

  T.inicio = {
    titulo: "Início",
    html({ id }) {
      const res30 = K.resultado(id, "30D"), rec90 = P ? P.recebido(id, 3) : 0, n = nome().trim();
      const frase = Math.abs(res30.pct) < 0.05 ? "Seu patrimônio não teve alterações relevantes nos últimos 30 dias." : `Seu patrimônio ${res30.ganho >= 0 ? "subiu" : "caiu"} <b>${U.brl(Math.abs(res30.ganho))}</b> (${res30.ganho >= 0 ? "+" : "−"}${U.num(Math.abs(res30.pct), 2)}%) nos últimos 30 dias.`;
      const hj = new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" }), hoje = hj.charAt(0).toUpperCase() + hj.slice(1);
      const up30 = res30.ganho >= 0;
      return `<section class="hero ap-ola"><span class="ap-ola-dt">${hoje}</span><h1>Olá${n ? ", " + U.esc(n) : ""}!</h1>
        <div class="ap-ola-l"><span class="ap-ola-ic ${up30 ? "up" : "down"}">${up30 ? "▲" : "▼"}</span><p>${frase}</p></div>
        <div class="ap-ola-l"><span class="ap-ola-ic">${svIc("💰", 18)}</span><p>${rec90 > 0 ? `Você recebeu <b>${U.brl(rec90)}</b> em proventos nos últimos 90 dias.` : "Você não recebeu proventos nos últimos 90 dias."}</p></div></section>
        ${widgets().filter((w) => w.on && W[w.id]).map((w) => W[w.id](id)).join("")}
        <button type="button" class="btn ghost ap-full ap-personalizar" id="personalizar">${svIc("⚙", 20)} Personalizar tela inicial</button>`;
    },
    after({ id }) {
      const dn = $("#wDonut"); if (dn) CH.rosca(dn, classes(id), { centro: "", sub: "" });
      fita($("#wFita"));
      const evo = $("#wEvo"); if (evo) { const p = U.store.get("app:perEvo", "6M"), r = K.resultado(id, p), up = r.ganho >= 0; CH.linha(evo, { series: [{ nome: "Patrimônio", cor: up ? "#137a43" : "#b3261e", pontos: r.serie }], area: true, fmtY, fmtX: (d, l) => (l ? U.data(d) : p === "7D" || p === "30D" ? U.dataCurta(d) : U.mesAno(d)), altura: 170 }); }
      $$("[data-evo]").forEach((b) => (b.onclick = () => { U.store.set("app:perEvo", b.dataset.evo); render(true); }));
      $$("[data-movper]").forEach((b) => (b.onclick = () => { U.store.set("mov:per", b.dataset.movper); render(true); }));
      $("#personalizar").onclick = personalizar;
      const am = $("#assistMic"); if (am) am.onclick = () => window.CHAT.microfone();
    },
  };
  function personalizar() {
    const desenhar = () => {
      const ls = widgets();
      $("#sheet").innerHTML = `<div class="ap-grab"></div><h2>Personalizar tela inicial</h2><p class="muted small">Ligue, desligue e mude a ordem dos blocos.</p><div class="ap-perso">${ls.map((w, i) => `<div class="ap-perso-i"><button type="button" class="ap-switch" data-tg="${w.id}" aria-pressed="${w.on}" aria-label="Mostrar ${WIDGETS.find((x) => x[0] === w.id)[1]}"><i></i></button><span class="grow">${WIDGETS.find((x) => x[0] === w.id)[1]}</span><button type="button" class="ap-ib sm" data-up="${i}" ${i ? "" : "disabled"} aria-label="Subir">↑</button><button type="button" class="ap-ib sm" data-dn="${i}" ${i < ls.length - 1 ? "" : "disabled"} aria-label="Descer">↓</button></div>`).join("")}</div><div class="ap-2btn"><button type="button" class="btn" id="psReset">Restaurar padrão</button><button type="button" class="btn primary" id="psOk">Pronto</button></div>`;
      const salvar = (l) => { U.store.set("app:widgets", l); desenhar(); render(true); };
      $$("[data-tg]").forEach((b) => (b.onclick = () => { const l = widgets(); const w = l.find((x) => x.id === b.dataset.tg); w.on = !w.on; salvar(l); }));
      $$("[data-up]").forEach((b) => (b.onclick = () => { const l = widgets(), i = +b.dataset.up; [l[i - 1], l[i]] = [l[i], l[i - 1]]; salvar(l); }));
      $$("[data-dn]").forEach((b) => (b.onclick = () => { const l = widgets(), i = +b.dataset.dn; [l[i + 1], l[i]] = [l[i], l[i + 1]]; salvar(l); }));
      $("#psReset").onclick = () => { U.store.set("app:widgets", null); desenhar(); render(true); };
      $("#psOk").onclick = fecharSheet;
    };
    abrirSheet("", desenhar);
  }

  // ---------- Carteira ----------
  const GRUPO_PROD = (x) => (x.tipo === "cripto" ? "ETFs de Criptomoedas" : x.classe === "Tesouro Direto" ? "Tesouro Direto" : x.classe === "Fundos" ? "Fundos" : U.rotuloTipo(x.sub));
  T.invest = {
    titulo: "Carteira",
    html({ id }) {
      // Seleção de instituição (mesma escolha do site): todas ou uma corretora/banco
      const insts = K.porCorretora(id), fSel = K.filtroInst() || "", totTodas = insts.reduce((a, i) => a + i.valor, 0);
      const opInst = (valor, nome, det, cor) => `<label class="inst-op${fSel === valor ? " on" : ""}"><input type="radio" name="instSel" value="${U.esc(valor)}" ${fSel === valor ? "checked" : ""}><i class="inst-dot${cor ? "" : " todas"}"${cor ? ` style="background:${cor}"` : ""}></i><span><b>${U.esc(nome)}</b><small>${det}</small></span></label>`;
      const selInst = `<p class="ap-inst-lbl">Ver investimentos de</p><fieldset class="inst-sel ap-inst-sel" aria-label="Ver investimentos de">${opInst("", "Todas as instituições", U.brl(totTodas))}${insts.map((i) => opInst(i.nome, i.nome, U.brl(i.valor), i.cor)).join("")}</fieldset>`;
      const its = itens(id).filter((x) => !fSel || x.corretora === fSel), tot = its.reduce((a, x) => a + x.valor, 0);
      if (!its.length && fSel) return selInst + vazio("🏦", "Nada por aqui", `Você não tem investimentos em ${U.esc(fSel)}.`);
      if (!its.length) return vazio("💼", "Sua carteira está vazia", "Quando você tiver investimentos registrados na B3 ou em contas conectadas, eles aparecem aqui.", '<a class="btn primary" href="#/aulas">Aprender a investir</a>');
      const p = U.store.get("app:perCart", "30D"), res = K.resultado(id, p), up = res.ganho >= 0, visao = U.store.get("app:visao", "produto");
      let grupos;
      if (visao === "classe") grupos = classes(id);
      else if (visao === "inst") grupos = insts.filter((i) => i.valor > 0).map((i) => ({ nome: i.nome, valor: i.valor, pct: i.pct, cor: i.cor, n: i.qtd }));
      else { const o = {}; its.forEach((x) => { const k = GRUPO_PROD(x); o[k] = (o[k] || 0) + x.valor; }); grupos = Object.entries(o).sort((a, b) => b[1] - a[1]).map(([k, v], i) => ({ nome: k, valor: v, pct: (v / tot) * 100, cor: PALETA[i % PALETA.length] })); }
      const rfModo = U.store.get("rf:modo", "junto"), ehRF = (x) => x.classe === "Tesouro Direto" || (x.tipo === "rf" && x.classe === "Renda fixa");
      const ordem = ["Ações", "FIIs", "ETFs", "ETFs de Criptomoedas"].concat(rfModo === "junto" ? ["Renda fixa"] : ["Tesouro Direto", "CDB", "LCI", "LCA", "Debênture"]).concat(["Fundos"]);
      const chave = (x) => (rfModo === "junto" && ehRF(x) ? "Renda fixa" : GRUPO_PROD(x));
      return `${selInst}<section class="hero ap-hero ap-hero-cart"><div class="lbl">${fSel ? "Em " + U.esc(fSel) : "Patrimônio total"} ${U.info("Soma de tudo o que está registrado em seu nome na B3 e nas contas conectadas. Variação de mercado no período, sem contar aportes.")}</div><div class="saldo">${U.brl(tot)}</div>
          ${fSel ? `<div class="ganho">${its.length} ${its.length === 1 ? "investimento" : "investimentos"} · ${U.num((tot / totTodas) * 100, 1)}% do total</div>` : `<div class="ganho ${up ? "up" : "down"}">${up ? "▲" : "▼"} ${sinalBrl(res.ganho)} (${up ? "+" : ""}${U.num(res.pct, 2)}%)</div>${seg("pcart", p, [["7D", "7D"], ["30D", "30D"], ["12M", "12M"], ["TUDO", "Tudo"]])}`}</section>
        <div class="ap-acoes ap-acoes3"><a href="#/extrato"><span>🧾</span>Extrato</a><a href="#/graficos"><span>📈</span>Gráficos</a><a href="#/proventos"><span>💰</span>Proventos</a></div>
        ${sec("Distribuição", "", `<div class="card ap-card">${seg("visao", visao, [["produto", "Produto"], ["classe", "Classe"], ["inst", "Instituição"]])}<div class="ap-donut"><div id="dCart"></div><div class="legend-big">${grupos.map((g) => `<div class="row"><span class="dot" style="background:${g.cor}"></span><span class="grow">${U.esc(g.nome)}</span><b>${U.num(g.pct, 1)}%</b></div>`).join("")}</div></div></div>`)}
        <div class="ap-sec">${embutir(V._setores.html(true))}</div>
        <div class="ap-rfmodo"><span class="small muted">Renda fixa:</span>${seg("rf", rfModo, [["junto", "Tudo junto"], ["produto", "Por produto"]])}</div>
        ${ordem.map((t) => { const g = its.filter((x) => chave(x) === t); if (!g.length) return ""; const tg = g.reduce((a, x) => a + x.valor, 0);
          return sec(t, `<span class="small muted">${U.brl(tg)} · ${U.num((tg / tot) * 100, 1)}%</span>`, `<div class="card ap-card">${g.map((x) => {
            if (x.tipo === "rf" || x.classe === "Tesouro Direto") return row(hrefItem(x), logo(x), U.esc(nomeItem(x)), U.esc(x.tipo === "rf" ? x.instTxt || x.corretora || "" : x.nome), `<b>${U.brl(x.valor)}</b><span>${U.num(x.pct, 1)}%</span>`);
            const rp = RT.posicao(id, x);
            return row(hrefItem(x), logo(x), U.esc(x.cod), `${U.qtd(x.q)} cotas · PM ${U.num(rp.pm, 2)}`, `<b>${U.brl(x.valor)}</b>${U.sinal(rp.total)}`);
          }).join("")}</div>`); }).join("")}
        <p class="small muted ap-nota">Variação desde a compra, somando proventos · preço médio simulado</p>`;
    },
    after(ctx) {
      const { id } = ctx, fSel = K.filtroInst() || "";
      $$('input[name="instSel"]').forEach((el) => (el.onchange = () => { U.store.set("carteira:inst", el.value); render(true); }));
      const marcada = $('input[name="instSel"]:checked'); if (marcada) marcada.closest("label").scrollIntoView({ block: "nearest", inline: "center" });
      if ($("#secSetores")) V._setores.after(ctx);
      const el = $("#dCart"); if (el) { const v = U.store.get("app:visao", "produto"), its = itens(id).filter((x) => !fSel || x.corretora === fSel), tot = its.reduce((a, x) => a + x.valor, 0); let g;
        if (v === "classe") g = classes(id); else if (v === "inst") g = K.porCorretora(id).filter((i) => i.valor > 0); else { const o = {}; its.forEach((x) => { const k = GRUPO_PROD(x); o[k] = (o[k] || 0) + x.valor; }); g = Object.entries(o).sort((a, b) => b[1] - a[1]).map(([k, vv], i) => ({ nome: k, valor: vv, pct: (vv / tot) * 100, cor: PALETA[i % PALETA.length] })); }
        CH.rosca(el, g, { centro: String(g.length), sub: v === "inst" ? "contas" : v === "classe" ? "classes" : "produtos" }); }
      $$("[data-visao]").forEach((b) => (b.onclick = () => { U.store.set("app:visao", b.dataset.visao); render(true); }));
      $$("[data-pcart]").forEach((b) => (b.onclick = () => { U.store.set("app:perCart", b.dataset.pcart); render(true); }));
      $$("[data-rf]").forEach((b) => (b.onclick = () => { U.store.set("rf:modo", b.dataset.rf); render(true); }));
    },
  };

  // ---------- Extrato ----------
  T.extrato = {
    empilhada: true, titulo: () => "Extrato",
    html({ id, r }) {
      const per = U.store.get("app:extPer", "180"), fil = U.store.get("app:extFil", "tudo"), de = per === "tudo" ? "0000" : M.addDays(M.BASE, -+per);
      const ls = [];
      if (fil !== "prov") r.inv.mov.forEach((m) => { if (m[0] >= de) ls.push({ d: m[0], tk: m[2], t: m[3] === "Compra" ? (m[4] === "Aplicacao" ? "Aplicação" : "Compra") : m[4] === "Resgate" ? "Resgate" : "Venda", det: `${U.qtd(m[5])} × R$ ${U.num(m[6], 2)}`, v: m[3] === "Compra" ? -m[7] : m[7] }); });
      if (fil !== "mov") (P ? P.lancamentos(id) : []).forEach((l) => { if (l.status === "pago" && l.pagamento >= de && l.pagamento <= M.BASE) ls.push({ d: l.pagamento, tk: l.tk, t: U.rotuloProv(l.tipo), det: "Provento creditado", v: l.liq }); });
      ls.sort((a, b) => (a.d < b.d ? 1 : -1));
      const meses = {}; ls.forEach((l) => (meses[l.d.slice(0, 7)] = meses[l.d.slice(0, 7)] || []).push(l));
      const ent = ls.filter((l) => l.v > 0).reduce((a, l) => a + l.v, 0), sai = ls.filter((l) => l.v < 0).reduce((a, l) => a - l.v, 0);
      return `${seg("extper", per, [["30", "30 dias"], ["90", "3 meses"], ["180", "6 meses"], ["365", "12 meses"], ["tudo", "Tudo"]])}${seg("extfil", fil, [["tudo", "Tudo"], ["mov", "Compras e vendas"], ["prov", "Proventos"]], "ap-seg2")}
        <div class="ap-duo"><div class="card ap-kpi"><span>Entrou</span><b class="pos">${U.brl(ent)}</b></div><div class="card ap-kpi"><span>Saiu</span><b class="neg">${U.brl(sai)}</b></div></div>
        ${ls.length ? Object.entries(meses).map(([k, g]) => sec(new Date(k + "-15").toLocaleDateString("pt-BR", { month: "long", year: "numeric" }), "", `<div class="card ap-card">${g.map((l) => row("#/ativo/" + U.slug(l.tk), dataBox(l.d), `${U.esc(l.t)} · ${U.esc(l.tk)}`, U.esc(l.det), `<b class="${l.v >= 0 ? "pos" : ""}">${l.v >= 0 ? "+" : "−"} ${U.brl(Math.abs(l.v))}</b>`)).join("")}</div>`)).join("") : vazio("🧾", "Nada nesse período", "Tente um período maior.")}
        <button type="button" class="btn ap-full" id="extCsv">⬇ Baixar extrato (CSV)</button>`;
    },
    after({ id, r }) {
      $$("[data-extper]").forEach((b) => (b.onclick = () => { U.store.set("app:extPer", b.dataset.extper); render(true); }));
      $$("[data-extfil]").forEach((b) => (b.onclick = () => { U.store.set("app:extFil", b.dataset.extfil); render(true); }));
      $("#extCsv").onclick = () => { U.downloadCSV("extrato.csv", [["Data", "Ativo", "Operação", "Quantidade", "Preço", "Valor"]].concat(r.inv.mov.map((m) => [m[0], m[2], m[3], m[5], m[6], m[7]]))); U.toast("Extrato baixado"); };
    },
  };

  // ---------- Gráficos (rentabilidade) ----------
  T.graficos = {
    empilhada: true, titulo: () => "Rentabilidade",
    html: (ctx) => embutir(V.carteira.html(Object.assign({}, ctx, { params: ["rentabilidade"] }))),
    after: (ctx) => V.carteira.after(Object.assign({}, ctx, { params: ["rentabilidade"] })),
  };
  function aportes(r) {
    const fluxo = {}; r.inv.mov.forEach((m) => { const k = m[0].slice(0, 7); fluxo[k] = (fluxo[k] || 0) + (m[3] === "Compra" ? m[7] : -m[7]); });
    let acc = r.evol[0][1]; const aportado = r.evol.map(([d], i) => { if (i) acc += fluxo[d.slice(0, 7)] || 0; return [d, acc]; });
    const ini = r.evol[0][1], fim = r.evol.at(-1)[1], ap = aportado.at(-1)[1] - ini;
    return { aportado, ini, fim, aportes: ap, rend: fim - ini - ap };
  }

  // ---------- Proventos ----------
  T.proventos = {
    titulo: "Proventos",
    html({ id, params }) {
      const aba = params[0] || "resumo", ls = P ? P.lancamentos(id) : [];
      const abasProv = [["resumo", "Resumo"], ["recebidos", "Recebidos"], ["receber", "A receber"], ["radar", "Radar"], ["calendario", "Calendário"], ["assembleias", "Assembleias"]];
      const topoProv = seg("pab", aba, abasProv, "ap-seg-scroll");
      if (aba === "resumo") return topoProv + embutir(V._provResumo.html(arguments[0]));
      if (aba === "calendario") return topoProv + embutir(V.proventos.html(Object.assign({}, arguments[0], { params: ["calendario"] })));
      if (aba === "assembleias") return topoProv + embutir(V.assembleias.html(arguments[0]));
      const pagos = ls.filter((l) => l.status === "pago" && l.pagamento <= M.BASE).sort((a, b) => (a.pagamento < b.pagamento ? 1 : -1));
      const futuros = ls.filter((l) => l.status !== "pago").sort((a, b) => (a.pagamento < b.pagamento ? -1 : 1));
      const linha = (l, chip) => row("#/ativo/" + U.slug(l.tk), dataBox(l.pagamento), U.esc(l.tk), U.esc(U.rotuloProv(l.tipo)) + (l.dataCom ? " · data-com " + U.dataCurta(l.dataCom) : ""), `<b>${U.brl(l.liq)}</b>${chip}`);
      let corpo = "";
      if (aba === "recebidos") {
        const r12 = P ? P.recebido(id, 12) : 0, r1 = P ? P.recebido(id, 1) : 0, meses = {}; pagos.forEach((l) => (meses[l.pagamento.slice(0, 7)] = meses[l.pagamento.slice(0, 7)] || []).push(l));
        corpo = pagos.length ? `<div class="ap-duo"><div class="card ap-kpi"><span>Últimos 12 meses</span><b>${U.brl(r12)}</b><small>média de ${U.brl(r12 / 12)}/mês</small></div><div class="card ap-kpi"><span>Últimos 30 dias</span><b>${U.brl(r1)}</b><small>${pagos.filter((l) => l.pagamento > M.addDays(M.BASE, -30)).length} pagamentos</small></div></div>
          ${sec("Mês a mês", "", `<div class="card ap-card"><div class="chart" id="chProv"></div></div>`)}
          ${Object.entries(meses).slice(0, 6).map(([k, g]) => sec(new Date(k + "-15").toLocaleDateString("pt-BR", { month: "long", year: "numeric" }), `<span class="small muted">${U.brl(g.reduce((a, l) => a + l.liq, 0))}</span>`, `<div class="card ap-card">${g.map((l) => linha(l, '<span class="chip ok">Pago</span>')).join("")}</div>`)).join("")}`
          : vazio("💰", "Você ainda não recebeu proventos", "Dividendos, JCP e rendimentos de FIIs aparecem aqui quando forem pagos.", '<button class="btn primary" data-video="dividendos">▶ Entenda os dividendos em 1 min</button>');
      } else if (aba === "receber") {
        const tot = futuros.reduce((a, l) => a + (l.liq || 0), 0);
        corpo = futuros.length ? `<div class="card ap-kpi"><span>Total a receber</span><b>${U.brl(tot)}</b><small>${futuros.length} pagamentos anunciados ou previstos</small></div>
          ${sec("Próximos pagamentos", "", `<div class="card ap-card">${futuros.map((l) => linha(l, `<span class="chip ${l.status === "futura" ? "dash" : "warn"}">${l.status === "futura" ? "Previsto" : "Anunciado"}</span>`)).join("")}</div>`)}
          <p class="small muted ap-nota">Anunciado: a empresa já aprovou. Previsto: estimado pelo histórico, pode mudar.</p>`
          : vazio("⏳", "Nada a receber agora", "Quando uma empresa anunciar um provento para ativos que você tem, ele aparece aqui.");
      } else {
        const held = new Set(rv(id).map((x) => x.cod)), dc = M.eventos.filter((e) => e.tipo === "Data-com" && e.data >= M.BASE && e.data <= M.addDays(M.BASE, 60));
        const meus = dc.filter((e) => held.has(e.ticker)), outros = dc.filter((e) => !held.has(e.ticker)).map((e) => Object.assign({}, e, { y: M.cotacoes[e.ticker] ? (e.valor / M.cotacoes[e.ticker].ultimo) * 100 : 0 })).sort((a, b) => b.y - a.y).slice(0, 6);
        const w = new Set(U.store.get("app:watch", []));
        corpo = `<div class="alert info-a"><span class="ic">📡</span><div><b>Radar de proventos</b><p>Ativos com data-com nos próximos 60 dias. Quem tiver o ativo no fim da data-com recebe o provento.</p></div></div>
          ${sec("Dos seus ativos", "", `<div class="card ap-card">${meus.length ? meus.map((e) => row("#/ativo/" + e.ticker, dataBox(e.data), e.ticker, `${e.provento} · R$ ${U.num(e.valor, e.valor < 1 ? 4 : 2)} · paga ${U.dataCurta(e.pagamento)}`, `<span class="chip ${e.status === "Confirmado" ? "ok" : "warn"}">${e.status}</span>`)).join("") : '<div class="muted small" style="padding:10px 0">Nenhum dos seus ativos tem data-com nos próximos 60 dias.</div>'}</div>`)}
          ${sec("Outros ativos que pagam em breve", "", `<div class="card ap-card">${outros.map((e) => row("#/ativo/" + e.ticker, logoTk(e.ticker), e.ticker, `${e.provento} · data-com ${U.dataCurta(e.data)} · ${U.num(e.y, 2)}%`, `<button type="button" class="ap-star" data-watch="${e.ticker}" aria-pressed="${w.has(e.ticker)}" aria-label="Acompanhar ${e.ticker}">${w.has(e.ticker) ? "★" : "☆"}</button>`)).join("")}</div>`)}
          <p class="small muted ap-nota">Informação para acompanhar, não é recomendação de compra.</p>`;
      }
      return topoProv + corpo;
    },
    after(ctx) {
      const { id, params } = ctx, aba = params[0] || "resumo";
      $$("[data-pab]").forEach((b) => (b.onclick = () => go("#/proventos/" + b.dataset.pab, true)));
      const ativa = $('[data-pab][aria-pressed="true"]'); if (ativa) ativa.scrollIntoView({ block: "nearest", inline: "center" });
      if (aba === "resumo") return V._provResumo.after(ctx);
      if (aba === "calendario") return V.proventos.after(Object.assign({}, ctx, { params: ["calendario"] }));
      if (aba === "assembleias") return V.assembleias.after(ctx);
      const el = $("#chProv"); if (el && P) { const meses = {}; P.lancamentos(id).forEach((l) => { if (l.status === "pago" && l.pagamento <= M.BASE) { const k = l.pagamento.slice(0, 7); meses[k] = (meses[k] || 0) + l.liq; } }); const ks = Object.keys(meses).sort().slice(-8); CH.barras(el, ks.map((k) => ({ rotulo: U.MESES[+k.slice(5) - 1], valores: [meses[k]] })), [{ nome: "Pago", cor: "#0e7c86" }], { fmtY, altura: 180 }); }
      bindWatch();
    },
  };

  // ---------- Bolsa ----------
  T.bolsa = {
    titulo: "Bolsa",
    html({ id }) {
      const p = U.store.get("app:movPer", "d1"), meus = rv(id).map((x) => Object.assign({ x }, variacoes(x))).sort((a, b) => b[p] - a[p]);
      const f = U.store.get("app:listFil", "Todos"), q = U.store.get("app:listQ", "");
      return `<div class="card ap-card ap-fita" id="bFita"></div>
        <div class="card ap-card ap-ibov"><div class="tv-ibov" id="bIbov"></div></div>
        <div class="ap-acoes ap-acoes3"><a href="#/destaques"><span>🔥</span>Destaques</a><a href="#/comparar"><span>⚖️</span>Comparar</a><a href="#/ofertas"><span>📣</span>Ofertas</a></div>
        ${sec("Mercados", '<span class="real-badge">ao vivo</span>', `<div class="card ap-card ap-tvcard"><div class="tv-mo" id="bMercados"></div></div>`)}
        ${meus.length ? sec("Seus ativos", seg("mov", p, [["d1", "Hoje"], ["d7", "7D"], ["d30", "30D"], ["ini", "Início"]], "ap-seg-mini"), `<div class="card ap-card">${meus.map((l) => { const s = spark(l.x); return row(hrefItem(l.x), logo(l.x), U.esc(l.x.cod), U.esc(l.x.nome), `<div class="ap-sparkcol">${s ? CH.spark(s, l[p] >= 0 ? "#16a34a" : "#dc2626", 64, 24) : ""}${U.sinal(l[p])}</div>`); }).join("")}</div><p class="small muted ap-nota">Sua carteira usa dados de teste; os gráficos de mercado são reais.</p>`) : ""}
        ${sec("Ranking do dia", '<span class="real-badge">ao vivo</span>', `<div class="card ap-card ap-tvcard"><div class="tv-hot" id="bRank"></div></div>`)}
        ${sec("Ativos listados na B3", `<span class="small muted">${L.length}</span>`, `<div class="ap-busca">${I.busca}<input id="lQ" type="search" placeholder="Buscar por código ou nome" value="${U.esc(q)}" autocomplete="off"></div>${seg("lfil", f, [["Todos", "Todos"], ["Ações", "Ações"], ["FIIs", "FIIs"], ["ETFs", "ETFs"], ["BDRs", "BDRs"]], "ap-seg-mini ap-seg-scroll")}<div class="card ap-card" id="lLista"></div>`)}`;
    },
    after({ id }) {
      fita($("#bFita"));
      tv($("#bIbov"), "symbol-overview", { symbols: [["Ibovespa", "BMFBOVESPA:IBOV|1D"]], chartOnly: false, autosize: true, showVolume: false, hideDateRanges: false, scalePosition: "right", scaleMode: "Normal", fontFamily: "Inter, sans-serif", lineWidth: 2, lineType: 0, lineColor: "#06377b", topColor: "rgba(6,55,123,.18)", bottomColor: "rgba(6,55,123,0)", dateRanges: ["1d|1", "1w|15", "1m|30", "6m|120", "12m|1D", "60m|1W"] });
      tv($("#bMercados"), "market-overview", { dateRange: "1D", showChart: true, showSymbolLogo: true, showFloatingTooltip: false, plotLineColorGrowing: "#137a43", plotLineColorFalling: "#b3261e", belowLineFillColorGrowing: "rgba(19,122,67,.12)", belowLineFillColorFalling: "rgba(179,38,30,.12)", tabs: Object.entries(SIMBOLOS).map(([t, s]) => ({ title: t, symbols: s.map(([x, d]) => ({ s: x, d })) })) });
      tv($("#bRank"), "hotlists", { exchange: "BMFBOVESPA", dateRange: "1D", showChart: false, showSymbolLogo: true });
      $$("[data-mov]").forEach((b) => (b.onclick = () => { U.store.set("app:movPer", b.dataset.mov); render(true); }));
      const desenhaLista = () => {
        const f = U.store.get("app:listFil", "Todos"), q = U.normaliza(U.store.get("app:listQ", "")), lim = +($("#lLista").dataset.lim || 25);
        const ls = L.filter((a) => (f === "Todos" || a[2] === f) && (!q || U.normaliza(a[0] + " " + a[1] + " " + a[3]).includes(q)));
        $("#lLista").innerHTML = ls.length ? ls.slice(0, lim).map((a) => row("#/ativo/" + a[0], logoTk(a[0], "#4f6d9a"), a[0], `${U.esc(a[1])} · ${U.esc(a[3])}`, I.chev)).join("") + (ls.length > lim ? `<button type="button" class="btn ghost ap-full" id="lMais">Mostrar mais (${ls.length - lim})</button>` : "") : '<div class="muted small" style="padding:12px 0">Nenhum ativo encontrado.</div>';
        const m = $("#lMais"); if (m) m.onclick = () => { $("#lLista").dataset.lim = lim + 25; desenhaLista(); };
      };
      desenhaLista();
      $("#lQ").oninput = (e) => { U.store.set("app:listQ", e.target.value); $("#lLista").dataset.lim = 25; desenhaLista(); };
      $$("[data-lfil]").forEach((b) => (b.onclick = () => { U.store.set("app:listFil", b.dataset.lfil); $$("[data-lfil]").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); $("#lLista").dataset.lim = 25; desenhaLista(); }));
    },
  };

  // ---------- Telas do Mercado do site (destaques do dia, comparador, ofertas públicas) ----------
  const telaSite = (titulo, v, params = []) => ({
    empilhada: true, titulo: () => titulo,
    html: (ctx) => embutir(V[v].html(Object.assign({}, ctx, { params: ctx.params.length ? ctx.params : params }))),
    after: (ctx) => V[v].after && V[v].after(Object.assign({}, ctx, { params: ctx.params.length ? ctx.params : params })),
  });
  T.destaques = telaSite("Destaques do dia", "destaques");
  T.comparar = telaSite("Comparar ativos", "comparar");
  T.ofertas = telaSite("Ofertas públicas", "ofertas");

  // ---------- Detalhe do ativo ----------
  T.ativo = {
    empilhada: true, titulo: ({ params }) => params[0],
    html({ id, params }) {
      const tk = params[0], info = infoAtivo(tk), x = itens(id).find((i) => i.cod === tk);
      if (!info && !x) return vazio("🔎", "Ativo não encontrado", "Tente buscar pelo código na aba Bolsa.");
      const v = x ? variacoes(x) : null, rp = x && x.tipo !== "rf" && x.classe !== "Tesouro Direto" ? RT.posicao(id, x) : null, w = U.store.get("app:watch", []).includes(tk);
      const provs = (M.proventosAtivo[tk] || []), prox = provs.filter((p) => p.dataCom >= M.BASE)[0], ult = provs.filter((p) => p.pagamento <= M.BASE).slice(-4).reverse();
      const ind = info && info.ind, tes = (info && info.tipo === "tesouro") || (x && x.classe === "Tesouro Direto");
      const cel = (l, val) => `<div><span>${l}</span><b>${val}</b></div>`;
      return `<div class="ap-ativo-h">${x ? logo(x) : logoTk(tk, "#4f6d9a")}<div class="grow"><b>${U.esc((info && info.nome) || tk)}</b><span>${U.esc((info && info.setor) || "")}</span></div><button type="button" class="ap-star big" data-watch="${tk}" aria-pressed="${w}" aria-label="Acompanhar">${w ? "★" : "☆"}</button></div>
        ${tes ? `<div class="card ap-card"><div class="chart" id="chTes"></div></div>` : `<div class="card ap-card ap-ibov"><div class="tv-ibov" id="tvAtivo"></div></div><p class="small muted ap-nota" style="margin-top:6px">Cotação real (TradingView, com atraso)</p>`}
        ${x ? sec("Sua posição", '<span class="small muted">dados de teste</span>', `<div class="card ap-card ap-grid2">${cel("Quantidade", U.qtd(x.q))}${cel("Valor", U.brl(x.valor))}${rp ? cel("Preço médio", "R$ " + U.num(rp.pm, 2)) + cel("Desde a compra", U.sinal(rp.preco)) + cel("Com proventos", U.sinal(rp.total)) : ""}${cel("% da carteira", U.num(x.pct, 1) + "%")}</div>`) : ""}
        ${v ? sec("Desempenho", "", `<div class="card ap-card ap-grid3">${cel("Hoje", U.sinal(v.d1))}${cel("7 dias", U.sinal(v.d7))}${cel("30 dias", U.sinal(v.d30))}</div>`) : ""}
        ${ind && info.tipo === "acao" ? sec("Indicadores", '<span class="small muted">ilustrativos</span>', `<div class="card ap-card ap-grid3">${cel("P/L", U.num(ind.pl, 1))}${cel("P/VP", U.num(ind.pvp, 2))}${cel("Div. yield", U.num(ind.dy, 1) + "%")}${cel("ROE", U.num(ind.roe, 1) + "%")}${cel("Margem", ind.margem == null ? "—" : U.num(ind.margem, 1) + "%")}${cel("Val. mercado", "R$ " + U.num(ind.vm, 0) + " bi")}</div>`) : ""}
        ${ind && info.tipo === "fii" ? sec("Indicadores", '<span class="small muted">ilustrativos</span>', `<div class="card ap-card ap-grid3">${cel("P/VP", U.num(ind.pvp, 2))}${cel("Div. yield", U.num(ind.dy, 1) + "%")}${cel("Vacância", ind.vacancia == null ? "—" : U.num(ind.vacancia, 1) + "%")}</div>`) : ""}
        ${prox ? sec("Próximo provento", "", `<div class="card ap-card">${row("#/proventos/radar", dataBox(prox.dataCom), `Data-com · ${prox.tipo}`, `R$ ${U.num(prox.valor, prox.valor < 1 ? 4 : 2)} por cota · paga ${U.data(prox.pagamento)}`, `<span class="chip ${prox.status === "Confirmado" ? "ok" : "warn"}">${prox.status}</span>`)}</div>`) : ""}
        ${ult.length ? sec("Últimos proventos", "", `<div class="card ap-card">${ult.map((p) => row("#/proventos", dataBox(p.pagamento), p.tipo, "data-com " + U.data(p.dataCom), `<b>R$ ${U.num(p.valor, p.valor < 1 ? 4 : 2)}</b>`)).join("")}</div>`) : ""}
        <button type="button" class="btn ap-full" data-ask="Me explique como está ${U.esc(tk)}${x ? " na minha carteira" : ""}">${svIc("✦", 18)} Perguntar à assistente sobre ${U.esc(tk)}</button>`;
    },
    after({ params }) {
      const tk = params[0], el = $("#tvAtivo");
      if (el) tv(el, "symbol-overview", { symbols: [[tk, "BMFBOVESPA:" + tk + "|1D"]], chartOnly: false, autosize: true, showVolume: false, scalePosition: "right", fontFamily: "Inter, sans-serif", lineWidth: 2, lineColor: "#06377b", topColor: "rgba(6,55,123,.18)", bottomColor: "rgba(6,55,123,0)", dateRanges: ["1d|1", "1m|30", "6m|120", "12m|1D", "60m|1W"] });
      const ct = $("#chTes"); if (ct && M.cotacoes[tk]) CH.linha(ct, { series: [{ nome: tk, cor: "#0e7c86", pontos: M.cotacoes[tk].serie }], area: true, fmtY: (v, e) => (e ? U.num(v, 0) : "R$ " + U.num(v, 2)), fmtX: (d, l) => (l ? U.data(d) : U.mesAno(d)), altura: 200 });
      bindWatch();
    },
  };
  function bindWatch() {
    $$("[data-watch]").forEach((b) => (b.onclick = (e) => { e.preventDefault(); e.stopPropagation(); const tk = b.dataset.watch, w = U.store.get("app:watch", []), on = !w.includes(tk); U.store.set("app:watch", on ? w.concat(tk) : w.filter((x) => x !== tk)); b.setAttribute("aria-pressed", String(on)); b.textContent = on ? "★" : "☆"; U.toast(on ? `${tk} na sua lista de acompanhamento` : `${tk} removido da lista`); }));
  }

  // ---------- Eventos ----------
  function eventos(id) {
    const held = new Set(itens(id).map((x) => x.cod)), out = [];
    (P ? P.lancamentos(id) : []).filter((l) => l.status !== "pago").forEach((l) => out.push({ d: l.pagamento, e: "💰", t: `${l.tk}: pagamento de ${U.rotuloProv(l.tipo)}`, s: U.brl(l.liq), h: "#/proventos/receber" }));
    M.eventos.filter((e) => held.has(e.ticker) && e.data >= M.BASE && e.tipo !== "Pagamento").forEach((e) => out.push({ d: e.data, e: e.tipo === "Data-com" ? "📌" : e.tipo === "Data ex" ? "✂️" : e.categoria === "Resultado" ? "📊" : "🗳️", t: `${e.ticker}: ${e.tipo}`, s: e.status + (e.valor ? ` · R$ ${U.num(e.valor, e.valor < 1 ? 4 : 2)} por cota` : ""), h: "#/ativo/" + e.ticker }));
    return out.sort((a, b) => (a.d < b.d ? -1 : 1));
  }
  const linhaEvento = (e) => row(e.h, dataBox(e.d), U.esc(e.t), U.esc(e.s), I.chev);
  T.eventos = { empilhada: true, titulo: () => "Eventos", html: ({ id }) => { const ev = eventos(id); return ev.length ? `<p class="small muted ap-nota" style="text-align:left">Proventos, data-com, resultados e assembleias dos seus ativos.</p><div class="card ap-card">${ev.map(linhaEvento).join("")}</div><div class="ap-leg-ev">${[["📌", "data-com"], ["✂", "data ex"], ["💰", "pagamento"], ["📊", "resultado"], ["🗳", "assembleia"]].map(([e, t]) => `<span>${svIc(e, 15)} ${t}</span>`).join("")}</div>` : vazio("📅", "Nenhum evento", "Os eventos dos seus ativos aparecem aqui."); } };

  // ---------- Notícias e conteúdos ----------
  T.noticias = {
    empilhada: true, titulo: () => "Notícias e conteúdos",
    html: ({ id }) => { const its = F.montar(id).itens; return `<a class="card ap-card ap-bora" href="https://borainvestir.b3.com.br/noticias/" target="_blank" rel="noopener"><span class="lg" style="background:#7a3db8;font-size:20px">🗞️</span><div class="grow"><b>Notícias do mercado</b><span>No portal Bora Investir, da B3 ↗</span></div></a>${sec("Para você", "", `<div class="card ap-card">${its.filter((i) => i.grupo === "aprender").map(linhaConteudo).join("")}</div>`)}${sec("Da sua carteira", "", `<div class="card ap-card">${its.filter((i) => i.grupo !== "aprender").map((i) => row(i.url.replace("#/recebimentos", "#/proventos/receber").replace("#/calendario", "#/eventos").replace("#/mercado", "#/bolsa"), `<span class="lg ap-ic">${{ Recebimentos: "💰", Calendário: "📅", Pendência: "⚠️", Assembleia: "🗳️", "Mercado hoje": "📈", "Ofertas públicas": "🚀", "Para refletir": "💭" }[i.formato] || "✨"}</span>`, `<span class="wrap2">${U.esc(i.titulo)}</span>`, U.esc(i.formato), I.chev)).join("")}</div>`)}`; },
  };

  // ---------- Aulas ----------
  T.aulas = {
    empilhada: true, titulo: () => "Aprenda a investir",
    html: () => {

      const guias = [["🥧", "Entenda a pizza da sua carteira", "Como seu dinheiro está dividido", "#/invest"], ["📈", "Sua carteira rendeu bem?", "Compare com CDI, Ibovespa e dólar", "#/graficos"], ["🧮", "Aporte ou rendimento?", "Veja de onde veio o crescimento", "#/graficos"], ["📌", "Data-com: quem recebe o provento", "Radar dos próximos pagamentos", "#/proventos/radar"]];
      const feitas = VD.feitos(), conc = TR.concluidos();
      return `${topoTrilha()}
        ${sec("Etapa 1 · Aulas rápidas", `<span class="small muted">+${TR.XP_AULA} XP cada</span>`, `<div class="ap-b3fila">${VD.AULAS.map((a, i) => cardAula(a, i, feitas)).join("")}</div>`)}
        ${sec("Etapa 2 · Cursos do B3 Educação", `<span class="small muted">+${TR.XP_CURSO} XP cada</span>`, `<p class="small muted" style="margin:-4px 2px 10px">O curso completo e gratuito ligado a cada aula. Ao concluir, marque aqui.</p><div class="ap-b3fila">${TR.cursosDaTrilha().map((x) => cardCursoTrilha(x, conc)).join("")}</div>`)}
        ${sec("Aprenda a analisar sua carteira", "", `<div class="card ap-card">${guias.map(([e, t, s, h]) => row(h, `<span class="lg ap-ic">${e}</span>`, t, s, I.chev)).join("")}</div>`)}
        ${E ? (() => { const f = E.feed(window.APP.id()); return sec("Cursos da B3 Educação para você", '<a href="#/cursos">Ver todos</a>', `${fileira(f.porTipo.slice(0, 2).map((g) => g.cursos[0]).concat(f.destaques.slice(0, 2)))}<a class="btn primary ap-full" href="#/cursos">Ver cursos pelo meu perfil e carteira</a>`); })() : ""}
        ${sec("Glossário", "", TR.glossarioHTML())}`;
    },
  };

  // ---------- Acompanhamento ----------
  T.cursos = {
    empilhada: true, titulo: () => "Cursos para você",
    html({ id }) {
      if (!E) return vazio("🎓", "Cursos indisponíveis", "Não foi possível carregar o catálogo da B3 Educação.");
      const f = E.feed(id, U.store.get("edu:verComo", null));
      return `<section class="hero ap-cursos-hero"><span class="ap-ola-dt">Cursos gratuitos da B3 Educação</span><h1>Perfil ${f.perfilNome}</h1><p>Seu perfil: <b>${E.PERFIL_NOME[f.perfilProprio]}</b>${f.origem === "inferido" ? " (estimado pela carteira)" : ""}</p>
          <span class="ap-cursos-lbl">Ver cursos para o perfil</span>${seg("vercomo", f.perfil, [["con", "Conservador"], ["mod", "Moderado"], ["arr", "Agressivo"]])}</section>
        ${f.porTipo.length ? `<div class="ap-sec-h ap-sec-solta"><h2>Pelo que você tem na carteira</h2></div>${f.porTipo.map((g) => `<div class="ap-edu-tipo"><div class="ap-edu-h"><span class="lg" style="background:${E.cor(g.tipo)}">${E.svg(g.tipo, 22)}</span><div class="grow"><b>${U.esc(g.nome)}</b><span>${U.num(g.pct, 1)}% da sua carteira</span><div class="ap-edu-bar"><i style="width:${Math.max(3, g.pct)}%;background:${E.cor(g.tipo)}"></i></div></div></div>${fileira(g.cursos)}</div>`).join("")}` : ""}
        ${sec("Para o seu perfil", "", fileira(f.destaques))}
        ${f.proximos.length ? sec("Próximo passo", "", fileira(f.proximos)) : ""}
        <a class="btn ap-full" href="https://edu.b3.com.br/educacao-financeira/cursos" target="_blank" rel="noopener">Ver todos os cursos na B3 Educação ↗</a>
        <p class="small muted ap-nota">Conteúdo do B3 Educação. Não é recomendação de investimento.</p>`;
    },
    after({ id, rerender }) {
      $$("[data-vercomo]").forEach((b) => (b.onclick = () => { U.store.set("edu:verComo", b.dataset.vercomo === window.FEED.perfilDe(id).perfil ? null : b.dataset.vercomo); rerender(); }));
    },
  };
  T.acompanhar = {
    empilhada: true, titulo: () => "Lista de acompanhamento",
    html: () => { const w = U.store.get("app:watch", []); return w.length ? `<div class="card ap-card">${w.map((tk) => { const info = infoAtivo(tk) || {}, c = M.cotacoes[tk]; return row("#/ativo/" + tk, logoTk(tk, "#4f6d9a"), tk, U.esc(info.nome || ""), c ? U.sinal(c.var) : I.chev); }).join("")}</div><p class="small muted ap-nota">Toque na ☆ de qualquer ativo para adicionar ou tirar da lista.</p>` : vazio("👀", "Sua lista está vazia", "Acompanhe ativos sem precisar tê-los: toque na ☆ na página do ativo.", '<a class="btn primary" href="#/bolsa">Explorar a bolsa</a>'); },
  };

  // ---------- Relatórios ----------
  T.relatorios = {
    empilhada: true, titulo: () => "Relatórios e extratos",
    html: () => `<div class="card ap-card">${[["pos", "📊", "Posição consolidada", "Todos os investimentos"], ["mov", "🔁", "Movimentações", "Compras, vendas, aplicações e resgates"], ["prov", "💰", "Proventos", "Pagos e a receber"]].map(([k, e, t, s]) => `<button type="button" class="ap-row ap-btnrow" data-csv="${k}"><span class="lg ap-ic">${e}</span><div class="grow"><b>${t}</b><span>${s}</span></div><div class="ap-right"><span class="chip blue">⬇ CSV</span></div></button>`).join("")}</div>
      <a class="card ap-card ap-bora" href="../#/relatorios/planilha" target="_blank" rel="noopener"><span class="lg" style="background:#137a43;font-size:20px">📗</span><div class="grow"><b>Planilha Excel completa e informe de IR</b><span>Na versão para computador ↗</span></div></a>`,
    after({ id, r }) {
      $$("[data-csv]").forEach((b) => (b.onclick = () => {
        const k = b.dataset.csv;
        if (k === "pos") U.downloadCSV("posicao.csv", [["Investimento", "Tipo", "Quantidade", "Valor"]].concat(itens(id).map((x) => [nomeItem(x), x.sub, x.q ?? "", x.valor.toFixed(2)])));
        if (k === "mov") U.downloadCSV("movimentacoes.csv", [["Data", "Ativo", "Operação", "Quantidade", "Preço", "Valor"]].concat(r.inv.mov.map((m) => [m[0], m[2], m[3], m[5], m[6], m[7]])));
        if (k === "prov") U.downloadCSV("proventos.csv", [["Pagamento", "Ativo", "Tipo", "Status", "Valor líquido"]].concat((P ? P.lancamentos(id) : []).map((l) => [l.pagamento, l.tk, U.rotuloProv(l.tipo), l.status, (l.liq || 0).toFixed(2)])));
        U.toast("Arquivo baixado");
      }));
    },
  };

  // ---------- Menu ----------
  T.menu = {
    titulo: "Menu",
    html({ id }) {
      const n = nome().trim(), pf = F.perfilDe(id), Pf = C.perfis[pf.perfil], c = cfg();
      const it = (h, e, t, s, ext) => row(h, `<span class="lg ap-ic">${e}</span>`, t, s, I.chev, ext ? ' target="_blank" rel="noopener"' : "");
      const tg = (k, e, t, s, on) => `<div class="ap-row"><span class="lg ap-ic">${e}</span><div class="grow"><b>${t}</b><span>${s}</span></div><div class="ap-right"><button type="button" class="ap-switch" data-cfg="${k}" aria-pressed="${on}" aria-label="${t}"><i></i></button></div></div>`;
      return `<div class="card ap-card ap-perfil"><div class="lvl" style="background:${Pf.cor}">${(n || "EU").slice(0, 2).toUpperCase()}</div><div class="grow"><b class="ap-big2">${n ? U.esc(n) : "Investidor"}</b><span class="muted small">Perfil ${Pf.nome}${pf.origem === "inferido" ? " (estimado)" : ""}</span></div><button type="button" class="btn sm" id="editNome">Editar</button></div>
        <button type="button" class="card ap-card ap-bora ap-assist-menu" data-ask=""><span class="lg">${svIc("✦", 22)}</span><div class="grow"><b>Falar com a Emília</b><span>Tire dúvidas escrevendo ou falando</span></div>${I.chev}</button>
        <a class="card ap-card ap-aulas-banner" href="#/aulas"><span>🎓</span><div class="grow"><b>Aprenda a investir</b><span>Aulas de 1 minuto, cursos da B3 e como analisar sua carteira</span></div>${I.chev}</a>
        ${sec("Meus investimentos", "", `<div class="card ap-card">${it("#/invest", "💼", "Carteira", "Posição e distribuição")}${it("#/proventos", "💰", "Proventos", "Recebidos, a receber e radar")}${it("#/extrato", "🧾", "Extrato", "Movimentações e proventos")}${it("#/graficos", "📈", "Gráficos", "Rentabilidade e aportes")}${it("#/relatorios", "📄", "Relatórios", "Baixar posição e extratos")}${it("#/eventos", "📅", "Eventos", "Data-com, pagamentos e assembleias")}</div>`)}
        ${sec("Mercado", "", `<div class="card ap-card">${it("#/bolsa", "🏛️", "Bolsa", "Ibovespa, índices, moedas e cripto")}${it("#/acompanhar", "⭐", "Lista de acompanhamento", "Ativos que você segue")}${it("#/destaques", "🔥", "Destaques do dia", "Maiores altas e baixas, mais negociados")}${it("#/comparar", "⚖️", "Comparar ativos", "Lado a lado, com índices")}${it("#/ofertas", "📣", "Ofertas públicas", "IPOs e ofertas abertas")}${it("#/noticias", "🗞️", "Notícias e conteúdos", "Bora Investir e B3 Educação")}</div>`)}
        ${sec("Perfil", "", `<div class="card ap-card">${it("#/cursos", "🎓", "Cursos para o meu perfil", "B3 Educação, pelo perfil e pela carteira")}${it("#/perfil", "🧭", "Mapear meu perfil", pf.origem === "inferido" ? "Responda 8 perguntas (2 min)" : "Perfil " + Pf.nome + " · refazer")}</div>`)}
        ${sec("Configurações", "", `<div class="card ap-card">${tg("bio", "🔐", "Entrar com biometria", "Face ID ou digital", c.bio)}${tg("notif", "🔔", "Notificações", "Proventos, data-com e avisos", c.notif)}${tg("geo", "📍", "Localização", "Usada só para segurança da conta", c.geo)}${tg("hide", "🙈", "Ocultar valores", "Esconde os valores em reais", U.state.hide)}<button type="button" class="ap-row ap-btnrow" id="mPerso"><span class="lg ap-ic">⚙️</span><div class="grow"><b>Personalizar tela inicial</b><span>Escolha e ordene os blocos</span></div><div class="ap-right">${I.chev}</div></button></div>`)}
        ${sec("Ajuda", "", `<div class="card ap-card">${it("#/ajuda", "❓", "Central de ajuda", "Perguntas frequentes")}${it("#/termos", "📜", "Política e termos de uso", "Privacidade e uso dos dados")}<button type="button" class="ap-row ap-btnrow" id="mAvaliar"><span class="lg ap-ic">⭐</span><div class="grow"><b>Avaliar o app</b><span>Gostou ou não? Conte pra gente</span></div><div class="ap-right">${I.chev}</div></button>${it("../", "🖥️", "Versão para computador", "Mais detalhes e tabelas", true)}<button type="button" class="ap-row ap-btnrow" id="mSair"><span class="lg ap-ic" style="background:#fdeceb;color:#b3261e">↩</span><div class="grow"><b>Sair do aplicativo</b><span>Volta para a tela de entrada</span></div></button></div>`)}
        <p class="small muted ap-nota">B3 Investidor · protótipo v2 · dados de teste</p>`;
    },
    after() {
      $$("[data-cfg]").forEach((b) => (b.onclick = () => { const k = b.dataset.cfg; if (k === "hide") U.state.hide = !U.state.hide; else { setCfg(k, !cfg()[k]); U.toast({ bio: "Biometria", notif: "Notificações", geo: "Localização" }[k] + (cfg()[k] ? " ativada" : " desativada")); } render(true); }));
      $("#mPerso").onclick = personalizar;
      $("#mSair").onclick = () => { U.store.set("app:logado", false); go("#/login"); };
      $("#editNome").onclick = () => abrirSheet(`<h2>Seu nome</h2><label class="ap-field">Como podemos te chamar?<input id="nomeIn" maxlength="24" value="${U.esc(nome().trim())}"></label><button class="btn primary ap-full" id="nomeOk">Salvar</button>`, () => { $("#nomeOk").onclick = () => { U.store.set("app:nome", $("#nomeIn").value.trim() || " "); fecharSheet(); render(true); }; });
      $("#mAvaliar").onclick = () => abrirSheet(`<h2>O que você achou do app?</h2><div class="ap-2btn ap-thumbs"><button type="button" class="btn" data-nota="sim">${svIc("👍", 20)} Gostei</button><button type="button" class="btn" data-nota="nao">${svIc("👎", 20)} Não gostei</button></div><label class="ap-field">Quer contar mais? (opcional)<textarea id="avTxt" rows="3" placeholder="O que podemos melhorar?"></textarea></label><button class="btn primary ap-full" id="avOk">Enviar</button><p class="small muted">Protótipo: a avaliação fica salva só neste aparelho.</p>`, () => {
        let nota = null; $$("[data-nota]").forEach((b) => (b.onclick = () => { nota = b.dataset.nota; $$("[data-nota]").forEach((x) => x.classList.toggle("primary", x === b)); }));
        $("#avOk").onclick = () => { U.store.set("app:avaliacao", { nota, txt: $("#avTxt").value, em: new Date().toISOString() }); fecharSheet(); U.toast("Obrigado pela avaliação!"); };
      });
    },
  };

  // ---------- Ajuda, termos, avisos, perfil ----------
  const FAQ = [["Por que meu saldo é diferente do da corretora?", "O app soma tudo o que está em seu nome na B3 e nas contas conectadas, na data-base. A corretora pode usar outro horário de preço ou incluir produtos fora da B3."], ["As cotações são em tempo real?", "Os gráficos da aba Bolsa e de cada ativo são reais, com atraso de cerca de 15 minutos. Os valores da sua carteira neste protótipo são de teste."], ["O que é data-com?", "É o último dia para ter o ativo e receber um provento. No dia seguinte (data ex), quem compra não recebe aquele pagamento."], ["Posso comprar ou vender pelo app?", "Não. Compras e vendas são feitas pela sua corretora. A Área do Investidor serve para consultar, entender e acompanhar."], ["A assistente de IA recomenda investimentos?", "Não. Ela explica seus números e mostra onde encontrar as coisas, mas não indica o que comprar ou vender."], ["Como mudo a tela inicial?", "Em Menu → Personalizar tela inicial, ou no botão no fim da tela Início."]];
  T.ajuda = { empilhada: true, titulo: () => "Central de ajuda", html: () => `<div class="card ap-card faq">${FAQ.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</div><button type="button" class="btn primary ap-full" data-ask="Preciso de ajuda para usar o app">${svIc("✦", 18)} Falar com a assistente</button>` };
  T.termos = { empilhada: true, titulo: () => "Política e termos", html: () => `<div class="card ap-card ap-texto"><h3>Protótipo de estudo</h3><p>Este app é um protótipo acadêmico, sem vínculo oficial com a B3. Os dados de carteira são fictícios.</p><h3>Seus dados</h3><p>Nada do que você digita (nome, preferências, avaliação) sai deste aparelho: fica guardado apenas no navegador. A assistente de IA, quando ligada a um servidor, recebe só um resumo da tela e da carteira de teste.</p><h3>Cotações</h3><p>Os gráficos de mercado são fornecidos pelo TradingView, com atraso. Não são recomendação de investimento.</p></div>` };
  function avisos(id) {
    const r = window.CART.resumo(id), out = [];
    r.anunciados.slice().sort((a, b) => (a.data < b.data ? -1 : 1)).forEach((p) => out.push(["💰", `${p.tk}: ${U.brl(p.valor)} a receber`, `${U.rotuloProv(p.tp)} em ${U.data(p.data)}`, "#/proventos/receber"]));
    eventos(id).filter((e) => e.e === "📌").slice(0, 3).forEach((e) => out.push(["📌", e.t, "Último dia para ter direito ao provento", e.h]));
    if (r.pendInst) out.push(["⚠️", `${r.pendInst} não atualizou`, "Seu saldo pode estar incompleto", "#/menu"]);
    return out;
  }
  T.avisos = { empilhada: true, titulo: () => "Avisos", html: ({ id }) => { const a = avisos(id); return a.length ? `<div class="card ap-card">${a.map(([e, t, s, h]) => row(h, `<span class="lg ap-ic">${e}</span>`, U.esc(t), U.esc(s), I.chev)).join("")}</div>` : vazio("🔔", "Nenhum aviso", "Você está em dia."); } };
  T.perfil = { empilhada: true, titulo: () => "Mapear meu perfil", html: (ctx) => (window.VIEWS.perfil ? window.VIEWS.perfil.html(ctx) : ""), after: (ctx) => window.VIEWS.perfil && window.VIEWS.perfil.after && window.VIEWS.perfil.after(ctx) };

  // ======================================================================
  // NAVEGAÇÃO
  // ======================================================================
  window.addEventListener("hashchange", () => { const m = location.hash.match(/^#\/mercado\/(comparar|destaques|ofertas)(.*)$/); if (m) location.replace("#/" + m[1] + m[2]); });
  function parse() {
    let h = location.hash.replace(/^#\/?/, "") || "inicio";
    const base = h.split("/")[0];
    if (ALIAS[base]) h = ALIAS[base] + h.slice(base.length);
    if (h.startsWith("invest/rentabilidade")) h = "graficos";
    const [rota, ...params] = h.split("/");
    return { rota, params: params.map(decodeURIComponent) };
  }
  function go(h, manterScroll) { if (location.hash === h) render(manterScroll); else { manter = !!manterScroll; location.hash = h; } }
  let manter = false;

  function render(manterScroll) {
    let { rota, params } = parse();
    if (!U.store.get("app:logado", false)) rota = "login";
    const tela = T[rota] || T.inicio, ctx = { id: invId, r: window.CART.resumo(invId), params, rerender: () => render(true) };
    const titulo = typeof tela.titulo === "function" ? tela.titulo(ctx) : tela.titulo;
    const sc = $("#app"), y = sc.scrollTop;
    document.body.classList.toggle("ap-sem-abas", !!tela.semAbas);
    document.body.classList.toggle("ap-login-on", rota === "login");
    const avs = rota !== "login" ? avisos(invId).length : 0;
    $("#apTop").innerHTML = tela.semAbas ? "" : tela.empilhada
      ? `<button class="ap-ib" id="voltar" aria-label="Voltar">${I.voltar}</button><h1 class="ap-h1">${U.esc(titulo || "")}</h1><span class="ap-ib-sp"></span>`
      : `${rota === "inicio" ? `<img src="../assets/b3-logo.png" alt="B3" class="ap-logo">` : `<h1 class="ap-h1">${U.esc(titulo || "")}</h1>`}<span class="grow"></span><button class="ap-ib" id="apHide" aria-pressed="${U.state.hide}" aria-label="${U.state.hide ? "Mostrar valores" : "Ocultar valores"}">${U.state.hide ? I.olhoX : I.olho}</button><a class="ap-ib" href="#/avisos" aria-label="Avisos">${I.sino}${avs ? `<span class="badge">${avs}</span>` : ""}</a>`;
    const aba = { cursos: "menu", ativo: "bolsa", extrato: "invest", graficos: "invest", eventos: "inicio", acompanhar: "bolsa", destaques: "bolsa", comparar: "bolsa", ofertas: "bolsa", aulas: "menu", noticias: "inicio", relatorios: "menu", ajuda: "menu", termos: "menu", perfil: "menu", avisos: "inicio" }[rota] || rota;
    $("#apTabs").innerHTML = TABS.map(([k, t]) => `<a href="#/${k}" class="${aba === k ? "on" : ""}" ${aba === k ? 'aria-current="page"' : ""}>${I[k]}<span>${t}</span></a>`).join("");
    sc.innerHTML = `<div class="ap-conteudo ${tela.empilhada ? "ap-empilhada" : ""}">${tela.html(ctx)}</div>`;
    if (tela.after) tela.after(ctx);
    iconizar(sc);
    $$("#app [data-video]").forEach((b) => (b.onclick = () => VD.abrir(b.dataset.video)));
    const v = $("#voltar"); if (v) v.onclick = () => (history.length > 1 ? history.back() : go("#/inicio"));
    const hb = $("#apHide"); if (hb) hb.onclick = () => { U.state.hide = !U.state.hide; U.toast(U.state.hide ? "Valores ocultos" : "Valores visíveis"); render(true); };
    sc.scrollTop = manterScroll || manter ? y : 0; manter = false;
  }
  window.addEventListener("hashchange", () => render());
  document.addEventListener("click", (e) => { const a = e.target.closest("[data-edu]"); if (a && window.EDU) window.EDU.marcarVisto(a.dataset.edu); });
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-concluir]"); if (!b || !window.TRILHA) return; const ok = window.TRILHA.alternarCurso(b.dataset.concluir); U.toast(ok ? `Curso concluído: +${window.TRILHA.XP_CURSO} XP` : "Conclusão desmarcada"); render(true); });

  // popover dos "i" (mesmo comportamento do site)
  let pop = null;
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-info]"); if (pop) { pop.remove(); pop = null; } if (!b) return;
    pop = document.createElement("div"); pop.className = "pop"; pop.textContent = b.dataset.info; document.body.appendChild(pop);
    const r = b.getBoundingClientRect(); pop.style.top = window.scrollY + r.bottom + 8 + "px"; pop.style.left = Math.max(8, Math.min(r.left - 20, innerWidth - pop.offsetWidth - 8)) + "px"; e.stopPropagation();
  });

  // folha inferior
  function abrirSheet(html, after) { const s = $("#sheet"), bg = $("#sheetBg"); s.innerHTML = `<div class="ap-grab"></div>${html}`; s.hidden = false; bg.hidden = false; requestAnimationFrame(() => { s.classList.add("on"); bg.classList.add("on"); }); bg.onclick = fecharSheet; if (after) after(); iconizar(s); }
  function fecharSheet() { const s = $("#sheet"), bg = $("#sheetBg"); s.classList.remove("on"); bg.classList.remove("on"); setTimeout(() => { s.hidden = true; bg.hidden = true; }, 220); }

  // relógio da barra de status (moldura no computador)
  const hora = () => { const el = $("#hora"); if (el) el.textContent = new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }); };

  // a assistente e os vídeos do site usam window.APP e window.TOUR
  window.APP = { id: () => invId, render: () => render(true) };
  window.TOUR = { iniciar: () => U.toast("Os tours guiados estão na versão para computador"), fechar() {} };
  function fabAssistente() {
    const sc = $("#app"), fab = $("#aiFab"); let ultimo = 0;
    sc.addEventListener("scroll", () => { const y = sc.scrollTop; fab.classList.toggle("mini", y > 80 && y > ultimo); ultimo = y; }, { passive: true });
    if (!U.store.get("app:chatVisto", false)) document.body.classList.add("ap-dica-chat");
    const x = $("#aiDicaX"); if (x) x.onclick = (e) => { e.stopPropagation(); document.body.classList.remove("ap-dica-chat"); U.store.set("app:chatVisto", true); };
    const d = $("#aiDica"); if (d) d.onclick = () => window.CHAT.abrir();
  }
  window.APP_INICIAR = function () {
    render(); hora(); setInterval(hora, 30000); fabAssistente();
    if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("sw.js").catch(() => {});
  };
})();

// Abrir o site já acorda o servidor da Emília no WhatsApp (o plano gratuito do Render dorme quando fica parado).
(function () {
  if (!/\.github\.io$/.test(location.hostname)) return; // testes locais não chamam o servidor
  const acordar = () => { if (!document.hidden) fetch("https://assistente-b3-whatsapp.onrender.com/saude", { mode: "no-cors", cache: "no-store" }).catch(() => {}); };
  acordar(); setInterval(acordar, 600000); document.addEventListener("visibilitychange", acordar);
})();
