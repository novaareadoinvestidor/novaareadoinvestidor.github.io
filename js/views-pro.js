/* B3 [PRO] — área premium (botão "B3 Pro" no topo).
 * #/pro            vitrine com as ferramentas (mesmo layout da B3 Pro em desenvolvimento)
 * #/pro/whatsapp   Assistente B3 no WhatsApp: ativação (número, código, PIN, alertas) + conversa funcional
 * #/pro/insights   diagnóstico da carteira (calculado dos dados; explica, não recomenda)
 * #/pro/analise    análise dos ativos da carteira com a assistente de IA
 * Na produção, o WhatsApp usa a WhatsApp Business Platform (Cloud API) da Meta com webhook no servidor da B3 — ver dev.html.
 */
(function () {
  const U = window.U, K = window.CONSOL, V = window.VIEWS, C = window.CATALOGO;
  const svg = (d, s = 22) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = {
    insights: svg('<rect x="3" y="7" width="15" height="11" rx="2"/><path d="M3 11h15"/><path d="M19 3l.7 1.6L21.3 5.3l-1.6.7L19 7.6l-.7-1.6L16.7 5.3l1.6-.7z"/>'),
    analise: svg('<path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z"/><path d="M19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>'),
    rent: svg('<path d="m3 17 6-6 4 4 8-8"/><path d="M15 7h6v6"/>'),
    evol: svg('<path d="M6 20V12M12 20V6M18 20v-9"/>'),
    radar: svg('<circle cx="12" cy="12" r="9"/><path d="M12 12V3a9 9 0 0 1 9 9z"/>'),
    cal: svg('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01"/>'),
    wa: svg('<path d="M20.5 11.5a8.5 8.5 0 0 1-12.6 7.4L3.5 20l1.2-4.2A8.5 8.5 0 1 1 20.5 11.5z"/><path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.6-2-1-1 .8c-1-.4-2.4-1.8-2.8-2.8l.8-1-1-2z"/>'),
    bolsa: svg('<path d="M6 20V10M12 20V4M18 20v-7"/>'),
    voltar: svg('<path d="m15 18-6-6 6-6"/>', 18),
    cadeado: svg('<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', 18),
    escudo: svg('<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="m9 12 2 2 4-4"/>', 18),
    seta: svg('<path d="m9 18 6-6-6-6"/>', 18),
  };
  const FERRAMENTAS = [
    { id: "insights", t: "Insights da carteira com IA", d: "Diagnósticos exclusivos com análises personalizadas da sua carteira para investir com ainda mais segurança.", b: "Conferir insights", u: "#/pro/insights" },
    { id: "analise", t: "Análise de ativos com IA", d: "Indicadores, balanços e comparativos detalhados de Ações e BDRs, seus e do mercado, com suporte de IA especializada.", b: "Analisar ativos", u: "#/pro/analise" },
    { id: "rent", t: "Rentabilidade de ativos", d: "Acompanhe o desempenho detalhado de cada ativo e descubra o que está rendendo mais.", b: "Consultar rentabilidade", u: "#/carteira/rentabilidade" },
    { id: "evol", t: "Evolução do patrimônio", d: "Progresso da evolução financeira com gráficos comparativos e análise completa do seu histórico.", b: "Acompanhar patrimônio", u: "#/inicio" },
    { id: "radar", t: "Radar de proventos", d: "Detalhes de proventos futuros e comparação de rendimentos dos ativos para decisões mais estratégicas.", b: "Abrir radar", u: "#/proventos" },
    { id: "cal", t: "Calendário de proventos", d: "Consulta simples das datas de pagamentos e valores previstos para seus ativos.", b: "Acessar calendário", u: "#/proventos/calendario" },
    { id: "wa", t: "Assistente no WhatsApp", d: "Tire dúvidas da carteira, peça gráficos e receba alertas de proventos e eventos, sem precisar entrar no site.", b: "Ativar no WhatsApp", u: "#/pro/whatsapp", novo: true },
    { id: "bolsa", t: "Bolsa", d: "Cotações de ativos listados na B3 em tempo real e criação de listas com ativos favoritos.", b: "Em breve", u: "", app: true },
  ];

  // ---------------------------------------------------------------- vitrine
  function cartao(f) {
    return `<article class="pro-card${f.novo ? " novo" : ""}">${f.novo ? '<span class="pro-selo">Novo</span>' : f.app ? '<span class="pro-selo app">Disponível no app</span>' : ""}
      <span class="pro-ic">${IC[f.id]}</span><h3>${f.t}</h3><p>${f.d}</p>
      ${f.u ? `<a class="pro-btn" href="${f.u}">${f.b}</a>` : `<span class="pro-btn off" aria-disabled="true">${f.b}</span>`}</article>`;
  }
  function vitrine() {
    return `<section class="pro-hero" aria-labelledby="proT">
      <h1 id="proT">Aproveite ao máximo suas ferramentas B3 <span class="pro-tag">[PRO]</span></h1>
      <p>Explore todas as soluções e transforme seus dados em estratégia na hora de investir.</p>
      <div class="pro-carrossel" id="proCar">${FERRAMENTAS.map(cartao).join("")}</div>
      <div class="pro-pag"><button type="button" class="pro-nav" data-car="-1" aria-label="Anteriores">‹</button><span id="proPag">1 de 2</span><button type="button" class="pro-nav" data-car="1" aria-label="Próximas">›</button></div>
    </section>
    <section class="card pro-destaque">
      <div><span class="chip blue">Novidade do protótipo</span><h2>Sua carteira no WhatsApp, sem precisar fazer login</h2>
      <p class="muted">Pergunte quanto rendeu, peça o gráfico da carteira ou o calendário de proventos e receba alertas na hora certa. O acesso é protegido por número verificado e PIN, e você cancela quando quiser respondendo SAIR.</p>
      <a class="btn primary" href="#/pro/whatsapp">Ativar e testar agora</a></div>
      <div class="pro-mini" aria-hidden="true"><div class="wa-b in">Quanto minha carteira rendeu este mês?</div><div class="wa-b out">Nos últimos 30 dias sua carteira subiu 1,8%. Quem mais ajudou foi TAEE11.</div><div class="wa-b in">Me manda o gráfico</div></div>
    </section>
    <p class="small muted">A B3 [PRO] reúne ferramentas avançadas da Área do Investidor. Nada aqui é recomendação de investimento. Dados de teste.</p>`;
  }
  function vitrineDepois(app) {
    const car = app.querySelector("#proCar"), pag = app.querySelector("#proPag");
    const porPagina = () => Math.max(1, Math.round(car.clientWidth / (car.firstElementChild.getBoundingClientRect().width + 16)));
    const total = () => Math.ceil(FERRAMENTAS.length / porPagina());
    const atual = () => Math.round(car.scrollLeft / car.clientWidth) + 1;
    const sync = () => { pag.textContent = `${Math.min(atual(), total())} de ${total()}`; };
    app.querySelectorAll("[data-car]").forEach((b) => b.addEventListener("click", () => car.scrollBy({ left: +b.dataset.car * car.clientWidth, behavior: "smooth" })));
    car.addEventListener("scroll", () => requestAnimationFrame(sync), { passive: true }); sync();
  }

  const topoPro = (titulo, sub) => `<div class="pro-topo"><a href="#/pro" class="pro-volta">${IC.voltar} B3 <b>[PRO]</b></a><div><h1>${titulo}</h1>${sub ? `<p class="muted">${sub}</p>` : ""}</div></div>`;

  // ---------------------------------------------------------------- insights
  function insights(ctx) {
    const id = ctx.id, its = K.itens(id, true), cl = K.porClasse(id), r30 = K.resultado(id, "30D"), r12 = K.resultado(id, "12M");
    const r = ctx.r, cdi12 = r.cdi.length ? r.cdi[r.cdi.length - 1][1] : 0, rent = r.rent.length ? r.rent[r.rent.length - 1][1] : 0;
    const top = its[0], top3 = its.slice(0, 3).reduce((a, x) => a + x.pct, 0);
    const nome = (x) => (x.tipo === "rf" ? x.nome : x.cod);
    const ct = K.contribuicao(id, "12M"), mais = ct[0], menos = ct[ct.length - 1];
    const prov12 = r.recebidos12.reduce((a, p) => a + p.valor, 0);
    const card = (nivel, titulo, txt, pergunta) => `<article class="card pro-ins ${nivel}"><span class="pro-ins-n">${{ ok: "Ponto forte", at: "Atenção", in: "Para entender" }[nivel]}</span><h3>${titulo}</h3><p>${txt}</p><button class="btn sm" data-ask="${U.esc(pergunta)}">Perguntar à IA</button></article>`;
    const lista = [
      top.pct > 30 ? card("at", `${nome(top)} é ${U.num(top.pct, 1)}% da carteira`, `Um único investimento concentra quase um terço do seu patrimônio. Se ele oscilar, o total sente bastante. Os 3 maiores somam ${U.num(top3, 1)}%.`, `O que significa ter ${U.num(top.pct, 0)}% da carteira em ${nome(top)}?`)
        : card("ok", "Nenhum investimento passa de 30%", `Seu maior investimento é ${nome(top)}, com ${U.num(top.pct, 1)}%. Os 3 maiores somam ${U.num(top3, 1)}% do total.`, "Como a diversificação protege a carteira?"),
      card(cl.length >= 3 ? "ok" : "at", `${cl.length} ${cl.length === 1 ? "classe" : "classes"} de investimento`, `Divisão atual: ${cl.map((c) => `${c.nome} ${U.num(c.pct, 0)}%`).join(", ")}.`, "Explique a divisão da minha carteira por classe"),
      card(rent >= cdi12 ? "ok" : "in", `Desde o início do histórico, ${U.sinal(rent)} contra ${U.sinal(cdi12)} do CDI`, rent >= cdi12 ? "Sua carteira rendeu acima do CDI no período, já descontando aportes e retiradas." : "No período sua carteira rendeu menos que o CDI. Isso é comum em carteiras com renda variável, que oscilam mais, e o resultado muda com o prazo analisado.", "Por que comparar minha carteira com o CDI?"),
      card("in", `Em 12 meses, ${nome(mais)} foi quem mais ajudou`, `${nome(mais)} somou ${U.brl(mais.ganho)} ao resultado. Quem mais pesou contra foi ${nome(menos)} (${U.brl(menos.ganho)}). Variação de mercado, sem contar aportes.`, `Por que ${nome(menos)} pesou contra nos últimos 12 meses?`),
      card(prov12 > 0 ? "ok" : "in", `${U.brl(prov12)} em proventos nos últimos 12 meses`, `${r.anunciados.length ? `Ainda há ${r.anunciados.length} pagamento(s) anunciado(s) para cair.` : "Não há novos pagamentos anunciados agora."} Proventos são uma parte do retorno que não depende de vender.`, "Quanto vou receber de proventos?"),
      card(r30.pct >= 0 ? "ok" : "in", `Últimos 30 dias, ${U.sinal(r30.pct)} (${U.brl(r30.ganho)})`, `Em 12 meses a variação de mercado foi ${U.sinal(r12.pct)}. Olhar prazos diferentes evita conclusões precipitadas por um mês ruim ou bom.`, "O que mais pesou no resultado dos últimos 30 dias?"),
    ];
    return `${topoPro("Insights da carteira com IA", "Diagnóstico calculado com os seus dados. Explica a carteira, não recomenda compra ou venda.")}
      <div class="grid g3 pro-ins-grid">${lista.join("")}</div>
      <p class="small muted">Dados de referência com D+2. Para conversar sobre qualquer insight, use “Perguntar à IA” ou o Assistente B3 no WhatsApp.</p>`;
  }

  // ---------------------------------------------------------------- análise de ativos
  function analise(ctx) {
    const its = K.itens(ctx.id, true).filter((x) => x.tipo === "b3" && (x.classe === "Renda variavel" || /bdr/i.test(x.sub || "")));
    const linhas = its.map((x) => { const m = C.ativos[x.cod] || {}; return `<tr><td><a href="#/ativo/${U.slug(x.cod)}" class="tk" data-emp="${x.cod}">${x.cod}</a><br><small class="muted">${U.esc(m.setor || "")}</small></td><td class="num">${U.brl(x.valor)}</td><td class="num">${U.num(x.pct, 1)}%</td><td><div class="pro-acoes"><a class="btn sm" href="#/ativo/${U.slug(x.cod)}">Indicadores</a><button class="btn sm primary" data-ask="Analise os indicadores de ${x.cod} de forma simples, sem recomendar compra ou venda">Analisar com IA</button></div></td></tr>`; }).join("");
    return `${topoPro("Análise de ativos com IA", "Indicadores, comparativos e explicação em linguagem simples dos ativos de renda variável da sua carteira.")}
      <div class="card"><table class="tbl-ativos pro-tbl"><thead><tr><th>Ativo</th><th class="num">Valor</th><th class="num">% da carteira</th><th></th></tr></thead><tbody>${linhas || '<tr><td colspan="4" class="muted">Sua carteira não tem ações, FIIs ou BDRs.</td></tr>'}</tbody></table></div>
      <p class="small muted">Para comparar com outros ativos do mercado, use Mercado › Comparar ativos.</p>`;
  }

  // ================================================================ WhatsApp
  const CFG_K = "wa:cfg", HIST_K = "wa:hist";
  const ALERTAS = [
    ["prov", "Proventos anunciados e pagos", true], ["datacom", "Data-com amanhã de um ativo seu", true],
    ["venc", "Vencimento de renda fixa e Tesouro", true], ["semana", "Resumo da carteira toda sexta às 18h", true],
    ["var", "Variação forte de um ativo (mais de 5% no dia)", false], ["ir", "Prazos do Imposto de Renda", true],
  ];
  const cfgPadrao = () => ({ etapa: 0, numero: "", codigo: "", pin: "", alertas: Object.fromEntries(ALERTAS.map(([k, , v]) => [k, v])), ativo: false });
  let cfg = Object.assign(cfgPadrao(), U.store.get(CFG_K, {}));
  let hist = U.store.get(HIST_K, []);
  let sessao = { ate: 0, erros: 0, bloqueio: 0, pendente: null };
  const salvar = () => { U.store.set(CFG_K, cfg); U.store.set(HIST_K, hist.slice(-80)); };
  const hora = () => new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  const site = () => location.origin + location.pathname;
  const mascara = (n) => n.replace(/\D/g, "").replace(/^(\d{2})(\d{1})(\d{4})(\d{0,4}).*/, "($1) $2 $3-$4");
  const sp = (v) => (v >= 0 ? "+" : "−") + U.num(Math.abs(v), 2) + "%"; // sinal em texto puro (WhatsApp e SVG)
  const PER = { "7D": "7 dias", "30D": "30 dias", "6M": "6 meses", "12M": "12 meses", "24M": "24 meses", TUDO: "desde o começo" };
  const fmt = (t) => U.esc(t).replace(/\*([^*\n]+)\*/g, "<b>$1</b>").replace(/_([^_\n]+)_/g, "<i>$1</i>").replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>').replace(/\n/g, "<br>");

  // ---------- gráficos que viram "imagem" na conversa ----------
  function graficoPizza(id) {
    const cl = K.porClasse(id); let a = -Math.PI / 2; const R = 62, cx = 80, cy = 80;
    const fatias = cl.map((c) => { const a2 = a + (c.pct / 100) * Math.PI * 2, g = a2 - a > Math.PI ? 1 : 0; const p = `M${cx},${cy} L${cx + R * Math.cos(a)},${cy + R * Math.sin(a)} A${R},${R} 0 ${g} 1 ${cx + R * Math.cos(a2)},${cy + R * Math.sin(a2)} Z`; a = a2; return `<path d="${p}" fill="${c.cor}" stroke="#fff" stroke-width="2"/>`; }).join("");
    const leg = cl.map((c, i) => `<g transform="translate(158 ${24 + i * 26})"><rect width="11" height="11" rx="3" fill="${c.cor}"/><text x="17" y="10" font-size="11" fill="#14213d">${U.esc(c.nome.replace("B3 Ações, FIIs e ETFs", "Ações, FIIs e ETFs"))}</text><text x="178" y="10" font-size="11" font-weight="700" fill="#14213d" text-anchor="end">${U.num(c.pct, 1)}%</text></g>`).join("");
    return `<svg viewBox="0 0 340 176" role="img" aria-label="Gráfico da carteira por classe" xmlns="http://www.w3.org/2000/svg"><rect width="340" height="176" fill="#fff"/>${fatias}<circle cx="80" cy="80" r="30" fill="#fff"/><text x="80" y="84" text-anchor="middle" font-size="11" font-weight="700" fill="#06377b">B3</text>${leg}<text x="10" y="168" font-size="9.5" fill="#6b7890">Área do Investidor B3 · posição de referência D+2</text></svg>`;
  }
  function graficoLinha(id, per) {
    const res = K.resultado(id, per), s = res.serie, W = 330, H = 176, pl = 10, pr = 10, pt = 34, pb = 26;
    const vs = s.map((p) => p[1]), mn = Math.min(...vs), mx = Math.max(...vs), dy = mx - mn || 1;
    const X = (i) => pl + (i / (s.length - 1)) * (W - pl - pr), Y = (v) => pt + (1 - (v - mn) / dy) * (H - pt - pb);
    const d = s.map((p, i) => `${i ? "L" : "M"}${X(i).toFixed(1)},${Y(p[1]).toFixed(1)}`).join(" ");
    const cor = res.ganho >= 0 ? "#137a43" : "#b3261e";
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Evolução do patrimônio" xmlns="http://www.w3.org/2000/svg"><rect width="${W}" height="${H}" fill="#fff"/>
      <text x="10" y="16" font-size="11" fill="#6b7890">Evolução do patrimônio · ${PER[per]}</text><text x="10" y="29" font-size="12.5" font-weight="700" fill="${cor}">${sp(res.pct)} · ${res.ganho >= 0 ? "+" : "−"}${U.brl(Math.abs(res.ganho), true)}</text>
      <path d="${d} L${X(s.length - 1)},${H - pb} L${X(0)},${H - pb} Z" fill="${cor}" opacity=".08"/><path d="${d}" fill="none" stroke="${cor}" stroke-width="2"/>
      <text x="10" y="${H - 9}" font-size="9.5" fill="#6b7890">${U.data(s[0][0])}</text><text x="${W - 10}" y="${H - 9}" font-size="9.5" fill="#6b7890" text-anchor="end">${U.data(s[s.length - 1][0])}</text></svg>`;
  }

  // ---------- respostas do bot ----------
  const MENU = "Escolha uma opção ou escreva sua pergunta:\n\n*1* Saldo e resultado\n*2* Gráfico da carteira\n*3* Evolução do patrimônio\n*4* Próximos proventos\n*5* Rentabilidade x CDI\n*6* Meus alertas\n*7* Abrir a Área do Investidor";
  const BOTOES_MENU = ["Saldo", "Gráfico da carteira", "Próximos proventos"];
  const sensivel = (t) => /^(1|2|3|4|5)$/.test(t) || /saldo|quanto (eu )?tenho|patrimonio|total|rend|ganh|perd|lucr|resultado|grafico|pizza|distribui|evolu|provento|dividend|receber|pagamento|rentabil|cdi|carteira|[a-z]{4}\d{1,2}\b/.test(t);
  const desbloqueado = () => Date.now() < sessao.ate;

  function intencao(t) {
    const id = window.APP.id(), r = window.CART.resumo(id), nome = (x) => (x.tipo === "rf" ? x.nome : x.cod);
    if (/^(1)$/.test(t) || /saldo|quanto (eu )?tenho|total|resultado|rend|ganh|perd|lucr/.test(t)) {
      const r30 = K.resultado(id, "30D"), ct = K.contribuicao(id, "30D");
      return { texto: `*Seu patrimônio hoje:* ${U.brl(r30.fim, true)}\n\nÚltimos 30 dias: *${sp(r30.pct)}* (${r30.ganho >= 0 ? "+" : "−"}${U.brl(Math.abs(r30.ganho), true)})\nQuem mais ajudou: ${nome(ct[0])}\nQuem mais pesou contra: ${nome(ct[ct.length - 1])}\n\n_Variação de mercado, sem contar aportes. Posição de referência D+2._`, botoes: ["Gráfico da carteira", "Evolução 12 meses", "Menu"] };
    }
    if (/^(2)$/.test(t) || /pizza|distribui|grafico( da)? carteira|grafico$|^grafico|divisao/.test(t) && !/evolu|patrimonio|12|6 ?m|30/.test(t)) {
      return { img: graficoPizza(id), texto: `Sua carteira por classe: ${K.porClasse(id).map((c) => `${c.nome} ${U.num(c.pct, 0)}%`).join(", ")}.`, botoes: ["Evolução 12 meses", "Saldo", "Menu"] };
    }
    if (/^(3)$/.test(t) || /evolu|patrimonio|historico/.test(t) || /grafico/.test(t)) {
      const per = /24|2 anos/.test(t) ? "24M" : /6 ?m|6 meses|semestre/.test(t) ? "6M" : /30|mes\b|mes$/.test(t) ? "30D" : /inicio|comeco|tudo/.test(t) ? "TUDO" : "12M";
      return { img: graficoLinha(id, per), texto: `Evolução do seu patrimônio (${PER[per]}). Peça "evolução 6 meses", "30 dias" ou "desde o início" para mudar o período.`, botoes: ["Evolução 30 dias", "Evolução desde o início", "Menu"] };
    }
    if (/^(4)$/.test(t) || /provento|dividend|receber|pagamento|jcp/.test(t)) {
      const an = r.anunciados.slice().sort((a, b) => (a.data < b.data ? -1 : 1)), rec = r.recebidos12.reduce((a, p) => a + p.valor, 0);
      return { texto: an.length ? `*Próximos pagamentos:*\n${an.map((p) => `• ${p.tk}: ${U.brl(p.valor, true)} em ${U.data(p.data)}`).join("\n")}\n\nNos últimos 12 meses você recebeu *${U.brl(rec, true)}*.` : `Não há pagamentos anunciados agora. Nos últimos 12 meses você recebeu *${U.brl(rec, true)}*. Eu te aviso aqui quando sair um novo.`, botoes: ["Calendário completo", "Menu"] };
    }
    if (/^(5)$/.test(t) || /rentabil|cdi|ibov/.test(t)) {
      const ul = (s) => (s.length ? s[s.length - 1][1] : 0);
      return { texto: `*Rentabilidade desde ${U.data(r.dataIni)}*\nSua carteira: *${sp(ul(r.rent))}*\nCom proventos: ${sp(ul(r.rentProv))}\nCDI: ${sp(ul(r.cdi))}\nIbovespa: ${sp(ul(r.ibov))}\n\n_Já desconta o dinheiro que você colocou ou tirou._`, botoes: ["Evolução 12 meses", "Menu"] };
    }
    const tk = (t.match(/\b([a-z]{4}\d{1,2})\b/) || [])[1];
    if (tk) {
      const x = K.itens(id, true).find((i) => i.cod && i.cod.toLowerCase() === tk);
      return x ? { texto: `*${x.cod}* ${U.esc(x.nome)}\nQuantidade: ${U.num(x.q, 0)}\nPreço de referência: ${U.brl(x.preco, true)}\nValor: *${U.brl(x.valor, true)}* (${U.num(x.pct, 1)}% da carteira)\n\nDetalhes e indicadores: ${site()}#/ativo/${U.slug(x.cod)}`, botoes: ["Próximos proventos", "Menu"] }
        : { texto: `Você não tem ${tk.toUpperCase()} na carteira. Para ver cotação e indicadores: ${site()}#/ativo/${tk}` };
    }
    return null;
  }

  function conferirPin(pin) {
    if (Date.now() < sessao.bloqueio) return { erro: "Acesso bloqueado por alguns minutos." };
    if (pin === cfg.pin) { sessao.ate = Date.now() + 10 * 60 * 1000; sessao.erros = 0; const p = sessao.pendente; sessao.pendente = null; const r = (p && intencao(p)) || { texto: "Pronto, confirmado. Pode perguntar.", botoes: BOTOES_MENU }; r.texto = "PIN confirmado. Valores liberados por 10 minutos.\n\n" + r.texto; return { ok: r }; }
    sessao.erros++;
    if (sessao.erros >= 3) { sessao.bloqueio = Date.now() + 15 * 60 * 1000; sessao.pendente = null; return { bloqueou: { texto: "PIN incorreto 3 vezes. Bloqueei o acesso aos valores por 15 minutos e avisei você por e-mail. Se não foi você, responda *SAIR*." } }; }
    return { erro: `PIN incorreto. Você tem mais ${3 - sessao.erros} tentativa(s).` };
  }
  async function responder(txt) {
    const t = U.normaliza(txt).replace(/[?!.,;]+/g, " ").trim();
    // bloqueio por PIN errado
    if (Date.now() < sessao.bloqueio) return { texto: "Por segurança, o acesso aos valores está bloqueado por alguns minutos. Se não foi você, responda *SAIR* para desligar o assistente." };
    // PIN nunca é digitado na conversa (ficaria no histórico do celular)
    if (/^\d{4}$/.test(t) && sessao.pendente !== null) return { texto: "Por segurança, não digite o PIN na conversa, porque ele ficaria salvo no histórico. Toque em *Digitar PIN* para abrir o formulário protegido.", botoes: ["Digitar PIN"] };
    if (/^(sair|parar|cancelar|desativar|stop)$/.test(t)) { cfg.ativo = false; cfg.etapa = 0; salvar(); setTimeout(() => window.APP.render(), 900); return { texto: "Pronto, o Assistente B3 foi desligado neste número e seus alertas foram cancelados. Para voltar, é só ativar de novo na Área do Investidor." }; }
    if (!t || /^(oi|ola|menu|ajuda|inicio|bom dia|boa tarde|boa noite|opcoes|0)$/.test(t)) return { texto: `Oi! Sou o *Assistente B3*. Posso mostrar seus números, mandar gráficos e tirar dúvidas sobre investimentos e sobre a Área do Investidor.\n\n${MENU}`, botoes: BOTOES_MENU };
    if (/^(6)$/.test(t) || /alerta|notifica|aviso/.test(t)) return { texto: `*Seus alertas ativos:*\n${ALERTAS.filter(([k]) => cfg.alertas[k]).map(([, n]) => "• " + n).join("\n") || "Nenhum"}\n\nPara mudar, use o painel ao lado na Área do Investidor.`, botoes: ["Menu"] };
    if (/^(7)$/.test(t) || /^(site|link|area do investidor|abrir)$/.test(t)) return { texto: `Acesse a Área do Investidor: ${site()}#/inicio` };
    if (/calendario/.test(t)) return { texto: `Calendário de proventos com data-com, data ex e pagamentos: ${site()}#/proventos/calendario` };
    if (/comprar|vender|devo |recomenda|vale a pena|qual acao|melhor acao|investir em/.test(t)) return { texto: "Não posso recomendar compra ou venda. Essa regra protege você: a B3 é a bolsa, não uma consultoria.\n\nPosso explicar como um investimento funciona, mostrar seus números ou indicar um curso gratuito da B3 Educação. Para uma recomendação, procure um profissional certificado pela sua corretora." };
    if (/senha|cpf|token|codigo de acesso/.test(t)) return { texto: "Nunca peço senha, CPF ou código de acesso por aqui. Se alguém pedir em nome da B3, é golpe. Para trocar a senha, entre na Área do Investidor." };
    if (sensivel(t)) {
      if (!desbloqueado()) { sessao.pendente = t; return { texto: "Para mostrar valores, confirme que é você com o seu *PIN de 4 dígitos*. Ele é digitado num formulário protegido e não fica salvo na conversa.", botoes: ["Digitar PIN"] }; }
      const r = intencao(t); if (r) return r;
    }
    // dúvidas gerais: mesma IA da Área do Investidor (resposta pronta ou IA real quando o servidor está ligado)
    let resp = null;
    try {
      const st = await fetch("/api/status").then((r) => r.json()).catch(() => ({}));
      if (st.ia) {
        const ctx = Object.assign({}, window.CHAT.contexto(), { canal: "WhatsApp: responda curto, sem markdown pesado, sem rotas" });
        const r = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ mensagens: [{ role: "user", content: txt }], contexto: ctx }) });
        const j = await r.json(); if (r.ok && j.texto) resp = j.texto;
      }
    } catch (e) { resp = null; }
    if (!resp) resp = window.CHAT.local(txt);
    resp = resp.replace(/\[\[ir:([^\]]+)\]\]/g, (_, a) => `Ver no site: ${site()}#/${a.trim()}`).replace(/\[\[(tour|video):[^\]]+\]\]/g, "").replace(/modo demonstração/g, "WhatsApp").trim();
    return { texto: resp, botoes: ["Menu"] };
  }

  // ---------- conversa ----------
  function bolha(m) {
    if (m.tipo === "sistema") return `<div class="wa-sis">${fmt(m.texto)}</div>`;
    const lado = m.de === "eu" ? "out" : "in";
    return `<div class="wa-b ${lado}${m.auto ? " auto" : ""}">${m.auto ? `<span class="wa-auto">${U.esc(m.auto)}</span>` : ""}${m.img ? `<div class="wa-img">${m.img}</div>` : ""}<div>${fmt(m.texto)}</div><span class="wa-h">${m.h}${lado === "out" ? ' <span class="wa-ticks">✓✓</span>' : ""}</span>${m.botoes ? `<div class="wa-qr">${m.botoes.map((b) => `<button type="button" data-wa="${U.esc(b)}">${U.esc(b)}</button>`).join("")}</div>` : ""}</div>`;
  }
  function desenharConversa() {
    const box = document.getElementById("waMsgs"); if (!box) return;
    box.innerHTML = hist.length ? hist.map(bolha).join("") : `<div class="wa-sis">As mensagens são protegidas com criptografia de ponta a ponta.</div>`;
    box.scrollTop = box.scrollHeight;
  }
  function botFala(r, extra) { hist.push(Object.assign({ de: "bot", h: hora(), texto: r.texto, img: r.img, botoes: r.botoes }, extra || {})); salvar(); desenharConversa(); }
  async function eu(txt) {
    if (!cfg.ativo) return;
    hist.push({ de: "eu", h: hora(), texto: txt }); salvar(); desenharConversa();
    const box = document.getElementById("waMsgs"); box.insertAdjacentHTML("beforeend", '<div class="wa-b in wa-dig"><span class="typing"><i></i><i></i><i></i></span></div>'); box.scrollTop = box.scrollHeight;
    const [r] = await Promise.all([responder(txt), new Promise((ok) => setTimeout(ok, 650))]);
    botFala(r);
  }

  // ---------- alertas simulados (templates aprovados, iniciados pela B3) ----------
  function simular(tipo) {
    const id = window.APP.id(), r = window.CART.resumo(id), its = K.itens(id, true);
    const an = r.anunciados.slice().sort((a, b) => (a.data < b.data ? -1 : 1))[0];
    const acao = its.find((x) => x.tipo === "b3") || its[0];
    const T = {
      prov: an ? `*Provento confirmado*\n${an.tk} vai pagar ${U.brl(an.valor, true)} para você em ${U.data(an.data)}.\n\nVer calendário: ${site()}#/proventos/calendario` : "*Provento pago*\nVocê recebeu um novo provento. Veja os detalhes na Área do Investidor.",
      datacom: `*Data-com amanhã*\nAmanhã é o último dia para ter ${acao.cod} e garantir o próximo provento. Você já tem ${U.num(acao.q || 0, 0)} cotas, então não precisa fazer nada.\n\n_O que é data-com?_ Responda "data-com".`,
      semana: `*Resumo da semana*\nSua carteira: ${sp(K.resultado(id, "7D").pct)} nos últimos 7 dias.\nResponda *1* para ver os valores ou *2* para o gráfico.`,
      var: `*Variação forte*\n${acao.cod} variou mais de 5% hoje. Isso é variação de mercado e não exige ação.\nQuer entender o que pode mover o preço de uma ação? Responda "o que move o preço".`,
      venc: "*Vencimento chegando*\nUm título de renda fixa da sua carteira vence em 30 dias. O valor cai na conta da corretora onde ele está.",
      ir: `*Imposto de Renda*\nO relatório anual da sua carteira já está disponível para ajudar na declaração: ${site()}#/relatorios/informes`,
    };
    botFala({ texto: T[tipo], botoes: tipo === "semana" ? ["Saldo", "Gráfico da carteira"] : ["Menu"] }, { auto: "Mensagem automática" });
  }

  // ---------- ativação (painel lateral) ----------
  function painelAtivacao() {
    const passos = ["Número", "Código", "PIN", "Alertas"];
    const barra = `<ol class="wa-passos">${passos.map((p, i) => `<li class="${cfg.ativo || i < cfg.etapa ? "feito" : i === cfg.etapa ? "agora" : ""}"><span>${i + 1}</span>${p}</li>`).join("")}</ol>`;
    if (cfg.ativo) return `<div class="card wa-cfg"><div class="wa-ok">${IC.escudo}<div><b>Assistente ativo no ${mascara(cfg.numero)}</b><small class="muted">Número verificado · valores protegidos por PIN · você cancela respondendo SAIR</small></div></div>
      <h3>Alertas que você recebe</h3><div class="wa-alertas">${ALERTAS.map(([k, n]) => `<label class="wa-sw"><input type="checkbox" data-al="${k}" ${cfg.alertas[k] ? "checked" : ""}><span>${n}</span></label>`).join("")}</div>
      <h3>Simular um alerta</h3><p class="small muted">Na versão real, a B3 envia estes avisos sozinha, na hora certa.</p>
      <div class="wa-sim">${[["prov", "Provento confirmado"], ["datacom", "Data-com amanhã"], ["semana", "Resumo da semana"], ["var", "Variação forte"], ["venc", "Vencimento"], ["ir", "Imposto de Renda"]].map(([k, n]) => `<button class="btn sm" data-sim="${k}">${n}</button>`).join("")}</div>
      <h3>Experimente perguntar</h3><div class="wa-sim">${["Quanto rendeu este mês?", "Me manda o gráfico da carteira", "Evolução desde o início", "Quando cai o próximo provento?", "O que é data-com?", "Devo vender minhas ações?"].map((q) => `<button class="btn sm ghost" data-wa="${q}">${q}</button>`).join("")}</div>
      <div class="wa-rodape"><button class="btn sm" id="waLimpar">Limpar conversa</button><button class="btn sm danger" id="waDesligar">Desligar assistente</button></div></div>`;
    const corpo = [
      `<h3>Qual é o seu celular com WhatsApp?</h3><p class="small muted">Use um número seu. Ele fica vinculado ao seu CPF na Área do Investidor.</p>
        <label class="wa-campo"><span>Celular</span><input id="waNum" inputmode="numeric" placeholder="(11) 9 9999-9999" value="${mascara(cfg.numero)}" autocomplete="tel"></label>
        <label class="wa-check"><input type="checkbox" id="waOk"> <span>Autorizo a B3 a enviar mensagens sobre a minha carteira por WhatsApp. Posso cancelar quando quiser respondendo SAIR. (LGPD)</span></label>
        <div class="wa-rodape"><button class="btn primary" id="waEnviar">Enviar código</button><button class="btn ghost" id="waDemo">Preencher para demonstração</button></div>`,
      `<h3>Digite o código que chegou no WhatsApp</h3><p class="small muted">Mandamos 6 dígitos para ${mascara(cfg.numero)}. Ele vale por 10 minutos.</p>
        <label class="wa-campo"><span>Código</span><input id="waCod" inputmode="numeric" maxlength="6" placeholder="000000" autocomplete="one-time-code"></label>
        <div class="wa-rodape"><button class="btn primary" id="waVerif">Confirmar</button><button class="btn ghost" id="waTrocar">Trocar número</button></div>`,
      `<h3>Crie um PIN de 4 dígitos</h3><p class="small muted">O PIN libera seus valores no WhatsApp por 10 minutos. Assim, se alguém pegar seu celular desbloqueado, não vê seu patrimônio.</p>
        <label class="wa-campo"><span>PIN</span><input id="waPin" type="password" inputmode="numeric" maxlength="4" placeholder="••••" autocomplete="new-password"></label>
        <label class="wa-campo"><span>Repita o PIN</span><input id="waPin2" type="password" inputmode="numeric" maxlength="4" placeholder="••••" autocomplete="new-password"></label>
        <div class="wa-rodape"><button class="btn primary" id="waPinOk">Salvar PIN</button></div>`,
      `<h3>Quais alertas você quer receber?</h3><p class="small muted">Dá para mudar depois.</p>
        <div class="wa-alertas">${ALERTAS.map(([k, n]) => `<label class="wa-sw"><input type="checkbox" data-al="${k}" ${cfg.alertas[k] ? "checked" : ""}><span>${n}</span></label>`).join("")}</div>
        <div class="wa-rodape"><button class="btn primary" id="waAtivar">Ativar assistente</button></div>`,
    ][cfg.etapa];
    return `<div class="card wa-cfg">${barra}${corpo}<p class="small muted wa-seg">${IC.cadeado} A B3 nunca pede senha, CPF ou código por mensagem.</p></div>`;
  }

  function whatsapp() {
    return `${topoPro("Assistente B3 no WhatsApp", "Dúvidas rápidas sobre a sua carteira, gráficos e alertas, sem precisar fazer login. Funciona de verdade nesta demonstração.")}
      <div class="wa-grid">
        <div class="wa-cel" aria-label="Simulação do WhatsApp no celular">
          <div class="wa-topo"><span class="wa-av"><img src="assets/b3-logo.png" alt=""></span><div><b>B3 Investidor <span class="wa-verif" title="Conta comercial oficial">✓</span></b><small>${cfg.ativo ? "online" : "conta comercial oficial"}</small></div></div>
          <div class="wa-msgs" id="waMsgs" aria-live="polite"></div>
          <div class="wa-flow" id="waFlow" hidden><form class="wa-flow-c" id="waFlowF"><b>Confirme que é você</b><small>B3 Investidor · formulário protegido</small>
            <input id="waFlowPin" type="password" inputmode="numeric" maxlength="4" placeholder="PIN de 4 dígitos" autocomplete="off" aria-label="PIN de 4 dígitos"><span class="wa-flow-e" id="waFlowE" role="alert"></span>
            <div class="wa-flow-b"><button type="button" id="waFlowX">Cancelar</button><button class="ok">Confirmar</button></div><small>O PIN não fica salvo na conversa.</small></form></div>
          <form class="wa-form" id="waForm"><input id="waIn" autocomplete="off" placeholder="${cfg.ativo ? "Mensagem" : "Ative o assistente ao lado para conversar"}" ${cfg.ativo ? "" : "disabled"} aria-label="Mensagem para o Assistente B3"><button aria-label="Enviar" ${cfg.ativo ? "" : "disabled"}>${svg('<path d="M4 12 20 4l-4 16-4-7z"/>', 18)}</button></form>
        </div>
        <div class="wa-lado">${painelAtivacao()}
          <details class="card wa-como"><summary><b>Como funciona por trás</b> (para o time da B3)</summary>
            <ol>
              <li><b>Canal oficial.</b> WhatsApp Business Platform (Cloud API) da Meta, com número verificado da B3 e selo de conta oficial.</li>
              <li><b>Vínculo seguro.</b> O número só é ligado ao CPF depois do login na Área do Investidor e do código de 6 dígitos. Valores só aparecem após o PIN, digitado num formulário dentro do próprio WhatsApp (WhatsApp Flows) que não fica no histórico. Vale 10 minutos e 3 erros bloqueiam por 15 minutos.</li>
              <li><b>Mesma inteligência do site.</b> A mensagem chega no webhook HTTPS da B3, que identifica o número, monta o resumo da carteira sem CPF e sem nome e usa a mesma assistente híbrida: resposta pronta para o simples, IA para o resto.</li>
              <li><b>Gráficos.</b> O servidor gera a imagem do gráfico e envia como mídia na conversa.</li>
              <li><b>Alertas.</b> Avisos iniciados pela B3 usam modelos de mensagem aprovados pela Meta e só vão para quem deu opt-in. Respostas a perguntas do investidor acontecem na janela de atendimento de 24 horas.</li>
              <li><b>Regras.</b> Não recomenda investimento, nunca pede senha, registra cada conversa para auditoria e o investidor sai a qualquer momento com SAIR.</li>
            </ol></details>
        </div>
      </div>`;
  }

  function whatsappDepois(app) {
    desenharConversa();
    const re = () => window.APP.render();
    const form = app.querySelector("#waForm");
    form.addEventListener("submit", (e) => { e.preventDefault(); const i = app.querySelector("#waIn"); const v = i.value.trim(); if (v) { eu(v); i.value = ""; } });
    app.addEventListener("click", (e) => {
      const q = e.target.closest("[data-wa]"); if (q) { if (!cfg.ativo) U.toast("Ative o assistente primeiro"); else if (q.dataset.wa === "Digitar PIN") abrirFlow(); else eu(q.dataset.wa); return; }
      const s = e.target.closest("[data-sim]"); if (s) simular(s.dataset.sim);
    });
    app.querySelectorAll("[data-al]").forEach((c) => c.addEventListener("change", () => { cfg.alertas[c.dataset.al] = c.checked; salvar(); if (cfg.ativo) U.toast("Alertas atualizados"); }));
    const $ = (s) => app.querySelector(s);
    const flow = $("#waFlow");
    function abrirFlow() { if (sessao.pendente === null && desbloqueado()) return U.toast("Valores já liberados"); flow.hidden = false; $("#waFlowE").textContent = ""; $("#waFlowPin").value = ""; setTimeout(() => $("#waFlowPin").focus(), 50); }
    $("#waFlowX").onclick = () => (flow.hidden = true);
    $("#waFlowF").onsubmit = (e) => {
      e.preventDefault(); const r = conferirPin($("#waFlowPin").value.trim());
      if (r.erro) { $("#waFlowE").textContent = r.erro; $("#waFlowPin").value = ""; return; }
      flow.hidden = true; hist.push({ tipo: "sistema", texto: "Formulário enviado · PIN confirmado" }); botFala(r.ok || r.bloqueou);
    };
    if ($("#waNum")) $("#waNum").addEventListener("input", (e) => (e.target.value = mascara(e.target.value)));
    if ($("#waDemo")) $("#waDemo").onclick = () => { $("#waNum").value = "(11) 9 8765-4321"; $("#waOk").checked = true; };
    if ($("#waEnviar")) $("#waEnviar").onclick = () => {
      const n = $("#waNum").value.replace(/\D/g, "");
      if (n.length !== 11) return U.toast("Digite o celular com DDD (11 dígitos)");
      if (!$("#waOk").checked) return U.toast("Marque a autorização para continuar");
      cfg.numero = n; cfg.codigo = String(Math.floor(100000 + Math.random() * 900000)); cfg.etapa = 1; hist = []; salvar(); re();
      setTimeout(() => botFala({ texto: `*${cfg.codigo}* é o seu código de verificação da Área do Investidor B3. Não compartilhe com ninguém. A B3 nunca pede este código.` }, { auto: "Código de verificação" }), 500);
    };
    if ($("#waTrocar")) $("#waTrocar").onclick = () => { cfg.etapa = 0; salvar(); re(); };
    if ($("#waVerif")) $("#waVerif").onclick = () => { if ($("#waCod").value.trim() !== cfg.codigo) return U.toast("Código incorreto. Confira a mensagem no WhatsApp ao lado."); cfg.etapa = 2; salvar(); re(); };
    if ($("#waPinOk")) $("#waPinOk").onclick = () => {
      const a = $("#waPin").value, b = $("#waPin2").value;
      if (!/^\d{4}$/.test(a)) return U.toast("O PIN tem 4 números"); if (/^(\d)\1{3}$|^(0123|1234|2345|3456|4567|5678|6789|9876|4321)$/.test(a)) return U.toast("Escolha um PIN menos óbvio"); if (a !== b) return U.toast("Os PINs não conferem");
      cfg.pin = a; cfg.etapa = 3; salvar(); re();
    };
    if ($("#waAtivar")) $("#waAtivar").onclick = () => {
      cfg.ativo = true; salvar(); re();
      setTimeout(() => botFala({ texto: `Pronto! O *Assistente B3* está ativo neste número.\n\nPergunte sobre sua carteira quando quiser, sem login. Para ver valores eu peço o seu PIN.\n\n${MENU}`, botoes: BOTOES_MENU }), 400);
    };
    if ($("#waLimpar")) $("#waLimpar").onclick = () => { hist = []; salvar(); desenharConversa(); };
    if ($("#waDesligar")) $("#waDesligar").onclick = () => eu("SAIR");
  }

  // ---------------------------------------------------------------- rota
  V.pro = {
    html(ctx) {
      const p = ctx.params[0];
      if (p === "whatsapp") return whatsapp(ctx);
      if (p === "insights") return insights(ctx);
      if (p === "analise") return analise(ctx);
      return vitrine();
    },
    after(ctx, app) { const p = ctx.params[0]; if (p === "whatsapp") whatsappDepois(app); else if (!p) vitrineDepois(app); },
  };
})();
