/* Imagens que a Emília manda no WhatsApp (SVG): rentabilidade, proventos e calendário.
 * Os logos dos ativos são os mesmos do site (icons.brapi.dev). No servidor eles são embutidos antes de virar PNG;
 * se um logo não carregar, fica o selo colorido com as iniciais. */
window.WAIMG = (function () {
  const U = window.U, K = window.CONSOL, M = window.MERCADO;
  const MES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  const sp = (v) => (v >= 0 ? "+" : "−") + U.num(Math.abs(v), 2) + "%";
  const R = (v) => U.brl(v, true);
  const ult = (s) => (s.length ? s[s.length - 1][1] : 0);
  const dm = (iso) => `${iso.slice(8, 10)} ${MES[+iso.slice(5, 7) - 1]}`;
  const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.t || 11}" fill="${o.cor || "#14213d"}"${o.b ? ' font-weight="700"' : ""}${o.a ? ` text-anchor="${o.a}"` : ""}>${U.esc(String(s))}</text>`;
  const moldura = (W, H, titulo, sub, corpo) => `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${U.esc(titulo)}" xmlns="http://www.w3.org/2000/svg"><rect width="${W}" height="${H}" fill="#fff"/>${T(14, 24, titulo, { t: 15, b: true, cor: "#06377b" })}${T(14, 40, sub, { cor: "#6b7890" })}${corpo}</svg>`;
  let n = 0;
  function selo(cod, x, y, t, cor) {
    const id = "lg" + ++n, td = /^Tesouro/.test(cod), sig = td ? "TD" : cod.slice(0, 4).toUpperCase(), temLogo = /^[A-Z]{4}\d{1,2}$/.test(cod);
    // Tesouro Direto: símbolo oficial do programa sobre o azul dele (o servidor troca o endereço pelo desenho)
    if (td) return `<rect x="${x}" y="${y}" width="${t}" height="${t}" rx="${t * 0.24}" fill="#0b2b5e"/>${T(x + t / 2, y + t / 2 + t * 0.1, sig, { t: t * 0.28, b: true, cor: "#fff", a: "middle" })}<image href="https://www.tesourodireto.com.br/documents/20117/361905/td-logo/b6c3ea54-b264-eb12-8851-e763fecb8761" x="${x + t * 0.17}" y="${y + t * 0.17}" width="${t * 0.66}" height="${t * 0.66}"/>`;
    return `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${t}" height="${t}" rx="${t * 0.24}"/></clipPath><rect x="${x}" y="${y}" width="${t}" height="${t}" rx="${t * 0.24}" fill="${cor || "#06377b"}"/>${T(x + t / 2, y + t / 2 + t * 0.1, sig, { t: t * 0.28, b: true, cor: "#fff", a: "middle" })}${temLogo ? `<image href="https://icons.brapi.dev/icons/${cod}.svg" x="${x}" y="${y}" width="${t}" height="${t}" clip-path="url(#${id})"/>` : ""}`;
  }

  function rentabilidade(id) {
    const r = window.CART.resumo(id);
    const linhas = [["Sua carteira", ult(r.rent), "#06377b"], ["Com proventos", ult(r.rentProv), "#3b6fd1"], ["CDI", ult(r.cdi), "#8a96ab"], ["Ibovespa", ult(r.ibov), "#e08a1e"]];
    const mx = Math.max(...linhas.map((l) => l[1]), 0), mn = Math.min(...linhas.map((l) => l[1]), 0), x0 = 104, larg = 180, zero = x0 + (-mn / (mx - mn || 1)) * larg;
    const barras = linhas.map(([nome, v, cor], i) => { const y = 58 + i * 30, w = (Math.abs(v) / (mx - mn || 1)) * larg; return `${T(14, y + 13, nome, { b: i < 2 })}<rect x="${v >= 0 ? zero : zero - w}" y="${y}" width="${Math.max(2, w)}" height="18" rx="4" fill="${cor}"/>${T(346, y + 13, sp(v), { b: true, a: "end", cor: v >= 0 ? "#137a43" : "#b3261e" })}`; }).join("");
    // linhas ao longo do tempo
    const series = [[r.rent, "#06377b", 2.6], [r.cdi, "#8a96ab", 1.8], [r.ibov, "#e08a1e", 1.8]];
    const todos = series.flatMap((s) => s[0].map((p) => p[1])), lo = Math.floor(Math.min(...todos) / 10) * 10, hi = Math.ceil(Math.max(...todos) / 10) * 10, passo = (hi - lo) > 40 ? 20 : 10;
    const X = (i, len) => 44 + (i / (len - 1)) * 300, Y = (v) => 214 + (1 - (v - lo) / (hi - lo || 1)) * 106;
    let grade = ""; for (let v = lo; v <= hi; v += passo) grade += `<line x1="44" y1="${Y(v)}" x2="344" y2="${Y(v)}" stroke="${v === 0 ? "#9aa6ba" : "#e3e8f0"}"/>${T(38, Y(v) + 3.5, v + "%", { t: 9.5, a: "end", cor: "#44526b" })}`;
    const tr = series.map(([s, cor, w]) => `<path d="${s.map((p, i) => `${i ? "L" : "M"}${X(i, s.length).toFixed(1)},${Y(p[1]).toFixed(1)}`).join(" ")}" fill="none" stroke="${cor}" stroke-width="${w}" stroke-linejoin="round"/>`).join("");
    const datas = [0, 4, 8, r.rent.length - 1].map((i) => T(X(i, r.rent.length), 336, `${MES[+r.rent[i][0].slice(5, 7) - 1]}/${r.rent[i][0].slice(2, 4)}`, { t: 9.5, cor: "#44526b", a: "middle" })).join("");
    const leg = [["Sua carteira", "#06377b"], ["CDI", "#8a96ab"], ["Ibovespa", "#e08a1e"]].map(([nome, cor], i) => `<rect x="${14 + i * 104}" y="188" width="14" height="5" rx="2" fill="${cor}"/>${T(33 + i * 104, 194, nome, { t: 10 })}`).join("");
    return moldura(360, 350, "Sua carteira x mercado", `Rentabilidade de ${U.data(r.dataIni)} até hoje`, barras + leg + grade + tr + datas);
  }

  const anunciados = (id) => window.CART.resumo(id).anunciados.slice().sort((a, b) => (a.data < b.data ? -1 : 1));
  function porMes(rec) {
    const base = window.B3DATA.dataBase, meses = [];
    for (let i = 11; i >= 0; i--) { const d = new Date(Date.UTC(+base.slice(0, 4), +base.slice(5, 7) - 1 - i, 1)).toISOString().slice(0, 7); meses.push([d, rec.filter((p) => p.data.slice(0, 7) === d).reduce((a, p) => a + p.valor, 0)]); }
    return meses;
  }
  function proventos(id) {
    const r = window.CART.resumo(id), an = anunciados(id).slice(0, 5), total = an.reduce((a, p) => a + p.valor, 0), rec = r.recebidos12.reduce((a, p) => a + p.valor, 0), hoje = window.B3DATA.dataBase;
    const amanha = M.addDays(hoje, 1);
    const lin = an.length ? an.map((p, i) => { const y = 54 + i * 50; return `<rect x="10" y="${y}" width="340" height="44" rx="10" fill="#f4f6fa"/>${selo(p.tk, 18, y + 7, 30)}${T(58, y + 19, p.tk, { t: 13, b: true })}${T(58, y + 34, p.tp || "Provento", { t: 10, cor: "#6b7890" })}<rect x="168" y="${y + 9}" width="66" height="26" rx="6" fill="${p.data <= amanha ? "#06377b" : "#fff"}" stroke="#d5dce8"/>${T(201, y + 26, p.data === amanha ? "amanhã" : dm(p.data), { t: 11, b: true, a: "middle", cor: p.data <= amanha ? "#fff" : "#14213d" })}${T(340, y + 27, R(p.valor), { t: 13, b: true, a: "end", cor: "#137a43" })}`; }).join("") : T(14, 80, "Nada anunciado por enquanto.", { t: 12 });
    const y0 = 62 + Math.max(1, an.length) * 50, meses = porMes(r.recebidos12), mx = Math.max(...meses.map((m) => m[1]), 1);
    const bar = meses.map(([m, v], i) => { const h = (v / mx) * 62, x = 16 + i * 28; return `<rect x="${x}" y="${y0 + 118 - h}" width="20" height="${Math.max(1, h)}" rx="3" fill="#137a43"/>${v ? T(x + 10, y0 + 113 - h, U.num(v, 0), { t: 8, a: "middle", cor: "#44526b" }) : ""}${T(x + 10, y0 + 132, MES[+m.slice(5, 7) - 1], { t: 9, a: "middle", cor: "#44526b" })}`; }).join("");
    return moldura(360, y0 + 144, "Próximos proventos", an.length ? `${R(total)} a caminho` : "Sem anúncios novos", `${lin}${T(14, y0 + 14, "Recebido em 12 meses", { cor: "#6b7890" })}${T(346, y0 + 15, R(rec), { t: 14, b: true, a: "end", cor: "#137a43" })}${bar}`);
  }

  // eventos dos ativos que a pessoa tem, a partir de hoje (data da posição)
  function eventos(id, dias = 34) {
    const hoje = window.B3DATA.dataBase, fim = M.addDays(hoje, dias);
    const meus = new Set(K.itens(id, true).map((i) => i.cod));
    const lista = anunciados(id).filter((p) => p.data >= hoje && p.data <= fim).map((p) => ({ data: p.data, tk: p.tk, tipo: "pag", texto: `paga ${R(p.valor)}` }));
    for (const e of M.eventos) if (meus.has(e.ticker) && e.data >= hoje && e.data <= fim && e.tipo === "Data-com") lista.push({ data: e.data, tk: e.ticker, tipo: "com", texto: "data-com" });
    return lista.sort((a, b) => (a.data < b.data ? -1 : a.data > b.data ? 1 : 0));
  }
  const COR = { pag: "#137a43", com: "#e08a1e" };
  function calendario(id) {
    const hoje = window.B3DATA.dataBase, ev = eventos(id), ini = M.addDays(hoje, -M.toD(hoje).getDay());
    const amanha = M.addDays(hoje, 1);
    const cab = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"].map((s, i) => T(35 + i * 48, 60, s, { t: 10, a: "middle", cor: "#6b7890" })).join("");
    let grade = "";
    for (let k = 0; k < 35; k++) {
      const iso = M.addDays(ini, k), x = 13 + (k % 7) * 48, y = 68 + Math.floor(k / 7) * 40, e = ev.filter((v) => v.data === iso), eh = iso === hoje;
      grade += `<rect x="${x}" y="${y}" width="44" height="36" rx="7" fill="${eh ? "#06377b" : e.length ? "#eaf1fc" : "#f7f8fb"}"${iso === amanha ? ' stroke="#06377b" stroke-width="1.5"' : ""}/>${T(x + 22, y + 15, +iso.slice(8, 10) + (iso.slice(8) === "01" ? " " + MES[+iso.slice(5, 7) - 1] : ""), { t: 11, b: eh || e.length > 0, a: "middle", cor: eh ? "#fff" : iso < hoje ? "#a8b1c2" : "#14213d" })}`;
      if (eh) grade += T(x + 22, y + 29, "hoje", { t: 8.5, b: true, a: "middle", cor: "#fff" });
      else e.slice(0, 3).forEach((v, i) => { grade += `<circle cx="${x + 22 + (i - (Math.min(e.length, 3) - 1) / 2) * 10}" cy="${y + 27}" r="3.5" fill="${COR[v.tipo]}"/>`; });
    }
    const legenda = `<circle cx="20" cy="280" r="4" fill="${COR.pag}"/>${T(29, 284, "dinheiro cai", { t: 10 })}<circle cx="124" cy="280" r="4" fill="${COR.com}"/>${T(133, 284, "data-com", { t: 10 })}`;
    const prox = ev.slice(0, 5), lista = prox.map((v, i) => { const y = 296 + i * 34; return `${selo(v.tk, 14, y, 26)}${T(48, y + 12, `${v.tk} ${v.texto}`, { t: 11.5, b: true })}${T(48, y + 25, v.data === hoje ? "hoje" : v.data === amanha ? "amanhã" : dm(v.data), { t: 10, cor: COR[v.tipo], b: true })}`; }).join("");
    return moldura(360, 304 + Math.max(1, prox.length) * 34, "Seu calendário", `Hoje é ${dm(hoje)} · próximos 30 dias`, cab + grade + legenda + (lista || T(14, 312, "Nenhum evento nos próximos dias.")));
  }
  return { selo, rentabilidade, proventos, calendario, eventos, porMes };
})();
