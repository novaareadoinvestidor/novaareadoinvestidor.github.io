/* Trilha da Retrospectiva: batida original gerada na hora pelo navegador (Web Audio), sem arquivo de música.
 * Parte 1 é mais animada, Parte 2 mais leve. A pessoa pode silenciar, e a escolha fica guardada. */
window.SOM_ANO = (function () {
  const K = "wr:som";
  let cx = null, mestre = null, ruido = null, timer = 0, passo = 0, quando = 0, estilo = null;
  const ligado = () => { try { return localStorage.getItem(K) !== "off"; } catch (e) { return true; } };
  const nota = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const ESTILOS = {
    1: { bpm: 112, acordes: [[57, 60, 64, 67], [53, 57, 60, 64], [48, 52, 55, 59], [55, 59, 62, 64]], bumbo: [0, 4, 8, 12, 14], palma: [4, 12] },
    2: { bpm: 96, acordes: [[50, 53, 57, 60], [55, 59, 62, 65], [48, 52, 55, 59], [57, 60, 64, 67]], bumbo: [0, 7, 8], palma: [4, 12] },
  };
  function preparar() {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
    if (!cx) {
      cx = new AC(); mestre = cx.createGain(); mestre.gain.value = 0;
      const comp = cx.createDynamicsCompressor(); mestre.connect(comp); comp.connect(cx.destination);
      ruido = cx.createBuffer(1, cx.sampleRate * 0.4, cx.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (cx.state === "suspended") cx.resume();
    return true;
  }
  function tom(freq, t, dur, vol, tipo = "sine", fim, filtro) {
    const o = cx.createOscillator(), g = cx.createGain(); o.type = tipo; o.frequency.setValueAtTime(freq, t);
    if (fim) o.frequency.exponentialRampToValueAtTime(fim, t + dur * 0.6);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    if (filtro) { const f = cx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = filtro; o.connect(f); f.connect(g); } else o.connect(g);
    g.connect(mestre); o.start(t); o.stop(t + dur + 0.05);
  }
  function chiado(t, dur, vol, freq, tipo = "highpass") {
    const s = cx.createBufferSource(), f = cx.createBiquadFilter(), g = cx.createGain(); s.buffer = ruido; f.type = tipo; f.frequency.value = freq;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(f); f.connect(g); g.connect(mestre); s.start(t); s.stop(t + dur + 0.02);
  }
  function agendar() {
    const e = ESTILOS[estilo], dur = 60 / e.bpm / 4;
    while (quando < cx.currentTime + 0.15) {
      const s = passo % 16, ac = e.acordes[Math.floor(passo / 16) % 4];
      if (e.bumbo.includes(s)) tom(150, quando, 0.28, 0.9, "sine", 45);
      if (e.palma.includes(s)) { chiado(quando, 0.16, 0.35, 1500, "bandpass"); chiado(quando + 0.012, 0.12, 0.22, 2200, "bandpass"); }
      if (s % 2 === 0) chiado(quando, s % 4 === 2 ? 0.09 : 0.035, s % 4 === 2 ? 0.14 : 0.08, 7500);
      if ([0, 3, 6, 8, 11, 14].includes(s)) tom(nota(ac[0] - 12), quando, dur * 2.4, 0.32, "triangle");
      if (s === 0) ac.forEach((m) => tom(nota(m), quando, dur * 15, 0.05, "sawtooth", null, 1100));
      if ([2, 5, 7, 10, 13, 15].includes(s)) tom(nota(ac[(s * 3) % 4] + 12), quando, dur * 1.6, 0.085, "square", null, 2600);
      quando += dur; passo++;
    }
  }
  function tocar(parte) {
    estilo = ESTILOS[parte] ? parte : 1;
    if (!ligado() || !preparar()) return;
    clearInterval(timer); passo = 0; quando = cx.currentTime + 0.06;
    mestre.gain.cancelScheduledValues(cx.currentTime); mestre.gain.setValueAtTime(0.0001, cx.currentTime); mestre.gain.linearRampToValueAtTime(0.28, cx.currentTime + 0.8);
    agendar(); timer = setInterval(agendar, 40);
  }
  function parar() {
    clearInterval(timer); timer = 0;
    if (cx) { mestre.gain.cancelScheduledValues(cx.currentTime); mestre.gain.setTargetAtTime(0.0001, cx.currentTime, 0.08); setTimeout(() => { if (!timer && cx.state === "running") cx.suspend(); }, 500); }
  }
  // brilho curto na troca de cartão
  function virar() { if (!timer || !cx) return; const t = cx.currentTime; tom(nota(81), t, 0.12, 0.09, "sine"); tom(nota(88), t + 0.07, 0.18, 0.07, "sine"); }
  function alternar() {
    const novo = !ligado(); try { localStorage.setItem(K, novo ? "on" : "off"); } catch (e) { /* vale só nesta visita */ }
    if (novo) tocar(estilo || 1); else parar();
    return novo;
  }
  document.addEventListener("visibilitychange", () => { if (!cx || !timer) return; if (document.hidden) cx.suspend(); else cx.resume(); });
  return { tocar, parar, virar, alternar, ligado, tocando: () => !!timer };
})();
