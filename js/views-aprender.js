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

  const GLOSSARIO = [
    ["CDI", "💯", "Taxa que os bancos usam entre si. É a régua da renda fixa: “rende 100% do CDI”."],
    ["Dividend yield", "🌳", "Quanto uma ação pagou de proventos em 12 meses, comparado ao preço dela."],
    ["Data-com", "📌", "Último dia para ter o ativo e garantir o direito ao provento."],
    ["Ibovespa", "🌡️", "O termômetro da bolsa: a média das ações mais negociadas."],
    ["Liquidez", "💧", "Facilidade de transformar o investimento em dinheiro sem perder valor."],
    ["Volatilidade", "🎢", "O quanto o preço sobe e desce. Mais volatilidade = mais emoção."],
    ["FII", "🏢", "Fundo imobiliário: você vira cotista de prédios, galpões ou shoppings e recebe aluguéis."],
    ["ETF", "🧺", "Um único ativo que já carrega uma cesta de ações. Diversificação com um clique."],
  ];


  // ---------- Padrão visual único do Aprender: cartão de progresso + grade de cartões coloridos ----------
  const COR_ESFERA = { edu: "linear-gradient(135deg,#0e7c86,#14b8a6)", bora: "linear-gradient(135deg,#6d28d9,#a855f7)", tesouro: "linear-gradient(135deg,#15803d,#22c55e)", ofertas: "linear-gradient(135deg,#c2410c,#f59e0b)", assembleias: "linear-gradient(135deg,#334155,#64748b)", area: "linear-gradient(135deg,#06377b,#0b56b8)" };
  const EMOJI_FMT = { Curso: "🎓", Artigo: "📰", Vídeo: "🎬", Podcast: "🎧", Guia: "📘", Simulador: "🧮", Serviço: "🛎️", Notícia: "🗞️", Recebimentos: "💰", Calendário: "📅", "Para refletir": "💭", Pendência: "⚠️", Assembleia: "🗳️", "Mercado hoje": "📈", "Ofertas públicas": "🚀" };
  const COR_CAT = { "Começando": "linear-gradient(135deg,#06377b,#0b56b8)", "Meus investimentos": "linear-gradient(135deg,#0e7c86,#14b8a6)", Mercado: "linear-gradient(135deg,#c2410c,#f59e0b)", Aprender: "linear-gradient(135deg,#6d28d9,#a855f7)", Conta: "linear-gradient(135deg,#334155,#64748b)", "Relatórios": "linear-gradient(135deg,#15803d,#22c55e)" };
  const EMOJI_PERFIL = { con: "🛡️", mod: "⚖️", arr: "🚀" };

  function cardFeed(f) {
    const es = C.esferas[f.esfera] || C.esferas.area, alvo = f.externo ? ' target="_blank" rel="noopener"' : "";
    return `<article class="vcard fcard"><a class="vhit" href="${f.url}"${alvo}><div class="vthumb" style="background:${COR_ESFERA[f.esfera] || COR_ESFERA.area}"><span aria-hidden="true">${EMOJI_FMT[f.formato] || "✨"}</span><span class="dur">${U.esc(f.formato)}${f.dur && f.dur !== "—" ? " · " + U.esc(f.dur) : ""}</span>${f.salvo ? '<span class="chip blue done">★ Salvo</span>' : ""}<span class="play" aria-hidden="true">${f.externo ? "↗" : "→"}</span></div>
      <div class="vbody"><span>${U.esc(es.nome)}</span><b>${U.esc(f.titulo)}</b>${f.motivos && f.motivos[0] ? `<em class="why1">Por quê: ${U.esc(f.motivos[0])}</em>` : ""}</div></a>
      <div class="vacts"><button type="button" class="btn sm ghost" data-save="${f.id}" aria-pressed="${!!f.salvo}">${f.salvo ? "★ Salvo" : "☆ Salvar"}</button><button type="button" class="btn sm ghost" data-hide="${f.id}" title="Não tenho interesse">✕ Ocultar</button></div></article>`;
  }

  function paraVoce(id) {
    const { perfil: pf, itens, ocultosCount } = F.montar(id), P = C.perfis[pf.perfil], nv = { con: 1, mod: 2, arr: 3 }[pf.perfil];
    const avisos = itens.filter((i) => i.grupo !== "aprender"), conteudos = itens.filter((i) => i.grupo === "aprender"), salvos = itens.filter((i) => i.salvo);
    return `<section class="card xp"><div class="lvl" aria-hidden="true" style="background:${P.cor}">${EMOJI_PERFIL[pf.perfil]}</div><div style="flex:1;min-width:220px"><div class="small muted">Seu perfil${pf.origem === "inferido" ? " · estimado pela sua carteira" : ""}</div><h2>${P.nome}${pf.nivel ? " · " + C.niveis[pf.nivel] : ""}</h2>
        <div class="segbar" aria-hidden="true">${[1, 2, 3].map((n) => `<i class="${n <= nv ? "on" : ""}" style="${n <= nv ? "background:" + P.cor : ""}"></i>`).join("")}</div><div class="small muted" style="margin-top:6px">${P.desc} Os conteúdos abaixo foram escolhidos para esse perfil.</div></div>
        <a class="btn primary" href="#/perfil">${pf.origem === "inferido" ? "▶ Descobrir meu perfil" : "↺ Refazer questionário"}</a></section>
      ${avisos.length ? `<h2 class="section" style="margin-bottom:14px">Avisos da sua carteira</h2><div class="vgrid">${avisos.map(cardFeed).join("")}</div>` : ""}
      <a class="card edu-atalho" href="#/aprender/cursos"><span class="edu-tipo-ic" style="background:#0e7c86">${window.EDU ? window.EDU.svg("planejamento", 22) : ""}</span><div style="flex:1;min-width:0"><b>Cursos da B3 Educação para você</b><span class="small muted">Pelo seu perfil e pelo que você tem na carteira</span></div><span class="btn sm primary">Ver cursos →</span></a>
      <h2 class="section" style="margin-bottom:14px">Conteúdos para o seu perfil</h2>
      ${conteudos.length ? `<div class="vgrid">${conteudos.map(cardFeed).join("")}</div>` : '<div class="card empty">Nenhum conteúdo agora.</div>'}
      ${salvos.length ? `<p class="small muted" style="margin-top:14px">★ ${salvos.length} item(ns) salvo(s) para ler depois.</p>` : ""}
      <section class="card section" style="display:flex;gap:16px;align-items:center;flex-wrap:wrap"><span style="font-size:34px" aria-hidden="true">🧭</span><div style="flex:1;min-width:220px"><h2>Por que estes conteúdos?</h2><p class="muted" style="margin:4px 0 0">Usamos o seu perfil, o seu nível e o que você tem na carteira. Não é recomendação de investimento.${ocultosCount ? "" : " Toque em ✕ para ver menos de algo."}</p></div>${ocultosCount ? `<button class="btn" id="restaurarFeed">Mostrar ${ocultosCount} oculto(s)</button>` : ""}</section>`;
  }


  // ---------- Cursos B3 Educação: feed pelo perfil + pelo que a pessoa tem na carteira (js/edu-b3.js) ----------
  function cardEdu(c, tipo) {
    const t = tipo || c.tipos[0], k = window.EDU;
    return `<a class="vcard fcard edu-card" href="${c.url}" target="_blank" rel="noopener" data-edu="${c.id}"><div class="vthumb" style="background:linear-gradient(135deg,${k.cor(t)},${k.cor(t)}cc)"><span class="edu-ic">${k.svg(t, 40)}</span><span class="dur">${U.esc(c.formato)} · ${c.nivelNome}${c.dur ? " · " + U.esc(c.dur) : ""}</span>${c.visto ? '<span class="chip ok done">Aberto</span>' : ""}<span class="play" aria-hidden="true">↗</span></div>
      <div class="vbody"><span>B3 Educação · gratuito</span><b>${U.esc(c.titulo)}</b><p class="edu-res">${U.esc(c.resumo)}</p>${c.motivos[0] ? `<em class="why1">Por quê: ${U.esc(c.motivos[0])}</em>` : ""}</div></a>`;
  }
  function cursosB3(id) {
    const E = window.EDU; if (!E) return '<div class="card empty">Catálogo da B3 Educação indisponível.</div>';
    const ver = U.store.get("edu:verComo", null), f = E.feed(id, ver), P = C.perfis[f.perfil];
    const seg = `<div class="seg" role="group" aria-label="Ver cursos para o perfil">${["con", "mod", "arr"].map((k) => `<button type="button" data-vercomo="${k}" aria-pressed="${k === f.perfil}">${E.PERFIL_NOME[k]}${k === f.perfilProprio ? " (seu)" : ""}</button>`).join("")}</div>`;
    return `<section class="card xp"><div class="lvl" aria-hidden="true" style="background:${P.cor};color:#fff">${E.svg("planejamento", 30)}</div><div style="flex:1;min-width:240px"><div class="small muted">Cursos gratuitos da B3 Educação</div><h2>Escolhidos para o perfil ${f.perfilNome}</h2><div class="small muted" style="margin-top:6px">Usamos o seu perfil${f.origem === "inferido" ? " (estimado pela carteira)" : ""} e os tipos de investimento que você tem. ${E.CURSOS.length} cursos para investidores no catálogo.</div></div>
        <div style="display:flex;flex-direction:column;gap:6px;align-items:flex-start"><span class="small muted">Ver como outro perfil:</span>${seg}</div></section>
      <h2 class="section" style="margin-bottom:14px">Para o seu perfil</h2>
      <div class="vgrid">${f.destaques.map((c) => cardEdu(c)).join("")}</div>
      ${f.porTipo.length ? `<h2 class="section" style="margin-bottom:6px">Pelo que você tem na carteira</h2><p class="muted" style="margin:0 0 14px">Cursos sobre cada tipo de investimento seu, do maior para o menor.</p>
        ${f.porTipo.map((g) => `<div class="edu-tipo"><div class="edu-tipo-h"><span class="edu-tipo-ic" style="background:${E.cor(g.tipo)}">${E.svg(g.tipo, 22)}</span><div style="flex:1;min-width:0"><b>${U.esc(g.nome)}</b><span class="small muted">${U.num(g.pct, 1)}% da sua carteira</span><div class="edu-bar"><i style="width:${Math.max(3, g.pct)}%;background:${E.cor(g.tipo)}"></i></div></div><a class="btn sm" href="${g.url}" target="_blank" rel="noopener">Tudo sobre ${U.esc(g.nome.split(" (")[0])} ↗</a></div>
          ${g.foraDoPerfil ? `<p class="small edu-aviso">Este investimento costuma combinar com perfis mais arrojados. Os cursos abaixo ajudam a entender os riscos.</p>` : ""}<div class="vgrid">${g.cursos.map((c) => cardEdu(c, g.tipo)).join("")}</div></div>`).join("")}` : ""}
      ${f.proximos.length ? `<h2 class="section" style="margin-bottom:6px">Próximo passo para o perfil ${f.perfilNome}</h2><p class="muted" style="margin:0 0 14px">Tipos de investimento que combinam com o perfil e ainda não estão na sua carteira. Para conhecer, não é recomendação.</p><div class="vgrid">${f.proximos.map((c) => cardEdu(c)).join("")}</div>` : ""}
      <section class="card section" style="display:flex;gap:16px;align-items:center;flex-wrap:wrap"><div style="flex:1;min-width:220px"><h2>Por que estes cursos?</h2><p class="muted" style="margin:4px 0 0">Cruzamos o seu perfil de investidor com o que você tem na carteira. Os cursos abrem no site oficial da B3 Educação e são gratuitos. Isto não é recomendação de investimento.</p></div><a class="btn" href="#/perfil">Refazer meu perfil</a><a class="btn primary" href="https://edu.b3.com.br/educacao-financeira/cursos" target="_blank" rel="noopener">Todos os cursos ↗</a></section>`;
  }

  function comoUsar() {
    const T = window.TUTORIAIS || [], feitos = new Set(U.store.get("tutoriais:feitos", [])), n = T.filter((t) => feitos.has(t.id)).length, prox = T.find((t) => !feitos.has(t.id)) || T[0];
    const faq = window.FAQ_B3 || [];
    return `<section class="card xp"><div class="lvl" aria-hidden="true" style="background:linear-gradient(135deg,#0b56b8,#06377b)">🧭</div><div style="flex:1;min-width:220px"><div class="small muted">Seu progresso</div><h2>${n} de ${T.length} tutoriais concluídos</h2><div class="bar" style="height:10px;margin-top:8px;max-width:420px"><i style="width:${(n / T.length) * 100}%;background:linear-gradient(90deg,#0b56b8,#5b9cff)"></i></div><div class="small muted" style="margin-top:6px">Cada tour mostra a tela de verdade, passo a passo · leva de 1 a 2 minutos</div></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn primary" data-tour="${prox.id}">▶ ${n ? "Continuar" : "Começar"}</button><a class="btn" href="#/boas-vindas">↺ Rever boas-vindas</a></div></section>
      <h2 class="section" style="margin-bottom:14px">Tours guiados</h2>
      <div class="vgrid">${T.map((t, i) => `<button class="vcard" data-tour="${t.id}"><div class="vthumb" style="background:${COR_CAT[t.cat] || COR_CAT["Começando"]}"><span aria-hidden="true">${t.ic}</span>${feitos.has(t.id) ? '<span class="chip ok done">✓ Concluído</span>' : ""}<span class="dur">~${Math.max(1, Math.round(t.passos.length * 0.3))} min · ${t.passos.length} passos</span><span class="play" aria-hidden="true">▶</span></div><div class="vbody"><span>Tour ${i + 1} · ${U.esc(t.cat)}</span><b>${U.esc(t.titulo)}</b></div></button>`).join("")}</div>
      <h2 class="section" style="margin-bottom:6px">Prefere ler?</h2><p class="muted" style="margin:0 0 14px">O mesmo passo a passo dos tours, em texto.</p>
      <section class="card faq">${T.map((t) => `<details><summary>${t.ic} ${U.esc(t.titulo)}</summary><ol style="margin:10px 0 0;padding-left:20px">${t.passos.map((p) => `<li style="margin-bottom:6px"><b>${U.esc(p.titulo)}:</b> <span style="color:var(--ink-2)">${U.esc(p.texto)}</span></li>`).join("")}</ol></details>`).join("")}</section>
      ${faq.length ? `<h2 class="section" style="margin-bottom:14px">Perguntas frequentes</h2><section class="card faq">${faq.map(([q, a]) => `<details><summary>${U.esc(q)}</summary><p>${U.esc(a)}</p></details>`).join("")}</section>` : ""}
      <section class="card section" style="display:flex;gap:16px;align-items:center;flex-wrap:wrap"><span style="font-size:34px" aria-hidden="true">✦</span><div style="flex:1;min-width:220px"><h2>Ainda com dúvida?</h2><p class="muted" style="margin:4px 0 0">Pergunte à assistente: ela responde e mostra na tela onde clicar.</p></div><button class="btn primary" data-ask="Como eu uso este site?">✦ Perguntar à IA</button></section>`;
  }

  V.aprender = {
    html(ctx) {
      const { params } = ctx, aba = params[0] || "";
      const abas = [["", "🎬 Começando"], ["para-voce", "✨ Para você"], ["cursos", "🎓 Cursos B3"], ["site", "❓ Como usar o site"]];
      let corpo = "";
      if (!aba) {
        const f = VD.feitos(), n = f.size, tot = VD.AULAS.length, nivel = n >= tot ? "Mestre" : n >= 5 ? "Investidor curioso" : n >= 2 ? "Aprendiz" : "Iniciante";
        corpo = `<section class="card xp"><div class="lvl" aria-hidden="true">${n >= tot ? "🏆" : n >= 5 ? "🚀" : n >= 2 ? "🌱" : "🐣"}</div><div style="flex:1;min-width:220px"><div class="small muted">Seu nível</div><h2>${nivel} · ${VD.xp()} XP</h2><div class="bar" style="height:10px;margin-top:8px;max-width:420px"><i style="width:${(n / tot) * 100}%;background:linear-gradient(90deg,#f59e0b,#ffcf4d)"></i></div><div class="small muted" style="margin-top:6px">${n} de ${tot} vídeos concluídos · cada vídeo tem ~1 minuto e termina com um quiz</div></div>
          ${n < tot ? `<button class="btn primary" data-video="${(VD.AULAS.find((a) => !f.has(a.id)) || VD.AULAS[0]).id}">▶ ${n ? "Continuar" : "Começar"}</button>` : ""}</section>
          <h2 class="section" style="margin-bottom:14px">Vídeos rápidos para quem está começando</h2>
          <div class="vgrid">${VD.AULAS.map((a, i) => `<button class="vcard" data-video="${a.id}"><div class="vthumb" style="background:${a.cor}"><span aria-hidden="true">${a.emoji}</span>${f.has(a.id) ? '<span class="chip ok done">✓ Assistido</span>' : ""}<span class="dur">${a.dur}</span><span class="play" aria-hidden="true">▶</span></div><div class="vbody"><span>Aula ${i + 1}</span><b>${U.esc(a.titulo)}</b></div></button>`).join("")}</div>
          <h2 class="section" style="margin-bottom:6px">Glossário em 1 clique</h2><p class="muted" style="margin:0 0 14px">Toque num cartão para ver o significado.</p>
          <div class="grid g4">${GLOSSARIO.map(([t, e, d]) => `<button class="card gl" style="text-align:left;cursor:pointer;min-height:150px" aria-expanded="false"><div style="font-size:30px" aria-hidden="true">${e}</div><b style="font-size:18px">${t}</b><p class="gl-d" style="margin:8px 0 0;color:var(--ink-2)" hidden>${d}</p><span class="gl-h small muted">Toque para ver ↓</span></button>`).join("")}</div>
          <section class="card section" style="display:flex;gap:16px;align-items:center;flex-wrap:wrap"><span style="font-size:34px" aria-hidden="true">🎓</span><div style="flex:1;min-width:220px"><h2>Quer ir mais fundo?</h2><p class="muted" style="margin:4px 0 0">Cursos completos e gratuitos na B3 Educação e notícias diárias no Bora Investir.</p></div><a class="btn" href="https://edu.b3.com.br/" target="_blank" rel="noopener">B3 Educação ↗</a><a class="btn" href="https://borainvestir.b3.com.br/" target="_blank" rel="noopener">Bora Investir ↗</a></section>`;
      } else if (aba === "para-voce") corpo = paraVoce(ctx.id);
      else if (aba === "cursos") corpo = cursosB3(ctx.id);
      else if (aba === "site") corpo = comoUsar();
      return `<div class="page-head"><div><h1>Aprender</h1><p>Do zero ao confiante: vídeos curtos, conteúdos para o seu perfil e como usar o site</p></div></div>${V._sub("aprender", aba, abas)}${corpo}`;
    },
    after(ctx) {
      const { params } = ctx, aba = params[0] || "";
      document.querySelectorAll("[data-video]").forEach((b) => b.addEventListener("click", () => VD.abrir(b.dataset.video)));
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
