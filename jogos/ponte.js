// Liga cada jogo à plataforma Impro Games. Entra em todo jogo antes dos scripts dele (quem põe é fonte/monta.py).
(() => {
  let casa = null; try { casa = parent !== window ? parent.IMPRO : null } catch {}
  if (parent === window) { window.impro = window.claude; return }   // jogo aberto sozinho: nada muda
  window.impro = {
    use: n => casa ? casa.use(n) : Promise.resolve(null),         // salvar imagem etc. passa pela plataforma
    hot: { ready: f => f(casa?.estado() ?? {}), snapshot: f => { if (casa) casa.foto = f } }   // partida aberta sobrevive a uma versão nova
  };
  // link para fora (WhatsApp, Instagram) quem abre é a página de cima
  addEventListener('click', e => { const a = e.target.closest?.('a[href^="http"]'); if (a && casa) { e.preventDefault(); casa.abre(a.href) } });
  addEventListener('DOMContentLoaded', () => {
    const tour = location.pathname.split('/').at(-2) == 'tour';   // o passeio não é jogo
    const b = document.createElement('button'), s = document.createElement('style');
    s.textContent = '#volta{position:fixed;z-index:50;top:6px;left:8px;width:auto;min-height:44px;margin:0;padding:6px 16px 6px 10px;display:flex;align-items:center;gap:4px;border:0;border-radius:22px;background:#fff;color:#262020;font:700 16px/1 Figtree,system-ui,sans-serif;cursor:pointer}#volta[hidden]{display:none}#volta svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}#volta:focus-visible{outline:4px solid #262020;outline-offset:2px}';
    b.id = 'volta'; b.type = 'button'; b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>' + (tour ? 'Sair' : 'Jogos'); b.setAttribute('aria-label', tour ? 'Sair do tour' : 'Voltar para os jogos');
    b.onclick = () => parent.postMessage('impro:voltar', '*');
    document.head.append(s); document.body.prepend(b);
    // no meio da partida quem aparece é o Sair do jogo; o Jogos só fica na capa
    const id = location.pathname.split('/').at(-2), pan = document.getElementById('pan'), sair = document.getElementById('sair');
    const [alvo, fora] = {
      'o-bar': [document.body, () => !['start', 'menu'].includes(document.body.dataset.tela)],
      'xotoro': [document.getElementById('capa'), () => !document.getElementById('capa').classList.contains('on')],
      'teste-de-elenco': [pan, () => pan.hidden || !pan.classList.contains('tit')]
    }[id] || [document.body, () => !!sair && !sair.closest('[hidden]')];
    // o Press start do Teste de Elenco cobre tudo: o Jogos fica por cima dele e some enquanto o logo se monta
    if (id == 'teste-de-elenco') { b.style.zIndex = 100000; let foi = 0;
      for (const t of ['pointerdown', 'keydown']) addEventListener(t, e => { if (foi++ || b.contains(e.target)) return; b.style.visibility = 'hidden'; setTimeout(() => b.style.visibility = '', 4300) }, true) }
    const ve = () => { const h = fora(); if (b.hidden != h) b.hidden = h };
    new MutationObserver(ve).observe(alvo, { subtree: alvo == document.body && id != 'o-bar', attributes: true, attributeFilter: ['hidden', 'class', 'data-tela'] }); ve();
  });
})();
