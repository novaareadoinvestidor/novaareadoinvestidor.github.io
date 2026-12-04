/* Atalho para a Emília no WhatsApp.
 * Na primeira vez é um botão flutuante acima do "Pergunte à IA". Depois de usado (ou fechado),
 * ele se recolhe num ícone discreto no topo, para não confundir com a assistente do site. */
(function () {
  const LINK = "https://wa.me/551152170290?text=Oi", K = "wa:atalho";
  const ICONE = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 20.5 5 16.2A8.5 8.5 0 1 1 8 19.1Z"/><path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.6-2.2-1.1-.9 1c-1.2-.5-2.2-1.5-2.7-2.7l1-.9L10.6 7.5Z"/></svg>';
  const ler = () => { try { return localStorage.getItem(K) === "guardado"; } catch (e) { return false; } };
  const gravar = () => { try { localStorage.setItem(K, "guardado"); } catch (e) { /* sem armazenamento, vale só nesta visita */ } };

  function noTopo() {
    const barra = document.querySelector(".top-actions");
    if (!barra || document.getElementById("waTopo")) return;
    const a = document.createElement("a");
    a.id = "waTopo"; a.className = "icon-btn wa-topo-btn"; a.href = LINK; a.target = "_blank"; a.rel = "noopener";
    a.title = "Emília no WhatsApp"; a.setAttribute("aria-label", "Abrir a Emília no WhatsApp"); a.innerHTML = ICONE;
    barra.insertBefore(a, document.getElementById("searchBtn"));
  }
  if (ler()) return noTopo();

  const caixa = document.createElement("div");
  caixa.className = "wa-fab";
  caixa.innerHTML = `<button type="button" class="wa-fab-x" aria-label="Guardar o atalho do WhatsApp">×</button><a href="${LINK}" target="_blank" rel="noopener">${ICONE}<span>WhatsApp</span></a>`;
  document.body.appendChild(caixa);
  function guardar() { gravar(); caixa.remove(); noTopo(); }
  caixa.querySelector(".wa-fab-x").addEventListener("click", guardar);
  caixa.querySelector("a").addEventListener("click", () => setTimeout(guardar, 300));
})();
