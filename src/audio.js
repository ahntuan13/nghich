// Sound. The three tunes were written and recorded for this game and live in music.js, fetched after the first touch; every effect is made here from noise and simple tones.
const Snd=(()=>{let ac=null,out,mus,fxB,rev,noiseB,pl=[],now_=null,want='',tm=null,muted=false,noMus=false,wind=null;const last={};
const mtof=m=>440*2**((m-69)/12);
function noiseBuf(c,s){const b=c.createBuffer(1,c.sampleRate*s,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b}
// A plucked silk string (Karplus-Strong), rendered once per octave and pitched in between.
function string(c,f,s,bright){const R=c.sampleRate,b=c.createBuffer(1,R*s,R),d=b.getChannelData(0),N=Math.round(R/f),L=new Float32Array(N);let p=0;for(let i=0;i<N;i++){const w=Math.random()*2-1;p+=(w-p)*bright;L[i]=p*Math.min(1,i/12)}for(let i=0,k=0,q=0;i<d.length;i++){const a=L[k],n=L[(k+1)%N];d[i]=a;q=.5*(a+n);L[k]=q*(f>300?.9965:.998);k=(k+1)%N}let m=0;for(const v of d)m=Math.max(m,Math.abs(v));for(let i=0;i<d.length;i++)d[i]*=.9/m;b.f=R/N;return b}
function init(c){ac=c;const comp=c.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=5;comp.attack.value=.004;comp.release.value=.2;out=c.createGain();out.gain.value=muted?0:.9;out.connect(comp).connect(c.destination);mus=c.createGain();mus.gain.value=noMus?0:.62;mus.connect(out);fxB=c.createGain();fxB.gain.value=1.5;fxB.connect(out);
  rev=c.createConvolver();const n=c.sampleRate*2.6|0,ir=c.createBuffer(2,n,c.sampleRate);for(let k=0;k<2;k++){const d=ir.getChannelData(k);let p=0;for(let i=0;i<n;i++){const t=i/n;p+=((Math.random()*2-1)-p)*(.75-.6*t);d[i]=p*(1-t)**3.2*(i<900?i/900:1)}}rev.buffer=ir;const rg=c.createGain();rg.gain.value=.85;rev.connect(rg).connect(out);noiseB=noiseBuf(c,3);pl=[110,220,440,880].map(f=>string(c,f,2.6,.55))}
const G=(v,to)=>{const g=ac.createGain();g.gain.value=v;g.connect(to);return g},send=(n,to,wet)=>{n.connect(to);if(wet)n.connect(G(wet,rev))};
const env=(g,t,a,v,d,end=.0001)=>{g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(end,t+a+d)};
function noise(t,d,type,f0,f1,q,v,to,wet=0,a=.004){const s=ac.createBufferSource(),F=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noiseB;F.type=type;F.Q.value=q;F.frequency.setValueAtTime(f0,t);F.frequency.exponentialRampToValueAtTime(f1,t+d);env(g,t,a,v,d);s.connect(F).connect(g);send(g,to,wet);s.start(t,Math.random()*2);s.stop(t+d+a+.05)}
function tone_(t,d,type,f0,f1,v,to,wet=0,a=.004){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(18,f1),t+d);env(g,t,a,v,d);o.connect(g);send(g,to,wet);o.start(t);o.stop(t+d+a+.05)}
/* ---- instruments ---- */
let fw=null;
// Bamboo flute: nearly pure tone, breath behind it, a scoop into the note and vibrato that wakes late.
function flute(t,m,d,v,to,{grace=0,bright=0}={}){const f=mtof(m);fw=fw&&fw.c===ac?fw:{c:ac,w:ac.createPeriodicWave(new Float32Array(7),new Float32Array([0,1,.24,.15,.05,.03,.01]))};const o=ac.createOscillator(),g=ac.createGain(),l=ac.createOscillator(),lg=ac.createGain(),lp=ac.createBiquadFilter();o.setPeriodicWave(fw.w);lp.type='lowpass';lp.frequency.value=2200+bright*2600+f;
  if(grace){o.frequency.setValueAtTime(mtof(m+grace),t);o.frequency.setTargetAtTime(f,t+.07,.014)}else{o.frequency.setValueAtTime(f*.982,t);o.frequency.setTargetAtTime(f,t,.035)}l.frequency.value=5.1;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(d>.6?f*.0075:0,t+Math.min(1,d*.7));l.connect(lg).connect(o.frequency);
  const a=Math.min(.09,d*.25);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.linearRampToValueAtTime(v*.78,t+Math.max(a+.02,d*.6));g.gain.linearRampToValueAtTime(.0001,t+d+.12);o.connect(lp).connect(g);send(g,to,.5);
  const n=ac.createBufferSource(),bp=ac.createBiquadFilter(),ng=ac.createGain();n.buffer=noiseB;bp.type='bandpass';bp.frequency.value=f*2;bp.Q.value=1.6;ng.gain.setValueAtTime(.0001,t);ng.gain.linearRampToValueAtTime(v*.22,t+.03);ng.gain.linearRampToValueAtTime(v*.06,t+.16);ng.gain.linearRampToValueAtTime(.0001,t+d+.08);n.connect(bp).connect(ng);send(ng,to,.3);for(const x of[o,l,n]){x.start(t,...(x===n?[Math.random()*1.5]:[]));x.stop(t+d+.2)}}
function pluck(t,m,v,to,{d=1.8,bend=0}={}){const f=mtof(m);let b=pl[0];for(const x of pl)if(x.f<=f*1.45)b=x;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.playbackRate.setValueAtTime(f/b.f*(bend?2**(-bend/12):1),t);if(bend)s.playbackRate.setTargetAtTime(f/b.f,t+.05,.04);g.gain.setValueAtTime(v,t);g.gain.setTargetAtTime(.0001,t+d*.5,d*.22);s.connect(g);send(g,to,.35);s.start(t);s.stop(t+d+.4)}
const gong=(t,v,to)=>{for(const[f,k,d]of[[92,1,4],[138,.7,3.4],[211,.6,3],[287,.45,2.4],[402,.3,1.8],[533,.2,1.4]])tone_(t,d,'sine',f*1.012,f,v*k,to,.6,.02);noise(t,1.8,'bandpass',700,300,.8,v*.5,to,.5,.03)};
/* ---- music: each tune loops by starting its next pass as the last one's echo dies away ---- */
const bufs={},pos={},bad=new Set();let lib=null;
const fetchTunes=()=>lib||(lib=window.MUSIC?Promise.resolve(window.MUSIC):new Promise((ok,no)=>{const s=document.createElement('script');s.src='music.js';s.onload=()=>ok(window.MUSIC);s.onerror=no;document.head.append(s)}));
// tunes named na_* are Ninja Adventure's CC0 tracks, read as files (or from window.NA_AUDIO in the one-file build)
async function tune(k){if(bufs[k])return bufs[k];if(k.startsWith('na_')){const r=await fetch((window.NA_AUDIO&&window.NA_AUDIO[k])||('audio/'+k.slice(3)+'.ogg'));if(!r.ok)throw new Error(r.status);const b=await ac.decodeAudioData(await r.arrayBuffer());return bufs[k]={b,L:b.duration}}const M=await fetchTunes(),raw=atob(M[k][1]),u=new Uint8Array(raw.length);for(let i=0;i<u.length;i++)u[i]=raw.charCodeAt(i);const b=await ac.decodeAudioData(u.buffer);M[k][1]='';return bufs[k]={b,L:M[k][0]}}
function stop(){if(!now_)return;const n=now_,t=ac.currentTime;now_=null;clearInterval(tm);if(n.L)pos[n.k]=((t-n.t0)%n.L+n.L)%n.L;n.g.gain.cancelScheduledValues(t);n.g.gain.setValueAtTime(n.g.gain.value,t);n.g.gain.linearRampToValueAtTime(.0001,t+1.4);setTimeout(()=>{for(const s of n.src)try{s.stop()}catch{}n.g.disconnect()},1700)}
async function start(k){const n=now_={k,g:G(.0001,mus),src:[]};let T;try{T=await tune(k)}catch(e){console.warn('Không mở được nhạc',e);if(k.startsWith('na_')){bad.add(k);if(now_===n){now_=null;want='walk';start('walk')}}return}if(now_!==n)return;const t=ac.currentTime+.08,o=k==='walk'?pos[k]||0:0;n.L=T.L;n.t0=t-o;n.next=n.t0;n.g.gain.linearRampToValueAtTime(1,t+(k==='walk'?2:.5));
  const pass=(at,off)=>{const s=ac.createBufferSource();s.buffer=T.b;s.connect(n.g);s.start(at,off);n.src.push(s);if(n.src.length>3)n.src.shift();n.next=at-off+T.L};pass(t,o);tm=setInterval(()=>{if(n.next<ac.currentTime+2)pass(Math.max(n.next,ac.currentTime),0)},700)}
/* ---- effects ---- */
const FX={
  sword:t=>{noise(t,.2,'bandpass',1500,5200,1.4,.22,fxB,.12,.03);for(const f of[2637,3951,5274])tone_(t+.02,.32,'sine',f*1.01,f,.022,fxB,.35)},
  slash:t=>{noise(t,.24,'bandpass',3800,700,1.1,.34,fxB,.12,.02);tone_(t+.03,.25,'triangle',1900,1500,.03,fxB,.3)},
  hit:t=>{noise(t,.07,'lowpass',1700,300,.8,.3,fxB,.05);tone_(t,.09,'sine',190,80,.22,fxB)},
  shoot:t=>noise(t,.22,'bandpass',900,380,1.2,.16,fxB,.1,.02),
  warn:t=>{tone_(t,.5,'sine',174,168,.2,fxB,.4);tone_(t,.35,'triangle',349,340,.06,fxB,.4)},
  dash:t=>noise(t,.3,'bandpass',500,2400,.9,.26,fxB,.15,.05),
  hurt:t=>{tone_(t,.22,'sine',150,55,.4,fxB);noise(t,.14,'lowpass',900,250,1,.3,fxB)},
  kill:t=>{noise(t,.35,'bandpass',1400,220,.8,.24,fxB,.3);tone_(t,.4,'sine',240,70,.2,fxB,.2)},
  lose:t=>{gong(t,.3,fxB);tone_(t,1.6,'sine',110,40,.3,fxB,.5)},
  heal:t=>[0,2,4,7].forEach((k,i)=>flute(t+i*.09,81+k,.35,.06,fxB)),
  block:t=>{for(const f of[1870,2790,4110])tone_(t,.4,'sine',f,f*.99,.05,fxB,.4);noise(t,.05,'highpass',3000,5000,1,.18,fxB)},
  bolt:t=>{noise(t,.09,'highpass',2400,900,.7,.75,fxB,.3,.001);noise(t+.03,.4,'bandpass',1500,180,.6,.6,fxB,.5);for(let i=0;i<6;i++)noise(t+.12+i*.2+Math.random()*.1,.55,'lowpass',240-i*18,70,.8,.62*(1-i/7),fxB,.5,.06);tone_(t,1.1,'sine',70,28,.45,fxB,.2)},
  boom:t=>{tone_(t,.9,'sine',120,26,.8,fxB,.25);noise(t,.9,'lowpass',2600,90,.7,.75,fxB,.45,.002);noise(t,.12,'bandpass',900,300,.6,.5,fxB);for(let i=0;i<7;i++)noise(t+.1+Math.random()*.55,.05,'bandpass',1800+Math.random()*2200,900,2,.13,fxB,.3)},
  skill_kim:t=>{for(let i=0;i<5;i++){noise(t+i*.05,.22,'bandpass',1800,6200,1.6,.14,fxB,.25,.03);tone_(t+i*.05,.5,'sine',2200+i*420,2180+i*420,.022,fxB,.5)}},
  skill_moc:t=>{for(let i=0;i<9;i++)noise(t+i*.045,.12,'bandpass',900+Math.random()*1600,500,1.4,.13,fxB,.2,.02);flute(t,69,.5,.05,fxB,{grace:3})},
  skill_thuy:t=>{noise(t,.8,'bandpass',420,1500,1,.32,fxB,.4,.18);for(let i=0;i<8;i++)tone_(t+i*.05,.16,'sine',500+Math.random()*900,900+Math.random()*900,.035,fxB,.4)},
  skill_hoa:t=>{noise(t,.75,'lowpass',500,2600,.9,.42,fxB,.3,.14);noise(t+.1,.5,'bandpass',260,800,.8,.3,fxB,.2,.08)},
  skill_tho:t=>{tone_(t,.7,'sine',85,34,.6,fxB,.2);for(let i=0;i<7;i++)noise(t+i*.07,.14,'lowpass',620-i*40,120,.9,.32,fxB,.2,.008)},
  skill_none:t=>FX.skill_kim(t),
  ice:t=>{for(let i=0;i<14;i++)tone_(t+Math.random()*.28,.3,'sine',2400+Math.random()*4200,2300+Math.random()*4000,.026,fxB,.5);noise(t,.2,'highpass',4000,7000,.8,.2,fxB,.3)},
  buy:t=>{pluck(t,81,.16,fxB,{d:.6});pluck(t+.07,86,.16,fxB,{d:.8})},pick:t=>{pluck(t,79,.18,fxB,{d:.8});noise(t,.1,'bandpass',1500,2600,1,.08,fxB)},
  up:t=>{[0,2,4,7,9,12].forEach((k,i)=>pluck(t+i*.07,74+k,.17,fxB,{d:1.6}));gong(t,.1,fxB);flute(t+.35,86,1,.07,fxB)},
};
return{
  wake(){try{if(!ac){init(new AudioContext());if(want)start(want)}ac.resume()}catch{}},
  music(k){if(bad.has(k))k='walk';if(k===want)return;want=k;if(ac){stop();if(k)start(k)}},
  play(n){if(muted||!ac||!FX[n])return;const t=ac.currentTime;if(t-(last[n]||-1)<(n==='boom'||n==='bolt'?.09:.055))return;last[n]=t;FX[n](t+.005)},
  // wind while riding the sword
  fly(on){if(!ac)return;if(!wind){const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noiseB;s.loop=true;f.type='bandpass';f.frequency.value=520;f.Q.value=.7;g.gain.value=0;s.connect(f).connect(g).connect(fxB);s.start();wind=g}wind.gain.setTargetAtTime(on?.09:0,ac.currentTime,.4)},
  set(m,q){muted=!!m;noMus=!!q;if(ac){out.gain.setTargetAtTime(muted?0:.9,ac.currentTime,.05);mus.gain.setTargetAtTime(noMus?0:.62,ac.currentTime,.15)}},
  suspend(h){if(ac)h?ac.suspend():ac.resume()},
FX}})();
