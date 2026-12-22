// audio.js — all sound is synthesized in code; no audio files, no network.
let audioCtx = null;
export let soundOn = true;
export function toggleSound(){ soundOn = !soundOn; return soundOn; }
function ac(){
  if(!soundOn) return null;
  try{
    if(!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if(audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }catch(e){ return null; }
}
function tone(freq, dur=0.15, type='sine', gain=0.12, when=0){
  const c = ac(); if(!c) return;
  const t = c.currentTime + when;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + 0.02);
}
export const sfx = {
  click(){ tone(660,0.06,'triangle',0.06); },
  pickup(){ tone(880,0.1,'triangle',0.09); tone(1320,0.14,'triangle',0.07,0.07); },
  unlock(){ tone(392,0.12,'square',0.05); tone(784,0.2,'triangle',0.1,0.1); },
  wrong(){ tone(160,0.25,'sawtooth',0.06); tone(120,0.3,'sawtooth',0.05,0.08); },
  tick(){ tone(1200,0.03,'square',0.015); },
  chime(){ [523,659,784,1046].forEach((f,i)=>tone(f,0.7,'sine',0.11,i*0.16)); },
  cuckoo(){ tone(740,0.14,'sine',0.1); tone(587,0.2,'sine',0.1,0.17); },
  coin(){ tone(1568,0.09,'square',0.05); tone(2093,0.18,'square',0.045,0.07); },
  door(){ tone(98,0.9,'sawtooth',0.05); tone(523,0.8,'sine',0.08,0.35); tone(784,1.0,'sine',0.08,0.55); },
  note(n){ tone([0,523,587,659,784,880][n]||523,0.45,'triangle',0.13); },
  melody(seq){ seq.forEach((n,i)=>setTimeout(()=>sfx.note(n), i*330)); },
};
