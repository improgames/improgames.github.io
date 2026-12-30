// A entrada da sala, igual nos três jogos: nome, criar sala, código, link, aviso de conexão.
// o = { jogo, titulo, max, b, b2 (classes dos botões), pinta(html), nome(), guarda(nome), bip(), chegou() }
function Entrada(o) {
  const casa = (() => { try { return parent !== window ? parent.IMPRO : null } catch { return null } })();
  let vivo = null, dentro = false;
  const endereco = c => (casa ? parent.location.href.split(/[?#]/)[0] : 'https://improgames.github.io/') + '#' + o.jogo + (c ? '-' + c : '');
  const marca = c => { try { casa.sala = c || ''; parent.history.replaceState(null, '', endereco(c)) } catch {} };
  const limpa = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), q = s => document.querySelector(s);
  const est = document.createElement('style');
  est.textContent = `.e-p{font-weight:700;margin:18px 0 8px;text-align:left}.e-l{display:flex;gap:8px;margin:0}.e-l input{flex:1;width:100%;min-width:0;border:0;border-radius:14px;background:#fff;color:#262020;min-height:56px;padding:8px 16px;font-size:20px;font-weight:700;user-select:text;-webkit-user-select:text}
.e-l button{flex:none;width:auto!important;font-size:20px!important;padding:8px 18px!important;min-height:56px!important}#cd{text-transform:uppercase;letter-spacing:.12em}.e-av{font-weight:700;min-height:1.4em;margin-top:10px}
.e-cod{font-family:"Lilita One",sans-serif;font-weight:400;font-size:clamp(72px,24vw,112px);line-height:1;letter-spacing:.06em;text-align:center;margin:4px 0 14px}.e-bt{display:grid;gap:10px;width:100%}.e-bt a{display:grid;place-items:center;text-align:center;text-decoration:none}
.vz{text-align:center;font-weight:700;font-size:18px;padding:10px 0}#rede{position:fixed;z-index:9999;left:0;right:0;top:0;background:#262020;color:#fff;text-align:center;font:700 17px/1.3 Figtree,system-ui,sans-serif;padding:14px 16px}#rede[hidden]{display:none}`;
  document.head.append(est);
  const rede = document.createElement('div'); rede.id = 'rede'; rede.hidden = true; rede.setAttribute('role', 'status'); rede.textContent = 'Sem conexão. Tentando voltar…'; document.body.append(rede);
  Sala.ouve(() => dentro && o.chegou(), ok => rede.hidden = ok || !dentro);
  const eu = {
    endereco, marca, codigo: casa?.sala || '', get dentro() { return dentro },
    porta(c = '') {
      o.pinta(`<h2>${c ? `Entrar na sala ${limpa(c)}` : 'Cada um no seu celular'}</h2><p class="e-p">Seu nome</p><form class="e-l" id="f1"><input id="nm" maxlength="14" aria-label="Seu nome" autocomplete="off" autocapitalize="words" value="${limpa(o.nome())}"></form>
${c ? `<button class="${o.b}" id="entra" style="margin-top:16px;width:100%">Entrar</button>` : `<button class="${o.b}" id="cria" style="margin-top:16px;width:100%">Criar uma sala</button><p class="e-p" style="margin-top:26px">Já tem um código?</p><form class="e-l" id="f2"><input id="cd" maxlength="4" aria-label="Código da sala" autocomplete="off" autocapitalize="characters" spellcheck="false"><button class="${o.b}">Entrar</button></form>`}
<p class="e-av" id="av" role="status"></p>`);
      const av = t => { const e = q('#av'); if (e) e.textContent = t }; let indo = false;
      const vai = async f => {
        const n = q('#nm').value.replace(/[:*|\s]+/g, ' ').trim(); if (indo) return;
        if (!n) { av('Escreva o seu nome.'); return q('#nm').focus() }
        indo = true; o.guarda(n); av('Conectando…'); o.bip(); const T = vivo = {};
        try { const s = await f(n); if (vivo != T) return Sala.sai(true); dentro = true; marca(s); document.activeElement?.blur(); o.chegou() }
        catch (e) { if (vivo == T) av(e.nosso ? e.message : 'Não deu para entrar. Tente de novo.'); if (!e.nosso) console.error(e) }
        indo = false;
      };
      const entrar = k => vai(n => Sala.entra(o.jogo, k, n, o.max));
      q('#f1').onsubmit = e => { e.preventDefault(); c ? entrar(c) : q('#nm').blur() };
      if (c) return q('#entra').onclick = () => entrar(c);
      q('#cria').onclick = () => vai(n => Sala.cria(o.jogo, n));
      q('#f2').onsubmit = e => { e.preventDefault(); const k = q('#cd').value.trim().toUpperCase(); /^[A-Z]{4}$/.test(k) ? entrar(k) : av('O código tem quatro letras.') };
    },
    convite: () => `<p style="font-weight:700;text-align:center">Código da sala</p><div class="e-cod">${Sala.cod}</div><div class="e-bt"><a class="${o.b}" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(`Vem jogar ${o.titulo} comigo! A sala é ${Sala.cod}: ${endereco(Sala.cod)}`)}">Chamar no WhatsApp</a><button class="${o.b2}" id="cop">Copiar o link</button></div>`,
    ligaConvite() { q('#cop').onclick = async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText(endereco(Sala.cod)); b.textContent = 'Copiado' } catch { b.textContent = `Use o código ${Sala.cod}` } } },
    sai(apaga) { vivo = null; dentro = false; rede.hidden = true; Sala.sai(apaga); marca('') }
  };
  return eu;
}
