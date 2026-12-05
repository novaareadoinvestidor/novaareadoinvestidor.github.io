/* Relatórios → "Retrospectiva": o ano da pessoa em formato de stories, no estilo das retrospectivas de app de música.
 * Parte 1 · Meu ano nos investimentos (dados da carteira, ficam só com a pessoa)
 * Parte 2 · Minha jornada (cursos, certificados, horas, tema; feita para compartilhar, sem R$)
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
  // a mesma marca d'água das imagens compartilhadas aparece nos cartões na tela: o que se vê é o que se posta
  const marcaTela = () => `<div class="wr-marca" aria-hidden="true"><div>${Array.from({ length: 12 }, () => `<p>${"ÁREA DO INVESTIDOR B3 &nbsp;•&nbsp; ".repeat(3)}</p>`).join("")}</div><img src="assets/b3-logo.png" alt=""></div>`;
  const deco = (tipo) => `<div class="wr-deco wr-deco-${tipo}" aria-hidden="true"><i></i><i></i><i></i><i></i></div>`;

  function slidesParte1(d) {
    const { pat, rank, prov, op, perfil } = d, sobe = pat.pct >= 0;
    const campea = rank[0], lant = rank.length > 1 ? rank[rank.length - 1] : null;
    const S = [];
    S.push({ card: "resumo1", bg: "linear-gradient(160deg,#06377b 0%,#3b1d8f 60%,#7a3db8 100%)", deco: "estrelas", html: `<p class="wr-tag wr-a">Retrospectiva ${ANO} · Parte 1</p><h2 class="wr-h wr-a" style="--d:.15s">Seu ${ANO} na bolsa chegou.</h2><p class="wr-t wr-a" style="--d:.35s">Prepara a pipoca: foi um ano e tanto. Ou pelo menos foi um ano.</p><p class="wr-dica wr-a" style="--d:.8s">Toque para avançar</p>` });
    S.push({ card: "patrimonio", bg: sobe ? "linear-gradient(165deg,#0b7a3e,#14a35a 55%,#7ddc9f)" : "linear-gradient(165deg,#8c1d3f,#c2410c 60%,#f59e0b)", deco: sobe ? "bolhas" : "gotas",
      html: `<p class="wr-tag wr-a">Patrimônio no ano</p><h2 class="wr-h wr-a" style="--d:.1s">${sobe ? "Sua carteira foi pra academia" : "Ano de dieta pra carteira"}</h2>
        <p class="wr-big wr-a" style="--d:.3s">${cnt(pat.pct, "pct")}</p><p class="wr-pill wr-a" style="--d:.5s">${cnt(pat.ganho, "brls")} no ano</p>
        <p class="wr-t wr-a" style="--d:.7s">${sobe ? "Voltou mais forte e nem postou foto no espelho." : "Faz parte. Até o melhor time perde um jogo no campeonato."}</p>
        <p class="wr-nota wr-a" style="--d:.9s">De 31/12/${ANO - 1} até ${U.data(M.BASE)}, contando o que você aportou.</p>` });
    if (campea) S.push({ card: "campea", bg: "linear-gradient(170deg,#f6c445,#f59e0b 60%,#ea580c)", ink: "#2a1600", deco: "confete",
      html: `<p class="wr-tag wr-a">${d.soAcoes ? "A ação que mais subiu" : "O ativo que mais subiu"}</p><h2 class="wr-h wr-a" style="--d:.1s">A campeã do ano</h2>
        <div class="wr-campea wr-a wr-pop" style="--d:.35s">${logo(campea.tk, "g")}<div><b>${esc(campea.tk)}</b><span>${esc(campea.nome)}</span></div></div>
        <p class="wr-big wr-a" style="--d:.55s">${cnt(campea.v, "pct")}</p>
        <p class="wr-t wr-a" style="--d:.75s">${campea.v >= 0 ? "Se fosse reality show, levava o prêmio sem nem ir pro paredão." : "Até a campeã caiu. Mas caiu menos que as outras, e isso também é vitória."}</p>
        ${lant ? `<p class="wr-nota wr-a" style="--d:.95s">Lanterninha: ${esc(lant.tk)} (${pctTxt(lant.v)}). ${lant.v < 0 ? "Ela sabe o que fez." : "E mesmo assim subiu. Que ano!"}</p>` : ""}` });
    S.push({ card: "proventos", bg: "linear-gradient(165deg,#055e66,#0e7c86 55%,#38bdf8)", deco: "moedas",
      html: `<p class="wr-tag wr-a">Proventos</p><h2 class="wr-h wr-a" style="--d:.1s">Chuva de proventos</h2>
        <p class="wr-big wr-long wr-a" style="--d:.3s">${cnt(prov.total, "brl")}</p>
        <p class="wr-t wr-a" style="--d:.5s">caíram na sua conta em ${prov.n} pagamentos, sem você levantar do sofá.</p>
        ${prov.top ? `<div class="wr-pagador wr-a" style="--d:.75s"><span class="wr-k">Pagador do ano</span><div class="wr-campea">${logo(prov.top.tk)}<div><b>${esc(prov.top.tk)}</b><span>${brl(prov.top.v)} no ano</span></div></div></div>` : ""}` });
    const nervoso = op.n >= 25, zen = op.n <= 6;
    S.push({ card: "operacoes", bg: "linear-gradient(165deg,#6b1640,#9b2c5e 55%,#ec4899)", deco: "raios",
      html: `<p class="wr-tag wr-a">Operações</p><h2 class="wr-h wr-a" style="--d:.1s">${nervoso ? "Dedo nervoso no gatilho" : zen ? "Calma, zen e paciência" : "Nem 8, nem 80"}</h2>
        <p class="wr-big wr-a" style="--d:.3s">${cnt(op.n, "int")}</p><p class="wr-t wr-a" style="--d:.45s">operações no ano: ${op.compras} compra${op.compras === 1 ? "" : "s"} e ${op.vendas} venda${op.vendas === 1 ? "" : "s"}.</p>
        ${op.mesTop ? `<p class="wr-pill wr-a" style="--d:.65s">Mês mais agitado: ${Mai(nomeMes(op.mesTop[0]))}</p><p class="wr-t wr-a" style="--d:.8s">Em ${nomeMes(op.mesTop[0])} você abriu o home broker mais vezes do que a geladeira.</p>` : `<p class="wr-t wr-a" style="--d:.65s">Nenhuma operação? Isso é que é sangue frio.</p>`}` });
    S.push({ card: "perfil1", bg: "radial-gradient(120% 80% at 50% 0%,#8b5cf6,#4c1d95 60%,#1e1b4b)", deco: "confete",
      html: `<p class="wr-tag wr-a">Seu perfil do ano é...</p><h2 class="wr-h wr-xl wr-a wr-pop" style="--d:.25s">${esc(perfil.t)}</h2>
        <p class="wr-t wr-a" style="--d:.55s">${esc(perfil.d)}</p><div class="wr-tags wr-a" style="--d:.8s">${perfil.tags.map((t) => `<span>${esc(t)}</span>`).join("")}</div>` });
    S.push({ card: "marco", marcos: true, bg: "linear-gradient(170deg,#0b1b3f,#0a2a66 60%,#123d8f)", deco: "estrelas", html: `<p class="wr-tag wr-a">Marcos do ano</p><h2 class="wr-h wr-hm wr-a" style="--d:.1s">E a sua carteira nos grandes momentos?</h2>
        <div class="wr-marcos wr-a wr-int" style="--d:.3s" role="group" aria-label="Escolha um marco do ano"><span class="wr-carregando">Carregando marcos…</span></div>
        <div class="wr-marco-res wr-a" style="--d:.45s" aria-live="polite"></div>` });
    S.push({ card: "resumo1", bg: "linear-gradient(160deg,#06377b,#0b56b8 55%,#0e7c86)", deco: "bolhas", fim: 1,
      html: `<p class="wr-tag wr-a">Fim da Parte 1</p><h2 class="wr-h wr-a" style="--d:.1s">Que ano, hein?</h2><p class="wr-t wr-a" style="--d:.3s">Posta o seu e chama a galera para fazer a deles. Depois vem o quanto você aprendeu.</p>
        <div class="wr-btns wr-a wr-int" style="--d:.5s"><button type="button" class="wr-btn" data-wr-tudo>Compartilhar tudo</button><button type="button" class="wr-btn ghost" data-wr-ir="2">Ir para a Parte 2 →</button><button type="button" class="wr-btn ghost" data-wr-denovo>Ver de novo</button></div>` });
    return S;
  }

  function slidesParte2(j) {
    return [
      { card: "jornada", bg: "linear-gradient(160deg,#0e7c86,#0b56b8 55%,#3b1d8f)", deco: "estrelas", html: `<p class="wr-tag wr-a">Retrospectiva ${ANO} · Parte 2</p><h2 class="wr-h wr-a" style="--d:.15s">Minha jornada</h2><p class="wr-t wr-a" style="--d:.35s">Bora ver o quanto você estudou. Ou fingiu que estudou, sem julgamentos.</p><p class="wr-dica wr-a" style="--d:.8s">Toque para avançar</p>` },
      { card: "cursos", bg: "linear-gradient(165deg,#1d4ed8,#2563eb 55%,#60a5fa)", deco: "bolhas", html: `<p class="wr-tag wr-a">Cursos e aulas</p><h2 class="wr-h wr-a" style="--d:.1s">Modo estudante: ativado</h2><p class="wr-big wr-a" style="--d:.3s">${cnt(j.total, "int")}</p><p class="wr-t wr-a" style="--d:.5s">conteúdos concluídos: ${j.cursos} do B3 Educação e ${j.aulas} aula${j.aulas === 1 ? "" : "s"} rápida${j.aulas === 1 ? "" : "s"}.</p><p class="wr-nota wr-a" style="--d:.7s">Mais do que muita gente tem de série começada no streaming.</p>` },
      { card: "certificados", bg: "linear-gradient(170deg,#f6c445,#f59e0b 60%,#c27c0e)", ink: "#2a1600", deco: "confete", html: `<p class="wr-tag wr-a">Certificados</p><h2 class="wr-h wr-a" style="--d:.1s">Parede de certificados: desbloqueada</h2><p class="wr-big wr-a" style="--d:.3s">${cnt(j.certs, "int")}</p><div class="wr-certs wr-a" style="--d:.5s">${Array.from({ length: Math.min(j.certs, 5) }, (_, i) => `<i style="--r:${(i % 2 ? 1 : -1) * (3 + i)}deg"></i>`).join("")}</div><p class="wr-t wr-a" style="--d:.7s">Já dá para emoldurar e pendurar na sala. A visita vai perguntar.</p>` },
      { card: "horas", bg: "linear-gradient(165deg,#064e3b,#0f766e 55%,#2dd4bf)", deco: "relogio", html: `<p class="wr-tag wr-a">Horas de conteúdo</p><h2 class="wr-h wr-a" style="--d:.1s">Maratona do ano</h2><p class="wr-big wr-a" style="--d:.3s">${cnt(j.horas, "h")}</p><p class="wr-t wr-a" style="--d:.5s">Deu para maratonar uma temporada inteira... de juros compostos.</p><p class="wr-pill wr-a" style="--d:.7s">≈ ${Math.max(1, Math.round((j.horas * 60) / 45))} episódios de 45 minutos</p>` },
      { card: "tema", bg: "linear-gradient(165deg,#5b21b6,#7a3db8 55%,#e879f9)", deco: "coracoes", html: `<p class="wr-tag wr-a">Tema mais estudado</p><h2 class="wr-h wr-a" style="--d:.1s">Você já está quase especialista em</h2><p class="wr-big wr-long wr-a wr-pop" style="--d:.3s">${esc(j.temaNome)}!</p><p class="wr-t wr-a" style="--d:.55s">Foram ${j.nTema} conteúdo${j.nTema === 1 ? "" : "s"} sobre o tema. Mais um pouco e é você quem vai dar aula.</p>` },
      { card: "perfil2", bg: "radial-gradient(120% 80% at 50% 0%,#fb7185,#be123c 55%,#4c0519)", deco: "confete", html: `<p class="wr-tag wr-a">Seu perfil de estudante</p><h2 class="wr-h wr-xl wr-a wr-pop" style="--d:.25s">${esc(j.perfil.t)}</h2><p class="wr-t wr-a" style="--d:.55s">${esc(j.perfil.d)}</p>` },
      { card: "jornada", compartilhar: true, bg: "linear-gradient(160deg,#06377b,#0b56b8 55%,#0e7c86)", deco: "estrelas", html: `<p class="wr-tag wr-a">Para postar</p><h2 class="wr-h wr-a" style="--d:.1s">Seu cartão da jornada ${ANO}</h2>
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
    el.className = "wr"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", parte === 1 ? "Retrospectiva: meu ano nos investimentos" : "Retrospectiva: minha jornada");
    el.innerHTML = `<button type="button" class="wr-arr wr-arr-l" data-wr-nav="-1" aria-label="Cartão anterior">‹</button>
      <div class="wr-box"><div class="wr-bars">${slides.map(() => "<i><b></b></i>").join("")}</div><button type="button" class="wr-x" aria-label="Fechar">✕</button><button type="button" class="wr-som" aria-label="Ligar ou desligar a música"></button>${marcaTela()}<div class="wr-slide"></div><div class="wr-assina" aria-hidden="true">${CHAMADA} · ${SITE}</div><button type="button" class="wr-shbtn wr-int">Compartilhar</button><div class="wr-sheet" hidden></div></div>
      <button type="button" class="wr-arr wr-arr-r" data-wr-nav="1" aria-label="Próximo cartão">›</button>`;
    document.body.appendChild(el);
    P = { el, parte, ctx, d, slides, i: 0, voltar: document.activeElement, marco: null, share: { fmt: "story", rs: false, escopo: "um" } };
    if (window.SOM_ANO) { window.SOM_ANO.tocar(parte); botaoSom(); }
    document.body.classList.add("wr-aberto");
    el.addEventListener("click", clique);
    document.addEventListener("keydown", tecla);
    mostrar(0);
    el.querySelector(".wr-x").focus();
  }
  function botaoSom() {
    const b = P && P.el.querySelector(".wr-som"); if (!b) return; const on = window.SOM_ANO.ligado();
    b.textContent = on ? "♫" : "♪̸"; b.setAttribute("aria-pressed", String(on)); b.classList.toggle("mudo", !on);
  }
  function fechar(silencioso) {
    if (!P) return;
    if (window.SOM_ANO) window.SOM_ANO.parar();
    document.removeEventListener("keydown", tecla);
    P.el.remove(); document.body.classList.remove("wr-aberto");
    const v = P.voltar; P = null;
    if (!silencioso && v && v.focus) v.focus();
  }
  function mostrar(i) {
    if (!P) return;
    const antes = P.i;
    P.i = Math.max(0, Math.min(P.slides.length - 1, i));
    if (P.i !== antes && window.SOM_ANO) window.SOM_ANO.virar();
    const s = P.slides[P.i], box = P.el.querySelector(".wr-box"), sl = P.el.querySelector(".wr-slide");
    box.style.setProperty("--wbg", s.bg); box.style.setProperty("--wink", s.ink || "#fff");
    box.classList.toggle("escuro", !!s.ink);
    sl.className = "wr-slide";
    sl.innerHTML = deco(s.deco || "bolhas") + `<div class="wr-in">${s.html}</div>`;
    P.el.querySelectorAll(".wr-bars i").forEach((b, k) => b.className = k < P.i ? "ok" : k === P.i ? "now" : "");
    P.el.querySelector(".wr-sheet").hidden = true;
    requestAnimationFrame(() => requestAnimationFrame(() => { sl.classList.add("in"); contar(sl); }));
    if (s.marcos) montarMarcos(sl);
    P.el.querySelector(".wr-shbtn").hidden = !!(s.compartilhar || s.marcos);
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
    if (t.closest(".wr-som")) { window.SOM_ANO.alternar(); return botaoSom(); }
    if (t.closest(".wr-shbtn")) { P.share.escopo = "um"; return abrirSheet(P.slides[P.i].card); }
    if (t.closest("[data-wr-tudo]")) { P.share.escopo = "poster"; return abrirSheet("resumo1"); }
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
        sl.querySelector("[data-share-marco]").addEventListener("click", () => { P.share.escopo = "um"; abrirSheet("marco"); });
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
  // ---------- cartões que viram imagem ----------
  const logos = {};
  const carregarLogoAtivo = (tk) => logos[tk] || (logos[tk] = new Promise((ok) => { const i = new Image(); i.crossOrigin = "anonymous"; i.onload = () => ok(i); i.onerror = () => ok(null); i.src = `https://icons.brapi.dev/icons/${encodeURIComponent(tk)}.svg`; setTimeout(() => ok(null), 4000); }));
  const horasTxt = (h) => U.num(h, 1).replace(",0", "") + " h";
  function cartoes(rs) {
    const R = (v) => U.brl(v, true), arq = (n) => `retrospectiva-${ANO}-${n}`;
    if (P.parte === 2) {
      const j = dadosJornada();
      return [
        { id: "cursos", nome: "Cursos e aulas", cores: ["#0b1e6b", "#1d4ed8", "#0284c7"], tag: "MODO ESTUDANTE", titulo: "Eu estudei de verdade", big: String(j.total), legenda: "conteúdos concluídos", stats: [[String(j.cursos), "do B3 Educação"], [String(j.aulas), "aulas rápidas"]] },
        { id: "certificados", nome: "Certificados", cores: ["#431407", "#b45309", "#d97706"], tag: "CERTIFICADOS", titulo: "Parede de certificados desbloqueada", big: String(j.certs), legenda: j.certs === 1 ? "certificado no ano" : "certificados no ano", medalhas: Math.min(j.certs, 8) },
        { id: "horas", nome: "Horas", cores: ["#022c22", "#0f766e", "#0d9488"], tag: "HORAS DE CONTEÚDO", titulo: "Minha maratona do ano", big: horasTxt(j.horas), legenda: "aprendendo a investir", chips: [`≈ ${Math.max(1, Math.round((j.horas * 60) / 45))} episódios de 45 min`] },
        { id: "tema", nome: "Tema favorito", cores: ["#2e1065", "#7e22ce", "#c026d3"], tag: "TEMA MAIS ESTUDADO", titulo: "Quase especialista em", big: j.temaNome, legenda: `${j.nTema} conteúdo${j.nTema === 1 ? "" : "s"} sobre o tema` },
        { id: "perfil2", nome: "Perfil", cores: ["#4c0519", "#be123c", "#e11d48"], tag: "MEU PERFIL DE ESTUDANTE", titulo: "Eu sou", big: j.perfil.t, legenda: j.perfil.d },
        { id: "jornada", nome: "Resumo", cores: ["#04122e", "#0b56b8", "#14b8a6"], tag: "MINHA JORNADA", titulo: j.perfil.t, legenda: j.perfil.d, stats: [[String(j.total), "cursos e aulas"], [String(j.certs), j.certs === 1 ? "certificado" : "certificados"], [horasTxt(j.horas), "de conteúdo"], [j.temaNome, "tema favorito"]] },
      ].map((c) => Object.assign(c, { arquivo: arq(c.id) }));
    }
    const d = P.d, { pat, rank, prov, op, perfil } = d, campea = rank[0], lant = rank.length > 1 ? rank[rank.length - 1] : null;
    const ev = P.ctx.r.evol.filter((e) => e[0] >= `${ANO - 1}-12-31`).map((e) => e[1]);
    const L = [
      { id: "patrimonio", nome: "Patrimônio", cores: pat.pct >= 0 ? ["#022c1b", "#0b7a3e", "#15a34a"] : ["#450a0a", "#b91c1c", "#ea580c"], tag: "PATRIMÔNIO NO ANO", titulo: pat.pct >= 0 ? "Minha carteira foi pra academia" : "Ano de dieta pra carteira", big: pctTxt(pat.pct), legenda: rs ? `${sinal(pat.ganho)}${R(Math.abs(pat.ganho))} no ano, contando aportes` : "no ano, contando aportes", spark: ev },
      campea && { id: "campea", nome: "Campeã", cores: ["#431407", "#c2410c", "#d97706"], tag: d.soAcoes ? "A AÇÃO QUE MAIS SUBIU" : "O ATIVO QUE MAIS SUBIU", titulo: "A campeã do meu ano", logo: campea.tk, logoNome: campea.nome, big: pctTxt(campea.v), legenda: lant ? `Lanterninha: ${lant.tk} (${pctTxt(lant.v)})` : "" },
      { id: "proventos", nome: "Proventos", cores: ["#042f3d", "#0e7490", "#0891b2"], tag: "PROVENTOS", titulo: "Choveu provento", big: rs ? R(prov.total) : String(prov.n), legenda: rs ? `em ${prov.n} pagamentos, sem levantar do sofá` : "pagamentos caíram na conta", logo: prov.top && prov.top.tk, logoNome: prov.top && "Pagador do ano" },
      { id: "operacoes", nome: "Operações", cores: ["#4a0626", "#be185d", "#db2777"], tag: "OPERAÇÕES", titulo: op.n >= 25 ? "Dedo nervoso no gatilho" : op.n <= 6 ? "Calma, zen e paciência" : "Nem 8, nem 80", big: String(op.n), legenda: "operações no ano", stats: [[String(op.compras), op.compras === 1 ? "compra" : "compras"], [String(op.vendas), op.vendas === 1 ? "venda" : "vendas"]], chips: op.mesTop ? [`Mês mais agitado: ${Mai(nomeMes(op.mesTop[0]))}`] : [] },
      { id: "perfil1", nome: "Perfil", cores: ["#1e1046", "#5b21b6", "#8b5cf6"], tag: "MEU PERFIL DO ANO", titulo: "Eu sou", big: perfil.t, legenda: perfil.d, chips: perfil.tags },
      P.marco && { id: "marco", nome: "Marco", marco: true, arquivo: arq("marco") },
      { id: "resumo1", nome: "Resumo", cores: ["#04122e", "#3b1d8f", "#c026d3"], tag: "MEU ANO NA BOLSA", titulo: perfil.t, stats: [[pctTxt(pat.pct), "patrimônio no ano"], [campea ? campea.tk : "—", "campeã do ano"], [rs ? R(prov.total) : String(prov.n), rs ? "em proventos" : "proventos recebidos"], [String(op.n), "operações"]], chips: perfil.tags },
    ];
    return L.filter(Boolean).map((c) => Object.assign({ arquivo: arq(c.id) }, c));
  }
  // letra encolhe até caber na largura e no número de linhas
  function ajustar(cx, txt, larg, tam, linhas, peso = 800) {
    for (; tam > 26; tam -= 4) { cx.font = `${peso} ${tam}px Inter, system-ui, sans-serif`; const ls = quebra(cx, txt, larg); if (ls.length <= linhas && ls.every((l) => cx.measureText(l).width <= larg)) break; }
    return tam;
  }
  function cenario(cx, W, H, cores, semente) {
    const g = cx.createLinearGradient(0, 0, W * 0.55, H); cores.forEach((c, i) => g.addColorStop(i / (cores.length - 1), c)); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
    const luz = (x, y, r, cor) => { const l = cx.createRadialGradient(x, y, 0, x, y, r); l.addColorStop(0, cor); l.addColorStop(1, "rgba(255,255,255,0)"); cx.fillStyle = l; cx.fillRect(x - r, y - r, r * 2, r * 2); };
    luz(W * 0.95, H * 0.08, W * 0.75, "rgba(255,255,255,.30)"); luz(W * 0.02, H * 0.72, W * 0.6, "rgba(255,255,255,.14)");
    cx.save(); cx.strokeStyle = "rgba(255,255,255,.13)"; cx.lineWidth = 46; [W * 0.34, W * 0.5, W * 0.66].forEach((r) => { cx.beginPath(); cx.arc(W * 1.02, H * 0.4, r, Math.PI * 0.55, Math.PI * 1.45); cx.stroke(); }); cx.restore();
    // confete sempre igual para o mesmo cartão
    let n = [...semente].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7); const rnd = () => ((n = (n * 1664525 + 1013904223) >>> 0) / 4294967296);
    const tintas = ["#ffffff", "#fde047", "#f472b6", "#67e8f9", "#a3e635"];
    for (let i = 0; i < 70; i++) {
      const x = rnd() * W, y = rnd() < 0.5 ? rnd() * H * 0.2 : H * 0.8 + rnd() * H * 0.2, t = 6 + rnd() * 16;
      cx.save(); cx.translate(x, y); cx.rotate(rnd() * Math.PI); cx.globalAlpha = 0.25 + rnd() * 0.5; cx.fillStyle = tintas[Math.floor(rnd() * tintas.length)];
      if (i % 3) cx.fillRect(-t / 2, -t / 5, t, t / 2.5); else { cx.beginPath(); cx.arc(0, 0, t / 3, 0, Math.PI * 2); cx.fill(); }
      cx.restore();
    }
  }
  function pilula(cx, txt, x, y, tam, claro) {
    cx.font = `800 ${tam}px Inter, system-ui, sans-serif`; const w = cx.measureText(txt).width + tam * 1.6, h = tam * 2;
    cx.fillStyle = claro ? "#ffffff" : "rgba(255,255,255,.18)"; cx.beginPath(); cx.roundRect(x, y, w, h, h / 2); cx.fill();
    cx.fillStyle = claro ? "#101a3a" : "#ffffff"; cx.textAlign = "left"; cx.textBaseline = "middle"; cx.fillText(txt, x + tam * 0.8, y + h / 2 + 1); return w;
  }
  const SITE = "novaareadoinvestidor.github.io", CHAMADA = "Faça a sua retrospectiva e poste!";
  // marca d'água: logo grande ao fundo e o nome da Área do Investidor repetido na diagonal
  async function marcaDagua(cx, W, H) {
    const lg = await carregarLogo();
    cx.save(); cx.translate(W / 2, H / 2); cx.rotate(-Math.PI / 7); cx.globalAlpha = 0.07; cx.fillStyle = "#fff"; cx.font = "800 40px Inter, system-ui, sans-serif"; cx.textAlign = "center"; cx.textBaseline = "middle";
    for (let y = -H, k = 0; y <= H; y += 190, k++) cx.fillText("ÁREA DO INVESTIDOR B3   •   ÁREA DO INVESTIDOR B3   •   ÁREA DO INVESTIDOR B3", (k % 2) * 260, y);
    cx.restore();
    if (lg) { cx.save(); cx.globalAlpha = 0.13; cx.filter = "brightness(0) invert(1)"; const t = W * 0.46; cx.drawImage(lg, W - t * 0.88, H * 0.56, t, t); cx.restore(); }
  }
  // chamada para quem vê a imagem fazer a própria
  function rodape(cx, W, H, q) {
    const pad = 84, larg = W - pad * 2, alt = q ? 150 : 92, y = H - (q ? 214 : 122);
    cx.fillStyle = "#fff"; cx.beginPath(); cx.roundRect(pad, y, larg, alt, 46); cx.fill();
    texto(cx, CHAMADA, W / 2, y + (q ? 30 : 16), { tam: q ? 42 : 29, peso: 800, cor: "#06377b", alin: "center", larg: larg - 40, max: 1 });
    texto(cx, SITE, W / 2, y + (q ? 92 : 56), { tam: q ? 32 : 23, peso: 700, cor: "#33415f", alin: "center", larg: larg - 40, max: 1 });
    texto(cx, "Área do Investidor B3 · protótipo acadêmico com dados de teste", W / 2, H - (q ? 44 : 24), { tam: q ? 22 : 16, peso: 600, cor: "rgba(255,255,255,.85)", alin: "center", larg, max: 1 });
  }
  // tudo numa imagem só
  async function desenharPoster(cv, c, fmt) {
    const W = 1080, q = fmt === "story", H = q ? 1920 : 1080, cx = cv.getContext("2d"), pad = 70, larg = W - pad * 2;
    cv.width = W; cv.height = H;
    await (document.fonts && document.fonts.load ? Promise.all(["800 80px Inter", "700 40px Inter", "600 30px Inter"].map((f) => document.fonts.load(f))).catch(() => {}) : 0);
    cenario(cx, W, H, c.cores, "poster"); await marcaDagua(cx, W, H);
    let y = await cabecalho(cx, W, pad, q ? 80 : 34);
    y = texto(cx, c.titulo, pad, y + (q ? 50 : 18), { tam: q ? 76 : 44, peso: 800, larg, max: 1 }) + (q ? 30 : 10);
    const perfil = c.itens.find((i) => i.id.startsWith("perfil")), quatro = c.itens.filter((i) => i !== perfil);
    const fim = H - (q ? 244 : 140), gap = q ? 24 : 14, hp = perfil ? (q ? 350 : 170) : 0, cw = (larg - gap) / 2, ch = (fim - y - hp - gap * 2) / 2;
    for (let i = 0; i < quatro.length && i < 4; i++) {
      const it = quatro[i], x = pad + (i % 2) * (cw + gap), yy = y + Math.floor(i / 2) * (ch + gap);
      caixa(cx, x, yy, cw, ch, 34, 0.19);
      texto(cx, it.tag, x + 28, yy + (q ? 30 : 16), { tam: q ? 25 : 17, peso: 800, cor: "rgba(255,255,255,.85)", larg: cw - 56, max: 2 });
      let ty = yy + (q ? 120 : 62);
      const img = it.logo ? await carregarLogoAtivo(it.logo) : null;
      if (it.logo) { const t = q ? 84 : 48; cx.fillStyle = "#fff"; cx.beginPath(); cx.roundRect(x + 28, ty, t, t, t * 0.24); cx.fill(); if (img) { cx.save(); cx.beginPath(); cx.roundRect(x + 28, ty, t, t, t * 0.24); cx.clip(); cx.drawImage(img, x + 28, ty, t, t); cx.restore(); } texto(cx, it.logo, x + 28 + t + 18, ty + t * 0.26, { tam: q ? 40 : 25, peso: 800, larg: cw - t - 80, max: 1 }); ty += t + (q ? 20 : 8); }
      const tam = ajustar(cx, it.big, cw - 56, q ? (it.logo ? 100 : 150) : it.logo ? 52 : 80, it.big.length > 9 ? 2 : 1);
      ty = texto(cx, it.big, x + 28, ty, { tam, peso: 800, larg: cw - 56, max: 2, alt: 1.04 }) + (q ? 14 : 4);
      const resto = yy + ch - ty - 14, linha = (q ? 28 : 18) * 1.3;
      if (it.legenda && resto > linha) texto(cx, it.legenda, x + 28, ty, { tam: q ? 28 : 18, peso: 600, cor: "rgba(255,255,255,.9)", larg: cw - 56, alt: 1.3, max: Math.min(3, Math.floor(resto / linha)) });
    }
    if (perfil) {
      const yy = fim - hp; caixa(cx, pad, yy, larg, hp, 34, 0.26);
      texto(cx, perfil.tag, pad + 32, yy + (q ? 34 : 18), { tam: q ? 26 : 18, peso: 800, cor: "rgba(255,255,255,.85)", larg: larg - 64, max: 1 });
      const t = ajustar(cx, perfil.big, larg - 64, q ? 74 : 44, 2);
      const fy = texto(cx, perfil.big, pad + 32, yy + (q ? 84 : 48), { tam: t, peso: 800, larg: larg - 64, max: 2, alt: 1.05 });
      if (q && yy + hp - fy > 40) texto(cx, perfil.legenda, pad + 32, fy + 8, { tam: 27, peso: 600, cor: "rgba(255,255,255,.9)", larg: larg - 64, max: Math.min(2, Math.floor((yy + hp - fy - 10) / 35)), alt: 1.3 });
    }
    rodape(cx, W, H, q);
    return { titulo: `Minha retrospectiva ${ANO}`, texto: `${c.titulo}. ${CHAMADA} https://${SITE}/` };
  }
  async function desenharCartao(cv, c, fmt, rs) {
    if (c.poster) return desenharPoster(cv, c, fmt);
    if (c.marco) return desenharMarco(cv, fmt, rs);
    const W = 1080, q = fmt === "story", H = q ? 1920 : 1080, tela = cv.getContext("2d"), pad = 84, larg = W - pad * 2;
    cv.width = W; cv.height = H;
    // o miolo é desenhado à parte, para depois ser centralizado entre o cabeçalho e o rodapé
    const miolo = document.createElement("canvas"); miolo.width = W; miolo.height = H; let cx = miolo.getContext("2d");
    await (document.fonts && document.fonts.load ? Promise.all(["800 80px Inter", "700 40px Inter", "600 30px Inter", "500 30px Inter"].map((f) => document.fonts.load(f))).catch(() => {}) : 0);
    const logoAtivo = c.logo ? await carregarLogoAtivo(c.logo) : null;
    cenario(tela, W, H, c.cores, c.id); await marcaDagua(tela, W, H);
    let y = await cabecalho(tela, W, pad, q ? 110 : 56);
    y += q ? 100 : 36; const topo = y; pilula(cx, c.tag, pad, y, q ? 30 : 24, true); y += q ? 104 : 66;
    const resumo = !c.big;
    let tam = ajustar(cx, c.titulo, larg, resumo ? (q ? 112 : 70) : q ? 72 : 46, resumo ? 3 : 2);
    y = texto(cx, c.titulo, pad, y, { tam, peso: 800, larg, alt: 1.06, max: 3 }) + (q ? 40 : 14);
    if (c.logo) {
      const t = q ? 190 : 110; cx.save(); cx.shadowColor = "rgba(0,0,0,.3)"; cx.shadowBlur = 40; cx.shadowOffsetY = 18; cx.fillStyle = "#fff"; cx.beginPath(); cx.roundRect(pad, y, t, t, t * 0.24); cx.fill(); cx.restore();
      if (logoAtivo) { cx.save(); cx.beginPath(); cx.roundRect(pad, y, t, t, t * 0.24); cx.clip(); cx.drawImage(logoAtivo, pad, y, t, t); cx.restore(); }
      else texto(cx, c.logo.slice(0, 4), pad + t / 2, y + t * 0.36, { tam: t * 0.24, peso: 800, cor: "#101a3a", alin: "center", larg: t });
      texto(cx, c.logo, pad + t + 34, y + t * 0.2, { tam: q ? 72 : 46, peso: 800 });
      texto(cx, c.logoNome || "", pad + t + 34, y + t * 0.66, { tam: q ? 34 : 24, peso: 600, cor: "rgba(255,255,255,.85)", larg: larg - t - 34, max: 1 });
      y += t + (q ? 40 : 14);
    }
    if (c.big) {
      const longo = c.big.length > 9;
      tam = ajustar(cx, c.big, larg, longo ? (q ? 122 : 76) : q ? 330 : c.logo || c.stats ? 150 : 220, longo ? 3 : 1);
      cx.save(); cx.shadowColor = "rgba(0,0,0,.28)"; cx.shadowBlur = 30; cx.shadowOffsetY = 12; y = texto(cx, c.big, pad, y, { tam, peso: 800, larg, alt: 1.02, max: 3 }); cx.restore(); y += q ? 22 : 8;
    }
    if (c.legenda) y = texto(cx, c.legenda, pad, y, { tam: q ? 46 : 29, peso: 600, cor: "rgba(255,255,255,.92)", larg, alt: 1.28, max: q ? 4 : 2 }) + (q ? 54 : 18);
    const base = H - (q ? 250 : 150);
    if (c.stats) {
      const gap = 24, col = 2, cw = (larg - gap) / col, linhas = Math.ceil(c.stats.length / col), ch = Math.min(q ? 270 : 160, (base - y - (c.chips && c.chips.length ? 90 : 0) - gap * linhas) / linhas);
      c.stats.forEach(([v, l], i) => {
        const x = pad + (i % col) * (cw + gap), yy = y + Math.floor(i / col) * (ch + gap); caixa(cx, x, yy, cw, ch, 34, 0.17);
        const t = ajustar(cx, v, cw - 60, ch * (v.length > 8 ? 0.22 : 0.4), v.length > 8 ? 2 : 1);
        texto(cx, v, x + 32, yy + ch * 0.16, { tam: t, peso: 800, larg: cw - 60, max: 2, alt: 1.05 });
        texto(cx, l, x + 32, yy + ch - ch * 0.24, { tam: Math.max(22, ch * 0.12), peso: 600, cor: "rgba(255,255,255,.85)", larg: cw - 50, max: 1 });
      });
      y += linhas * (ch + gap) + 6;
    }
    if (c.medalhas) {
      const n = c.medalhas, t = Math.min(q ? 190 : 110, (larg - 20 * (n - 1)) / n);
      for (let i = 0; i < n; i++) { const x = pad + i * (t + 20) + t / 2, yy = y + t / 2 + (i % 2) * 20; cx.fillStyle = "rgba(255,255,255,.92)"; cx.beginPath(); cx.arc(x, yy, t / 2, 0, Math.PI * 2); cx.fill(); texto(cx, "★", x, yy - t * 0.34, { tam: t * 0.58, cor: "#d97706", alin: "center", larg: t }); }
      y += t + 50;
    }
    if (c.spark && c.spark.length > 1 && base - y > 110) {
      const gh = Math.min(q ? 430 : 200, base - y), mn = Math.min(...c.spark), mx = Math.max(...c.spark), px = (i) => pad + 30 + (i / (c.spark.length - 1)) * (larg - 60), py = (v) => y + gh - 36 - ((v - mn) / (mx - mn || 1)) * (gh - 72);
      caixa(cx, pad, y, larg, gh, 36, 0.14);
      cx.beginPath(); c.spark.forEach((v, i) => (i ? cx.lineTo(px(i), py(v)) : cx.moveTo(px(i), py(v)))); cx.strokeStyle = "#fff"; cx.lineWidth = 10; cx.lineJoin = "round"; cx.lineCap = "round"; cx.stroke();
      cx.lineTo(px(c.spark.length - 1), y + gh - 18); cx.lineTo(px(0), y + gh - 18); cx.closePath(); cx.fillStyle = "rgba(255,255,255,.14)"; cx.fill();
      cx.fillStyle = "#fde047"; cx.beginPath(); cx.arc(px(c.spark.length - 1), py(c.spark[c.spark.length - 1]), 17, 0, Math.PI * 2); cx.fill(); y += gh + 24;
    }
    if (c.chips && c.chips.length) { let x = pad; const t = q ? 30 : 22; for (const ch of c.chips) { cx.font = `800 ${t}px Inter, system-ui, sans-serif`; const w = cx.measureText(ch).width + t * 1.6; if (x + w > W - pad) { x = pad; y += t * 2.4; } if (y + t * 2 <= base + 40) pilula(cx, ch, x, y, t); x += w + 16; } }
    const sobra = Math.max(0, (base + 30 - y) / 2);
    tela.drawImage(miolo, 0, topo - 20, W, H - topo + 20, 0, topo - 20 + sobra, W, H - topo + 20);
    cx = tela;
    rodape(cx, W, H, q);
    const frase = c.big ? `${c.titulo}: ${c.big}. ${c.legenda || ""}` : `${c.titulo}. ${c.legenda || ""}`;
    return { titulo: `Minha retrospectiva ${ANO}`, texto: `${frase.trim()} ${CHAMADA} https://${SITE}/` };
  }

  async function desenharMarco(cv, fmt, rs) {
    const { mc, r, aviso } = P.marco, W = 1080, H = fmt === "story" ? 1920 : 1080, cx = cv.getContext("2d"), pad = 80, q = fmt === "story";
    cv.width = W; cv.height = H;
    await (document.fonts && document.fonts.load ? Promise.all(["800 80px Inter", "700 40px Inter"].map((f) => document.fonts.load(f))).catch(() => {}) : 0);
    fundo(cx, W, H, r.tipo === "ganhou" ? ["#065f46", "#0b7a3e", "#16a34a"] : r.tipo === "perdeu" ? ["#7f1d1d", "#b91c1c", "#ea580c"] : ["#1e293b", "#334155", "#475569"]);
    await marcaDagua(cx, W, H);
    let y = await cabecalho(cx, W, pad, q ? 100 : 44);
    y += q ? 140 : 20;
    y = texto(cx, `Marcos do ano · ${mc.nome}`, pad, y, { tam: q ? 38 : 30, peso: 600, cor: "rgba(255,255,255,.85)" });
    y = texto(cx, r.chamada, pad, y + 16, { tam: q ? 64 : 46, peso: 800, larg: W - pad * 2, max: 3 });
    y = texto(cx, pctTxt(r.pct), pad, y + (q ? 50 : 14), { tam: q ? 250 : 150, peso: 800, alt: 1 });
    if (rs) y = texto(cx, `${sinal(r.ganho)}${U.brl(Math.abs(r.ganho), true)} em ${r.jan} dias úteis`, pad, y + 6, { tam: q ? 46 : 36, peso: 700 });
    y = texto(cx, r.frase, pad, y + (q ? 30 : 16), { tam: q ? 44 : 34, peso: 600, larg: W - pad * 2, max: 3 });
    // gráfico
    const gy = y + (q ? 60 : 14), gh = q ? 380 : 110, gw = W - pad * 2, mn = Math.min(...r.pontos), mx = Math.max(...r.pontos), dy = mx - mn || 1;
    const px = (i) => pad + (i / (r.pontos.length - 1)) * gw, py = (v) => gy + gh - 10 - ((v - mn) / dy) * (gh - 20);
    cx.setLineDash([14, 12]); cx.strokeStyle = "rgba(255,255,255,.6)"; cx.lineWidth = 4; cx.beginPath(); cx.moveTo(px(r.marcoIdx), gy); cx.lineTo(px(r.marcoIdx), gy + gh); cx.stroke(); cx.setLineDash([]);
    texto(cx, mc.nome, px(r.marcoIdx) + 14, gy, { tam: 26, peso: 700, cor: "rgba(255,255,255,.85)", larg: 400 });
    cx.strokeStyle = "#fff"; cx.lineWidth = 9; cx.lineJoin = "round"; cx.lineCap = "round"; cx.beginPath(); r.pontos.forEach((v, i) => (i ? cx.lineTo(px(i), py(v)) : cx.moveTo(px(i), py(v)))); cx.stroke();
    cx.fillStyle = "#fff"; cx.beginPath(); cx.arc(px(r.pontos.length - 1), py(r.pontos[r.pontos.length - 1]), 16, 0, Math.PI * 2); cx.fill();
    if (rs) texto(cx, `Véspera ${U.brl(r.antes, true)} → depois ${U.brl(r.depois, true)}`, pad, gy + gh + 22, { tam: q ? 32 : 26, peso: 600, cor: "rgba(255,255,255,.85)", larg: W - pad * 2 });
    texto(cx, aviso, W / 2, H - (q ? 300 : 164), { tam: q ? 30 : 20, peso: 700, alin: "center", larg: W - 140, max: 2 });
    rodape(cx, W, H, q);
    return { titulo: `${mc.nome}: minha carteira`, texto: `${r.chamada} ${pctTxt(r.pct)}. ${aviso} ${CHAMADA} https://${SITE}/`, arquivo: `marco-${mc.id}-${fmt === "story" ? "9x16" : "1x1"}.png` };
  }

  // painel de compartilhar: este cartão ou todos, formato (em pé por padrão), e R$ só se a pessoa escolher
  const podeEnviar = () => !!(navigator.share && navigator.canShare);
  const podeCopiar = () => !!(window.ClipboardItem && navigator.clipboard && navigator.clipboard.write);
  function controles(total) {
    const s = P.share, sw = (grupo, itens) => `<div class="wr-seg" role="group" aria-label="${grupo}">${itens}</div>`;
    return `${sw("O que compartilhar", `<button type="button" data-esc="um" aria-pressed="${s.escopo === "um"}">Este cartão</button><button type="button" data-esc="poster" aria-pressed="${s.escopo === "poster"}">Tudo em 1 imagem</button><button type="button" data-esc="todos" aria-pressed="${s.escopo === "todos"}">Separados (${total})</button>`)}
      ${sw("Formato da imagem", `<button type="button" data-fmt="story" aria-pressed="${s.fmt === "story"}">Celular (stories)</button><button type="button" data-fmt="quadrado" aria-pressed="${s.fmt === "quadrado"}">Quadrado</button>`)}
      ${P.parte === 1 ? sw("Valores", `<button type="button" data-rs="0" aria-pressed="${!s.rs}">Sem R$</button><button type="button" data-rs="1" aria-pressed="${s.rs}" ${U.state.hide ? "disabled title=\"Valores ocultos\"" : ""}>Mostrar R$</button>`) : ""}
      <div class="wr-prev" aria-live="polite"></div>
      <div class="wr-btns">${[podeEnviar() && ["share", "Compartilhar"], podeCopiar() && s.escopo !== "todos" && ["copiar", "Copiar imagem"], ["baixar", s.escopo === "todos" ? "Baixar todas" : "Baixar"]].filter(Boolean).map(([a, t], i) => `<button type="button" class="wr-btn${i ? " ghost" : ""}" data-acao="${a}" disabled>${t}</button>`).join("")}</div>
      <p class="wr-nota">${P.parte === 2 ? "Sem valores da carteira: só o que você aprendeu." : "Os valores em R$ só aparecem se você escolher."} Compartilhe direto, copie ou baixe.</p>`;
  }
  function montarShare(alvo, card) {
    if (!alvo || !card) return;
    const dono = P;
    let prontos = [], vez = 0;
    const render = async () => {
      const minha = ++vez, s = dono.share, rs = s.rs && !U.state.hide, todos = cartoes(rs);
      alvo.innerHTML = controles(todos.length);
      const poster = { id: "poster", poster: true, arquivo: `retrospectiva-${ANO}-tudo`, nome: "Tudo em uma imagem", titulo: dono.parte === 2 ? `Minha jornada ${ANO}` : `Meu ano na bolsa ${ANO}`, cores: dono.parte === 2 ? ["#04122e", "#0b56b8", "#0d9488"] : ["#04122e", "#3b1d8f", "#a21caf"], itens: todos.filter((c) => !c.marco && c.id !== "resumo1" && c.id !== "jornada") };
      if (dono.parte === 2) poster.itens = todos.filter((c) => ["cursos", "certificados", "horas", "tema", "perfil2"].includes(c.id));
      const lista = s.escopo === "todos" ? todos : s.escopo === "poster" ? [poster] : [todos.find((c) => c.id === card) || todos[todos.length - 1]];
      const prev = alvo.querySelector(".wr-prev"); prev.dataset.fmt = s.fmt; prev.classList.toggle("tira", lista.length > 1); prev.innerHTML = '<span class="wr-carregando">Montando as imagens…</span>';
      const feitos = [];
      for (const c of lista) {
        const cv = document.createElement("canvas"), info = await desenharCartao(cv, c, s.fmt, rs);
        const blob = await new Promise((ok) => { try { cv.toBlob(ok, "image/png"); } catch (e) { ok(null); } });
        if (minha !== vez || P !== dono) return;
        const nome = `${c.arquivo}-${s.fmt === "story" ? "9x16" : "1x1"}.png`;
        feitos.push({ info, url: cv.toDataURL("image/png"), file: blob && new File([blob], nome, { type: "image/png" }), nome: c.nome });
      }
      prontos = feitos;
      prev.innerHTML = feitos.map((f) => `<img src="${f.url}" alt="Prévia: ${esc(f.nome)}">`).join("");
      alvo.querySelectorAll("[data-acao]").forEach((b) => (b.disabled = false));
    };
    const baixar = (lista) => lista.forEach((f, i) => setTimeout(() => { const a = document.createElement("a"); a.href = f.url; a.download = f.file ? f.file.name : "retrospectiva.png"; document.body.appendChild(a); a.click(); a.remove(); }, i * 350));
    alvo.onclick = async (e) => {
      const q = (sel) => e.target.closest(sel), es = q("[data-esc]"), f = q("button[data-fmt]"), rs = q("button[data-rs]"), ac = q("[data-acao]");
      if (es) { dono.share.escopo = es.dataset.esc; return render(); }
      if (f) { dono.share.fmt = f.dataset.fmt; return render(); }
      if (rs) { dono.share.rs = rs.dataset.rs === "1"; return render(); }
      if (!ac || !prontos.length) return;
      const files = prontos.map((p) => p.file).filter(Boolean);
      if (ac.dataset.acao === "share" && files.length && navigator.canShare && navigator.canShare({ files })) {
        // só o arquivo: se for junto um texto, ao copiar saem duas coisas (o convite já está desenhado na imagem)
        try { await navigator.share({ files }); return; } catch (err) { if (err && err.name === "AbortError") return; }
      }
      if (ac.dataset.acao === "copiar" && files.length) {
        try { await navigator.clipboard.write([new ClipboardItem({ "image/png": files[0] })]); U.toast("Imagem copiada: é só colar"); return; }
        catch (err) { U.toast("Este navegador não deixa copiar: baixei a imagem"); return baixar(prontos); }
      }
      baixar(prontos);
      U.toast(ac.dataset.acao === "share" ? "Este aparelho não compartilha daqui: baixei " + (prontos.length > 1 ? "as imagens" : "a imagem") : prontos.length > 1 ? `${prontos.length} imagens baixadas` : "Imagem baixada");
    };
    render();
  }
  function abrirSheet(card) {
    const sh = P.el.querySelector(".wr-sheet");
    sh.innerHTML = `<div class="wr-sheet-in"><div class="wr-sheet-h"><b>Compartilhar</b><button type="button" class="wr-x2" aria-label="Fechar">✕</button></div><div class="wr-share" data-share="${card}"></div></div>`;
    sh.hidden = false;
    sh.querySelector(".wr-x2").onclick = () => (sh.hidden = true);
    montarShare(sh.querySelector("[data-share]"), card);
  }

  // ======================= Página (aba Relatórios → Retrospectiva) =======================
  V._anoBolsa = {
    html() {
      return `<section class="wr-capa-h"><h2>Retrospectiva ${ANO}</h2><p>Seu ano em cartões, do jeito que dá vontade de mostrar para os amigos. Escolha por onde começar.</p></section>
        <div class="wr-capas">
          <button type="button" class="wr-capa c1" data-wr-abrir="1"><span class="wr-capa-n">Parte 1</span><b>Meu ano nos investimentos</b><span>Patrimônio, a campeã do ano, chuva de proventos, seu perfil e os marcos do ano.</span><em>Só para você ver · Começar ▸</em><i aria-hidden="true"></i></button>
          <button type="button" class="wr-capa c2" data-wr-abrir="2"><span class="wr-capa-n">Parte 2</span><b>Minha jornada</b><span>Cursos, certificados, horas de conteúdo e o seu perfil de estudante.</span><em>Feita para postar · Começar ▸</em><i aria-hidden="true"></i></button>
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
