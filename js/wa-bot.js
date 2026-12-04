/* Motor da Emília (assistente da B3) no WhatsApp: o mesmo código roda no site (B3 Pro, celular simulado)
 * e no servidor real do WhatsApp (whatsapp/servidor.js). Sem DOM: recebe um contexto e devolve a resposta.
 * ctx = { id, site, sessao: { ate, erros, bloqueio, pendente }, alertas, ia?(txt), sair?() }
 * Resposta = { texto, img? (SVG), botoes?, pedirPin?, depois? (segunda mensagem) }
 */
window.WABOT = (function () {
  const U = window.U, K = window.CONSOL;
  const ALERTAS = [
    ["prov", "Proventos anunciados e pagos", true], ["datacom", "Data-com amanhã de um ativo seu", true],
    ["venc", "Vencimento de renda fixa e Tesouro", true], ["semana", "Resumo da carteira toda sexta às 18h", true],
    ["var", "Variação forte de um ativo (mais de 5% no dia)", false], ["ir", "Prazos do Imposto de Renda", true],
  ];
  const sp = (v) => (v >= 0 ? "+" : "−") + U.num(Math.abs(v), 2) + "%"; // sinal em texto puro (WhatsApp e SVG)
  const PER = { "7D": "7 dias", "30D": "30 dias", "6M": "6 meses", "12M": "12 meses", "24M": "24 meses", TUDO: "desde o começo" };
  const novaSessao = () => ({ ate: 0, erros: 0, bloqueio: 0, pendente: null });

  // ---------- gráficos que viram "imagem" na conversa ----------
  function graficoPizza(id) {
    const cl = K.porClasse(id); let a = -Math.PI / 2; const R = 62, cx = 80, cy = 80;
    const fatias = cl.map((c) => { const a2 = a + (c.pct / 100) * Math.PI * 2, g = a2 - a > Math.PI ? 1 : 0; const p = `M${cx},${cy} L${cx + R * Math.cos(a)},${cy + R * Math.sin(a)} A${R},${R} 0 ${g} 1 ${cx + R * Math.cos(a2)},${cy + R * Math.sin(a2)} Z`; a = a2; return `<path d="${p}" fill="${c.cor}" stroke="#fff" stroke-width="2"/>`; }).join("");
    const leg = cl.map((c, i) => `<g transform="translate(158 ${24 + i * 26})"><rect width="11" height="11" rx="3" fill="${c.cor}"/><text x="17" y="10" font-size="11" fill="#14213d">${U.esc(c.nome.replace("B3 Ações, FIIs e ETFs", "Ações, FIIs e ETFs").replace("ETFs de Criptomoedas", "ETFs de cripto"))}</text><text x="192" y="10" font-size="11" font-weight="700" fill="#14213d" text-anchor="end">${U.num(c.pct, 1)}%</text></g>`).join("");
    return `<svg viewBox="0 0 356 176" role="img" aria-label="Gráfico da carteira por classe" xmlns="http://www.w3.org/2000/svg"><rect width="356" height="176" fill="#fff"/>${fatias}<circle cx="80" cy="80" r="30" fill="#fff"/><text x="80" y="84" text-anchor="middle" font-size="11" font-weight="700" fill="#06377b">B3</text>${leg}<text x="10" y="168" font-size="9.5" fill="#6b7890">Área do Investidor B3 · posição de referência D+2</text></svg>`;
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

  // ---------- resumo completo para o investidor encaminhar ao assessor ----------
  const PEDE_ASSESSOR = /resumao|resumo (complet|da (minha )?carteira)|(resum|relatorio|manda|envia|encaminh|prepar|gera).*(assessor|consultor)|(assessor|consultor).*(resum|relatorio)|^(8|(meu )?assessor|resumo)$/;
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
  const MENU = "Escolha uma opção ou escreva sua pergunta:\n\n*1* Saldo e resultado\n*2* Gráfico da carteira\n*3* Evolução do patrimônio\n*4* Próximos proventos\n*5* Rentabilidade x CDI\n*6* Meus alertas\n*7* Abrir a Área do Investidor\n*8* Resumo para o meu assessor";
  const BOTOES_MENU = ["Saldo", "Gráfico da carteira", "Resumo p/ assessor"];
  const sensivel = (t) => /^(1|2|3|4|5)$/.test(t) || /saldo|quanto (eu )?tenho|patrimonio|total|rend|ganh|perd|lucr|resultado|grafico|pizza|distribui|evolu|provento|dividend|receber|pagamento|rentabil|cdi|carteira|[a-z]{4}\d{1,2}\b/.test(t);
  const desbloqueado = (ctx) => Date.now() < ctx.sessao.ate;

  function intencao(t, ctx) {
    const id = ctx.id, site = () => ctx.site, r = window.CART.resumo(id), nome = (x) => (x.tipo === "rf" ? x.nome : x.cod);
    if (PEDE_ASSESSOR.test(t)) return respostaAssessor(id);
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

  // ok = o PIN conferiu (quem confere é o site ou o servidor, cada um do seu jeito)
  function confirmarPin(ok, ctx) {
    const sessao = ctx.sessao;
    if (Date.now() < sessao.bloqueio) return { erro: "Acesso bloqueado por alguns minutos." };
    if (ok) { sessao.ate = Date.now() + 10 * 60 * 1000; sessao.erros = 0; const p = sessao.pendente; sessao.pendente = null; const r = (p && intencao(p, ctx)) || { texto: "Pronto, confirmado. Pode perguntar.", botoes: BOTOES_MENU }; if (!r.depois) r.texto = "PIN confirmado. Valores liberados por 10 minutos.\n\n" + r.texto; return { ok: r }; }
    sessao.erros++;
    if (sessao.erros >= 3) { sessao.bloqueio = Date.now() + 15 * 60 * 1000; sessao.pendente = null; return { bloqueou: { texto: "PIN incorreto 3 vezes. Bloqueei o acesso aos valores por 15 minutos e avisei você por e-mail. Se não foi você, responda *SAIR*." } }; }
    return { erro: `PIN incorreto. Você tem mais ${3 - sessao.erros} tentativa(s).` };
  }
  async function responder(txt, ctx) {
    const sessao = ctx.sessao, site = () => ctx.site;
    const t = U.normaliza(txt).replace(/[?!.,;]+/g, " ").trim();
    // bloqueio por PIN errado
    if (Date.now() < sessao.bloqueio) return { texto: "Por segurança, o acesso aos valores está bloqueado por alguns minutos. Se não foi você, responda *SAIR* para desligar o assistente." };
    // PIN nunca é digitado na conversa (ficaria no histórico do celular)
    if (/^\d{4}$/.test(t) && sessao.pendente !== null) return { texto: "Por segurança, não digite o PIN na conversa, porque ele ficaria salvo no histórico. Toque em *Digitar PIN* para abrir o formulário protegido.", botoes: ["Digitar PIN"], pedirPin: true };
    if (/^(sair|parar|cancelar|desativar|stop)$/.test(t)) { if (ctx.sair) await ctx.sair(); return { texto: "Pronto, a Emília foi desligada neste número e seus alertas foram cancelados. Para voltar, é só ativar de novo na Área do Investidor." }; }
    if (!t || /^(oi|ola|menu|ajuda|inicio|bom dia|boa tarde|boa noite|opcoes|0)$/.test(t)) return { texto: `Oi! Eu sou a *Emília*, a assistente da Área do Investidor da B3. Posso mostrar seus números, mandar gráficos e tirar dúvidas sobre investimentos e sobre a Área do Investidor.\n\n${MENU}`, botoes: BOTOES_MENU };
    if (/^(6)$/.test(t) || /alerta|notifica|aviso/.test(t)) return { texto: `*Seus alertas ativos:*\n${ALERTAS.filter(([k]) => (ctx.alertas || {})[k]).map(([, n]) => "• " + n).join("\n") || "Nenhum"}\n\nPara mudar, use o painel ao lado na Área do Investidor.`, botoes: ["Menu"] };
    if (/^(7)$/.test(t) || /^(site|link|area do investidor|abrir)$/.test(t)) return { texto: `Acesse a Área do Investidor: ${site()}#/inicio` };
    if (/calendario/.test(t)) return { texto: `Calendário de proventos com data-com, data ex e pagamentos: ${site()}#/proventos/calendario` };
    // vem antes da recusa de recomendação: o resumo só reúne dados para o profissional analisar
    if (PEDE_ASSESSOR.test(t)) {
      if (!desbloqueado(ctx)) { sessao.pendente = t; return { texto: "Para montar o resumo, confirme que é você com o seu *PIN de 4 dígitos*.", botoes: ["Digitar PIN"], pedirPin: true }; }
      return respostaAssessor(ctx.id);
    }
    if (/comprar|vender|devo |recomenda|vale a pena|qual acao|melhor acao|investir em/.test(t)) return { texto: "Não posso recomendar compra ou venda. Essa regra protege você: a B3 é a bolsa, não uma consultoria.\n\nPosso explicar como um investimento funciona, mostrar seus números ou indicar um curso gratuito da B3 Educação. Para uma recomendação, procure um profissional certificado pela sua corretora." };
    if (/senha|cpf|token|codigo de acesso/.test(t)) return { texto: "Nunca peço senha, CPF ou código de acesso por aqui. Se alguém pedir em nome da B3, é golpe. Para trocar a senha, entre na Área do Investidor." };
    if (sensivel(t)) {
      if (!desbloqueado(ctx)) { sessao.pendente = t; return { texto: "Para mostrar valores, confirme que é você com o seu *PIN de 4 dígitos*. Ele é digitado num formulário protegido e não fica salvo na conversa.", botoes: ["Digitar PIN"], pedirPin: true }; }
      const r = intencao(t, ctx); if (r) return r;
    }
    // dúvidas gerais: mesma assistente da Área do Investidor (IA quando houver, respostas prontas no resto)
    let resp = null;
    try { if (ctx.ia) resp = await ctx.ia(txt); } catch (e) { resp = null; }
    if (!resp) resp = window.CHAT.local(txt);
    resp = resp.replace(/\[\[ir:([^\]]+)\]\]/g, (_, a) => `Ver no site: ${site()}#/${a.trim()}`).replace(/\[\[(tour|video):[^\]]+\]\]/g, "").replace(/modo demonstração/g, "WhatsApp").trim();
    return { texto: resp, botoes: ["Menu"] };
  }

  // Alertas iniciados pela B3 (na produção: modelos de mensagem aprovados pela Meta)
  function alerta(tipo, ctx) {
    const id = ctx.id, site = () => ctx.site, r = window.CART.resumo(id), its = K.itens(id, true);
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
    return { texto: T[tipo], botoes: tipo === "semana" ? ["Saldo", "Gráfico da carteira"] : ["Menu"] };
  }

  return { ALERTAS, MENU, BOTOES_MENU, PER, novaSessao, responder, confirmarPin, alerta, graficoPizza, graficoLinha };
})();
