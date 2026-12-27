// Original pixel scenes for the two projects. Run with Node to render SVG.
const fs=require('node:fs');
let buf,seed;
const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(n*seed/4294967296)};
const color=v=>v[0]==='$'?`url(#${v.slice(1)})`:'#'+v;
function r(x,y,w,h,c){buf+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${color(c)}"/>`}
function p(d,c){buf+=`<path fill="${color(c)}" d="${d}"/>`}
function g(o=''){buf+='<g '+o+'>'}
function close(){buf+='</g>'}
function glow(x,y,a,b,c,o=.65){buf+=`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="url(#${c})" opacity="${o}"/>`}
function light(x,y,s,c){r(x-s,y,2*s+1,1,c);r(x,y-s,1,2*s+1,c)}
function box(x,y,w,h,c){r(x,y+1,w,h-2,c);r(x+1,y,w-2,h,c)}
function stripe(x,y,n,c){for(let i=0;i<n;i++)r(x+i*3,y,1,1,c)}
function init(type) {
  seed=4077;
  buf=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 80" width="1024" height="320" shape-rendering="crispEdges">
<defs>
<linearGradient id="sky" x2="0" y2="1"><stop stop-color="#20203f"/><stop offset=".65" stop-color="#514986"/><stop offset="1" stop-color="#ac697b"/></linearGradient>
<linearGradient id="floor" x2="0" y2="1"><stop stop-color="#433855"/><stop offset="1" stop-color="#211f39"/></linearGradient>
<linearGradient id="glass" x2="0" y2="1"><stop stop-color="#ffa35a"/><stop offset=".62" stop-color="#ffd48b"/><stop offset="1" stop-color="#ff9c58"/></linearGradient>
<linearGradient id="screen" x2="0" y2="1"><stop stop-color="#2c2561"/><stop offset="1" stop-color="#182444"/></linearGradient>
${Object.entries({warm:'ff8049',sun:'ffd889',mint:'5affd0',violet:'9970ff',rose:'fd589c',blue:'65a1ff'}).map(([k,c])=>`<radialGradient id="${k}"><stop stop-color="#${c}"/><stop offset="1" stop-color="#${c}" stop-opacity="0"/></radialGradient>`).join('')}
</defs>`;
  r(0,0,256,80,'$sky');glow(168,49,110,63,type==='pizza'?'rose':'violet',.24);
  for(let i=0;i<95;i++)r(10+rand(245),rand(52),1,1,['584c89','514d88','786baf','a99cd5','625d9a'][rand(5)]);
  for(const [x,y] of [[57,15],[101,30],[220,8],[121,9],[82,23],[241,26],[167,7],[39,37],[187,19]])light(x,y,1,'ac98dd');
  g('opacity=".45"');for(let i=0;i<9;i++){let x=rand(250),y=14+rand(25);r(x,y,8+rand(28),1,'7162a7');r(x+6,y-1,10,1,'6860a0');} close();
  let mx=88;
  glow(mx+3,13,18,17,'sun',.18);
  p('M89 7h5v1h2v1h1v2h1v5h-1v1h-2v2h-6v-1h-2v-2h-1v-6h1V8h2Z','ffe7a9');
  p('M88 5h5v1h2v2h1v5h-1v2h-2v1h-5v-1h-2v-2h-1V8h1V6h2Z','2d2b52');
  for(let layer=0;layer<3;layer++){
    let x=0;
    while(x<256){
      const w=5+rand(12),y=26+layer*11+rand(17);
      const c=['423c72','2e2e57','212340'][layer],d=['544987','393561','2d2c53'][layer];
      r(x,y,w,76-y,c);r(x+w-3,y,3,76-y,d);r(x+1,y-2,w-4,2,c);
      if(rand(4)===0){r(x+3,y-8,1,8,c);r(x+3,y-8,1,1,'f58c86')}
      for(let a=x+1;a<x+w-3;a+=3)for(let b=y+2;b<69;b+=4)if(!rand(3))r(a,b,1+rand(2),2,[d,d,'7a6393','eb936c','8978c7','7561a3'][rand(6)]);
      x+=w;
    }
  }
  r(0,67,256,13,'$floor');r(0,68,256,1,'5b5068');r(0,73,256,1,'15192b');
  r(0,74,256,6,'171b2f');
  for(let i=0;i<85;i++)r(40+rand(215),69+rand(11),rand(8)+1,1,['332a48','3e3658','645277','232442','594259'][rand(5)]);
  for(let i=0;i<10;i++)r(33+i*25,78,12,1,'3a3451');
}
function write(name){fs.writeFileSync('assets/'+name+'.svg',buf+'</svg>\n')}
const chars={
  P:['11110','11001','11001','11110','11000','11000','11000'],
  I:['1111','0110','0110','0110','0110','0110','1111'],
  Z:['11111','00011','00110','01100','11000','11000','11111'],
  A:['01110','11011','11011','11111','11011','11011','11011'],
  C:['01111','11000','11000','11000','11000','11000','01111'],
  D:['11110','11011','11011','11011','11011','11011','11110'],
  E:['11111','11000','11000','11110','11000','11000','11111'],
  R:['11110','11001','11001','11110','11100','11010','11001']
};
function word(s,x,y,c) {
  for(const ch of s){
    const lines=chars[ch];
    let d='';
    lines.forEach((l,b)=>{for(const match of l.matchAll(/1+/g)){const a=match.index,w=match[0].length; d+=`M${x+a} ${y+b}h${w}v1h-${w}Z`}});
    p(d,c);
    x+=lines[0].length+2;
  }
}
function pole(x,y,flip=1){
  g(`transform="translate(${x} ${y}) scale(${flip} 1)"`);
  r(0,0,2,68-y,'141831');r(1,0,1,65-y,'474461');r(-1,64-y,4,5,'1a1a30');
  r(1,-1,9,2,'17192a');r(7,-2,5,2,'232440');r(6,0,7,1,'18172d');r(7,1,5,1,'ffdb8a');
  glow(9,4,13,14,'warm',.42);r(8,1,3,1,'ffffbc');
  p(`M7 2h5l7 ${64-y}h-20Z`,'$sun');close()
}
function bush(x,y){
  g(`transform="translate(${x} ${y})"`);
  box(-3,-4,9,5,'191c29');box(-2,-10,6,8,'182238');box(-1,-15,5,7,'14343f');
  r(-2,-11,2,4,'20504f');r(1,-12,2,7,'1e4149');r(-1,-14,2,5,'216354');r(0,-15,2,1,'448c72');
  r(-3,-9,1,3,'2a625a');r(2,-11,1,2,'377a63');r(4,-9,1,2,'31545b');
  r(-2,-5,7,1,'ca6a54');r(-2,-4,6,3,'813b40');r(-1,-4,2,3,'af5348');close();
}
function pizza(){
  init('pizza');
  pole(98,35);
  // Brick corner and a chimney.
  glow(177,45,70,43,'warm',.33);
  r(212,10,9,19,'231e32');r(213,11,5,11,'a24d4a');r(214,12,2,10,'c86753');
  r(211,9,11,3,'37273c');r(212,9,9,1,'b25e54');r(210,12,13,1,'251e30');
  r(217,5,1,2,'6e6177');r(218,4,5,1,'5c556d');r(221,2,6,1,'504a65');
  box(119,25,112,45,'151826');
  r(121,27,97,40,'a14c43');r(218,27,12,41,'61323d');
  for(let y=28;y<67;y+=3){
    for(let x=121+((y%2)*3);x<230;x+=6){
      r(x,y,5,2,x>=217?['713747','562e3c','7d3946'][rand(3)]:['aa5347','ab5144','80413f','b45a4b'][rand(4)]);
    }
  }
  // Cornice
  box(116,22,117,6,'251a2f');r(118,22,113,1,'f18b64');r(118,23,112,2,'b65a51');
  r(118,26,113,1,'6a303d');r(218,23,13,3,'914043');r(119,28,108,2,'522336');
  // Rooftop lettering
  r(148,18,4,6,'251b32');r(195,18,4,6,'251b32');
  box(140,6,67,18,'1b192a');box(141,7,65,16,'d64b4e');box(142,8,63,14,'ff995c');
  box(143,9,61,12,'8b2f3e');r(144,10,59,10,'562231');
  glow(176,14,46,13,'warm',.45);
  word('PIZZA',161,12,'bb5141');word('PIZZA',161,11,'ffe598');
  // Slice of pizza on the sign.
  p('M146 11h3v-1h5v1h3v2h-1v2h-1v2h-1v2h-1v2h-2v-2h-1v-2h-1v-2h-1v-2h-2Z','ffe6a3');
  r(146,11,10,2,'ffa455');r(148,10,6,1,'ffd46e');r(150,13,2,2,'da4b3c');r(153,15,2,1,'cd3e37');r(151,17,1,1,'f28045');
  light(199,14,1,'ffbd72');
  for(const x of [126,134,213,223]){r(x,28,3,3,'4d2e3b');r(x,28,2,2,'f9a56c');}
  // Bright windows, panes, oven and hanging lights
  for(const [x,w] of [[124,23],[150,33],[186,18],[207,9]]){
    r(x-1,39,w+2,29,'33202e');r(x,41,w,24,'6f3231');r(x+1,42,w-2,20,'$glass');
    r(x+1,61,w-2,3,'db6b3b');r(x+1,63,w-2,2,'824040');
    r(x+2,45,w-4,1,'ffed9c');r(x+1,42,1,20,'eb8051');
  }
  for(let x of [129,140,155,177,192,211]){
    r(x,41,1,6,'8c4036');r(x-1,46,3,1,'ac4937');r(x-2,47,5,2,'983830');
    r(x-1,49,3,1,'fff2ba');glow(x,50,7,7,'sun',.9);
  }
  box(160,49,13,10,'c8613b');box(162,50,9,8,'75333a');box(163,52,7,6,'412234');
  r(164,55,5,2,'ff7245');r(166,53,1,3,'ffd559');r(168,54,1,3,'ffb841');
  for(let x of [126,139,151,177,210]){r(x,56,4,3,'da7446');r(x+1,55,2,1,'873842');r(x+1,56,2,1,'fff4b2')}
  for(const [x,w] of [[124,23],[150,33],[207,9]]){
    r(x,58,w,1,'ffd577');r(x,59,w,1,'9d4434');r(x,60,w,2,'e77237');
    r(x-1,64,w+2,2,'502235');r(x-1,63,w+2,1,'f79d5a');
  }
  r(186,44,18,2,'632937');r(188,59,14,7,'7a3335');r(191,61,8,3,'a84940');r(200,55,2,1,'fff8ba');
  r(185,67,20,1,'ffbc7a');r(184,68,22,2,'703e47');r(183,70,24,1,'231c2d');
  for(const x of [135,158,174]){r(x,40,2,24,'733031');r(x,42,1,20,'b15338')}
  r(220,44,8,15,'382136');r(221,45,6,13,'ff9851');r(223,45,1,13,'763536');r(221,52,6,1,'813636');
  // Alternating canvas awning
  r(119,39,101,5,'672d37');
  for(let i=0;i<14;i++){
    let x=120+7*i, c=i%2?'fff0c7':'f05447',shade=i%2?'efb78c':'b3313c';
    for(let j=0;j<9;j++){let shift=Math.floor((8-j)/3);r(x+shift,31+j,7,1,j<3?shade:c)}
    r(x,40,7,2,shade);r(x+1,42,5,1,shade);r(x,39,7,1,c);
  }
  r(121,30,100,1,'4b2732');r(217,39,4,3,'862e38');
  for(const x of [123,138,152,166,180,194,208]){r(x,42,1,1,'fffcad');glow(x,43,5,4,'sun',.68)}
  // Pavement, stools and chalkboard.
  glow(164,69,50,5,'warm',.36);glow(195,70,19,4,'sun',.34);
  for(let i=0;i<24;i++)r(129+rand(81),71+rand(8),2+rand(6),1,['8b4951','ca735d','573c52','684352'][rand(4)]);
  for(const x of [153,166,178]){r(x,64,1,6,'341c31');r(x-2,69,5,1,'2a192b');r(x-3,63,7,2,'892e37');r(x-3,63,6,1,'ec6346')}
  p('M132 58h11v3h1v4h1v5h-1v2h-2v-4h-10v3h-3v-5h1v-4h2Z','251e2c');
  r(132,58,11,11,'e28a55');r(133,59,9,9,'34303c');
  r(135,61,5,1,'ffe5aa');r(134,63,4,1,'e08760');r(134,65,6,1,'f2c788');
  r(131,68,2,3,'bd604c');r(142,68,2,3,'bb664d');
  bush(119,71);bush(210,71);bush(229,72);pole(245,32,-1);
  for(const [x,y] of [[108,22],[235,13],[75,48],[132,14]])light(x,y,2,'ffe49f');
  write('pizza');
}
function arcade(){
  init('arcade');
  pole(93,35);glow(174,45,76,46,'violet',.36);
  // Neon trim around the arcade.
  box(113,24,117,46,'19162f');
  r(115,25,100,43,'382e62');r(215,26,14,42,'28254f');
  for(let y=27;y<=64;y+=3){r(116,y,98,1,'4e3c76');r(216,y,12,1,'332d60')}
  for(const x of [110,115,120,200,207,212,222]){
    const h=rand(10)+3;
    r(x,24-h,2,h,'1d193b');r(x,24-h,1,2,'ff86c1')
  }
  box(109,22,123,9,'15162b');r(111,23,119,1,'a386ff');r(110,24,121,1,'5d47ac');
  r(111,27,119,2,'f2449d');r(111,27,119,1,'ff9be7');
  r(110,31,122,1,'8941ad');r(115,32,113,4,'251e49');
  box(136,6,72,20,'231940');box(137,7,70,18,'9135a6');box(138,8,68,16,'ff6dc1');
  box(139,9,66,14,'402263');r(141,10,62,12,'271850');
  glow(171,13,55,16,'rose',.36);
  word('ARCADE',157,14,'a553b0');word('ARCADE',157,12,'96ffef');
  r(147,15,2,5,'ffe8ed');box(145,11,6,6,'ff4283');r(146,12,2,2,'ffb59c');
  r(142,20,12,1,'82baff');r(143,19,10,1,'ffe6ab');r(151,18,2,1,'78ffde');
  light(200,15,1,'ffc784');
  for(const x of [115,145,174,195,214,226]){
    r(x,33,3,33,'261e47');r(x+1,34,1,31,'ab56ce');r(x+1,34,1,14,'fc8dcc');
    glow(x,38,6,15,'rose',.38);
  }
  for(const [x,w] of [[119,25],[149,24],[178,16],[199,14],[218,7]]){
    r(x-1,34,w+2,32,'171632');r(x,35,w,29,'$screen');
    r(x,35,w,2,'7457ef');r(x,35,w,1,'91adef');r(x,38,w,1,'673587');
    r(x,62,w,1,'803ec7');r(x+2,40,1,20,'302761');r(x+1,65,w-2,1,'7559bb');
    glow(x+w/2,37,w,7,'blue',.5);
  }
  // Cabinets with distinct screens, controls and marquees.
  for(const [x,c,s] of [[120,'ff67af','733d83'],[133,'74fff0','34658a'],[150,'ffc559','974363'],[162,'a395ff','634791'],[200,'63ffcf','266777']]){
    g(`transform="translate(${x} 41)"`);
    box(0,0,10,23,'191535');r(1,1,9,21,s);r(1,1,8,3,c);r(3,2,4,1,'f7faff');
    r(1,5,8,7,'181c3e');r(2,6,6,5,'392664');r(2,6,3,1,c);r(3,9,3,1,c);
    r(1,13,9,1,c);r(2,12,1,1,'ff788d');r(6,12,2,1,'ffdbc3');
    r(1,15,8,7,'2d2254');r(3,16,3,2,s);r(4,16,1,1,c);r(2,21,6,1,s);
    glow(5,6,9,10,c==='74fff0'?'mint':'violet',.32);close();
  }
  r(179,42,14,22,'3e3378');r(180,43,12,18,'$screen');r(185,43,2,21,'806dc5');
  r(183,53,1,4,'bfa6ff');r(188,53,1,4,'bfa6ff');
  r(178,65,16,1,'79fdff');r(177,66,18,2,'462c80');r(175,68,22,1,'926cee');
  r(217,44,9,13,'251b43');r(218,45,7,11,'713879');r(219,46,5,9,'26204c');
  light(221,50,2,'fd7db1');light(186,39,2,'ffdb86');
  glow(175,69,55,6,'violet',.55);glow(184,69,14,5,'mint',.35);
  for(let i=0;i<28;i++)r(120+rand(103),71+rand(8),2+rand(6),1,['7758c0','5087b2','b052a4','654d85'][rand(4)]);
  // Illuminated street sign.
  box(107,42,9,20,'292246');r(108,43,7,18,'ac5399');r(109,44,5,16,'241943');
  for(let i=0;i<3;i++)p(`M110 ${46+5*i}h1v1h1v1h-1v1h-1v-1h1v-1h-1Z`,'8df7dd');
  bush(116,71);bush(197,71);bush(230,71);pole(245,33,-1);
  for(const [x,y] of [[102,20],[234,12],[73,42],[131,14]])light(x,y,2,'aad7ff');
  write('arcade');
}
pizza();
arcade();
