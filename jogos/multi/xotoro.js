// Multiplayer do Xotoro: cada um no seu celular, sempre na frente da própria roda. De 4 a 7 na roda; professores completam até 4.
// Uma partida é uma fila de jogadas (k = 0, 1, 2…): quem está na vez grava a sua em resp/<partida>/<k>, e todos os celulares a encenam.
// O dono da sala joga pelos professores (d:1), dá "tempo" a quem sumiu e publica a foto da roda em est: quem se perde ou volta segue a foto.
// Sem Firebase (config.js null) nada muda.
if (Sala.pronta) {
  const MAX = 7, MINRODA = 4, VIDAS = 3, nat = { comeca, arruma, hud, regras, frente };
  let M = null, eraQuem = le('quem', null);     // M = estou numa sala: { E: a foto, t: a partida que está rodando, vista }
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const est = document.createElement('style');
  est.textContent = `#sala{justify-content:safe center;overflow:auto;padding:16px 20px;text-align:center;-webkit-overflow-scrolling:touch}#sala>*{width:380px;flex:none}#sala h2{font-size:30px;margin-bottom:8px}#sala .bt{width:100%}#sala .e-l .bt{padding:8px 22px!important}#sala .e-cod{width:auto;font-size:92px;margin:0 0 10px}
#sala .e-l input{border:3.4px solid #1b1817;color:#1b1817;font:20px "Lilita One",sans-serif}#sala p{font-size:18px}#sala .e-p{font-weight:400}
.rodinha{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin:16px 0 8px}.rodinha div{width:88px;font-size:16px;line-height:1.1;overflow-wrap:anywhere}.rodinha span{display:block;height:92px}.rodinha .ia{opacity:.55}#sala .nota{margin-bottom:12px}#sala .fim{display:grid;gap:10px}#sala .bt:disabled{background:#c9c2bd;border-color:#7d7571;color:#4b4441}
body.sala #quem [data-ir]{display:none}.p u i{display:inline-block;width:7px;height:7px;border-radius:50%;background:#f0353f;margin-left:3px;vertical-align:1px}.p u i.f{background:#6b6460}.p.vez u{background:#f26f26;color:#1b1817}.p.vez u i{background:#1b1817}
.fila{display:grid;gap:5px;margin:0 auto 16px;width:230px;text-align:left;font-size:19px}.fila b{font-weight:400;display:inline-block;width:32px}#mao .de-fora{align-self:center;font-size:20px;max-width:320px}`;
  document.head.append(est);
  const tl = document.createElement('section'); tl.className = 'tela'; tl.id = 'sala'; $('#palco').insertBefore(tl, $('#fala'));
  const En = Entrada({ jogo: 'xotoro', titulo: 'Xotoro', max: MAX, b: 'bt', b2: 'bt l', nome: () => le('nome', ''), guarda: n => guarda('nome', n), bip: () => toca('vez'),
    pinta: h => { tl.innerHTML = h + '<div class="fim" style="margin-top:14px"><button class="bt l" id="vcapa">Voltar</button></div>'; vai('sala'); $('#vcapa').onclick = () => { En.sai(true); vai('capa') } },
    chegou: () => { if (!M) { M = { E: null, vista: '' }; document.body.classList.add('sala'); boneco() } chegou() } });

  /* ---------- capa ---------- */
  const bt = document.createElement('button'); bt.className = 'bt'; bt.id = 'multi'; bt.textContent = 'Cada um no seu celular'; $('#capa .breve').replaceWith(bt); bt.onclick = () => { toca('vez'); En.porta() };
  comeca = () => { if (!M) return nat.comeca(); eraQuem = quemSou; boneco(true); M.vista = ''; vai('sala'); chegou() };
  function larga() { const ja = M?.E?.fase == 'jogo'; if (ja) Sala.resp(M.E.n, 'sai', '1'); M = null; J = null; if (vez) vez.fim({ fora: 1 }); fecha(); document.body.classList.remove('sala', 'punk'); $('#entrar').textContent = 'Entrar na roda'; En.sai(!ja); vai('capa') }
  const fecha = () => { $('#fala').classList.remove('on'); parado = false; folha = null };

  /* ---------- o boneco de cada um: "t3" é um professor, "c…" é um criado ---------- */
  const LISTA = { cab: ABAS.cab[1], cabelo: ABAS.cabelo[1], barba: ABAS.barba[1], cor: TONS, nariz: ['reto', 'bola', 'arreb', 'largo'], sob: [3, 4, 5.5] }, AC = ABAS.ac[1];
  const codifica = q => 'c' + Object.entries(LISTA).map(([k, l]) => Math.max(0, l.indexOf(q[k]))).join('.') + '.' + q.ac.map(a => AC.indexOf(a)).filter(i => i >= 0).join('-');
  const desenha = c => {
    if (/^t[0-5]$/.test(c)) return TIME[+c[1]]; if (c?.[0] != 'c') return TIME[5];
    const p = c.slice(1).split('.'), q = { ac: (p[6] || '').split('-').filter(Boolean).map(i => AC[+i]).filter(Boolean) }; Object.entries(LISTA).forEach(([k, l], i) => q[k] = l[+p[i]] ?? l[0]); return traje(q);
  };
  const bonecoDe = id => Sala.dados?.resp?.perfil?.boneco?.[id];
  const acaso = () => 'c' + Object.values(LISTA).map(l => Math.floor(Math.random() * l.length)).join('.') + '.' + (chance(.5) ? Math.floor(Math.random() * AC.length) : '');
  function boneco(escolhi) {                    // sem escolha, ou se alguém já está com o professor, pega um livre
    const usados = Sala.online().filter(p => p.id != Sala.uid).map(p => bonecoDe(p.id)); let c = eraQuem == null ? '' : eraQuem == 6 ? codifica(eu) : 't' + eraQuem;
    if (!escolhi && (!c || usados.includes(c))) { const l = TIME.map((_, i) => 't' + i).filter(x => !usados.includes(x)); c = l.length ? sorteia(l) : acaso() }
    M.eu = c; Sala.resp('perfil', 'boneco', c);
  }

  /* ---------- sala de espera ---------- */
  function lobby() {
    if ($('#quem').classList.contains('on') || $('#criar').classList.contains('on')) return;   // está trocando de boneco
    const g = Sala.online().slice(0, MAX), dono = Sala.dono, ia = Math.max(0, MINRODA - g.length), so = g.length < 2;
    const v = 'lobby' + JSON.stringify([g.map(p => [p.id, p.n, bonecoDe(p.id)]), dono, Sala.nomeDono]); if (M.vista == v) return; M.vista = v;
    const livres = TIME.map((_, i) => i).filter(i => !g.some(p => bonecoDe(p.id) == 't' + i)).slice(0, ia), rol = tl.scrollTop;
    tl.innerHTML = `${En.convite()}<div class="rodinha">${g.map(p => `<div><span>${R2(desenha(bonecoDe(p.id) || (p.id == Sala.uid ? M.eu : 't5')), 'viva')}</span>${esc(p.n)}</div>`).join('')}${livres.map(i => `<div class="ia"><span>${R2(TIME[i], 'idle')}</span>${TIME[i].n}</div>`).join('')}</div>
<p class="nota">${ia ? `A roda tem no mínimo ${MINRODA}, então ${ia == 1 ? 'um professor completa.' : 'dois professores completam.'}` : `Cabem até ${MAX} pessoas.`} Quem ficar por último na roda ganha.</p>
<div class="fim">${dono ? `<button class="bt o" id="vai" ${so ? 'disabled' : ''}>${so ? 'Falta 1 pessoa' : 'Começar'}</button>` : `<p class="vz" role="status">${so ? 'Esperando mais gente entrar' : `${esc(Sala.nomeDono)} vai começar a roda`}</p>`}<button class="bt l" id="tbon">Trocar de personagem</button><button class="bt l" id="treg">Ver as cartas</button><button class="bt l" id="tsai">Sair da sala</button></div>`;
    vai('sala'); tl.scrollTop = rol; En.ligaConvite(); $('#tsai').onclick = larga; $('#treg').onclick = () => regras();
    $('#tbon').onclick = () => { $('#entrar').textContent = 'Pronto'; toca('vez'); vai('quem') };
    if (dono) $('#vai').onclick = () => {
      const q = Sala.online().slice(0, MAX); if (q.length < 2) return; toca('nivel');
      const pes = q.map(p => ({ u: p.id, n: p.n, b: bonecoDe(p.id) || 't5' })); while (pes.length < MINRODA) pes.push({ b: professor(pes) });
      const ring = mistura(pes.map((_, i) => i));
      M.E = { n: 'x' + (+(M.E?.n || 'x0').slice(1) + 1), fase: 'jogo', k: 0, pes, ring, v: pes.map(p => p.u ? VIDAS : 0), e: { t: 'livre', q: ring[0], d: 1 }, ac: 0, saiu: [] }; Sala.est(M.E); chegou();
    };
  }
  const professor = pes => 't' + ([0, 1, 2, 3, 4, 5].find(i => !pes.some(p => p.b == 't' + i)) ?? 0);

  function chegou() {
    let E = null; try { E = JSON.parse(Sala.dados.est) } catch {}
    M.E = E || { n: 'x0', fase: 'lobby' };
    if (M.E.fase == 'lobby') { if (J) { J = null; if (vez) vez.fim({ fora: 1 }); fecha(); document.body.classList.remove('punk') } return lobby() }
    if (M.n != M.E.n || !J) { M.n = M.E.n; joga(M.E).catch(e => { if (J) console.error(e) }) }
  }

  /* ---------- a partida ---------- */
  const eMeu = p => p?.u && p.u == Sala.uid;
  function gente(i) {
    const x = J.g.pes[i], el = document.createElement('div'); el.className = 'p'; el.innerHTML = `<div class="s"></div><div class="c"><div class="r" style="animation-delay:-${i * .37}s"></div></div><u></u>`; $('#gente').append(el);
    const q = desenha(x.b); return { i, u: x.u, el, q: { ...q, n: eMeu(x) ? 'Você' : x.n || q.n } };
  }
  const nomes = () => roda.forEach(p => { const v = J.g.v[p.i], h = esc(p.q.n) + (p.u ? [0, 1, 2].map(i => `<i class="${i < v ? '' : 'f'}"></i>`).join('') : ''); if (p.h != h) { p.h = h; p.el.querySelector('u').innerHTML = h } });
  const naFrente = r => { const i = r.findIndex(eMeu); return i > 0 ? [...r.slice(i), ...r.slice(0, i)] : r };
  const anel = () => { const r = roda.map(p => p.i), i = r.indexOf(Math.min(...r)); return [...r.slice(i), ...r.slice(0, i)] };
  const vivos = () => J.g.pes.map((p, i) => i).filter(i => J.g.pes[i].u && J.g.v[i] > 0);
  const cabe = () => { if (roda.length && LUG.length != roda.length) { LUG = lugares(roda.length); pinta() } };
  let ordemRam = null;
  arruma = (ms, sorte) => { if (M && ordemRam && !sorte && ms == 420) { roda = ordemRam; ordemRam = null } cabe(); nat.arruma(ms, sorte) };
  hud = () => { if (!M) return nat.hud(); const i = J.g.pes.findIndex(eMeu); J.vidas = i < 0 ? 0 : J.g.v[i]; nat.hud(); $('#pontos').textContent = ''; if (i < 0) $('#vidas').innerHTML = '' };
  frente = async () => { if (!M) return nat.frente(); const r = naFrente(roda); if (J && r[0] != roda[0]) { roda = r; arruma(560); await pausa(580) } };
  regras = async () => {
    if (!M) return nat.regras(); if (folha || document.hidden) return; const lobby = !J;
    const f = fala('<h2>As cartas</h2>' + ORDEM.map(k => `<div class="regra m">${carta(k, 'tabindex="-1"')}<div><strong style="font-weight:400;font-size:18px">${NOME(k)}</strong><br>${CARTAS[k].r}</div></div>`).join('') + (lobby ? '' : '<p>A roda não para enquanto você lê.</p>'), lobby ? [['Fechar', 'ok']] : [['Sair', 'sair', 'l'], ['Voltar', 'ok']]);
    parado = false; if (await f == 'sair' && M) larga();
  };
  // Shiva só vale se sobra alguém para receber (numa roda de 4, às vezes não sobra)
  const podem = (E, p, l) => l.filter(k => alvos(k, E, p).length);

  function foto(g) {                            // monta a roda igual à foto do dono
    const tem = new Map(roda.filter(p => p.g == g.n).map(p => [p.i, p])); J.g = { n: g.n, k: g.k, pes: g.pes, v: [...g.v], ac: g.ac, saiu: [...g.saiu] };
    roda = naFrente(g.ring.map(i => { const p = tem.get(i) || gente(i); p.g = g.n; tem.delete(i); return p })); [...$('#gente').children].forEach(e => roda.some(p => p.el == e) || e.remove());
    J.voce = roda.find(eMeu) || null; LUG = lugares(roda.length); pinta(); nat.arruma(0); tds('idle'); hud(); nomes(); maos();
    const e = g.e, id = i => roda.find(p => p.i == i); J.E = { tipo: e.t, quem: id(e.q) || roda[0], de: id(e.f), dir: e.d || 1, rondon: e.r, fone: e.o, pulo: e.p };
    if (J.E.tipo != 'livre' && !J.E.de) J.E = { tipo: 'livre', quem: J.E.quem, de: null, dir: 1 };
  }
  const agora = () => { const E = J.E; return { ...M.E, k: J.g.k, pes: J.g.pes, ring: anel(), v: J.g.v, ac: J.g.ac, saiu: J.g.saiu, e: { t: E.tipo, q: E.quem.i, f: E.de?.i, d: E.dir, r: E.rondon, o: E.fone, p: E.pulo } } };
  const marcaDe = g => JSON.stringify([g.ring, g.v, g.e.t, g.e.q, g.e.f ?? null]);
  const publica = () => { if (Sala.dono && M.E.n == J.g.n) { M.E = agora(); Sala.est(M.E) } };
  // a foto do dono passou na frente ou discorda: vale a dele
  const perdido = () => !Sala.dono && M.E.n == J.g.n && (M.E.k > J.g.k + 1 || M.E.k == J.g.k && marcaDe(M.E) != marcaDe(agora())) || Sala.dono && M.E.n == J.g.n && M.E.k > J.g.k;
  const acha = p => { const r = Sala.dados?.resp?.[J.g.n]?.[J.g.k]; if (!r) return null; for (const u of Object.keys(r).sort((a, b) => (b == p.u) - (a == p.u) || (a < b ? -1 : 1))) { try { const x = JSON.parse(r[u]); if (u == p.u || x.d) return x } catch {} } return null };
  const maos = () => { if (J.voce) { if (!$('#mao .carta')) poeMao(); poder() } else $('#mao').innerHTML = `<p class="de-fora">${J.g.pes.some(eMeu) ? 'Você saiu da roda. Veja quem fica por último.' : 'A roda já começou. Você entra na próxima.'}</p>` };

  async function joga(g) {
    fecha(); M.vista = ''; modo = 'direto'; vai('jogo'); limpa(); $('#gente').innerHTML = ''; $('#mao').innerHTML = ''; roda = []; ordemRam = null; J = novoJ(); J.livres = 0; const t = J.t = {}, vivo = () => J && J.t == t && M;
    let pd = 0; Object.defineProperty(J, 'poder', { get: () => pd, set: x => { if (!J.trava) pd = x } });   // o Ramones dos outros não gasta o meu
    J.sem = {}; foto(g); $('#mao').classList.add('espera'); avisa(''); publica();
    if (g.k == 0) { await abre(vivo); if (!vivo()) return }
    while (vivo()) {
      if (vivos().length < 2) return acabou(vivo);
      const E = J.E, p = E.quem; J.certas = Math.floor(J.g.ac / Math.max(1, vivos().length)); roda.forEach(q => q.el.classList.toggle('vez', q == p));
      let r = acha(p);
      if (!r) r = eMeu(p) ? await minhaVez(E, p, vivo) : await espero(E, p, vivo);
      if (!vivo()) return; if (r == 'foto') { limpa(); document.body.classList.remove('punk'); foto(M.E); continue }
      await encena(r, E, p, vivo); if (!vivo()) return; J.g.k++; publica();
    }
  }
  const grava = r => { Sala.resp(J.g.n, J.g.k, JSON.stringify(r)); return r };
  // o que é sorteado vai junto da jogada, para a roda ficar igual em todos os celulares
  function completa(k, a, p) {
    const r = { c: k, a: a.i }; if (k == 'bada') r.q = sorteia([p.i, a.i]);
    if (k == 'ram') { r.o = mistura(roda.map(x => x.i)); r.q = sorteia(r.o) } return r;
  }
  async function minhaVez(E, p, vivo) {
    avisa(CHEGOU[E.tipo](E) + (J.avisoRam && E.tipo != 'ya' ? ' Ramones cheio!' : '')); J.avisoRam = 0; let r = null, x = null; const k = J.g.k;
    const s = suaVez(E, p), toque = vez.carta;
    vez.carta = c => c == 'shiva' && vez.ok.includes(c) && !alvos(c, E, p).length ? avisa('Agora não sobra ninguém para o Shiva') : toque(c);
    const olho = setInterval(() => { if (!vivo()) return clearInterval(olho); if (r = acha(p)) vez?.fim({ fora: 1 }); else if (perdido()) { r = 'foto'; vez?.fim({ fora: 1 }) } }, 120);
    x = await s; clearInterval(olho); if (!vivo()) return; if (x.fora) return r || 'foto'; avisa('');
    if (x.erro) { const l = podem(E, p, vale(E)).map(NOME), cabe1 = l.length < 5; avisa(x.erro == 'tempo' ? 'Acabou o tempo' + (cabe1 ? '. Valia ' + junta(l) : '') : `${NOME(x.erro)} não valia` + (cabe1 ? '. Era ' + junta(l) : ' depois de um Ya')); return grava({ x: x.erro }) }
    if (x.carta != 'ram' && !cheio()) { J.poder++; poder(); if (cheio()) { toca('nivel'); J.avisoRam = 1 } }
    return grava(completa(x.carta, x.alvo, p));
  }
  async function espero(E, p, vivo) {
    const t0 = Date.now(); let fora = 0, pensa = 0; if (!J.voce || p.u) avisa(p.u ? `Vez de ${p.q.n}` : ''); else avisa('');
    const lim = limite() + 7000, passo = ritmo() * (.7 + Math.random() * .4);
    while (vivo()) {
      const r = acha(p); if (r) return r; if (perdido()) return 'foto';
      if (Sala.dono) {
        if (M.E.k < J.g.k) publica();
        if (!p.u) { pensa += 40; if (pensa >= passo) { const m = professorJoga(E, p); return grava({ ...completa(m.carta, m.alvo, p), d: 1 }) } }
        else {
          fora = Sala.dados.gente?.[p.u]?.on ? 0 : fora || Date.now();
          if (Sala.dados.resp?.[J.g.n]?.sai?.[p.u]) return grava({ x: 'saiu', d: 1 });
          if (fora && Date.now() - fora > 5000 || Date.now() - t0 > lim) return grava({ x: 'tempo', d: 1 });
        }
      }
      await espera(40);
    }
  }
  function professorJoga(E, p) {                 // como maquina() de jogo.js, mas puxa a vez para quem está há mais tempo sem jogar
    const ok = podem(E, p, vale(E)), peso = { ya: E.tipo == 'ya' ? 5 : 3, rondon: E.rondon ? .15 : 1.3, shiva: 2.6, boing: 3.2, bada: 3.5, dj: 1.2, ai: 1.1, avo: .9, bisa: .8, giro: 3, head: 1.8 };
    let t = ok.reduce((s, k) => s + (peso[k] ?? 1), 0) * Math.random(), k = ok[0]; for (const c of ok) { t -= peso[c] ?? 1; if (t <= 0) { k = c; break } }
    const al = alvos(k, E, p), h = al.filter(q => q.u).sort((a, b) => (J.sem[a.i] ?? -1) - (J.sem[b.i] ?? -1)); return { carta: k, alvo: h.length && chance(.65) ? h[0] : sorteia(al) };
  }
  async function encena(r, E, p, vivo) {
    J.sem[p.i] = J.g.k; const a = roda.find(q => q.i == r.a);
    if (r.x || !ACAO[r.c] || !a) return erro(r.x || 'tempo', p, vivo);
    if (p.u) J.g.ac++; const antes = roda.slice(); if (!eMeu(p)) avisa('');
    if (r.c == 'ram') { ordemRam = naFrente(r.o.map(i => roda.find(q => q.i == i)).filter(Boolean)); if (ordemRam.length != roda.length) ordemRam = null; J.trava = !eMeu(p) }
    const N = await ACAO[r.c](E, p, a); if (!vivo()) return; J.trava = false; ordemRam = null; if (r.c == 'ram') poder();
    if (r.q != null) N.quem = roda.find(q => q.i == r.q) || N.quem; J.E = N;
    antes.forEach(x => x != N.quem && pose(x, 'idle')); if (N.tipo != 'shiva' && N.tipo != 'boing') pose(N.quem, 'idle');
  }
  async function erro(k, p, vivo) {
    const v = J.g.v, eu = eMeu(p), depois = viz(p, 1); v[p.i] = k == 'saiu' ? 0 : Math.max(0, v[p.i] - 1); toca('erro'); hud(); nomes(); limpa(); pose(p, 'susto');
    const c = eu && $(`#mao [data-c="${k}"]`); if (c) c.classList.add('err'); const m = mao(p, 100, 20); if (!eu) avisa(k == 'saiu' ? `${p.q.n} foi embora` : k == 'tempo' ? `${p.q.n} perdeu o tempo` : `${p.q.n} mandou ${NOME(k) || 'errado'}, e não valia`);
    poe(grito(k == 'saiu' ? 'Tchau!' : 'Ops!', m[0], m[1] - 14, '#ffd23e', 32), 900); await pausa(800); if (!vivo()) return;
    tds('viva'); roda.forEach(q => bate(q, 300)); poe(grito('Êêêê!', 210, (topo() + LUG[0].y) / 2 - 20, '#fff', 40), 900); await pausa(eu ? 1500 : 900); if (!vivo()) return; if (c) c.classList.remove('err');
    let vai1 = depois;
    if (!v[p.i]) {                              // perdeu as três: sai da roda; um professor entra se ela ficar pequena
      J.g.saiu.push(p.i); const l = lug(p); avisa(eu ? 'Você saiu da roda' : `${p.q.n} saiu da roda`); p.el.remove();
      if (vivos().length > 1 && roda.length <= MINRODA) { J.g.pes = [...J.g.pes, { b: professor(J.g.pes.filter((_, i) => roda.some(q => q.i == i))) }]; v.push(0); const n = gente(J.g.pes.length - 1); n.g = J.g.n; roda[l] = n } else roda = roda.filter(q => q != p);
      if (roda.length < MINRODA) { roda.splice(l, 0, p); $('#gente').append(p.el) }     // fim da partida: ninguém precisa sair do desenho
      if (eu) J.voce = null; maos(); roda = naFrente(roda); arruma(560); tds('idle'); nomes(); await pausa(600); if (!vivo()) return;
    }
    J.E = { tipo: 'livre', de: null, quem: vai1, dir: 1 }; if (vivos().length > 1) await abre(vivo);
  }
  async function acabou(vivo) {
    const g = J.g, fila = [...vivos(), ...[...g.saiu].reverse()], w = fila[0], dono = Sala.dono; roda.forEach(q => q.el.classList.remove('vez')); toca('nivel');
    const f = fala(`<h2>${eMeu(g.pes[w]) ? 'Você ficou por último!' : esc(g.pes[w].n) + ' ficou por último!'}</h2><div style="width:120px;height:156px;margin:0 auto 8px">${R2(desenha(g.pes[w].b), 'viva')}</div><div class="fila">${fila.map((i, k) => `<div><b>${k + 1}</b>${esc(g.pes[i].n)}</div>`).join('')}</div>${dono ? '' : '<p>Espere a próxima roda.</p>'}`, dono ? [['Sair', 'sair', 'l'], ['De novo', 'ok', 'o']] : [['Sair', 'sair', 'l']]);
    // se quem criou for embora, o botão De novo aparece para quem ficou no lugar
    const olho = setInterval(() => { if (!vivo()) return clearInterval(olho); if (!dono && Sala.dono) { clearInterval(olho); fecha(); acabou(vivo) } }, 500);
    const r = await f; clearInterval(olho); if (!vivo()) return; if (r == 'sair') return larga(); J = null; M.E = { n: g.n, fase: 'lobby' }; M.vista = ''; Sala.est(M.E); lobby();
  }
  // tela apagada ou outro app no meio da roda: os outros não podem ficar esperando
  document.addEventListener('visibilitychange', () => { if (M && J) Sala.presenca(!document.hidden); else if (M && !document.hidden) Sala.presenca(true) });
  if (En.codigo) En.porta(En.codigo);
}
