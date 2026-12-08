/* Atalho para a Emília no WhatsApp: um ícone redondo no topo, à direita, junto dos outros botões.
 * Não usa botão flutuante, para não poluir a tela nem confundir com o "Pergunte à IA". */
(function () {
  const barra = document.querySelector(".top-actions");
  if (!barra || document.getElementById("waTopo")) return;
  const a = document.createElement("a");
  a.id = "waTopo"; a.className = "icon-btn wa-topo-btn"; a.href = "https://wa.me/551152170290?text=Oi"; a.target = "_blank"; a.rel = "noopener";
  a.title = "Emília no WhatsApp"; a.setAttribute("aria-label", "Abrir a Emília no WhatsApp");
  a.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 20.5 5 16.2A8.5 8.5 0 1 1 8 19.1Z"/><path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.6-2.2-1.1-.9 1c-1.2-.5-2.2-1.5-2.7-2.7l1-.9L10.6 7.5Z"/></svg>';
  barra.insertBefore(a, document.getElementById("searchBtn"));
})();

// Abrir o site já acorda o servidor da Emília no WhatsApp (o plano gratuito do Render dorme quando fica parado).
(function () {
  if (!/\.github\.io$/.test(location.hostname)) return; // testes locais não chamam o servidor
  const acordar = () => { if (!document.hidden) fetch("https://assistente-b3-whatsapp.onrender.com/saude", { mode: "no-cors", cache: "no-store" }).catch(() => {}); };
  acordar(); setInterval(acordar, 600000); document.addEventListener("visibilitychange", acordar);
})();
