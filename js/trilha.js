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

  // Glossário da trilha (site e app): [termo, ícone, explicação técnica, link da matéria no Bora Investir, título da matéria].
  // As matérias foram conferidas em 02/12/2026: cada uma explica o tema do termo.
  const GLOSSARIO = [
    ["CDI", "🏦", "Certificado de Depósito Interbancário. É a taxa média dos empréstimos de um dia entre bancos, calculada e divulgada diariamente pela B3 em percentual ao ano, na base de 252 dias úteis. Como essas operações seguem a política monetária, o CDI costuma ficar cerca de 0,10 ponto abaixo da Selic. É o principal referencial da renda fixa pós-fixada: um CDB a 110% do CDI acumula 1,1 vez a taxa diária, antes do imposto de renda.", "https://borainvestir.b3.com.br/tipos-de-investimentos/taxa-do-cdi-o-que-e-como-impacta-seus-investimentos/", "CDI: o que é e como impacta seus investimentos? Entenda"],
    ["Selic", "🏛", "Taxa básica de juros da economia. A meta é definida pelo Copom, do Banco Central, em oito reuniões por ano, aproximadamente a cada 45 dias. A Selic efetiva é a média das operações compromissadas de um dia lastreadas em títulos públicos. É o principal instrumento de controle da inflação: juros mais altos encarecem o crédito e desaceleram o consumo. Também remunera o Tesouro Selic e serve de base para as demais taxas da renda fixa.", "https://borainvestir.b3.com.br/objetivos-financeiros/o-que-e-taxa-selic-entenda-como-ela-afeta-seu-dinheiro/", "Taxa Selic: entenda como ela afeta seu dinheiro"],
    ["Ibovespa", "📊", "Principal índice de ações da B3, criado em 1968. É um índice de retorno total: considera a variação dos preços e o reinvestimento dos proventos. A carteira teórica é revista a cada quatro meses (janeiro, maio e setembro) e reúne as ações que concentram a maior parte do volume negociado. O peso de cada empresa segue o valor de mercado das ações em circulação (free float), com limites para evitar concentração. É o benchmark da maior parte dos fundos de ações.", "https://borainvestir.b3.com.br/glossario/ibovespa/", "Ibovespa: o que é, significado e definição"],
    ["Dividend yield", "🌳", "Relação entre os proventos pagos por ação nos últimos 12 meses (dividendos e JCP) e o preço atual: DY = proventos por ação ÷ preço × 100. Uma ação cotada a R$ 40 que distribuiu R$ 2,40 no período tem DY de 6%. Como o indicador olha para trás e sobe quando o preço cai, um DY alto pode refletir uma queda da ação ou um pagamento extraordinário que não deve se repetir.", "https://borainvestir.b3.com.br/objetivos-financeiros/investir-melhor/dividend-yield-o-que-e-e-como-calcular/", "Dividend Yield: o que é e como calcular?"],
    ["Data-com", "📌", "Último dia em que a ação ou cota precisa estar na sua posição, ao fim do pregão, para dar direito ao provento anunciado. No pregão seguinte, a data ex, o papel passa a ser negociado sem esse direito e o preço costuma abrir ajustado pelo valor do provento. Vale a data da compra, e não a da liquidação, que na B3 ocorre em D+2. O pagamento acontece depois, na data informada pela empresa ou pelo fundo.", "https://borainvestir.b3.com.br/glossario/data-ex/", "Data EX: o que é, significado e definição"],
    ["Preço médio", "💰", "Custo médio de aquisição de um ativo, ponderado pela quantidade de cada compra. Soma-se o valor total das compras, incluindo corretagem e emolumentos, e divide-se pela quantidade total. Quem comprou 100 ações a R$ 20 e depois 300 a R$ 24 tem preço médio de R$ 23, e não R$ 22. Vendas não alteram o preço médio das ações que continuam na carteira. É a base para apurar o lucro tributável e o imposto pago via DARF.", "https://borainvestir.b3.com.br/objetivos-financeiros/como-gerar-o-darf-com-codigo-de-barras/", "Como gerar o DARF e quando emitir: tire todas suas dúvidas"],
    ["Liquidez", "💵", "Capacidade de converter um ativo em dinheiro com rapidez e sem perda relevante de valor. Na renda fixa, depende das regras de resgate: liquidez diária, carência ou resgate só no vencimento. Na bolsa, depende do volume negociado e da diferença entre as ofertas de compra e de venda (spread), e ações pouco negociadas podem exigir desconto para serem vendidas. A venda de ações na B3 é liquidada em D+2.", "https://borainvestir.b3.com.br/glossario/liquidez/", "Liquidez: o que é, significado e definição"],
    ["Volatilidade", "🎢", "Medida estatística da dispersão dos retornos de um ativo, em geral o desvio padrão dos retornos diários anualizado (multiplicado pela raiz de 252). Uma volatilidade anual de 30% indica oscilações bem maiores que as de um título pós-fixado. É usada como medida de risco e entra em indicadores como o índice de Sharpe. Na B3, o S&P/B3 Ibovespa VIX mede a volatilidade esperada para o Ibovespa.", "https://borainvestir.b3.com.br/objetivos-financeiros/investir-melhor/o-que-e-volatilidade-entenda-com-o-bora/", "O que é volatilidade? Entenda com o Bora!"],
    ["FII", "🏪", "Fundo de Investimento Imobiliário, regido pela Lei 8.668/1993 e pelas normas da CVM. Aplica em imóveis, como galpões, lajes corporativas e shoppings, ou em títulos do setor, como CRIs, e tem cotas negociadas na B3. Precisa distribuir ao menos 95% do lucro apurado pelo regime de caixa a cada semestre, e a maioria paga todo mês. Os rendimentos são isentos de IR para pessoa física quando o fundo cumpre os requisitos da lei; o ganho na venda das cotas é tributado em 20%.", "https://borainvestir.b3.com.br/glossario/fundo-de-investimento-imobiliario-fii/", "Fundo de Investimento Imobiliário (FII): o que é, significado e definição"],
    ["ETF", "🧺", "Exchange Traded Fund, ou fundo de índice. É um fundo com cotas negociadas na B3 como ações, cuja carteira replica um índice de referência, como o BOVA11 com o Ibovespa ou o IVVB11 com o S&P 500. A gestão é passiva, por isso a taxa de administração costuma ser baixa. Nos ETFs de ações não vale a isenção para vendas de até R$ 20 mil por mês: o ganho é tributado em 15%. Também há ETFs de renda fixa e de criptoativos.", "https://borainvestir.b3.com.br/tipos-de-investimentos/renda-variavel/etfs/o-que-e-etf-ou-fundo-de-indice/", "O que é ETF ou fundo de índice?"],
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


  // ---------- Glossário: lista de termos + painel com a explicação (sem abrir/fechar) ----------
  // Mesmo componente no site e no app; o CSS (css/styles.css, .gls) se adapta à largura do espaço.
  const escG = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  function painelGlossario(i) {
    const n = GLOSSARIO.length, [t, e, d, url, mat] = GLOSSARIO[i];
    return `<div class="gls-conteudo"><div class="gls-cab"><span class="gls-ic gls-ic-g">${P[e] ? ic(P[e], "") : ""}</span><div><span class="gls-n">Termo ${i + 1} de ${n}</span><h3>${escG(t)}</h3></div></div>
      <p>${escG(d)}</p>
      <a class="gls-link" href="${url}" target="_blank" rel="noopener"><span class="gls-link-k">Leia no Bora Investir</span><span class="gls-link-t">${escG(mat)}</span><span class="gls-seta" aria-hidden="true">↗</span></a>
      <div class="gls-nav"><button type="button" data-gls-ir="-1"${i === 0 ? " disabled" : ""}>‹ Anterior</button><button type="button" data-gls-ir="1"${i === n - 1 ? " disabled" : ""}>Próximo ›</button></div></div>`;
  }
  function glossarioHTML() {
    return `<div class="gls" data-gls="0"><div class="gls-in"><div class="gls-lista" role="tablist" aria-label="Termos do glossário">${GLOSSARIO.map(([t, e], i) => `<button type="button" role="tab" class="gls-item" aria-selected="${i === 0}" data-gls-i="${i}"><span class="gls-ic">${P[e] ? ic(P[e], "") : ""}</span><span class="gls-nome">${escG(t)}</span></button>`).join("")}</div>
      <div class="gls-painel" role="tabpanel" aria-live="polite">${painelGlossario(0)}</div></div></div>`;
  }
  function irGlossario(raiz, i) {
    i = Math.max(0, Math.min(GLOSSARIO.length - 1, i)); raiz.dataset.gls = i;
    raiz.querySelectorAll(".gls-item").forEach((b, k) => b.setAttribute("aria-selected", String(k === i)));
    raiz.querySelector(".gls-painel").innerHTML = painelGlossario(i);
    const b = raiz.querySelectorAll(".gls-item")[i]; if (b && b.scrollIntoView) b.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
  }
  document.addEventListener("click", (ev) => {
    const raiz = ev.target.closest && ev.target.closest(".gls"); if (!raiz) return;
    const item = ev.target.closest("[data-gls-i]"), nav = ev.target.closest("[data-gls-ir]");
    if (item) irGlossario(raiz, +item.dataset.glsI);
    else if (nav && !nav.disabled) irGlossario(raiz, +raiz.dataset.gls + +nav.dataset.glsIr);
  });
  document.addEventListener("keydown", (ev) => {
    const item = ev.target.closest && ev.target.closest(".gls-item"); if (!item) return;
    const passo = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[ev.key]; if (!passo) return;
    ev.preventDefault(); const raiz = item.closest(".gls"); irGlossario(raiz, +raiz.dataset.gls + passo); raiz.querySelectorAll(".gls-item")[+raiz.dataset.gls].focus();
  });

  return { GLOSSARIO, glossarioHTML, AULA_CURSO, XP_AULA, XP_CURSO, NIVEIS, curso, mesmo, capa, resumo, concluidos, alternarCurso, cursosDaTrilha, xp, nivel, resumoTrilha, selo, iconesCena, icone: (k) => (P[k] ? ic(P[k], "") : "") };
})();
