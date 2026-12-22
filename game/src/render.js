// render.js — the whole workshop is vector-drawn in code. No image assets.
import { HOTSPOTS, WALL_CLOCKS, ITEMS, CLUES, MELODY } from './data.js';

export const W = 1280, H = 720;
const GOLD='#d9a441', CREAM='#f3e5c3', INK='#241722';

export function fmtTime(sec){
  sec=Math.max(0,Math.ceil(sec));
  return String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0');
}
export function layoutButtons(s){
  const b=[];
  if(s.mode==='title'){
    b.push({id:'start',x:470,y:470,w:340,h:54,label:'▶  START — 60:00 on the clock'});
    b.push({id:'startRelaxed',x:470,y:536,w:340,h:44,label:'Relaxed mode (no timer)'});
    return b;
  }
  if(s.mode==='escape'||s.mode==='timeout'){
    b.push({id:'restart',x:500,y:560,w:280,h:50,label:'↻  Play again'});
    return b;
  }
  // HUD buttons
  b.push({id:'hint',x:1010,y:10,w:78,h:36,label:'💡 Hint'});
  b.push({id:'journal',x:1096,y:10,w:86,h:36,label:'📖 Journal'});
  b.push({id:'relaxed',x:1190,y:10,w:80,h:36,label:s.relaxed?'⏱ Timer':'🌙 Relaxed'});
  // inventory slots
  s.inventory.forEach((id,i)=>{
    b.push({id:'inv:'+id,x:470+i*66,y:632,w:60,h:74,label:ITEMS[id].name});
  });
  if(s.modal){
    b.push({id:'closeModal',x:930,y:96,w:44,h:40,label:'✕'});
    if(s.modal==='clock1'){
      b.push({id:'dh-',x:430,y:430,w:64,h:44,label:'Hour −'});
      b.push({id:'dh+',x:506,y:430,w:64,h:44,label:'Hour +'});
      b.push({id:'dm-1',x:610,y:430,w:64,h:44,label:'Min −1'});
      b.push({id:'dm+1',x:686,y:430,w:64,h:44,label:'Min +1'});
      b.push({id:'dm+10',x:762,y:430,w:64,h:44,label:'Min +10'});
      b.push({id:'tryDrawer',x:500,y:492,w:280,h:52,label:'🔓 Try the drawer'});
    }
    if(s.modal==='music'){
      if(!s.gearInstalled) b.push({id:'fitGear',x:400,y:470,w:200,h:48,label:'⚙ Fit the loose gear'});
      b.push({id:'crank',x:620,y:470,w:200,h:48,label:'🎵 Crank the melody'});
      for(let i=1;i<=5;i++) b.push({id:'piano'+i,x:430+(i-1)*86,y:340,w:76,h:110,label:String(i)});
    }
    if(s.modal==='clocks3'){
      for(let i=0;i<3;i++){
        const x=380+i*190;
        b.push({id:'hang'+i+'h',x:x,y:420,w:80,h:40,label:'Hour +1'});
        b.push({id:'hang'+i+'m10',x:x+86,y:420,w:80,h:40,label:'Min +10'});
        b.push({id:'hang'+i+'m1',x:x+43,y:466,w:80,h:36,label:'Min +1'});
      }
      b.push({id:'ring',x:500,y:522,w:280,h:50,label:'🔔 Ring all three together'});
    }
  }
  return b;
}

function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
function wrap(c,text,x,y,maxW,lh,maxLines=6){
  const words=String(text).split(' ');let line='',n=0;
  for(const wd of words){
    const test=line?line+' '+wd:wd;
    if(c.measureText(test).width>maxW&&line){c.fillText(line,x,y+n*lh);line=wd;n++;if(n>=maxLines)return;}
    else line=test;
  }
  if(line&&n<maxLines)c.fillText(line,x,y+n*lh);
}
export function drawClockFace(c,x,y,r,hour,minute,face='#f3e5c3',rim='#8a5a2b'){
  c.save();
  c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.arc(x+3,y+4,r,0,7);c.fill();
  c.fillStyle=rim;c.beginPath();c.arc(x,y,r,0,7);c.fill();
  c.fillStyle=face;c.beginPath();c.arc(x,y,r*0.86,0,7);c.fill();
  c.strokeStyle='#5b4326';c.lineWidth=Math.max(1,r*0.03);
  for(let i=0;i<12;i++){const a=i*Math.PI/6;
    c.beginPath();c.moveTo(x+Math.sin(a)*r*0.72,y-Math.cos(a)*r*0.72);
    c.lineTo(x+Math.sin(a)*r*0.82,y-Math.cos(a)*r*0.82);c.stroke();}
  const ha=((hour%12)+minute/60)*Math.PI/6, ma=minute*Math.PI/30;
  c.strokeStyle=INK;c.lineCap='round';
  c.lineWidth=Math.max(2,r*0.09);c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.sin(ha)*r*0.48,y-Math.cos(ha)*r*0.48);c.stroke();
  c.lineWidth=Math.max(1.5,r*0.055);c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.sin(ma)*r*0.7,y-Math.cos(ma)*r*0.7);c.stroke();
  c.fillStyle=GOLD;c.beginPath();c.arc(x,y,Math.max(2,r*0.08),0,7);c.fill();
  c.restore();
}
function drawGear(c,x,y,r,rot,color='#c9973f'){
  c.save();c.translate(x,y);c.rotate(rot);c.fillStyle=color;
  for(let i=0;i<8;i++){c.rotate(Math.PI/4);c.fillRect(-r*0.16,-r*1.12,r*0.32,r*0.42);}
  c.beginPath();c.arc(0,0,r*0.82,0,7);c.fill();
  c.fillStyle='#3a2a1c';c.beginPath();c.arc(0,0,r*0.34,0,7);c.fill();
  c.restore();
}
function drawKeyIcon(c,x,y,s,color){
  c.save();c.strokeStyle=color;c.lineWidth=4*s;c.lineCap='round';
  c.beginPath();c.arc(x-12*s,y,9*s,0,7);c.stroke();
  c.beginPath();c.moveTo(x-3*s,y);c.lineTo(x+20*s,y);c.stroke();
  c.beginPath();c.moveTo(x+12*s,y);c.lineTo(x+12*s,y+9*s);c.moveTo(x+20*s,y);c.lineTo(x+20*s,y+12*s);c.stroke();
  c.restore();
}
function drawItemIcon(c,id,x,y){
  const it=ITEMS[id]; if(!it)return;
  c.save();c.translate(x,y);
  if(it.icon==='key')drawKeyIcon(c,0,0,1,it.color);
  else if(it.icon==='gear')drawGear(c,0,0,17,0.4,it.color);
  else if(it.icon==='lens'){
    c.strokeStyle=it.color;c.lineWidth=4;c.beginPath();c.arc(-4,-4,14,0,7);c.stroke();
    c.fillStyle='rgba(159,216,232,.25)';c.beginPath();c.arc(-4,-4,13,0,7);c.fill();
    c.strokeStyle='#8a5a2b';c.lineWidth=6;c.beginPath();c.moveTo(6,7);c.lineTo(18,19);c.stroke();
  }else if(it.icon==='spoon'){
    c.strokeStyle=it.color;c.lineWidth=4;c.beginPath();c.moveTo(-14,12);c.lineTo(6,-6);c.stroke();
    c.fillStyle=it.color;c.beginPath();c.ellipse(12,-11,9,6,-0.7,0,7);c.fill();
  }else if(it.icon==='string'){
    c.strokeStyle=it.color;c.lineWidth=3;c.beginPath();c.arc(0,0,15,0,7);c.stroke();
    c.beginPath();c.arc(0,0,9,0.4,5.6);c.stroke();c.beginPath();c.moveTo(10,11);c.quadraticCurveTo(22,16,18,24);c.stroke();
  }else if(it.icon==='magnet'){
    c.strokeStyle=it.color;c.lineWidth=9;c.beginPath();c.arc(0,-2,13,Math.PI,0);c.stroke();
    c.strokeStyle='#e8e8e8';c.lineWidth=9;
    c.beginPath();c.moveTo(-13,-2);c.lineTo(-13,10);c.moveTo(13,-2);c.lineTo(13,10);c.stroke();
    if(id==='magnetString'){c.strokeStyle='#d8c9a3';c.lineWidth=2;c.beginPath();c.moveTo(0,-15);c.lineTo(0,-26);c.stroke();}
  }else if(it.icon==='candle'){
    c.fillStyle=it.color;c.fillRect(-7,-6,14,24);
    c.fillStyle='#ffb347';c.beginPath();c.ellipse(0,-14,5,9,0,0,7);c.fill();
  }else if(it.icon==='oil'){
    c.fillStyle=it.color;c.fillRect(-11,-4,22,22);c.beginPath();c.moveTo(-4,-4);c.lineTo(14,-20);c.lineTo(17,-16);c.lineTo(4,-2);c.fill();
  }else if(it.icon==='watch'){
    drawClockFace(c,0,2,16,11,47,'#fff6da',it.color);
    c.strokeStyle=it.color;c.lineWidth=3;c.beginPath();c.arc(0,-18,5,0,7);c.stroke();
  }
  c.restore();
}

function drawRoom(c,s){
  // wall
  const g=c.createLinearGradient(0,56,0,620);
  g.addColorStop(0,'#3b2440');g.addColorStop(0.55,'#4a2c3a');g.addColorStop(1,'#2c1a26');
  c.fillStyle=g;c.fillRect(0,56,W,564);
  c.strokeStyle='rgba(0,0,0,.22)';c.lineWidth=2;
  for(let x=40;x<W;x+=80){c.beginPath();c.moveTo(x,56);c.lineTo(x,470);c.stroke();}
  c.fillStyle='#241722';c.fillRect(0,462,W,10);
  // floor
  const fg=c.createLinearGradient(0,472,0,620);
  fg.addColorStop(0,'#5a3a26');fg.addColorStop(1,'#33200f');
  c.fillStyle=fg;c.fillRect(0,472,W,148);
  c.strokeStyle='rgba(0,0,0,.35)';
  for(let i=0;i<9;i++){c.beginPath();c.moveTo(0,486+i*16);c.lineTo(W,486+i*16);c.stroke();}
  for(let x=0;x<W;x+=110){c.beginPath();c.moveTo(x,472);c.lineTo(x-40,620);c.stroke();}
  // rug
  c.fillStyle='#6e2438';rr(c,470,548,300,52,10);c.fill();
  c.strokeStyle=GOLD;c.lineWidth=2;rr(c,482,556,276,36,8);c.stroke();
  // window with dawn
  c.fillStyle='#1c2b4a';c.fillRect(36,300,104,150);
  const wg=c.createLinearGradient(0,300,0,450);wg.addColorStop(0,'#2b3f6e');wg.addColorStop(1,'#e8975a');
  c.fillStyle=wg;c.fillRect(42,306,92,138);
  c.fillStyle='#f7e8b0';c.beginPath();c.arc(112,336,13,0,7);c.fill();
  c.fillStyle='#141c30';c.fillRect(42,404,92,40);
  c.strokeStyle='#120d16';c.lineWidth=6;c.strokeRect(36,300,104,150);
  c.lineWidth=4;c.beginPath();c.moveTo(88,300);c.lineTo(88,450);c.moveTo(36,375);c.lineTo(140,375);c.stroke();
  // 14 lying wall clocks
  for(const wc of WALL_CLOCKS) drawClockFace(c,wc.x,wc.y,wc.r,wc.hour,wc.minute,'#efe0bd','#6e4520');
  // great stopped clock 11:47
  c.fillStyle='#4a2f18';rr(c,600,86,102,150,12);c.fill();
  drawClockFace(c,651,147,52,11,47,'#fff3d0','#a8742c');
  c.fillStyle=GOLD;c.font='bold 13px Georgia,serif';c.textAlign='center';
  c.fillText('11:47',651,92);
  c.strokeStyle=GOLD;c.lineWidth=3;c.beginPath();c.moveTo(651,200);c.lineTo(651,222);c.stroke();
  c.fillStyle=GOLD;c.beginPath();c.arc(651,228,8,0,7);c.fill();
  // wall gears
  drawGear(c,752,150,34,s.t*0.25);drawGear(c,806,132,24,-s.t*0.36,'#b07f33');drawGear(c,792,182,19,s.t*0.5,'#8f6527');
  // portrait
  c.fillStyle='#2a1c2e';c.fillRect(852,104,76,96);
  c.strokeStyle=GOLD;c.lineWidth=4;c.strokeRect(852,104,76,96);
  c.fillStyle='#d9b48f';c.beginPath();c.arc(890,140,17,0,7);c.fill();
  c.fillStyle='#3a3a44';c.beginPath();c.arc(890,132,18,Math.PI,0);c.fill();
  c.fillStyle='#22222c';c.fillRect(866,158,48,38);
  c.fillStyle=CREAM;c.font='11px Georgia,serif';c.fillText('ELIAS VANE',890,214);
  // painting
  c.fillStyle='#274b63';c.fillRect(170,300,96,76);
  c.fillStyle='#e8975a';c.beginPath();c.arc(238,330,14,0,7);c.fill();
  c.fillStyle='#17344a';c.fillRect(170,348,96,28);
  c.strokeStyle='#a8742c';c.lineWidth=5;c.strokeRect(170,300,96,76);
  // bookshelf + ledger
  c.fillStyle='#3c2617';c.fillRect(150,392,120,150);
  const bookCols=['#7a2e35','#2e5a6e','#6e5a1e','#3f6e3a','#5a2e6e','#8a4a22'];
  for(let shelf=0;shelf<3;shelf++){
    for(let i=0;i<7;i++){c.fillStyle=bookCols[(i+shelf*2)%6];c.fillRect(158+i*15,402+shelf*46,11,36);}
    c.fillStyle='#241408';c.fillRect(150,440+shelf*46,120,6);
  }
  c.fillStyle='#f3e5c3';c.fillRect(198,418,40,38);c.fillStyle=INK;c.font='bold 8px Georgia,serif';c.fillText('LEDGER',218,440);
  // vase, basket, coat, boots
  c.fillStyle='#3f6e7a';c.beginPath();c.moveTo(302,464);c.quadraticCurveTo(288,430,300,408);c.lineTo(326,408);c.quadraticCurveTo(338,430,324,464);c.closePath();c.fill();
  c.fillStyle='#2c4f58';c.fillRect(300,398,26,12);
  c.fillStyle='#8a6238';c.beginPath();c.moveTo(292,534);c.lineTo(350,534);c.lineTo(342,492);c.lineTo(300,492);c.closePath();c.fill();
  c.strokeStyle='rgba(0,0,0,.3)';for(let i=0;i<4;i++){c.beginPath();c.moveTo(296,500+i*9);c.lineTo(346,500+i*9);c.stroke();}
  if(!s.taken.string)drawItemIcon(c,'string',321,502);
  c.fillStyle='#2e3448';c.beginPath();c.moveTo(378,300);c.lineTo(404,318);c.lineTo(400,420);c.lineTo(356,420);c.lineTo(352,318);c.closePath();c.fill();
  c.fillStyle='#232838';c.fillRect(370,318,16,102);
  c.fillStyle='#1c1410';c.fillRect(352,522,34,20);c.fillRect(382,522,34,20);
  c.fillRect(352,500,16,26);c.fillRect(382,500,16,26);
  // sheet music
  c.fillStyle='#f7edd2';c.fillRect(694,238,96,64);
  c.strokeStyle='#999';c.lineWidth=1;
  for(let i=0;i<5;i++){c.beginPath();c.moveTo(700,252+i*9);c.lineTo(784,252+i*9);c.stroke();}
  c.fillStyle=INK;c.font='bold 17px Georgia,serif';
  MELODY.forEach((n,i)=>{c.fillText(String(n),708+i*17,278);c.beginPath();c.arc(712+i*17,262-(n-1)*3,4,0,7);c.fill();});
  c.font='10px Georgia,serif';c.fillText('the safe melody',742,296);
  // magnet shelf
  c.fillStyle='#3c2617';c.fillRect(686,332,62,8);
  if(!s.taken.magnet)drawItemIcon(c,'magnet',717,316);
  // desk
  c.fillStyle='#5a3a20';c.fillRect(420,462,250,16);
  c.fillStyle='#46301c';c.fillRect(432,478,226,62);
  c.fillStyle=s.locks[0]?'#6e4c28':'#54381e';c.fillRect(452,492,150,42);
  c.strokeStyle='#2c1c0e';c.lineWidth=3;c.strokeRect(452,492,150,42);
  c.fillStyle=GOLD;c.beginPath();c.arc(527,513,6,0,7);c.fill();
  if(s.locks[0]){c.fillStyle='#1c1208';c.fillRect(452,492,150,12);}
  c.fillStyle='#33200f';c.fillRect(428,540,18,34);c.fillRect(644,540,18,34);
  // note, spoon, oil, candle on desk
  c.fillStyle='#f7edd2';c.save();c.translate(484,450);c.rotate(-0.06);c.fillRect(-32,-20,64,42);
  c.fillStyle=INK;c.font='italic 10px Georgia,serif';c.fillText('time stopped',0,-4);c.fillText('when I left…',0,10);c.restore();
  if(!s.taken.spoon)drawItemIcon(c,'spoon',554,463);
  if(!s.taken.oilCan)drawItemIcon(c,'oilCan',606,452);
  if(!s.taken.candle)drawItemIcon(c,'candle',647,458);
  // desk clock (lock 1)
  c.fillStyle='#4a2f18';rr(c,430,330,104,92,14);c.fill();
  c.strokeStyle=s.locks[0]?'#7fe08a':GOLD;c.lineWidth=3;rr(c,430,330,104,92,14);c.stroke();
  drawClockFace(c,482,374,36,s.deskHour,s.deskMin,'#fff3d0','#a8742c');
  c.fillStyle=CREAM;c.font='bold 12px Georgia,serif';
  c.fillText('LOCK 1 · '+String(s.deskHour).padStart(2,'0')+':'+String(s.deskMin).padStart(2,'0'),482,418);
  // lamp + glow
  const flick=0.9+Math.sin(s.t*7)*0.05+Math.sin(s.t*13)*0.03;
  const lg=c.createRadialGradient(765,420,10,765,420,240*flick);
  lg.addColorStop(0,'rgba(255,190,90,.34)');lg.addColorStop(1,'rgba(255,190,90,0)');
  c.fillStyle=lg;c.fillRect(500,180,540,440);
  c.fillStyle='#2c2c34';c.fillRect(758,448,16,14);c.fillRect(762,420,8,30);
  c.fillStyle='#ffca7a';c.beginPath();c.ellipse(766,408,11,17,0,0,7);c.fill();
  c.strokeStyle='rgba(255,220,160,.7)';c.lineWidth=2;c.beginPath();c.ellipse(766,410,15,22,0,0,7);c.stroke();
  // music cabinet (lock 2)
  c.fillStyle='#402a44';rr(c,800,286,150,230,10);c.fill();
  c.strokeStyle=s.locks[1]?'#7fe08a':GOLD;c.lineWidth=3;rr(c,800,286,150,230,10);c.stroke();
  c.fillStyle='#2c1c30';c.fillRect(814,300,122,86);
  drawClockFace(c,875,343,30,12,0,'#e8dcc0','#8a5a2b');
  c.fillStyle=CREAM;c.font='bold 12px Georgia,serif';c.fillText('LOCK 2 · MUSIC SAFE',875,398);
  // mini piano keys on cabinet
  for(let i=0;i<5;i++){
    const flash=s.melodyFlash&&s.melodyFlash.note===i+1&&s.t<s.melodyFlash.until;
    c.fillStyle=flash?'#ffd75e':(s.pianoProgress>i?'#a8d8a8':'#f7f2e2');
    c.fillRect(818+i*24,408,21,52);
    c.strokeStyle='#555';c.lineWidth=1;c.strokeRect(818+i*24,408,21,52);
    c.fillStyle=INK;c.font='bold 12px Georgia,serif';c.fillText(String(i+1),828+i*24,452);
  }
  if(!s.panelOpen){c.fillStyle='rgba(20,12,24,.72)';c.fillRect(810,396,130,112);
    drawKeyIcon(c,875,446,1.1,GOLD);c.fillStyle=CREAM;c.font='12px Georgia,serif';c.fillText('brass-locked panel',875,486);}
  else if(!s.gearInstalled){c.fillStyle=CREAM;c.font='12px Georgia,serif';c.fillText('a gear is missing…',875,486);}
  // crank
  c.strokeStyle='#c9973f';c.lineWidth=6;c.lineCap='round';
  const ca=s.crankAngle||0.6;
  c.beginPath();c.moveTo(950,398);c.lineTo(950+Math.cos(ca)*26,398+Math.sin(ca)*26);c.stroke();
  c.fillStyle='#8a5a2b';c.beginPath();c.arc(950+Math.cos(ca)*30,398+Math.sin(ca)*30,8,0,7);c.fill();
  // hanging clocks A B C + cuckoo
  s.hang.forEach((hc,i)=>{
    const x=975+i*70;
    c.strokeStyle='#8a5a2b';c.lineWidth=3;c.beginPath();c.moveTo(x,92);c.lineTo(x,124);c.stroke();
    c.fillStyle='#4a2f18';rr(c,x-31,124,62,80,10);c.fill();
    c.strokeStyle=(hc.h%12===0&&hc.m===0)?'#7fe08a':GOLD;c.lineWidth=2;rr(c,x-31,124,62,80,10);c.stroke();
    drawClockFace(c,x,158,24,hc.h,hc.m,'#fff3d0','#a8742c');
    c.fillStyle=CREAM;c.font='bold 11px Georgia,serif';
    c.fillText('ABC'[i]+' '+String(hc.h).padStart(2,'0')+':'+String(hc.m).padStart(2,'0'),x,198);
  });
  c.fillStyle='#5a3a20';c.beginPath();c.moveTo(1014,252);c.lineTo(1050,216);c.lineTo(1086,252);c.closePath();c.fill();
  c.fillStyle='#46301c';c.fillRect(1022,252,56,40);
  c.fillStyle='#1c1208';c.fillRect(1038,258,24,26);
  if(s.goldDropped&&!s.taken.goldKey){drawKeyIcon(c,1050,300,0.9,'#ffd75e');}
  c.fillStyle=CREAM;c.font='11px Georgia,serif';c.fillText('cuckoo',1050,292);
  // secret box + floorboard
  c.fillStyle='#33333e';rr(c,560,512,74,44,6);c.fill();
  c.strokeStyle=s.secretOpened?'#7fe08a':GOLD;c.lineWidth=2;rr(c,560,512,74,44,6);c.stroke();
  for(let i=0;i<5;i++){c.fillStyle=i<s.coins?'#ffd75e':'#17171e';c.beginPath();c.arc(578+i*13,528,5,0,7);c.fill();}
  c.fillStyle=CREAM;c.font='10px Georgia,serif';c.fillText('SECRET',597,550);
  c.fillStyle='#6e4c28';c.fillRect(430,566,96,14);
  c.strokeStyle='#2c1c0e';c.strokeRect(430,566,96,14);
  // door (lock 3)
  const open=s.doorOpen||0;
  c.fillStyle='#120d16';c.fillRect(1030,300,150,262);
  if(open>0){
    const dg=c.createLinearGradient(1030,300,1180,562);
    dg.addColorStop(0,'#fff3c4');dg.addColorStop(1,'#e8975a');
    c.fillStyle=dg;c.fillRect(1030,300,150*open,262);
    c.fillStyle='rgba(255,255,255,.55)';
    c.beginPath();c.moveTo(1030,562);c.lineTo(1030+150*open,300);c.lineTo(1030+150*open,562);c.closePath();c.fill();
  }
  const dw=150*(1-open*0.86);
  c.fillStyle='#4a2c1a';c.fillRect(1030+150-dw,300,dw,262);
  c.strokeStyle='#2c1a0e';c.lineWidth=4;c.strokeRect(1030+150-dw,300,dw,262);
  c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=2;
  for(let i=1;i<4;i++){c.beginPath();c.moveTo(1030+150-dw+dw*i/4,300);c.lineTo(1030+150-dw+dw*i/4,562);c.stroke();}
  if(open<0.4){
    c.fillStyle='rgba(243,229,195,.5)';c.font='italic 11px Georgia,serif';
    c.fillText('~ faint carving ~',1105,340);
    c.fillText('LOCK 3',1105,322);
    if(!s.padlockOpen){
      c.strokeStyle='#cfd6dd';c.lineWidth=6;c.beginPath();c.arc(1105,404,17,Math.PI,0);c.stroke();
      c.fillStyle='#8f9aa6';rr(c,1082,404,46,40,6);c.fill();
      c.fillStyle=INK;c.beginPath();c.arc(1105,420,6,0,7);c.fill();c.fillRect(1102,420,6,12);
      c.fillStyle=CREAM;c.font='11px Georgia,serif';c.fillText('silver padlock',1105,460);
    }
    drawKeyIcon(c,1105,492,1.1,'#ffd75e');
    c.fillStyle=CREAM;c.font='11px Georgia,serif';c.fillText('gold keyhole',1105,522);
  }
  // dust motes
  c.fillStyle='rgba(255,230,180,.5)';
  for(let i=0;i<46;i++){
    const px=(i*173+Math.sin(s.t*0.4+i)*22)%W, py=90+((i*97+s.t*9)%500);
    c.globalAlpha=0.16+((i*37)%10)/38;
    c.beginPath();c.arc(px,py,1.6,0,7);c.fill();
  }
  c.globalAlpha=1;
  // hover outline
  if(s.hover&&s.mode==='play'&&!s.modal){
    const h=HOTSPOTS.find(x=>x.id===s.hover);
    if(h){
      c.strokeStyle='rgba(255,215,94,.95)';c.lineWidth=2.5;
      rr(c,h.x,h.y,h.w,h.h,8);c.stroke();
      c.font='bold 14px Georgia,serif';
      const tw=c.measureText(h.name).width+18;
      const tx=Math.min(Math.max(h.x,8),W-tw-8), ty=Math.max(64,h.y-30);
      c.fillStyle='rgba(20,12,24,.92)';rr(c,tx,ty,tw,24,6);c.fill();
      c.fillStyle='#ffd75e';c.textAlign='left';c.fillText(h.name,tx+9,ty+17);c.textAlign='center';
    }
  }
}

function drawButton(c,btn,s){
  const hot=s.hoverBtn===btn.id;
  const big=btn.h>=44;
  c.fillStyle=hot?'#8a5a2b':'#4a2f4a';
  if(btn.id.startsWith('piano')){
    const n=+btn.id.slice(5);
    const flash=s.melodyFlash&&s.melodyFlash.note===n&&s.t<s.melodyFlash.until;
    c.fillStyle=flash?'#ffd75e':(hot?'#fff0c0':'#f7f2e2');
    rr(c,btn.x,btn.y,btn.w,btn.h,6);c.fill();
    c.strokeStyle='#8a5a2b';c.lineWidth=2;rr(c,btn.x,btn.y,btn.w,btn.h,6);c.stroke();
    c.fillStyle=INK;c.font='bold 30px Georgia,serif';c.textAlign='center';
    c.fillText(btn.label,btn.x+btn.w/2,btn.y+btn.h-18);
    const notes=['','do','re','mi','sol','la'];
    c.font='13px Georgia,serif';c.fillText(notes[n],btn.x+btn.w/2,btn.y+28);
    return;
  }
  rr(c,btn.x,btn.y,btn.w,btn.h,9);c.fill();
  c.strokeStyle=hot?'#ffd75e':GOLD;c.lineWidth=hot?3:2;rr(c,btn.x,btn.y,btn.w,btn.h,9);c.stroke();
  c.fillStyle=CREAM;c.font=(big?'bold 17px':'bold 13px')+' Georgia,serif';c.textAlign='center';
  c.fillText(btn.label,btn.x+btn.w/2,btn.y+btn.h/2+6);
}
function drawHUD(c,s){
  c.fillStyle='#1d1226';c.fillRect(0,0,W,56);
  c.strokeStyle=GOLD;c.lineWidth=2;c.beginPath();c.moveTo(0,56);c.lineTo(W,56);c.stroke();
  c.textAlign='left';c.fillStyle='#ffd75e';c.font='bold 19px Georgia,serif';
  c.fillText('🕰 THE CLOCKMAKER\u2019S LAST HOUR',16,26);
  c.fillStyle=CREAM;c.font='12.5px Georgia,serif';
  c.fillText(`Every clock keeps a different lie — set three of them true and the door opens.   Explored ${s.explored.length}/49 · Clues ${s.clues.length}/18 · Coins ${s.coins}/5 · Locks ${s.locks.filter(Boolean).length}/3`,16,46);
  // timer
  const urgent=!s.relaxed&&s.timeLeft<300;
  c.fillStyle=urgent?'#5a1e24':'#2c1c30';rr(c,838,8,158,40,9);c.fill();
  c.strokeStyle=urgent?'#ff7a7a':GOLD;c.lineWidth=2;rr(c,838,8,158,40,9);c.stroke();
  c.fillStyle=urgent?'#ffb3b3':CREAM;c.font='bold 21px Georgia,serif';c.textAlign='center';
  c.fillText(s.relaxed?'🌙 relaxed':'⏱ '+fmtTime(s.timeLeft),917,36);
  // bottom bar: message + inventory
  c.fillStyle='#1d1226';c.fillRect(0,620,W,100);
  c.strokeStyle=GOLD;c.beginPath();c.moveTo(0,620);c.lineTo(W,620);c.stroke();
  c.textAlign='left';c.fillStyle='#ffd75e';c.font='bold 13px Georgia,serif';
  c.fillText(s.selected?('Using: '+ITEMS[s.selected].name+' — click where to use it (click another item to combine)'):'Click objects to explore · select an item, then click where to use it',16,640);
  c.fillStyle=CREAM;c.font='15px Georgia,serif';
  wrap(c,s.hintText||s.message,16,662,440,19,3);
  c.fillStyle='#cbb8d8';c.font='bold 12px Georgia,serif';
  c.fillText('',470,640);
  if(!s.inventory.length){c.fillStyle='#8a7a96';c.font='italic 13px Georgia,serif';c.fillText('(empty — explore the room)',470,676);}
  for(const btn of layoutButtons(s)){
    if(btn.id.startsWith('inv:')){
      const id=btn.id.slice(4), sel=s.selected===id;
      c.fillStyle=sel?'#6e4c1e':'#2c1c30';rr(c,btn.x,btn.y,btn.w,btn.h,9);c.fill();
      c.strokeStyle=sel?'#ffd75e':GOLD;c.lineWidth=sel?3:1.5;rr(c,btn.x,btn.y,btn.w,btn.h,9);c.stroke();
      drawItemIcon(c,id,btn.x+30,btn.y+28);
      c.fillStyle=CREAM;c.font='9.5px Georgia,serif';c.textAlign='center';
      wrap(c,ITEMS[id].name,btn.x+30,btn.y+56,56,11,2);
      c.textAlign='left';
    }
  }
  for(const btn of layoutButtons(s)){
    if(!btn.id.startsWith('inv:')&&!s.modal)drawButton(c,btn,s);
  }
}
function drawModal(c,s){
  c.fillStyle='rgba(12,7,18,.72)';c.fillRect(0,56,W,564);
  c.fillStyle='#2e1e36';rr(c,330,86,620,500,16);c.fill();
  c.strokeStyle=GOLD;c.lineWidth=3;rr(c,330,86,620,500,16);c.stroke();
  c.textAlign='center';c.fillStyle='#ffd75e';c.font='bold 25px Georgia,serif';
  const titles={clock1:'🔒 Lock 1 — The Desk Clock Drawer',music:'🔒 Lock 2 — The Music Safe',
    clocks3:'🔒 Lock 3 — Three Clocks, One Chime',journal:'📖 Clue Journal',inscription:'🔍 Through the Lens'};
  c.fillText(titles[s.modal]||'',640,128);
  c.fillStyle=CREAM;c.font='15.5px Georgia,serif';
  if(s.modal==='clock1'){
    wrap(c,'"Time stopped when I left." The great clock stopped at 11:47. Set the desk clock to the vanishing hour.',640,158,520,20,2);
    drawClockFace(c,640,292,104,s.deskHour,s.deskMin,'#fff3d0','#a8742c');
    c.fillStyle='#ffd75e';c.font='bold 34px Georgia,serif';
    c.fillText(String(s.deskHour).padStart(2,'0')+':'+String(s.deskMin).padStart(2,'0'),640,418);
    if(s.wrongFlash&&s.t<s.wrongFlash)c.fillStyle='#ff9a9a',c.font='bold 16px Georgia,serif',c.fillText('The drawer refuses. Wrong hour. (−1:00)',640,566);
  }
  if(s.modal==='music'){
    wrap(c,s.gearInstalled
      ?'The gear is fitted. Crank to hear the melody, then play it on the five keys. The sheet music circles 3 - 1 - 4 - 2 - 5.'
      :'The brass panel is open, but a gear is missing — the crank turns nothing. Fit the loose gear from the drawer.',640,158,540,20,3);
    drawGear(c,640,262,44,s.gearInstalled?s.crankAngle:0.4,s.gearInstalled?'#d9a441':'#555');
    if(!s.gearInstalled){c.fillStyle='#ff9a9a';c.font='bold 15px Georgia,serif';c.fillText('✕ gear missing',640,322);}
    c.fillStyle=CREAM;c.font='14px Georgia,serif';
    c.fillText('Melody progress: '+'●'.repeat(s.pianoProgress)+'○'.repeat(Math.max(0,5-s.pianoProgress)),640,536);
    if(s.hintText){c.fillStyle='#ffd75e';wrap(c,s.hintText,640,560,540,18,2);}
  }
  if(s.modal==='clocks3'){
    wrap(c,'"When three clocks chime as one at twelve, the cuckoo pays the gold." Set A, B and C all to 12:00.',640,158,540,20,2);
    s.hang.forEach((hc,i)=>{
      const x=425+i*190;
      drawClockFace(c,x,300,72,hc.h,hc.m,'#fff3d0','#a8742c');
      c.fillStyle=(hc.h%12===0&&hc.m===0)?'#7fe08a':'#ffd75e';
      c.font='bold 22px Georgia,serif';
      c.fillText('ABC'[i]+'  '+String(hc.h).padStart(2,'0')+':'+String(hc.m).padStart(2,'0'),x,402);
    });
    if(s.wrongFlash&&s.t<s.wrongFlash){c.fillStyle='#ff9a9a';c.font='bold 16px Georgia,serif';c.fillText('They chime apart, not together. (−1:00)',640,410);}
  }
  if(s.modal==='journal'){
    c.textAlign='left';c.font='14px Georgia,serif';c.fillStyle=CREAM;
    if(!s.clues.length)c.fillText('No clues yet. Click the note, the great clock, the ledger…',380,170);
    s.clues.slice(-16).forEach((id,i)=>{
      c.fillStyle='#ffd75e';c.fillText('•',380,168+i*26);
      c.fillStyle=CREAM;wrap(c,CLUES[id],398,168+i*26,520,17,1);
    });
    c.textAlign='center';c.fillStyle='#cbb8d8';c.font='13px Georgia,serif';
    c.fillText(`Clues found ${s.clues.length}/18 · Explored ${s.explored.length}/49 · Coins ${s.coins}/5`,640,566);
  }
  if(s.modal==='inscription'){
    c.fillStyle='#f7edd2';rr(c,420,180,440,260,12);c.fill();
    c.fillStyle=INK;c.font='italic 21px Georgia,serif';
    wrap(c,'"When three clocks chime as one at twelve, the cuckoo pays the gold."',640,260,380,30,4);
    c.font='15px Georgia,serif';c.fillText('— carved by Elias Vane',640,400);
    c.fillStyle=CREAM;c.font='15px Georgia,serif';
    c.fillText('Now click the three hanging clocks above the door.',640,492);
  }
  for(const btn of layoutButtons(s)){
    if(!btn.id.startsWith('inv:'))drawButton(c,btn,s);
  }
}
function scoreLines(s){
  return [
    'Time: '+(s.relaxed?'relaxed mode':fmtTime(s.timeLeft)+' left of 60:00'),
    'Locks opened: '+s.locks.filter(Boolean).length+'/3',
    'Explored: '+s.explored.length+'/49 hotspots · Clues: '+s.clues.length+'/18',
    'Hidden coins: '+s.coins+'/5'+(s.secretOpened?' · secret box opened!':''),
    'Hints used: '+s.hintsUsed+' · Wrong guesses: '+s.wrong,
    'SCORE: '+s.score,
  ];
}
export function draw(c,s){
  c.clearRect(0,0,W,H);
  drawRoom(c,s);
  drawHUD(c,s);
  if(s.modal&&s.mode==='play')drawModal(c,s);
  if(s.mode==='title'){
    c.fillStyle='rgba(14,8,20,.78)';c.fillRect(0,0,W,H);
    c.textAlign='center';
    drawClockFace(c,640,168,74,11,47,'#fff3d0','#a8742c');
    c.fillStyle='#ffd75e';c.font='bold 52px Georgia,serif';
    c.fillText('THE CLOCKMAKER\u2019S LAST HOUR',640,310);
    c.fillStyle=CREAM;c.font='italic 19px Georgia,serif';
    c.fillText('Every clock in this room keeps a different lie — set three of them true and the door opens.',640,346);
    c.font='16.5px Georgia,serif';
    wrap(c,'You wake locked in Elias Vane\u2019s workshop. One room, three locks in a chain, 49 things to examine, 18 clues, 12 items, 5 hidden coins and 4 endings. The lamp burns for one hour.',640,382,760,23,3);
    c.fillStyle='#cbb8d8';c.font='14px Georgia,serif';
    c.fillText('Mouse: click to explore · select an inventory item, then click where to use it · H = hint · J = journal',640,452);
    for(const btn of layoutButtons(s))drawButton(c,btn,s);
  }
  if(s.mode==='escape'||s.mode==='timeout'){
    c.fillStyle=s.mode==='escape'?'rgba(40,26,10,.55)':'rgba(10,6,16,.82)';c.fillRect(0,0,W,H);
    c.textAlign='center';
    c.fillStyle='#ffd75e';c.font='bold 54px Georgia,serif';
    c.fillText(s.mode==='escape'?'🌅 YOU ESCAPED!':'🕰 THE HOUR IS GONE',640,196);
    c.fillStyle=CREAM;c.font='italic 20px Georgia,serif';
    c.fillText(s.ending||'',640,238);
    c.font='18px Georgia,serif';
    scoreLines(s).forEach((line,i)=>{
      c.fillStyle=i===5?'#ffd75e':CREAM;
      c.font=i===5?'bold 30px Georgia,serif':'18px Georgia,serif';
      c.fillText(line,640,292+i*40);
    });
    for(const btn of layoutButtons(s))drawButton(c,btn,s);
  }
}
