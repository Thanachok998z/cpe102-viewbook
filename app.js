'use strict';
const $=id=>document.getElementById(id), data=window.MAP_DATA||[], reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const faces=[[0,1,2,3],[4,7,6,5],[0,4,5,1],[3,2,6,7],[0,3,7,4],[1,5,6,2]];
const all=data.flatMap(o=>o.points), lo=[0,1,2].map(i=>Math.min(...all.map(p=>p[i]))), hi=[0,1,2].map(i=>Math.max(...all.map(p=>p[i]))), center=lo.map((n,i)=>(n+hi[i])/2), span=Math.max(1,hi[0]-lo[0],hi[2]-lo[2]);
$('objcount').textContent=data.length+' MESHES / UNITY SOURCE';
const detail=document.createElement('canvas');detail.setAttribute('aria-label','Interactive Unity blockout 3D map');detail.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:1;touch-action:none';$('mapwindow').append(detail);
function viewer(canvas,hero){let ctx=canvas.getContext('2d'),angle=-.72,tilt=.68,zoom=1,drag=false,lastX=0,lastY=0,manual=false;
 function reset(){angle=-.72;tilt=.68;zoom=1;manual=false}
 canvas.addEventListener('pointerdown',e=>{if(e.button!==0)return;drag=true;manual=true;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId)});
 canvas.addEventListener('pointermove',e=>{if(!drag)return;angle+=(e.clientX-lastX)*.009;tilt=Math.max(.23,Math.min(1.23,tilt+(e.clientY-lastY)*.006));lastX=e.clientX;lastY=e.clientY});
 for(const ev of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(ev,()=>drag=false);
 canvas.addEventListener('wheel',e=>{if(hero&&$('intro').hidden)return;e.preventDefault();manual=true;zoom=Math.min(3,Math.max(.45,zoom*Math.exp(-e.deltaY*.001)))},{passive:false});
 function draw(t){let r=canvas.getBoundingClientRect();if(!r.width||!r.height||(!hero&&(r.bottom<0||r.top>innerHeight))){requestAnimationFrame(draw);return}
 let dpr=Math.min(devicePixelRatio||1,1.75),W=r.width,H=r.height,w=Math.round(W*dpr),h=Math.round(H*dpr);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
 let a=angle+(manual||reduce?0:Math.sin(t*.00019)*.22),ca=Math.cos(a),sa=Math.sin(a),ct=Math.cos(tilt),st=Math.sin(tilt);
 let scale=Math.min(W*(hero&&W>720?.68:.90),H*.83)/span*zoom, ox=W*(hero&&W>720?.72:.5),oy=H*(hero&&W>720?.57:hero?.27:.52);
 function proj(v){let x=v[0]-center[0],y=v[1]-center[1],z=v[2]-center[2],rx=x*ca-z*sa,rz=x*sa+z*ca;return [ox+rx*scale,oy+(-y*ct+rz*st)*scale,y*st+rz*ct]}
 function line(a,b,col){ctx.strokeStyle=col;ctx.lineWidth=.65;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke()}
 let ground=lo[1]-.15, step=span/16;
 for(let i=-12;i<=12;i++){let x=center[0]+i*step,z=center[2]+i*step;line(proj([x,ground,center[2]-12*step]),proj([x,ground,center[2]+12*step]),'#ff26351c');line(proj([center[0]-12*step,ground,z]),proj([center[0]+12*step,ground,z]),'#ff26351c')}
 let polys=[];for(let o of data){if(/ceiling|roof/i.test(o.name))continue;let vs=o.points.map(proj),floor=/floor|ground|ceiling/i.test(o.name),wall=/wall|door|column/i.test(o.name);for(let j=0;j<6;j++){let p=faces[j].map(i=>vs[i]);let area=(p[1][0]-p[0][0])*(p[2][1]-p[0][1])-(p[1][1]-p[0][1])*(p[2][0]-p[0][0]);if(Math.abs(area)<.2)continue;polys.push({p,z:p.reduce((n,v)=>n+v[2],0)/4,j,floor,wall})}}
 polys.sort((a,b)=>a.z-b.z);for(let f of polys){let top=f.j===3;ctx.beginPath();ctx.moveTo(...f.p[0].slice(0,2));for(let v of f.p.slice(1))ctx.lineTo(v[0],v[1]);ctx.closePath();ctx.fillStyle=f.floor?(top?'#39131a':'#1b0e13'):f.wall?(top?'#8c2633':'#39131a'):(top?'#b13a45':'#4b1821');ctx.fill();ctx.strokeStyle=f.floor?'#a13a444d':f.wall?'#f443527f':'#ff6d768c';ctx.lineWidth=hero?.75:1;ctx.stroke()}
 let scan=(t*.001%1);if(!reduce){let yy=H*(.16+.64*scan);let g=ctx.createLinearGradient(0,yy-20,0,yy+20);g.addColorStop(0,'transparent');g.addColorStop(.5,'#ff344414');g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.fillRect(0,yy-20,W,40)}
 requestAnimationFrame(draw)}
 if(data.length)requestAnimationFrame(draw);return {reset}}
const v1=viewer($('map'),true),v2=viewer(detail,false);$('reset').onclick=()=>v2.reset();
let audio=null,sound=false;function beep(freq=200,len=.065,type='triangle',vol=.035){if(!sound||!audio)return;try{let o=audio.createOscillator(),g=audio.createGain(),n=audio.currentTime;o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(vol,n);g.gain.exponentialRampToValueAtTime(.001,n+len);o.connect(g).connect(audio.destination);o.start();o.stop(n+len)}catch{}}
$('sound').onclick=async()=>{sound=!sound;if(sound){try{audio??=new (window.AudioContext||window.webkitAudioContext)();await audio.resume();beep(380,.1)}catch{sound=false}}$('sound').textContent='◉ SOUND '+(sound?'ON':'OFF');$('sound').setAttribute('aria-pressed',String(sound))};
const letters='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789', key='CPE40 B07';let token=0,mode='intro';
const pause=ms=>new Promise(r=>setTimeout(r,reduce?Math.min(ms,45):ms));
function flash(){if(reduce)return;$('flash').classList.remove('active');void $('flash').offsetWidth;$('flash').classList.add('active')}
function show(which){mode=which;$('intro').hidden=which!=='intro';$('gate').hidden=which!=='gate';$('website').hidden=which!=='main';$('nav').hidden=which!=='main';window.scrollTo(0,0)}
function log(s){let d=document.createElement('div');d.textContent='> '+s;$('log').append(d)}
function setRotor(s){Array.from($('rotors').children).forEach((r,i)=>r.textContent=s[i]||letters[Math.floor(Math.random()*letters.length)])}
function finishAuth(){setRotor('B07');$('typed').textContent=key;log('ACCESS KEY MATCHED / AUTHENTICATION COMPLETE');$('bar').style.width='100%';$('gateStatus').textContent='ACCESS GRANTED — AWAITING RUN COMMAND';$('run').hidden=false;$('run').disabled=false;$('skip').hidden=true;$('run').focus();beep(520,.15)}
let running=false;
async function play(){if(mode!=='intro')return;let seq=++token;running=false;show('gate');flash();$('skip').hidden=false;$('skip').textContent='SKIP ANIMATION >>';$('run').hidden=true;$('run').disabled=false;$('run').innerHTML='RUN <span class="arrow">↗</span>';$('typed').textContent='';$('log').replaceChildren();$('bar').style.width='0%';$('gateStatus').textContent='INITIALIZING...';$('rotors').replaceChildren();for(let i=0;i<3;i++){let r=document.createElement('div');r.className='rotor';$('rotors').append(r)}setRotor('???');beep(120,.2,'sawtooth',.02);
for(const [i,msg] of ['BOOTING ENIGMA INTERFACE...','ALIGNING ROTOR ASSEMBLY I / II / III','SCANNING ENCRYPTED SIGNAL...','ESTABLISHING CPE102 EXPLORATION CHANNEL'].entries()){for(let k=0;k<5;k++){await pause(165);if(seq!==token)return;setRotor('');beep(140+i*45+k*12,.04)}log(msg);$('bar').style.width=(i+1)*8+'%';}
$('gateStatus').textContent='DECODING ACCESS KEY...';for(let i=0;i<key.length;i++){for(let k=0;k<6;k++){await pause(105);if(seq!==token)return;setRotor('');$('typed').textContent=key.slice(0,i)+(key[i]===' '?' ':letters[Math.floor(Math.random()*letters.length)]);beep(130+k*55,.035)}$('typed').textContent=key.slice(0,i+1);$('bar').style.width=34+((i+1)/key.length)*56+'%';await pause(360);if(seq!==token)return}
$('gateStatus').textContent='VERIFYING CHECKSUM / B07...';await pause(1100);if(seq!==token)return;finishAuth();await pause(140);if(seq===token)beep(780,.23)}
function enterMain(){running=false;location.href='members.html'}
$('play').onclick=play;$('skip').onclick=()=>{if(mode!=='gate')return;++token;if(running){enterMain();return}if($('run').hidden)finishAuth()};$('cancel').onclick=()=>{++token;running=false;show('intro');$('play').focus()};$('run').onclick=async()=>{if(mode!=='gate'||$('run').hidden||$('run').disabled)return;let seq=++token;running=true;$('run').disabled=true;$('run').textContent='EXECUTING...';$('skip').hidden=false;$('skip').textContent='SKIP TRANSITION >>';$('gateStatus').textContent='UNLOCKING THE ARCHIVE...';beep(80,.45,'sawtooth',.025);await pause(850);if(seq!==token)return;$('gateStatus').textContent='OPENING THE DOOR...';beep(160,.5,'triangle',.03);await pause(850);if(seq!==token)return;$('gateStatus').textContent='LOADING CPE102 VIEWBOOK...';flash();await pause(800);if(seq!==token)return;enterMain()};$('replay').onclick=()=>{++token;show('intro');v1.reset();$('play').focus()};document.addEventListener('keydown',e=>{if(e.key==='Escape'&&mode==='gate')$('cancel').click()});
