// PDF do resumo da carteira: o investidor recebe no WhatsApp e encaminha ao assessor.
// Os dados vêm do vínculo de quem pediu (nucleo.dadosResumo), com os mesmos cálculos do site.
import PDFDocument from "pdfkit";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { svgParaPng } from "./meta.js";

const require = createRequire(import.meta.url);
const TTF = path.join(path.dirname(require.resolve("dejavu-fonts-ttf/package.json")), "ttf");
const AZUL = "#06377b", TINTA = "#14213d", CINZA = "#6b7890", LINHA = "#e3e8f0", FUNDO = "#f4f6fa", VERDE = "#137a43", VERMELHO = "#b3261e";
const M = 40, L = 595.28 - M * 2, FIM = 841.89 - 56;

export function gerarPdf(d) {
  const doc = new PDFDocument({ size: "A4", margin: M, bufferPages: true, info: { Title: "Resumo da minha carteira", Author: "Emília" } });
  const partes = []; doc.on("data", (c) => partes.push(c));
  const pronto = new Promise((ok, erro) => { doc.on("end", () => ok(Buffer.concat(partes))); doc.on("error", erro); });
  doc.registerFont("n", path.join(TTF, "DejaVuSans.ttf")).registerFont("b", path.join(TTF, "DejaVuSans-Bold.ttf"));
  let y = 0;
  const txt = (s, x, yy, o = {}) => doc.font(o.b ? "b" : "n").fontSize(o.t || 9).fillColor(o.cor || TINTA).text(String(s), x, yy, { width: o.w, align: o.a, lineBreak: !!o.quebra, ellipsis: !o.quebra, height: o.quebra ? undefined : (o.t || 9) * 1.4 });
  const cabe = (h) => { if (y + h > FIM) { doc.addPage(); y = M; return false; } return true; };
  const titulo = (s, extra = 40) => { cabe(24 + extra); y += 8; txt(s, M, y, { b: true, t: 12.5, cor: AZUL }); y += 20; doc.moveTo(M, y - 3).lineTo(M + L, y - 3).lineWidth(1).strokeColor(LINHA).stroke(); y += 3; };
  // tabela simples: colunas = [{ r: rótulo, w: largura (fração), a: alinhamento }]
  const tabela = (cols, linhas) => {
    const cab = () => { let x = M; for (const c of cols) { txt(c.r, x + 4, y, { b: true, t: 8, cor: CINZA, w: c.w * L - 8, a: c.a }); x += c.w * L; } y += 14; };
    cabe(34); cab();
    linhas.forEach((l, i) => {
      if (!cabe(17)) cab();
      if (i % 2 === 0) doc.rect(M, y - 3, L, 16).fill(FUNDO);
      let x = M; l.forEach((v, k) => { const c = cols[k], o = typeof v === "object" ? v : { s: v }; txt(o.s, x + 4, y, { t: 8.5, b: o.b, cor: o.cor, w: c.w * L - 8, a: c.a }); x += c.w * L; });
      y += 16;
    });
    y += 4;
  };
  const sinal = (s) => ({ s, b: true, cor: s.startsWith("−") ? VERMELHO : VERDE });

  // cabeçalho
  doc.rect(0, 0, 595.28, 104).fill(AZUL);
  try { doc.save().circle(M + 30, 52, 30).clip().image(fs.readFileSync(new URL("./perfil.jpg", import.meta.url)), M, 22, { width: 60 }).restore(); } catch (e) { /* sem foto, segue */ }
  txt("Resumo da minha carteira", M + 74, 30, { b: true, t: 19, cor: "#ffffff" });
  txt(`Preparado pela Emília para análise do meu assessor · posição de ${d.dataRef}`, M + 74, 58, { t: 9, cor: "#d7e3f7" });
  y = 122;

  // patrimônio e resultados
  txt("Patrimônio total", M, y, { t: 9, cor: CINZA }); txt(d.total, M, y + 13, { b: true, t: 24, cor: AZUL }); y += 54;
  const wc = (L - 16) / 3;
  d.periodos.forEach((p, i) => { const x = M + i * (wc + 8); doc.roundedRect(x, y, wc, 50, 8).fill(FUNDO); txt(p.rotulo, x + 10, y + 8, { t: 8, cor: CINZA }); txt(p.pct, x + 10, y + 20, { b: true, t: 13, cor: p.pct.startsWith("−") ? VERMELHO : VERDE }); txt(p.valor, x + 10, y + 36, { t: 8, cor: CINZA }); });
  y += 62;
  txt(`Em 30 dias, quem mais ajudou foi ${d.ajudou} e quem mais pesou contra foi ${d.pesou}. Variação de mercado, sem contar aportes.`, M, y, { t: 8.5, cor: CINZA, w: L, quebra: true }); y += 20;

  // gráficos
  titulo("Como o patrimônio está dividido e como evoluiu", 150);
  const wg = (L - 12) / 2, hg = wg * (250 / 360);
  doc.image(svgParaPng(d.pizza), M, y, { width: wg });
  doc.image(svgParaPng(d.linha), M + wg + 12, y, { width: wg });
  y += hg + 10;

  titulo("Distribuição por classe", 60);
  tabela([{ r: "Classe", w: 0.55 }, { r: "Valor", w: 0.27, a: "right" }, { r: "Peso", w: 0.18, a: "right" }], d.classes.map((c) => [c.nome, c.valor, c.pct]));

  titulo(`Rentabilidade das posições na B3 desde ${d.dataIni}`, 60);
  tabela([{ r: "Referência", w: 0.7 }, { r: "No período", w: 0.3, a: "right" }], d.rentab.map(([n, v]) => [n, sinal(v)]));

  // um cartão por ativo: selo, valor, peso, mini gráfico de 90 pregões e variações
  titulo(`Meus ativos (${d.ativos.length})`, 100);
  const wa = (L - 10) / 2, ha = 86;
  const corDe = (v) => (v && v.startsWith("−") ? VERMELHO : VERDE);
  const cartao = (a, x, yy) => {
    doc.roundedRect(x, yy, wa, ha, 8).lineWidth(1).strokeColor(LINHA).stroke();
    doc.circle(x + 22, yy + 23, 14).fill(a.cor);
    const sig = a.sigla.slice(0, 4);
    txt(sig, x + 8, yy + 19.5, { b: true, t: 7, cor: "#ffffff", w: 28, a: "center" });
    const longo = a.nome.length > 12;
    txt(a.nome, x + 44, yy + 10, { b: true, t: longo ? 8.2 : 10, w: wa - 144 });
    txt(a.descricao, x + 44, yy + 25, { t: 7.5, cor: CINZA, w: wa - 150 });
    txt(a.valor, x + wa - 96, yy + 10, { b: true, t: longo ? 8.2 : 10, w: 86, a: "right" });
    txt(`${a.pct} da carteira`, x + wa - 110, yy + 25, { t: 7.5, cor: CINZA, w: 100, a: "right" });
    doc.roundedRect(x + 10, yy + 41, wa - 20, 4, 2).fill(FUNDO);
    doc.roundedRect(x + 10, yy + 41, Math.max(4, (wa - 20) * Math.min(1, a.peso / 100)), 4, 2).fill(a.cor);
    txt([a.detalhe, a.casa].filter(Boolean).join(" · "), x + 10, yy + 50, { t: 7, cor: CINZA, w: wa - 20 });
    if (a.serie) {
      const gx = x + 10, gy = yy + 63, gw = wa * 0.42, gh = 17, mn = Math.min(...a.serie), mx = Math.max(...a.serie), cor = corDe(a.var30);
      a.serie.forEach((v, k) => { const px = gx + (k / (a.serie.length - 1)) * gw, py = gy + gh - ((v - mn) / (mx - mn || 1)) * gh; k ? doc.lineTo(px, py) : doc.moveTo(px, py); });
      doc.lineWidth(1.2).strokeColor(cor).stroke();
      [["Dia", a.varDia], ["30 dias", a.var30], ["12 meses", a.var12]].forEach(([r, v], k) => { const cx = x + wa * 0.48 + k * (wa * 0.17); txt(r, cx, yy + 63, { t: 6.5, cor: CINZA, w: wa * 0.17 }); txt(v || "—", cx, yy + 73, { b: true, t: 7.5, cor: corDe(v), w: wa * 0.17 }); });
    } else txt("Sem histórico diário nesta demonstração", x + 10, yy + 69, { t: 7.5, cor: CINZA, w: wa - 20 });
  };
  for (let k = 0; k < d.ativos.length; k += 2) {
    cabe(ha + 8);
    cartao(d.ativos[k], M, y);
    if (d.ativos[k + 1]) cartao(d.ativos[k + 1], M + wa + 10, y);
    y += ha + 8;
  }
  cabe(16); txt(`Concentração: as 3 maiores posições (${d.top}) somam ${d.topPct}.`, M, y, { t: 8.5, w: L, quebra: true }); y += 20;

  titulo("Onde está custodiado", 60);
  tabela([{ r: "Instituição", w: 0.55 }, { r: "Valor", w: 0.27, a: "right" }, { r: "Peso", w: 0.18, a: "right" }], d.casas.map((c) => [c.nome, c.valor, c.pct]));

  titulo("Proventos", 70);
  txt(`Recebidos nos últimos 12 meses: ${d.recebidos}`, M, y, { b: true, t: 9.5 }); y += 18;
  if (d.anunciados.length) tabela([{ r: "Ativo (anunciado)", w: 0.4 }, { r: "Pagamento", w: 0.3 }, { r: "Valor", w: 0.3, a: "right" }], d.anunciados.map((a) => [a.tk, a.data, a.valor]));
  else { txt("Sem pagamentos anunciados.", M, y, { t: 9 }); y += 16; }

  // rodapé em todas as páginas
  const { count } = doc.bufferedPageRange();
  for (let i = 0; i < count; i++) {
    doc.switchToPage(i); doc.page.margins.bottom = 0;
    txt("Protótipo acadêmico (squad Satoshis) com dados fictícios. Não é documento oficial nem recomendação de investimento.", M, 810, { t: 7, cor: CINZA, w: L - 60 });
    txt(`${i + 1}/${count}`, M + L - 50, 810, { t: 7, cor: CINZA, w: 50, a: "right" });
  }
  doc.end();
  return pronto;
}
