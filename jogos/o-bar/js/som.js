'use strict';
const Som = (() => {
  let ctx = null, mudo = false, atual = '', devendo = false, parada = false;
  try { mudo = localStorage.getItem('obar-mudo') === '1'; } catch (e) { }
  // Um tocador só para as músicas: nunca há duas faixas ao mesmo tempo, e como ele começa
  // no toque do PRESS START, o iPhone deixa trocar de faixa depois sem precisar de outro toque.
  const vol = { tema: .6, saideira: .55 }, am = {}, url = {}, som = new Audio(); som.preload = 'auto'; som.preservesPitch = som.webkitPreservesPitch = false;
  for (const n in vol) { url[n] = 'audio/' + n + '.mp3'; fetch(url[n]).then(r => r.ok ? r.blob() : Promise.reject()).then(b => { url[n] = URL.createObjectURL(b); }).catch(() => { }); }
  const segue = () => { const n = atual; som.muted = mudo; som.play().then(() => { if (atual === n) devendo = false; }, e => { if (atual !== n || e.name === 'AbortError') return; if (url[n].startsWith('blob:')) { url[n] = 'audio/' + n + '.mp3'; som.src = url[n]; segue(); } else devendo = true; }); };
  function faixa(n, vel = 1) { parada = devendo = false; if (n && n === atual) { som.playbackRate = vel; segue(); return; } // já está nela: continua de onde está
    atual = n; som.pause(); if (!n) return; som.src = url[n]; som.loop = true; som.volume = vol[n]; som.defaultPlaybackRate = som.playbackRate = vel; segue(); }
  for (const ev of ['touchend', 'click', 'keydown']) addEventListener(ev, () => { if (devendo && atual && !parada) segue(); }, { capture: true, passive: true }); // recusada? entra no próximo toque
  function liga() { if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
      for (const n of ['botao', 'cerveja', 'drink']) fetch('audio/' + n + '.mp3').then(r => r.arrayBuffer()).then(b => ctx.decodeAudioData(b)).then(b => { am[n] = b; }).catch(() => { }); }
    if (ctx.state === 'suspended') ctx.resume().catch(() => { }); }
  const nota = (f, t, d, tipo = 'square', v = .08, f2 = f) => { if (!ctx || mudo) return; const o = ctx.createOscillator(), g = ctx.createGain(), a = ctx.currentTime + t; o.type = tipo; o.frequency.setValueAtTime(f, a); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), a + d); g.gain.setValueAtTime(v, a); g.gain.exponentialRampToValueAtTime(.0008, a + d); o.connect(g).connect(ctx.destination); o.start(a); o.stop(a + d + .02); };
  const chiado = (t, d, v = .12, fr = 900, tipo = 'bandpass') => { if (!ctx || mudo) return; const n = ctx.sampleRate * d | 0, b = ctx.createBuffer(1, n, ctx.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = Math.random() * 2 - 1; const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), a = ctx.currentTime + t; s.buffer = b; f.type = tipo; f.frequency.value = fr; g.gain.setValueAtTime(v, a); g.gain.exponentialRampToValueAtTime(.001, a + d); s.connect(f).connect(g).connect(ctx.destination); s.start(a); };
  const amostra = (n, rate = 1, v = .7) => { if (!ctx || mudo || !am[n]) return; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = am[n]; s.playbackRate.value = rate; g.gain.value = v; s.connect(g).connect(ctx.destination); s.start(); };
  const fx = {
    botao: () => amostra('botao'), drink: () => amostra('drink'), cerveja: (n = 0) => { amostra('cerveja', 1, .5); nota(520 + Math.min(n, 12) * 45, 0, .09); nota(780 + Math.min(n, 12) * 60, .06, .12); },
    corte: () => { nota(180, 0, .12, 'square', .14, 50); chiado(0, .08, .2, 2500, 'highpass'); }, volta: () => { nota(300, 0, .06, 'square', .06, 700); },
    riso: (f = 1) => { for (let i = 0; i < 9 * f; i++) { const t = i * .085 + Math.random() * .04, b = 180 + Math.random() * 260; nota(b * 1.25, t, .09, 'sawtooth', .022, b); chiado(t, .07, .045, 1100 + Math.random() * 900); } for (let i = 0; i < 26 * f; i++) chiado(.25 + Math.random() * 1.1, .03, .05, 2200 + Math.random() * 1500); },
    grilo: () => { for (let k = 0; k < 3; k++) for (let i = 0; i < 4; i++) nota(4300, .25 + k * .42 + i * .035, .025, 'sine', .035); },
    alerta: () => { nota(880, 0, .08, 'square', .09); nota(1180, .09, .14, 'square', .09); }, marca: () => { nota(300, 0, .16, 'sawtooth', .13, 90); chiado(.05, .2, .1, 3500); }, bate: () => { chiado(0, .14, .25, 500, 'lowpass'); nota(130, 0, .16, 'triangle', .2, 50); },
    rodada: () => [523, 659, 784, 1046].forEach((f, i) => nota(f, i * .09, .16)), pego: () => [440, 392, 330, 220].forEach((f, i) => nota(f, i * .17, .28, 'square', .1, f * .94)), nao: () => nota(150, 0, .1, 'square', .07, 110), palmas: () => { for (let i = 0; i < 110; i++) chiado(Math.random() * 3.4, .035, .07, 1700 + Math.random() * 1600); }
  };
  return {
    liga, fx: (n, ...a) => fx[n] && fx[n](...a), get mudo() { return mudo; },
    musica: faixa, vel(v) { som.playbackRate = v; }, pausa(p) { parada = p; if (!atual) return; p ? som.pause() : segue(); },
    alterna() { mudo = !mudo; som.muted = mudo; try { localStorage.setItem('obar-mudo', mudo ? '1' : '0'); } catch (e) { } return mudo; }
  };
})();
