// main.js — game state, the three-lock clue chain, input, timer and endings.
// Chain: desk clock 11:47 -> brass key + gear -> music safe melody -> silver key
// + lens -> padlock + inscription -> three clocks at 12:00 -> gold key -> escape.
import { HOTSPOTS, CLUES, MELODY, ENDINGS } from './data.js';
import { draw, layoutButtons, W, H } from './render.js';
import { addItem, hasItem, removeItem, tryCombine, itemName } from './inventory.js';
import { nextHint, currentLock } from './hints.js';
import { sfx, toggleSound } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

function freshState(){
  return {
    mode:'title', modal:null, t:0, relaxed:false,
    timeLeft:3600, elapsed:0, lastTickSec:3600,
    message:'You wake on the workshop floor. The door is locked, the lamp is lit, and every clock disagrees.',
    hintText:'', inventory:[], selected:null, taken:{},
    explored:[], clues:[], coins:0, coinFound:{},
    locks:[false,false,false], panelOpen:false, gearInstalled:false,
    padlockOpen:false, goldDropped:false, secretOpened:false,
    deskHour:9, deskMin:5, hang:[{h:10,m:20},{h:1,m:35},{h:11,m:50}],
    pianoProgress:0, hintsUsed:0, hintTiers:{}, wrong:0,
    hover:null, hoverBtn:null, melodyFlash:null, wrongFlash:0,
    crankAngle:0.6, doorOpen:0, escaping:0, ending:'', score:0,
  };
}
let s = freshState();

function say(msg){ s.message=msg; s.hintText=''; if(statusEl)statusEl.textContent=msg; }
function explore(h){
  if(!s.explored.includes(h.id))s.explored.push(h.id);
  if(h.clue&&!s.clues.includes(h.clue))s.clues.push(h.clue);
}
function give(id,label){
  addItem(s,id); sfx.pickup();
  say(label||('You take the '+itemName(id)+'.'));
}
function addCoin(id,label){
  if(s.coinFound[id]){say('You already found the coin here.');return;}
  s.coinFound[id]=true; s.coins++; sfx.coin();
  say(label+` Hidden coin ${s.coins}/5`+(s.coins===5?' — the secret box can open now!':''));
}
function wrongGuess(topic,msg){
  s.wrong++; s.wrongFlash=s.t+2.5; sfx.wrong();
  if(!s.relaxed)s.timeLeft=Math.max(0,s.timeLeft-60);
  say(msg+(s.relaxed?'':' (−1:00)'));
  s.hintText=nextHint(s,topic);
  if(statusEl)statusEl.textContent=msg+' '+s.hintText;
}
function computeScore(){
  let score=s.locks.filter(Boolean).length*1000+s.explored.length*10+s.clues.length*25
    +s.coins*200+(s.secretOpened?500:0)-s.hintsUsed*100-s.wrong*50;
  if(s.mode==='escape'&&!s.relaxed)score+=Math.round(s.timeLeft)*2;
  if(s.mode==='escape')score+=1000;
  s.score=Math.max(0,score);
}
function finishEscape(){
  s.mode='escape'; s.modal=null;
  s.ending=s.secretOpened?ENDINGS[3]
    :(!s.relaxed&&s.elapsed<900?ENDINGS[0]:ENDINGS[1]);
  computeScore(); sfx.door(); save();
}
function startGame(relaxed){
  const keepT=s.t; s=freshState(); s.t=keepT;
  s.mode='play'; s.relaxed=!!relaxed; sfx.click();
  say('One room, three locks: brass, silver, gold. Start with the note and the great stopped clock.');
  save();
}
function save(){
  try{ localStorage.setItem('clockmaker-last-hour',JSON.stringify({
    locks:s.locks,coins:s.coins,clues:s.clues,explored:s.explored,mode:s.mode})); }catch(e){}
}

function clickHotspot(h){
  if(s.mode!=='play'||s.modal)return;
  explore(h); sfx.click();
  const sel=s.selected;
  switch(h.id){
    case 'spoon': if(!s.taken.spoon){s.taken.spoon=true;give('spoon','You take the bent spoon. A fine little pry bar.');}else say(h.text); return;
    case 'oilCan': if(!s.taken.oilCan){s.taken.oilCan=true;give('oilCan','You take the oil can. The crank may thank you later.');}else say(h.text); return;
    case 'candle': if(!s.taken.candle){s.taken.candle=true;give('candle','You take the candle stub.');}else say(h.text); return;
    case 'string': if(!s.taken.string){s.taken.string=true;give('string','You take the ball of string.');}else say(h.text); return;
    case 'magnet': if(!s.taken.magnet){s.taken.magnet=true;give('magnet','You take the horseshoe magnet. Select it, then the string, to combine.');}else say(h.text); return;
    case 'coat': if(!s.taken.pocketWatch){s.taken.pocketWatch=true;give('pocketWatch','In the coat pocket: a pocket watch, ticking honestly at 11:47.');}else say(h.text); return;
    case 'painting': addCoin('painting','Behind the painting, taped to the frame: a coin!'); return;
    case 'vase': addCoin('vase','You tilt the vase and a coin slides out.'); return;
    case 'boot': addCoin('boot','Wedged in the boot toe: a coin!'); return;
    case 'floorboard':
      if(sel==='spoon')addCoin('floorboard','The spoon pries the board up. Beneath it: a coin!');
      else say('The floorboard gap needs a pry tool. Select the bent spoon, then click here.');
      return;
    case 'cabinetGap':
      if(sel==='magnetString')addCoin('cabinet','You fish with magnet and string — the coin clicks onto the magnet!');
      else say('Too far for fingers. A magnet on a string could fish that coin out.');
      return;
    case 'secretBox':
      if(s.secretOpened)say('The secret box stands open, its little brass heart exposed.');
      else if(s.coins>=5){s.secretOpened=true;sfx.unlock();
        say('Five coins click into the slots. The secret box opens: Elias\u2019s first-ever clock heart, still beating. (Secret ending unlocked — now escape!)');}
      else say(`The secret box has five coin slots. You have ${s.coins}/5 coins.`);
      return;
    case 'deskClock': case 'drawer':
      if(s.locks[0])say('The drawer stands open and empty. Lock 1 is done.');
      else{s.modal='clock1';say('The desk clock dial moves by hand. The drawer listens for one exact time.');}
      return;
    case 'musicCabinet': case 'safeDial': case 'crank':
      if(s.locks[1]){say('The music safe stands open. Lock 2 is done.');return;}
      if(!s.panelOpen){
        if(sel==='brassKey'){s.panelOpen=true;s.selected=null;sfx.unlock();s.modal='music';
          say('The brass key turns. The panel opens on a five-key piano safe — with a gear missing.');}
        else if(hasItem(s,'brassKey'))say('The panel is brass-locked. Select the brass key, then click the cabinet.');
        else say('A brass-locked panel. The ledger said brass comes first — the desk drawer, perhaps.');
        return;
      }
      s.modal='music'; say('The music safe: fit the gear, crank the melody, play it back.'); return;
    case 'hangA': case 'hangB': case 'hangC': case 'cuckoo':
      if(s.locks[2])say('The three clocks agree at twelve. The cuckoo has paid the gold key.');
      else{s.modal='clocks3';say('Three hanging clocks, three different lies. Make them chime as one.');}
      return;
    case 'inscription':
      if(sel==='lens'){s.modal='inscription';sfx.click();
        if(!s.clues.includes('inscription'))s.clues.push('inscription');
        say('Through the lens, the carving is clear.');}
      else if(hasItem(s,'lens'))say('Too faint for bare eyes. Select the magnifying lens, then click the carving.');
      else say('Faint carving on the door. You need a lens to read it — perhaps in the music safe.');
      return;
    case 'door':
      if(sel==='silverKey'&&!s.padlockOpen){s.padlockOpen=true;s.selected=null;sfx.unlock();
        say('The silver key opens the padlock. Only the gold keyhole remains.');return;}
      if(sel==='goldKey'){
        if(!s.padlockOpen){say('The gold key fits, but the silver padlock still holds the door. Silver first.');return;}
        s.selected=null;s.escaping=0.0001;sfx.door();
        say('The gold key turns. Morning light pours in…');return;
      }
      if(sel){say('The '+itemName(sel)+' does not open this door. Brass, silver, gold — in that order.');return;}
      say(!s.padlockOpen?'Locked twice: a silver padlock and a gold keyhole.'
        :'The padlock is off. Now the gold key — the cuckoo is holding it.');
      return;
    default:
      if(sel)say('The '+itemName(sel)+' does not help with the '+h.name.toLowerCase()+'. '+h.text);
      else say(h.text);
  }
  save();
}

function pressButton(id){
  sfx.click();
  if(id==='start')return startGame(false);
  if(id==='startRelaxed')return startGame(true);
  if(id==='restart'){s=freshState();return;}
  if(id==='hint'){s.hintText=nextHint(s);if(!s.relaxed)s.timeLeft=Math.max(0,s.timeLeft-30);
    say('You think hard about the '+currentLock(s).replace('lock','Lock ')+'.'+(s.relaxed?'':' (−0:30)'));return;}
  if(id==='journal'){s.modal='journal';return;}
  if(id==='relaxed'){s.relaxed=!s.relaxed;say(s.relaxed?'Relaxed mode: the lamp will not run out.':'Timer mode: '+(Math.ceil(s.timeLeft/60))+' minutes left.');return;}
  if(id==='closeModal'){s.modal=null;s.hintText='';return;}
  if(id.startsWith('inv:')){
    const item=id.slice(4);
    if(s.selected&&s.selected!==item){
      const combined=tryCombine(s,s.selected,item);
      if(combined){sfx.pickup();say(combined);save();return;}
    }
    s.selected=s.selected===item?null:item;
    say(s.selected?('Selected: '+itemName(item)+'. Click where to use it.'):'Put away.');
    return;
  }
  if(id==='dh-')s.deskHour=(s.deskHour+11)%12||12;
  else if(id==='dh+')s.deskHour=s.deskHour%12+1;
  else if(id==='dm-1')s.deskMin=(s.deskMin+59)%60;
  else if(id==='dm+1')s.deskMin=(s.deskMin+1)%60;
  else if(id==='dm+10')s.deskMin=(s.deskMin+10)%60;
  else if(id==='tryDrawer'){
    if(s.deskHour===11&&s.deskMin===47){
      s.locks[0]=true;s.modal=null;addItem(s,'brassKey');addItem(s,'gear');sfx.unlock();
      say('Click! At 11:47 the drawer springs open: a brass key and a loose gear. Lock 1 of 3 done!');
    }else wrongGuess('lock1','The drawer refuses. That is not the vanishing hour.');
  }
  else if(id==='fitGear'){
    if(hasItem(s,'gear')){removeItem(s,'gear');s.gearInstalled=true;sfx.unlock();
      say('The gear seats with a satisfying clunk. Now crank the melody.');}
    else say('You need the loose gear — it was in the desk drawer (Lock 1).');
  }
  else if(id==='crank'){
    if(!s.gearInstalled){say('The crank spins freely. A gear is missing.');return;}
    if(hasItem(s,'oilCan'))say('A drop of oil, and the crank turns sweetly. Listen: '+MELODY.join(' - '));
    else say('The crank creaks out the melody: '+MELODY.join(' - '));
    sfx.melody(MELODY);
    MELODY.forEach((n,i)=>setTimeout(()=>{s.melodyFlash={note:n,until:s.t+0.32};s.crankAngle+=0.9;},i*330));
  }
  else if(id.startsWith('piano')){
    const n=+id.slice(5); sfx.note(n);
    s.melodyFlash={note:n,until:s.t+0.32};
    if(!s.gearInstalled){say('The keys are dead without the gear. Fit it first.');return;}
    if(n===MELODY[s.pianoProgress]){
      s.pianoProgress++;
      if(s.pianoProgress>=MELODY.length){
        s.locks[1]=true;s.modal=null;addItem(s,'silverKey');addItem(s,'lens');sfx.unlock();
        say('The melody completes and the safe sighs open: a silver key and a magnifying lens. Lock 2 of 3 done!');
      }else say('Note '+s.pianoProgress+' of 5 rings true…');
    }else{
      s.pianoProgress=0;
      wrongGuess('lock2','A sour note. The safe resets the melody.');
    }
  }
  else if(/^hang\d/.test(id)){
    const i=+id[4], hc=s.hang[i];
    if(id.endsWith('h'))hc.h=hc.h%12+1;
    else if(id.endsWith('m10'))hc.m=(hc.m+10)%60;
    else hc.m=(hc.m+1)%60;
  }
  else if(id==='ring'){
    if(s.hang.every(hc=>hc.h%12===0&&hc.m===0)){
      s.locks[2]=true;s.goldDropped=true;s.taken.goldKey=true;s.modal=null;
      addItem(s,'goldKey');sfx.chime();setTimeout(()=>sfx.cuckoo(),500);
      say('Three clocks chime as one at twelve! The cuckoo pops out and drops a gold key into your hand. Lock 3 of 3!');
    }else wrongGuess('lock3','They chime apart, not together. All three must read 12:00.');
  }
  save();
}

function clickAt(x,y){
  const btns=layoutButtons(s);
  for(let i=btns.length-1;i>=0;i--){
    const b=btns[i];
    if(x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h){pressButton(b.id);return b.id;}
  }
  if(s.mode==='play'&&!s.modal){
    for(let i=HOTSPOTS.length-1;i>=0;i--){
      const h=HOTSPOTS[i];
      if(x>=h.x&&x<=h.x+h.w&&y>=h.y&&y<=h.y+h.h){clickHotspot(h);return h.id;}
    }
  }
  return null;
}
function toLogical(ev){
  const r=canvas.getBoundingClientRect();
  return {x:(ev.clientX-r.left)*W/r.width,y:(ev.clientY-r.top)*H/r.height};
}
canvas.addEventListener('pointerdown',ev=>{const p=toLogical(ev);clickAt(p.x,p.y);});
canvas.addEventListener('pointermove',ev=>{
  const p=toLogical(ev);s.hover=null;s.hoverBtn=null;
  for(const b of layoutButtons(s))
    if(p.x>=b.x&&p.x<=b.x+b.w&&p.y>=b.y&&p.y<=b.y+b.h)s.hoverBtn=b.id;
  if(s.mode==='play'&&!s.modal)
    for(let i=HOTSPOTS.length-1;i>=0;i--){const h=HOTSPOTS[i];
      if(p.x>=h.x&&p.x<=h.x+h.w&&p.y>=h.y&&p.y<=h.y+h.h){s.hover=h.id;break;}}
});
window.addEventListener('keydown',ev=>{
  if(ev.key==='Escape')s.modal=null;
  else if(ev.key==='h'||ev.key==='H')pressButton('hint');
  else if(ev.key==='j'||ev.key==='J')pressButton('journal');
});

// Staged screenshot states (?shot=room|clock|safe|escape): real renders of
// reachable game states, used for the entry screenshots.
function applyShot(name){
  startGame(false);
  const exploreN=n=>{s.explored=HOTSPOTS.slice(0,n).map(h=>h.id);};
  if(name==='room'){
    s.timeLeft=3552;s.elapsed=48;exploreN(17);
    s.clues=['note','bigClock','book','portrait'];
    ['spoon','string','magnet','pocketWatch'].forEach(i=>addItem(s,i));
    s.taken={spoon:1,string:1,magnet:1,pocketWatch:1};
    say('One room, three locks: brass, silver, gold. The great clock stopped at 11:47…');
  }else if(name==='clock'){
    s.timeLeft=3380;s.elapsed=220;exploreN(23);
    s.clues=['note','bigClock','deskClock','book','portrait','lamp'];
    ['spoon','string','magnet','pocketWatch'].forEach(i=>addItem(s,i));
    s.taken={spoon:1,string:1,magnet:1,pocketWatch:1};
    s.deskHour=11;s.deskMin=47;s.modal='clock1';
    say('Set the desk clock to the vanishing hour: 11:47.');
  }else if(name==='safe'){
    s.timeLeft=2910;s.elapsed=690;exploreN(34);
    s.clues=['note','bigClock','deskClock','book','portrait','lamp','sheet','gears','rug'];
    s.locks=[true,false,false];s.panelOpen=true;s.gearInstalled=true;s.pianoProgress=2;
    ['spoon','pocketWatch','oilCan'].forEach(i=>addItem(s,i));
    s.taken={spoon:1,pocketWatch:1,oilCan:1,string:1,magnet:1};
    s.coins=2;s.coinFound={painting:1,vase:1};
    s.modal='music';s.melodyFlash={note:4,until:1e9};
    s.hintText='Hint: piano keys in this order: 3 - 1 - 4 - 2 - 5.';
    say('Lock 1 done. The music safe is singing — play the melody back.');
  }else if(name==='escape'){
    s.timeLeft=2145;s.elapsed=1455;exploreN(44);
    s.clues=Object.keys(CLUES).slice(0,16);
    s.locks=[true,true,true];s.panelOpen=true;s.gearInstalled=true;
    s.padlockOpen=true;s.goldDropped=true;s.doorOpen=1;s.coins=4;
    s.coinFound={painting:1,vase:1,boot:1,floorboard:1};
    ['spoon','pocketWatch','lens'].forEach(i=>addItem(s,i));
    s.taken={spoon:1,string:1,magnet:1,pocketWatch:1,goldKey:1};
    s.hintsUsed=2;s.wrong=1;s.deskHour=11;s.deskMin=47;s.hang=[{h:12,m:0},{h:12,m:0},{h:12,m:0}];
    finishEscape();s.message='The gold key turned, three clocks chimed as one, and dawn let you out.';
  }
}
const shot=new URLSearchParams(location.search).get('shot');
if(shot)applyShot(shot);

let last=performance.now();
function frame(now){
  const dt=Math.min(0.05,(now-last)/1000);last=now;s.t+=dt;
  if(s.mode==='play'&&!s.escaping){
    s.elapsed+=dt;
    if(!s.relaxed){
      s.timeLeft-=dt;
      const sec=Math.ceil(s.timeLeft);
      if(sec!==s.lastTickSec){s.lastTickSec=sec;if(sec%10===0)sfx.tick();}
      if(s.timeLeft<=0){s.timeLeft=0;s.mode='timeout';s.modal=null;
        s.ending=ENDINGS[2];computeScore();sfx.wrong();}
    }
  }
  if(s.escaping){
    s.escaping+=dt;s.doorOpen=Math.min(1,s.escaping/1.4);
    if(s.escaping>1.7){s.escaping=0;finishEscape();}
  }
  draw(ctx,s);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Headless test hook: drive the same handlers a mouse drives.
window.ClockmakerGame={get state(){return s;},clickAt,pressButton,
  clickHotspot:id=>{const h=HOTSPOTS.find(x=>x.id===id);if(h)clickHotspot(h);return !!h;},
  counts:{hotspots:HOTSPOTS.length,clues:Object.keys(CLUES).length}};
