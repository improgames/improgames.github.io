// Salas do multiplayer do Impro Games, iguais para todos os jogos. Só existe na versão do GitHub.
// Uma sala: { criada, jogo, dono, est (o jogo, em texto, só o dono escreve), gente/<id>, resp/<partida>/<item>/<id> }
const Sala = (() => {
  const CFG = window.IMPRO_FIREBASE, LETRAS = 'ABCDEFGHJKLMNPRSTUVXZ', DIA = 864e5, pasta = document.currentScript.src.replace(/[^/]*$/, '');
  let db, uid, ref = null, cod = '', d = null, avisa = () => {}, rede = () => {}, relRede = 0, relDono = 0, ligando = null, conectado = false;
  const erro = t => Object.assign(new Error(t), { nosso: true });
  const logo = (p, ms = 12000) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(erro('A internet não respondeu. Tente de novo.')), ms))]);
  const script = f => new Promise((ok, no) => { const s = document.createElement('script'); s.src = pasta + f; s.onload = ok; s.onerror = () => no(erro('A internet falhou. Tente de novo.')); document.head.append(s) });
  const liga = () => ligando ??= (async () => {
    if (!window.firebase) { await script('firebase-app-compat.js'); await script('firebase-auth-compat.js'); await script('firebase-database-compat.js') }
    if (!firebase.apps.length) firebase.initializeApp(CFG);
    const a = firebase.auth(); db = firebase.database();
    if (CFG.emulador && !uid) { a.useEmulator('http://127.0.0.1:9099', { disableWarnings: true }); db.useEmulator('127.0.0.1', 9000) }
    uid = (await logo(a.signInAnonymously())).user.uid;
    db.ref('.info/connected').on('value', s => {
      conectado = s.val() === true; clearTimeout(relRede);
      if (conectado) { rede(true); presente() } else relRede = setTimeout(() => ref && rede(false), 3000);
    });
  })().catch(e => { ligando = null; throw e.nosso ? e : erro('Não deu para conectar. Tente de novo.') });
  // avisa os outros se este celular cair, e volta sozinho quando a internet volta
  function presente() {
    if (!ref || !d?.gente?.[uid]) return; const on = ref.child(`gente/${uid}/on`);
    on.onDisconnect().set(false); on.set(true).catch(() => {});
  }
  const pessoas = () => Object.entries(d?.gente || {}).map(([id, x]) => ({ id, ...x })).sort((a, b) => a.t - b.t || (a.id < b.id ? -1 : 1));
  const online = () => pessoas().filter(p => p.on);
  function escuta() {
    ref.on('value', s => {
      d = s.val(); if (!d) return;
      clearTimeout(relDono);        // quem criou caiu: assume a pessoa mais antiga que está na sala
      if (!d.gente?.[d.dono]?.on) relDono = setTimeout(() => { if (ref && !d.gente?.[d.dono]?.on && online()[0]?.id == uid) ref.child('dono').set(uid).catch(() => {}) }, 4000);
      avisa(d);
    });
  }
  async function cria(jogo, n) {
    await liga();
    for (let i = 0; i < 5; i++) {
      const c = Array.from(crypto.getRandomValues(new Uint32Array(4)), x => LETRAS[x % LETRAS.length]).join('');
      const TS = firebase.database.ServerValue.TIMESTAMP;
      try { await logo(db.ref('salas/' + c).set({ criada: TS, jogo, dono: uid, gente: { [uid]: { n, on: true, t: TS } } })) }
      catch (e) { if (e.nosso) throw e; continue }        // código já em uso: tenta outro
      ref = db.ref('salas/' + c); cod = c; d = (await logo(ref.get())).val(); presente(); escuta(); return c;
    }
    throw erro('Não deu para criar a sala. Tente de novo.');
  }
  async function entra(jogo, c, n, max) {
    await liga(); const r = db.ref('salas/' + c), x = (await logo(r.get())).val();
    if (!x || x.jogo != jogo || x.criada < Date.now() - DIA) throw erro(`Não achei a sala ${c}. Confira o código.`);
    const eu = x.gente?.[uid], outros = Object.entries(x.gente || {}).filter(([id]) => id != uid).map(([, p]) => p);
    if (!eu && outros.filter(p => p.on).length >= max) throw erro(`A sala está cheia. Cabem ${max} pessoas.`);
    if (outros.some(p => p.n.toLowerCase() == n.toLowerCase())) throw erro(`Já tem ${n} na sala. Use um apelido.`);
    await logo(r.child('gente/' + uid).set({ n, on: true, t: eu?.t ?? firebase.database.ServerValue.TIMESTAMP }));
    ref = r; cod = c; d = (await logo(r.get())).val(); presente(); escuta(); return c;
  }
  function sai(apaga) {              // apaga: some da lista (sala de espera); senão fica como ausente e pode voltar
    if (!ref) return; const g = ref.child('gente/' + uid); ref.off(); clearTimeout(relDono); clearTimeout(relRede);
    g.child('on').onDisconnect().cancel(); (apaga ? g.remove() : g.child('on').set(false)).catch(() => {}); ref = null; d = null; cod = '';
  }
  return {
    pronta: !!CFG, cria, entra, sai, pessoas, online,
    ouve(f, r) { avisa = f; rede = r }, get dados() { return d }, get uid() { return uid }, get cod() { return cod },
    get dono() { return !!d && d.dono == uid }, get nomeDono() { return d?.gente?.[d.dono]?.n || '' },
    presenca: on => ref?.child(`gente/${uid}/on`).set(on).catch(() => {}),
    est: e => ref?.child('est').set(JSON.stringify(e)).catch(() => {}),
    resp: (n, q, v) => ref?.child(`resp/${n}/${q}/${uid}`).set(v).catch(() => {})
  };
})();
