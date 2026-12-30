// Os seis professores, desenhados como no ImproClube Manager, todos com a camiseta laranja.
const OUT='#2a1630';
const PROFES=[
{n:'Michelle',skin:'#f7dcc8',hair:'onda',hc:'#93402a',bt:1},
{n:'Arthur',skin:'#f0c19c',hair:'ondacurta',hc:'#94744c',hb:'#6b4a2c',ba:3},
{n:'Will',skin:'#e6b48c',hair:'soltao',hc:'#1d1512',ba:4},
{n:'Leo',skin:'#f0c19c',hair:'cachudo',hc:'#33201c',ba:4},
{n:'Júlia',skin:'#f7dcc8',hair:'mecha',hc:'#7a4a2a',ju:1,st:'ju'},
{n:'Nohan',skin:'#f7cdb4',hair:'topete',hc:'#38241c',ba:6,bt:1,eb:1}];
// poses: 0 parado, 1 e 2 andando, 3 falando, 4 comemorando, 5 susto
const boneco=(g,q,pose,k=1)=>{ // q:{skin,hair,hc,col,ev}
g.save();g.scale(k,k);g.lineWidth=3;g.lineJoin=g.lineCap='round';g.strokeStyle=OUT;
const w=pose===1?1:pose===2?-1:0,up=pose===4,tk=pose===3,sh=pose===5;
const F=(c,f)=>{g.beginPath();f();g.fillStyle=c;g.fill();g.stroke()},L=(c,wd,f)=>{g.beginPath();f();g.strokeStyle=OUT;g.lineWidth=wd+5;g.stroke();g.strokeStyle=c;g.lineWidth=wd;g.stroke();g.strokeStyle=OUT;g.lineWidth=3};
const pa='#3c3350';
const H=q.hc;
// cabelo de trás
if(q.hair==='longo')F(H,()=>g.roundRect(31,38,66,66,[33,33,18,18]));if(q.hair==='cacho')for(const[x,y,r]of[[35,50,14],[93,50,14],[32,70,12],[96,70,12],[45,32,15],[83,32,15],[64,26,16]])F(H,()=>g.arc(x,y,r,0,7));if(q.hair==='black')F(H,()=>g.arc(64,48,41,0,7));if(q.hair==='coque')F(H,()=>g.arc(64,20,13,0,7));if(q.hair==='curto')F(H,()=>g.roundRect(32,36,64,42,[30,30,12,12]));
if(q.hair==='onda')F(H,()=>{g.moveTo(64,24);g.bezierCurveTo(34,22,30,44,29,58);g.quadraticCurveTo(22,66,28,73);g.quadraticCurveTo(21,82,28,88);g.quadraticCurveTo(25,99,37,98);g.quadraticCurveTo(44,104,50,96);g.lineTo(78,96);g.quadraticCurveTo(84,104,91,98);g.quadraticCurveTo(103,99,100,88);g.quadraticCurveTo(107,82,100,73);g.quadraticCurveTo(106,66,99,58);g.bezierCurveTo(98,44,94,22,64,24)});
if(q.hair==='mecha'){F(H,()=>g.arc(92,40,12,0,7));F(H,()=>{g.moveTo(34,50);g.quadraticCurveTo(26,74,36,92);g.quadraticCurveTo(48,96,52,86);g.lineTo(80,86);g.quadraticCurveTo(90,98,98,86);g.quadraticCurveTo(102,66,94,48)})}
if(q.hair==='cachudo')for(const[x,y,r]of[[34,54,7],[94,54,7],[34,45,10],[94,45,10],[40,34,11],[88,34,11],[52,27,11],[76,27,11],[64,25,11]])F(H,()=>g.arc(x,y,r,0,7));
if(q.hair==='risca')F(H,()=>{g.moveTo(64,26);g.bezierCurveTo(34,22,30,46,29,62);g.quadraticCurveTo(27,84,25,104);g.quadraticCurveTo(34,113,46,104);g.lineTo(82,104);g.quadraticCurveTo(94,113,103,104);g.quadraticCurveTo(101,84,99,62);g.bezierCurveTo(98,46,94,22,64,26)});
if(q.hair==='ondacurta')F(H,()=>{g.moveTo(32,66);g.bezierCurveTo(22,40,36,20,56,23);g.bezierCurveTo(76,14,104,26,97,66);g.closePath()});
if(q.hair==='preso'){F(H,()=>g.arc(37,30,11,0,7));F(H,()=>{g.moveTo(32,66);g.bezierCurveTo(24,16,104,16,96,66);g.closePath()})}
// Will: comprido, partido no meio, atrás das orelhas, cachos nas pontas
if(q.hair==='soltao')F(H,()=>{g.moveTo(64,26);g.bezierCurveTo(38,24,32,44,31,66);g.bezierCurveTo(24,74,30,80,24,88);g.bezierCurveTo(18,96,27,99,23,107);g.bezierCurveTo(22,118,36,120,40,111);g.bezierCurveTo(48,112,50,102,48,96);g.lineTo(80,96);g.bezierCurveTo(78,102,80,112,88,111);g.bezierCurveTo(92,120,106,118,105,107);g.bezierCurveTo(101,99,110,96,104,88);g.bezierCurveTo(98,80,104,74,97,66);g.bezierCurveTo(96,44,90,24,64,26)});
// Nohan: curto e volumoso, com a franja caindo para um lado
if(q.hair==='topete')F(H,()=>{g.moveTo(33,64);g.bezierCurveTo(24,52,28,40,34,36);g.bezierCurveTo(33,24,46,18,54,21);g.bezierCurveTo(62,9,78,10,84,18);g.bezierCurveTo(97,17,104,30,100,38);g.bezierCurveTo(107,48,102,60,95,64);g.closePath()});
// pernas
for(const s of[-1,1]){const x=64+s*9,dy=w*s>0?-7:0;L(pa,9,()=>{g.moveTo(x,124);g.lineTo(x+w*s*2,143+dy)});F('#fff',()=>g.ellipse(x+w*s*2+s*2,147+dy,8.5,5,0,0,7))}
// braços de trás e corpo
const tc='#f26f26',sl=tc;
const arm=(s)=>{const a=up?[64+s*20,96,64+s*36,74,64+s*33,52]:tk&&s>0?[84,98,103,96,106,76]:sh?[64+s*20,98,64+s*38,92,64+s*42,104]:[64+s*19,98,64+s*(29+w*s*2),108,64+s*(27+w*s*4),121];L(sl,9,()=>{g.moveTo(a[0],a[1]);g.quadraticCurveTo(a[2],a[3],a[4],a[5])});F(q.skin,()=>g.arc(a[4],a[5],6,0,7))};
arm(-1);arm(1);
F(tc,()=>g.roundRect(45,89,38,36,[12,12,8,8]));
g.save();g.beginPath();g.roundRect(46.5,90.5,35,33,[11,11,7,7]);g.clip();
g.save();g.translate(64,106);g.scale(1.18,1.18);g.translate(-64,-106);g.fillStyle=g.strokeStyle='#262020';g.beginPath();g.moveTo(56,101);g.lineTo(64.5,96);g.lineTo(64.5,109);g.lineTo(56,115);g.fill();g.lineWidth=1.3;g.strokeRect(64.5,100,7,14);g.beginPath();g.arc(68.4,105,1.5,0,7);g.fill();g.lineWidth=1.8;g.beginPath();g.arc(65,107,5,.5,2);g.stroke();g.restore();
g.restore();
// cabeça
for(const s of[-1,1])F(q.skin,()=>g.arc(64+s*30,64,6,0,7));F(q.skin,()=>g.ellipse(64,60,31,29,0,0,7));
g.fillStyle='#ff6a5c55';for(const s of[-1,1]){g.beginPath();g.ellipse(64+s*19,70,6,4,0,0,7);g.fill()}
if(q.ju){g.fillStyle='#b9694a';for(const[x,y]of[[46,67],[50,70],[44,72],[53,67],[75,67],[79,70],[83,67],[84,72],[62,66],[66,67]]){g.beginPath();g.arc(x,y,1.1,0,7);g.fill()}}
// franja
if(q.hair==='onda'){F(H,()=>{g.moveTo(33,66);g.bezierCurveTo(28,30,48,24,56,27);g.bezierCurveTo(50,40,46,48,40,54);g.quadraticCurveTo(39,62,33,66)});F(H,()=>{g.moveTo(54,28);g.bezierCurveTo(80,18,100,34,96,68);g.quadraticCurveTo(90,62,89,55);g.bezierCurveTo(76,52,62,42,54,28)})}
if(q.hair==='mecha'){F(H,()=>{g.moveTo(33,58);g.bezierCurveTo(32,24,94,20,95,56);g.bezierCurveTo(86,48,78,40,74,36);g.bezierCurveTo(60,48,44,46,33,58)});F('#c9246b',()=>{g.moveTo(68,33);g.bezierCurveTo(84,40,87,54,85,64);g.bezierCurveTo(82,75,92,79,86,93);g.bezierCurveTo(100,87,102,75,97,66);g.bezierCurveTo(100,46,90,31,68,33)});g.strokeStyle='#e0568f';g.lineWidth=2;g.beginPath();g.moveTo(60,35);g.quadraticCurveTo(50,38,42,47);g.stroke();g.strokeStyle=OUT;g.lineWidth=3}
if(q.hair==='risca')for(const s of[-1,1])F(H,()=>{g.moveTo(64,28);g.bezierCurveTo(64+s*22,24,64+s*35,40,64+s*32,66);g.quadraticCurveTo(64+s*27,60,64+s*26,52);g.bezierCurveTo(64+s*20,42,64+s*8,40,64,28)});
if(q.hair==='cachudo')for(const[x,y,r]of[[41,43,7],[51,39,8],[64,37,8],[77,39,8],[87,43,7]])F(H,()=>g.arc(x,y,r,0,7));
if(q.hair==='ondacurta')F(H,()=>{g.moveTo(33,64);g.bezierCurveTo(28,38,44,24,58,28);g.bezierCurveTo(80,18,102,34,95,64);g.quadraticCurveTo(91,58,90,50);g.quadraticCurveTo(84,52,80,44);g.quadraticCurveTo(73,50,67,42);g.quadraticCurveTo(58,49,52,42);g.quadraticCurveTo(46,52,39,50);g.quadraticCurveTo(38,58,33,64)});
if(q.hair==='preso'){F(H,()=>{g.moveTo(32.5,62);g.bezierCurveTo(26,20,102,20,95.5,62);g.bezierCurveTo(93,50,82,43,66,42.5);g.bezierCurveTo(50,43,37,50,32.5,62)});g.lineWidth=1.6;g.globalAlpha=.4;for(const x of[50,62,74]){g.beginPath();g.moveTo(x,36);g.quadraticCurveTo(x-8,32,x-14,33);g.stroke()}g.globalAlpha=1;g.lineWidth=3}
if(q.hair==='soltao'){for(const s of[-1,1])F(H,()=>{g.moveTo(64,28);g.bezierCurveTo(64+s*24,24,64+s*34,40,64+s*32,59);g.quadraticCurveTo(64+s*28,57,64+s*26,52);g.bezierCurveTo(64+s*21,43,64+s*8,43,64,36);g.lineTo(64,28)});
for(const s of[-1,1]){F(H,()=>{g.moveTo(64+s*34,70);g.bezierCurveTo(64+s*44,80,64+s*36,88,64+s*42,97);g.bezierCurveTo(64+s*45,107,64+s*36,113,64+s*30,107);g.bezierCurveTo(64+s*23,103,64+s*30,95,64+s*27,88);g.bezierCurveTo(64+s*25,80,64+s*32,78,64+s*34,70)});g.save();g.lineWidth=1.8;g.strokeStyle='#5b4438';g.beginPath();g.moveTo(64+s*36,80);g.quadraticCurveTo(64+s*30,90,64+s*37,97);g.quadraticCurveTo(64+s*38,103,64+s*32,103);g.stroke();g.restore()}}
if(q.hair==='topete'){F(H,()=>{g.moveTo(33,62);g.bezierCurveTo(28,44,34,34,44,30);g.bezierCurveTo(56,20,86,18,95,38);g.bezierCurveTo(104,48,99,58,95,64);g.bezierCurveTo(94,56,90,55,88,50);g.bezierCurveTo(86,57,78,56,78,49);g.bezierCurveTo(70,52,66,47,67,42);g.bezierCurveTo(56,47,46,44,42,48);g.quadraticCurveTo(38,54,33,62)});g.save();g.lineWidth=2.2;g.strokeStyle='#6b4a3a';for(const[x,y,d]of[[46,35,1],[60,29,1],[75,28,1],[86,37,1],[70,38,1]]){g.beginPath();g.arc(x,y,4.6,3.3,6.6);g.stroke()}g.restore()}
if(q.hair==='longo')F(H,()=>{g.moveTo(34,60);g.bezierCurveTo(32,26,96,26,94,60);g.bezierCurveTo(84,50,72,46,62,40);g.bezierCurveTo(56,50,44,54,34,60)});
if(q.hair==='cacho')for(const[x,y]of[[46,39],[58,35],[71,35],[83,39]])F(H,()=>g.arc(x,y,9,0,7));
if(q.hair==='black')F(H,()=>{g.moveTo(35,54);g.bezierCurveTo(38,28,90,28,93,54);g.bezierCurveTo(80,42,48,42,35,54)});
if(q.hair==='coque'||q.hair==='curto')F(H,()=>{g.moveTo(33,60);g.bezierCurveTo(32,24,96,24,95,60);g.bezierCurveTo(88,44,76,42,64,42);g.bezierCurveTo(52,42,40,44,33,60)});
if(q.hair==='espeto')F(H,()=>{g.moveTo(33,56);for(const[x,y]of[[30,38],[41,42],[42,24],[53,33],[62,18],[71,32],[84,23],[86,40],[98,38],[95,56]])g.lineTo(x,y);g.quadraticCurveTo(64,36,33,56)});
if(q.hair==='tigela')F(H,()=>{g.moveTo(32,64);g.bezierCurveTo(26,20,102,20,96,64);g.lineTo(90,54);g.lineTo(38,54);g.closePath()});
if(q.hair==='careca'){for(const s of[-1,1])F(H,()=>g.ellipse(64+s*30,54,5,10,0,0,7));g.beginPath();g.arc(52,42,6,3.4,5);g.strokeStyle='#fff9';g.stroke();g.strokeStyle=OUT}
if(q.hair==='raspado'){g.save();g.beginPath();g.ellipse(64,60,30,28,0,0,7);g.clip();g.globalAlpha=.75;g.fillStyle=H;g.beginPath();g.ellipse(64,32,34,17,0,0,7);g.fill();g.restore()}
if(q.ba===3)F(q.hb||H,()=>{g.moveTo(33.5,56);g.quadraticCurveTo(37,62,39,69);g.quadraticCurveTo(43,78,50,75);g.quadraticCurveTo(56,67,64,69.5);g.quadraticCurveTo(72,67,78,75);g.quadraticCurveTo(85,78,89,69);g.quadraticCurveTo(91,62,94.5,56);g.quadraticCurveTo(97,97,64,98);g.quadraticCurveTo(31,97,33.5,56)});if(q.ba===2)F(H,()=>g.roundRect(53,68,22,24,[8,8,11,11]));if(q.ba===1)F(H,()=>{g.moveTo(64,68);g.quadraticCurveTo(52,64,49,72);g.quadraticCurveTo(58,75,64,71);g.quadraticCurveTo(70,75,79,72);g.quadraticCurveTo(76,64,64,68)});
if(q.ba===6){F(H,()=>{g.moveTo(64,68.5);g.quadraticCurveTo(54,65,50,73);g.quadraticCurveTo(57,74,64,71.5);g.quadraticCurveTo(71,74,78,73);g.quadraticCurveTo(74,65,64,68.5)});F(H,()=>{g.moveTo(52,80);g.quadraticCurveTo(64,87,76,80);g.quadraticCurveTo(76,93,64,94);g.quadraticCurveTo(52,93,52,80)})}
if(q.ba===4||q.ba===5){const jaw=()=>{g.moveTo(33.5,62);g.quadraticCurveTo(35,91,64,91);g.quadraticCurveTo(93,91,94.5,62);g.quadraticCurveTo(90,80,76,82);g.quadraticCurveTo(64,85,52,82);g.quadraticCurveTo(38,80,33.5,62)};if(q.ba===4){F(H,jaw);L(H,1.5,()=>{g.moveTo(54,71.5);g.quadraticCurveTo(59,68,63,70);g.moveTo(65,70);g.quadraticCurveTo(69,68,74,71.5)})}else{g.save();g.globalAlpha=.55;g.beginPath();jaw();g.fillStyle=H;g.fill();g.restore();F(H,()=>{g.moveTo(64,68);g.quadraticCurveTo(54,65,51,74);g.quadraticCurveTo(58,73.5,64,71);g.quadraticCurveTo(70,73.5,77,74);g.quadraticCurveTo(74,65,64,68)});g.fillStyle=H;g.beginPath();g.ellipse(64,84.5,3.6,2.6,0,0,7);g.fill()}}
// olhos e boca
g.fillStyle=OUT;
if(sh){for(const s of[-1,1]){g.beginPath();for(let a=0;a<14;a+=.5)g.lineTo(64+s*12+Math.cos(a)*a*.5,61+Math.sin(a)*a*.5);g.stroke()}F('#7a1028',()=>g.ellipse(64,77,9,6,0,0,7))}
else{for(const s of[-1,1]){if(up){g.beginPath();g.arc(64+s*12,63,5,3.5,5.9);g.stroke()}else{g.beginPath();g.ellipse(64+s*12,61,3.8,5.2,0,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(64+s*12+1.3,59,1.5,0,7);g.fill();g.fillStyle=OUT}}
if(tk||up)F('#a3163a',()=>{g.moveTo(55,72);g.quadraticCurveTo(64,70,73,72);g.quadraticCurveTo(72,84,64,84);g.quadraticCurveTo(56,84,55,72)});else{if(q.bt){F('#c01838',()=>{g.moveTo(54,72);g.quadraticCurveTo(64,74,74,72);g.quadraticCurveTo(64,87,54,72)});g.fillStyle='#fff';g.beginPath();g.moveTo(57.5,74);g.quadraticCurveTo(64,75.6,70.5,74);g.quadraticCurveTo(64,79.5,57.5,74);g.fill()}else if(q.ba===5||q.ba===6){F('#fff',()=>{g.moveTo(56,75.5);g.quadraticCurveTo(64,84,72,75.5);g.closePath()})}else if(q.ba===2||q.ba===3){F('#fff',()=>{g.moveTo(57,75);g.quadraticCurveTo(64,83,71,75);g.closePath()})}else{g.beginPath();g.arc(64,q.ba===4?70.5:q.ba?72:69,7,.4,2.74);g.stroke()}}}
{if(q.oc)for(const s of[-1,1]){g.beginPath();q.oc===1?g.arc(64+s*12.5,61,9.5,0,7):g.roundRect(64+s*12.5-10,53,20,16,3);g.fillStyle='#ffffff30';g.fill();g.stroke()}if(q.oc){g.beginPath();g.moveTo(61,60);g.lineTo(67,60);g.stroke()}}
if(q.st==='wi'){g.lineWidth=3.4;g.beginPath();g.moveTo(45,53);g.quadraticCurveTo(52,50.5,58,54);g.moveTo(70,50);g.quadraticCurveTo(76,44.5,84,49.5);g.stroke();g.lineWidth=3}
if(q.eb){g.lineWidth=5;for(const s of[-1,1]){g.beginPath();g.moveTo(64+s*6,52.5);g.quadraticCurveTo(64+s*13,48,64+s*19,53);g.stroke()}g.lineWidth=3}
if(q.st==='ju')for(const s of[-1,1]){F('#ffc94a',()=>g.arc(64+s*31,72,2.2,0,7));F('#c9246b',()=>g.ellipse(64+s*31,79,2.6,4,0,0,7))}
// acessórios do personagem
g.restore()};
