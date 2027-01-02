// Xotoro: desenho das pessoas, no estilo rabisco. TIME = os seis professores; R2(pessoa,pose) = corpo todo; mini(pessoa) = so a cabeca
const OR='#f26f26';
const PO={
idle:{h:[[58,182],[142,182]],m:0},
ya:{h:[[56,168],[186,138]],m:1,lean:9,g:[0,'aberta'],a:[0,0]},
rondon:{h:[[52,176],[166,62]],m:1,g:[0,'aberta'],a:[0,-90],seta:1},
shiva:{h:[[160,136],[168,130]],m:1,front:1,g:['punho','arma'],a:[0,0],lean:4},
boing:{h:[[22,146],[178,146]],m:2,belly:1,g:['aberta','aberta'],a:[180,0]},
bada:{h:[[78,10],[122,10]],m:2,g:['aberta','aberta'],a:[-90,-90],alto:1},
dj:{h:[[36,176],[150,74]],m:1,g:['aberta',0],a:[90,0],disco:1,front:1,ouv:1},
giro:{h:[[14,128],[186,128]],m:2,g:['aberta','aberta'],a:[180,0],giro:1},
head:{h:[[60,72],[140,72]],m:0,front:1,fone:1,ouv:2},
ram:{h:[[36,46],[164,46]],m:1,g:['chifre','chifre'],a:[-90,-90],alto:1},
aro:{h:[[66,80],[134,80]],m:1,front:1,aro:1},
velho:{h:[[74,180],[150,186]],m:1,lean:9,vara:1},
xot:{h:[[93,146],[109,150]],m:1,front:1},
palma:{h:[[91,148],[109,148]],m:2,front:1},
viva:{h:[[34,40],[166,40]],m:2,g:['aberta','aberta'],a:[-100,-80],alto:1},
susto:{h:[[30,118],[170,118]],m:3,g:['aberta','aberta'],a:[-125,-55]}};
const braco=(x,y,h,s,bow=24)=>{const mx=(x+h[0])/2,my=(y+h[1])/2,dx=h[0]-x,dy=h[1]-y,L=Math.hypot(dx,dy)||1;let nx=-dy/L,ny=dx/L;if(nx*s<0){nx=-nx;ny=-ny}if(Math.abs(nx)<.2&&ny<0){nx=-nx;ny=-ny}const b=Math.max(4,bow-L*.12);return `M${x} ${y}Q${mx+nx*b} ${my+ny*b} ${h[0]} ${h[1]}`};
const wrap=(p,inner,vb='0 0 200 260')=>`<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" style="overflow:visible;display:block;width:100%;height:100%"><g transform="rotate(${p.lean||0} 100 245)">${inner}</g></svg>`;
function dedos(t,[x,y],a,c,w,k=1){const D={aberta:[[-32,17],[-8,20],[16,19],[42,15]],arma:[[0,26],[-85,15]],chifre:[[-28,22],[28,22]]}[t]||[];if(t=='chifre'){const r=a*Math.PI/180,u=[Math.cos(r),Math.sin(r)],n=[-u[1],u[0]];return [-7,7].map(o=>`<path d="M${x+n[0]*o+u[0]*4} ${y+n[1]*o+u[1]*4}l${u[0]*18*k} ${u[1]*18*k}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`).join('')}return D.map(([r,l])=>{const o=(a+r)*Math.PI/180;return `<path d="M${x+Math.cos(o)*5*k} ${y+Math.sin(o)*5*k}L${x+Math.cos(o)*l*k} ${y+Math.sin(o)*l*k}" stroke="${c}" stroke-width=${w} stroke-linecap=round fill=none />`}).join('')}
// Rabisco v2: pessoa montada por pecas. Cabeca normalizada: centro 0,0, meia-largura 40, topo -44, queixo 44
const I='#1b1817',PAP='#fffdf6';
const ln=(d,w=3.2,c=I)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const ch=(d,f,w=3.4)=>`<path d="${d}" fill="${f}" stroke="${I}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const esc=(h,k)=>'#'+[1,3,5].map(i=>Math.max(0,Math.min(255,Math.round(parseInt(h.substr(i,2),16)*k+(k>1?(k-1)*90:0)))).toString(16).padStart(2,'0')).join('');
const traco=c=>parseInt(c.substr(1,2),16)<70?esc(c,1.75):esc(c,.55);
const nuvem=(p,k=.62)=>{let s=`M${p[0][0]} ${p[0][1]}`;for(let i=1;i<p.length;i++){const r=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1])*k;s+=`A${r} ${r} 0 0 1 ${p[i][0]} ${p[i][1]}`}return s};
const caracol=(x,y,r,s=1)=>`M${x+r*s} ${y}a${r} ${r} 0 1 ${s>0?0:1} ${-r*s} ${r}a${r*.6} ${r*.6} 0 0 ${s>0?0:1} ${r*.3*s} ${-r*.9}`;
const CAB={redonda:[41,42,'M-41 -4C-41 -58 41 -58 41 -4C41 26 24 42 0 42C-24 42 -41 26 -41 -4Z'],oval:[35,47,'M-35 -8C-36 -62 36 -62 35 -8C34 22 20 47 0 47C-20 47 -34 22 -35 -8Z'],quadrada:[39,43,'M-39 -10C-39 -56 39 -56 39 -10L37 20C35 38 20 43 0 43C-20 43 -35 38 -37 20Z'],fina:[37,45,'M-37 -10C-38 -60 38 -60 37 -10C36 12 14 45 0 45C-14 45 -36 12 -37 -10Z'],suave:[38,42,'M-38 -8C-39 -57 39 -57 38 -8C38 14 27 42 0 42C-27 42 -38 14 -38 -8Z'],larga:[47,41,'M-46 2C-48 -56 48 -56 46 2C46 30 26 41 0 41C-26 41 -46 30 -46 2Z']};
const CABELO={
careca:(c)=>({b:'',f:ln('M-14 -36q8 -5 16 -4',2.4)}),
cachosfranja:(c,t)=>({b:ch(nuvem([[-40,8],[-50,-8],[-49,-28],[-38,-46],[-20,-58],[2,-64],[24,-60],[42,-48],[52,-30],[51,-10],[42,8]])+'Z',c),
 f:ch(nuvem([[-40,-2],[-47,-16],[-44,-34],[-30,-48],[-12,-57],[8,-59],[28,-53],[43,-39],[48,-22],[42,-4]])+'Q41 -14 38 -22A9 8 0 0 1 25 -17A10 9 0 0 1 11 -23A10 9 0 0 1 -4 -31A14 11 0 0 1 -24 -30Q-36 -26 -40 -2Z',c)+ln([caracol(-30,-37,5),caracol(-10,-45,6,-1),caracol(12,-46,6),caracol(32,-36,6,-1),caracol(18,-31,4.5),caracol(35,-26,4,-1),caracol(0,-34,4.5)].join(''),2.4,t)}),
repartido:(c,t)=>({b:ch('M0 -50C-34 -52 -44 -30 -42 -4C-44 14 -50 22 -46 34C-60 42 -48 54 -58 62C-62 76 -48 84 -40 76C-32 84 -22 74 -26 62L-24 30H24L26 62C22 74 32 84 40 76C48 84 62 76 58 62C48 54 60 42 46 34C50 22 44 14 42 -4C44 -30 34 -52 0 -50Z',c)+ln('M-48 38q8 8 -2 18q-8 8 2 14M-38 40q8 10 0 20q-6 8 2 12M48 38q-8 8 2 18q8 8 -2 14M38 40q-8 10 0 20q6 8 -2 12',2.4,t),
 f:ch('M0 -50C-34 -52 -44 -30 -41 4C-36 -6 -33 -14 -29 -21C-18 -26 -6 -34 0 -45C6 -34 18 -26 29 -21C33 -14 36 -6 41 4C44 -30 34 -52 0 -50Z',c)+ln('M-5 -44Q-18 -36 -31 -29M5 -44Q18 -36 31 -29M-12 -46Q-26 -42 -36 -26M12 -46Q26 -42 36 -26',2,t)}),
cachoscurtos:(c,t)=>({b:'',f:ch('M-40 6L-41 -18L-32 -34H32L41 -18L40 6L35 -8L31 -22H-31L-35 -8Z',c)+ch(nuvem([[-38,-20],[-45,-31],[-38,-43],[-27,-52],[-12,-57],[4,-59],[19,-56],[32,-49],[42,-38],[43,-26],[36,-17],[25,-22],[13,-20],[1,-24],[-12,-20],[-25,-23],[-38,-20]],.6)+'Z',c)+ln([[-34,-31],[-22,-41],[-8,-47],[8,-47],[22,-42],[34,-31],[-19,-30],[-4,-34],[11,-33],[24,-29]].map((p,i)=>caracol(...p,4.2,i%2?1:-1)).join(''),2.3,t)}),
ondaslongas:(c,t)=>({b:ch('M4 -52C-34 -54 -46 -28 -43 0C-54 10 -42 22 -52 34C-60 46 -46 54 -54 66C-44 78 -30 72 -24 62H24C30 72 46 78 54 66C46 54 60 46 52 34C42 22 54 10 43 0C46 -28 36 -54 4 -52Z',c)+ln('M-44 14q-8 12 0 22q8 12 -2 24M-34 20q-6 12 2 22q4 10 -2 18M44 14q8 12 0 22q-8 12 2 24M34 20q6 12 -2 22q-4 10 2 18',2.4,t),
 f:ch('M12 -50C-26 -60 -48 -36 -42 14C-34 8 -36 -8 -30 -16C-14 -20 6 -30 12 -46C16 -32 28 -20 33 -12C37 -2 34 8 42 14C48 -30 38 -54 12 -50Z',c)+ln('M6 -46Q-12 -30 -34 -22M0 -50Q-26 -42 -38 -16M17 -46Q26 -30 37 -18M22 -47Q36 -36 41 -12',2.1,t)}),
ondascurtas:(c,t)=>({b:'',f:ch('M-40 0C-48 -20 -46 -36 -34 -44C-30 -58 -8 -62 4 -56C20 -64 40 -52 42 -38C48 -26 46 -10 40 0C38 -10 36 -18 32 -23C20 -18 6 -22 -4 -30C-12 -22 -24 -18 -33 -22C-37 -14 -38 -8 -40 0Z',c)+ln('M-36 -30Q-24 -34 -14 -44M-28 -26Q-14 -30 -4 -44M6 -32Q16 -40 14 -52M18 -26Q30 -32 28 -46M30 -25Q38 -30 38 -38',2.3,t)}),
coque:(c,t,q)=>({b:ch(nuvem([[8,-46],[4,-60],[16,-71],[32,-67],[37,-53],[28,-42]])+'Z',c)+ln(caracol(20,-55,7)+'M9 -60q6 -9 15 -6',2.4,t)+ch('M-40 -14C-46 6 -44 26 -46 38C-40 44 -34 40 -32 32H32C34 40 40 44 46 38C44 26 46 6 40 -14Z',c),
 f:ch('M-4 -48C-34 -52 -46 -28 -41 10C-34 2 -34 -8 -29 -17C-18 -20 -6 -32 0 -44C8 -32 20 -24 31 -17C35 -8 34 2 41 10C46 -28 32 -54 -4 -48Z',c)+ln('M-6 -44Q-16 -28 -33 -21M-14 -46Q-30 -36 -38 -12',2.1,t)+ch('M0 -46C20 -52 44 -36 43 -6C44 14 40 26 46 42C38 46 32 38 34 22C36 4 32 -14 24 -22C14 -28 4 -36 0 -46Z',q.mecha||c)+ln('M8 -44Q34 -34 37 0Q37 18 39 34',2.1,q.mecha?'#a51f5a':t)}),
chanel:(c,t)=>({b:ch('M0 -52C-38 -52 -48 -28 -46 4L-48 34Q-34 42 -26 34H26Q34 42 48 34L46 4C48 -28 38 -52 0 -52Z',c),f:ch('M0 -52C-36 -52 -46 -30 -42 6L-35 -14Q0 -10 35 -14L42 6C46 -30 36 -52 0 -52Z',c)+ln('M-24 -18L-20 -42M-8 -16V-46M8 -16V-46M24 -18L20 -42',2,t)}),
black:(c,t)=>({b:ch(nuvem([[-36,14],[-56,6],[-66,-14],[-64,-38],[-50,-60],[-28,-74],[0,-79],[28,-74],[50,-60],[64,-38],[66,-14],[56,6],[36,14]])+'Z',c)+ln([[-50,-20],[-44,-42],[-28,-58],[-6,-65],[18,-62],[38,-50],[50,-28],[52,-6],[-52,-2],[-30,-40],[30,-38],[0,-50]].map((p,i)=>caracol(...p,4.5,i%2?1:-1)).join(''),2.3,t),f:`<path d="M-43 -4C-46 -34 -30 -52 0 -52C30 -52 46 -34 43 -4L38 -8Q34 -20 20 -24Q0 -29 -20 -24Q-34 -20 -38 -8Z" fill="${c}"/>`+ln('M-39 -4Q-34 -20 -20 -24Q0 -29 20 -24Q34 -20 39 -4',3.4)+ln([[-22,-36],[0,-40],[22,-36]].map((p,i)=>caracol(...p,4.5,i%2?1:-1)).join(''),2.3,t)}),
moicano:(c,t)=>({b:'',f:ln('M-34 -20l2 -4M-30 -28l3 -4M-25 -34l3 -3M34 -20l-2 -4M30 -28l-3 -4M25 -34l-3 -3M-37 -10l2 -4M37 -10l-2 -4',2.2)+ch('M-12 -28L-20 -62L-9 -54L-6 -74L2 -58L11 -73L13 -54L22 -60L12 -28Q0 -22 -12 -28Z',c)+ln('M-4 -34L-6 -56M4 -34L6 -56',2.2,t)}),
rabo:(c,t)=>({b:ch('M20 -44C52 -66 70 -40 60 -14C56 4 66 14 58 30C46 24 42 8 44 -6C44 -22 34 -28 20 -30Z',c)+ln('M34 -44Q56 -40 52 -10Q50 6 56 18',2.3,t),f:ch('M0 -50C-36 -52 -46 -26 -40 4C-34 -16 -20 -28 0 -30C20 -28 34 -16 40 4C46 -26 36 -52 0 -50Z',c)+ln('M-26 -26Q-8 -38 20 -44M-34 -14Q-14 -44 14 -47',2.1,t)}),
raspado:(c)=>({b:'',f:ln([[-34,-18],[-30,-28],[-22,-36],[-12,-41],[0,-43],[12,-41],[22,-36],[30,-28],[34,-18],[-24,-26],[-14,-32],[-2,-34],[10,-33],[20,-28],[-30,-10],[30,-10]].map(p=>`M${p[0]} ${p[1]}l1.4 -4.6`).join(''),2.4,c)})};
const pelos=(n,f,w,c)=>{let s='';for(let i=0;i<n;i++)s+=f(i/(n-1)*2-1,i);return ln(s,w,c)};
// barba recebe ab: 0 fechada, 1 'o', 2 aberta
const BARBA={
nenhuma:()=>'',
cheia:(c,t,ab)=>ch('M-39 -4C-36 8 -31 13 -21 13C-13 8 -6 9 0 11C6 9 13 8 21 13C31 13 36 8 39 -4C42 24 35 40 22 47Q17 52 12 49Q6 54 0 51Q-6 54 -12 49Q-17 52 -22 47C-35 40 -42 24 -39 -4Z',c,3)+pelos(6,(u,i)=>`M${u*26} ${29+(1-u*u)*9}q${u*2} 4 ${u*1.5} 8`,2,t),
fechada:(c,t,ab)=>ch('M-37 2C-34 20 -26 28 -18 29Q0 24 18 29C26 28 34 20 37 2C38 26 24 47 0 48C-24 47 -38 26 -37 2Z',c,2.8)+ch('M0 11C-8 4 -20 10 -22 26C-15 20 -8 19 0 18C8 19 15 20 22 26C20 10 8 4 0 11Z',c,2.6)+pelos(6,(u)=>`M${u*22} ${35+(1-u*u)*4}v5`,2,t),
cerrada:(c,t,ab)=>ch('M-39 -8C-37 8 -34 18 -25 18C-17 10 -8 9 0 12C8 9 17 10 25 18C34 18 37 8 39 -8C41 18 37 32 25 41C15 48 -15 48 -25 41C-37 32 -41 18 -39 -8Z',c,2.8)+pelos(5,(u)=>`M${u*20} ${37+(1-u*u)*3}v3.5`,2,t),
cavanhaque:(c,t,ab)=>pelos(15,(u)=>`M${u*35} ${12+Math.sqrt(1-u*u*.96)*23}l${u*1.5} 4.5M${u*37} ${6+Math.sqrt(1-u*u*.96)*21}l${u} 3`,1.9,c)+ch('M0 11C-7 5 -18 8 -25 17C-17 18 -8 17 0 16C8 17 17 18 25 17C18 8 7 5 0 11Z',c,2.4)+ch('M-13 36Q0 41 13 36Q12 50 0 51Q-12 50 -13 36Z',c,2.4),
bigode:(c,t)=>ch('M0 12C-10 2 -24 8 -31 16C-20 22 -8 21 0 16C8 21 20 22 31 16C24 8 10 2 0 12Z',c,2.8),
porfazer:(c)=>pelos(15,(u)=>`M${u*35} ${10+Math.sqrt(1-u*u*.96)*24}l${u} 3.5M${u*30} ${6+Math.sqrt(1-u*u*.96)*20}l${u} 3`,2,c)};
const NARIZ={reto:'M-1 -8C5 2 9 9 6 11Q1 13 -4 10',largo:'M-9 9Q-10 3 -4 5Q0 12 5 5Q11 3 9 10',bola:'M-7 2A7.5 7 0 1 0 7 2',arreb:'M1 -2Q8 5 3 8Q0 9 -2 7',fino:'M0 -4L5 7H-1'};
const ACES={
oculos:()=>`<g fill="none" stroke="${I}" stroke-width="3.2"><circle cx="-15" cy="-5" r="12.5"/><circle cx="15" cy="-5" r="12.5"/></g>`+ln('M-3 -6q3 -3 6 0M-27 -7L-39 -10M27 -7L39 -10',3),
escuros:()=>ch('M-29 -13H-3Q-3 6 -15 7Q-28 6 -29 -13ZM3 -13H29Q28 6 15 7Q3 6 3 -13Z',I)+ln('M-3 -11H3M-29 -11L-39 -12M29 -11L39 -12',3.2)+ln('M-24 -8l6 -1M8 -8l6 -1',2.4,'#fff'),
bone:()=>ch('M-42 -18C-44 -60 44 -60 42 -18Q0 -28 -42 -18Z','#f26f26')+ch('M-42 -18Q-6 -30 30 -24Q58 -20 66 -10Q40 -12 20 -14Q-10 -16 -42 -18Z','#f26f26')+ln('M0 -49V-26',2.2),
brinco:()=>`<circle cx="-42" cy="17" r="4.6" fill="none" stroke="${I}" stroke-width="2.8"/><circle cx="42" cy="17" r="4.6" fill="none" stroke="${I}" stroke-width="2.8"/>`,
sardas:()=>`<g fill="${I}">${[[-25,7],[-19,11],[-28,12],[-15,6],[25,7],[19,11],[28,12],[15,6]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="1.35"/>`).join('')}</g>`,
nariz:()=>`<circle cx="0" cy="6" r="9.5" fill="#f0353f" stroke="${I}" stroke-width="3.2"/>`+ln('M-4 2q2 -3 5 -2',2.2,'#fff'),
flor:()=>[0,1,2,3,4].map(i=>`<circle cx="${-34+Math.cos(i*1.257)*7}" cy="${-34+Math.sin(i*1.257)*7}" r="6" fill="#fff" stroke="${I}" stroke-width="2.4"/>`).join('')+`<circle cx="-34" cy="-34" r="4.6" fill="#ffc21a" stroke="${I}" stroke-width="2.4"/>`};
const cabeca=(q,p)=>{const[w,h,d]=CAB[q.cab||'redonda'],c=q.cor||'#241b19',t=traco(c),H=CABELO[q.cabelo||'careca'](c,t,q),sc=`scale(${w/40} ${h/44})`,ab=p.m==0?0:p.m==3?1:2,s=q.sob||3.4,ol=q.olho||'ponto',ac=q.ac||[];
const olho=e=>{const x=e*15,y=-5;if(p.m==2)return ln(`M${x-7} ${y+1}q7 -10 14 0`,3.4);
 if(p.m==3)return `<circle cx="${x}" cy="${y-1}" r="10.5" fill="#fff" stroke="${I}" stroke-width="3"/><circle cx="${x}" cy="${y-1}" r="2.6" fill="${I}"/>`+(ol=='cilios'?ln(`M${x+e*9} ${y-7}l${e*5} -4M${x+e*5} ${y-11}l${e*3} -5`,2.6):'');
 if(ol=='cilios')return `<ellipse cx="${x}" cy="${y}" rx="4.6" ry="6.4" fill="${I}"/><circle cx="${x+1.5}" cy="${y-2.4}" r="1.7" fill="#fff"/>`+ln(`M${x-e*5} ${y-5}Q${x+e*1} ${y-10.5} ${x+e*7} ${y-4}l${e*4} -3`,2.8);
 if(ol=='caido')return `<ellipse cx="${x}" cy="${y+.5}" rx="3.9" ry="5" fill="${I}"/><circle cx="${x+1.3}" cy="${y-1}" r="1.4" fill="#fff"/>`+ln(`M${x-7.5} ${y-3.5}Q${x} ${y-7.5} ${x+7.5} ${y-3.5}`,3);
 if(ol=='grande')return `<ellipse cx="${x}" cy="${y}" rx="8" ry="8" fill="#fff" stroke="${I}" stroke-width="2.4"/><circle cx="${x-e*1.5}" cy="${y+.5}" r="4" fill="${I}"/><circle cx="${x}" cy="${y-1.4}" r="1.3" fill="#fff"/>`+ln(`M${x-6} ${y+13}q6 3 12 0`,1.7);
 return ol=='riso'?`<ellipse cx="${x}" cy="${y}" rx="4" ry="5.6" fill="${I}"/><circle cx="${x+1.3}" cy="${y-2}" r="1.5" fill="#fff"/>`:`<ellipse cx="${x}" cy="${y}" rx="3" ry="5" fill="${I}"/>`};
const br=p.m==3||ab==2?-3:0,sb=e=>{const a=q.arco??3;return ln(`M${e*6} ${-19+br+(q.bravo?4:0)}Q${e*15} ${-21-a+br} ${e*25} ${-18+br}`,s)};
const labio=q.batom||'#7a1428',bw=!!(q.barba&&['cheia','cerrada','fechada'].includes(q.barba));
const boca=ab==0?(q.batom?ch('M-13 21Q-6 24 0 23.5Q6 24 13 21Q10 33 0 33Q-10 33 -13 21Z',q.batom,2.6)+`<path d="M-8.5 24.6Q0 26.6 8.5 24.6L7 27.4Q0 29 -7 27.4Z" fill="#fff"/>`:bw?ch('M-9 23Q0 32 9 23Z','#fff',2.6):ln('M-10 23q10 9 20 0',3.2)):ab==1?ch('M0 18C8 18 9 36 0 36C-9 36 -8 18 0 18Z',q.batom?q.batom:'#7a1428',3):ch('M-17 19Q0 23 17 19Q17 38 0 39Q-17 38 -17 19Z','#7a1428',3)+`<path d="M-13.5 21.5Q0 25 13.5 21.5L12.5 26Q0 28.5 -12.5 26Z" fill="#fff"/><path d="M-8 35Q0 28 8 35Q0 39 -8 35Z" fill="#ff7a6a"/>`+(q.batom?ln('M-13 38.5Q0 43 13 38.5M-15 17.5Q0 21.5 15 17.5',2.6,q.batom):'');
const orelha=e=>ch(`M${e*(w-2)} -8C${e*(w+10)} -14 ${e*(w+11)} 8 ${e*(w-3)} 10`,PAP,3.2);
return {b:`<g transform="${sc}">${H.b}</g>`,f:`${orelha(-1)}${orelha(1)}${ch(d,PAP,3.6)}<g transform="${sc}">${ab?`<g transform="translate(0 ${ab==2?2:1})">${BARBA[q.barba||'nenhuma'](q.cb||c,traco(q.cb||c),ab)}</g>`:BARBA[q.barba||'nenhuma'](q.cb||c,traco(q.cb||c),ab)}</g>${ac.includes('sardas')?ACES.sardas():''}${q.blush?`<ellipse cx="-24" cy="10" rx="7" ry="4.4" fill="#ff9d7a" opacity=".55"/><ellipse cx="24" cy="10" rx="7" ry="4.4" fill="#ff9d7a" opacity=".55"/>`:''}${boca}${ln(NARIZ[q.nariz||'arreb'],3)}${olho(-1)}${olho(1)}<g transform="${sc}">${H.f}</g>${sb(-1)}${sb(1)}<g transform="${sc}">${ac.filter(a=>a!='sardas'&&ACES[a]).map(a=>ACES[a]()).join('')}</g>${p.fone?ln(`M${-w-3} 0C${-w-6} ${-h-26} ${w+6} ${-h-26} ${w+3} 0`,8)+ln(`M${-w-3} 0C${-w-6} ${-h-26} ${w+6} ${-h-26} ${w+3} 0`,2.6,'#ffd23e'):''}`}};
const LOGO=`<g transform="translate(100 164) scale(1.02)"><path d="M-13 -9L0 -16V13L-13 20Z" fill="${I}"/>${ln('M0 -11H12V13H0',2.4)}<circle cx="6.5" cy="-2" r="2" fill="${I}"/>${ln('M-4 9Q4 12 9 5',2.6)}</g>`;
function R2(q,po,vb){const p=typeof po=='string'?PO[po]:po,[w,h]=CAB[q.cab||'redonda'],lg=q.lg||1,alt=q.alt||0,cy=86-alt,OM=22*lg,sh=[[100-OM,138-alt*.6],[100+OM,138-alt*.6]];
let H=p.h.map((a,j)=>p.ouv&&(p.ouv==2||j==1)?[100+(j?1:-1)*(w+7),cy+4]:[...a]);if(po=='idle')H=[[56-(lg-1)*40,190],[144+(lg-1)*40,190]];if(po=='bada')H=[[72,4],[128,4]];if(po=='ram')H=[[30,40],[170,40]];if(po=='susto')H=[[26,118],[174,118]];
if(p.aro)H=[[64,cy+2],[136,cy+2]];
const arm=j=>{const d=braco(...sh[j],H[j],j?1:-1,40),t=p.g&&p.g[j],m=t&&t!='punho',a=p.a?p.a[j]:0,L=230;
return `${ln(d,14)}${ln(d,7.4,PAP)}<path d="${d}" fill="none" stroke="${I}" stroke-width="20" pathLength="100" stroke-dasharray="37 200"/><path d="${d}" fill="none" stroke="${OR}" stroke-width="13.4" pathLength="100" stroke-dasharray="33.5 200"/><circle cx="${sh[j][0]}" cy="${sh[j][1]}" r="7.6" fill="${OR}"/>${q.tat?`<path d="${d}" fill="none" stroke="${I}" stroke-width="7" pathLength="100" stroke-dasharray="0 ${j?50:58} 2 3 2 4 5 200"/>`:''}${m?dedos(t,H[j],a,I,10,1.2)+dedos(t,H[j],a,PAP,4,1.2):''}<circle cx="${H[j][0]}" cy="${H[j][1]}" r="9" fill="${PAP}" stroke="${I}" stroke-width="3.4"/>${m?dedos(t,H[j],a,PAP,4,1.15):''}`};
const C=cabeca(q,p),arms=arm(0)+arm(1),al=p.front||p.alto,y0=128-alt*.6,B=34*lg,T=24*lg;
const corpo=p.belly?`M${100-T} ${y0}Q100 ${y0-6} ${100+T} ${y0}L${100+B+14} 166Q${100+B} 206 100 206Q${100-B} 206 ${100-B-14} 166Z`:`M${100-T} ${y0}Q100 ${y0-6} ${100+T} ${y0}L${100+B} 198Q100 205 ${100-B} 198Z`;
const tor=`translate(100 ${cy})`;
return wrap(p,`<g filter="url(#tre)">${p.giro?ln('M22 206A80 20 0 0 0 176 212M44 236A60 14 0 0 0 150 240',3.6):''}<g transform="${tor}">${C.b}</g>${ln('M88 196Q82 220 86 240M112 196Q118 220 114 240',15)}${ln('M88 196Q82 220 86 240M112 196Q118 220 114 240',8.4,q.calca||'#4a4458')}${ch('M91 236C76 235 62 241 61 250H92ZM109 236C124 235 138 241 139 250H108Z','#fff',3.2)}${al?'':arms}<path transform="translate(3.5 3)" d="${corpo}" fill="${OR}"/>${ln(corpo,3.6)}${LOGO}${al&&!p.ouv&&!p.alto?'':''}<g transform="${tor}">${C.f}</g>${al?arms:''}${p.aro?[-1,1].map(e=>{const x=100+e*18,y=cy-5,f=[-50,-22,6].map(g=>{const r=g*Math.PI/180;return `M${x+e*13*Math.cos(r)} ${y+13*Math.sin(r)}L${x+e*27*Math.cos(r)} ${y+27*Math.sin(r)}`}).join('');return ln(f,9)+ln(f,3.6,PAP)+`<circle cx="${x}" cy="${y}" r="13.5" fill="none" stroke="${I}" stroke-width="9"/><circle cx="${x}" cy="${y}" r="13.5" fill="none" stroke="${PAP}" stroke-width="3.6"/>`}).join(''):''}${p.vara?ln('M150 250V182Q150 168 162 168Q173 168 173 179',10)+ln('M150 250V182Q150 168 162 168Q173 168 173 179',4.4,'#c98a4b'):''}${p.disco?`<ellipse cx="34" cy="194" rx="32" ry="11" fill="${I}"/><ellipse cx="34" cy="194" rx="10" ry="3.6" fill="${OR}"/>`:''}</g>`,vb)}
// so a cabeca, para miniaturas
const mini=(q,m=0)=>{const C=cabeca(q,{m});return `<svg viewBox="-70 -84 140 160" style="display:block;width:100%;height:100%;overflow:visible"><g filter="url(#tre)">${C.b}${C.f}</g></svg>`};
const TIME=[
{n:'Michelle',cab:'suave',cabelo:'ondaslongas',cor:'#b5482c',olho:'cilios',nariz:'arreb',batom:'#d4263f',sob:3,arco:3,lg:.92,blush:1},
{n:'Arthur',cab:'quadrada',cabelo:'ondascurtas',cor:'#b08a58',barba:'cheia',cb:'#7a5233',olho:'riso',nariz:'reto',sob:4.4,arco:2},
{n:'Will',cab:'oval',cabelo:'repartido',cor:'#26201f',barba:'fechada',olho:'caido',nariz:'reto',sob:5.2,arco:1,alt:8,lg:.95},
{n:'Leo',cab:'quadrada',cabelo:'cachoscurtos',cor:'#2a211e',barba:'cerrada',olho:'caido',nariz:'bola',sob:5.4,arco:2,lg:1.02},
{n:'Júlia',blush:1,cab:'suave',cabelo:'coque',mecha:'#ef4b93',cor:'#74482e',olho:'cilios',nariz:'arreb',sob:3.2,arco:3,ac:['sardas','brinco'],lg:.88,tat:1},
{n:'Nohan',cab:'larga',cabelo:'cachosfranja',cor:'#2b201d',barba:'cavanhaque',olho:'grande',nariz:'bola',sob:7,arco:4,lg:1.14}];
