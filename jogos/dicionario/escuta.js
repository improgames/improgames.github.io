// Três jeitos de o jogo receber as palavras. Todos chamam ouve(texto inteiro desde o começo).
// 1) ditado do Claude (página dentro do claude.ai, no Chrome)  2) reconhecimento de voz do navegador (site próprio)
// 3) campo de texto: teclado comum ou o microfone do teclado do celular.
// No iPhone usamos sempre o 3: o reconhecimento do Safari fica surdo depois da primeira partida (WebKit 321436, dez/2026).
const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform == 'MacIntel' && navigator.maxTouchPoints > 1);
const TOQUE = matchMedia('(pointer:coarse)').matches;
// dentro do Impro Games o jogo roda num quadro, e quem tem o ditado é a página de cima
const CLAUDE = (() => { try { return (parent !== window ? parent.claude : window.claude) } catch { return null } })();
const NO_CLAUDE = !!CLAUDE?.use;
const Escuta = (() => {
  let ditado = null, motor = null, ouve = () => {}, muda = () => {}, fixo = '', parcial = '', ligado = false, rec = null;
  const manda = () => ouve((fixo + ' ' + parcial).replace(/\s+/g, ' ').trim());
  if (NO_CLAUDE && !IOS) CLAUDE.use('dictation').then(d => {
    if (!d) return; ditado = d;
    d.onPartial(e => { if (ligado) { parcial = e.text; manda() } });
    d.onFinal(e => { if (ligado) { fixo += e.text; parcial = ''; manda() } });
    d.onState(e => { if (!ligado || motor != 'ditado') return; if (e.state == 'listening') muda('ouvindo'); if (e.state == 'idle') muda(['not_granted', 'unavailable'].includes(e.reason) ? 'sem' : 'parou') });
    document.dispatchEvent(new Event('escuta'));
  }).catch(() => {});
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const qual = () => IOS ? null : ditado ? 'ditado' : SR && !NO_CLAUDE ? 'navegador' : null;

  function navegador() {
    const android = /Android/.test(navigator.userAgent); let falhas = 0;
    const abre = () => {
      const r = rec = new SR(), ini = Date.now(); let teve = false;
      r.lang = 'pt-BR'; r.interimResults = true; r.continuous = !android;
      r.onstart = () => muda('ouvindo');
      r.onresult = e => {
        if (r != rec) return; teve = true; falhas = 0;
        const partes = [];
        for (const x of e.results) { const t = x[0].transcript.trim(), u = partes.at(-1); if (u && t.startsWith(u)) partes[partes.length - 1] = t; else partes.push(t) }   // o Chrome do Android repete o começo
        parcial = partes.join(' '); manda();
      };
      r.onerror = e => { if (['not-allowed', 'service-not-allowed', 'audio-capture', 'language-not-supported'].includes(e.error)) { ligado = false; muda('sem') } };
      r.onend = () => {
        if (r != rec || !ligado) return;
        fixo = (fixo + ' ' + parcial).trim(); parcial = '';
        if (!teve && Date.now() - ini < 1000 && ++falhas > 4) { ligado = false; return muda('sem') }
        setTimeout(() => { if (ligado && r == rec) abre() }, 150);
      };
      r.start();
    };
    abre();
  }
  return {
    qual,
    // chamar direto do clique
    liga(f, estado) {
      motor = qual(); if (!motor) return false;
      ouve = f; muda = estado; fixo = parcial = ''; ligado = true;
      if (motor == 'ditado') this.retoma(); else try { navegador() } catch { ligado = false; estado('sem') }
      return true;
    },
    retoma() { ditado?.start({ language: 'pt-BR' }).catch(e => { if (ligado) muda(['not_granted', 'unavailable'].includes(e?.code) ? 'sem' : 'parou') }) },
    async desliga() {
      if (!ligado) return; muda = () => {};
      if (motor == 'ditado') { await ditado.stop().catch(() => {}); ligado = false }   // espera as últimas palavras
      else { ligado = false; const r = rec; rec = null; try { r.stop() } catch {} }
    }
  };
})();

// Voz do jogo: a do Claude, bem mais natural, quando a página está no Claude; senão, a do próprio aparelho.
const Voz = (() => {
  let boa = null, vez = 0, falando = false, avisa = () => {};
  if (NO_CLAUDE) CLAUDE.use('tts').then(t => { boa = t; t?.onState(e => { falando = e.state == 'speaking'; if (falando) avisa() }) }).catch(() => {});
  // true se falou; false se é para usar a voz do aparelho
  function claude(t) {
    return new Promise(fim => {
      let l = 0; const ok = v => { clearTimeout(l); fim(v) };
      avisa = () => { clearTimeout(l); l = setTimeout(() => ok(true), 4000 + t.length * 110) };
      l = setTimeout(() => { try { boa.stop() } catch {} ok(false) }, 3500);          // demorou demais para começar
      boa.speak(t, { language: 'pt-BR', rate: 1.1 }).then(() => ok(true), e => { if (e?.code == 'not_granted') boa = null; ok(false) });
    });
  }
  function aparelho(t) {
    return new Promise(fim => {
      const s = window.speechSynthesis; if (!s) return fim();
      const todas = s.getVoices(), v = todas.filter(x => /^pt[-_]BR/i.test(x.lang)), u = new SpeechSynthesisUtterance(t);
      if (todas.length && !v.length) return fim();   // sem voz em português: só o texto
      u.lang = 'pt-BR'; u.rate = 1.12;
      const m = [/premium|enhanced|aprimorad/i, /natural|neural/i, /google|luciana/i].map(r => v.find(x => r.test(x.name + x.voiceURI))).find(Boolean) || v[0];
      try { if (m) u.voice = m } catch {}
      const ok = () => { clearTimeout(l); fim() }, l = setTimeout(ok, 1500 + t.length * 110);
      u.onend = u.onerror = ok; Voz.u = u;   // guardar evita que o Chrome perca o onend
      s.cancel(); s.speak(u);
    });
  }
  return {
    async fala(t) { const n = ++vez; if (boa && await claude(t)) return; if (n == vez) await aparelho(t) },
    cala() { vez++; try { boa?.stop() } catch {} try { speechSynthesis.cancel() } catch {} }
  };
})();
try { speechSynthesis.getVoices() } catch {}
