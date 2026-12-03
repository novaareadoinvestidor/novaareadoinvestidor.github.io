/* Relatórios → "Seu IR": painel do Imposto de Renda (imposto do mês, declaração em cartões, pendências,
 * calendário fiscal e ponte para o ReVar) e "Seu ano na bolsa" (retrospectiva do ano).
 * Tudo é PRÉVIA SIMULADA com os dados de teste: o cálculo oficial é o da Receita (ReVar / programa do IRPF).
 * Referências de design: mural de inspiração (Grana, TurboTax, Wealthsimple, Taxfix, Koinly, Sharesight, Year in Monzo).
 */
(function (V) {
  const U = window.U, M = window.MERCADO, C = window.CATALOGO, K = window.CONSOL, RT = window.RENT;
  const MES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  const ANO = +M.BASE.slice(0, 4), MES_ATUAL = M.BASE.slice(0, 7);
  const nomeMes = (k) => MES[+k.slice(5, 7) - 1];
  const LIMITE_ISENCAO = 20000;

  // último dia útil (seg–sex) de um mês "AAAA-MM" — feriados não entram nesta prévia
  function ultimoDiaUtil(k) {
    const [y, m] = k.split("-").map(Number), d = new Date(Date.UTC(y, m, 0, 12));
    while (d.getUTCDay() === 0 || d.getUTCDay() === 6) d.setUTCDate(d.getUTCDate() - 1);
    return d.toISOString().slice(0, 10);
  }
  const mesSeguinte = (k) => { const [y, m] = k.split("-").map(Number); return m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, "0")}`; };

  // ---------- Apuração mensal simplificada (renda variável) ----------
  // Ações: lucro isento se as vendas de ações do mês somam até R$ 20 mil; senão 15%. FIIs: 20% sobre o lucro, sem isenção.
  // Prejuízos ficam guardados para abater lucros dos meses seguintes. Imposto abaixo de R$ 10 soma no mês seguinte.
  function apuracao(id, r) {
    const meses = {};
    r.inv.mov.forEach(([d, , tk, op, , q, p, v]) => {
      if (op !== "Venda" || !M.cotacoes[tk]) return;
      const tipo = (C.ativos[tk] || {}).tipo, pm = RT.posicao(id, { tipo: "b3", cod: tk, preco: p, q }).pm, ganho = (p - pm) * q;
      const o = (meses[d.slice(0, 7)] = meses[d.slice(0, 7)] || { vendasAcoes: 0, ganhoComum: 0, ganhoFII: 0, vendas: [] });
      if (tipo === "acao") o.vendasAcoes += v;
      if (tipo === "fii") o.ganhoFII += ganho; else o.ganhoComum += ganho;
      o.vendas.push({ d, tk, q, p, v, pm, ganho, tipo });
    });
    let prejC = 0, prejF = 0, acumulado = 0;
    const lista = Object.keys(meses).sort().map((k) => {
      const o = meses[k], isento = o.vendasAcoes <= LIMITE_ISENCAO && o.ganhoComum > 0;
      let baseC = isento ? 0 : o.ganhoComum, impC = 0, impF = 0;
      if (baseC < 0) prejC -= baseC; else { const usa = Math.min(prejC, baseC); prejC -= usa; impC = (baseC - usa) * 0.15; }
      if (o.ganhoFII < 0) prejF -= o.ganhoFII; else { const usa = Math.min(prejF, o.ganhoFII); prejF -= usa; impF = (o.ganhoFII - usa) * 0.2; }
      let imp = impC + impF + acumulado, darf = imp >= 10;
      acumulado = darf ? 0 : imp;
      return Object.assign({ mes: k, isento, imp: darf ? imp : 0, acumulou: !darf && imp > 0 ? imp : 0, venc: ultimoDiaUtil(mesSeguinte(k)) }, o);
    });
    return { lista, prejC, prejF };
  }

  // ---------- Fichas da declaração (IRPF do ano seguinte, ano-calendário = ANO) ----------
  const grupoCodigo = (x) => {
    if (x.tipo === "cripto") return ["07", "—", "Fundos (ETF de Criptomoedas): confira o código no programa"];
    if (x.classe === "Tesouro Direto") return ["04", "02", "Títulos públicos e privados sujeitos à tributação"];
    if (x.tipo === "rf") return /LCI|LCA/.test(x.nome) ? ["04", "03", "Títulos isentos de tributação"] : ["04", "02", "Títulos públicos e privados sujeitos à tributação"];
    if (x.sub === "Acoes") return ["03", "01", "Ações (inclusive as listadas em bolsa)"];
    if (x.sub === "FII") return ["07", "03", "Fundo de Investimento Imobiliário (FII)"];
    return ["07", "—", "Fundos (ETF): confira o código no programa"];
  };
  function fichas(id, r, ap) {
    const its = K.itens(id), pagos = r.prov.filter((p) => p.recebido && p.data.startsWith(String(ANO)));
    const porAtivo = (f) => { const o = {}; pagos.filter(f).forEach((p) => (o[p.tk] = (o[p.tk] || 0) + p.valor)); return Object.entries(o).sort((a, b) => b[1] - a[1]); };
    const bens = its.map((x) => {
      const [g, c, gn] = grupoCodigo(x);
      let custo = x.valor, txt;
      if (x.tipo === "rf") txt = `${x.nome} na ${x.instTxt || x.corretora}. Valor aplicado conforme informe da instituição.`;
      else { const pm = RT.posicao(id, x).pm; custo = pm * x.q; txt = `${U.qtd(x.q)} ${x.sub === "Acoes" ? "ações" : "cotas"} de ${x.cod} (${x.nome}), custodiadas na B3 via ${x.corretora}. Preço médio de R$ ${U.num(pm, 2)}.`; }
      return { cod: x.tipo === "rf" ? x.nome : x.cod, g, c, gn, txt, custo };
    });
    const div = porAtivo((p) => p.tp === "Dividendo"), rend = porAtivo((p) => p.tp === "Rendimento"), jcp = porAtivo((p) => p.tp === "JCP");
    const soma = (l) => l.reduce((a, x) => a + x[1], 0);
    return [
      { k: "bens", t: "Bens e Direitos", d: "O que você tinha em 31 de dezembro, pelo valor que pagou (não pelo valor de mercado).", auto: true, total: bens.reduce((a, b) => a + b.custo, 0), n: bens.length, linhas: bens.map((b) => ({ titulo: b.cod, sub: `Grupo ${b.g} · Código ${b.c} · ${b.gn}`, campos: [["Discriminação", b.txt], ["Situação em 31/12/" + ANO + " (R$)", U.num(b.custo, 2)]] })) },
      { k: "isentos", t: "Rendimentos Isentos e Não Tributáveis", d: "Dividendos de ações e rendimentos de FIIs: entram na declaração, mas não pagam imposto.", auto: true, total: soma(div) + soma(rend), n: div.length + rend.length, linhas: div.map(([tk, v]) => ({ titulo: tk, sub: "Lucros e dividendos recebidos", campos: [["Valor (R$)", U.num(v, 2)]] })).concat(rend.map(([tk, v]) => ({ titulo: tk, sub: "Rendimentos de FII", campos: [["Valor (R$)", U.num(v, 2)]] }))) },
      { k: "exclusiva", t: "Rendimentos Sujeitos à Tributação Exclusiva", d: "Juros sobre capital próprio (JCP): o imposto já foi descontado na fonte.", auto: true, total: soma(jcp), n: jcp.length, vazio: `Nenhum JCP recebido em ${ANO}. Nada a declarar nesta ficha.`, linhas: jcp.map(([tk, v]) => ({ titulo: tk, sub: "Juros sobre capital próprio", campos: [["Valor (R$)", U.num(v, 2)]] })) },
      { k: "rv", t: "Renda Variável", d: "Resultado das vendas de ações, ETFs e FIIs, mês a mês, e o imposto pago em DARF.", auto: false, total: ap.lista.reduce((a, m) => a + m.imp, 0), n: ap.lista.length, linhas: ap.lista.map((m) => ({ titulo: `${nomeMes(m.mes)} de ${m.mes.slice(0, 4)}`, sub: m.isento ? "Vendas de ações até R$ 20 mil: lucro isento" : m.imp ? `DARF de R$ ${U.num(m.imp, 2)}` : "Sem imposto a pagar", campos: [["Operações comuns (R$)", U.num(m.isento ? 0 : m.ganhoComum, 2)], ["FIIs (R$)", U.num(m.ganhoFII, 2)], ["Imposto pago (R$)", U.num(m.imp, 2)]] })) },
      { k: "rf", t: "Informe da renda fixa", d: "LCI, LCA e debêntures vêm no informe de rendimentos da instituição, que sai até o fim de fevereiro.", auto: false, total: its.filter((x) => x.tipo === "rf").reduce((a, x) => a + x.valor, 0), n: its.filter((x) => x.tipo === "rf").length, espera: true, linhas: its.filter((x) => x.tipo === "rf").map((x) => ({ titulo: x.nome, sub: x.instTxt || x.corretora, campos: [["Saldo atual (R$)", U.num(x.valor, 2)]] })) },
    ];
  }
  const conferidas = () => U.store.get("ir:ok", { bens: true, isentos: true });

  // ---------- pequenos blocos ----------
  const copiar = (txt) => `<button type="button" class="ir-copy" data-copy="${U.esc(txt)}" aria-label="Copiar">Copiar</button>`;
  const anel = (pct) => `<svg class="ir-anel" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="18" /><circle cx="22" cy="22" r="18" style="stroke-dasharray:${(pct * 113.1).toFixed(1)} 113.1" /></svg>`;

  V._ir = {
    html(ctx) {
      const { id, r } = ctx, ap = apuracao(id, r), fs = fichas(id, r, ap), ok = conferidas();
      const nOk = fs.filter((f) => ok[f.k]).length, pct = nOk / fs.length;
      const vendasMes = r.inv.mov.filter((m) => m[3] === "Venda" && m[0].startsWith(MES_ATUAL) && (C.ativos[m[2]] || {}).tipo === "acao").reduce((a, m) => a + m[7], 0);
      const mesAp = ap.lista.find((m) => m.mes === MES_ATUAL), impMes = mesAp ? mesAp.imp : 0;
      const pagos = U.store.get("ir:darfPagos", ap.lista.filter((m) => m.imp > 0).slice(0, -1).map((m) => m.mes));
      const abertos = ap.lista.filter((m) => m.imp > 0 && !pagos.includes(m.mes));
      const prox = mesSeguinte(MES_ATUAL);

      // 1. topo: três cartões
      const topo = `<section class="ir-topo">
        <div class="ir-card ir-mes"><span class="ir-lbl">Imposto de ${nomeMes(MES_ATUAL)}</span><b class="ir-num">${U.brl(impMes)}</b>
          <p>${vendasMes ? `Você vendeu ${U.brl(vendasMes)} em ações este mês.` : `Nenhuma venda de ações em ${nomeMes(MES_ATUAL)}. Nada a pagar.`}</p>
          <div class="ir-isen"><div class="ir-isen-bar"><i style="width:${Math.min(100, (vendasMes / LIMITE_ISENCAO) * 100)}%"></i></div><span>${U.brl(vendasMes)} de ${U.brl(LIMITE_ISENCAO)} isentos em vendas de ações</span></div></div>
        <div class="ir-card ir-decl">${anel(pct)}<div><span class="ir-lbl">Declaração ${ANO + 1}</span><b class="ir-num">${nOk} de ${fs.length}</b><p>fichas conferidas${nOk === fs.length ? " · tudo pronto!" : ""}</p></div></div>
        <div class="ir-card ir-prazo"><span class="ir-lbl">Próximo prazo</span><b class="ir-num">${U.data(ultimoDiaUtil(prox)).slice(0, 5)}</b><p>DARF de ${nomeMes(MES_ATUAL)} (${impMes ? "a pagar" : "sem valor a pagar"}). Depois, o informe de rendimentos chega em fevereiro.</p></div>
      </section>`;

      // 2. pendências
      const pend = abertos.map((m) => ({ t: `DARF de ${nomeMes(m.mes)} de ${m.mes.slice(0, 4)}: ${U.brl(m.imp)}`, s: `Venceu em ${U.data(m.venc)}. Pagar com atraso tem multa e juros.`, b: "Marcar como pago", a: `data-pagar="${m.mes}"`, tom: "alerta" }))
        .concat(fs.filter((f) => !ok[f.k]).map((f) => ({ t: `Conferir a ficha ${f.t}`, s: f.espera ? "Depende do informe da instituição, que sai em fevereiro." : "Revise os valores e marque como conferida.", b: "Ir para a ficha", a: `data-ir-ir="${f.k}"`, tom: f.espera ? "espera" : "" })));
      const pendHtml = `<section class="card section ir-pend"><div class="card-h"><div><h2>Pendências</h2><div class="sub">${pend.length ? `${pend.length} ${pend.length === 1 ? "coisa" : "coisas"} para resolver antes da declaração` : "Nada pendente. Ótimo!"}</div></div></div>
        ${pend.map((p) => `<div class="ir-pend-item ${p.tom}"><i></i><div><b>${p.t}</b><span>${p.s}</span></div><button type="button" class="btn sm" ${p.a}>${p.b}</button></div>`).join("")}</section>`;

      // 3. declaração em cartões
      const decl = `<section class="section"><div class="ir-sec-h"><h2>Sua declaração ${ANO + 1}, ficha por ficha</h2><p>Copie cada valor e cole no programa da Receita. Os códigos são os mais comuns: confira sempre no programa.</p></div>
        <div class="ir-fichas">${fs.map((f) => `<article class="card ir-ficha${ok[f.k] ? " ok" : ""}" id="ficha-${f.k}">
          <header><span class="ir-st">${ok[f.k] ? "Conferida" : f.espera ? "Aguardando informe" : "A conferir"}</span><h3>${f.t}</h3><p>${f.d}</p><b class="ir-tot">${U.brl(f.total)}</b><span class="small muted">${f.n} ${f.n === 1 ? "item" : "itens"}</span></header>
          <details><summary>${f.n ? `Ver ${f.n === 1 ? "o item" : `os ${f.n} itens`} para copiar` : "Detalhes"}</summary>${f.linhas.length ? f.linhas.map((l) => `<div class="ir-linha"><b>${U.esc(l.titulo)}</b><span class="small muted">${U.esc(l.sub)}</span>${l.campos.map(([n, v]) => `<div class="ir-campo"><span>${n}</span><code>${U.esc(v)}</code>${copiar(v)}</div>`).join("")}</div>`).join("") : `<p class="small muted">${f.vazio || "Nada a declarar."}</p>`}</details>
          <button type="button" class="btn ${ok[f.k] ? "" : "primary"} ir-ok" data-ficha="${f.k}">${ok[f.k] ? "✓ Conferida (desfazer)" : "Marcar como conferida"}</button></article>`).join("")}</div></section>`;

      // 4. calendário fiscal
      const evs = [
        [ultimoDiaUtil(prox), `DARF de ${nomeMes(MES_ATUAL)}`, impMes ? U.brl(impMes) : "nada a pagar"],
        [ultimoDiaUtil(mesSeguinte(prox)), `DARF de ${nomeMes(prox)}`, "se houver lucro em vendas"],
        ["fev", "Informes de rendimentos", "bancos e corretoras publicam até o fim de fevereiro"],
        ["mar", "Começa a entrega da declaração", "previsto para março (a data oficial sai no início do ano)"],
        ["mai", "Fim do prazo da declaração", "previsto para o fim de maio"],
      ];
      const cal = `<section class="card section"><div class="card-h"><div><h2>Calendário do IR</h2><div class="sub">De hoje até o fim do prazo da declaração</div></div></div>
        <ol class="ir-cal"><li class="hoje"><b>${U.data(M.BASE).slice(0, 5)}</b><span>Hoje</span></li>${evs.map(([d, t, s]) => `<li><b>${/^\d{4}-/.test(d) ? U.data(d).slice(0, 5) : d[0].toUpperCase() + d.slice(1) + "/" + String(ANO + 1).slice(2)}</b><span>${t}</span><small>${s}</small></li>`).join("")}</ol></section>`;

      // 5. ponte para o ReVar + "Seu ano na bolsa"
      const ponte = `<section class="grid g2 section">
        <a class="card ir-ponte" href="https://www.gov.br/pt-br/servicos/apurar-imposto-sobre-renda-variavel" target="_blank" rel="noopener"><b>Calcular com a Receita (ReVar)</b><span>A calculadora oficial e gratuita da Receita Federal com a B3. Usa as mesmas operações e gera o DARF com Pix. ↗</span></a>
        <a class="card ir-ponte ano" href="#/relatorios/ano"><b>Seu ano na bolsa ${ANO}</b><span>A retrospectiva do seu ano: proventos, vendas e o que ficou isento. →</span></a></section>
        <p class="small muted" style="margin-top:12px">Prévia simulada com dados de teste. O cálculo e a declaração oficiais são feitos no ReVar e no programa da Receita; a responsabilidade pela declaração é do investidor.</p>`;

      return `<div class="ir-cel" id="irCel" hidden><b>Declaração pronta!</b><span>Todas as fichas foram conferidas.</span></div>${topo}${pendHtml}${decl}${cal}${ponte}`;
    },
    after(ctx) {
      const { id, r } = ctx, ap = apuracao(id, r);
      document.querySelectorAll("[data-copy]").forEach((b) => b.addEventListener("click", async () => {
        try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = "Copiado ✓"; } catch (e) { b.textContent = "Selecione e copie"; }
        setTimeout(() => (b.textContent = "Copiar"), 1600);
      }));
      document.querySelectorAll("[data-ficha]").forEach((b) => b.addEventListener("click", () => {
        const ok = conferidas(), k = b.dataset.ficha; ok[k] = !ok[k]; U.store.set("ir:ok", ok);
        const todas = fichas(id, r, ap).every((f) => ok[f.k]);
        if (todas) U.store.set("ir:festa", true);
        window.APP.render();
      }));
      document.querySelectorAll("[data-ir-ir]").forEach((b) => b.addEventListener("click", () => { const el = document.getElementById("ficha-" + b.dataset.irIr); if (el) { el.scrollIntoView({ behavior: "smooth", block: "center" }); el.classList.add("pisca"); setTimeout(() => el.classList.remove("pisca"), 1600); } }));
      document.querySelectorAll("[data-pagar]").forEach((b) => b.addEventListener("click", () => {
        const pagos = U.store.get("ir:darfPagos", ap.lista.filter((m) => m.imp > 0).slice(0, -1).map((m) => m.mes));
        U.store.set("ir:darfPagos", pagos.concat(b.dataset.pagar)); U.toast("DARF marcado como pago"); window.APP.render();
      }));
      // comemoração só no momento grande: quando a última ficha é conferida
      if (U.store.get("ir:festa", false)) {
        U.store.set("ir:festa", false);
        const c = document.getElementById("irCel"); if (c) { c.hidden = false; setTimeout(() => (c.hidden = true), 3200); }
      }
    },
  };

  // ---------- Seu ano na bolsa (retrospectiva) ----------
  // logo do ativo (ícones públicos da brapi); se não carregar, ficam as iniciais do código
  const logoAtivo = (tk) => `<span class="ano-logo" aria-hidden="true"><span>${U.esc(tk.slice(0, 2))}</span><img src="https://icons.brapi.dev/icons/${encodeURIComponent(tk)}.svg" alt="" loading="lazy" onerror="this.remove()"></span>`;
  // cartão em que o valor é o destaque e o ativo vem embaixo, com o logo
  function cardAtivo(cor, valor, txt, tk, i, n) {
    const m = /^R\$\s?(.*)$/.exec(valor), num = m ? m[1] : valor, nome = ((window.CATALOGO.ativos || {})[tk] || {}).nome || "";
    return `<article class="ano-card ano-card-ativo" style="--c:${cor}"><span class="ano-n">${i + 1}/${n}</span><b class="ano-valor" style="font-size:${num.length <= 8 ? 46 : num.length === 9 ? 41 : 36}px"><small>R$</small>${U.esc(num)}</b><p>${U.esc(txt)}</p><div class="ano-ativo">${logoAtivo(tk)}<span><strong>${U.esc(tk)}</strong>${nome ? `<small>${U.esc(nome)}</small>` : ""}</span></div></article>`;
  }
  V._anoBolsa = {
    html(ctx) {
      const { id, r } = ctx, tom = U.store.get("ano:tom", "direto"), ap = apuracao(id, r);
      const pagos = r.prov.filter((p) => p.recebido && p.data.startsWith(String(ANO)));
      const tot = pagos.reduce((a, p) => a + p.valor, 0), isento = pagos.filter((p) => p.tp !== "JCP").reduce((a, p) => a + p.valor, 0);
      const porTk = {}, porMes = {};
      pagos.forEach((p) => { porTk[p.tk] = (porTk[p.tk] || 0) + p.valor; porMes[p.data.slice(0, 7)] = (porMes[p.data.slice(0, 7)] || 0) + p.valor; });
      const top = Object.entries(porTk).sort((a, b) => b[1] - a[1])[0] || ["—", 0], mesTop = Object.entries(porMes).sort((a, b) => b[1] - a[1])[0] || ["", 0];
      const vendasAno = ap.lista.filter((m) => m.mes.startsWith(String(ANO))), nVendas = vendasAno.reduce((a, m) => a + m.vendas.length, 0), mesesIsentos = vendasAno.filter((m) => !m.imp).length;
      const ev = r.evol.filter((e) => e[0].startsWith(String(ANO))), cresc = ev.length > 1 ? (ev.at(-1)[1] / ev[0][1] - 1) * 100 : 0;
      const fala = (direto, leve) => (tom === "leve" ? leve : direto);
      const cards = [
        ["#06377b", `Seu ${ANO} na bolsa`, fala("Um resumo do ano, até " + U.data(M.BASE) + ".", "Senta que lá vem história: o seu ano, em poucos cartões."), ""],
        ["#0e7c86", U.brl(tot), fala(`em proventos recebidos em ${ANO}`, "caíram na sua conta sem você mexer um dedo"), `${pagos.length} pagamentos`],
        ["#137a43", `${tot ? U.num((isento / tot) * 100, 0) : 0}%`, fala("dos proventos foram isentos de IR", "disso tudo foi livre de imposto. O Leão nem viu."), `${U.brl(isento)} isentos`],
        ["#7a3db8", U.brl(top[1]), fala("em proventos do ativo que mais pagou no ano", "veio de um só ativo, o seu campeão de proventos"), "", top[1] ? top[0] : ""],
        ["#c27c0e", mesTop[0] ? MES[+mesTop[0].slice(5) - 1] : "—", fala(`foi o mês com mais proventos: ${U.brl(mesTop[1])}`, `foi o mês mais generoso do ano: ${U.brl(mesTop[1])}`), ""],
        ["#9b2c5e", String(nVendas), fala(`vendas no ano; em ${mesesIsentos} de ${vendasAno.length} meses com venda não houve imposto`, `vendas no ano, e em ${mesesIsentos} desses meses o imposto foi zero`), ""],
        ["#2a6f97", `${cresc >= 0 ? "+" : ""}${U.num(cresc, 1)}%`, fala("foi a variação do seu patrimônio na B3 no ano, contando aportes", "foi quanto o seu patrimônio na B3 andou no ano, aportes incluídos"), ""],
      ];
      const resumo = `Meu ${ANO} na bolsa: ${tot ? U.num((isento / tot) * 100, 0) : 0}% dos proventos isentos de IR, ${top[0]} foi o maior pagador e ${mesTop[0] ? MES[+mesTop[0].slice(5) - 1] : "—"} o mês campeão. (Área do Investidor B3, protótipo)`;
      return `<section class="ano-h"><div><h2>Seu ano na bolsa ${ANO}</h2><p>Deslize para o lado. Os valores ficam só com você: o botão de compartilhar copia um resumo sem valores em reais.</p></div>
          <div class="ano-ctl"><div class="seg" role="group" aria-label="Tom"><button type="button" data-tom="direto" aria-pressed="${tom === "direto"}">Direto</button><button type="button" data-tom="leve" aria-pressed="${tom === "leve"}">Descontraído</button></div><button type="button" class="btn sm" data-copy-ano="${U.esc(resumo)}">Copiar resumo para compartilhar</button></div></section>
        <div class="ano-row" tabindex="0" aria-label="Cartões da retrospectiva">${cards.map(([cor, big, txt, sub, ativo], i) => ativo ? cardAtivo(cor, big, txt, ativo, i, cards.length) : `<article class="ano-card${String(big).length > 9 && /^R\$/.test(big) ? " longo" : ""}" style="--c:${cor}"><span class="ano-n">${i + 1}/${cards.length}</span><b>${U.esc(big)}</b><p>${U.esc(txt)}</p>${sub ? `<span class="ano-sub">${U.esc(sub)}</span>` : ""}</article>`).join("")}</div>
        <div class="ano-nav"><button type="button" class="btn sm" data-ano="-1" aria-label="Cartão anterior">←</button><button type="button" class="btn sm" data-ano="1" aria-label="Próximo cartão">→</button></div>
        <p class="small muted">Prévia com dados de teste, de 1º de janeiro até ${U.data(M.BASE)}.</p>`;
    },
    after() {
      document.querySelectorAll("[data-tom]").forEach((b) => b.addEventListener("click", () => { U.store.set("ano:tom", b.dataset.tom); window.APP.render(); }));
      const row = document.querySelector(".ano-row");
      document.querySelectorAll("[data-ano]").forEach((b) => b.addEventListener("click", () => row && row.scrollBy({ left: +b.dataset.ano * (row.clientWidth * 0.8), behavior: "smooth" })));
      if (row) row.addEventListener("keydown", (e) => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); row.scrollBy({ left: (e.key === "ArrowRight" ? 1 : -1) * row.clientWidth * 0.8, behavior: "smooth" }); } });
      const c = document.querySelector("[data-copy-ano]");
      if (c) c.addEventListener("click", async () => { try { await navigator.clipboard.writeText(c.dataset.copyAno); U.toast("Resumo copiado"); } catch (e) { U.toast("Não foi possível copiar"); } });
    },
  };
})(window.VIEWS);
