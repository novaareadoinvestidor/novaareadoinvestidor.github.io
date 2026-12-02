/* V2 — aba Aprender: vídeos para iniciantes, glossário interativo, feed por perfil e como usar o site. */
(function (V) {
  const U = window.U, C = window.CATALOGO, VD = window.VIDEOS, F = window.FEED;

  // Reaproveita uma tela antiga dentro de uma sub-aba: tira o cabeçalho e ajusta links para as rotas novas
  V._embutir = function (html) {
    const t = document.createElement("div"); t.innerHTML = html;
    const ph = t.querySelector(".page-head");
    if (ph) { ["h1", ".crumb", "p"].forEach((s) => { const e = ph.querySelector(s); if (e) e.remove(); }); if (!ph.textContent.trim()) ph.remove(); }
    return t.innerHTML.replace(/#\/para-voce\//g, "#/aprender/para-voce/").replace(/'#\/tutoriais'/g, "'#/aprender/site'").replace(/#\/tutoriais\//g, "#/aprender/site/");
  };

  // glossário: [termo, ícone (js/trilha.js), definição]
  const GLOSSARIO = [
    ["CDI", "📊", "Taxa que os bancos usam entre si. É a régua da renda fixa: “rende 100% do CDI”."],
    ["Dividend yield", "🌳", "Quanto uma ação pagou de proventos em 12 meses, comparado ao preço dela."],
    ["Data-com", "📌", "Último dia para ter o ativo e garantir o direito ao provento."],
    ["Ibovespa", "🏛", "O termômetro da bolsa: a média das ações mais negociadas."],
    ["Liquidez", "💵", "Facilidade de transformar o investimento em dinheiro sem perder valor."],
    ["Volatilidade", "🎢", "O quanto o preço sobe e desce."],
    ["FII", "🏦", "Fundo imobiliário: você vira cotista de prédios, galpões ou shoppings e recebe aluguéis."],
    ["ETF", "🧺", "Um único ativo que já carrega uma cesta de ações. Diversificação com um clique."],
  ];
  const ico = (k) => (window.TRILHA ? window.TRILHA.icone(k) : "");


  // ---------- Padrão visual único do Aprender: cartão de progresso + grade de cartões coloridos ----------
  const COR_ESFERA = { edu: "linear-gradient(135deg,#0e7c86,#14b8a6)", bora: "linear-gradient(135deg,#6d28d9,#a855f7)", tesouro: "linear-gradient(135deg,#15803d,#22c55e)", ofertas: "linear-gradient(135deg,#c2410c,#f59e0b)", assembleias: "linear-gradient(135deg,#334155,#64748b)", area: "linear-gradient(135deg,#06377b,#0b56b8)" };
  const COR_CAT = { "Começando": "linear-gradient(135deg,#06377b,#0b56b8)", "Meus investimentos": "linear-gradient(135deg,#0e7c86,#14b8a6)", Mercado: "linear-gradient(135deg,#c2410c,#f59e0b)", Aprender: "linear-gradient(135deg,#6d28d9,#a855f7)", Conta: "linear-gradient(135deg,#334155,#64748b)", "Relatórios": "linear-gradient(135deg,#15803d,#22c55e)" };
  const ICO_PERFIL = { con: "previdencia", mod: "fundos", arr: "acoes" };
  // ícone (linha) por formato de conteúdo e por categoria de tour
  const D_FMT = { Curso: '<path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/>', Artigo: '<path d="M4 4h13v16H6a2 2 0 0 1-2-2z"/><path d="M17 8h3v10a2 2 0 0 1-2 2M8 8h5M8 12h5M8 16h5"/>', Vídeo: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3z"/>', Podcast: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>', Guia: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/>', Simulador: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01"/>', Serviço: '<path d="M3 21h18M4 10h16M12 3 3 8h18z"/><path d="M6 10v8M10 10v8M14 10v8M18 10v8"/>', Recebimentos: '<circle cx="12" cy="12" r="9"/><path d="M14.5 9.5c-.5-1-1.5-1.5-2.5-1.5-1.5 0-2.5.8-2.5 2s1 1.6 2.5 2 2.5.8 2.5 2-1 2-2.5 2c-1.2 0-2.2-.6-2.6-1.6M12 6v2m0 8v2"/>', Calendário: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>', Pendência: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>', Assembleia: '<path d="M4 14h16v6H4z"/><path d="m8 9 3 3 5-6"/>', "Mercado hoje": '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 6-6"/>', "Ofertas públicas": '<path d="M3 17l6-6 4 4 8-8M14 7h7v7"/>', "Para refletir": '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01"/>' };
  const D_CAT = { "Começando": '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>', "Meus investimentos": '<path d="M21 12A9 9 0 1 1 12 3v9z"/><path d="M15 3.5A9 9 0 0 1 20.5 9H15z"/>', Mercado: '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 6-6"/>', Aprender: '<path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/>', Conta: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>', "Relatórios": '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>' };
  const icoG = (d, w = 52) => `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;

  function cardFeed(f) {
    const es = C.esferas[f.esfera] || C.esferas.area, alvo = f.externo ? ' target="_blank" rel="noopener"' : "";
    return `<article class="vcard fcard"><a class="vhit" href="${f.url}"${alvo}><div class="vthumb${f.img ? " vthumb-img" : ""}" style="background:${COR_ESFERA[f.esfera] || COR_ESFERA.area}">${f.img ? `<img src="${f.img}" alt="" loading="lazy">` : `<span class="vic" aria-hidden="true">${icoG(D_FMT[f.formato] || D_FMT.Guia)}</span>`}<span class="dur">${U.esc(f.formato)}${f.dur && f.dur !== "—" ? " · " + U.esc(f.dur) : ""}</span>${f.salvo ? '<span class="chip blue done">★ Salvo</span>' : ""}<span class="play" aria-hidden="true">${f.externo ? "↗" : "→"}</span></div>
      <div class="vbody"><span>${U.esc(es.nome)}</span><b>${U.esc(f.titulo)}</b>${f.motivos && f.motivos[0] ? `<em class="why1">Por quê: ${U.esc(f.motivos[0])}</em>` : ""}</div></a>
      <div class="vacts"><button type="button" class="btn sm ghost" data-save="${f.id}" aria-pressed="${!!f.salvo}">${f.salvo ? "★ Salvo" : "☆ Salvar"}</button><button type="button" class="btn sm ghost" data-hide="${f.id}" title="Não tenho interesse">✕ Ocultar</button></div></article>`;
  }

  function paraVoce(id) {
    const { perfil: pf, itens, ocultosCount } = F.montar(id), P = C.perfis[pf.perfil], nv = { con: 1, mod: 2, arr: 3 }[pf.perfil];
    const avisos = itens.filter((i) => i.grupo !== "aprender"), conteudos = itens.filter((i) => i.grupo === "aprender"), salvos = itens.filter((i) => i.salvo);
    return `<section class="card xp"><div class="lvl" aria-hidden="true" style="background:${P.cor};color:#fff">${window.EDU ? window.EDU.svg(ICO_PERFIL[pf.perfil], 30) : ""}</div><div style="flex:1;min-width:220px"><div class="small muted">Seu perfil${pf.origem === "inferido" ? " · estimado pela sua carteira" : ""}</div><h2>${P.nome}${pf.nivel ? " · " + C.niveis[pf.nivel] : ""}</h2>
        <div class="segbar" aria-hidden="true">${[1, 2, 3].map((n) => `<i class="${n <= nv ? "on" : ""}" style="${n <= nv ? "background:" + P.cor : ""}"></i>`).join("")}</div><div class="small muted" style="margin-top:6px">${P.desc} Os conteúdos abaixo foram escolhidos para esse perfil.</div></div>
        <a class="btn primary" href="#/perfil">${pf.origem === "inferido" ? "▶ Descobrir meu perfil" : "↺ Refazer questionário"}</a></section>
      ${avisos.length ? `<h2 class="section" style="margin-bottom:14px">Avisos da sua carteira</h2><div class="vgrid">${avisos.map(cardFeed).join("")}</div>` : ""}
      <a class="card edu-atalho" href="#/aprender/cursos"><span class="edu-tipo-ic" style="background:#0e7c86">${window.EDU ? window.EDU.svg("planejamento", 22) : ""}</span><div style="flex:1;min-width:0"><b>Cursos da B3 Educação para você</b><span class="small muted">Pelo seu perfil e pelo que você tem na carteira</span></div><span class="btn sm primary">Ver cursos →</span></a>
      <h2 class="section" style="margin-bottom:14px">Conteúdos para o seu perfil</h2>
      ${conteudos.length ? `<div class="vgrid">${conteudos.map(cardFeed).join("")}</div>` : '<div class="card empty">Nenhum conteúdo agora.</div>'}
      ${salvos.length ? `<p class="small muted" style="margin-top:14px">★ ${salvos.length} item(ns) salvo(s) para ler depois.</p>` : ""}
      <section class="card section" style="display:flex;gap:16px;align-items:center;flex-wrap:wrap"><span class="trilha-ic" aria-hidden="true">${icoG(D_CAT["Começando"], 26)}</span><div style="flex:1;min-width:220px"><h2>Por que estes conteúdos?</h2><p class="muted" style="margin:4px 0 0">Usamos o seu perfil, o seu nível e o que você tem na carteira. Não é recomendação de investimento.${ocultosCount ? "" : " Toque em ✕ para ver menos de algo."}</p></div>${ocultosCount ? `<button class="btn" id="restaurarFeed">Mostrar ${ocultosCount} oculto(s)</button>` : ""}</section>`;
  }


  // ---------- Cursos B3 Educação: feed pelo perfil + pelo que a pessoa tem na carteira (js/edu-b3.js) ----------
  // card no mesmo formato do B3 Educação: thumb, nível | duração, título, descrição e botão Acessar (conteúdo original)
  const ICO_NIVEL = '<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><rect x="0" y="8" width="2.4" height="4" rx=".6" fill="currentColor"/><rect x="4.8" y="5" width="2.4" height="7" rx=".6" fill="currentColor" opacity=".35"/><rect x="9.6" y="1" width="2.4" height="11" rx=".6" fill="currentColor" opacity=".35"/></svg>';
  const ICO_TEMPO = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
  function cardEdu(c, rodape = "") {
    return `<article class="edu-b3card"><img class="edu-b3card-img" src="${c.img}" alt="" loading="lazy">
      <div class="edu-b3card-body"><div class="edu-b3card-flags"><span>${ICO_NIVEL}${U.esc(c.nivelNome)}</span>${c.dur ? `<i></i><span>${ICO_TEMPO}${U.esc(c.dur)}</span>` : ""}</div>
      <h3>${U.esc(c.titulo)}</h3><p>${U.esc(c.resumo)}</p>
      <a class="edu-b3card-btn" href="${c.url}" target="_blank" rel="noopener" data-edu="${c.id}">Acessar</a></div>${rodape}</article>`;
  }
  function cursosB3(id) {
    const E = window.EDU; if (!E) return '<div class="card empty">Catálogo da B3 Educação indisponível.</div>';
    const ver = U.store.get("edu:verComo", null), f = E.feed(id, ver), P = C.perfis[f.perfil];
    const seg = `<div class="seg" role="group" aria-label="Ver cursos para o perfil">${["con", "mod", "arr"].map((k) => `<button type="button" data-vercomo="${k}" aria-pressed="${k === f.perfil}">${E.PERFIL_NOME[k]}${k === f.perfilProprio ? " (seu)" : ""}</button>`).join("")}</div>`;
    return `<section class="card xp"><div class="lvl" aria-hidden="true" style="background:${P.cor};color:#fff">${E.svg("planejamento", 30)}</div><div style="flex:1;min-width:240px"><div class="small muted">Cursos gratuitos da B3 Educação</div><h2>Escolhidos para o perfil ${f.perfilNome}</h2><div class="small muted" style="margin-top:6px">Seu perfil: ${E.PERFIL_NOME[f.perfilProprio]}${f.origem === "inferido" ? " (estimado pela carteira)" : ""}</div></div>
        <div style="display:flex;flex-direction:column;gap:6px;align-items:flex-start"><span class="small muted">Ver como outro perfil:</span>${seg}</div></section>
      <h2 class="section" style="margin-bottom:14px">Para o seu perfil</h2>
      <div class="edu-grid">${f.destaques.map((c) => cardEdu(c)).join("")}</div>
      ${f.porTipo.length ? `<h2 class="section" style="margin-bottom:6px">Pelo que você tem na carteira</h2>
        ${f.porTipo.map((g) => `<div class="edu-tipo"><div class="edu-tipo-h"><span class="edu-tipo-ic" style="background:${E.cor(g.tipo)}">${E.svg(g.tipo, 22)}</span><div style="flex:1;min-width:0"><b>${U.esc(g.nome)}</b><span class="small muted">${U.num(g.pct, 1)}% da sua carteira</span><div class="edu-bar"><i style="width:${Math.max(3, g.pct)}%;background:${E.cor(g.tipo)}"></i></div></div><a class="btn sm" href="${g.url}" target="_blank" rel="noopener">Tudo sobre ${U.esc(g.nome.split(" (")[0])} ↗</a></div>
<div class="edu-grid">${g.cursos.map((c) => cardEdu(c)).join("")}</div></div>`).join("")}` : ""}
      ${f.proximos.length ? `<h2 class="section" style="margin-bottom:6px">Próximo passo para o perfil ${f.perfilNome}</h2><div class="edu-grid">${f.proximos.map((c) => cardEdu(c)).join("")}</div>` : ""}
      <section class="card section" style="display:flex;gap:16px;align-items:center;flex-wrap:wrap"><div style="flex:1;min-width:220px"><p class="muted" style="margin:0">Conteúdo do B3 Educação. Não é recomendação de investimento.</p></div><a class="btn" href="#/perfil">Refazer meu perfil</a><a class="btn primary" href="https://edu.b3.com.br/educacao-financeira/cursos" target="_blank" rel="noopener">Todos os cursos ↗</a></section>`;
  }

  // ---------- Trilha: aulas rápidas (com XP) ligadas aos cursos do B3 Educação ----------
  function cardAula(a, i, feitas) {
    const T = window.TRILHA, feita = feitas.has(a.id), mesmo = T.mesmo(a.id);
    return `<article class="edu-b3card trilha-aula${feita ? " feita" : ""}"><div class="trilha-thumb"><img class="edu-b3card-img" src="${T.capa(a)}" alt="" loading="lazy">${feita ? '<span class="trilha-ok">Concluída</span>' : ""}${mesmo ? '<span class="trilha-b3">Conteúdo B3 Educação</span>' : ""}</div>
      <div class="edu-b3card-body"><div class="edu-b3card-flags"><span>Aula ${i + 1}</span><i></i><span>${ICO_TEMPO}1 min</span><i></i><span>+${T.XP_AULA} XP</span></div>
      <h3>${U.esc(a.titulo)}</h3><p>${U.esc(T.resumo(a))}</p><button type="button" class="edu-b3card-btn" data-video="${a.id}">${feita ? "Rever aula" : "Assistir"}</button></div></article>`;
  }
  function trilha() {
    const T = window.TRILHA, E = window.EDU; if (!T || !E) return "";
    const N = T.nivel(), R = T.resumoTrilha(), feitas = VD.feitos(), conc = T.concluidos();
    const cursos = T.cursosDaTrilha().map((x) => { const c = Object.assign({}, x.curso, { nivelNome: E.NIVEL_NOME[x.curso.nivel] }), ok = conc.has(c.id);
      return cardEdu(c, `<div class="trilha-foot"><span>Ligado à aula <b>${U.esc(x.aula.titulo)}</b></span><button type="button" class="btn sm${ok ? " trilha-feito" : ""}" data-concluir="${c.id}" aria-pressed="${ok}">${ok ? "Concluído · +" + T.XP_CURSO + " XP" : "Marcar como concluído · +" + T.XP_CURSO + " XP"}</button></div>`); });
    return `<section class="card trilha-top">${T.selo(N.atual.n, 76)}<div class="trilha-info"><div class="small muted">Sua trilha de aprendizado</div><h2>Nível ${N.atual.n} · ${N.atual.nome}</h2><div class="trilha-bar"><i style="width:${N.pct}%"></i></div><div class="small muted">${N.xp} XP${N.prox ? ` · faltam ${N.falta} XP para ${N.prox.nome}` : " · nível máximo"}</div></div>
        <div class="trilha-stats"><div><b>${R.aulas}/${R.totAulas}</b><span>aulas rápidas</span></div><div><b>${R.cursos}/${R.totCursos}</b><span>cursos B3 concluídos</span></div></div>
        ${R.proxima ? `<button class="btn primary" data-video="${R.proxima.id}">${R.aulas ? "Continuar trilha" : "Começar trilha"}</button>` : ""}</section>
      <ol class="trilha-niveis" aria-label="Níveis da trilha">${T.NIVEIS.map((n) => `<li class="${N.atual.n >= n.n ? "on" : ""}${N.atual.n === n.n ? " atual" : ""}"><b>${n.n}</b><span>${n.nome}</span><small>${n.min} XP</small></li>`).join("")}</ol>
      <h2 class="section" style="margin-bottom:6px">Etapa 1 · Aulas rápidas</h2><p class="muted" style="margin:0 0 14px">Vídeos animados de 1 minuto com um teste no final. Cada teste certo vale ${T.XP_AULA} XP.</p>
      <div class="edu-grid">${VD.AULAS.map((a, i) => cardAula(a, i, feitas)).join("")}</div>
      <h2 class="section" style="margin-bottom:6px">Etapa 2 · Cursos completos do B3 Educação</h2><p class="muted" style="margin:0 0 14px">O curso gratuito ligado a cada aula. Ao concluir no B3 Educação, marque aqui e ganhe ${T.XP_CURSO} XP.</p>
      <div class="edu-grid">${cursos.join("")}</div>
      <h2 class="section" style="margin-bottom:6px">Glossário</h2><p class="muted" style="margin:0 0 14px">Toque num cartão para ver o significado.</p>
      <div class="grid g4">${GLOSSARIO.map(([t, e, d]) => `<button class="card gl" style="text-align:left;cursor:pointer;min-height:150px" aria-expanded="false"><div class="gl-ic" aria-hidden="true">${ico(e)}</div><b style="font-size:18px">${t}</b><p class="gl-d" style="margin:8px 0 0;color:var(--ink-2)" hidden>${d}</p><span class="gl-h small muted">Toque para ver ↓</span></button>`).join("")}</div>
      <section class="card section" style="display:flex;gap:16px;align-items:center;flex-wrap:wrap"><span class="trilha-ic" aria-hidden="true">${icoG(D_FMT.Curso, 26)}</span><div style="flex:1;min-width:220px"><h2>Quer ir mais fundo?</h2><p class="muted" style="margin:4px 0 0">Todos os cursos gratuitos do B3 Educação e as notícias do Bora Investir.</p></div><a class="btn" href="https://edu.b3.com.br/" target="_blank" rel="noopener">B3 Educação ↗</a><a class="btn" href="https://borainvestir.b3.com.br/" target="_blank" rel="noopener">Bora Investir ↗</a></section>`;
  }

  function comoUsar() {
    const T = window.TUTORIAIS || [], feitos = new Set(U.store.get("tutoriais:feitos", [])), n = T.filter((t) => feitos.has(t.id)).length, prox = T.find((t) => !feitos.has(t.id)) || T[0];
    const faq = window.FAQ_B3 || [];
    return `<section class="card xp"><div class="lvl" aria-hidden="true" style="background:linear-gradient(135deg,#0b56b8,#06377b)">${icoG(D_CAT["Começando"], 30)}</div><div style="flex:1;min-width:220px"><div class="small muted">Seu progresso</div><h2>${n} de ${T.length} tutoriais concluídos</h2><div class="bar" style="height:10px;margin-top:8px;max-width:420px"><i style="width:${(n / T.length) * 100}%;background:linear-gradient(90deg,#0b56b8,#5b9cff)"></i></div><div class="small muted" style="margin-top:6px">Cada tour mostra a tela de verdade, passo a passo · leva de 1 a 2 minutos</div></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn primary" data-tour="${prox.id}">▶ ${n ? "Continuar" : "Começar"}</button><a class="btn" href="#/boas-vindas">↺ Rever boas-vindas</a></div></section>
      <h2 class="section" style="margin-bottom:14px">Tours guiados</h2>
      <div class="vgrid">${T.map((t, i) => `<button class="vcard" data-tour="${t.id}"><div class="vthumb" style="background:${COR_CAT[t.cat] || COR_CAT["Começando"]}"><span class="vic" aria-hidden="true">${icoG(D_CAT[t.cat] || D_CAT["Começando"])}</span>${feitos.has(t.id) ? '<span class="chip ok done">✓ Concluído</span>' : ""}<span class="dur">~${Math.max(1, Math.round(t.passos.length * 0.3))} min · ${t.passos.length} passos</span><span class="play" aria-hidden="true">▶</span></div><div class="vbody"><span>Tour ${i + 1} · ${U.esc(t.cat)}</span><b>${U.esc(t.titulo)}</b></div></button>`).join("")}</div>
      <h2 class="section" style="margin-bottom:6px">Prefere ler?</h2><p class="muted" style="margin:0 0 14px">O mesmo passo a passo dos tours, em texto.</p>
      <section class="card faq">${T.map((t) => `<details><summary>${U.esc(t.titulo)}</summary><ol style="margin:10px 0 0;padding-left:20px">${t.passos.map((p) => `<li style="margin-bottom:6px"><b>${U.esc(p.titulo)}:</b> <span style="color:var(--ink-2)">${U.esc(p.texto)}</span></li>`).join("")}</ol></details>`).join("")}</section>
      ${faq.length ? `<h2 class="section" style="margin-bottom:14px">Perguntas frequentes</h2><section class="card faq">${faq.map(([q, a]) => `<details><summary>${U.esc(q)}</summary><p>${U.esc(a)}</p></details>`).join("")}</section>` : ""}
      <section class="card section" style="display:flex;gap:16px;align-items:center;flex-wrap:wrap"><span class="trilha-ic" aria-hidden="true">${icoG('<path d="M12 3l1.9 5.6 5.6 1.9-5.6 1.9L12 18l-1.9-5.6-5.6-1.9 5.6-1.9z"/>', 26)}</span><div style="flex:1;min-width:220px"><h2>Ainda com dúvida?</h2><p class="muted" style="margin:4px 0 0">Pergunte à assistente: ela responde e mostra na tela onde clicar.</p></div><button class="btn primary" data-ask="Como eu uso este site?">Perguntar à assistente</button></section>`;
  }

  V.aprender = {
    html(ctx) {
      const { params } = ctx, aba = params[0] || "";
      const abas = [["", "Trilha"], ["para-voce", "Para você"], ["cursos", "Cursos B3"], ["site", "Como usar o site"]];
      let corpo = "";
      if (!aba) {
        corpo = trilha();
      } else if (aba === "para-voce") corpo = paraVoce(ctx.id);
      else if (aba === "cursos") corpo = cursosB3(ctx.id);
      else if (aba === "site") corpo = comoUsar();
      return `<div class="page-head"><div><h1>Aprender</h1><p>Trilha com aulas rápidas e cursos do B3 Educação, conteúdos para o seu perfil e como usar o site</p></div></div>${V._sub("aprender", aba, abas)}${corpo}`;
    },
    after(ctx) {
      const { params } = ctx, aba = params[0] || "";
      document.querySelectorAll("[data-video]").forEach((b) => b.addEventListener("click", () => VD.abrir(b.dataset.video)));
      document.querySelectorAll("[data-concluir]").forEach((b) => b.addEventListener("click", () => { const ok = window.TRILHA.alternarCurso(b.dataset.concluir); U.toast(ok ? `Curso concluído: +${window.TRILHA.XP_CURSO} XP` : "Conclusão desmarcada"); ctx.rerender(); }));
      document.querySelectorAll(".gl").forEach((b) => b.addEventListener("click", () => { const d = b.querySelector(".gl-d"), o = d.hidden; d.hidden = !o; b.querySelector(".gl-h").hidden = o; b.setAttribute("aria-expanded", String(o)); }));
      if (aba === "para-voce") {
        V._bindFeed(ctx.rerender);
        const rest = document.getElementById("restaurarFeed"); if (rest) rest.addEventListener("click", () => { F.restaurar(ctx.id); ctx.rerender(); });
      }
      if (aba === "cursos") {
        document.querySelectorAll("[data-vercomo]").forEach((b) => b.addEventListener("click", () => { U.store.set("edu:verComo", b.dataset.vercomo === window.FEED.perfilDe(ctx.id).perfil ? null : b.dataset.vercomo); ctx.rerender(); }));
        document.querySelectorAll("[data-edu]").forEach((a) => a.addEventListener("click", () => window.EDU.marcarVisto(a.dataset.edu)));
      }
      if (aba === "site") document.querySelectorAll("[data-tour]").forEach((b) => b.addEventListener("click", () => window.TOUR.iniciar(b.dataset.tour)));
    },
  };
})(window.VIEWS);
