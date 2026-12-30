// Música de fundo de cada jogo do Impro Games. Entra pelo fonte/monta.py nos jogos que têm um mp3 em jogos/musicas/.
// Segue o botão de som do próprio jogo (a variável mudo dele) e para quando a página some da tela.
(() => {
  // duração da volta (s) e volume. O Contar até 10 é de propósito o mais baixo de todos.
  const M = { 'seja-obvio': [66.20689, .5], 'entra-e-sai': [60.95238, .45], 'tijolo-por-tijolo': [73.84615, .5], 'contar-ate-10': [68.57143, .55], 'xotoro': [50.52633, .45] };
  const id = location.pathname.split('/').at(-2), AC = window.AudioContext || window.webkitAudioContext;
  if (!M[id] || !AC) return;
  const [dura, vol] = M[id]; let ac, g, foi = false;
  const calado = () => { try { return !!mudo } catch { return false } };
  const ajusta = () => { if (g) g.gain.setTargetAtTime(calado() ? 0 : vol, ac.currentTime, .12) };
  async function comeca() {
    if (foi) return; foi = true;
    try {
      ac = new AC(); g = ac.createGain(); g.gain.value = 0; g.connect(ac.destination);
      const d = await (await fetch('../musicas/' + id + '.mp3')).arrayBuffer(), b = await new Promise((ok, no) => ac.decodeAudioData(d, ok, no)?.catch?.(no));
      const s = ac.createBufferSource(); s.buffer = b; s.loop = true;
      s.loopStart = .25; s.loopEnd = .25 + dura; s.connect(g); s.start(0, .5);   // o arquivo tem 0,5 s de sobra de cada lado
      setTimeout(ajusta, 150); window.MUSICA = { ac, g };
    } catch { }
  }
  const acorda = () => { comeca(); if (!document.hidden && ac && ac.state != 'running') ac.resume().catch(() => {}); setTimeout(ajusta, 0) };
  for (const t of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(t, acorda, true);
  addEventListener('pagehide', () => ac?.suspend());
  document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : ac.resume().catch(() => {}) });
  comeca();
})();
