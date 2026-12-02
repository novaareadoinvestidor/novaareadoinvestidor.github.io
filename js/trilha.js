/* Trilha de aprendizado (gamificação) integrada ao B3 Educação. Usado pelo site e pelo app.
 * Carregar depois de edu-b3.js e videos.js.
 *
 * - Cada aula rápida (js/videos.js) está ligada a um curso completo do B3 Educação.
 *   Quando o conteúdo é o mesmo, a aula usa a thumb original do curso; quando não é, usa uma thumb
 *   própria no mesmo estilo visual (assets/thumbs/aula-<id>.svg).
 * - XP: aula rápida com teste = 10 XP · curso do B3 Educação marcado como concluído = 50 XP.
 *   (No protótipo a conclusão do curso é informada pela pessoa; numa versão real viria da conta do B3 Educação.)
 * - Níveis: Iniciante, Aprendiz, Investidor, Investidor avançado, Especialista.
 * - iconesCena(): troca os emojis das cenas do player por ícones de linha (visual profissional).
 */
window.TRILHA = (function () {
  const U = window.U, E = window.EDU, VD = window.VIDEOS;
  const RAIZ = location.pathname.includes("/app/") ? "../" : "";

  // aula rápida → [curso do B3 Educação, mesmo conteúdo (usa a thumb do curso)?]
  // diversificar: o curso é o mesmo tema, mas a thumb original do B3 traz o texto "Declarando seus investimentos"; usamos thumb própria
  const AULA_CURSO = {
    b3: ["e01", false], acao: ["e21", false], rendafixa: ["e14", true], dividendos: ["e22", false],
    juros: ["e05", false], diversificar: ["e20", false], risco: ["e09", false], cripto: ["e35", false],
  };
  const XP_AULA = 10, XP_CURSO = 50;
  const NIVEIS = [
    { n: 1, nome: "Iniciante", min: 0 }, { n: 2, nome: "Aprendiz", min: 30 }, { n: 3, nome: "Investidor", min: 90 },
    { n: 4, nome: "Investidor avançado", min: 190 }, { n: 5, nome: "Especialista", min: 340 },
  ];

  const curso = (aulaId) => { const r = AULA_CURSO[aulaId]; return r && E ? E.CURSOS.find((c) => c.id === r[0]) : null; };
  const mesmo = (aulaId) => !!(AULA_CURSO[aulaId] && AULA_CURSO[aulaId][1]);
  const capa = (aula) => (mesmo(aula.id) && curso(aula.id) ? curso(aula.id).img : `${RAIZ}assets/thumbs/aula-${aula.id}.svg`);
  const resumo = (aula) => aula.cenas[0].t;

  const concluidos = () => new Set(U.store.get("edu:concluidos", []));
  function alternarCurso(id) { const s = concluidos(); s.has(id) ? s.delete(id) : s.add(id); U.store.set("edu:concluidos", [...s]); return s.has(id); }
  // cursos da trilha (sem repetir), primeiro os ligados às aulas já feitas
  function cursosDaTrilha() {
    const feitas = VD.feitos(), vistos = new Set(), out = [];
    VD.AULAS.slice().sort((a, b) => feitas.has(b.id) - feitas.has(a.id)).forEach((a) => { const c = curso(a.id); if (c && !vistos.has(c.id)) { vistos.add(c.id); out.push({ curso: c, aula: a, liberado: feitas.has(a.id) }); } });
    return out;
  }
  function xp() {
    const ids = new Set(cursosDaTrilha().map((x) => x.curso.id));
    return VD.feitos().size * XP_AULA + [...concluidos()].filter((id) => ids.has(id)).length * XP_CURSO;
  }
  function nivel() {
    const x = xp(); let i = 0; NIVEIS.forEach((n, k) => { if (x >= n.min) i = k; });
    const atual = NIVEIS[i], prox = NIVEIS[i + 1] || null;
    return { xp: x, atual, prox, pct: prox ? ((x - atual.min) / (prox.min - atual.min)) * 100 : 100, falta: prox ? prox.min - x : 0 };
  }
  function resumoTrilha() {
    const ct = cursosDaTrilha(), c = concluidos();
    return { aulas: VD.feitos().size, totAulas: VD.AULAS.length, cursos: ct.filter((x) => c.has(x.curso.id)).length, totCursos: ct.length, proxima: VD.AULAS.find((a) => !VD.feitos().has(a.id)) || null };
  }
  // selo do nível (SVG)
  const selo = (n, tam = 64) => `<svg width="${tam}" height="${tam}" viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="sl${n}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1a6fd6"/><stop offset="1" stop-color="#002c63"/></linearGradient></defs><path d="M32 3 56 12v18c0 15-10 26-24 31C18 56 8 45 8 30V12z" fill="url(#sl${n})"/><path d="M32 9 50 16v14c0 12-8 21-18 25-10-4-18-13-18-25V16z" fill="none" stroke="#ffd862" stroke-width="2"/><text x="32" y="40" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-weight="800" font-size="22" fill="#fff">${n}</text></svg>`;

  // Glossário da trilha (site e app). Termo, ícone e explicação curta, com exemplo do dia a dia.
  const GLOSSARIO = [
    ["CDI", "🏦", "É a taxa de juros que os bancos cobram quando emprestam dinheiro uns aos outros por um dia. Ela fica quase igual à Selic. Um CDB que paga 100% do CDI rende o mesmo que essa taxa. Se paga 110%, rende um pouco mais."],
    ["Selic", "🏛", "Taxa básica de juros do país, decidida pelo Banco Central a cada 45 dias. Quando ela sobe, a renda fixa passa a pagar mais e os empréstimos ficam mais caros. Quando cai, acontece o contrário."],
    ["Ibovespa", "📊", "Principal índice da bolsa brasileira. Reúne as ações mais negociadas, como Petrobras, Vale e Itaú, e mostra se elas subiram ou caíram no conjunto. Quando o jornal diz que a bolsa caiu 1%, quase sempre está falando dele."],
    ["Dividend yield", "🌳", "Mostra quanto uma ação pagou de dividendos nos últimos 12 meses em relação ao preço dela. Uma ação de R$ 20 que pagou R$ 1 no ano tem yield de 5%. Ajuda a comparar empresas, mas o que foi pago no passado não garante os próximos pagamentos."],
    ["Data-com", "📌", "Último dia em que você precisa ter a ação para receber o próximo provento. Quem compra no dia seguinte, a data ex, não recebe esse pagamento. O dinheiro costuma cair na conta algumas semanas depois."],
    ["Preço médio", "💰", "Quanto você pagou, em média, por cada ação ou cota, somando todas as compras. Se comprou 10 ações a R$ 20 e depois mais 10 a R$ 30, seu preço médio é R$ 25. É com ele que você sabe se está no lucro e calcula o imposto quando vende."],
    ["Liquidez", "💵", "É a facilidade de transformar o investimento em dinheiro sem perder valor. No Tesouro Selic, você pede o resgate e recebe no dia útil seguinte. Um CDB com carência só pode ser resgatado depois do prazo combinado."],
    ["Volatilidade", "🎢", "Indica quanto o preço costuma subir e descer. Uma ação pode variar 3% ou 4% em um único dia, enquanto o Tesouro Selic quase não mexe. Quanto maior a volatilidade, maior o risco no curto prazo."],
    ["FII", "🏪", "Fundo imobiliário. Junta o dinheiro de vários investidores para comprar galpões, shoppings, prédios de escritórios ou títulos do setor. Os aluguéis viram rendimentos, em geral pagos todo mês e, na maioria dos casos, sem imposto de renda para pessoa física."],
    ["ETF", "🧺", "Fundo negociado na bolsa como uma ação, que acompanha um índice. Ao comprar uma cota do BOVA11, por exemplo, você passa a ter um pedaço de todas as empresas do Ibovespa de uma vez só."],
  ];

  // ---------- emojis das cenas → ícones de linha ----------
  const P = {
    "🍕": '<path d="M12 3 3.5 20.5h17z"/><circle cx="10" cy="15" r="1.2"/><circle cx="14" cy="16.5" r="1.2"/><circle cx="12" cy="11" r="1"/>',
    "🥚": '<path d="M12 3c3.5 0 6 6 6 10a6 6 0 0 1-12 0c0-4 2.5-10 6-10z"/>',
    "🧺": '<path d="M3 10h18l-2 10H5z"/><path d="M7 10l5-6 5 6M9 14v3M15 14v3"/>',
    "➡": '<path d="M4 12h16M14 6l6 6-6 6"/>',
    "🎢": '<path d="M2 17c3-9 5-9 7 0s4 9 6 0 4-9 7-3"/>',
    "⚪": '<circle cx="12" cy="12" r="9"/><path d="M8 9a5 5 0 0 1 4-2"/>',
    "🙂": '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    "🙋": '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0M19 3v6"/>',
    "🧑‍💼": '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0M12 13v5"/>',
    "💵": '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 9v.01M18 15v.01"/>',
    "🌳": '<path d="M12 22v-7M9 18h6"/><path d="M12 2a6 6 0 0 0-5.7 7.9A4.5 4.5 0 0 0 8.5 18h7a4.5 4.5 0 0 0 2.2-8.1A6 6 0 0 0 12 2z"/>',
    "🏛": '<path d="M3 21h18M4 10h16M12 3 3 8h18z"/><path d="M6 10v8M10 10v8M14 10v8M18 10v8"/>',
    "🏦": '<path d="M3 21h18M4 10h16M12 3 3 8h18z"/><path d="M6 10v8M10 10v8M14 10v8M18 10v8"/>',
    "🤝": '<path d="M11 17l2 2a1.4 1.4 0 0 0 2-2M14 14l2.5 2.5a1.4 1.4 0 0 0 2-2l-3.9-3.9a2.8 2.8 0 0 0-4 0l-.9.9a1.4 1.4 0 0 1-2-2l2.8-2.8a5 5 0 0 1 6 0l.7.4L21 6M3 6l5 5M21 13l-2 2M3 13l5 5"/>',
    "🍎": '<circle cx="12" cy="12" r="8"/><path d="M12 7v10M9.5 9.5h4a1.6 1.6 0 0 1 0 3.2h-3a1.6 1.6 0 0 0 0 3.2h4"/>',
    "🪙": '<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>',
    "🏪": '<path d="M3 9l2-5h14l2 5"/><path d="M4 9v11h16V9M9 20v-6h6v6"/>',
    "🔐": '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    "🛡": '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
    "📋": '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6M9 14h6M9 18h3"/>',
    "📌": '<path d="M9 4h6l-1 6 3 3H7l3-3z"/><path d="M12 13v8"/>',
    "✂": '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12"/>',
    "💰": '<circle cx="12" cy="12" r="9"/><path d="M14.5 9.5c-.5-1-1.5-1.5-2.5-1.5-1.5 0-2.5.8-2.5 2s1 1.6 2.5 2 2.5.8 2.5 2-1 2-2.5 2c-1.2 0-2.2-.6-2.6-1.6M12 6v2m0 8v2"/>',
    "⏳": '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    "💥": '<path d="M12 2l2 6 6-3-3 6 6 2-6 2 3 6-6-3-2 6-2-6-6 3 3-6-6-2 6-2-3-6 6 3z"/>',
    "📊": '<path d="M4 20V10M10 20V4M16 20v-7M2 20h20"/>',
    "🚲": '<circle cx="6" cy="16" r="4"/><circle cx="18" cy="16" r="4"/><path d="M6 16l4-8h5l3 8M8 8h3M12 16l3-8"/>',
    "🧭": '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
  };
  const ic = (d, cls = "pic") => `<svg class="${cls}" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const RE = /\p{Extended_Pictographic}️?(?:‍\p{Extended_Pictographic}️?)*/gu;
  const iconesCena = (html) => html.replace(RE, (m) => { const d = P[m] || P[m.replace(/️/g, "")]; return d ? ic(d) : ""; });

  return { GLOSSARIO, AULA_CURSO, XP_AULA, XP_CURSO, NIVEIS, curso, mesmo, capa, resumo, concluidos, alternarCurso, cursosDaTrilha, xp, nivel, resumoTrilha, selo, iconesCena, icone: (k) => (P[k] ? ic(P[k], "") : "") };
})();
