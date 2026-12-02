/* Cursos reais da B3 Educação (https://edu.b3.com.br) + feed personalizado.
 * Usado pelo site (Aprender → Cursos B3) e pelo app (Cursos para você). Carregar depois de catalogo.js e antes de feed.js.
 *
 * Catálogo: levantado em 02/12/2026 nas páginas "Cursos" e "Tipos de investimentos" do B3 Educação.
 * Ficaram de fora os cursos para profissionais do mercado (BSM, Câmara, PLD, backoffice, Sinacor etc.).
 * Título, nível, duração, descrição, thumb (imagem servida pelo próprio B3 Educação) e link são EXATAMENTE os do site.
 * Nada é escrito por nós: só a classificação interna (perfis e tipos), que não aparece na tela.
 *
 * Como o feed escolhe (EDU.feed):
 *  1. Perfil do investidor (conservador, moderado, agressivo): do questionário ou estimado pela carteira.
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
    C("e01", "Comece por aqui: para investir", "comece-por-aqui-para-investir-curso", "Trilha", "ini", "", ["con", "mod", "arr"], ["planejamento", "rendafixa", "tesouro", "etf", "fundos"], "O seu primeiro passo rumo a liberdade financeira!", { inicio: true, img: "https://edu.b3.com.br/documents/d/guest/comece-por-aqui-para-investir-2-jpg-1" }),
    C("e02", "Começando a investir do zero", "trilha-comecando-a-investir-do-zero", "Trilha", "ini", "", ["con", "mod"], ["planejamento", "rendafixa"], "Essa trilha é ideal para quem deseja dar os primeiros passos no mundo dos investimentos.", { inicio: true, img: "https://edu.b3.com.br/documents/d/guest/001_comecando-a-investir-do-zero" }),
    C("e03", "Comece com pouco", "comece-com-pouco", "Masterclass", "ini", "", ["con", "mod"], ["planejamento", "rendafixa"], "Descubra como começar a investir com pouco e expandir seus investimentos ao longo do tempo. Seja você um estudante, jovem profissional ou alguém que deseja investir com cautela, aprenda com Murilo Duarte.", { img: "https://edu.b3.com.br/documents/d/guest/melver-comece-com-pouco-1-jpg" }),
    C("e04", "O que vem depois da poupança?", "o-que-vem-depois-da-poupanca-1", "Curso", "ini", "", ["con"], ["rendafixa", "tesouro", "planejamento"], "Neste curso, você conhecerá as diferentes opções de investimento disponíveis após a poupança e entender como fazer seu dinheiro trabalhar para você, falaremos sobre algumas opções de investimento e como escolher a melhor estratégia para alcançar seus objetivos financeiros.", { img: "https://edu.b3.com.br/documents/d/guest/thumb_detalhedeconteudo-16-" }),
    C("e05", "Juros e Inflação – A Dupla Dinâmica das Finanças", "juros-e-inflacao", "Curso", "ini", "", ["con", "mod"], ["rendafixa", "tesouro", "planejamento"], "Você já parou para pensar como os juros e a inflação afetam o seu dia a dia?", { img: "https://edu.b3.com.br/documents/d/guest/juros-e-inflacao-thumb-nova-1-jpg" }),
    C("e06", "Finanças Pessoais: Rumo a Liberdade Financeira", "rumo-a-liberdade-financeira", "Curso", "ini", "", ["con", "mod"], ["planejamento"], "Aprenda a organizar suas contas, entender para onde vai seu dinheiro e planejar seu orçamento em apenas alguns passos.", { img: "https://edu.b3.com.br/documents/d/guest/financas-pessoais-liferay-com-texto-jpg" }),
    C("e07", "Principais características do Mercado Financeiro", "principais-caracteristicas-do-mercado-financeiro", "Curso", "ini", "", ["con", "mod"], ["planejamento"], "O mercado financeiro é o conjunto de instituições e agentes que transacionam recursos. O seguinte curso irá te auxiliar no entendimento da dinâmica desse mercado, o que é importante para maior acertividade.", { img: "https://edu.b3.com.br/documents/d/guest/thumb_detalhedeconteudo-22-" }),
    C("e08", "Elas Bancam", "elas-bancam-1", "Trilha", "ini", "2 horas", ["con", "mod", "arr"], ["planejamento"], "Uma jornada de educação financeira para mulheres.", { img: "https://edu.b3.com.br/documents/d/guest/banner_liferay_ct_desktop-png" }),
    C("e09", "Proteção do investidor", "protecao-do-investidor", "Curso", "ini", "", ["con", "mod"], ["planejamento", "comportamento"], "Investir é uma maneira de fazer seu dinheiro crescer, mas também envolve riscos. Neste curso, você verá importância da proteção do investidor e algumas das medidas de proteção disponíveis, para que você possa investir com segurança e confiança.", { img: "https://edu.b3.com.br/documents/d/guest/thumb_detalhedeconteudo-21-" }),
    C("e10", "Previdência Privada", "previdencia-privada", "Curso", "ini", "", ["con", "mod"], ["previdencia", "planejamento", "fundos"], "A previdência privada é um curso essencial para quem deseja entender e aproveitar os benefícios da previdência complementar.", { img: "https://edu.b3.com.br/documents/d/guest/previdencia-privada-jpg" }),
    C("e11", "Investimentos por objetivos", "investimentos-por-objetivos", "Masterclass", "int", "", ["con", "mod"], ["planejamento", "tesouro"], "Neste episódio, convidamos Arun Muralidhar, PhD em Economia e Finanças no MIT e autor do Selfies, que originaram o Tesouro Direto RendA+.", { img: "https://edu.b3.com.br/documents/d/guest/placeholder_002_aberta" }),
    C("e12", "Planejamento Sucessório e Tributário", "planejamento-sucessorio-e-tributario", "Curso", "int", "", ["con", "mod"], ["ir", "planejamento"], "A B3 convidou a Ricca Associados para elaborar um curso exclusivo de Planejamento Sucessório e Tributário.", { img: "https://edu.b3.com.br/documents/d/guest/cp010_planejamento_sucessorio_e_tributario_v1-jpg" }),
    // ---- Renda fixa e Tesouro ----
    C("e13", "Trilha - O que é e como investir no Tesouro Direto", "trilha-o-que-e-e-como-investir-no-tesouro-direto", "Trilha", "ini", "", ["con", "mod"], ["tesouro"], "Nesta trilha, você aprenderá os conceitos básicos sobre o Tesouro Direto, incluindo como funciona, quais são os tipos de títulos disponíveis e como investir de forma segura e rentável.", { img: "https://edu.b3.com.br/documents/d/guest/ti3_o-que-e-e-como-investir-no-tesouro-direto_m4_aberta_v4" }),
    C("e14", "Como investir em Renda Fixa", "como-investir-em-renda-fixa", "Curso", "ini", "", ["con", "mod"], ["rendafixa", "tesouro"], "Saiba tudo sobre o investimento em Renda Fixa.", { img: "https://edu.b3.com.br/documents/d/guest/ci027_como-investir-em-renda-fixa_m4_aberta_v5" }),
    C("e15", "Desvendando a Renda Fixa", "desvendando-a-renda-fixa", "Curso", "int", "", ["con", "mod"], ["rendafixa", "tesouro", "debenture"], "Aprenda os conceitos básicos, tipos de títulos e estratégias de investimento para maximizar retornos e minimizar riscos.", { img: "https://edu.b3.com.br/documents/d/guest/cp002_desvendando-a-renda-fixa_m9_aberta_v2" }),
    C("e16", "Renda Fixa além do Tesouro Direto", "renda-fixa-alem-do-tesouro-direto", "Masterclass", "int", "", ["con", "mod"], ["rendafixa", "debenture"], "Oportunidade imperdível para aprender sobre outras opções de investimento em renda fixa, além do tradicional Tesouro Direto.", { img: "https://edu.b3.com.br/documents/d/guest/m12_pedro-boainain_aberto_v1" }),
    C("e17", "Renda Fixa além do tradicional", "renda-fixa-alem-do-tradicional", "Masterclass", "int", "", ["mod", "con"], ["rendafixa", "debenture"], "Aprenda sobre diferentes tipos de investimentos de renda fixa, suas características, riscos e potencial de retorno, e amplie suas opções para maximizar seus ganhos financeiros.", { img: "https://edu.b3.com.br/documents/d/guest/m8_marilia-fontes_aberta_v1" }),
    C("e18", "Quanto vale seu investimento em Renda Fixa?", "quanto-vale-seu-investimento-em-renda-fixa-", "Curso", "int", "", ["con", "mod"], ["rendafixa", "tesouro", "fundos"], "Nesse curso você vai saber um pouco mais sobre a apresentação dos seus investimentos em Renda Fixa. As metodologias de cálculo, os diferentes formatos e as vantagens e oportunidades que cada um pode trazer para suas escolhas.", { img: "https://edu.b3.com.br/documents/d/guest/placeholder_001_aberta" }),
    C("e19", "Mercado de Renda Fixa", "mercado-de-renda-fixa", "Curso", "int", "", ["con", "mod"], ["rendafixa", "debenture"], "Neste curso você aprenderá como a renda fixa pode ser um ponto de partida e a parte de segurança do seu patrimônio.", { img: "https://edu.b3.com.br/documents/d/guest/thumb_detalhedeconteudo-14-" }),
    // ---- Diversificação e produtos da bolsa ----
    C("e20", "Como diversificar seus investimentos", "como-diversificar-seus-investimentos", "Curso", "ini", "", ["con", "mod", "arr"], ["planejamento", "etf", "acoes", "rendafixa"], "Você já deve ter ouvido falar que já deve ter ouvido falar que uma carteira de investimentos diversificada faz toda a diferença! Aprenda nesse curso como diversificar seus investimentos.", { img: "https://edu.b3.com.br/documents/d/guest/ci035_declarando-seus-investimentos_6_aberta_v2" }),
    C("e21", "Trilha - Produtos de Investimento B3", "trilha-produtos-de-investimento-b3", "Trilha", "ini", "", ["mod", "arr"], ["acoes", "fii", "etf", "bdr", "fundos", "rendafixa"], "Nessa trilha você aprenderá sobre os diversos tipos de investimentos disponíveis, suas características distintas, como funcionam e os pontos de atenção a serem considerados.", { img: "https://edu.b3.com.br/documents/d/guest/ti8_produtos-de-investimento-b3_m4_aberta_v3" }),
    C("e22", "Os 8 pilares para viver de Renda", "os-8-pilares-para-viver-de-renda", "Masterclass", "int", "", ["mod"], ["planejamento", "fii", "rendafixa"], "Descubra os oito pilares fundamentais para alcançar a independência financeira e viver de renda nessa masterclass com Gustavo Cerbasi.", { img: "https://edu.b3.com.br/documents/d/guest/m9_gustavo_aberta_v1" }),
    C("e23", "ESG: um novo jeito de investir", "esg-um-novo-jeito-de-investir", "Curso", "int", "", ["mod", "arr"], ["acoes", "fundos"], "Descubra tudo sobre ESG, suas principais características e como aplicar esses princípios em seus investimentos de forma consciente e sustentável.", { img: "https://edu.b3.com.br/documents/d/guest/esg-um-novo-jeito-de-investir" }),
    // ---- Ações ----
    C("e24", "Análise Fundamentalista de Ações", "analise-fundamentalista-de-acoes", "Masterclass", "int", "", ["mod", "arr"], ["acoes"], "Adquira o conhecimento e as habilidades necessárias para realizar uma análise abrangente de uma empresa e suas ações.", { img: "https://edu.b3.com.br/documents/d/guest/m10-thiago-salomao_m7_-aberta_v2" }),
    C("e25", "Como escolher Fundos de Ações", "como-escolher-fundos-de-acoes", "Masterclass", "int", "", ["mod", "arr"], ["fundos", "acoes"], "Essa masterclass é essencial para investidores que desejam maximizar seus retornos e construir uma carteira diversificada e bem-sucedida.", { img: "https://edu.b3.com.br/documents/d/guest/masterclass_luciana_aberto_v1" }),
    C("e26", "Empréstimo de Ativos", "empr%C3%A9stimo-de-ativos-b3", "Curso", "ini", "", ["mod", "arr"], ["acoes"], "O que você acha de aumentar a rentabilidade de alguns ativos da sua carteira?", { img: "https://edu.b3.com.br/documents/d/guest/emprestimo-de-ativos-com-texto-jpg" }),
    C("e27", "Análise Gráfica para Iniciantes", "analise-grafica-para-iniciantes", "Masterclass", "int", "", ["arr"], ["acoes", "daytrade"], "Se você está interessado em entender melhor o mercado financeiro e deseja começar a utilizar a análise gráfica em suas estratégias de investimento, essa masterclass é perfeita para você.", { img: "https://edu.b3.com.br/documents/d/guest/masterclass_paula-reis_-aberta_v1-1" }),
    // ---- FIIs ----
    C("e28", "Aprenda o Beabá dos Fundos Imobiliários", "aprenda-o-beaba-dos-fundos-imobiliarios", "Curso", "int", "", ["mod", "arr", "con"], ["fii"], "Este curso oferece uma introdução completa ao mundo dos fundos imobiliários, ensinando sobre como investir em fundos imobiliários do zero.", { img: "https://edu.b3.com.br/documents/d/guest/009_aprenda-o-beaba-dos-fundos-imobiliarios" }),
    C("e29", "Tudo sobre FIIs", "tudo-sobre-fiis", "Curso", "int", "", ["mod", "arr"], ["fii"], "Confira nesse curso rápido os principais pontos que você tem que saber sobre os Fundos de Investimento Imobiliário.", { img: "https://edu.b3.com.br/documents/d/guest/thumb_detalhedeconteudo-28-" }),
    // ---- ETFs, BDRs e internacional ----
    C("e30", "Meu primeiro ETF", "meu_primeiro_etf", "Curso", "ini", "1 hora", ["mod", "con", "arr"], ["etf"], "Meu Primeiro ETF. Diversificar nunca foi tão simples.", { img: "https://edu.b3.com.br/documents/d/guest/banner_liferay_desk_ct_etf-png" }),
    C("e31", "ETF Week 2025", "etf-week-2025", "Evento", "int", "", ["mod", "arr"], ["etf", "internacional"], "Aprenda mais sobre o universo dos ETF's", { img: "https://edu.b3.com.br/documents/d/guest/etf-week-2025-3-jpg" }),
    C("e32", "Meu primeiro BDR", "meu_primeiro_bdr", "Curso", "ini", "1 hora", ["mod", "arr"], ["bdr", "internacional"], "Meu Primeiro BDR. O mundo dos investimentos também pode fazer parte da sua carteira.", { img: "https://edu.b3.com.br/documents/d/guest/banner_liferay_desk_ct-6-png" }),
    C("e33", "Diversificação Internacional na B3", "diversificacao.internacional.na.b3", "Curso", "int", "1 hora", ["mod", "arr"], ["internacional", "bdr", "etf"], "Desenvolvido para quem deseja ampliar horizontes e construir portfólios mais resilientes, utilizando instrumentos acessíveis no mercado brasileiro.", { img: "https://edu.b3.com.br/documents/d/guest/header_melver_elas_bancam-1-png" }),
    C("e34", "Estratégias para diversificação internacional", "estrategias-para-diversificacao-internacional", "Curso", "int", "", ["mod", "arr"], ["internacional", "etf"], "Aprenda com a Blackrock sobre Diversificação Internacional", { img: "https://edu.b3.com.br/documents/d/guest/003_estrategias-para-diversificacao-internacional" }),
    // ---- Cripto ----
    C("e35", "Futuro de Cripto na Prática, com Martha Matsumura", "futuro-de-cripto-na-pr%C3%A1tica-com-martha-matsumura", "Masterclass", "ini", "1 hora", ["arr"], ["cripto", "derivativos"], "Tudo para que você possa investir em criptomoedas com a confiança", { img: "https://edu.b3.com.br/documents/d/guest/futuro_de_cripto-jpg" }),
    C("e36", "Futuro de Cripto na B3", "futuro-de-cripto-na-b3", "Curso", "int", "", ["arr"], ["cripto", "derivativos"], "Os contratos futuros de cripto chegaram na B3, aprenda como investir nesta modalidade", { img: "https://edu.b3.com.br/documents/d/guest/futuro-de-cripto-na-b3-1-jpg" }),
    // ---- Derivativos e day trade ----
    C("e37", "Primeiros passos em Opções", "opcoes-para-iniciantes", "Curso", "ini", "", ["arr"], ["derivativos"], "Seja bem-vindo a uma jornada pelo mundo das Opções! Nós convidamos a Stephanie Mandolesi, do perfil @prefiroput para te guiar de forma leve e didática no seu primeiro contato com essa alternativa tão versátil. Veja como funcionam as opções e como elas podem transformar a maneira como você investe. Siga até o final e descubra uma estratégia que permite ganhos independente dos altos e baixos dos seus investimentos. Parece bom demais para ser verdade? Então vem com a gente para conferir!", { img: "https://edu.b3.com.br/documents/d/guest/thumb_9_detalhedeconteudo_v1" }),
    C("e38", "Contrato Futuro de DI", "contrato-futuro-de-di", "Curso", "int", "", ["arr"], ["derivativos", "rendafixa"], "Os Contratos Futuros de DI (Depósito Interfinanceiro) são instrumentos financeiros amplamente negociados e possuem grande importância para investidores, instituições financeiras e empresas que desejam gerenciar seus riscos e aproveitar oportunidades de mercado.", { img: "https://edu.b3.com.br/documents/d/guest/thumb_5_detalhedeconteudo_v1" }),
    C("e39", "Tudo sobre DAP - Futuro de Cupom IPCA", "tudo-sobre-dap-futuro-de-cupom-ipca-1", "Curso", "int", "", ["arr"], ["derivativos", "tesouro"], "Neste curso você conhecerá o Contrato Futuro DAP, sua estrutura, vantagens de negociação, pontos de atenção e possíveis estratégias", { img: "https://edu.b3.com.br/documents/d/guest/placeholder_001_aberta" }),
    C("e40", "Opção de COPOM: como funciona", "op%C3%A7%C3%A3o-de-copom-como-funciona-1", "Curso", "int", "", ["arr"], ["derivativos", "rendafixa"], "Saiba mais sobre negociar as variações e os cenários da Taxa Selic", { img: "https://edu.b3.com.br/documents/d/guest/placeholder_001_aberta" }),
    C("e41", "Novo Futuro de Ouro na B3", "novo-futuro-de-ouro-na-b3", "Curso", "int", "", ["arr"], ["derivativos"], "Você sabia que o ouro é um dos ativos mais seguros em tempos de incerteza?", { img: "https://edu.b3.com.br/documents/d/guest/novo-futuro-de-ouro-na-b3-jpg" }),
    C("e42", "Produtos Financeiros da B3", "produtos_financeiros_da_b3", "Curso", "ini", "1 hora", ["arr"], ["daytrade", "derivativos"], "Conheça os principais produtos utilizados no day trade", { img: "https://edu.b3.com.br/documents/d/guest/banner_liferay_desk_ct_martha-5-png" }),
    C("e43", "Gestão de Risco no Day Trade", "gestao_de_risco_no_day_trade", "Curso", "ini", "1 hora", ["arr"], ["daytrade", "comportamento"], "Mais importante do que encontrar o setup perfeito é saber proteger seu capital.", { img: "https://edu.b3.com.br/documents/d/guest/banner_liferay_desk_ct_becker-6-png" }),
    // ---- IR e comportamento ----
    C("e44", "Imposto de Renda para seus Investimentos em bolsa", "imposto-de-renda-para-seus-investimentos-em-bolsa", "Masterclass", "int", "", ["con", "mod", "arr"], ["ir", "acoes", "fii", "etf"], "Essa masterclass ajuda você a realizar a declaração de Imposto de Renda de seus investimentos de forma correta e segura, garantindo o cumprimento das obrigações fiscais e evitando penalidades.", { img: "https://edu.b3.com.br/documents/d/guest/masterclass_alice-porto_-aberto_v1" }),
    C("e45", "Vieses Comportamentais por CVM", "vieses-comportamentais-cvm", "Curso", "ini", "", ["con", "mod", "arr"], ["comportamento"], "Conteúdo produzido pela Comissão de Valores Mobiliários (CVM)", { img: "https://edu.b3.com.br/documents/d/guest/liferay-desktop-9-jpg" }),
    C("e46", "Comportamento do Investidor", "comportamento-do-investidor", "Masterclass", "int", "", ["mod", "arr"], ["comportamento"], "Com a orientação da especialista Vera Rita, você desenvolverá uma compreensão mais profunda de como as emoções e os padrões de pensamento podem impactar o desempenho dos investimentos.", { img: "https://edu.b3.com.br/documents/d/guest/masterclass_vera-rita_-aberto_v2" }),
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
  // risco típico de cada tipo (1 = conservador, 2 = moderado, 3 = agressivo): avisa quando a carteira tem algo acima do perfil
  const RISCO = { tesouro: 1, rendafixa: 1, debenture: 1, fundos: 1, acoes: 2, fii: 2, etf: 2, bdr: 2, internacional: 2, cripto: 3, derivativos: 3, daytrade: 3 };
  const NIVEL_NOME = { ini: "Básico", int: "Intermediário", ava: "Avançado" };
  const PERFIL_NOME = { con: "Conservador", mod: "Moderado", arr: "Agressivo" };

  // ---------- Integra com o feed geral ("Para você"): troca os exemplos genéricos pelos cursos reais ----------
  const TEMA_FEED = { rendafixa: "renda fixa", debenture: "renda fixa", tesouro: "tesouro", fii: "fii", acoes: "acoes", etf: "etf", bdr: "internacional", internacional: "internacional", derivativos: "derivativos", daytrade: "derivativos", cripto: "derivativos", ir: "ir", planejamento: "planejamento", previdencia: "planejamento", comportamento: "planejamento", fundos: "renda fixa" };
  const CAT = window.CATALOGO;
  if (CAT && CAT.conteudos) {
    const generico = CAT.esferas.edu.url;
    const outros = CAT.conteudos.filter((c) => !(c.esfera === "edu" && c.url === generico));
    const reais = CURSOS.map((c) => ({ id: "edu-" + c.id, esfera: "edu", formato: "Curso", img: c.img, nivelNome: NIVEL_NOME[c.nivel], dur: c.dur || NIVEL_NOME[c.nivel], titulo: c.titulo, resumo: c.resumo, perfis: c.perfis, nivel: [c.nivel], temas: [...new Set(c.tipos.map((t) => TEMA_FEED[t]).filter(Boolean))], url: c.url }));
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
