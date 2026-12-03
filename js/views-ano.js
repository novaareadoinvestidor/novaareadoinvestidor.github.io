/* Relatórios → "Retrospectiva": o ano da pessoa em formato de stories, no estilo das retrospectivas de app de música.
 * Parte 1 · Meu ano nos investimentos (dados da carteira, ficam só com a pessoa)
 * Parte 2 · Minha jornada na plataforma (cursos, certificados, horas, tema; feita para compartilhar, sem R$)
 * Marcos do ano: lidos de data/marcos.json (editável). Compara a carteira de hoje na véspera do marco e N dias úteis depois.
 *   É coincidência de datas, não causa: o aviso aparece sempre. Os marcos falam só da data (nada de política partidária).
 * Compartilhar: gera a imagem num <canvas> (9:16 ou 1:1) e usa o compartilhamento do aparelho (Web Share API);
 *   sem ele, baixa a imagem; e a prévia fica na tela para salvar com toque longo.
 * Tudo com dados de teste do protótipo.
 */
(function (V) {
  const U = window.U, M = window.MERCADO, C = window.CATALOGO, K = window.CONSOL;
  const MES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  const ANO = +M.BASE.slice(0, 4);
  const RAIZ = location.pathname.includes("/app/") ? "../" : "";
  const esc = U.esc;
  const reduzido = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const sinal = (v) => (v > 0 ? "+" : v < 0 ? "−" : "");
  const pctTxt = (v, d = 1) => sinal(v) + U.num(Math.abs(v), d) + "%";
  const brlS = (v) => (U.state.hide ? "R$ ••••" : sinal(v) + U.brl(Math.abs(v), true));
  const brl = (v) => (U.state.hide ? "R$ ••••" : U.brl(v, true));
  const nomeMes = (k) => MES[+k.slice(5, 7) - 1];
  const Mai = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  // logo do ativo: o mesmo das outras listagens do site (V._logo, em views-inicio.js)
  const logo = (tk, cls = "") => `<span class="wr-logo ${cls}" aria-hidden="true">${V._logo({ tipo: "b3", classe: "Renda variavel", cod: tk }, true)}</span>`;

  // ======================= Parte 1: dados da carteira =======================
  function dadosCarteira(ctx) {
    const { id, r } = ctx, its = K.itens(id);
    // patrimônio no ano (evolução mensal, contando aportes)
    const ev = r.evol.filter((e) => e[0] >= `${ANO - 1}-12-31`), ini = ev.length ? ev[0][1] : 0, fim = ev.length ? ev[ev.length - 1][1] : 0;
    const pat = { ini, fim, ganho: fim - ini, pct: ini ? (fim / ini - 1) * 100 : 0 };
    // campeã e lanterninha: variação do preço no ano, entre as ações da carteira (se não tiver ações, entre os ativos da bolsa)
    const varAno = (tk) => { const s = M.serieLonga(tk); let b = 0; for (let i = 0; i < s.length; i++) if (s[i][0] < `${ANO}-01-01`) b = i; return (s[s.length - 1][1] / s[b][1] - 1) * 100; };
    const b3 = its.filter((x) => x.tipo === "b3" && M.cotacoes[x.cod]);
    let pool = b3.filter((x) => (C.ativos[x.cod] || {}).tipo === "acao");
    const soAcoes = pool.length > 0; if (!soAcoes) pool = b3;
    const rank = pool.map((x) => ({ tk: x.cod, nome: (C.ativos[x.cod] || {}).nome || x.nome, v: varAno(x.cod) })).sort((a, b) => b.v - a.v);
    // proventos recebidos no ano
    const pagos = r.prov.filter((p) => p.recebido && p.data.startsWith(String(ANO)));
    const porTk = {}; pagos.forEach((p) => (porTk[p.tk] = (porTk[p.tk] || 0) + p.valor));
    const topP = Object.entries(porTk).sort((a, b) => b[1] - a[1])[0] || null;
    const prov = { total: pagos.reduce((a, p) => a + p.valor, 0), n: pagos.length, top: topP && { tk: topP[0], v: topP[1], nome: (C.ativos[topP[0]] || {}).nome || "" } };
    // operações no ano
    const ops = r.inv.mov.filter((m) => m[0].startsWith(String(ANO)));
    const porMes = {}; ops.forEach((m) => (porMes[m[0].slice(0, 7)] = (porMes[m[0].slice(0, 7)] || 0) + 1));
    const mesTop = Object.entries(porMes).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0] || null;
    const op = { n: ops.length, compras: ops.filter((m) => m[3] === "Compra").length, vendas: ops.filter((m) => m[3] === "Venda").length, mesTop, meses: Object.keys(porMes).length };
    // pesos da carteira para o perfil
    const tot = its.reduce((a, x) => a + x.valor, 0) || 1;
    const peso = (f) => (its.filter(f).reduce((a, x) => a + x.valor, 0) / tot) * 100;
    const p = { rf: peso((x) => x.tipo === "rf" || x.classe === "Tesouro Direto"), fii: peso((x) => x.sub === "FII"), cripto: peso((x) => x.tipo === "cripto"), acoes: peso((x) => x.sub === "Acoes") };
    return { pat, rank, soAcoes, prov, op, perfil: perfilInvestidor(op, p, prov, tot), id };
  }

  // perfil do investidor do ano: regras simples e bem-humoradas (na ordem: a primeira que bater vale)
  function perfilInvestidor(op, p, prov) {
    const L = [
      [op.n >= 25, "O Ansioso do Home Broker", "Você atualizou a cotação mais vezes do que o feed do Instagram.", ["Dedo rápido", "Café forte", "F5 infinito"]],
      [p.cripto >= 15, "O Astronauta Cripto", "Metade do seu coração está na Lua. A outra metade, no gráfico de 5 minutos.", ["Visão de foguete", "Nervos de aço", "Sonha alto"]],
      [op.n <= 6 && p.rf >= 40, "O Monge do Longo Prazo", "Comprou, meditou e deixou os juros compostos trabalharem em silêncio.", ["Paciência de monge", "Zero ansiedade", "Foco no longo prazo"]],
      [p.fii >= 25 && prov.n >= 12, "O Colecionador de Aluguéis", "Tem mais inquilino que muito dono de prédio. E nem precisa consertar chuveiro.", ["Renda todo mês", "Fã de FII", "Sem dor de cabeça com inquilino"]],
      [p.rf >= 50, "O Guardião da Renda Fixa", "Emoção? Só no streaming. No dinheiro, previsibilidade.", ["Pé no chão", "Ama um CDI", "Dorme tranquilo"]],
      [p.acoes >= 50, "O Sócio de Empresa", "Você não investe em ações: você é dono de um pedacinho do Brasil.", ["Lê balanço", "Pensa como dono", "Coração de bolsa"]],
      [true, "O Equilibrista da Carteira", "Um pouco de tudo, nada demais. Seu planejador financeiro aplaude de pé.", ["Diversificado", "Sem exageros", "Prudente com estilo"]],
    ];
    const [, t, d, tags] = L.find((x) => x[0]);
    return { t, d, tags };
  }

  // ======================= Marcos do ano =======================
  let MARCOS = null;
  const carregarMarcos = () => MARCOS || (MARCOS = fetch(RAIZ + "data/marcos.json", { cache: "no-store" }).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .catch(() => ({ aviso: "Correlação não é causa, mas a zoeira é grátis.", janelaPadrao: 5, frasesPadrao: { ganhou: "A carteira pegou o embalo e subiu.", perdeu: "A carteira tropeçou, mas levanta.", empatou: "A carteira nem piscou." }, marcos: [{ id: "primeiro-pregao", nome: "Primeiro pregão do ano", data: `${ANO}-01-02` }], erro: true })));

  // carteira de hoje andando no tempo (sem aportes): véspera do marco x N dias úteis depois
  function calcMarco(id, mc, cfg) {
    const s = K.serie(id, 260), jan = mc.janela || cfg.janelaPadrao || 5;
    let iv = -1; for (let i = 0; i < s.length; i++) if (s[i][0] < mc.data) iv = i;
    if (iv < 0) return { ok: false, motivo: "antes" };
    const id2 = iv + jan;
    if (id2 >= s.length) return { ok: false, motivo: "futuro" };
    const a = s[iv][1], b = s[id2][1], pct = (b / a - 1) * 100;
    const tipo = Math.abs(pct) < 0.1 ? "empatou" : pct > 0 ? "ganhou" : "perdeu";
    const fp = cfg.frasesPadrao || {};
    return { ok: true, antes: a, depois: b, ganho: b - a, pct, tipo, jan, dataAntes: s[iv][0], dataDepois: s[id2][0],
      frase: mc[tipo] || fp[tipo] || "", chamada: mc.chamada || `Depois de ${mc.nome}, minha carteira fez isso:`,
      pontos: s.slice(Math.max(0, iv - 10), id2 + 1).map((x) => x[1]), marcoIdx: Math.min(10, iv) };
  }
  function spark(pontos, marcoIdx, cor = "#fff") {
    const W = 300, H = 90, mn = Math.min(...pontos), mx = Math.max(...pontos), dy = mx - mn || 1;
    const xy = pontos.map((v, i) => [(i / (pontos.length - 1)) * W, H - 6 - ((v - mn) / dy) * (H - 12)]);
    const d = xy.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
    const xm = xy[marcoIdx][0];
    return `<svg class="wr-spark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><line x1="${xm}" y1="0" x2="${xm}" y2="${H}" stroke="${cor}" stroke-opacity=".55" stroke-width="2" stroke-dasharray="4 4"/><path d="${d}" fill="none" stroke="${cor}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/><circle cx="${xy[xy.length - 1][0] - 2}" cy="${xy[xy.length - 1][1]}" r="5" fill="${cor}"/></svg>`;
  }

  // ======================= Parte 2: jornada na plataforma =======================
  // Histórico simulado do ano do investidor de teste (no produto real viria da conta do B3 Educação),
  // somado ao que a pessoa marcar como feito no protótipo (aba Aprender).
  const DEMO_CURSOS = ["e01", "e05", "e14", "e15", "e18", "e22", "e26", "e35"], DEMO_AULAS = ["b3", "rendafixa", "juros", "dividendos", "risco"];
  const TEMA = { rendafixa: "Renda fixa", tesouro: "Tesouro Direto", debenture: "Debêntures", fundos: "Fundos", acoes: "Ações", fii: "Fundos imobiliários", etf: "ETFs", bdr: "BDRs", internacional: "Investir lá fora", cripto: "Cripto", derivativos: "Derivativos", daytrade: "Day trade", ir: "Imposto de Renda", planejamento: "Planejamento financeiro", previdencia: "Previdência", comportamento: "Comportamento" };
  const horasDe = (c) => { const m = /(\d+(?:[.,]\d+)?)\s*hora/.exec(c.dur || ""); if (m) return +m[1].replace(",", "."); const mm = /(\d+)\s*min/.exec(c.dur || ""); if (mm) return +mm[1] / 60; return { Trilha: 3, Curso: c.nivel === "int" ? 2 : 1.5, Masterclass: 1, Evento: 1 }[c.formato] || 1; };
  function dadosJornada() {
    const E = window.EDU, VD = window.VIDEOS;
    const ids = new Set([...DEMO_CURSOS, ...U.store.get("edu:concluidos", [])]);
    const cursos = ((E && E.CURSOS) || []).filter((c) => ids.has(c.id));
    const aulas = new Set([...DEMO_AULAS, ...(VD ? VD.feitos() : [])]).size, tut = U.store.get("tutoriais:feitos", []).length;
    // certificado: cursos e trilhas concluídos (masterclass e evento não dão certificado nesta prévia)
    const certs = cursos.filter((c) => c.formato === "Curso" || c.formato === "Trilha").length;
    const horas = cursos.reduce((a, c) => a + horasDe(c), 0) + aulas / 60 + tut * 2 / 60;
    const cont = {}; cursos.forEach((c) => c.tipos.forEach((t, i) => (cont[t] = (cont[t] || 0) + (i === 0 ? 1.5 : 1))));
    const topo = Object.entries(cont).sort((a, b) => b[1] - a[1])[0];
    const tema = topo ? topo[0] : "planejamento", nTema = cursos.filter((c) => c.tipos.includes(tema)).length;
    return { cursos: cursos.length, aulas, total: cursos.length + aulas, certs, horas, tema, temaNome: TEMA[tema] || Mai(tema), nTema, perfil: perfilEstudante(tema, horas, cursos.length + aulas) };
  }
  function perfilEstudante(tema, horas) {
    if (horas >= 30) return { t: "O Maratonista do B3 Educação", d: "Você não estudou investimentos: você zerou investimentos." };
    const P = {
      rendafixa: ["O Especialista em Renda Fixa", "Sabe a diferença entre CDB, LCI e LCA de olhos fechados. E explica no churrasco."],
      tesouro: ["O Fã Número 1 do Tesouro", "Prefixado, Selic, IPCA+: você chama todos pelo apelido."],
      debenture: ["O Detetive do Crédito Privado", "Lê prospecto de debênture por diversão. A gente respeita."],
      acoes: ["O Futuro Sócio da Bolsa", "Já fala em múltiplos e balanço como quem fala do tempo."],
      fii: ["O Senhorio Digital", "Estudou tanto FII que já pensa em vacância antes de alugar um Airbnb."],
      etf: ["O Fã de Cesta Pronta", "Para que escolher um, se dá para levar o índice inteiro?"],
      cripto: ["O Explorador Cripto", "Estudou blockchain até entender. Ou quase."],
      derivativos: ["O Mago das Opções", "Call, put, trava de alta: para você é só vocabulário de sexta-feira."],
      planejamento: ["O Arquiteto do Orçamento", "Planilha organizada, metas claras e reserva de emergência em dia."],
      ir: ["O Amigo do Leão", "Declara o IR em março e ainda ajuda a família inteira."],
    };
    const [t, d] = P[tema] || ["O Curioso de Carteirinha", "Clicou em tudo, aprendeu de tudo um pouco. Que bom!"];
    return { t, d };
  }

  // ======================= Stories =======================
  const cnt = (v, fmt) => `<span class="wr-cnt" data-cnt="${v}" data-fmt="${fmt}">${fmtCnt(reduzido() ? v : 0, fmt)}</span>`;
  function fmtCnt(v, fmt) {
    if (fmt === "pct") return pctTxt(v);
    if (fmt === "brl") return brl(v);
    if (fmt === "brls") return brlS(v);
    if (fmt === "h") return U.num(v, 1).replace(",0", "") + " h";
    return U.num(v, 0);
  }
  const deco = (tipo) => `<div class="wr-deco wr-deco-${tipo}" aria-hidden="true"><i></i><i></i><i></i><i></i></div>`;

  function slidesParte1(d) {
    const { pat, rank, prov, op, perfil } = d, sobe = pat.pct >= 0;
    const campea = rank[0], lant = rank.length > 1 ? rank[rank.length - 1] : null;
    const S = [];
    S.push({ bg: "linear-gradient(160deg,#06377b 0%,#3b1d8f 60%,#7a3db8 100%)", deco: "estrelas", html: `<p class="wr-tag wr-a">Retrospectiva ${ANO} · Parte 1</p><h2 class="wr-h wr-a" style="--d:.15s">Seu ${ANO} na bolsa chegou.</h2><p class="wr-t wr-a" style="--d:.35s">Prepara a pipoca: foi um ano e tanto. Ou pelo menos foi um ano.</p><p class="wr-dica wr-a" style="--d:.8s">Toque para avançar</p>` });
    S.push({ bg: sobe ? "linear-gradient(165deg,#0b7a3e,#14a35a 55%,#7ddc9f)" : "linear-gradient(165deg,#8c1d3f,#c2410c 60%,#f59e0b)", deco: sobe ? "bolhas" : "gotas",
      html: `<p class="wr-tag wr-a">Patrimônio no ano</p><h2 class="wr-h wr-a" style="--d:.1s">${sobe ? "Sua carteira foi pra academia" : "Ano de dieta pra carteira"}</h2>
        <p class="wr-big wr-a" style="--d:.3s">${cnt(pat.pct, "pct")}</p><p class="wr-pill wr-a" style="--d:.5s">${cnt(pat.ganho, "brls")} no ano</p>
        <p class="wr-t wr-a" style="--d:.7s">${sobe ? "Voltou mais forte e nem postou foto no espelho." : "Faz parte. Até o melhor time perde um jogo no campeonato."}</p>
        <p class="wr-nota wr-a" style="--d:.9s">De 31/12/${ANO - 1} até ${U.data(M.BASE)}, contando o que você aportou.</p>` });
    if (campea) S.push({ bg: "linear-gradient(170deg,#f6c445,#f59e0b 60%,#ea580c)", ink: "#2a1600", deco: "confete",
      html: `<p class="wr-tag wr-a">${d.soAcoes ? "A ação que mais subiu" : "O ativo que mais subiu"}</p><h2 class="wr-h wr-a" style="--d:.1s">A campeã do ano</h2>
        <div class="wr-campea wr-a wr-pop" style="--d:.35s">${logo(campea.tk, "g")}<div><b>${esc(campea.tk)}</b><span>${esc(campea.nome)}</span></div></div>
        <p class="wr-big wr-a" style="--d:.55s">${cnt(campea.v, "pct")}</p>
        <p class="wr-t wr-a" style="--d:.75s">${campea.v >= 0 ? "Se fosse reality show, levava o prêmio sem nem ir pro paredão." : "Até a campeã caiu. Mas caiu menos que as outras, e isso também é vitória."}</p>
        ${lant ? `<p class="wr-nota wr-a" style="--d:.95s">Lanterninha: ${esc(lant.tk)} (${pctTxt(lant.v)}). ${lant.v < 0 ? "Ela sabe o que fez." : "E mesmo assim subiu. Que ano!"}</p>` : ""}` });
    S.push({ bg: "linear-gradient(165deg,#055e66,#0e7c86 55%,#38bdf8)", deco: "moedas",
      html: `<p class="wr-tag wr-a">Proventos</p><h2 class="wr-h wr-a" style="--d:.1s">Chuva de proventos</h2>
        <p class="wr-big wr-long wr-a" style="--d:.3s">${cnt(prov.total, "brl")}</p>
        <p class="wr-t wr-a" style="--d:.5s">caíram na sua conta em ${prov.n} pagamentos, sem você levantar do sofá.</p>
        ${prov.top ? `<div class="wr-pagador wr-a" style="--d:.75s"><span class="wr-k">Pagador do ano</span><div class="wr-campea">${logo(prov.top.tk)}<div><b>${esc(prov.top.tk)}</b><span>${brl(prov.top.v)} no ano</span></div></div></div>` : ""}` });
    const nervoso = op.n >= 25, zen = op.n <= 6;
    S.push({ bg: "linear-gradient(165deg,#6b1640,#9b2c5e 55%,#ec4899)", deco: "raios",
      html: `<p class="wr-tag wr-a">Operações</p><h2 class="wr-h wr-a" style="--d:.1s">${nervoso ? "Dedo nervoso no gatilho" : zen ? "Calma, zen e paciência" : "Nem 8, nem 80"}</h2>
        <p class="wr-big wr-a" style="--d:.3s">${cnt(op.n, "int")}</p><p class="wr-t wr-a" style="--d:.45s">operações no ano: ${op.compras} compra${op.compras === 1 ? "" : "s"} e ${op.vendas} venda${op.vendas === 1 ? "" : "s"}.</p>
        ${op.mesTop ? `<p class="wr-pill wr-a" style="--d:.65s">Mês mais agitado: ${Mai(nomeMes(op.mesTop[0]))}</p><p class="wr-t wr-a" style="--d:.8s">Em ${nomeMes(op.mesTop[0])} você abriu o home broker mais vezes do que a geladeira.</p>` : `<p class="wr-t wr-a" style="--d:.65s">Nenhuma operação? Isso é que é sangue frio.</p>`}` });
    S.push({ bg: "radial-gradient(120% 80% at 50% 0%,#8b5cf6,#4c1d95 60%,#1e1b4b)", deco: "confete",
      html: `<p class="wr-tag wr-a">Seu perfil do ano é...</p><h2 class="wr-h wr-xl wr-a wr-pop" style="--d:.25s">${esc(perfil.t)}</h2>
        <p class="wr-t wr-a" style="--d:.55s">${esc(perfil.d)}</p><div class="wr-tags wr-a" style="--d:.8s">${perfil.tags.map((t) => `<span>${esc(t)}</span>`).join("")}</div>` });
    S.push({ marcos: true, bg: "linear-gradient(170deg,#0b1b3f,#0a2a66 60%,#123d8f)", deco: "estrelas", html: `<p class="wr-tag wr-a">Marcos do ano</p><h2 class="wr-h wr-hm wr-a" style="--d:.1s">E a sua carteira nos grandes momentos?</h2>
        <div class="wr-marcos wr-a wr-int" style="--d:.3s" role="group" aria-label="Escolha um marco do ano"><span class="wr-carregando">Carregando marcos…</span></div>
        <div class="wr-marco-res wr-a" style="--d:.45s" aria-live="polite"></div>` });
    S.push({ bg: "linear-gradient(160deg,#06377b,#0b56b8 55%,#0e7c86)", deco: "bolhas", fim: 1,
      html: `<p class="wr-tag wr-a">Fim da Parte 1</p><h2 class="wr-h wr-a" style="--d:.1s">Que ano, hein?</h2><p class="wr-t wr-a" style="--d:.3s">Agora vem a parte que dá para mostrar para todo mundo: o quanto você aprendeu.</p>
        <div class="wr-btns wr-a wr-int" style="--d:.5s"><button type="button" class="wr-btn" data-wr-ir="2">Ir para a Parte 2 →</button><button type="button" class="wr-btn ghost" data-wr-denovo>Ver de novo</button></div>` });
    return S;
  }

  function slidesParte2(j) {
    return [
      { bg: "linear-gradient(160deg,#0e7c86,#0b56b8 55%,#3b1d8f)", deco: "estrelas", html: `<p class="wr-tag wr-a">Retrospectiva ${ANO} · Parte 2</p><h2 class="wr-h wr-a" style="--d:.15s">Minha jornada na plataforma</h2><p class="wr-t wr-a" style="--d:.35s">Bora ver o quanto você estudou. Ou fingiu que estudou, sem julgamentos.</p><p class="wr-dica wr-a" style="--d:.8s">Toque para avançar</p>` },
      { bg: "linear-gradient(165deg,#1d4ed8,#2563eb 55%,#60a5fa)", deco: "bolhas", html: `<p class="wr-tag wr-a">Cursos e aulas</p><h2 class="wr-h wr-a" style="--d:.1s">Modo estudante: ativado</h2><p class="wr-big wr-a" style="--d:.3s">${cnt(j.total, "int")}</p><p class="wr-t wr-a" style="--d:.5s">conteúdos concluídos: ${j.cursos} do B3 Educação e ${j.aulas} aula${j.aulas === 1 ? "" : "s"} rápida${j.aulas === 1 ? "" : "s"}.</p><p class="wr-nota wr-a" style="--d:.7s">Mais do que muita gente tem de série começada no streaming.</p>` },
      { bg: "linear-gradient(170deg,#f6c445,#f59e0b 60%,#c27c0e)", ink: "#2a1600", deco: "confete", html: `<p class="wr-tag wr-a">Certificados</p><h2 class="wr-h wr-a" style="--d:.1s">Parede de certificados: desbloqueada</h2><p class="wr-big wr-a" style="--d:.3s">${cnt(j.certs, "int")}</p><div class="wr-certs wr-a" style="--d:.5s">${Array.from({ length: Math.min(j.certs, 5) }, (_, i) => `<i style="--r:${(i % 2 ? 1 : -1) * (3 + i)}deg"></i>`).join("")}</div><p class="wr-t wr-a" style="--d:.7s">Já dá para emoldurar e pendurar na sala. A visita vai perguntar.</p>` },
      { bg: "linear-gradient(165deg,#064e3b,#0f766e 55%,#2dd4bf)", deco: "relogio", html: `<p class="wr-tag wr-a">Horas de conteúdo</p><h2 class="wr-h wr-a" style="--d:.1s">Maratona do ano</h2><p class="wr-big wr-a" style="--d:.3s">${cnt(j.horas, "h")}</p><p class="wr-t wr-a" style="--d:.5s">Deu para maratonar uma temporada inteira... de juros compostos.</p><p class="wr-pill wr-a" style="--d:.7s">≈ ${Math.max(1, Math.round((j.horas * 60) / 45))} episódios de 45 minutos</p>` },
      { bg: "linear-gradient(165deg,#5b21b6,#7a3db8 55%,#e879f9)", deco: "coracoes", html: `<p class="wr-tag wr-a">Tema mais estudado</p><h2 class="wr-h wr-a" style="--d:.1s">Você já está quase especialista em</h2><p class="wr-big wr-long wr-a wr-pop" style="--d:.3s">${esc(j.temaNome)}!</p><p class="wr-t wr-a" style="--d:.55s">Foram ${j.nTema} conteúdo${j.nTema === 1 ? "" : "s"} sobre o tema. Mais um pouco e é você quem vai dar aula.</p>` },
      { bg: "radial-gradient(120% 80% at 50% 0%,#fb7185,#be123c 55%,#4c0519)", deco: "confete", html: `<p class="wr-tag wr-a">Seu perfil de estudante</p><h2 class="wr-h wr-xl wr-a wr-pop" style="--d:.25s">${esc(j.perfil.t)}</h2><p class="wr-t wr-a" style="--d:.55s">${esc(j.perfil.d)}</p>` },
      { compartilhar: true, bg: "linear-gradient(160deg,#06377b,#0b56b8 55%,#0e7c86)", deco: "estrelas", html: `<p class="wr-tag wr-a">Para postar</p><h2 class="wr-h wr-a" style="--d:.1s">Seu cartão da jornada ${ANO}</h2>
        <div class="wr-share wr-a wr-int" style="--d:.3s" data-share="jornada"></div>
        <div class="wr-btns wr-a wr-int" style="--d:.5s"><button type="button" class="wr-btn ghost" data-wr-ir="1">← Parte 1</button><button type="button" class="wr-btn ghost" data-wr-denovo>Ver de novo</button></div>` },
    ];
  }

  // ---------- player ----------
  let P = null;
  function abrir(parte, ctx) {
    fechar(true);
    const d = parte === 1 ? dadosCarteira(ctx) : dadosJornada();
    const slides = parte === 1 ? slidesParte1(d) : slidesParte2(d);
    const el = document.createElement("div");
    el.className = "wr"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", parte === 1 ? "Retrospectiva: meu ano nos investimentos" : "Retrospectiva: minha jornada na plataforma");
    el.innerHTML = `<button type="button" class="wr-arr wr-arr-l" data-wr-nav="-1" aria-label="Cartão anterior">‹</button>
      <div class="wr-box"><div class="wr-bars">${slides.map(() => "<i><b></b></i>").join("")}</div><button type="button" class="wr-x" aria-label="Fechar">✕</button><div class="wr-slide"></div><div class="wr-sheet" hidden></div></div>
      <button type="button" class="wr-arr wr-arr-r" data-wr-nav="1" aria-label="Próximo cartão">›</button>`;
    document.body.appendChild(el);
    P = { el, parte, ctx, d, slides, i: 0, voltar: document.activeElement, marco: null, share: { fmt: "story", rs: false } };
    document.body.classList.add("wr-aberto");
    el.addEventListener("click", clique);
    document.addEventListener("keydown", tecla);
    mostrar(0);
    el.querySelector(".wr-x").focus();
  }
  function fechar(silencioso) {
    if (!P) return;
    document.removeEventListener("keydown", tecla);
    P.el.remove(); document.body.classList.remove("wr-aberto");
    const v = P.voltar; P = null;
    if (!silencioso && v && v.focus) v.focus();
  }
  function mostrar(i) {
    if (!P) return;
    P.i = Math.max(0, Math.min(P.slides.length - 1, i));
    const s = P.slides[P.i], box = P.el.querySelector(".wr-box"), sl = P.el.querySelector(".wr-slide");
    box.style.setProperty("--wbg", s.bg); box.style.setProperty("--wink", s.ink || "#fff");
    box.classList.toggle("escuro", !!s.ink);
    sl.className = "wr-slide";
    sl.innerHTML = deco(s.deco || "bolhas") + `<div class="wr-in">${s.html}</div>`;
    P.el.querySelectorAll(".wr-bars i").forEach((b, k) => b.className = k < P.i ? "ok" : k === P.i ? "now" : "");
    P.el.querySelector(".wr-sheet").hidden = true;
    requestAnimationFrame(() => requestAnimationFrame(() => { sl.classList.add("in"); contar(sl); }));
    if (s.marcos) montarMarcos(sl);
    if (s.compartilhar) montarShare(sl.querySelector("[data-share]"), "jornada");
  }
  function contar(raiz) {
    raiz.querySelectorAll("[data-cnt]").forEach((el) => {
      const alvo = +el.dataset.cnt, fmt = el.dataset.fmt;
      if (reduzido() || ((fmt === "brl" || fmt === "brls") && U.state.hide)) { el.textContent = fmtCnt(alvo, fmt); return; }
      const t0 = performance.now(), dur = 1100, delay = 350;
      const passo = (t) => { const k = Math.min(1, Math.max(0, (t - t0 - delay) / dur)), e = 1 - Math.pow(1 - k, 3); el.textContent = fmtCnt(alvo * e, fmt); if (k < 1 && document.body.contains(el)) requestAnimationFrame(passo); };
      requestAnimationFrame(passo);
    });
  }
  function clique(e) {
    const t = e.target;
    if (t.closest(".wr-x")) return fechar();
    const nav = t.closest("[data-wr-nav]"); if (nav) return mostrar(P.i + +nav.dataset.wrNav);
    const ir = t.closest("[data-wr-ir]"); if (ir) { const c = P.ctx; return abrir(+ir.dataset.wrIr, c); }
    if (t.closest("[data-wr-denovo]")) return mostrar(0);
    if (t.closest(".wr-sheet, .wr-int, button, a, input, label, select")) return;
    if (!t.closest(".wr-box")) return;
    const r = P.el.querySelector(".wr-box").getBoundingClientRect();
    mostrar(P.i + (e.clientX - r.left < r.width * 0.3 ? -1 : 1));
  }
  function tecla(e) {
    if (!P) return;
    if (e.key === "Escape") { const sh = P.el.querySelector(".wr-sheet"); if (!sh.hidden) { sh.hidden = true; return; } fechar(); }
    if (e.target.closest && e.target.closest("input, select")) return;
    if (e.key === "ArrowRight") mostrar(P.i + 1);
    if (e.key === "ArrowLeft") mostrar(P.i - 1);
  }

  // ---------- cartão dos marcos ----------
  function montarMarcos(sl) {
    carregarMarcos().then((cfg) => {
      if (!P || !document.body.contains(sl)) return;
      const lista = cfg.marcos.slice().sort((a, b) => a.data.localeCompare(b.data));
      const res = lista.map((mc) => ({ mc, r: calcMarco(P.d.id, mc, cfg) }));
      const box = sl.querySelector(".wr-marcos");
      box.innerHTML = res.map(({ mc, r }) => `<button type="button" class="wr-chip" data-marco="${esc(mc.id)}" aria-pressed="false" ${r.ok ? "" : "disabled"} title="${esc(U.data(mc.data))}">${esc(mc.nome)}${r.ok ? "" : r.motivo === "futuro" ? " · em breve" : ""}</button>`).join("");
      const escolher = (id) => {
        const x = res.find((z) => z.mc.id === id); if (!x || !x.r.ok) return;
        P.marco = { mc: x.mc, r: x.r, aviso: cfg.aviso || "Correlação não é causa, mas a zoeira é grátis." };
        box.querySelectorAll("[data-marco]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.marco === id)));
        const sel = box.querySelector(`[data-marco="${CSS.escape(id)}"]`); if (sel) box.scrollTo({ left: sel.offsetLeft - box.clientWidth / 2 + sel.offsetWidth / 2, behavior: "smooth" });
        const { r } = x, cls = r.tipo === "ganhou" ? "sobe" : r.tipo === "perdeu" ? "cai" : "igual";
        sl.querySelector(".wr-marco-res").innerHTML = `<div class="wr-mcard ${cls}"><p class="wr-mch">${esc(r.chamada)}</p><p class="wr-big wr-a2">${pctTxt(r.pct)}</p><p class="wr-mfr">${esc(r.frase)}</p>${spark(r.pontos, r.marcoIdx)}
          <p class="wr-mval">Véspera ${brl(r.antes)} → ${r.jan} dias úteis depois ${brl(r.depois)}</p><p class="wr-aviso">${esc(P.marco.aviso)} É só coincidência de datas, não prova que o marco causou o resultado.</p>
          <button type="button" class="wr-btn sm" data-share-marco>Compartilhar este marco</button></div>`;
        sl.querySelector("[data-share-marco]").addEventListener("click", () => abrirSheet("marco"));
      };
      box.addEventListener("click", (e) => { const b = e.target.closest("[data-marco]"); if (b) escolher(b.dataset.marco); });
      const padrao = res.find((z) => z.mc.id.startsWith("eleicao-1t") && z.r.ok) || res.filter((z) => z.r.ok).pop();
      if (padrao) escolher(padrao.mc.id);
      if (cfg.erro) sl.querySelector(".wr-marco-res").insertAdjacentHTML("beforeend", `<p class="wr-nota">Não consegui ler data/marcos.json; mostrando só o marco padrão.</p>`);
    });
  }

  // ======================= Imagem para compartilhar (canvas) =======================
  let logoImg = null;
  const carregarLogo = () => logoImg || (logoImg = new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = RAIZ + "assets/b3-logo.png"; }));
  function quebra(cx, txt, larg) {
    const out = []; let l = "";
    String(txt).split(" ").forEach((w) => { const t = l ? l + " " + w : w; if (cx.measureText(t).width > larg && l) { out.push(l); l = w; } else l = t; });
    if (l) out.push(l); return out;
  }
  function texto(cx, txt, x, y, { tam, peso = 700, cor = "#fff", larg = 900, alt = 1.15, alin = "left", max = 9 }) {
    cx.font = `${peso} ${tam}px Inter, system-ui, sans-serif`; cx.fillStyle = cor; cx.textAlign = alin; cx.textBaseline = "top";
    const ls = quebra(cx, txt, larg).slice(0, max); ls.forEach((l, i) => cx.fillText(l, x, y + i * tam * alt)); return y + ls.length * tam * alt;
  }
  function fundo(cx, W, H, cores) {
    const g = cx.createLinearGradient(0, 0, W * 0.4, H); cores.forEach((c, i) => g.addColorStop(i / (cores.length - 1), c)); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
    cx.globalAlpha = 0.12; cx.fillStyle = "#fff";
    [[W * 0.92, H * 0.1, W * 0.3], [W * 0.05, H * 0.62, W * 0.22], [W * 0.75, H * 0.92, W * 0.18]].forEach(([x, y, r]) => { cx.beginPath(); cx.arc(x, y, r, 0, Math.PI * 2); cx.fill(); });
    cx.globalAlpha = 0.18; cx.strokeStyle = "#fff"; cx.lineWidth = 18; cx.beginPath(); cx.arc(W * 0.1, H * 0.12, W * 0.12, 0, Math.PI * 2); cx.stroke(); cx.globalAlpha = 1;
  }
  async function cabecalho(cx, W, pad, y) {
    const lg = await carregarLogo(); const t = W * 0.075;
    if (lg) { cx.fillStyle = "#fff"; cx.beginPath(); cx.roundRect(pad, y, t, t, t * 0.22); cx.fill(); cx.drawImage(lg, pad + t * 0.12, y + t * 0.12, t * 0.76, t * 0.76); }
    texto(cx, "Área do Investidor B3", pad + t + 22, y + t * 0.14, { tam: W * 0.03, peso: 700 });
    texto(cx, `Retrospectiva ${ANO}`, pad + t + 22, y + t * 0.52, { tam: W * 0.024, peso: 500, cor: "rgba(255,255,255,.8)" });
    return y + t;
  }
  function caixa(cx, x, y, w, h, r = 28, a = 0.16) { cx.fillStyle = `rgba(255,255,255,${a})`; cx.beginPath(); cx.roundRect(x, y, w, h, r); cx.fill(); }
  async function desenharJornada(cv, fmt) {
    const j = dadosJornada(), W = 1080, H = fmt === "story" ? 1920 : 1080, cx = cv.getContext("2d"), pad = 80, q = fmt === "story";
    cv.width = W; cv.height = H;
    await (document.fonts && document.fonts.load ? Promise.all(["800 80px Inter", "700 40px Inter", "500 30px Inter"].map((f) => document.fonts.load(f))).catch(() => {}) : 0);
    fundo(cx, W, H, ["#06377b", "#0b56b8", "#0e7c86"]);
    let y = await cabecalho(cx, W, pad, q ? 120 : 70);
    y += q ? 230 : 50;
    y = texto(cx, `Minha jornada ${ANO}`, pad, y, { tam: q ? 58 : 44, peso: 600, cor: "rgba(255,255,255,.85)" });
    y = texto(cx, j.perfil.t, pad, y + 14, { tam: q ? 112 : 72, peso: 800, larg: W - pad * 2, alt: 1.05, max: 3 });
    if (q) y = texto(cx, j.perfil.d, pad, y + 24, { tam: 40, peso: 500, cor: "rgba(255,255,255,.9)", larg: W - pad * 2, max: 3, alt: 1.3 });
    const stats = [[String(j.total), "cursos e aulas"], [String(j.certs), j.certs === 1 ? "certificado" : "certificados"], [U.num(j.horas, 1).replace(",0", "") + " h", "de conteúdo"], [j.temaNome, "tema favorito"]];
    const gy = y + (q ? 80 : 40), gap = 28, cw = (W - pad * 2 - gap) / 2, ch = q ? 290 : 190;
    stats.forEach(([v, l], i) => {
      const x = pad + (i % 2) * (cw + gap), yy = gy + Math.floor(i / 2) * (ch + gap); caixa(cx, x, yy, cw, ch);
      const longo = v.length > 8; texto(cx, v, x + 36, yy + (q ? 46 : 30), { tam: longo ? (q ? 50 : 40) : q ? 96 : 72, peso: 800, larg: cw - 60, max: 2, alt: 1.05 });
      texto(cx, l, x + 36, yy + ch - (q ? 72 : 60), { tam: q ? 34 : 28, peso: 600, cor: "rgba(255,255,255,.85)" });
    });
    texto(cx, "Bora aprender também? edu.b3.com.br", W / 2, H - (q ? 150 : 90), { tam: q ? 36 : 30, peso: 700, alin: "center", larg: W - 120 });
    return { titulo: `Minha jornada ${ANO} na B3`, texto: `${j.perfil.t}: ${j.total} cursos e aulas, ${j.certs} certificados e ${U.num(j.horas, 1).replace(",0", "")} h de conteúdo em ${ANO}.`, arquivo: `jornada-${ANO}-${fmt === "story" ? "9x16" : "1x1"}.png` };
  }
  async function desenharMarco(cv, fmt, rs) {
    const { mc, r, aviso } = P.marco, W = 1080, H = fmt === "story" ? 1920 : 1080, cx = cv.getContext("2d"), pad = 80, q = fmt === "story";
    cv.width = W; cv.height = H;
    await (document.fonts && document.fonts.load ? Promise.all(["800 80px Inter", "700 40px Inter"].map((f) => document.fonts.load(f))).catch(() => {}) : 0);
    fundo(cx, W, H, r.tipo === "ganhou" ? ["#065f46", "#0b7a3e", "#16a34a"] : r.tipo === "perdeu" ? ["#7f1d1d", "#b91c1c", "#ea580c"] : ["#1e293b", "#334155", "#475569"]);
    let y = await cabecalho(cx, W, pad, q ? 120 : 60);
    y += q ? 200 : 40;
    y = texto(cx, `Marcos do ano · ${mc.nome}`, pad, y, { tam: q ? 38 : 30, peso: 600, cor: "rgba(255,255,255,.85)" });
    y = texto(cx, r.chamada, pad, y + 16, { tam: q ? 64 : 46, peso: 800, larg: W - pad * 2, max: 3 });
    y = texto(cx, pctTxt(r.pct), pad, y + (q ? 50 : 14), { tam: q ? 250 : 150, peso: 800, alt: 1 });
    if (rs) y = texto(cx, `${sinal(r.ganho)}${U.brl(Math.abs(r.ganho), true)} em ${r.jan} dias úteis`, pad, y + 6, { tam: q ? 46 : 36, peso: 700 });
    y = texto(cx, r.frase, pad, y + (q ? 30 : 16), { tam: q ? 44 : 34, peso: 600, larg: W - pad * 2, max: 3 });
    // gráfico
    const gy = y + (q ? 80 : 24), gh = q ? 420 : 150, gw = W - pad * 2, mn = Math.min(...r.pontos), mx = Math.max(...r.pontos), dy = mx - mn || 1;
    const px = (i) => pad + (i / (r.pontos.length - 1)) * gw, py = (v) => gy + gh - 10 - ((v - mn) / dy) * (gh - 20);
    cx.setLineDash([14, 12]); cx.strokeStyle = "rgba(255,255,255,.6)"; cx.lineWidth = 4; cx.beginPath(); cx.moveTo(px(r.marcoIdx), gy); cx.lineTo(px(r.marcoIdx), gy + gh); cx.stroke(); cx.setLineDash([]);
    texto(cx, mc.nome, px(r.marcoIdx) + 14, gy, { tam: 26, peso: 700, cor: "rgba(255,255,255,.85)", larg: 400 });
    cx.strokeStyle = "#fff"; cx.lineWidth = 9; cx.lineJoin = "round"; cx.lineCap = "round"; cx.beginPath(); r.pontos.forEach((v, i) => (i ? cx.lineTo(px(i), py(v)) : cx.moveTo(px(i), py(v)))); cx.stroke();
    cx.fillStyle = "#fff"; cx.beginPath(); cx.arc(px(r.pontos.length - 1), py(r.pontos[r.pontos.length - 1]), 16, 0, Math.PI * 2); cx.fill();
    if (rs) texto(cx, `Véspera ${U.brl(r.antes, true)} → depois ${U.brl(r.depois, true)}`, pad, gy + gh + 22, { tam: q ? 32 : 26, peso: 600, cor: "rgba(255,255,255,.85)", larg: W - pad * 2 });
    texto(cx, aviso, W / 2, H - (q ? 170 : 96), { tam: q ? 34 : 28, peso: 700, alin: "center", larg: W - 140, max: 2 });
    return { titulo: `${mc.nome}: minha carteira`, texto: `${r.chamada} ${pctTxt(r.pct)}. ${aviso}`, arquivo: `marco-${mc.id}-${fmt === "story" ? "9x16" : "1x1"}.png` };
  }

  // painel de compartilhar: escolha de formato (e, nos marcos, % ou R$), prévia e botões
  function controles(tipo) {
    const s = P.share;
    return `<div class="wr-seg" role="group" aria-label="Formato da imagem"><button type="button" data-fmt="story" aria-pressed="${s.fmt === "story"}">Vertical 9:16</button><button type="button" data-fmt="quadrado" aria-pressed="${s.fmt === "quadrado"}">Quadrado</button></div>
      ${tipo === "marco" ? `<div class="wr-seg" role="group" aria-label="O que mostrar"><button type="button" data-rs="0" aria-pressed="${!s.rs}">Só a variação em %</button><button type="button" data-rs="1" aria-pressed="${s.rs}" ${U.state.hide ? "disabled title=\"Valores ocultos\"" : ""}>Mostrar também em R$</button></div>` : ""}
      <div class="wr-prev"><img alt="Prévia da imagem para compartilhar"></div>
      <div class="wr-btns"><button type="button" class="wr-btn" data-acao="share">Compartilhar</button><button type="button" class="wr-btn ghost" data-acao="baixar">Baixar imagem</button></div>
      <p class="wr-nota">${tipo === "jornada" ? "Sem valores da carteira: só o que você aprendeu." : "Começa só com a %. O valor em R$ só aparece se você escolher."} Se o botão não funcionar aqui, toque e segure a imagem para salvar.</p>`;
  }
  function montarShare(alvo, tipo) {
    if (!alvo) return;
    alvo.innerHTML = controles(tipo);
    const cv = document.createElement("canvas");
    let info = null;
    const render = async () => {
      info = await (tipo === "jornada" ? desenharJornada(cv, P.share.fmt) : desenharMarco(cv, P.share.fmt, P.share.rs && !U.state.hide));
      const img = alvo.querySelector(".wr-prev img"); if (img) { img.src = cv.toDataURL("image/png"); img.closest(".wr-prev").dataset.fmt = P.share.fmt; }
    };
    alvo.onclick = async (e) => {
      const f = e.target.closest("[data-fmt]"), rs = e.target.closest("[data-rs]"), ac = e.target.closest("[data-acao]");
      if (f) { P.share.fmt = f.dataset.fmt; alvo.querySelectorAll("[data-fmt]").forEach((b) => b.setAttribute("aria-pressed", String(b === f))); render(); }
      if (rs) { P.share.rs = rs.dataset.rs === "1"; alvo.querySelectorAll("[data-rs]").forEach((b) => b.setAttribute("aria-pressed", String(b === rs))); render(); }
      if (ac && info) {
        const blob = await new Promise((ok) => cv.toBlob(ok, "image/png"));
        if (ac.dataset.acao === "share") {
          const file = new File([blob], info.arquivo, { type: "image/png" });
          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            try { await navigator.share({ files: [file], title: info.titulo, text: info.texto }); return; } catch (err) { if (err && err.name === "AbortError") return; }
          }
        }
        try { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = info.arquivo; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); U.toast(ac.dataset.acao === "share" ? "Seu aparelho não compartilha imagem direto daqui: baixei a imagem" : "Imagem baixada"); }
        catch (err) { U.toast("Toque e segure a imagem para salvar"); }
      }
    };
    render();
  }
  function abrirSheet(tipo) {
    const sh = P.el.querySelector(".wr-sheet");
    sh.innerHTML = `<div class="wr-sheet-in"><div class="wr-sheet-h"><b>${tipo === "marco" ? "Compartilhar este marco" : "Compartilhar"}</b><button type="button" class="wr-x2" aria-label="Fechar">✕</button></div><div data-share="${tipo}"></div></div>`;
    sh.hidden = false;
    sh.querySelector(".wr-x2").onclick = () => (sh.hidden = true);
    montarShare(sh.querySelector("[data-share]"), tipo);
  }

  // ======================= Página (aba Relatórios → Retrospectiva) =======================
  V._anoBolsa = {
    html() {
      return `<section class="wr-capa-h"><h2>Retrospectiva ${ANO}</h2><p>Seu ano em cartões, do jeito que dá vontade de mostrar para os amigos. Escolha por onde começar.</p></section>
        <div class="wr-capas">
          <button type="button" class="wr-capa c1" data-wr-abrir="1"><span class="wr-capa-n">Parte 1</span><b>Meu ano nos investimentos</b><span>Patrimônio, a campeã do ano, chuva de proventos, seu perfil e os marcos do ano.</span><em>Só para você ver · Começar ▸</em><i aria-hidden="true"></i></button>
          <button type="button" class="wr-capa c2" data-wr-abrir="2"><span class="wr-capa-n">Parte 2</span><b>Minha jornada na plataforma</b><span>Cursos, certificados, horas de conteúdo e o seu perfil de estudante.</span><em>Feita para postar · Começar ▸</em><i aria-hidden="true"></i></button>
        </div>
        <p class="small muted">Prévia com dados de teste, de 1º de janeiro até ${U.data(M.BASE)}. A Parte 2 soma um histórico de estudos simulado com o que você marcar como feito na aba Aprender.</p>`;
    },
    after(ctx) {
      document.querySelectorAll("[data-wr-abrir]").forEach((b) => b.addEventListener("click", () => abrir(+b.dataset.wrAbrir, ctx)));
      carregarMarcos();
    },
    _dados: (ctx) => ({ carteira: dadosCarteira(ctx), jornada: dadosJornada() }),
  };
  addEventListener("hashchange", () => fechar(true));
})(window.VIEWS);
