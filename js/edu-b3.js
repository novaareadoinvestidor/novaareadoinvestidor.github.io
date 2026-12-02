/* Cursos reais da B3 Educação (https://edu.b3.com.br) + feed personalizado.
 * Usado pelo site (Aprender → Cursos B3) e pelo app (Cursos para você). Carregar depois de catalogo.js e antes de feed.js.
 *
 * Catálogo: levantado em 02/12/2026 nas páginas "Cursos" e "Tipos de investimentos" do B3 Educação.
 * Ficaram de fora os cursos para profissionais do mercado (BSM, Câmara, PLD, backoffice, Sinacor etc.).
 * Os títulos, níveis, durações e links são os do site; os resumos são nossos, curtos.
 *
 * Como o feed escolhe (EDU.feed):
 *  1. Perfil do investidor (conservador, moderado, arrojado): do questionário ou estimado pela carteira.
 *  2. Tipos de investimento que a pessoa TEM na carteira (com o peso de cada um).
 *  3. Nível de conhecimento (básico, intermediário, avançado), quando informado no questionário.
 * Não é recomendação de investimento: só indica conteúdo para entender o que já se tem e o próximo passo.
 */
window.EDU = (function () {
  const BASE = "https://edu.b3.com.br";
  const W = (slug) => `${BASE}/w/${slug}`;

  // Tipos de investimento: nome, página no B3 Educação e de quais itens da carteira eles vêm
  const TIPOS = {
    tesouro: { nome: "Tesouro Direto", url: BASE + "/tipos-de-investimentos/renda-fixa/tesouro-direto" },
    rendafixa: { nome: "CDB, LCI e LCA", url: BASE + "/tipos-de-investimentos/renda-fixa/cdb-lci-e-lca" },
    debenture: { nome: "Debêntures", url: BASE + "/tipos-de-investimentos/renda-fixa/debentures" },
    fundos: { nome: "Fundos de investimento", url: BASE + "/tipos-de-investimentos/renda-fixa/fundos-de-renda-fixa" },
    acoes: { nome: "Ações", url: BASE + "/tipos-de-investimentos/renda-variavel/acoes" },
    fii: { nome: "Fundos imobiliários (FIIs)", url: BASE + "/tipos-de-investimentos/renda-variavel/fii" },
    etf: { nome: "ETFs", url: BASE + "/tipos-de-investimentos/renda-variavel/etf" },
    bdr: { nome: "BDRs", url: BASE + "/tipos-de-investimentos/renda-variavel/bdr" },
    cripto: { nome: "ETFs de Criptomoedas", url: BASE + "/tipos-de-investimentos/renda-variavel/cripto" },
    internacional: { nome: "Investimento internacional", url: BASE + "/tipos-de-investimentos/renda-variavel/bdr" },
    derivativos: { nome: "Derivativos (opções e futuros)", url: BASE + "/tipos-de-investimentos/renda-variavel" },
    daytrade: { nome: "Day trade", url: BASE + "/day-trade" },
    ir: { nome: "Imposto de renda", url: BASE + "/educacao-financeira/cursos/imposto-de-renda" },
    planejamento: { nome: "Organização e planejamento", url: BASE + "/educacao-financeira/cursos/organizacao-e-planejamento" },
    previdencia: { nome: "Previdência", url: BASE + "/educacao-financeira/cursos/organizacao-e-planejamento" },
    comportamento: { nome: "Comportamento do investidor", url: BASE + "/educacao-financeira/cursos" },
  };
  // item da carteira (CONSOL.itens: campo "sub") → tipo do B3 Educação
  const DA_CARTEIRA = { Acoes: "acoes", FII: "fii", ETF: "etf", "Titulo publico": "tesouro", "ETF de Criptomoedas": "cripto", "Fundo de investimento": "fundos", CDB: "rendafixa", LCI: "rendafixa", LCA: "rendafixa", Debenture: "debenture" };
  // a página de Debêntures ainda não tem cursos: usamos os de renda fixa em geral
  const PARECIDOS = { debenture: ["rendafixa"], rendafixa: ["tesouro"], bdr: ["internacional"], internacional: ["bdr", "etf"] };

  // nivel: ini (básico) | int (intermediário) | ava (avançado) · perfis: con | mod | arr
  const C = (id, titulo, slug, formato, nivel, dur, perfis, tipos, resumo, extra = {}) => Object.assign({ id, titulo, url: W(slug), formato, nivel, dur, perfis, tipos, resumo }, extra);
  const CURSOS = [
    // ---- Primeiros passos e organização ----
    C("e01", "Comece por aqui: para investir", "comece-por-aqui-para-investir-curso", "Trilha", "ini", "", ["con", "mod", "arr"], ["planejamento", "rendafixa", "tesouro", "etf", "fundos"], "O primeiro passo: o que é investir, riscos e como escolher os primeiros produtos.", { inicio: true }),
    C("e02", "Começando a investir do zero", "trilha-comecando-a-investir-do-zero", "Trilha", "ini", "", ["con", "mod"], ["planejamento", "rendafixa"], "Trilha para quem nunca investiu: organizar o dinheiro e dar o primeiro passo com segurança.", { inicio: true }),
    C("e03", "Comece com pouco", "comece-com-pouco", "Masterclass", "ini", "", ["con", "mod"], ["planejamento", "rendafixa"], "Como começar com valores pequenos e ir aumentando os investimentos com o tempo."),
    C("e04", "O que vem depois da poupança?", "o-que-vem-depois-da-poupanca-1", "Curso", "ini", "", ["con"], ["rendafixa", "tesouro", "planejamento"], "Opções simples e seguras para quem quer sair da poupança e fazer o dinheiro render mais."),
    C("e05", "Juros e Inflação – A Dupla Dinâmica das Finanças", "juros-e-inflacao", "Curso", "ini", "", ["con", "mod"], ["rendafixa", "tesouro", "planejamento"], "Como juros e inflação mexem no seu bolso e no rendimento dos investimentos."),
    C("e06", "Finanças Pessoais: Rumo à Liberdade Financeira", "rumo-a-liberdade-financeira", "Curso", "ini", "", ["con", "mod"], ["planejamento"], "Organizar as contas, entender para onde vai o dinheiro e montar um orçamento."),
    C("e07", "Principais características do Mercado Financeiro", "principais-caracteristicas-do-mercado-financeiro", "Curso", "ini", "", ["con", "mod"], ["planejamento"], "Quem é quem no mercado financeiro e como o dinheiro circula entre as instituições."),
    C("e08", "Elas Bancam", "elas-bancam-1", "Trilha", "ini", "2 horas", ["con", "mod", "arr"], ["planejamento"], "Jornada de educação financeira pensada para mulheres."),
    C("e09", "Proteção do investidor", "protecao-do-investidor", "Curso", "ini", "", ["con", "mod"], ["planejamento", "comportamento"], "Como se proteger de golpes e entender os mecanismos de segurança do mercado."),
    C("e10", "Previdência Privada", "previdencia-privada", "Curso", "ini", "", ["con", "mod"], ["previdencia", "planejamento", "fundos"], "Como funciona a previdência complementar, PGBL, VGBL e o benefício no imposto."),
    C("e11", "Investimentos por objetivos", "investimentos-por-objetivos", "Masterclass", "int", "", ["con", "mod"], ["planejamento", "tesouro"], "Investir pensando em metas, com a visão do autor da ideia que deu origem ao Tesouro RendA+."),
    C("e12", "Planejamento Sucessório e Tributário", "planejamento-sucessorio-e-tributario", "Curso", "int", "", ["con", "mod"], ["ir", "planejamento"], "Como organizar o patrimônio para a família e reduzir custos com impostos."),
    // ---- Renda fixa e Tesouro ----
    C("e13", "Trilha – O que é e como investir no Tesouro Direto", "trilha-o-que-e-e-como-investir-no-tesouro-direto", "Trilha", "ini", "", ["con", "mod"], ["tesouro"], "Tipos de título (Selic, Prefixado, IPCA+), como comprar e quando vender."),
    C("e14", "Como investir em Renda Fixa", "como-investir-em-renda-fixa", "Curso", "ini", "", ["con", "mod"], ["rendafixa", "tesouro"], "O básico de CDB, LCI, LCA e Tesouro: rendimento, prazo, imposto e garantia do FGC."),
    C("e15", "Desvendando a Renda Fixa", "desvendando-a-renda-fixa", "Curso", "int", "", ["con", "mod"], ["rendafixa", "tesouro", "debenture"], "Tipos de título e estratégias para equilibrar rendimento e risco na renda fixa."),
    C("e16", "Renda Fixa além do Tesouro Direto", "renda-fixa-alem-do-tesouro-direto", "Masterclass", "int", "", ["con", "mod"], ["rendafixa", "debenture"], "Outras opções de renda fixa: debêntures, CRI, CRA e títulos bancários."),
    C("e17", "Renda Fixa além do tradicional", "renda-fixa-alem-do-tradicional", "Masterclass", "int", "", ["mod", "con"], ["rendafixa", "debenture"], "Características, riscos e retorno de produtos de renda fixa menos conhecidos."),
    C("e18", "Quanto vale seu investimento em Renda Fixa?", "quanto-vale-seu-investimento-em-renda-fixa-", "Curso", "int", "", ["con", "mod"], ["rendafixa", "tesouro", "fundos"], "Por que o valor da renda fixa muda no extrato: metodologias de cálculo e marcação a mercado."),
    C("e19", "Mercado de Renda Fixa", "mercado-de-renda-fixa", "Curso", "int", "", ["con", "mod"], ["rendafixa", "debenture"], "A renda fixa como base de segurança do patrimônio e porta de entrada no mercado."),
    // ---- Diversificação e produtos da bolsa ----
    C("e20", "Como diversificar seus investimentos", "como-diversificar-seus-investimentos", "Curso", "ini", "", ["con", "mod", "arr"], ["planejamento", "etf", "acoes", "rendafixa"], "Por que não concentrar tudo em um só investimento e como dividir a carteira."),
    C("e21", "Trilha – Produtos de Investimento B3", "trilha-produtos-de-investimento-b3", "Trilha", "ini", "", ["mod", "arr"], ["acoes", "fii", "etf", "bdr", "fundos", "rendafixa"], "Panorama dos produtos negociados na B3: como funcionam e pontos de atenção."),
    C("e22", "Os 8 pilares para viver de Renda", "os-8-pilares-para-viver-de-renda", "Masterclass", "int", "", ["mod"], ["planejamento", "fii", "rendafixa"], "Os pilares para construir renda passiva e independência financeira."),
    C("e23", "ESG: um novo jeito de investir", "esg-um-novo-jeito-de-investir", "Curso", "int", "", ["mod", "arr"], ["acoes", "fundos"], "O que é ESG e como considerar critérios ambientais e sociais nos investimentos."),
    // ---- Ações ----
    C("e24", "Análise Fundamentalista de Ações", "analise-fundamentalista-de-acoes", "Masterclass", "int", "", ["mod", "arr"], ["acoes"], "Como analisar uma empresa: balanço, lucro, dívida e múltiplos de preço."),
    C("e25", "Como escolher Fundos de Ações", "como-escolher-fundos-de-acoes", "Masterclass", "int", "", ["mod", "arr"], ["fundos", "acoes"], "O que observar em um fundo de ações: gestor, taxas, estratégia e histórico."),
    C("e26", "Empréstimo de Ativos", "empr%C3%A9stimo-de-ativos-b3", "Curso", "ini", "", ["mod", "arr"], ["acoes"], "Como ganhar um extra emprestando as ações que você já tem."),
    C("e27", "Análise Gráfica para Iniciantes", "analise-grafica-para-iniciantes", "Masterclass", "int", "", ["arr"], ["acoes", "daytrade"], "Primeiros passos para ler gráficos de preço e usar a análise técnica."),
    // ---- FIIs ----
    C("e28", "Aprenda o Beabá dos Fundos Imobiliários", "aprenda-o-beaba-dos-fundos-imobiliarios", "Curso", "int", "", ["mod", "arr", "con"], ["fii"], "Do zero: o que é um FII, tipos de fundo, rendimentos mensais e riscos."),
    C("e29", "Tudo sobre FIIs", "tudo-sobre-fiis", "Curso", "int", "", ["mod", "arr"], ["fii"], "Curso rápido com os pontos principais para investir em fundos imobiliários."),
    // ---- ETFs, BDRs e internacional ----
    C("e30", "Meu primeiro ETF", "meu_primeiro_etf", "Curso", "ini", "1 hora", ["mod", "con", "arr"], ["etf"], "Como funciona um ETF e por que ele facilita a diversificação com um único ativo."),
    C("e31", "ETF Week 2025", "etf-week-2025", "Evento", "int", "", ["mod", "arr"], ["etf", "internacional"], "Palestras sobre o universo dos ETFs na B3."),
    C("e32", "Meu primeiro BDR", "meu_primeiro_bdr", "Curso", "ini", "1 hora", ["mod", "arr"], ["bdr", "internacional"], "Primeiros passos para investir em empresas de fora do Brasil pela B3."),
    C("e33", "Diversificação Internacional na B3", "diversificacao.internacional.na.b3", "Curso", "int", "1 hora", ["mod", "arr"], ["internacional", "bdr", "etf"], "Como montar uma carteira mais resistente com BDRs e ETFs internacionais."),
    C("e34", "Estratégias para diversificação internacional", "estrategias-para-diversificacao-internacional", "Curso", "int", "", ["mod", "arr"], ["internacional", "etf"], "Estratégias de alocação internacional, em parceria com a BlackRock."),
    // ---- Cripto ----
    C("e35", "Futuro de Cripto na Prática, com Martha Matsumura", "futuro-de-cripto-na-pr%C3%A1tica-com-martha-matsumura", "Masterclass", "ini", "1 hora", ["arr"], ["cripto", "derivativos"], "Como funcionam os contratos de cripto na B3 e os cuidados antes de investir."),
    C("e36", "Futuro de Cripto na B3", "futuro-de-cripto-na-b3", "Curso", "int", "", ["arr"], ["cripto", "derivativos"], "Futuros de Bitcoin, Ethereum e Solana negociados na B3."),
    // ---- Derivativos e day trade ----
    C("e37", "Primeiros passos em Opções", "opcoes-para-iniciantes", "Curso", "ini", "", ["arr"], ["derivativos"], "O que são opções de compra e venda, de forma leve e didática."),
    C("e38", "Contrato Futuro de DI", "contrato-futuro-de-di", "Curso", "int", "", ["arr"], ["derivativos", "rendafixa"], "Como funciona o futuro de juros mais negociado do país."),
    C("e39", "Tudo sobre DAP – Futuro de Cupom IPCA", "tudo-sobre-dap-futuro-de-cupom-ipca-1", "Curso", "int", "", ["arr"], ["derivativos", "tesouro"], "O contrato futuro ligado à inflação: estrutura, vantagens e estratégias."),
    C("e40", "Opção de COPOM: como funciona", "op%C3%A7%C3%A3o-de-copom-como-funciona-1", "Curso", "int", "", ["arr"], ["derivativos", "rendafixa"], "Como negociar os cenários de decisão da Taxa Selic."),
    C("e41", "Novo Futuro de Ouro na B3", "novo-futuro-de-ouro-na-b3", "Curso", "int", "", ["arr"], ["derivativos"], "O ouro como proteção em tempos de incerteza, via contrato futuro."),
    C("e42", "Produtos Financeiros da B3", "produtos_financeiros_da_b3", "Curso", "ini", "1 hora", ["arr"], ["daytrade", "derivativos"], "Os principais produtos usados no day trade."),
    C("e43", "Gestão de Risco no Day Trade", "gestao_de_risco_no_day_trade", "Curso", "ini", "1 hora", ["arr"], ["daytrade", "comportamento"], "Como proteger o capital antes de pensar em ganhar."),
    // ---- IR e comportamento ----
    C("e44", "Imposto de Renda para seus Investimentos em bolsa", "imposto-de-renda-para-seus-investimentos-em-bolsa", "Masterclass", "int", "", ["con", "mod", "arr"], ["ir", "acoes", "fii", "etf"], "Como declarar ações, FIIs e ETFs no imposto de renda, passo a passo."),
    C("e45", "Vieses Comportamentais por CVM", "vieses-comportamentais-cvm", "Curso", "ini", "", ["con", "mod", "arr"], ["comportamento"], "As armadilhas da mente que levam a decisões ruins com dinheiro (conteúdo da CVM)."),
    C("e46", "Comportamento do Investidor", "comportamento-do-investidor", "Masterclass", "int", "", ["mod", "arr"], ["comportamento"], "Como emoções e padrões de pensamento afetam os resultados dos investimentos."),
  ];

  // ícone (linha) e cor de cada tipo, iguais no site e no app
  const ICONES = {
    tesouro: '<path d="M3 21h18M4 10h16M12 3 3 8h18z"/><path d="M6 10v8M10 10v8M14 10v8M18 10v8"/>',
    rendafixa: '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h4"/>',
    debenture: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',
    fundos: '<circle cx="12" cy="12" r="9"/><path d="M12 3v9l6.4 6.4"/>',
    acoes: '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 6-6"/><path d="M15 8h5v5"/>',
    fii: '<path d="M3 21h18M5 21V7l7-4 7 4v14"/><path d="M9 10h1M14 10h1M9 14h1M14 14h1M10 21v-3h4v3"/>',
    etf: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    bdr: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    internacional: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    cripto: '<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>',
    derivativos: '<path d="M3 12h3l3-8 6 16 3-8h3"/>',
    daytrade: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    ir: '<path d="M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
    planejamento: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18M8 15h3"/>',
    previdencia: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
    comportamento: '<path d="M9.5 3a4.5 4.5 0 0 0-4.4 5.4A4 4 0 0 0 6 16h1v3a2 2 0 0 0 2 2h2V3z"/><path d="M14.5 3a4.5 4.5 0 0 1 4.4 5.4A4 4 0 0 1 18 16h-1v3a2 2 0 0 1-2 2h-2"/>',
  };
  const CORES = { tesouro: "#0e7c86", rendafixa: "#c27c0e", debenture: "#a16207", fundos: "#7a3db8", acoes: "#06377b", fii: "#2e8b57", etf: "#2a6f97", bdr: "#4f6d9a", internacional: "#4f6d9a", cripto: "#c2410c", derivativos: "#9b2c5e", daytrade: "#9b2c5e", ir: "#334155", planejamento: "#0b56b8", previdencia: "#0e7c86", comportamento: "#5f7d1f" };
  const svg = (tipo, w = 22) => `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONES[tipo] || ICONES.planejamento}</svg>`;
  const cor = (tipo) => CORES[tipo] || "#0b56b8";
  // risco típico de cada tipo (1 = conservador, 2 = moderado, 3 = arrojado): avisa quando a carteira tem algo acima do perfil
  const RISCO = { tesouro: 1, rendafixa: 1, debenture: 1, fundos: 1, acoes: 2, fii: 2, etf: 2, bdr: 2, internacional: 2, cripto: 3, derivativos: 3, daytrade: 3 };
  const NIVEL_NOME = { ini: "Básico", int: "Intermediário", ava: "Avançado" };
  const PERFIL_NOME = { con: "Conservador", mod: "Moderado", arr: "Arrojado" };

  // ---------- Integra com o feed geral ("Para você"): troca os exemplos genéricos pelos cursos reais ----------
  const TEMA_FEED = { rendafixa: "renda fixa", debenture: "renda fixa", tesouro: "tesouro", fii: "fii", acoes: "acoes", etf: "etf", bdr: "internacional", internacional: "internacional", derivativos: "derivativos", daytrade: "derivativos", cripto: "derivativos", ir: "ir", planejamento: "planejamento", previdencia: "planejamento", comportamento: "planejamento", fundos: "renda fixa" };
  const CAT = window.CATALOGO;
  if (CAT && CAT.conteudos) {
    const generico = CAT.esferas.edu.url;
    const outros = CAT.conteudos.filter((c) => !(c.esfera === "edu" && c.url === generico));
    const reais = CURSOS.map((c) => ({ id: "edu-" + c.id, esfera: "edu", formato: c.formato === "Masterclass" || c.formato === "Trilha" || c.formato === "Evento" ? "Curso" : c.formato, dur: c.dur || c.formato, titulo: c.titulo, resumo: c.resumo, perfis: c.perfis, nivel: [c.nivel], temas: [...new Set(c.tipos.map((t) => TEMA_FEED[t]).filter(Boolean))], url: c.url }));
    // intercala cursos reais e os demais conteúdos (Bora Investir, Tesouro, serviços): em caso de empate, o feed mostra os dois
    const mix = []; for (let i = 0; i < Math.max(outros.length, reais.length); i++) { if (reais[i]) mix.push(reais[i]); if (outros[i]) mix.push(outros[i]); }
    CAT.conteudos.length = 0; mix.forEach((c) => CAT.conteudos.push(c));
  }

  // ---------- Carteira → tipos, com peso ----------
  function tiposDaCarteira(id) {
    const K = window.CONSOL; if (!K) return [];
    const its = K.itens(id, true), tot = its.reduce((a, x) => a + x.valor, 0) || 1, o = {};
    its.forEach((x) => { const t = DA_CARTEIRA[x.sub] || (x.classe === "Renda fixa" ? "rendafixa" : null); if (!t) return; o[t] = o[t] || { tipo: t, valor: 0, n: 0 }; o[t].valor += x.valor; o[t].n++; });
    return Object.values(o).map((g) => Object.assign(g, { nome: TIPOS[g.tipo].nome, pct: (g.valor / tot) * 100, url: TIPOS[g.tipo].url })).sort((a, b) => b.valor - a.valor);
  }

  /* feed(id, perfilEscolhido?) → { perfil, perfilProprio, origem, nivel, destaques[], porTipo[{tipo,nome,pct,url,cursos[]}], proximos[], total } */
  function feed(id, perfilEscolhido) {
    const pf = window.FEED ? window.FEED.perfilDe(id) : { perfil: "mod", origem: "inferido" };
    const perfil = perfilEscolhido || pf.perfil, nivel = pf.nivel || null;
    const cart = tiposDaCarteira(id), tem = new Map(cart.map((c) => [c.tipo, c]));
    const feitos = new Set((window.U && window.U.store.get("edu:vistos", [])) || []);
    const NIVEL_PERFIL = { con: 1, mod: 2, arr: 3 }[perfil];
    const pontua = (c) => {
      let s = 0; const motivos = [];
      const especulativo = ["derivativos", "daytrade"].includes(c.tipos[0]) && c.tipos[0] !== "cripto";
      const meus = especulativo ? [] : c.tipos.filter((t) => tem.has(t)).sort((x, y) => tem.get(y).pct - tem.get(x).pct);
      if (meus.length) { s += 3 + tem.get(meus[0]).pct / 12; motivos.push(`Você tem ${meus.slice(0, 2).map((t) => tem.get(t).nome).join(" e ")} na carteira`); }
      if (c.perfis.includes(perfil)) { s += 5; motivos.push(`Combina com o perfil ${PERFIL_NOME[perfil]}`); } else s -= 6;
      if (nivel) { if (c.nivel === nivel) { s += 2; motivos.push(`Nível ${NIVEL_NOME[nivel].toLowerCase()}`); } else if (nivel === "ini" && c.nivel !== "ini") s -= 2; }
      else if (c.nivel === "ini") s += 1;
      if (c.inicio && (perfil === "con" || nivel === "ini")) s += 2;
      if (feitos.has(c.id)) s -= 4;
      return Object.assign({}, c, { score: s, motivos, nivelNome: NIVEL_NOME[c.nivel], visto: feitos.has(c.id) });
    };
    const todos = CURSOS.map(pontua).sort((a, b) => b.score - a.score);
    const usados = new Set(), ESPECULATIVO = ["derivativos", "daytrade"];
    // 1) Pelo que tem na carteira: até 3 cursos específicos de cada tipo, sem repetir entre tipos
    const porTipo = cart.map((g) => {
      const alvo = [g.tipo].concat(PARECIDOS[g.tipo] || []);
      const ok = (c) => c.tipos.some((t) => alvo.includes(t)) && (g.tipo === "cripto" || !c.tipos.some((t) => ESPECULATIVO.includes(t)));
      const cand = todos.filter(ok).sort((x, y) => (y.tipos[0] === g.tipo) - (x.tipos[0] === g.tipo) || y.tipos.includes(g.tipo) - x.tipos.includes(g.tipo) || y.perfis.includes(perfil) - x.perfis.includes(perfil) || usados.has(x.id) - usados.has(y.id) || y.score - x.score);
      const novos = cand.filter((c) => !usados.has(c.id)), escolha = (novos.length >= 2 ? novos : cand).slice(0, 3);
      escolha.forEach((c) => usados.add(c.id));
      const motivo = `Você tem ${g.nome.split(" (")[0]}: ${g.pct.toFixed(0).replace(".", ",")}% da carteira`;
      return Object.assign({}, g, { cursos: escolha.map((c) => Object.assign({}, c, { motivos: [motivo].concat(c.motivos.filter((m) => !m.startsWith("Você tem"))) })), foraDoPerfil: (RISCO[g.tipo] || 1) > NIVEL_PERFIL });
    }).filter((g) => g.cursos.length);
    // 2) Para o perfil: cursos gerais do perfil que ainda não apareceram
    const destaques = todos.filter((c) => c.perfis.includes(perfil) && !usados.has(c.id) && !c.tipos.every((t) => ESPECULATIVO.includes(t) && perfil !== "arr")).slice(0, 6);
    destaques.forEach((c) => usados.add(c.id));
    // 3) Próximo passo: tipos que combinam com o perfil e ainda NÃO estão na carteira
    const proximos = todos.filter((c) => c.perfis.includes(perfil) && !usados.has(c.id) && !c.tipos.some((t) => tem.has(t)) && c.tipos.some((t) => TIPOS[t] && !["planejamento", "comportamento", "ir", "previdencia"].includes(t)))
      .slice(0, 4).map((c) => Object.assign({}, c, { motivos: [`Ainda não está na sua carteira: ${TIPOS[c.tipos[0]].nome}`].concat(c.motivos) }));
    return { perfil, perfilNome: PERFIL_NOME[perfil], perfilProprio: pf.perfil, origem: pf.origem, nivel, destaques, porTipo, proximos, carteira: cart, total: CURSOS.length };
  }
  const marcarVisto = (id) => { const U = window.U; if (!U) return; const s = new Set(U.store.get("edu:vistos", [])); s.add(id); U.store.set("edu:vistos", [...s]); };

  return { CURSOS, TIPOS, svg, cor, NIVEL_NOME, PERFIL_NOME, BASE, feed, tiposDaCarteira, marcarVisto, atualizado: "2026-12-02" };
})();
