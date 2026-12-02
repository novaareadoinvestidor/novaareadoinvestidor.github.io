/* Visual profissional: troca qualquer emoji que apareça no site por um ícone de linha (SVG) no estilo da B3.
 * Funciona sozinho: observa a página e converte o que for desenhado (telas, tours, chat, avisos).
 * Emojis sem ícone equivalente (carinhas, mãozinhas etc.) são removidos.
 * Para manter um emoji de propósito, envolva o trecho em um elemento com o atributo data-emoji="manter".
 */
window.ICONES = (function () {
  const D = {
    // navegação e ações
    "🏠": '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    "🧭": '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
    "🔎": '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    "🔍": '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    "🔗": '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    "🔁": '<path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>',
    "🔄": '<path d="M3 12a9 9 0 0 1 15-6.7L21 8M21 3v5h-5M21 12a9 9 0 0 1-15 6.7L3 16M3 21v-5h5"/>',
    "⬇": '<path d="M12 4v12M6 11l6 6 6-6M4 20h16"/>',
    "➡": '<path d="M4 12h16M14 6l6 6-6 6"/>',
    "➤": '<path d="M5 12h14M13 6l6 6-6 6"/>',
    "✕": '<path d="M6 6l12 12M18 6 6 18"/>',
    "❌": '<path d="M6 6l12 12M18 6 6 18"/>',
    "✓": '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    "✔": '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    "✅": '<circle cx="12" cy="12" r="9"/><path d="m8 12.5 3 3 5-6"/>',
    "☑": '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="m8 12.5 3 3 5-6"/>',
    "❓": '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01"/>',
    "❔": '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01"/>',
    "ℹ": '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/>',
    "⚠": '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
    "🛠": '<path d="M14.7 6.3a4 4 0 0 0 5 5L21 13l-8 8-3-3 6-6zM3 21l6-6M9.3 9.3 4 4l2-2 5.3 5.3"/>',
    "⚙": '<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
    "🔔": '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10.3 20a2 2 0 0 0 3.4 0"/>',
    "⏰": '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M5 3 2 6M19 3l3 3"/>',
    "⏳": '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    "🗓": '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
    "📅": '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
    "📆": '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
    "👁": '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    "👀": '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    "🙈": '<path d="M3 3l18 18M10.6 5.1A10.4 10.4 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6"/>',
    "🔒": '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    "🔐": '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    "🔑": '<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M17 6l3 3M15 8l2 2"/>',
    "🛡": '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
    "✦": '<path d="M12 3l1.9 5.6 5.6 1.9-5.6 1.9L12 18l-1.9-5.6-5.6-1.9 5.6-1.9z"/>',
    "✨": '<path d="M12 3l1.9 5.6 5.6 1.9-5.6 1.9L12 18l-1.9-5.6-5.6-1.9 5.6-1.9z"/>',
    "⭐": '<path d="M12 3l2.6 5.6L20 9.3l-4 4 1 5.7-5-2.8-5 2.8 1-5.7-4-4 5.4-.7z"/>',
    "☆": '<path d="M12 3l2.6 5.6L20 9.3l-4 4 1 5.7-5-2.8-5 2.8 1-5.7-4-4 5.4-.7z"/>',
    "🎯": '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    "🚀": '<path d="M5 15c-1.5 1.5-2 5-2 5s3.5-.5 5-2M14 4c3-1 6-1 6-1s0 3-1 6l-7 7-5-5z"/><circle cx="15" cy="9" r="1.5"/>',
    "🎉": '<path d="M4 20 9 7l8 8z"/><path d="M14 4v2M18 6l-1.5 1.5M20 10h-2M12 9l2-2"/>',
    "🏆": '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
    "🎓": '<path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/>',
    "🎬": '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3z"/>',
    "▶": '<path d="M8 5v14l11-7z"/>',
    "📭": '<path d="M3 13h5l2 3h4l2-3h5"/><path d="M5 6h14l2 7v6H3v-6z"/>',
    "📬": '<path d="M3 13h5l2 3h4l2-3h5"/><path d="M5 6h14l2 7v6H3v-6z"/>',
    "📧": '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    "💬": '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.4A8 8 0 1 1 21 12z"/>',
    "📱": '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
    "💻": '<rect x="4" y="5" width="16" height="11" rx="2"/><path d="M2 19h20"/>',
    "🖥": '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
    // finanças e dados
    "💰": '<circle cx="12" cy="12" r="9"/><path d="M14.5 9.5c-.5-1-1.5-1.5-2.5-1.5-1.5 0-2.5.8-2.5 2s1 1.6 2.5 2 2.5.8 2.5 2-1 2-2.5 2c-1.2 0-2.2-.6-2.6-1.6M12 6v2m0 8v2"/>',
    "💵": '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/>',
    "💸": '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/>',
    "🪙": '<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>',
    "🏦": '<path d="M3 21h18M4 10h16M12 3 3 8h18z"/><path d="M6 10v8M10 10v8M14 10v8M18 10v8"/>',
    "🏛": '<path d="M3 21h18M4 10h16M12 3 3 8h18z"/><path d="M6 10v8M10 10v8M14 10v8M18 10v8"/>',
    "🏢": '<path d="M3 21h18M5 21V7l7-4 7 4v14"/><path d="M9 10h1M14 10h1M9 14h1M14 14h1M10 21v-3h4v3"/>',
    "📈": '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 6-6"/><path d="M15 8h5v5"/>',
    "📉": '<path d="M3 3v18h18"/><path d="m7 9 4 4 3-3 6 6"/><path d="M15 16h5v-5"/>',
    "📊": '<path d="M4 20V10M10 20V4M16 20v-7M2 20h20"/>',
    "🥧": '<path d="M21 12A9 9 0 1 1 12 3v9z"/><path d="M15 3.5A9 9 0 0 1 20.5 9H15z"/>',
    "🧮": '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01"/>',
    "🧾": '<path d="M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
    "📄": '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',
    "📃": '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',
    "📑": '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',
    "📋": '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6M9 14h6M9 18h3"/>',
    "📗": '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 9h16M4 15h16M10 3v18"/>',
    "📘": '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/>',
    "📚": '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/>',
    "📰": '<path d="M4 4h13v16H6a2 2 0 0 1-2-2z"/><path d="M17 8h3v10a2 2 0 0 1-2 2M8 8h5M8 12h5M8 16h5"/>',
    "🗞": '<path d="M4 4h13v16H6a2 2 0 0 1-2-2z"/><path d="M17 8h3v10a2 2 0 0 1-2 2M8 8h5M8 12h5M8 16h5"/>',
    "📌": '<path d="M9 4h6l-1 6 3 3H7l3-3z"/><path d="M12 13v8"/>',
    "📍": '<path d="M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>',
    "✂": '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12"/>',
    "🗳": '<path d="M4 14h16v6H4z"/><path d="m8 9 3 3 5-6"/>',
    "💼": '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/>',
    "🌎": '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    "🌍": '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    "🌐": '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    "🧺": '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    "🌳": '<path d="M12 22v-7M9 18h6"/><path d="M12 2a6 6 0 0 0-5.7 7.9A4.5 4.5 0 0 0 8.5 18h7a4.5 4.5 0 0 0 2.2-8.1A6 6 0 0 0 12 2z"/>',
    "🎢": '<path d="M2 17c3-9 5-9 7 0s4 9 6 0 4-9 7-3"/>',
    "🧠": '<path d="M9.5 3a4.5 4.5 0 0 0-4.4 5.4A4 4 0 0 0 6 16h1v3a2 2 0 0 0 2 2h2V3z"/><path d="M14.5 3a4.5 4.5 0 0 1 4.4 5.4A4 4 0 0 1 18 16h-1v3a2 2 0 0 1-2 2h-2"/>',
    "💡": '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
    "👤": '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    "👥": '<circle cx="9" cy="8" r="3.5"/><path d="M2 20a7 7 0 0 1 14 0M16 4.5a3.5 3.5 0 0 1 0 7M18 13.5a7 7 0 0 1 4 6.5"/>',
    "🤝": '<path d="M11 17l2 2a1.4 1.4 0 0 0 2-2M14 14l2.5 2.5a1.4 1.4 0 0 0 2-2l-3.9-3.9a2.8 2.8 0 0 0-4 0l-.9.9a1.4 1.4 0 0 1-2-2l2.8-2.8a5 5 0 0 1 6 0l.7.4L21 6M3 6l5 5M21 13l-2 2M3 13l5 5"/>',
    "🧑‍💼": '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    "🙂": '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    "🙋": '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  };
  // emojis de status viram um ponto colorido (sem desenho)
  const PONTO = { "🟢": "#137a43", "🔴": "#b3261e", "🟠": "#c2410c", "🟡": "#c79a00", "🔵": "#0b56b8", "⚪": "#9aa7bd", "⚫": "#14213d" };
  // estrela cheia: mesmo desenho, preenchido
  const CHEIA = { "★": true };

  // setas tipográficas (← → ↗ ↩ …) e os sinais © ® ™ ‼ ⁉ ficam como texto: não são emojis de verdade
  const RE = /(?:(?![\u00A9\u00AE\u203C\u2049\u2122\u2190-\u21FF\u2328\u23CF\u24C2\u25AA\u25AB\u25FB-\u25FE])\p{Extended_Pictographic}|[\u2605\u2606\u2713\u2714\u2715\u27A4\u2B07\u2139])\uFE0F?(?:\u200D\p{Extended_Pictographic}\uFE0F?)*/gu;
  const PULA = new Set(["SCRIPT", "STYLE", "TEXTAREA", "INPUT", "OPTION", "SELECT", "TITLE", "NOSCRIPT", "svg", "SVG"]);
  const NS = "http://www.w3.org/2000/svg";

  function svgPara(e) {
    const k = e.replace(/️/g, "");
    if (PONTO[k]) { const s = document.createElement("span"); s.className = "ic-ponto"; s.style.background = PONTO[k]; s.setAttribute("aria-hidden", "true"); return s; }
    const d = CHEIA[k] ? D["⭐"] : D[k] || D[e];
    if (!d) return null;
    const s = document.createElement("span"); s.className = "ic-emo" + (CHEIA[k] ? " cheia" : ""); s.setAttribute("aria-hidden", "true");
    s.innerHTML = `<svg viewBox="0 0 24 24" width="1em" height="1em" fill="${CHEIA[k] ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
    return s;
  }
  function trocarNo(no) {
    const txt = no.nodeValue; RE.lastIndex = 0; if (!RE.test(txt)) return; RE.lastIndex = 0;
    const frag = document.createDocumentFragment(); let ult = 0, m;
    while ((m = RE.exec(txt))) {
      if (m.index > ult) frag.appendChild(document.createTextNode(txt.slice(ult, m.index)));
      const el = svgPara(m[0]); if (el) frag.appendChild(el);
      ult = m.index + m[0].length;
      // remove o espaço que sobrava depois de um emoji apagado no começo do texto
      if (!el && txt[ult] === " " && (m.index === 0 || txt[m.index - 1] === " ")) ult++;
    }
    if (ult < txt.length) frag.appendChild(document.createTextNode(txt.slice(ult)));
    no.parentNode.replaceChild(frag, no);
  }
  function limpar(raiz) {
    if (!raiz || !raiz.nodeType) return;
    if (raiz.nodeType === 3) { if (raiz.parentNode && !pular(raiz.parentNode)) trocarNo(raiz); return; }
    if (raiz.nodeType !== 1 || pular(raiz)) return;
    const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (pular(n.parentNode) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
    const nos = []; for (let n = w.nextNode(); n; n = w.nextNode()) nos.push(n);
    nos.forEach(trocarNo);
    // textos de botões/links com emoji em atributos (title, aria-label, placeholder)
    raiz.querySelectorAll && raiz.querySelectorAll("[title],[aria-label],[placeholder]").forEach((el) => ["title", "aria-label", "placeholder"].forEach((a) => { const v = el.getAttribute(a); if (v && (RE.lastIndex = 0, RE.test(v))) { RE.lastIndex = 0; el.setAttribute(a, v.replace(RE, "").replace(/\s{2,}/g, " ").trim()); } }));
  }
  function pular(el) {
    for (let e = el; e && e.nodeType === 1; e = e.parentNode) { if (PULA.has(e.nodeName) || e.isContentEditable || (e.dataset && e.dataset.emoji === "manter")) return true; }
    return false;
  }
  function iniciar() {
    limpar(document.body);
    new MutationObserver((ms) => ms.forEach((m) => { m.addedNodes.forEach(limpar); if (m.type === "characterData") limpar(m.target); }))
      .observe(document.body, { childList: true, subtree: true, characterData: true });
    // título da aba
    if (RE.test(document.title)) { RE.lastIndex = 0; document.title = document.title.replace(RE, "").trim(); }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
  return { limpar };
})();
