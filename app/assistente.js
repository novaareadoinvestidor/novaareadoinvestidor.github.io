/* Assistente B3 — versão do aplicativo (o site continua usando ../js/chat.js, sem mudanças).
 * Pensada para quem tem pouca familiaridade com tecnologia:
 * - abre em tela cheia, com letra grande opcional (botão "Aa");
 * - aceita a pergunta por voz (microfone) e lê a resposta em voz alta ("Ouvir");
 * - sugestões em botões grandes e respostas em português simples, sem emojis.
 * Com o servidor (server.py) e credencial, usa o Claude de verdade (POST /api/chat); sem isso, responde no modo demonstração.
 */
window.CHAT = (function () {
  const U = window.U, K = window.CONSOL, C = window.CATALOGO, M = window.MERCADO;
  let hist = U.store.get("app:chatHist", []), modo = "verificando", aberto = false, falando = null, ouvindo = null;
  const fab = document.getElementById("aiFab"), painel = document.getElementById("aiPanel");
  const ic = (d, w = 22) => `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = {
    brilho: ic('<path d="M12 3l1.9 5.6 5.6 1.9-5.6 1.9L12 18l-1.9-5.6-5.6-1.9 5.6-1.9z"/><path d="M19 3v4M17 5h4"/>', 24),
    mic: ic('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>', 24),
    enviar: ic('<path d="M5 12h14M13 6l6 6-6 6"/>', 24),
    ouvir: ic('<path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>', 18),
    parar: ic('<rect x="6" y="6" width="12" height="12" rx="2"/>', 18),
    novo: ic('<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>', 20),
    fechar: ic('<path d="M6 6l12 12M18 6 6 18"/>', 22),
    seta: ic('<path d="m9 18 6-6-6-6"/>', 16),
  };
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;

  const SUG = {
    inicio: ["Quanto eu ganhei ou perdi em 30 dias?", "Quanto vou receber de proventos?", "Como eu uso este aplicativo?"],
    invest: ["Qual é o meu maior investimento?", "Estou bem diversificado?", "Explique o gráfico de pizza"],
    extrato: ["Como baixo meu extrato?", "O que é uma movimentação?", "Quanto recebi de proventos?"],
    graficos: ["Minha carteira rendeu mais que o CDI?", "O que é CDI?", "O que é aporte?"],
    proventos: ["Quanto vou receber?", "O que é data-com?", "O que é dividendo?"],
    bolsa: ["O que é o Ibovespa?", "Como ler esse gráfico?", "Como acompanho uma ação?"],
    ativo: ["O que significa P/L?", "Quando cai o próximo provento?", "Como ler esse gráfico?"],
    aulas: ["Por qual aula eu começo?", "O que é renda fixa?", "O que é uma ação?"],
    menu: ["Como escondo meus valores?", "Quem pode ver meus dados?", "Qual é o meu perfil?"],
  };
  const SUG_ALIAS = { "proventos/receber": "proventos", "proventos/radar": "proventos", eventos: "proventos", acompanhar: "bolsa", noticias: "aulas", relatorios: "extrato", ajuda: "inicio", perfil: "menu", avisos: "inicio" };
  const rotaAtual = () => (location.hash.replace(/^#\/?/, "") || "inicio");
  const baseSug = () => { const r = rotaAtual(), b = r.split("/")[0]; return SUG[r] ? r : SUG[b] ? b : SUG_ALIAS[r] || SUG_ALIAS[b] || "inicio"; };

  function contexto() {
    const id = window.APP.id(), r = window.CART.resumo(id), res = K.resultado(id, "30D"), its = K.itens(id, true);
    const pf = window.FEED.perfilDe(id);
    return {
      canal: "aplicativo de celular", tela: rotaAtual(), titulo_tela: (document.querySelector(".ap-h1") || {}).textContent || "",
      saldo_total: +res.fim.toFixed(2), ganho_30d: +res.ganho.toFixed(2), ganho_30d_pct: +res.pct.toFixed(2),
      distribuicao: K.porClasse(id).map((c) => `${c.nome}: ${c.pct.toFixed(1)}%`),
      maiores_investimentos: its.slice(0, 6).map((x) => `${x.tipo === "rf" ? x.nome : x.cod} R$ ${x.valor.toFixed(2)} (${x.pct.toFixed(1)}%)`),
      proventos_recebidos_12m: +r.recebidos12.reduce((a, p) => a + p.valor, 0).toFixed(2),
      proventos_a_receber: r.anunciados.map((p) => `${p.tk} R$ ${p.valor.toFixed(2)} em ${p.data}`),
      conta_pendente: r.pendInst || null,
      perfil: C.perfis[pf.perfil].nome + (pf.origem === "inferido" ? " (estimado pela carteira)" : ""),
      aulas_feitas: U.store.get("videos:feitos", []),
      data_base: M.BASE,
      estilo: "Responda em português simples, frases curtas, sem emojis. O público inclui pessoas idosas.",
    };
  }

  // ------------- Respostas locais (modo demonstração) -------------
  // ------------- Modo híbrido (economia de IA) -------------
  // Pergunta curta e direta sobre UM tema conhecido -> resposta pronta (sem chamar a IA, sem custo).
  // Comparações, "por que", vários temas na mesma frase ou tema desconhecido -> vai para a IA (quando o servidor está ligado).
  // As sugestões em botão são perguntas conhecidas: sempre resposta pronta.
  let sonda = null;
  const has = (t, ...ws) => { const ok = ws.some((w) => t.includes(w)); if (ok && sonda) { sonda.push(ws[0]); return false; } return ok; };
  const COMPLEXA = /(^|\s)(por que|porque|pq|diferenca|compar\w*|explique|explica melhor|e se|deveria|melhor|pior|simul\w*|teria|ganharia|se eu)(\s|$|\?)/;
  function temasDa(pergunta) { sonda = []; try { local(pergunta); } catch (e) {} const r = sonda; sonda = null; return r; }
  function respostaPronta(pergunta, sugestao) {
    const temas = temasDa(pergunta);
    if (sugestao) return temas.length ? local(pergunta) : null; // sugestão sem resposta pronta vai para a IA
    const t = U.normaliza(pergunta).replace(/[?!.,;:]/g, " ");
    if (t.split(/\s+/).filter(Boolean).length > 12 || COMPLEXA.test(" " + t + " ")) return null;
    return temas.length === 1 ? local(pergunta) : null;
  }
  const contarUso = (fonte) => { const u = U.store.get("chat:uso", { pronta: 0, ia: 0 }); if (fonte in u) { u[fonte]++; U.store.set("chat:uso", u); } };
  const rotuloFonte = (m) => (m.fonte === "pronta" ? '<span class="ai-fonte">Resposta rápida</span>' : m.fonte === "ia" ? '<span class="ai-fonte ia">Resposta da IA</span>' : "");
  function local(pergunta) {
    const t = " " + U.normaliza(pergunta) + " ", x = contexto(), brl = (v) => U.brl(v, true), id = window.APP.id();
    if (has(t, "ganh", "lucr", "perd", "rendeu", "resultado", "caiu", "subiu")) {
      if (has(t, "cdi")) return "Na tela Gráficos você compara a sua carteira com o CDI, o Ibovespa, a inflação e o dólar, nos últimos 12 meses. Se a sua linha está acima da do CDI, você ganhou mais do que a renda fixa básica.\n[[ir:graficos]]";
      const ct = K.contribuicao(id, "30D"), mais = ct[0], menos = ct[ct.length - 1], nm = (i) => (i.tipo === "rf" ? i.nome : i.cod);
      return `Nos últimos 30 dias, a sua carteira ${x.ganho_30d >= 0 ? "ganhou" : "perdeu"} ${brl(Math.abs(x.ganho_30d))}, ou seja, ${x.ganho_30d >= 0 ? "+" : "−"}${U.num(Math.abs(x.ganho_30d_pct), 2)}%.\n\nO investimento que mais ajudou foi ${nm(mais)} (${brl(mais.ganho)}). O que mais atrapalhou foi ${nm(menos)} (${brl(menos.ganho)}).\n\nEsse valor é só a variação dos preços. O dinheiro que você colocou ou tirou não entra na conta.\n[[ir:invest]]`;
    }
    if (has(t, "saldo", "patrimonio", "quanto eu tenho", "total", "minha carteira")) return `Hoje você tem ${brl(x.saldo_total)} investidos, somando a B3 e as instituições conectadas.\n\nComo está dividido: ${x.distribuicao.join("; ")}.\n[[ir:invest]]`;
    if (has(t, "maior investimento", "maior ativo", "concentr", "diversific")) {
      const top = K.itens(id, true)[0];
      return `O seu maior investimento é ${top.tipo === "rf" ? top.nome : top.cod}, com ${U.num(top.pct, 1)}% da carteira.${top.pct > 30 ? "\n\nIsso é bastante concentrado: se ele cair, o total sente muito. Dividir entre vários investimentos ajuda a reduzir esse risco." : "\n\nNenhum investimento passa de 30% do total. Isso é sinal de que o dinheiro está bem dividido."}\n[[video:diversificar]]`;
    }
    if (has(t, "data-com", "data com", "datacom", "data ex")) return "Data-com é o último dia para ter a ação e garantir o provento. Funciona como uma lista de convidados: quem tem a ação no fim desse dia, recebe.\n\nNo dia seguinte, chamado data ex, quem compra já não recebe aquele pagamento.\n[[ir:proventos/radar]] [[video:dividendos]]";
    if (has(t, "dividendo", "jcp", "juros sobre")) return "Dividendo é a parte do lucro que a empresa divide com quem tem as ações. JCP (juros sobre capital próprio) é parecido, mas tem desconto de imposto de renda. Os dois caem direto na sua conta da corretora.\n[[ir:proventos]] [[video:dividendos]]";
    if (has(t, "receber", "provento", "rendimento")) {
      const an = window.CART.resumo(id).anunciados.slice().sort((a, b) => (a.data < b.data ? -1 : 1));
      return an.length ? `Você tem ${an.length} ${an.length > 1 ? "pagamentos anunciados" : "pagamento anunciado"}:\n${an.map((p) => `- ${p.tk}: ${brl(p.valor)} em ${U.data(p.data)}`).join("\n")}\n\nNos últimos 12 meses você já recebeu ${brl(x.proventos_recebidos_12m)}.\n[[ir:proventos/receber]]` : `Não há proventos anunciados agora. Nos últimos 12 meses você recebeu ${brl(x.proventos_recebidos_12m)}.\n[[ir:proventos]]`;
    }
    if (has(t, "ibovespa", "ibov", "indice")) return "O Ibovespa é o termômetro da bolsa brasileira. Ele mostra como foram, em média, as ações mais negociadas. Se ele sobe, a maioria das grandes empresas subiu no dia.\n\nNa aba Bolsa você vê o Ibovespa ao vivo, além das bolsas dos Estados Unidos, do dólar e das criptomoedas.\n[[ir:bolsa]]";
    if (has(t, "grafico", " ler ")) return "Para ler o gráfico: a linha de baixo mostra o tempo e a da direita mostra o preço. Se a linha sobe, o preço subiu.\n\nToque nos botões 1D, 1M, 1A ou 5A para ver um dia, um mês, um ano ou cinco anos. Toque e arraste o dedo sobre a linha para ver o preço de cada dia.\n[[ir:bolsa]]";
    if (has(t, "pizza", "rosca", "divisao", "distribuicao")) return `O gráfico de pizza mostra como o seu dinheiro está dividido. Cada fatia é um tipo de investimento: ${x.distribuicao.join("; ")}.\n\nNa Carteira você pode ver a pizza por produto, por classe ou por instituição.\n[[ir:invest]]`;
    if (has(t, "cdi")) return "CDI é a taxa que os bancos usam para emprestar dinheiro entre si. Ela serve de régua para a renda fixa: um investimento que rende \"100% do CDI\" acompanha essa taxa.\n\nComparar a sua carteira com o CDI mostra se valeu a pena correr mais risco.\n[[ir:graficos]]";
    if (has(t, "aporte")) return "Aporte é o dinheiro novo que você coloca nos investimentos. Na tela Gráficos, a linha de aportes mostra quanto você colocou; a diferença para o patrimônio é o que os investimentos renderam.\n[[ir:graficos]]";
    if (has(t, "renda fixa", "tesouro", "cdb", "lci", "lca")) return "Renda fixa é emprestar dinheiro e receber de volta com juros combinados. No Tesouro Direto você empresta para o governo; no CDB, LCI e LCA, para bancos. É o tipo de investimento mais previsível.\n[[video:rendafixa]]";
    if (has(t, "acao", "acoes")) return "Uma ação é um pedacinho de uma empresa. Quem compra vira sócio: pode ganhar quando a empresa cresce e quando ela distribui lucros. O preço muda todos os dias.\n[[video:acao]]";
    if (has(t, "cripto", "bitcoin", "btc", "ethereum")) return "A B3 não vende criptomoedas diretamente. Na bolsa existem ETFs de Criptomoedas: fundos negociados como uma ação, que acompanham o preço de moedas como o Bitcoin. O preço varia muito, então o risco é alto.\n[[video:cripto]]";
    if (has(t, "p/l", " pl ", "indicador", "p/vp", "dividend yield", " roe ")) return "P/L é o preço dividido pelo lucro: em quantos anos o lucro \"pagaria\" a ação. P/VP compara o preço com o patrimônio da empresa. Dividend yield é quanto ela pagou de proventos em 12 meses, comparado ao preço.\n\nVocê encontra esses números na página de cada ação.\n[[ir:bolsa]]";
    if (has(t, "perfil", "suitability", "questionario")) return `O seu perfil de investidor é ${x.perfil}. Ele ajuda a escolher os conteúdos que aparecem para você. Quer refazer? São 8 perguntas rápidas.\n[[ir:perfil]]`;
    if (has(t, "aula", "video", "comec", "iniciante", "aprender", "leigo")) { const f = new Set(x.aulas_feitas), p = window.VIDEOS.AULAS.find((a) => !f.has(a.id)) || window.VIDEOS.AULAS[0]; return `Sugiro começar pela aula "${p.titulo}". Ela dura 1 minuto, tem narração e termina com uma pergunta rápida.\n[[video:${p.id}]] [[ir:aulas]]`; }
    if (has(t, "export", "extrato", "csv", "planilha", "baixar", "baixo")) return "Para baixar seus dados, toque em Menu e depois em Relatórios. Lá você baixa a posição, as movimentações e os proventos. O arquivo abre no Excel.\n\nO extrato também tem um botão de baixar no final da tela.\n[[ir:relatorios]] [[ir:extrato]]";
    if (has(t, "imposto", " ir ", "informe", "declara")) return "O informe de rendimentos da B3 ajuda na declaração do imposto de renda, mas não inclui taxas da corretora nem lucro com vendas. Ele fica na versão para computador, em Relatórios.\n[[ir:relatorios]]";
    if (has(t, "conect", "corretora", "open finance", "adicionar conta")) return "As suas contas são encontradas pelo seu CPF. Para incluir outra corretora ou banco, a autorização é feita no aplicativo da própria instituição. Nunca pedimos a sua senha aqui.";
    if (has(t, "quem pode", "permiss", "privacidade", "dados", "seguran")) return "Só as instituições que você autorizou podem ver os seus dados, e você pode tirar a autorização quando quiser. Neste protótipo, nada do que você digita sai do seu aparelho.\n[[ir:termos]]";
    if (has(t, "acompanh", "alerta", "favorit", "estrela")) return "Para acompanhar uma ação sem comprar, abra a página dela e toque na estrela. Ela passa a aparecer na Lista de acompanhamento, no Menu.\n[[ir:acompanhar]]";
    if (has(t, "ocultar", "esconder", "escondo", "olho")) return "Toque no desenho de olho, no alto da tela, para esconder todos os valores. Toque de novo para mostrar. É útil em lugares com outras pessoas por perto.";
    if (has(t, "letra", "fonte", "enxergar", "ver melhor", "aumentar")) return "Para aumentar a letra desta conversa, toque no botão \"Aa\" no alto. Você também pode tocar em \"Ouvir\" embaixo de cada resposta para eu ler em voz alta.";
    if (has(t, "comprar", "vender", "devo", "recomenda", "vale a pena", "investir em")) return "Não posso recomendar comprar ou vender investimentos. Posso explicar como cada um funciona, mostrar os seus números e indicar uma aula para você decidir com mais segurança.\n[[ir:aulas]]";
    if (has(t, "como uso", "como usar", "usar este", "ajuda", "nao sei", "passo a passo", "aplicativo", "app")) return "O aplicativo tem cinco botões na parte de baixo:\n- Início: resumo do seu dinheiro.\n- Carteira: tudo o que você tem, dividido por tipo.\n- Proventos: o que você recebeu e o que vai receber.\n- Bolsa: Ibovespa, dólar e outras cotações ao vivo.\n- Menu: aulas, relatórios e configurações.\n\nO botão azul que você está apertando fica sempre aí. Pode me perguntar qualquer coisa, por escrito ou falando.\n[[ir:ajuda]]";
    if (has(t, " oi ", " ola ", "bom dia", "boa tarde", "boa noite", "obrigad")) return `Olá! Estou aqui para ajudar. Hoje você tem ${brl(x.saldo_total)} investidos. Pode perguntar o que quiser, por escrito ou tocando no microfone.`;
    return "Ainda não sei responder isso no modo de demonstração. Tente perguntar sobre o seu saldo, quanto ganhou, proventos, data-com, gráficos ou como usar o aplicativo.\n[[ir:ajuda]]";
  }

  // ------------- Ações dentro das respostas (abrem telas do app) -------------
  const ROTA_APP = { carteira: "invest", "carteira/rentabilidade": "graficos", mercado: "bolsa", "mercado/meus": "bolsa", aprender: "aulas", conta: "menu", "conta/contas": "menu", "conta/permissoes": "termos", "relatorios/informes": "relatorios", "proventos/calendario": "eventos", calendario: "eventos", recebimentos: "proventos", "para-voce": "noticias", tutoriais: "ajuda" };
  const TOUR_APP = { ativo: "bolsa", acompanhamento: "acompanhar", "primeiros-passos": "ajuda" };
  const NOMES = { inicio: "Início", invest: "Carteira", extrato: "Extrato", graficos: "Gráficos", proventos: "Proventos", "proventos/receber": "Proventos a receber", "proventos/radar": "Radar de proventos", bolsa: "Bolsa", eventos: "Eventos", noticias: "Notícias", aulas: "Aulas", acompanhar: "Lista de acompanhamento", relatorios: "Relatórios", menu: "Menu", ajuda: "Central de ajuda", termos: "Política e termos", perfil: "Meu perfil", avisos: "Avisos" };
  const alvoApp = (tipo, alvo) => (tipo === "tour" ? TOUR_APP[alvo] || "ajuda" : ROTA_APP[alvo] || alvo);
  function rotulo(tipo, alvo) {
    if (tipo === "video") { const v = window.VIDEOS.AULAS.find((x) => x.id === alvo); return "Assistir: " + (v ? v.titulo : "aula"); }
    const r = alvoApp(tipo, alvo); return r.startsWith("ativo/") ? "Abrir " + r.split("/")[1] : "Abrir " + (NOMES[r] || NOMES[r.split("/")[0]] || r);
  }
  function executar(tipo, alvo) {
    if (tipo === "video") return window.VIDEOS.abrir(alvo);
    fechar(); location.hash = "#/" + alvoApp(tipo, alvo);
  }
  function separar(txt) { const acoes = []; const limpo = txt.replace(/\[\[(ir|tour|video):([^\]]+)\]\]/g, (_, a, b) => { acoes.push([a, b.trim()]); return ""; }).replace(/\p{Extended_Pictographic}️?/gu, "").trim(); return { limpo, acoes }; }

  function desenhar() {
    const box = document.getElementById("aiMsgs"); if (!box) return;
    box.innerHTML = hist.map((m, i) => {
      if (m.role === "user") return `<div class="msg me">${U.esc(m.content)}</div>`;
      const { limpo, acoes } = separar(m.content);
      return `<div class="msg bot"><div class="txt">${U.esc(limpo)}</div>${rotuloFonte(m)}${acoes.length ? `<div class="acts">${acoes.map(([a, b]) => `<button type="button" data-a="${a}" data-b="${U.esc(b)}">${U.esc(rotulo(a, b))}${IC.seta}</button>`).join("")}</div>` : ""}${"speechSynthesis" in window ? `<button type="button" class="ouvir" data-ouvir="${i}" aria-pressed="${falando === i}">${falando === i ? IC.parar + " Parar" : IC.ouvir + " Ouvir resposta"}</button>` : ""}</div>`;
    }).join("") + (hist.length && hist[hist.length - 1].role === "assistant" ? `<div class="ai-sugs" id="aiSugs"></div>` : "");
    box.querySelectorAll("[data-a]").forEach((b) => (b.onclick = () => executar(b.dataset.a, b.dataset.b)));
    box.querySelectorAll("[data-ouvir]").forEach((b) => (b.onclick = () => ouvir(+b.dataset.ouvir)));
    box.scrollTop = box.scrollHeight;
    sugestoes();
  }
  function sugestoes() {
    const el = document.getElementById("aiSugs"); if (!el) return;
    el.innerHTML = `<span class="ai-sugs-t">Você pode perguntar</span>` + SUG[baseSug()].map((s) => `<button type="button">${U.esc(s)}</button>`).join("");
    el.querySelectorAll("button").forEach((b) => (b.onclick = () => enviar(b.textContent, true)));
  }

  // ------------- voz -------------
  function ouvir(i) {
    const ss = window.speechSynthesis; ss.cancel();
    if (falando === i) { falando = null; desenhar(); return; }
    const u = new SpeechSynthesisUtterance(separar(hist[i].content).limpo.replace(/\n- /g, ". ").replace(/R\$ ?/g, "") + "");
    u.lang = "pt-BR"; u.rate = 0.92;
    const voz = ss.getVoices().find((v) => /pt[-_]BR/i.test(v.lang)); if (voz) u.voice = voz;
    u.onend = u.onerror = () => { falando = null; desenhar(); };
    falando = i; desenhar(); ss.speak(u);
  }
  function microfone() {
    const b = document.getElementById("aiMic"), inp = document.getElementById("aiIn");
    if (!SR) { U.toast("Para falar, use o microfone do teclado do celular"); inp.focus(); return; }
    if (ouvindo) { ouvindo.stop(); return; }
    const r = new SR(); r.lang = "pt-BR"; r.interimResults = true; r.maxAlternatives = 1; ouvindo = r;
    b.classList.add("on"); inp.placeholder = "Pode falar, estou ouvindo…";
    r.onresult = (e) => { inp.value = [...e.results].map((x) => x[0].transcript).join(""); };
    r.onerror = () => U.toast("Não consegui ouvir. Tente de novo ou escreva a pergunta.");
    r.onend = () => { ouvindo = null; b.classList.remove("on"); inp.placeholder = "Digite sua pergunta"; if (inp.value.trim()) { enviar(inp.value); inp.value = ""; } };
    try { r.start(); } catch (e) { ouvindo = null; b.classList.remove("on"); }
  }

  async function enviar(txt, sugestao) {
    txt = (txt || "").trim(); if (!txt) return;
    hist.push({ role: "user", content: txt }); desenhar();
    const box = document.getElementById("aiMsgs"); box.insertAdjacentHTML("beforeend", '<div class="msg bot" id="aiTyping"><span class="typing"><i></i><i></i><i></i></span></div>'); box.scrollTop = box.scrollHeight;
    let resposta = null, fonte = "demo";
    if (modo === "ia") {
      resposta = respostaPronta(txt, sugestao);
      if (resposta) { fonte = "pronta"; await new Promise((r) => setTimeout(r, 300)); }
      else {
        try {
          const r = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ mensagens: hist.slice(-20).map(({ role, content }) => ({ role, content })), contexto: contexto() }) });
          const j = await r.json(); if (r.ok && j.texto) { resposta = j.texto; fonte = "ia"; }
        } catch (e) { resposta = null; }
      }
    } else await new Promise((r) => setTimeout(r, 500));
    if (!resposta) { resposta = local(txt); fonte = modo === "ia" ? "pronta" : "demo"; }
    contarUso(fonte);
    const t = document.getElementById("aiTyping"); if (t) t.remove();
    hist.push({ role: "assistant", content: resposta, fonte }); hist = hist.slice(-40); U.store.set("app:chatHist", hist); desenhar();
  }

  function montar() {
    const grande = U.store.get("app:chatGrande", false);
    painel.classList.toggle("grande", grande);
    painel.innerHTML = `<div class="ai-head"><div class="av" aria-hidden="true">${IC.brilho}</div><div class="ai-head-t"><b>Emília</b><small id="aiModo"><i></i>verificando…</small></div>
        <button type="button" class="ai-hb" id="aiFonte" aria-pressed="${grande}" aria-label="Aumentar a letra">Aa</button>
        <button type="button" class="ai-hb" id="aiLimpar" aria-label="Começar nova conversa">${IC.novo}</button>
        <button type="button" class="ai-hb ai-x" id="aiX" aria-label="Fechar a assistente">${IC.fechar}</button></div>
      <div class="ai-msgs" id="aiMsgs" aria-live="polite"></div>
      <form class="ai-form" id="aiForm"><button type="button" class="ai-mic" id="aiMic" aria-label="Falar a pergunta">${IC.mic}</button><input id="aiIn" placeholder="Digite sua pergunta" aria-label="Sua pergunta para a assistente" autocomplete="off" enterkeyhint="send"><button class="ai-send" aria-label="Enviar pergunta">${IC.enviar}</button></form>
      <div class="ai-foot">A assistente explica e orienta. Ela não recomenda investimentos.</div>`;
    document.getElementById("aiX").onclick = fechar;
    document.getElementById("aiFonte").onclick = (e) => { const g = !painel.classList.contains("grande"); painel.classList.toggle("grande", g); e.currentTarget.setAttribute("aria-pressed", g); U.store.set("app:chatGrande", g); U.toast(g ? "Letra grande ligada" : "Letra normal"); };
    document.getElementById("aiLimpar").onclick = () => { window.speechSynthesis && speechSynthesis.cancel(); falando = null; boasVindas(); };
    document.getElementById("aiMic").onclick = microfone;
    document.getElementById("aiForm").onsubmit = (e) => { e.preventDefault(); const i = document.getElementById("aiIn"); enviar(i.value); i.value = ""; };
    if (!hist.length) boasVindas(); else desenhar();
    fetch("/api/status").then((r) => r.json()).then((j) => { modo = j.ia ? "ia" : "demo"; rotuloModo(); }).catch(() => { modo = "demo"; rotuloModo(); });
  }
  function rotuloModo() { const el = document.getElementById("aiModo"); if (el) el.innerHTML = modo === "ia" ? "<i></i>Online · modo híbrido" : '<i style="background:#f59e0b"></i>Demonstração'; }
  function boasVindas() {
    const x = contexto(), n = (U.store.get("app:nome", "") || "").trim();
    hist = [{ role: "assistant", content: `Olá${n ? ", " + n : ""}! Eu sou a Emília, a assistente da B3, e estou aqui para ajudar.\n\nHoje você tem ${U.brl(x.saldo_total, true)} investidos. Nos últimos 30 dias, a carteira ${x.ganho_30d >= 0 ? "ganhou" : "perdeu"} ${U.brl(Math.abs(x.ganho_30d), true)}.\n\nVocê pode escrever a pergunta, tocar no microfone para falar, ou escolher uma das sugestões abaixo.` }];
    U.store.set("app:chatHist", hist); desenhar();
  }
  function abrir(pergunta) {
    if (!painel.innerHTML) montar();
    aberto = true; document.body.classList.add("chat-open"); painel.setAttribute("aria-hidden", "false"); fab.setAttribute("aria-expanded", "true");
    U.store.set("app:chatVisto", true); document.body.classList.remove("ap-dica-chat");
    sugestoes(); desenhar();
    if (pergunta) enviar(pergunta, true);
  }
  function fechar() {
    aberto = false; document.body.classList.remove("chat-open"); painel.setAttribute("aria-hidden", "true"); fab.setAttribute("aria-expanded", "false");
    if (window.speechSynthesis) speechSynthesis.cancel(); falando = null; if (ouvindo) ouvindo.stop();
  }
  fab.addEventListener("click", () => abrir());
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-ask]"); if (b) { e.preventDefault(); abrir(b.dataset.ask || ""); } });
  window.addEventListener("hashchange", () => { if (aberto) sugestoes(); });
  window.addEventListener("hashchange", () => { if (!aberto && painel.innerHTML) desenhar(); });
  return { abrir, fechar, local, contexto, microfone: () => { abrir(); setTimeout(microfone, 300); } };
})();
