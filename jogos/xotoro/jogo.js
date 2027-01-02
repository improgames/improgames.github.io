// Xotoro. Regras do Luke; as regras de quem pode responder o que estao em VALE.
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)];
const sorteia=a=>a[Math.floor(Math.random()*a.length)],chance=p=>Math.random()<p,mistura=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const guarda=(k,v)=>{try{localStorage.setItem('xotoro-'+k,JSON.stringify(v))}catch(e){}},le=(k,p)=>{try{return JSON.parse(localStorage.getItem('xotoro-'+k))??p}catch(e){return p}};
const calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* ---------- fundo e tamanho ---------- */
const FUNDO={amarelo:['#ffd23e','#ffdf72',K,'#eaa911'],azul:['#39b6e8','#61c8f0',K,'#1b8fc4'],rosa:['#ff7fa8','#ff99ba',K,'#e4537f'],verde:['#3fc78a','#66d7a4',K,'#1fa068'],escuro:['#241a3d','#30244f','#ffffff','#150e26']};
let cor=le('cor','amarelo');if(!FUNDO[cor])cor='amarelo';
let H=760,LUG=[];
function pinta(){const[b,r,t,ch]=FUNDO[cor],an=cor=='escuro'?'#ff8a3c':'#fff';document.body.style.setProperty('--bg',b);document.body.style.setProperty('--tx',t);
 $('#raios').innerHTML=[...Array(18)].map((_,i)=>`<path fill="${r}" d="M50 46L${50+99*Math.cos(i*.349)} ${46+99*Math.sin(i*.349)}L${50+99*Math.cos(i*.349+.175)} ${46+99*Math.sin(i*.349+.175)}Z"/>`).join('');
 $('#chao').setAttribute('viewBox',`0 0 420 ${H}`);$('#chao').setAttribute('height',H);FX.setAttribute('viewBox',`0 0 420 ${H}`);FX.setAttribute('height',H);
 const cy=(topo()+LUG[0].y)/2-8,ry=(LUG[0].y-topo())/2+16;
 $('#chao').innerHTML=`<ellipse cx="210" cy="${cy+8}" rx="199" ry="${ry}" fill="${ch}"/><ellipse cx="210" cy="${cy}" rx="199" ry="${ry}" fill="${b}" stroke="${an}" stroke-width="6"/><ellipse cx="210" cy="${cy}" rx="174" ry="${ry-19}" fill="none" stroke="${an}" stroke-width="2.500" opacity=".6"/>`;
 $$('.cores:not(#tons)').forEach(e=>e.innerHTML=Object.keys(FUNDO).map(k=>`<button class="${k==cor?'s':''}" data-cor="${k}" aria-label="Fundo ${k}"><i style="background:${FUNDO[k][0]}"></i></button>`).join(''));
 $('#cor').innerHTML=`<svg width="30" height="30"><circle cx="15" cy="15" r="11.500" fill="${FUNDO[Object.keys(FUNDO)[(Object.keys(FUNDO).indexOf(cor)+1)%5]][0]}" stroke="${t}" stroke-width="3"/></svg>`;botoes()}
const topo=()=>Math.min(...LUG.map(l=>l.y));
const RODAS={4:[[60,.46,.92],[210,0,.8]],5:[[60,.6,.94],[116,.04,.82]],6:[[62,.7,.95],[80,.17,.86],[210,0,.8]],7:[[88,.86,.9],[44,.36,.84],[136,0,.76]]};
function lugares(n){const b=H-287,t=Math.max(174,b-292),d=b-t,p=RODAS[n].map(([x,y,z])=>({x,y:t+d*y,z}));
 return [{x:210,y:b,z:1.16},...p,...p.filter(l=>l.x!=210).map(l=>({...l,x:n==6?(l.x==80?340:358):420-l.x})).reverse()]}
function mede(){const w=innerWidth,h=innerHeight,e=Math.min(w/420,h/690);H=h/e;const p=$('#palco');p.style.height=H+'px';p.style.setProperty('--H',H+'px');p.style.transform=`scale(${e}) translateX(-210px)`;
 const b=H-287,t=Math.max(174,b-292),d=b-t;LUG=lugares(roda.length||6);pinta();if(roda.length)arruma(0)}
/* ---------- telas ---------- */
const vai=t=>{if(t=='capa')$('#capa').classList.remove('como');$$('.tela').forEach(e=>e.classList.toggle('on',e.id==t));if(t=='quem')telaQuem();if(t=='criar')telaCriar()};
let modo='aprender';
const NOVO={cab:'redonda',cabelo:'black',cor:'#6b3a24',barba:'nenhuma',olho:'ponto',nariz:'bola',sob:4,ac:['oculos']};
let eu={...NOVO,...le('eu',{}),n:'Você'},fiz=le('fiz',false),quemSou=le('quem',5);
function telaQuem(){$('.gente').innerHTML=TIME.map((q,i)=>`<button data-i="${i}" class="${quemSou==i?'s':''}"><span>${R2(q,quemSou==i?'viva':'idle')}</span><b>${q.n}</b></button>`).join('');
 $('#meu').className=quemSou==6?'s':'';$('#meu').innerHTML=`<span>${R2(eu,'viva')}</span><div><strong>${fiz?'O meu':'Criar o meu'}</strong><em>${fiz&&quemSou==6?'Toque de novo para mudar':'Cabeça, cabelo, barba e acessórios'}</em></div>`}
const TONS=['#26201f','#6b3a24','#b5482c','#d9a94e','#9b9490','#ef4b93','#3a78d8'];
const ABAS={cab:['Cabeça',['redonda','suave','oval','quadrada','fina','larga']],cabelo:['Cabelo',['black','cachoscurtos','cachosfranja','ondascurtas','ondaslongas','repartido','coque','chanel','rabo','moicano','raspado','careca']],barba:['Barba',['nenhuma','porfazer','bigode','cavanhaque','fechada','cerrada','cheia']],ac:['Acessório',['oculos','escuros','bone','flor','brinco','sardas','nariz','cilios','batom']]};
let aba='cabelo';
const mexe=(q,k,v)=>{if(k!='ac')return{...q,[k]:v};const tem=q.ac.includes(v);let a=q.ac.filter(x=>x!=v);if(!tem){if(v=='oculos'||v=='escuros')a=a.filter(x=>x!='oculos'&&x!='escuros');a.push(v)}return traje({...q,ac:a})};
const traje=q=>({...q,olho:q.ac.includes('cilios')?'cilios':'riso',batom:q.ac.includes('batom')?'#d4263f':undefined});
function telaCriar(){const op=ABAS[aba][1];$('#criar .boneco div').innerHTML=R2(eu,'viva');$('.abas').innerHTML=Object.entries(ABAS).map(([k,v])=>`<button data-aba="${k}" class="${k==aba?'s':''}">${v[0]}</button>`).join('');
 $('#tons').style.visibility=aba=='cabelo'||aba=='barba'?'visible':'hidden';$('#tons').innerHTML=TONS.map(c=>`<button data-tom="${c}" class="${c==eu.cor?'s':''}" aria-label="Cor do cabelo"><i style="background:${c}"></i></button>`).join('');
 const base={...eu,ac:[],batom:undefined};$('.op').innerHTML=op.map(v=>{const s=aba=='ac'?eu.ac.includes(v):eu[aba]==v;return `<button data-v="${v}" class="${s?'s':''}">${mini(aba=='ac'?traje({...base,cabelo:v=='bone'?eu.cabelo:base.cabelo,ac:[v]}):mexe(base,aba,v))}</button>`}).join('')}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.cor){cor=d.cor;guarda('cor',cor);pinta()}
 else if(d.ir)vai(d.ir);
 else if(b.id=='sozinho'){$('#capa').classList.add('como');toca('vez')}
 else if(b.id=='aprender'||b.id=='direto'){modo=b.id;toca('vez');vai('quem')}
 else if(d.i){quemSou=+d.i;guarda('quem',quemSou);toca('vez');telaQuem()}
 else if(b.id=='meu'){if(fiz&&quemSou!=6){quemSou=6;guarda('quem',6);telaQuem()}else vai('criar')}
 else if(d.aba){aba=d.aba;telaCriar()}
 else if(d.tom){eu.cor=d.tom;telaCriar()}
 else if(d.v){eu=mexe(eu,aba,d.v);toca('vez');telaCriar()}
 else if(b.id=='sortear'){const ac=mistura(ABAS.ac[1]).slice(0,sorteia([0,1,1,2]));eu=traje({...eu,cab:sorteia(ABAS.cab[1]),cabelo:sorteia(ABAS.cabelo[1]),barba:chance(.5)?'nenhuma':sorteia(ABAS.barba[1]),cor:sorteia(TONS),nariz:sorteia(['reto','bola','arreb','largo']),sob:sorteia([3,4,5.5]),ac:ac.includes('oculos')?ac.filter(x=>x!='escuros'):ac});toca('giro');telaCriar()}
 else if(b.id=='pronto'){fiz=true;quemSou=6;guarda('eu',{...eu,batom:eu.batom||undefined});guarda('fiz',true);guarda('quem',6);vai('quem')}
 else if(b.id=='entrar')comeca();
 else if(b.id=='cor'){const k=Object.keys(FUNDO);cor=k[(k.indexOf(cor)+1)%k.length];guarda('cor',cor);pinta()}
 else if(b.id=='som'){mudo=!mudo;guarda('mudo',mudo);botoes()}
 else if(b.id=='ajuda')regras()});
const botoes=()=>{const c=FUNDO[cor][2];$('#som').innerHTML=`<svg width="28" height="28" fill="none" stroke="${c}" stroke-width="3.400" stroke-linecap="round" stroke-linejoin="round"><path fill="${c}" d="M4 11h5l7-6v18l-7-6H4Z"/>${mudo?'<path d="M20 11l6 6M26 11l-6 6"/>':'<path d="M20 10q4 4 0 8M23.500 6.500q7 7.500 0 15"/>'}</svg>`;$('#ajuda').innerHTML=`<svg width="28" height="28"><path d="M9 5V23M19 5V23" stroke="${c}" stroke-width="5.500" stroke-linecap="round"/></svg>`};
/* ---------- pessoas na roda ---------- */
let roda=[];                       // roda[lugar] = pessoa; o lugar 0 e a frente, onde fica voce
const lug=p=>roda.indexOf(p),viz=(p,d)=>roda[(lug(p)+d+roda.length)%roda.length];
const pose=(p,po,f=0)=>{const k=JSON.stringify(po)+f;if(p.k==k)return;p.k=k;p.el.querySelector('.r').innerHTML=R2(p.q,po);p.el.querySelector('.c').style.transform=f?'scaleX(-1)':''};
const mao=(p,x=100,y=136)=>{const L=LUG[lug(p)],w=140*L.z;return[L.x+(x-100)/200*w,L.y+(y-250)/200*w]};
function arruma(ms=420,sorte){roda.forEach((p,i)=>{const L=sorte?sorte[i]:LUG[i];p.el.style.transition=ms?`transform ${ms}ms cubic-bezier(.4,.1,.3,1)`:'none';p.el.style.transform=`translate(${L.x}px,${L.y}px) scale(${L.z})`;p.el.style.zIndex=Math.round(L.y)})}
const aponta=(de,pa)=>{const a=mao(de),b=mao(pa),f=b[0]<a[0]-4?1:0,g=Math.max(-75,Math.min(75,Math.atan2(b[1]-a[1],Math.abs(b[0]-a[0]))*180/Math.PI)),r=g*Math.PI/180;return{f,g,x:100+66*Math.cos(r),y:138+66*Math.sin(r)}};
const tds=(po,menos=[])=>roda.forEach(p=>menos.includes(p)||pose(p,po));
const bate=(p,ms=260)=>p.el.querySelector('.c').animate([{translate:'0 0'},{translate:'0 -16px'},{translate:'0 0'}],{duration:ms});
/* ---------- regras ---------- */
// Ai, Avo e Bisavo: quantos lugares anda (contando quem e pulado) e para que lado a roda segue depois (1 = como vinha, -1 = ao contrario)
const PULA={ai:{anda:2,segue:1},avo:{anda:-2,segue:-1},bisa:{anda:-3,segue:-1}};
const VALE={livre:['ya'],ya:['ya','rondon','ai','avo','bisa','shiva','dj'],shiva:['ya','shiva','boing'],boing:['ya','shiva','bada'],dj:['giro','head'],fone:['ya','shiva']};
// Ramones e um poder so seu: enche um pouco a cada acerto e, cheio, vale em qualquer vez sua
const PODER=6,cheio=()=>J.poder>=PODER,vale=E=>VALE[E.fone?'fone':E.tipo].filter(k=>tenho().includes(k)),valeEu=E=>[...vale(E),...(cheio()&&tenho().includes('ram')?['ram']:[])];
const NOME=k=>CARTAS[k].n,junta=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' ou '+a.at(-1);
const FASES=[{c:['ya','rondon'],t:'O começo',meta:4,s:9000},{c:['shiva','boing'],t:'Agora com Shiva',meta:5,s:8000},{c:['bada'],t:'Badaboing!',meta:4,s:7500},{c:['dj','giro','head'],t:'Entrou o DJ',meta:5,s:7000},{c:['ai','avo','bisa'],t:'Pulando gente',meta:5,s:7000},{c:['ram'],t:'Ramones!!!',meta:4,s:6500}];
let J=null,vez=null,parado=false;
const novoJ=()=>({vidas:3,pontos:0,certas:0,seguidas:0,fase:modo=='aprender'?0:FASES.length,naFase:0,semMim:0,seq:0,vistas:{},poder:0});
const tenho=()=>modo=='aprender'&&J.fase<FASES.length?FASES.slice(0,J.fase+1).flatMap(f=>f.c):ORDEM;
const limite=()=>{const base=J.fase<FASES.length?FASES[J.fase].s:modo=='aprender'?Math.max(2300,5200-J.livres*70):Math.max(2200,5000-J.certas*75);return base*(window.XOTORO_LENTO||1)};
const ritmo=()=>Math.max(260,(J.fase<FASES.length?800:680)-J.certas*9);
const pausa=async ms=>{let r=ms;while(r>0){await espera(Math.min(r,40));if(!parado)r-=40}};
function hud(){$('#vidas').innerHTML=[0,1,2].map(i=>`<svg width="27" height="25" viewBox="0 0 24 22"><path d="M12 20C2 13 1 8 3 5c3-4 8-2 9 2c1-4 6-6 9-2c2 3 1 8-9 15Z" fill="${i<J.vidas?'#f0353f':'none'}" stroke="${FUNDO[cor][2]}" stroke-width="2.500"/></svg>`).join('');$('#pontos').textContent=J.pontos.toLocaleString('pt-BR')}
const poeMao=()=>{const m=ORDEM.filter(k=>tenho().includes(k));$('#mao').innerHTML=m.map(k=>carta(k)).join('');$('#mao').classList.toggle('muitas',m.length>10);poder()};
const poder=()=>{const c=$('#mao [data-c=ram]');if(!c)return;c.style.setProperty('--p',J.poder/PODER);c.classList.toggle('vazia',!cheio());c.classList.toggle('cheia',cheio());c.setAttribute('aria-label',cheio()?'Ramones, cheio':`Ramones, ${J.poder} de ${PODER}`)};
const avisa=t=>$('#aviso').textContent=t;
let folha=null;
const fala=(h,bts)=>new Promise(ok=>{parado=true;const p=$('#fala .papel');p.innerHTML=h+`<div class="linha" style="margin:6px 0 0">${bts.map(([t,v,c])=>`<button class="bt ${c||''}" data-ok="${v}">${t}</button>`).join('')}</div>`;p.scrollTop=0;$('#fala').classList.add('on');folha=ok;p.onclick=e=>{const b=e.target.closest('[data-ok]');if(!b)return;$('#fala').classList.remove('on');parado=false;folha=null;ok(b.dataset.ok)}});
async function regras(){if(folha||!J)return;const t=J.t;const r=await fala(`<h2>Pausa</h2>`+ORDEM.map(k=>`<div class="regra m">${carta(k,'tabindex="-1"')}<div><strong style="font-weight:400;font-size:18px">${NOME(k)}</strong><br>${CARTAS[k].r}</div></div>`).join(''),[['Sair','sair','l'],['Continuar','ok']]);if(r=='sair'&&J&&J.t==t){J=null;if(vez)vez.fim({fora:1});vai('capa')}}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&J&&!folha)regras()});
/* ---------- a sua vez ---------- */
function suaVez(E,p){const ok=valeEu(E);toca('vez');$('#mao').classList.remove('espera');
 const qual=E.fone?'fone':E.tipo,dica=J.fase<FASES.length&&(J.vistas[qual]||0)<2;J.vistas[qual]=(J.vistas[qual]||0)+1;
 if(dica)$$('#mao .carta').forEach(c=>c.classList.toggle('dica',ok.includes(c.dataset.c)));
 const ttl=limite();let r=ttl,ult=performance.now(),sel=null;const bar=$('#tempo i');$('#tempo').classList.add('on');bate(p);
 return new Promise(fim=>{const acaba=x=>{if(!vez)return;vez=null;$('#tempo').classList.remove('on');$('#mao').classList.add('espera');$$('.p.alvo').forEach(e=>e.classList.remove('alvo'));$$('#mao .carta').forEach(c=>c.classList.remove('dica','sel'));fim({...x,resto:r/ttl})};
  vez={E,ok,fim:acaba,carta(k){if(parado)return;if(k=='ram'&&!cheio()){const f=PODER-J.poder;avisa(`Ramones enche com mais ${f} ${f==1?'acerto':'acertos'}`);const c=$('#mao [data-c=ram]');c.animate([{translate:'0'},{translate:'-4px'},{translate:'4px'},{translate:'0'}],{duration:130,iterations:2});return}if(!ok.includes(k))return acaba({erro:k});const al=alvos(k,E,p);if(al.length<2)return acaba({carta:k,alvo:al[0]});sel=k;$$('#mao .carta').forEach(c=>{c.classList.toggle('sel',c.dataset.c==k);c.classList.remove('dica')});roda.forEach(q=>q.el.classList.toggle('alvo',al.includes(q)));avisa(k=='ya'?'Para qual lado? Toque na pessoa':'Shiva em quem? Toque na pessoa')},pessoa(q){if(sel&&!parado&&alvos(sel,E,p).includes(q))acaba({carta:sel,alvo:q});else if(sel=='shiva'&&!parado&&(q==viz(p,1)||q==viz(p,-1)))avisa('Shiva não vale para quem está do seu lado')}};
  const q=t=>{if(!vez||vez.fim!=acaba)return;if(!parado)r-=t-ult;ult=t;bar.style.transform=`scaleX(${Math.max(0,r/ttl)})`;if(r<=0)return acaba({erro:'tempo'});requestAnimationFrame(q)};requestAnimationFrame(q)})}
$('#mao').addEventListener('pointerdown',e=>{const b=e.target.closest('.carta');if(b&&vez){e.preventDefault();vez.carta(b.dataset.c)}});
$('#mao').addEventListener('click',e=>{const b=e.target.closest('.carta');if(b&&vez&&e.detail==0)vez.carta(b.dataset.c)});
$('#gente').addEventListener('pointerdown',e=>{const p=roda.find(q=>q.el.contains(e.target));if(p&&vez)vez.pessoa(p)});
// quem pode receber esta carta
const alvos=(k,E,p)=>PULA[k]?[viz(p,PULA[k].anda*E.dir)]:k=='ya'?(E.tipo=='ya'?[viz(p,E.dir)]:[viz(p,1),viz(p,-1)]):k=='rondon'?[viz(p,-E.dir)]:k=='shiva'?roda.filter(q=>q!=p&&q!=viz(p,1)&&q!=viz(p,-1)&&!((E.tipo=='shiva'||E.tipo=='boing')&&q==E.de)):k=='boing'||k=='bada'||k=='head'?[E.de]:k=='ram'?[p]:[viz(p,E.dir)];
/* ---------- os professores jogam ---------- */
function maquina(E,p){const ok=vale(E),nova=J.fase<FASES.length?FASES[J.fase].c:[],meu=roda[0],falta=J.semMim>2;
 const peso={ya:E.tipo=='ya'?5:3,rondon:E.rondon?.15:1.300,shiva:2.200,boing:3.200,bada:3.500,dj:1.200,ai:1.100,avo:.9,bisa:.8,giro:3,head:1.800};
 if(J.semMim>3)peso.rondon*=.15;
 for(const k of nova)if(peso[k])peso[k]*=2.400;if(E.tipo=="ya"&&J.semMim>2)peso.shiva*=4;
 if(J.semMim>2)for(const k in PULA)if(ok.includes(k)&&alvos(k,E,p)[0]==meu)peso[k]*=3;
 let t=ok.reduce((s,k)=>s+peso[k],0)*Math.random(),k=ok[0];for(const c of ok){t-=peso[c];if(t<=0){k=c;break}}
 const al=alvos(k,E,p);let a=sorteia(al);if(al.includes(meu)&&chance(falta?.92:.32))a=meu;return{carta:k,alvo:a}}
/* ---------- cada acao, com o desenho dela ---------- */
const V=()=>calmo?.6:1;
// quem e pulado se abaixa, e o desenho passa por cima da cabeca
async function pulo(k,E,p,a){const R=PULA[k],s=Math.sign(R.anda)*E.dir,meio=[];for(let i=1;i<Math.abs(R.anda);i++){const q=viz(p,i*s);if(q!=p&&q!=a)meio.push(q)}
 const m=mao(p,100,70),b=mao(a,100,110),T=(meio.length?meio:[a]).map(q=>mao(q,100,14)),S=[T.reduce((x,t)=>x+t[0],0)/T.length,Math.max(24,Math.min(...T.map(t=>t[1]))-16)],c=[2*S[0]-(m[0]+b[0])/2,2*S[1]-(m[1]+b[1])/2],cor=CARTAS[k].l;
 pose(p,k=='ai'?'aro':'velho',b[0]<m[0]&&k!='ai'?1:0);toca(k);poe(grito(CARTAS[k].n+'!',LUG[lug(p)].x,Math.max(30,mao(p,100,20)[1]-12),'#fff',26),1000);await pausa(240);
 meio.forEach((q,i)=>setTimeout(()=>q.el.querySelector('.c').animate([{scale:'1 1'},{scale:'1.12 .74'},{scale:'1.12 .74'},{scale:'1 1'}],{duration:480}),i*110));
 poe(risco(`M${m}Q${c} ${b}`,cor,6),640);poe(T.map(t=>`<path class="pop" d="M${t[0]-16} ${t[1]+2}l-9 -8M${t[0]} ${t[1]-4}v-11M${t[0]+16} ${t[1]+2}l9 -8" fill="none" stroke="${K}" stroke-width="4" stroke-linecap="round"/>`).join(''),520);
 await voa(k=='ai'?OLHOS:VARA,m,c,b,k=='bisa'?560:470,k=='ai'?0:s);return{tipo:'ya',de:p,quem:a,dir:E.dir*R.segue,pulo:k}}
const ACAO={
async ya(E,p,a){const A=aponta(p,a),m=mao(p,A.f?200-A.x:A.x,A.y),b=mao(a),c=arco(m,b,a==viz(p,1)?.16:-.16);pose(p,{h:[[56,168],[A.x,A.y]],m:1,g:[0,'aberta'],a:[0,A.g]},A.f);toca('ya');const g=poe(rabo(m,c,b,CARTAS.ya.c)+grito('Ya!',mao(p)[0],mao(p,100,20)[1]-8,'#fff',24),640);await voa(ESTRELA,m,c,b,300,2);return{tipo:'ya',de:p,quem:a,dir:a==viz(p,1)?1:-1}},
async rondon(E,p,a){const m=mao(p,150,80),b=mao(a),s=b[0]<m[0]?-1:1;pose(p,'rondon',s<0?0:1);toca('rondon');const y=mao(p,100,10)[1],x=LUG[lug(p)].x,c=arco(m,b,E.dir>0?-.35:.35);
 poe(risco(`M${x-30} ${y+20}C${x-44} ${y-26} ${x+44} ${y-26} ${x+30} ${y+18}`,'#5d97ea',8)+`<path class="pop" d="M${x+16} ${y+12}L${x+31} ${y+34}L${x+46} ${y+10}Z" fill="#5d97ea" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>`+grito('Rondon!',x,y-22,'#fff',23),900);await pausa(260);poe(risco(`M${m}Q${c} ${b}`,'#5d97ea',7),520);await pausa(330);return{tipo:'ya',de:p,quem:a,dir:-E.dir,rondon:1}},
ai:(E,p,a)=>pulo('ai',E,p,a),avo:(E,p,a)=>pulo('avo',E,p,a),bisa:(E,p,a)=>pulo('bisa',E,p,a),
async shiva(E,p,a){const A=aponta(p,a),h={h:[[A.x-6,A.y+5],[A.x,A.y]],m:1,front:1,g:['punho','arma'],a:[0,A.g]};pose(p,h,A.f);const m=mao(p,A.f?200-A.x-16:A.x+16,A.y),b=mao(a,100,120);toca('shiva');
 poe(risco(zig(m,b),'#ff3d4a')+estouro(b[0],b[1],25,'#ffd23e')+grito('Shiva!',mao(p)[0],mao(p,100,24)[1]-12,'#fff',27),820);pose(a,'susto');a.el.querySelector('.c').animate([{translate:'0'},{translate:'-6px'},{translate:'6px'},{translate:'0'}],{duration:160,iterations:2});await pausa(480);return{tipo:'shiva',de:p,quem:a}},
async boing(E,p,a){pose(p,'boing');const m=mao(p,100,150),b=mao(a,100,120),z=78*LUG[lug(p)].z;toca('boing');poe(icone('boing',m[0],m[1],z,'pop')+grito('Boing!',m[0],mao(p,100,24)[1]-10,'#fff',26),860);p.el.querySelector('.c').animate([{scale:'1 1'},{scale:'1.16 .88'},{scale:'.94 1.08'},{scale:'1 1'}],{duration:330});await pausa(170);poe(risco(zig(m,b,7,9),'#ffb04a',8)+estouro(b[0],b[1],22,'#fffdf6'),640);pose(a,'susto');await pausa(420);return{tipo:'boing',de:p,quem:a}},
async bada(E,p,a){const ps=[p,a];toca('bada');tds('palma',ps);ps.forEach(q=>pose(q,'bada'));const cama=q=>{const L=LUG[lug(q)];return icone('bada',L.x,L.y-6,96*L.z,'pop').replace(/<path d="M50 6L70[^>]*>/,'')};const camas=poe(ps.map(cama).join(''));
 for(let i=0;i<3;i++){ps.forEach(q=>q.el.querySelector('.c').animate([{translate:'0 0'},{translate:`0 ${-38-i*14}px`,easing:'ease-in'},{translate:'0 0'}],{duration:300,easing:'ease-out'}));const x=[190,230,210][i],y=topo()+34+i*16;poe(grito('Badaboing!',x,y,['#ffd23e','#fff','#f26dae'][i],20+i*5,[-9,8,-4][i]),620);roda.filter(q=>!ps.includes(q)).forEach(q=>{const c=mao(q,100,92);poe(`<path class="pop" d="M${c[0]-15} ${c[1]-8}l-8 -5M${c[0]} ${c[1]-15}v-9M${c[0]+15} ${c[1]-8}l8 -5" stroke="${K}" stroke-width="4" stroke-linecap="round"/>`,190)});await pausa(310)}
 camas.remove();const i=lug(p),j=lug(a),P=LUG[i],Q=LUG[j];poe(`<path class="traco" pathLength="1" d="M${P.x} ${P.y-60}Q${arco([P.x,P.y-60],[Q.x,Q.y-60],.3)} ${Q.x} ${Q.y-60}M${Q.x} ${Q.y-60}Q${arco([Q.x,Q.y-60],[P.x,P.y-60],.3)} ${P.x} ${P.y-60}" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`,520);[roda[i],roda[j]]=[a,p];arruma(420);await pausa(470);await frente();return{tipo:'livre',de:null,quem:sorteia(ps),dir:1}},
async dj(E,p,a){const m=mao(p,60,176),b=mao(a);pose(p,'dj');toca('dj');const x=LUG[lug(p)].x,y=mao(p,100,20)[1];poe(icone('dj',x,mao(p,100,196)[1],82*LUG[lug(p)].z,'pop')+grito('DJ!',x,y-8,'#fff',26)+nota(x-46,y+30,'#ffd23e')+nota(x+38,y+36,'#9a6dec'),900);await pausa(280);const c=arco(m,b,E.dir>0?.3:-.3);poe([-7,7].map(o=>`<path class="traco" pathLength="1" d="M${m[0]} ${m[1]+o}Q${c[0]} ${c[1]+o} ${b[0]} ${b[1]+o}" fill="none" stroke="#9a6dec" stroke-width="5" stroke-linecap="round"/>`).join(''),520);await voa(DISCO,m,c,b,380,3);return{tipo:'dj',de:p,quem:a,dir:E.dir}},
async giro(E,p,a){pose(p,'giro');toca('giro');const L=LUG[lug(p)],w=66*L.z;poe([0,1,2,3].map(i=>`<ellipse class="traco" pathLength="1" style="animation-delay:${i*60}ms" cx="${L.x}" cy="${L.y-8-i*34*L.z}" rx="${w*(1-i*.12)}" ry="${13*L.z}" fill="none" stroke="${i%2?'#fff':'#38b1c1'}" stroke-width="5.500" stroke-linecap="round"/>`).join('')+grito('Giro!',L.x,mao(p,100,14)[1]-10,'#fff',26)+estouro(L.x-w,L.y-120*L.z,10,'#ffd23e')+estouro(L.x+w,L.y-90*L.z,8,'#ffd23e'),820);p.el.querySelector('.c').animate([0,1,2,3,4,5,6].map(i=>({transform:`scaleX(${i%2?-1:1})`})),{duration:560});await pausa(620);const b=mao(a),m=mao(p,100,130),c=arco(m,b,E.dir>0?.16:-.16);poe(rabo(m,c,b,'#38b1c1'),420);await pausa(300);return{tipo:'ya',de:p,quem:a,dir:E.dir}},
async head(E,p,a){pose(p,'head');toca('head');const x=LUG[lug(p)].x,y=mao(p,100,10)[1],m=mao(p,100,20),b=mao(a);poe(grito('Headphone!',x,mao(p,100,160)[1],'#fff',21,4)+nota(x-58,y+46,'#fff')+nota(x+48,y+40,'#ffd23e'),900);await pausa(300);await voa(DISCO,m,[(m[0]+b[0])/2,Math.min(m[1],b[1])-90],b,430,3);poe(risco(`M${b[0]-24} ${b[1]-84}q24 -26 48 0`,'#ffd23e',6),420);return{tipo:'ya',de:p,quem:a,dir:-E.dir,fone:1}},
async ram(E,p){J.poder=0;poder();toca('ram');document.body.classList.add('punk');tds('ram');const cy=(topo()+LUG[0].y)/2;poe(grito('Ramones!!!',210,cy-86,'#ff3d4a',38,-6),1500);if(!calmo)$('#gente').classList.add('treme');roda.forEach(q=>bate(q,300));await pausa(520);
 arruma(330,roda.map((q,i)=>({x:210+Math.cos(i*1.05)*46,y:cy+24+Math.sin(i*1.05)*26,z:.92})));await pausa(300);const nuv=(x,y,r)=>`<path class="pop" d="M${x-r} ${y}q${-r*.4} ${-r*.7} ${r*.35} ${-r*.75}q${r*.2} ${-r*.75} ${r*.85} ${-r*.3}q${r*.9} ${-r*.3} ${r*.75} ${r*.5}q${r*.6} ${r*.5} ${-r*.1} ${r*.8}q${-r*.7} ${r*.6} ${-r} ${r*.1}q${-r*.8} ${r*.25} ${-r*.85} ${-r*.35}Z" fill="#fff" stroke="${K}" stroke-width="4.500"/>`;poe(nuv(150,cy+10,44)+nuv(278,cy+4,46)+nuv(214,cy+36,52)+risco(zig([90,cy-60],[128,cy-24],3,7),'#ffd23e',6)+risco(zig([330,cy-64],[296,cy-26],3,7),'#ff3d4a',6)+grito('AAAAAH!',214,cy+42,'#ffd23e',25,5),640);
 for(let i=0;i<4;i++){arruma(140,roda.map(()=>({x:150+Math.random()*120,y:cy-6+Math.random()*60,z:.92})));await pausa(150)}const eu=roda[0];roda=[eu,...mistura(roda.slice(1))];$('#gente').classList.remove('treme');arruma(420);await pausa(430);document.body.classList.remove('punk');tds('idle');return{tipo:'livre',de:null,quem:chance(.35)?eu:sorteia(roda),dir:1}}};
// voce volta para a frente: a roda inteira anda
async function frente(){const v=J.voce,i=lug(v);if(i){roda=roda.map((_,k)=>roda[(k+i)%roda.length]);arruma(560);await pausa(580)}}
const CHEGOU={livre:()=>'Recomeça com você: manda um Ya!',ya:E=>E.pulo?`${E.de.q.n} fez ${NOME(E.pulo)}: caiu em você!`:E.fone?`${E.de.q.n} pôs o headphone: agora para o outro lado!`:E.rondon?`${E.de.q.n} fez Rondon: voltou para você!`:`Ya ${E.de.q.n=='Você'?'':'de '+E.de.q.n} para você!`,shiva:E=>`Shiva de ${E.de.q.n} em você!`,boing:E=>`${E.de.q.n} rebateu com Boing!`,dj:()=>'O DJ chegou em você!'};
const DEPOIS={livre:'recomeça a roda',ya:'chega um Ya',fone:'o headphone devolve a vez',shiva:'chega um Shiva',boing:'volta um Boing',dj:'chega o DJ'};
/* ---------- a partida ---------- */
async function apresenta(f){toca('nivel');await fala(`<h2>${f.t}</h2>${f.c.map(k=>`<div class="regra">${carta(k,'tabindex="-1"')}<div>${CARTAS[k].r}</div></div>`).join('')}${f.c[0]=='ram'?'<p>Desta vez já vem cheio, para você experimentar.</p>':''}${f.t=='O começo'?'<p>Quando chegar em você, toque na carta antes do tempo acabar.</p>':''}`,[['Vamos','ok','o']])}
async function comeca(){vai('jogo');limpa();$('#gente').innerHTML='';J=novoJ();J.livres=0;const t=J.t={},vivo=()=>J&&J.t==t;
 const q=quemSou==6?eu:TIME[quemSou],outros=mistura(TIME.filter(x=>x!=q)).slice(0,5);roda=[q,...outros].map((x,i)=>{const el=document.createElement('div');el.className='p';el.innerHTML=`<div class="s"></div><div class="c"><div class="r" style="animation-delay:-${i*.37}s"></div></div><u>${i?x.n:'Você'}</u>`;$('#gente').append(el);return{q:i?x:{...x,n:'Você'},el}});J.voce=roda[0];
 arruma(0);tds('idle');hud();poeMao();$('#mao').classList.add('espera');avisa('');
 if(modo=='aprender')await apresenta(FASES[0]);if(!vivo())return;
 let E=await abre(vivo);
 while(vivo()){const p=E.quem;J.seq++;let r;
  if(p==J.voce){J.semMim=0;avisa(CHEGOU[E.tipo](E)+(J.avisoRam&&E.tipo!='ya'?' Ramones cheio!':''));J.avisoRam=0;r=await suaVez(E,p);if(!vivo()||r.fora)return;
   if(r.erro){const ainda=await errou(E,r.erro,vivo);if(!vivo())return;if(!ainda)return fimJogo();E=await abre(vivo);continue}
   J.certas++;J.seguidas++;J.naFase++;if(J.fase>=FASES.length)J.livres++;J.pontos+=50+Math.round(r.resto*50)+Math.min(J.seguidas,10)*5;if(r.carta!='ram'&&tenho().includes('ram')&&!cheio()){J.poder++;poder();if(cheio()){toca('nivel');J.avisoRam=1}}hud()}
  else{J.semMim++;avisa('');await pausa(ritmo()*(.7+Math.random()*.4));if(!vivo())return;r=maquina(E,p)}
  if(p==J.voce)avisa('');
  const antes=roda.slice();E=await ACAO[r.carta](E,p,r.alvo);if(!vivo())return;
  antes.forEach(x=>{if(x!=E.quem)pose(x,'idle')});if(E.tipo!='shiva'&&E.tipo!='boing')pose(E.quem,'idle');
  if(J.fase<FASES.length&&J.naFase>=FASES[J.fase].meta){J.fase++;J.naFase=0;if(J.fase<FASES.length&&FASES[J.fase].c[0]=='ram')J.poder=PODER;await pausa(350);if(!vivo())return;limpa();if(J.fase<FASES.length){poeMao();await apresenta(FASES[J.fase])}else{poeMao();toca('nivel');await fala('<h2>Roda livre!</h2><p>Você já sabe todas. Agora a roda vai acelerando, e ninguém mais dá dica.</p>',[['Vamos','ok','o']])}if(!vivo())return;await pausa(300)}}}
async function abre(vivo){limpa();avisa('');tds('xot');toca('nivel');const cy=(topo()+LUG[0].y)/2;roda.forEach(p=>bate(p,420));poe(roda.map(p=>{const m=mao(p,102,148);return `<path class="traco" pathLength="1" d="M${m}L${m[0]+(210-m[0])*.55} ${m[1]+(cy-40-m[1])*.55}" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`}).join('')+grito('Xotoro!',210,cy-52,'#fff',42),1000);await pausa(1050);if(!vivo())return;tds('idle');return{tipo:'livre',de:null,quem:sorteia(roda.slice(1)),dir:1}}
async function errou(E,k,vivo){toca('erro');J.vidas--;J.seguidas=0;hud();limpa();const c=$(`#mao [data-c="${k}"]`);if(c)c.classList.add('err');pose(J.voce,'susto');const m=mao(J.voce,100,20);poe(grito('Ops!',m[0],m[1]-14,'#ffd23e',34),900);await pausa(700);if(!vivo())return;tds('viva');roda.forEach(p=>bate(p,300));poe(grito('Êêêê!',210,(topo()+LUG[0].y)/2-20,'#fff',40),900);await pausa(850);if(!vivo())return;if(c)c.classList.remove('err');if(J.vidas<=0)return false;
 const ok=valeEu(E);await fala(`<h2>${k=='tempo'?'Acabou o tempo':NOME(k)+' não valia'}</h2><p>Quando ${DEPOIS[E.fone?'fone':E.tipo]}, você pode responder com:</p><div class="linha">${ok.map(x=>carta(x,'tabindex="-1"')).join('')}</div>`,[['Voltar para a roda','ok','o']]);return vivo()}
async function fimJogo(){const rec=le('recorde',0),novo=J.pontos>rec;if(novo)guarda('recorde',J.pontos);const pt=J.pontos,ce=J.certas;$('#aviso').textContent='';const r=await fala(`<h2>${novo?'Novo recorde!':'Fim da roda'}</h2><div style="width:120px;height:156px;margin:0 auto 8px">${R2(J.voce.q,'viva')}</div><div class="num">${pt.toLocaleString('pt-BR')}</div><p>${ce} ${ce==1?'jogada certa':'jogadas certas'}${novo?'':'. Seu recorde é '+rec.toLocaleString('pt-BR')}</p>`,[['Sair','sair','l'],['De novo','ok','o']]);J=null;if(r=='ok')comeca();else vai('capa')}
/* ---------- capa ---------- */
function capa(){const ps=[[3,'idle',150,4,108],[1,'ram',34,40,116],[5,'shiva',268,40,122],[2,'idle',12,150,126],[4,'bada',278,150,126],[0,'xot',140,140,146]];$('#capa .roda').innerHTML=`<section><svg viewBox="0 0 420 380" style="position:absolute;left:0;top:0;width:100%;overflow:visible"><ellipse cx="210" cy="212" rx="190" ry="118" fill="#0002"/><ellipse cx="210" cy="204" rx="190" ry="118" fill="none" stroke="#fff" stroke-width="6"/></svg>`+ps.map(([i,p,x,y,w])=>`<div style="left:${x}px;top:${y}px;width:${w}px;height:${w*1.3}px;${i==5?'transform:scaleX(-1)':''}">${R2(TIME[i],p)}</div>`).join('')+'</section>'}
mudo=le('mudo',false);mede();capa();vai('capa');addEventListener('resize',mede);
