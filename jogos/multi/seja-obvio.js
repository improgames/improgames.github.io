// Multiplayer do Seja Óbvio: usa as telas de jogo.js e troca a passagem do celular por uma sala.
// O celular do dono da sala conduz a partida; os outros copiam o que ele mostra.
if (Sala.pronta) {
  const JOGO = 'seja-obvio', nat = { capa, passa, junta, comecar, quem, revela, placar, fim }, sairNat = $('#sair').onclick, guardaNat = mem.set;
  let M = null;                      // M = estou numa sala: { E: o jogo, vista, resp: bloco que estou escrevendo }
  const est = document.createElement('style');
  est.textContent = `.gente .falta svg{opacity:.35}.pe .vz{max-width:560px;margin:0 auto}.gr.so>button{cursor:default}`; document.head.append(est);
  const En = Entrada({ jogo: JOGO, titulo: 'Seja Óbvio', max: MAX, b: 'b', b2: 'b cl', pinta: h => tela(`<main class="s">${h}</main>`), nome: () => mem.get('eu', ''), guarda: n => mem.set('eu', n), bip: som.ok, chegou: () => { M ??= { E: null, vista: '', resp: '' }; chegou() } });
  capa = () => {
    nat.capa(); const b = $('.breve'); if (!b) return; $('#jogar').textContent = 'Com um celular só';
    const n = document.createElement('button'); n.className = 'b'; n.id = 'multi'; n.textContent = 'Cada um no seu celular'; b.replaceWith(n); n.onclick = () => { som.ok(); En.porta() };
  };
  $('#sair').onclick = () => {
    if (!M) { En.sai(true); return S ? sairNat() : capa() }
    const E = M.E; M = null; S = null; En.sai(!E || E.fase == 'lobby'); capa();
  };

  /* ---------- o jogo na sala ---------- */
  const E0 = (e, x) => { const y = { ...e, ...x }; return { n: y.n, fase: y.fase, bloco: y.bloco, r: y.r, pedidos: y.pedidos, quem: y.quem, grupos: y.grupos } };
  const manda = x => { M.E = E0(M.E, x); Sala.est(M.E) };
  const nomeDe = id => Sala.dados.gente?.[id]?.n || '?';
  const eu = () => M.E.quem.indexOf(Sala.uid), chaveBloco = () => M.E.n + '.' + M.E.bloco;
  function monta() {                 // a partida no formato de jogo.js
    const E = M.E, R = Sala.dados.resp?.[E.n];
    S = { nomes: E.quem.map(nomeDe), pedidos: E.pedidos, resp: E.pedidos.map((_, q) => E.quem.map(u => R?.[q]?.[u] ?? null)), grupos: E.grupos.map(g => g && g.map(x => [...x])), bloco: E.bloco, vez: 0, r: E.r, tela: E.fase };
  }
  const acabou = id => doBloco().every(q => Sala.dados.resp?.[M.E.n]?.[q]?.[id] != null);
  function chegou() {
    const d = Sala.dados; let E = null; try { E = JSON.parse(d.est) } catch {}
    M.E = E || E0({ n: 'p0', fase: 'lobby', bloco: 0, r: 0, pedidos: [], quem: [], grupos: [] });
    E = M.E;
    if (E.fase == 'lobby') { M.resp = ''; M.vista = ''; S = null; return lobby() }
    if (Sala.dono) {                 // quem chegou no meio entra na próxima leva de respostas
      const novos = Sala.online().map(p => p.id).filter(id => !E.quem.includes(id)).slice(0, MAX - E.quem.length);
      if (novos.length) return manda({ quem: [...E.quem, ...novos] });
    }
    if (eu() < 0) { S = null; M.vista = ''; return tela(`<main class="s passa"><h2 style="margin-top:20vh">Entrando na partida…</h2></main>`) }
    if (E.fase == 'escreve') {
      if (M.resp == chaveBloco()) return;            // estou escrevendo: nada mexe na minha tela
      monta(); M.resp = '';
      if (!acabou(Sala.uid)) { const v = 'pronto' + chaveBloco(); if (M.vista != v) { M.vista = v; pronto() } return }
      if (Sala.dono && Sala.online().every(p => !E.quem.includes(p.id) || acabou(p.id))) return mostrar();
      M.vista = ''; return espera();
    }
    const v = JSON.stringify(E) + Sala.dono; if (v == M.vista) return;
    const novo = M.passo != E.n + E.fase + E.r; M.passo = E.n + E.fase + E.r; M.vista = v; M.resp = '';
    monta(); E.fase == 'revela' ? revela(novo) : E.fase == 'placar' ? placar() : fim();
  }
  function lobby() {
    const g = Sala.online(), dono = Sala.dono, falta = MIN - g.length, foco = document.activeElement?.id;
    tela(`<main class="s">${En.convite()}
<ul class="gente" style="margin-top:26px">${g.map((p, i) => `<li>${cara(i)}${esc(p.n)}</li>`).join('')}</ul>
<div class="fim">${dono ? `<p class="lil" style="font-size:22px">Quantos pedidos?</p><div class="qt">${[5, 10, 15].map(q => `<button data-q="${q}" aria-pressed="${q == qtd}">${q}</button>`).join('')}</div>
<button class="b" id="vai" ${falta > 0 ? 'disabled' : ''}>${falta > 0 ? (falta > 1 ? `Faltam ${falta} pessoas` : 'Falta 1 pessoa') : 'Começar'}</button>` : `<p class="vz" role="status">${falta > 0 ? 'Esperando mais gente entrar' : `${esc(Sala.nomeDono)} vai começar a partida`}</p>`}</div></main>`);
    En.ligaConvite(); if (foco && $('#' + foco)) $('#' + foco).focus();
    if (dono) {
      $('.qt').onclick = e => { const b = e.target.closest('button'); if (b) { qtd = +b.dataset.q; mem.set('qtd', qtd); $('.qt').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x == b)) } };
      $('#vai').onclick = inicia;
    }
  }
  function inicia() {
    const quem = Sala.online().slice(0, MAX).map(p => p.id); if (quem.length < MIN) return manda({ fase: 'lobby' });
    let usados = mem.get('usados', []), livres = PEDIDOS.filter(p => !usados.includes(p)); if (livres.length < qtd) { usados = []; livres = [...PEDIDOS] }
    const pedidos = embaralha(livres).slice(0, qtd); mem.set('usados', [...usados, ...pedidos]); som.ok();
    manda({ n: 'p' + (+M.E.n.slice(1) + 1), fase: 'escreve', bloco: 0, r: 0, pedidos, quem, grupos: pedidos.map(() => null) });
  }
  function pronto() {                // o toque aqui é o que deixa o iPhone abrir o teclado
    const p = eu(), n = doBloco().filter(q => S.resp[q][p] == null).length;
    tela(`<main class="s passa"><p>Todo mundo responde ao mesmo tempo</p>${cara(p, 'ri', 'big')}<div class="lil">${esc(S.nomes[p])}</div>
<p style="margin-top:14px">${n > 1 ? `São ${n} pedidos seguidos.` : 'Falta 1 pedido.'} Em cada um, você tem 5 segundos para começar a escrever e mais 5 para terminar.</p><div class="fim"><button class="b" id="vai">Valendo!</button></div></main>`, COR[p % 10]);
    $('#vai').onclick = () => { const k = S.nomes.length; M.resp = chaveBloco(); S.tela = 'responde'; S.vez = ((p - S.bloco) % k + k) % k; responde() };
  }
  function espera() {
    const E = M.E, g = E.quem.map((id, i) => ({ id, i, on: Sala.dados.gente?.[id]?.on, ok: acabou(id) })).filter(p => p.on || p.ok), falta = g.filter(p => p.on && !p.ok);
    tela(`<main class="s passa"><h2 style="font-size:clamp(38px,11vw,60px);margin-top:4vh">Pronto!</h2><p style="margin-top:12px" role="status">Falta ${esc(lista(falta.map(p => nomeDe(p.id)))) || 'pouco'}.</p>
<ul class="gente" style="width:100%;margin-top:30px">${g.map(p => `<li class="${p.ok ? '' : 'falta'}">${cara(p.i, p.ok ? 'ri' : 'oh')}${esc(nomeDe(p.id))}</li>`).join('')}</ul>
<div class="fim">${Sala.dono ? '<button class="b cl" id="vai">Mostrar sem esperar</button>' : ''}</div></main>`);
    if (Sala.dono) $('#vai').onclick = mostrar;
  }
  function mostrar() { monta(); S.r = doBloco()[0]; M.resp = ''; M.passo = M.E.n + 'revela' + S.r; revela() }

  /* ---------- as telas de jogo.js, dentro da sala ---------- */
  mem.set = (k, v) => {
    if (!M || k != 'partida') return guardaNat(k, v);
    if (!v || !S) return;
    if (S.tela == 'responde') { const p = eu(); for (const q of doBloco()) if (S.resp[q][p] != null && Sala.dados.resp?.[M.E.n]?.[q]?.[Sala.uid] == null) Sala.resp(M.E.n, q, S.resp[q][p]) }
    else if (Sala.dono && ['revela', 'placar', 'fim'].includes(S.tela)) {
      const E = E0(M.E, { fase: S.tela, bloco: S.bloco, r: S.r, grupos: S.grupos }), j = JSON.stringify(E);
      M.passo = E.n + E.fase + E.r; M.vista = j + true; if (j != JSON.stringify(M.E)) { M.E = E; Sala.est(E) }
    }
  };
  const copia = t => {               // quem não é dono só assiste
    if (!M || Sala.dono) return;
    const g = $('.gr'); if (g) { g.onclick = null; g.classList.add('so'); $('.dica').textContent = '' }
    const f = $('.pe') || $('.fim'); f.innerHTML = `<p class="vz">${esc(Sala.nomeDono)} ${t}</p>`;
  };
  const fimResp = () => { M.resp = ''; chegou() };
  revela = (a, s) => { nat.revela(a, s); copia('passa para o próximo') };
  placar = () => { nat.placar(); copia('começa a próxima rodada') };
  fim = () => { nat.fim(); copia('escolhe se tem outra partida') };
  passa = () => !M ? nat.passa() : S.tela == 'responde' ? fimResp() : manda({ fase: 'escreve', bloco: S.bloco });
  junta = () => M ? fimResp() : nat.junta();
  comecar = () => M ? inicia() : nat.comecar();
  quem = f => M ? manda({ fase: 'lobby', quem: [], pedidos: [], grupos: [], bloco: 0, r: 0 }) : nat.quem(f);
  if (En.codigo) En.porta(En.codigo); else if ($('.capa')) capa();
}
