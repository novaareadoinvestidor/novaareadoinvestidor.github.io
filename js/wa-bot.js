/* Motor da Emília (assistente da B3) no WhatsApp: o mesmo código roda no site (B3 Pro, celular simulado)
 * e no servidor real do WhatsApp (whatsapp/servidor.js). Sem DOM: recebe um contexto e devolve a resposta.
 * ctx = { id, site, sessao: { ate, erros, bloqueio, pendente }, alertas, ia?(txt), sair?() }
 * Resposta = { texto, img? (SVG), botoes?, pedirPin?, depois? (segunda mensagem), lista? (menu em lista) }
 */
window.WABOT = (function () {
  const U = window.U, K = window.CONSOL;
  const ALERTAS = [
    ["prov", "Proventos anunciados e pagos", true], ["datacom", "Data-com amanhã de um ativo seu", true],
    ["venc", "Vencimento de renda fixa e Tesouro", true], ["semana", "Resumo da carteira toda sexta às 18h", true],
    ["var", "Variação forte de um ativo (mais de 5% no dia)", false], ["ir", "Prazos do Imposto de Renda", true],
  ];
  const sp = (v) => (v >= 0 ? "+" : "−") + U.num(Math.abs(v), 2) + "%"; // sinal em texto puro (WhatsApp e SVG)
  const cor = (v) => (v >= 0 ? "🟢" : "🔴"); // o WhatsApp não colore texto, então a cor vai na bolinha
  const PER = { "7D": "7 dias", "30D": "30 dias", "6M": "6 meses", "12M": "12 meses", "24M": "24 meses", TUDO: "desde o começo" };
  const novaSessao = () => ({ saudado: false, ate: 0, erros: 0, bloqueio: 0, pendente: null });

  // ---------- gráficos que viram "imagem" na conversa ----------
  const mil = (v) => (v >= 1e6 ? "R$ " + U.num(v / 1e6, 2) + " mi" : v >= 1000 ? "R$ " + U.num(v / 1000, v % 1000 ? 1 : 0) + " mil" : "R$ " + U.num(v, 0));
  const MES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  function graficoPizza(id) {
    const cl = K.porClasse(id), total = cl.reduce((a, c) => a + c.valor, 0); let a = -Math.PI / 2; const R = 72, cx = 88, cy = 124;
    const curto = (n) => n.replace("B3 Ações, FIIs e ETFs", "Ações, FIIs e ETFs").replace("ETFs de Criptomoedas", "ETFs de cripto");
    const fatias = cl.map((c) => { const a2 = a + (c.pct / 100) * Math.PI * 2, g = a2 - a > Math.PI ? 1 : 0; const p = `M${cx},${cy} L${cx + R * Math.cos(a)},${cy + R * Math.sin(a)} A${R},${R} 0 ${g} 1 ${cx + R * Math.cos(a2)},${cy + R * Math.sin(a2)} Z`; a = a2; return `<path d="${p}" fill="${c.cor}" stroke="#fff" stroke-width="2"/>`; }).join("");
    const passo = Math.min(42, 168 / cl.length), y0 = cy - (cl.length * passo) / 2 + 4;
    const leg = cl.map((c, i) => `<g transform="translate(176 ${y0 + i * passo})"><rect width="12" height="12" rx="3" fill="${c.cor}"/><text x="19" y="10" font-size="12" font-weight="700" fill="#14213d">${U.esc(curto(c.nome))}</text><text x="19" y="26" font-size="11.5" fill="#44526b">${U.brl(c.valor, true)} · ${U.num(c.pct, 1)}%</text></g>`).join("");
    return `<svg viewBox="0 0 360 232" role="img" aria-label="Divisão da carteira por classe" xmlns="http://www.w3.org/2000/svg"><rect width="360" height="232" fill="#fff"/><text x="14" y="24" font-size="14" font-weight="700" fill="#06377b">Como sua carteira está dividida</text>${fatias}<circle cx="${cx}" cy="${cy}" r="46" fill="#fff"/><text x="${cx}" y="${cy - 5}" text-anchor="middle" font-size="10" fill="#6b7890">Total</text><text x="${cx}" y="${cy + 12}" text-anchor="middle" font-size="11.5" font-weight="700" fill="#14213d">${mil(Math.round(total / 100) * 100)}</text>${leg}<text x="14" y="222" font-size="9.5" fill="#6b7890">Posição de referência D+2 · dados fictícios</text></svg>`;
  }
  function graficoLinha(id, per) {
    const res = K.resultado(id, per), s = res.serie, W = 360, H = 250, pl = 66, pr = 14, pt = 66, pb = 34;
    const vs = s.map((p) => p[1]), mn = Math.min(...vs), mx = Math.max(...vs), bruto = (mx - mn || mx * 0.02 || 1) / 3;
    const base = Math.pow(10, Math.floor(Math.log10(bruto))), passo = [1, 2, 2.5, 5, 10].map((m) => m * base).find((p) => p >= bruto);
    const lo = Math.floor(mn / passo) * passo, hi = Math.ceil(mx / passo) * passo || lo + passo, marcas = [];
    for (let v = lo; v <= hi + passo / 2; v += passo) marcas.push(v);
    const X = (i) => pl + (i / (s.length - 1)) * (W - pl - pr), Y = (v) => pt + (1 - (v - lo) / (hi - lo || 1)) * (H - pt - pb);
    const d = s.map((p, i) => `${i ? "L" : "M"}${X(i).toFixed(1)},${Y(p[1]).toFixed(1)}`).join(" ");
    const cor = res.ganho >= 0 ? "#137a43" : "#b3261e";
    const eixoY = marcas.map((v) => `<line x1="${pl}" y1="${Y(v)}" x2="${W - pr}" y2="${Y(v)}" stroke="#e3e8f0" stroke-width="1"/><text x="${pl - 6}" y="${Y(v) + 3.5}" font-size="10" fill="#44526b" text-anchor="end">${mil(v)}</text>`).join("");
    const curto = s.length > 1 && (new Date(s[s.length - 1][0]) - new Date(s[0][0])) / 864e5 < 75;
    const rot = (iso) => (curto ? U.data(iso).slice(0, 5) : `${MES[+iso.slice(5, 7) - 1]}/${iso.slice(2, 4)}`);
    const eixoX = [0, 1, 2, 3].map((k) => { const i = Math.round((k / 3) * (s.length - 1)); return `<line x1="${X(i)}" y1="${H - pb}" x2="${X(i)}" y2="${H - pb + 4}" stroke="#9aa6ba"/><text x="${X(i)}" y="${H - pb + 16}" font-size="10" fill="#44526b" text-anchor="${k === 0 ? "start" : k === 3 ? "end" : "middle"}">${rot(s[i][0])}</text>`; }).join("");
    const ult = s.length - 1;
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Evolução do patrimônio" xmlns="http://www.w3.org/2000/svg"><rect width="${W}" height="${H}" fill="#fff"/>
      <text x="14" y="20" font-size="12" fill="#6b7890">Evolução do patrimônio · ${PER[per]}</text><text x="14" y="40" font-size="17" font-weight="700" fill="#14213d">${U.brl(res.fim, true)}</text>
      <text x="14" y="55" font-size="11.5" font-weight="700" fill="${cor}">${sp(res.pct)} (${res.ganho >= 0 ? "+" : "−"}${U.brl(Math.abs(res.ganho), true)}) no período</text>
      ${eixoY}<path d="${d} L${X(ult)},${H - pb} L${X(0)},${H - pb} Z" fill="${cor}" opacity=".09"/><path d="${d}" fill="none" stroke="${cor}" stroke-width="2.2" stroke-linejoin="round"/>
      <line x1="${pl}" y1="${H - pb}" x2="${W - pr}" y2="${H - pb}" stroke="#9aa6ba"/><circle cx="${X(ult)}" cy="${Y(s[ult][1])}" r="4" fill="${cor}" stroke="#fff" stroke-width="1.5"/>${eixoX}</svg>`;
  }

  // ---------- resumo completo para o investidor encaminhar ao assessor ----------
  const PEDE_ASSESSOR = /\bpdf\b|resumao|resumo (complet|da (minha )?carteira)|(resum|relatorio|manda|envia|encaminh|prepar|gera).*(assessor|consultor)|(assessor|consultor).*(resum|relatorio)|^(8|(meu )?assessor|resumo)$/;
  function resumoAssessor(id) {
    const r = window.CART.resumo(id), its = K.itens(id, true).slice().sort((a, b) => b.valor - a.valor), total = its.reduce((a, i) => a + i.valor, 0);
    const R = (v) => U.brl(v, true), pc = (v) => U.num(v, 1) + "%", dr = (v) => (v >= 0 ? "+" : "−") + R(Math.abs(v));
    const per = (p, rot) => { const x = K.resultado(id, p); return `• ${rot}: ${sp(x.pct)} (${dr(x.ganho)})`; };
    const ul = (s) => (s.length ? s[s.length - 1][1] : 0);
    const classes = K.porClasse(id).map((c) => `• ${c.nome}: ${R(c.valor)} (${pc(c.pct)})`).join("\n");
    const casas = K.porCorretora(id).slice().sort((a, b) => b.valor - a.valor).map((c) => `• ${c.nome}: ${R(c.valor)} (${pc(c.pct)})`).join("\n");
    const posicoes = K.porClasse(id).map((c) => {
      const lista = its.filter((i) => i.classe === c.chave || i.classe === c.nome);
      return lista.length ? `_${c.nome}_\n${lista.map((i) => `• ${i.cod || i.nome}${i.q && i.preco && i.tipo === "b3" && i.sub !== "Titulo publico" ? ` · ${U.num(i.q, 0)} x ${R(i.preco)}` : ""} · ${R(i.valor)} (${pc(total ? (i.valor / total) * 100 : 0)}) · ${i.corretora}`).join("\n")}` : "";
    }).filter(Boolean).join("\n");
    const sobra = its.filter((i) => !K.porClasse(id).some((c) => i.classe === c.chave || i.classe === c.nome));
    const top = its.slice(0, 3), peso = total ? (top.reduce((a, i) => a + i.valor, 0) / total) * 100 : 0;
    const ct = K.contribuicao(id, "30D"), nome = (x) => x.cod || x.nome;
    const an = r.anunciados.slice().sort((a, b) => (a.data < b.data ? -1 : 1)), rec = r.recebidos12.reduce((a, p) => a + p.valor, 0);
    return [
      "*RESUMO DA MINHA CARTEIRA*",
      "Olá! Segue o resumo completo da minha carteira para você analisar.",
      `*Patrimônio total:* ${R(total)}\nPosição de referência: ${U.data(window.B3DATA.dataBase)}`,
      `*Resultado (variação de mercado, sem contar aportes)*\n${per("30D", "30 dias")}\n${per("6M", "6 meses")}\n${per("12M", "12 meses")}\nMaior ajuda em 30 dias: ${nome(ct[0])}\nMaior peso contra: ${nome(ct[ct.length - 1])}`,
      `*Rentabilidade das posições na B3 desde ${U.data(r.dataIni)}*\n• Carteira: ${sp(ul(r.rent))}\n• Com proventos: ${sp(ul(r.rentProv))}\n• CDI: ${sp(ul(r.cdi))}\n• Ibovespa: ${sp(ul(r.ibov))}`,
      `*Distribuição por classe*\n${classes}`,
      `*Onde está custodiado*\n${casas}`,
      `*Todas as posições (${its.length})*\n${posicoes}${sobra.length ? "\n" + sobra.map((i) => `• ${i.cod || i.nome} · ${R(i.valor)} · ${i.corretora}`).join("\n") : ""}`,
      `*Concentração*\nAs 3 maiores posições (${top.map(nome).join(", ")}) somam ${pc(peso)}.`,
      `*Proventos*\nRecebidos em 12 meses: ${R(rec)}\n${an.length ? "Anunciados:\n" + an.map((p) => `• ${p.tk}: ${R(p.valor)} em ${U.data(p.data)}`).join("\n") : "Sem pagamentos anunciados."}`,
      "_Gerado pela Emília. Protótipo acadêmico com dados fictícios. Não é recomendação de investimento._",
    ].join("\n\n");
  }
  function respostaAssessor(id) {
    return { texto: resumoAssessor(id), depois: { texto: "Pronto! É só *segurar a mensagem acima*, tocar em *Encaminhar* e escolher o seu assessor.", botoes: ["Menu"] } };
  }

  // ---------- respostas do bot ----------
  // Opções do menu: no WhatsApp viram uma lista (até 10 itens); no site, botões.
  const OPCOES = [
    ["Minha carteira", [["Como estou hoje", "Resumo rápido com gráfico"], ["Evolução 12 meses", "Quanto o patrimônio mudou"], ["Divisão da carteira", "Em que você está investido"], ["Rentabilidade x CDI", "Comparação com CDI e Ibovespa"]]],
    ["Dinheiro e avisos", [["Próximos proventos", "O que vai cair na conta"], ["Meus alertas", "Avisos que você recebe"]]],
    ["Mais", [["PDF completo", "Para guardar ou mandar ao assessor"], ["Abrir o site", "Área do Investidor"]]],
  ];
  const MENU = "Escolha uma opção, escreva ou mande um áudio 👇";
  const BOAS_VINDAS = "Oi! 👋 Sou a *Emília*, sua assistente de investimentos 💙\n\nPosso explicar seus números, tirar dúvidas e fazer consultas rápidas sem você precisar entrar no site.\n\nEscolha uma opção, escreva ou mande um áudio 👇";
  // primeira conversa: apresentação; depois disso, só o menu
  function menu(sessao) { const primeira = !sessao.saudado; sessao.saudado = true; return { texto: primeira ? BOAS_VINDAS : MENU, botoes: BOTOES_MENU, lista: true }; }
  const SAUDACAO = /^(oi+e?|ola|opa|e ai|eai|menu|ajuda|inicio|opcoes|ver opcoes|bom dia|boa tarde|boa noite|0)( (emilia|tudo bem|tudo bom|bom dia|boa tarde|boa noite))*$/;
  const BOTOES_MENU = OPCOES.flatMap(([, itens]) => itens.map(([n]) => n));
  const HOJE = /como (eu )?(estou|to)\b|como (esta|estao|ta|tao|anda|andam|vai|vao)\b.*(minh|meu|coisas|carteira|investimento)|minhas coisas|resumo (do dia|de hoje|rapido)|saldo e resumo/;
  // quanto cada ativo com cotação variou no dia
  const doDia = (id) => window.CART.resumo(id).ativos.filter((a) => typeof a.var === "number").sort((a, b) => b.var - a.var);
  function comoEstou(id) {
    const r = window.CART.resumo(id), r7 = K.resultado(id, "7D"), r30 = K.resultado(id, "30D"), at = doDia(id);
    const linha = (a) => `${cor(a.var)} ${a.tk} *${sp(a.var)}*`;
    const altas = at.filter((a) => a.var > 0), baixas = at.filter((a) => a.var < 0).reverse();
    const prox = r.anunciados.slice().sort((a, b) => (a.data < b.data ? -1 : 1))[0];
    return { img: graficoLinha(id, "30D"), texto: [
      `*Seu patrimônio hoje:* ${U.brl(r30.fim, true)}`,
      `${cor(r7.pct)} 7 dias: *${sp(r7.pct)}*\n${cor(r30.pct)} 30 dias: *${sp(r30.pct)}*`,
      altas[0] || baixas[0] ? `*No dia*\n${[altas[0], altas[1], baixas[0], baixas[1]].filter(Boolean).map(linha).join("\n")}` : "",
      prox ? `💰 Vem aí: ${prox.tk}, ${U.brl(prox.valor, true)} em ${U.data(prox.data).slice(0, 5)}` : "",
    ].filter(Boolean).join("\n\n"), botoes: ["PDF completo", "Evolução 12 meses", "Menu"] };
  }
  const sensivel = (t) => /provento|rentabil/.test(t) || HOJE.test(t) || /^(1|2|3|4|5)$/.test(t) || /divisao|saldo|quanto (eu )?tenho|patrimonio|total|rend|ganh|perd|lucr|resultado|grafico|pizza|distribui|evolu|provento|dividend|receber|pagamento|rentabil|cdi|carteira|[a-z]{4}\d{1,2}\b/.test(t);
  const desbloqueado = (ctx) => Date.now() < ctx.sessao.ate;

  function intencao(t, ctx) {
    const id = ctx.id, site = () => ctx.site, r = window.CART.resumo(id), nome = (x) => (x.tipo === "rf" ? x.nome : x.cod);
    if (PEDE_ASSESSOR.test(t)) return respostaAssessor(id);
    if (HOJE.test(t) || (/^(1)$/.test(t) || /saldo|quanto (eu )?tenho|total|resultado|rend|ganh|perd|lucr/.test(t)) && !/rentabil/.test(t)) return comoEstou(id);
    if (/^(2)$/.test(t) || /pizza|distribui|grafico( da)? carteira|grafico$|^grafico|divisao/.test(t) && !/evolu|patrimonio|12|6 ?m|30/.test(t)) {
      return { img: graficoPizza(id), texto: `Sua maior fatia: *${K.porClasse(id)[0].nome}* (${U.num(K.porClasse(id)[0].pct, 0)}%).`, botoes: ["Evolução 12 meses", "Saldo", "Menu"] };
    }
    if (/^(3)$/.test(t) || /evolu|patrimonio|historico/.test(t) || /grafico/.test(t)) {
      const per = /24|2 anos/.test(t) ? "24M" : /6 ?m|6 meses|semestre/.test(t) ? "6M" : /30|mes\b|mes$/.test(t) ? "30D" : /inicio|comeco|tudo/.test(t) ? "TUDO" : "12M";
      return { img: graficoLinha(id, per), texto: `Seu patrimônio ${per === "TUDO" ? PER[per] : "nos últimos " + PER[per]}: ${cor(K.resultado(id, per).pct)} *${sp(K.resultado(id, per).pct)}*`, botoes: ["Evolução 30 dias", "Evolução desde o início", "Menu"] };
    }
    if (/^(4)$/.test(t) || /provento|dividend|receber|pagamento|jcp/.test(t)) {
      const an = r.anunciados, total = an.reduce((a, p) => a + p.valor, 0);
      return { img: window.WAIMG.proventos(id), texto: an.length ? `💰 *${U.brl(total, true)}* a caminho em ${an.length} pagamento${an.length > 1 ? "s" : ""}.` : "Nada anunciado por enquanto. Eu te aviso quando sair 💰", botoes: ["Meus alertas", "Menu"] };
    }
    if (/^(5)$/.test(t) || /rentabil|cdi|ibov/.test(t)) {
      const ul = (s) => (s.length ? s[s.length - 1][1] : 0), dif = ul(r.rent) - ul(r.cdi);
      return { img: window.WAIMG.rentabilidade(id), texto: `${cor(dif)} Você está *${U.num(Math.abs(dif), 2)} pontos ${dif >= 0 ? "acima" : "abaixo"} do CDI*\nVocê ${sp(ul(r.rent))} · CDI ${sp(ul(r.cdi))}`, botoes: ["Evolução 12 meses", "Menu"] };
    }
    const tk = (t.match(/\b([a-z]{4}\d{1,2})\b/) || [])[1];
    if (tk) {
      const x = K.itens(id, true).find((i) => i.cod && i.cod.toLowerCase() === tk);
      return x ? { texto: `*${x.cod}*: ${U.brl(x.valor, true)} (${U.num(x.pct, 1)}% da carteira)\nQuantidade: ${U.num(x.q, 0)} x ${U.brl(x.preco, true)}${((c) => (c ? `\n${cor(c.var)} Hoje: *${sp(c.var)}*` : ""))(window.MERCADO.cotacoes[x.cod])}\n\n${site()}#/ativo/${U.slug(x.cod)}`, botoes: ["Próximos proventos", "Menu"] }
        : { texto: `Você não tem ${tk.toUpperCase()} na carteira. Para ver cotação e indicadores: ${site()}#/ativo/${tk}` };
    }
    return null;
  }

  // ok = o PIN conferiu (quem confere é o site ou o servidor, cada um do seu jeito)
  function confirmarPin(ok, ctx) {
    const sessao = ctx.sessao;
    if (Date.now() < sessao.bloqueio) return { erro: "Acesso bloqueado por alguns minutos." };
    if (ok) { sessao.ate = Date.now() + 10 * 60 * 1000; sessao.erros = 0; const p = sessao.pendente; sessao.pendente = null; const r = (p && intencao(p, ctx)) || { texto: "Pronto, confirmado. Pode perguntar.", botoes: BOTOES_MENU }; if (!r.depois) r.texto = "PIN confirmado. Valores liberados por 10 minutos.\n\n" + r.texto; return { ok: r }; }
    sessao.erros++;
    if (sessao.erros >= 3) { sessao.bloqueio = Date.now() + 15 * 60 * 1000; sessao.pendente = null; return { bloqueou: { texto: "PIN incorreto 3 vezes. Bloqueei o acesso aos valores por 15 minutos e avisei você por e-mail. Se não foi você, responda *SAIR*." } }; }
    return { erro: `PIN incorreto. Você tem mais ${3 - sessao.erros} tentativa(s).` };
  }
  // no WhatsApp ninguém quer textão: corta na última frase que cabe e aponta o site
  function curto(s, site) {
    if (s.length <= 420) return s;
    const t = s.slice(0, 380), fim = Math.max(t.lastIndexOf(". "), t.lastIndexOf(".\n"));
    return `${fim > 120 ? t.slice(0, fim + 1) : t.trimEnd() + "…"}\n\nMais no site: ${site}#/aprender`;
  }
  async function responder(txt, ctx) {
    const sessao = ctx.sessao, site = () => ctx.site;
    const t = U.normaliza(txt).replace(/[?!.,;]+/g, " ").trim();
    // bloqueio por PIN errado
    if (Date.now() < sessao.bloqueio) return { texto: "Por segurança, o acesso aos valores está bloqueado por alguns minutos. Se não foi você, responda *SAIR* para desligar o assistente." };
    // PIN nunca é digitado na conversa (ficaria no histórico do celular)
    if (/^\d{4}$/.test(t) && sessao.pendente !== null) return { texto: "Por segurança, não digite o PIN na conversa, porque ele ficaria salvo no histórico. Toque em *Digitar PIN* para abrir o formulário protegido.", botoes: ["Digitar PIN"], pedirPin: true };
    if (/^(sair|parar|cancelar|desativar|stop)$/.test(t)) { if (ctx.sair) await ctx.sair(); return { texto: "Pronto, a Emília foi desligada neste número e seus alertas foram cancelados. Para voltar, é só ativar de novo na Área do Investidor." }; }
    if (!t || SAUDACAO.test(t)) return menu(sessao);
    if (/^(6)$/.test(t) || /alerta|notifica|aviso|calendario|agenda/.test(t)) {
      const ev = window.WAIMG.eventos(ctx.id), hoje = window.B3DATA.dataBase, amanha = window.MERCADO.addDays(hoje, 1);
      const prox = ev.find((e) => e.data >= amanha) || ev[0];
      return { img: window.WAIMG.calendario(ctx.id), texto: prox ? `📅 ${prox.data === amanha ? "*Amanhã*" : "*" + U.data(prox.data).slice(0, 5) + "*"}: ${prox.tk} ${prox.texto}` : "📅 Nada na agenda por enquanto.", botoes: ["Próximos proventos", "Menu"] };
    }
    if (/^(7)$/.test(t) || /^(site|link|area do investidor|abrir|abrir o site)$/.test(t)) return { texto: `Acesse a Área do Investidor: ${site()}#/inicio` };
    // vem antes da recusa de recomendação: o resumo só reúne dados para o profissional analisar
    if (PEDE_ASSESSOR.test(t)) {
      if (!desbloqueado(ctx)) { sessao.pendente = t; return { texto: "Para montar o resumo, confirme que é você com o seu *PIN de 4 dígitos*.", botoes: ["Digitar PIN"], pedirPin: true }; }
      return respostaAssessor(ctx.id);
    }
    if (/comprar|vender|devo |recomenda|vale a pena|qual acao|melhor acao|investir em/.test(t)) return { texto: "Não posso recomendar compra ou venda 🙂\nMas te mando um PDF da carteira para o seu assessor analisar.", botoes: ["PDF completo", "Menu"] };
    if (/senha|cpf|token|codigo de acesso/.test(t)) return { texto: "Nunca peço senha, CPF ou código 🔒 Se pedirem em nome da B3, é golpe." };
    if (sensivel(t)) {
      if (!desbloqueado(ctx)) { sessao.pendente = t; return { texto: "Para mostrar valores, confirme que é você com o seu *PIN de 4 dígitos*. Ele é digitado num formulário protegido e não fica salvo na conversa.", botoes: ["Digitar PIN"], pedirPin: true }; }
      const r = intencao(t, ctx); if (r) return r;
    }
    // dúvidas gerais: mesma assistente da Área do Investidor (IA quando houver, respostas prontas no resto)
    let resp = null;
    try { if (ctx.ia) resp = await ctx.ia(txt); } catch (e) { resp = null; }
    if (!resp) resp = window.CHAT.local(txt);
    // a saudação da assistente do site (com saldo) não vale no WhatsApp: ninguém pediu o número
    if (/^Olá! Eu sou a Emília/.test(resp)) return menu(sessao);
    resp = resp.replace(/\[\[ir:([^\]]+)\]\]/g, (_, a) => `Ver no site: ${site()}#/${a.trim()}`).replace(/\[\[(tour|video):[^\]]+\]\]/g, "").replace(/modo demonstração/g, "WhatsApp").trim();
    return { texto: curto(resp, site()), botoes: ["Menu"] };
  }

  // Alertas iniciados pela B3 (na produção: modelos de mensagem aprovados pela Meta)
  function alerta(tipo, ctx) {
    const id = ctx.id, site = () => ctx.site, r = window.CART.resumo(id), its = K.itens(id, true);
    const an = r.anunciados.slice().sort((a, b) => (a.data < b.data ? -1 : 1))[0];
    const acao = its.find((x) => x.tipo === "b3") || its[0];
    const T = {
      prov: an ? `*Provento confirmado*\n${an.tk} vai pagar ${U.brl(an.valor, true)} para você em ${U.data(an.data)}.\n\nVer calendário: ${site()}#/proventos/calendario` : "*Provento pago*\nVocê recebeu um novo provento. Veja os detalhes na Área do Investidor.",
      datacom: `*Data-com amanhã*\nAmanhã é o último dia para ter ${acao.cod} e garantir o próximo provento. Você já tem ${U.num(acao.q || 0, 0)} cotas, então não precisa fazer nada.\n\n_O que é data-com?_ Responda "data-com".`,
      semana: `*Resumo da semana*\nSua carteira: ${cor(K.resultado(id, "7D").pct)} *${sp(K.resultado(id, "7D").pct)}* nos últimos 7 dias.\nResponda *1* para ver os valores ou *2* para o gráfico.`,
      var: `*Variação forte*\n${acao.cod} variou mais de 5% hoje. Isso é variação de mercado e não exige ação.\nQuer entender o que pode mover o preço de uma ação? Responda "o que move o preço".`,
      venc: "*Vencimento chegando*\nUm título de renda fixa da sua carteira vence em 30 dias. O valor cai na conta da corretora onde ele está.",
      ir: `*Imposto de Renda*\nO relatório anual da sua carteira já está disponível para ajudar na declaração: ${site()}#/relatorios/informes`,
    };
    return { texto: T[tipo], botoes: tipo === "semana" ? ["Saldo", "Gráfico da carteira"] : ["Menu"] };
  }

  return { ALERTAS, MENU, OPCOES, BOTOES_MENU, PER, novaSessao, responder, confirmarPin, alerta, graficoPizza, graficoLinha };
})();
