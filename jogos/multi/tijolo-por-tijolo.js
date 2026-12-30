// Multiplayer do Tijolo por Tijolo: cada um escreve no seu celular, os outros veem a parede crescer.
// O dono da sala só diz de quem é a vez; cada tijolo é gravado por quem escreveu: "torto|palavra passada|texto".
// Sem Firebase (config.js null) nada muda. O modo WhatsApp (copiar e colar) sai da capa aqui, porque a sala faz o papel dele.
if (Sala.pronta) {
  const nat = { capa, assenta, envia, leitura, prova, final, rosto }, sairNat = $('#sair').onclick, guardaNat = mem.set, SEP = '|';
  let M = null;                      // M = estou numa sala: { E: o jogo, vista: a tela que está montada, desde }
  const est = document.createElement('style');
  est.textContent = `.gente{display:grid;grid-template-columns:repeat(auto-fill,minmax(84px,1fr));gap:14px 8px;margin-top:22px}.gente li{text-align:center;font-weight:700;line-height:1.15;overflow-wrap:anywhere}.gente svg{width:60px;height:76px;margin:0 auto 5px}.as .quem{margin-bottom:12px}.as .quem svg{width:56px;height:72px}.as .quem .lil{font-size:28px}`;
  document.head.append(est);
  const En = Entrada({ jogo: 'tijolo-por-tijolo', titulo: 'Tijolo por Tijolo', max: MAX, b: 'b', b2: 'b cl', pinta: h => tela(`<main class="s">${h}</main>`), nome: () => cfg.eu, guarda: n => { cfg.eu = n; guarda() }, bip: som.ok, chegou: () => { M ??= { E: null, vista: '' }; chegou() } });
  capa = () => {
    nat.capa(); if (!$('.breve')) return; $('#sala').textContent = 'Com um celular só'; $('#zap').remove(); $('#rec').remove();
    const n = document.createElement('button'); n.className = 'b'; n.id = 'multi'; n.textContent = 'Cada um no seu celular'; $('.breve').replaceWith(n); n.onclick = () => { som.ok(); En.porta() };
  };
  mensagem = P => '*TIJOLO POR TIJOLO*\n\n' + P.tij.map((t, i) => `🧱 ${t.n}: ${frase(P, i)}${t.torto ? ' (torto)' : ''}`).join('\n') + '\n\nMonte a sua história: ' + LINK;
  $('#sair').onclick = () => {
    clearInterval(vigia); if (!M) { En.sai(true); return S ? sairNat() : capa() }
    const E = M.E; M = null; S = null; En.sai(!E || E.fase == 'lobby'); capa();
  };
  mem.set = (k, v) => { if (!M || k != 'partida') guardaNat(k, v) };   // a partida da sala não vira "Continuar a partida"

  const manda = x => { M.E = { ...M.E, ...x }; Sala.est(M.E); };
  const nomeDe = id => Sala.dados.gente?.[id]?.n || '?', ligado = id => !!Sala.dados.gente?.[id]?.on;
  const bruto_ = (i, a = M.E.autor[i]) => Sala.dados.resp?.[M.E.n]?.[i]?.[a];
  rosto = n => { if (!M) return nat.rosto(n); const i = M.E.quem.findIndex(id => nomeDe(id) == n); return cara(i < 0 ? 0 : i) };
  function monta() {
    const E = M.E, tij = [];
    for (let i = 0; i < E.autor.length; i++) { const b = bruto_(i); if (b == null) break; const [t, w, ...r] = b.split(SEP); tij.push({ n: nomeDe(E.autor[i]), t: r.join(SEP), torto: t == '1', w }) }
    return { modo: 'online', N: E.N, tempo: E.tempo, palavra: E.palavra, tij, k: E.k, titulo: E.titulo };
  }
  const proximo = de => { const q = M.E.quem, i = q.indexOf(de); for (let k = 1; k <= q.length; k++) { const x = q[(i + k) % q.length]; if (ligado(x)) return x } return de };

  function chegou() {
    let E = null; try { E = JSON.parse(Sala.dados.est) } catch {}
    E = M.E = E || { n: 'p0', fase: 'lobby', quem: [], autor: [], k: 0 };
    if (E.fase == 'lobby') { S = null; return lobby() }
    if (Sala.dono) {
      const novos = Sala.online().map(p => p.id).filter(id => !E.quem.includes(id)).slice(0, MAX - E.quem.length);
      if (novos.length) return manda({ quem: [...E.quem, ...novos] }), chegou2();
      if (E.fase == 'escreve' && bruto_(E.autor.length - 1) != null)
        return manda(E.autor.length == E.N ? { fase: 'leitura', k: 0 } : { autor: [...E.autor, proximo(E.autor.at(-1))] }), chegou2();
      if (E.fase == 'leitura' && Sala.dados.resp?.[E.n]?.['l' + E.k]) return avanca(), chegou2();
    }
    chegou2();
  }
  function chegou2() {               // só desenha; roda depois das decisões do dono
    if (!M) return; const E = M.E, i = E.autor.length - 1;
    if (E.fase == 'lobby') return;
    if (E.fase == 'escreve') {
      const minha = E.autor[i] == Sala.uid && bruto_(i) == null, v = E.n + 'e' + i + minha + (minha ? '' : E.quem.length + '' + Sala.dono + (bruto_(i) != null));
      if (v == M.vista) return; const cai = M.i != i; M.vista = v; M.i = i; S = monta();
      if (minha) { try { navigator.vibrate?.(80) } catch {} som.ok(); return vez() }
      return assiste(cai);
    }
    if (E.fase == 'leitura') { const v = E.n + 'l' + E.k + Sala.dono; if (v == M.vista) return; const cai = M.i != 'l' + E.k; M.vista = v; M.i = 'l' + E.k; S = monta(); return leitura(cai) }
    if (E.fase == 'prova') {
      const v = E.n + 'p'; if (v != M.vista) { M.vista = v; S = monta(); if (!$('.le') || M.i != 'l' + (E.N - 1)) { S.k = E.N - 1; nat.leitura(false) } return prova() }
      const t = $('#ti'); if (t && !Sala.dono && t.value != (E.titulo || '')) { t.value = E.titulo || ''; t.oninput({ target: t }) }
      if (t && Sala.dono != M.donoFinal) final();
    }
  }

  /* ---------- sala de espera ---------- */
  function lobby() {
    const g = Sala.online(), dono = Sala.dono, v = 'lobby' + dono;
    if (M.vista != v) {              // monta uma vez; depois só troca a lista, para não apagar o que o dono está escrevendo
      M.vista = v; M.i = null;
      tela(`<form class="s">${En.convite()}<ul class="gente"></ul>${dono ? campoPalavra.replace(/<p>.*?<\/p>/, '<p>O primeiro tijolo tem que usar.</p>') + tempos() + '<p class="av" role="status" id="av"></p>' : ''}<div class="fim">${dono ? '<button class="b" id="vai"></button>' : '<p class="vz" role="status"></p>'}</div></form>`);
      En.ligaConvite(); $('#cop').type = 'button';
      if (dono) ligaCampos();
      $('form').onsubmit = e => {
        e.preventDefault(); if (!Sala.dono) return; const p = lePalavra(), quem = Sala.online().slice(0, MAX).map(x => x.id);
        if (quem.length < 2) return; if (!p) return $('#av').textContent = 'Falta a palavra para começar.';
        som.ok(); manda({ n: 'p' + (+M.E.n.slice(1) + 1), fase: 'escreve', quem, autor: [quem[0]], N: TAM[quem.length], tempo: cfg.tempo, palavra: p, k: 0, titulo: '' });
      };
    }
    $('.gente').innerHTML = g.map((p, i) => `<li>${cara(i)}${esc(p.n)}</li>`).join('');
    if (dono) { $('#vai').disabled = g.length < 2; $('#vai').textContent = g.length < 2 ? 'Falta 1 pessoa' : 'Começar' }
    else $('.fim .vz').textContent = g.length < 2 ? 'Esperando mais gente entrar' : `${Sala.nomeDono} vai começar a história`;
  }

  /* ---------- enquanto outra pessoa escreve ---------- */
  let vigia = 0;
  function assiste(cai) {
    const E = M.E, i = E.autor.length - 1, id = E.autor[i], n = nomeDe(id), feito = bruto_(i) != null;
    const cartao = `<div class="quem">${rosto(n)}<div><p>${feito ? 'Tijolo no lugar!' : proximo(id) == Sala.uid ? 'Depois é você. Agora escreve' : 'Agora quem escreve é'}</p><div class="lil">${esc(n)}</div></div></div>
<div class="prox" style="margin-top:0"><div class="lil">${passo(E.N, i)[0].replace(/[,:]$/, '')}…</div><div>com a palavra <span class="pal">${esc(i ? S.tij[i - 1].w : E.palavra)}</span></div></div><p class="est">Tijolo ${i + 1} de ${E.N}. ${S.tij.length ? estado() : ''}</p><div class="fim"><button class="b cl" id="pula" hidden>Passar a vez</button></div>`;
    if (S.tij.length) { if (cai) som.tijolo(); tela(`<main class="as"><div class="muro ${cai ? 'bate' : ''}">${parede(S.tij.length, cai)}</div><div class="em">${cartao}</div></main>`) }
    else tela(`<main class="s"><h2 style="margin-bottom:16px">A história vai começar</h2>${cartao}</main>`);
    $('#pula').onclick = () => { som.ok(); pula() };
  }
  const pula = () => { const E = M.E, i = E.autor.length - 1, p = proximo(E.autor[i]); if (p != E.autor[i] && bruto_(i) == null) { manda({ autor: [...E.autor.slice(0, i), p] }); chegou2() } };
  // o dono passa a vez de quem caiu; se a pessoa está lá mas sumiu, aparece um botão
  vigia = setInterval(() => {
    if (!M || !Sala.dono || !Sala.dados || M.E?.fase != 'escreve') return;
    const i = M.E.autor.length - 1, id = M.E.autor[i], k = M.E.n + i + id; if (M.relK != k) { M.relK = k; M.desde = Date.now(); M.caiu = 0 }
    M.caiu = ligado(id) ? 0 : M.caiu || Date.now(); if (M.caiu && Date.now() - M.caiu > 8000) return pula();
    const b = $('#pula'); if (b) b.hidden = Date.now() - M.desde < ((M.E.tempo || 60) + 30) * 1000;
  }, 1000);

  /* ---------- a minha vez: as telas são as de jogo.js ---------- */
  const entrega = () => { const t = S.tij.at(-1); Sala.resp(M.E.n, S.tij.length - 1, [t.torto ? 1 : 0, (t.w || '').slice(0, 30), t.t].join(SEP)) };
  assenta = () => { if (!M) return nat.assenta(); if (S.tij.length == S.N) { som.tijolo(); S.tij.at(-1).w = ''; return entrega() } nat.assenta() };
  envia = () => M ? entrega() : nat.envia();

  /* ---------- leitura e final ---------- */
  function avanca() { const E = M.E; if (E.fase != 'leitura') return; manda(E.k == E.N - 1 ? { fase: 'prova' } : { k: E.k + 1 }) }
  leitura = c => {
    nat.leitura(c); if (!M) return; const E = M.E, minha = E.autor[E.k] == Sala.uid, b = $('#vai');
    if (minha) $('.ql p').textContent = 'Leia o seu tijolo em voz alta';
    if (Sala.dono) b.onclick = () => { som.ok(); avanca(); chegou2() };
    else if (minha) b.onclick = () => { b.disabled = true; som.ok(); Sala.resp(E.n, 'l' + E.k, '1') };
    else b.outerHTML = `<p class="vz">${esc(nomeDe(E.autor[E.k]))} passa para o próximo</p>`;
  };
  prova = () => {
    nat.prova(); if (!M || Sala.dono) return;
    const a = $('.le .em>div'); if (a) new MutationObserver((_, o) => { const b = a.querySelector('#vai'); if (b) { o.disconnect(); b.textContent = 'Ver a história inteira' } }).observe(a, { childList: true });
  };
  final = () => {
    if (M) S.titulo = M.E.titulo || ''; nat.final(); if (!M) return;
    M.donoFinal = Sala.dono; const t = $('#ti'), velho = t.oninput; let r = 0;
    if (Sala.dono) { t.oninput = e => { velho(e); clearTimeout(r); r = setTimeout(() => M && manda({ titulo: t.value.trim() }), 300) }; $('#dnv').onclick = () => { manda({ fase: 'lobby' }); chegou() } }
    else { t.readOnly = true; $('main h2').textContent = 'O título'; t.placeholder = `${Sala.nomeDono} está escolhendo`; $('#dnv').outerHTML = `<p class="vz">${esc(Sala.nomeDono)} escolhe se tem outra história</p>` }
  };
  if (En.codigo) En.porta(En.codigo); else if ($('.capa')) capa();
}
