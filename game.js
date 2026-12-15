import {course,finish,limit,fresh,tick,result} from './ride.js';
const $=id=>document.getElementById(id), cv=$('road'), c=cv.getContext('2d'), W=400,H=550;
const cn=Math.cos, sn=Math.sin, PI=Math.PI, TAU=PI*2, clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let ride=fresh(),mode='intro',pointer=null,key=false,last=0,now=0,jolt=0,broken=0,reveal=0,ac,noiseBuffer,shellBuffer;
function grad(x,y,u,v,st){const g=c.createLinearGradient(x,y,u,v);for(const [t,col] of st)g.addColorStop(t,col);return g;}
function rect(x,y,w,h,r,col){c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();}
function poly(points,col){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=col;c.fill();}
function ellipse(x,y,a,b,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,0,0,TAU);c.fill();}
function line(points,col,w=1,cap='round'){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=col;c.lineWidth=w;c.lineCap=cap;c.lineJoin='round';c.stroke();}
function text(value,x,y,size,col='#fff2cd',weight=850){
 c.font=weight+' '+size+'px system-ui,sans-serif';c.textAlign='center';c.fillStyle=col;c.fillText(value,x,y);
}
const rnd=i=>{const n=sn(i*92.375+17)*43758.34;return n-Math.floor(n);};
const bend=x=>12*sn(x*.055)-6*sn(x*.115);
function view(z){
 const depth=1/(1+Math.max(-1.1,z)*.137), y=138+314*depth;
 return {x:200+ (bend(ride.x+z)-bend(ride.x))*2.1*(1-depth),y,d:depth};
}
function loc(x,z){const p=view(z);return [p.x+x*p.d,p.y];}
function quad(a,b,z,w,col){poly([loc(a,z),loc(b,z),loc(b,w),loc(a,w)],col);}
const wall=['#b89674','#d7b38b','#cab49a','#ad9c83','#d8a77f'];
function house(z,side,i){
 const v=view(z),d=v.d, x=v.x+side*(182+rnd(i*7)*29)*d, y=v.y;
 const w=(66+rnd(i*2)*45)*d, h=(88+rnd(i*9)*52)*d, aw=x-w*.5, top=y-h;
 if(y>540&&side<0)return;
 rect(aw+6*d,y-2*d,w*1.17,9*d,1,'#63493337');
 poly([[aw,top+16*d],[x+w*.5,top+13*d],[x+w*.5,y],[aw,y]],wall[i%wall.length]);
 poly([[aw,top+16*d],[x-side*9*d,top-19*d],[x+w*.57,top+13*d]],i%3===0?'#775c5b':'#585c60');
 for(let k=0;k<2;k++){
  const gx=aw+(13+30*k)*d,gy=top+34*d;
  rect(gx,gy,19*d,23*d,1,'#655b52');rect(gx+2*d,gy+2*d,15*d,18*d,1,'#fae5a8');
  line([[gx+9*d,gy],[gx+9*d,gy+22*d]],'#93775b',1*d);
 }
 rect(x-9*d,y-30*d,18*d,30*d,1,'#785d51');
 if(i%3!==1){let tx=x-side*w*.50;rect(tx-2*d,y-34*d,4*d,34*d,1,'#6d6251');ellipse(tx,y-40*d,17*d,23*d,'#61754c');ellipse(tx-5*d,y-46*d,10*d,14*d,'#7b8853');}
}
function background(){
 c.fillStyle=grad(0,0,0,340,[[0,'#9baea1'],[.43,'#efba85'],[.69,'#ffe7a9'],[1,'#b09874']]);c.fillRect(0,0,W,H);
 ellipse(294,81,33,33,'#fff0ba52');ellipse(294,81,23,23,'#ffedb3');
 for(let j=0;j<7;j++){let x=(j*103+27-ride.x*.39+610)%470-32, y=52+rnd(j+18)*67;ellipse(x,y,28+rnd(j)*33,3+rnd(j)*4,'#ffead193');}
 poly([[0,155],[45,106],[93,145],[147,119],[183,149],[213,130],[270,150],[335,114],[400,151],[400,219],[0,219]],'#868c73');
 for(let i=0;i<27;i++){const x=i*17,y=164-rnd(i*4)*30;rect(x,y,13+rnd(i)*13,44,1,i%2?'#8f9076':'#a39b7a');}
 c.fillStyle=grad(0,157,0,550,[[0,'#a9a178'],[1,'#8c875e']]);c.fillRect(0,165,400,390);
 for(let z=58;z>-2.7;z-=2){
  quad(-132,132,z,z-2.15,'#6d7470');quad(-153,-132,z,z-2.15,'#c9b284');quad(132,154,z,z-2.15,'#c9b284');
  quad(-133,-130,z,z-2.15,'#e7cf9c');quad(130,133,z,z-2.15,'#e7cf9c');
  quad(-129,-125,z,z-2.15,'#535c5a66');quad(125,129,z,z-2.15,'#535c5a66');
 }
 for(let i=Math.ceil((ride.x+57)/6);i>=Math.floor(ride.x/6);i--){
  const z=i*6-ride.x;if(z< -2.4)continue;
  quad(-2,2,z,z+1.95,'#e9d6a4bb');
  if(i%2!==0)quad(-153,-132,z,z+.12,'#a68d69');
 }
 for(let i=Math.ceil((ride.x+56)/6.3);i>=Math.floor(ride.x/6.3);i--){
  let z=i*6.3-ride.x;if(z< -2)continue;house(z,-1,i+1);house(z+1.4,1,i+43);
 }
 for(let i=0;i<64;i++){const w=Math.floor(ride.x)+Math.floor(i/2)*1.7, z=w-ride.x+rnd(i)*.9;if(z<0||z>51)continue;
  const [x,y]=loc((rnd(i+2)-.5)*246,z);rect(x,y,view(z).d*(1+rnd(i+3)*4),.75,0,'#f1c68c42');
 }
}
function bumps(){
 for(let i=course.length-1;i>=0;i--){
  const b=course[i],z=b.x-ride.x;if(z< -2||z>52)continue;
  if(b.name==='マンホール'){
   const p=view(z);ellipse(p.x,p.y,36*p.d,8.5*p.d,'#3f4643');ellipse(p.x,p.y-1.5*p.d,31*p.d,6.8*p.d,'#82877b');
   for(let k=-2;k<=2;k++)line([[p.x+(k*11-5)*p.d,p.y-3*p.d],[p.x+(k*11+3)*p.d,p.y+2*p.d]],'#525b56',1.3*p.d);
  }else{
   quad(-124,124,z+.8,z-.28,'#494941');quad(-124,124,z+.84,z+.07,'#c58950');
   for(let j=-119;j<124;j+=24)quad(j,j+11,z+.73,z+.21,'#efd28c');
  }
 }
 const z=finish-ride.x;
 if(z>=-1&&z<45){
  const v=view(z), x=v.x,y=v.y,d=v.d;
  quad(-130,130,z,z+.75,'#e8cc90');
  line([[x-111*d,y],[x-111*d,y-114*d],[x+111*d,y-114*d],[x+111*d,y]],'#4e5d42',5*d);
  rect(x-51*d,y-124*d,102*d,23*d,5*d,'#324e3a');text('ただいま',x,y-107*d,16*d);
 }
}
function carton(x,y,sc,open=false){
 c.save();c.translate(x,y);c.scale(sc,sc);
 ellipse(0,36,138,28,'#1e2b245e');
 if(open){rect(-142,-137,284,91,16,'#957954');rect(-135,-132,270,82,14,grad(0,-132,0,-48,[[0,'#decba0'],[1,'#a99069']]));
 for(let i=0;i<5;i++){const x=-104+i*52;rect(x-14,-121,28,55,9,'#c0a781');line([[x-8,-111],[x+8,-111]],'#edddbd',2);}
 text('たまご  /  10個入',0,-77,15,'#766248',800);}
 rect(-144,-54,288,109,17,grad(0,-54,0,55,[[0,'#ead7a7'],[.5,'#c7aa7b'],[1,'#9a7954']]));
 for(let i=0;i<10;i++){
  const a=-104+(i%5)*52,b=-26+Math.floor(i/5)*50;
  ellipse(a,b+5,23,20,'#7d6348');ellipse(a,b+4,21,18,'#b89a70');
  let g=grad(a-13,b-17,a+15,b+18,[[0,'#fff5d8'],[.58,'#f3d9a9'],[1,'#ba925f']]);
  if(open&&ride.eggs[i]){
   ellipse(a,b+8,18,11,'#f0c36e');ellipse(a+4,b+6,8,6,'#e99c39');
   poly([[a-16,b+4],[a-19,b-5],[a-14,b-14],[a-9,b-7],[a-3,b-12],[a+3,b-4],[a+9,b-8],[a+13,b-1],[a+17,b+6],[a+7,b+10],[a-8,b+10]],g);
   line([[a-14,b-6],[a-4,b-1],[a-8,b+4]],'#996448',1.6);
  }else{ellipse(a,b,17,21,g);ellipse(a-5,b-8,5,4,'#fffaf099');}
 }
 if(!open){
  rect(-145,-54,290,106,17,'#fbf4d866');
  line([[-133,30],[-133,-24],[-129,-40],[124,-40],[137,-26],[137,33]],'#fff2d4b0',2);
  rect(-52,-13,104,31,7,'#e6d2a2');text('たまご',0,8,15,'#735837');line([[-114,41],[114,41]],'#fff5d9bc',2);
 }
 c.restore();
}
function bike(){
 const strength=reduced?0:jolt;
 const j=sn(now*44)*strength*10, p=reduced?0:sn(now*ride.v*1.4)*ride.v*.32;
 c.save();c.translate(200,456+j+p);c.rotate(strength*.065*sn(now*32));
 ellipse(0,-1,160,39,'#3545378a');
 line([[-171,80],[-144,56],[-98,54],[-54,74],[55,74],[97,55],[143,56],[172,80]],'#26473e',15);
 line([[-170,78],[-144,53],[-98,50],[-54,69],[55,69],[97,51],[143,53],[172,78]],'#a4b09a',4);
 for(const x of [-160,160]){line([[x-14,76],[x+12,70]],'#335248',18);line([[x-12,73],[x+10,68]],'#819078',3);}
 rect(-159,-76,318,115,23,'#394c40');
 rect(-151,-67,302,100,17,'#59634a');carton(0,-19,.97);
 for(let i=0;i<=20;i++){let x=-151+i*15.1;line([[x,22],[x*.90,67]],'#283e36',2.7);}
 for(let j=0;j<5;j++)line([[-153+j*3,23+j*9],[151-j*3,23+j*9]],j%2?'#67745a':'#3d5547',2);
 line([[-149,23],[-141,67],[138,67],[151,23]],'#253e36',4);
 line([[-146,25],[147,25]],'#8b9471',3);
 if(broken>0&&strength>.2){text('ピキッ',111,-93-strength*17,20,'#fff2c7');}
 c.restore();
}
function indoor(){
 c.fillStyle=grad(0,0,0,550,[[0,'#cdb48c'],[.5,'#f0d7a7'],[1,'#c19c70']]);c.fillRect(0,0,W,H);
 for(let i=0;i<15;i++){let y=i*43+14;line([[0,y],[400,y]],'#8b63464c',2);for(let j=0;j<16;j++){let x=rnd(j+i*19)*400,dy=2+rnd(j*5+i)*35;line([[x,y+dy],[Math.min(400,x+10+rnd(j*9)*96),y+dy]],'#98684232',.75);}}
 poly([[16,61],[384,90],[360,398],[46,382]],'#7c8b5a');
 poly([[22,69],[375,98],[354,390],[54,375]],'#b6bb7f');
 for(let k=0;k<17;k++){const u=k/16;line([[34+334*u,87+20*u],[62+283*u,366+14*u]],'#5f724249',1.5);}
 if(mode==='result'){
  const a=clamp(reveal/.48,0,1),b=reduced?1:1-Math.pow(1-a,3);c.globalAlpha=b;carton(200,234+13*(1-b),1.10,true);c.globalAlpha=1;
  const ok=ride.eggs.filter(e=>!e).length;text(ok+' 個、無事。',200,336,23,'#304536');
 }else carton(200,347,1.10);
}
// Original effects synthesized in the browser; no audio downloads.
function unlockAudio(){
 try{
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!Audio)return;
  ac??=new Audio();
  if(ac.state!=='running')ac.resume().catch(()=>{});
 }catch{}
}
function sound(effect){
 if(ac?.state!=='running')return;
 try{
  const t=ac.currentTime;
  function note(type,hz,end,vol,duration,delay=0){
   const at=t+delay,o=ac.createOscillator(),g=ac.createGain();o.type=type;
   o.frequency.setValueAtTime(hz,at);o.frequency.exponentialRampToValueAtTime(end,at+duration*.8);
   g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(vol,at+.008);g.gain.exponentialRampToValueAtTime(.0001,at+duration);
   o.connect(g);g.connect(ac.destination);o.start(at);o.stop(at+duration+.01);
  }
  function rustle(hz,vol,duration,delay=0,attack=.01,q=.85){
   if(!noiseBuffer){
    noiseBuffer=ac.createBuffer(1,Math.ceil(ac.sampleRate*.25),ac.sampleRate);
    const data=noiseBuffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
   }
   const at=t+delay,o=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();
   o.buffer=noiseBuffer;f.type='bandpass';f.frequency.value=hz;f.Q.value=q;
   g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(vol,at+attack);g.gain.exponentialRampToValueAtTime(.0001,at+duration);
   o.connect(f);f.connect(g);g.connect(ac.destination);o.start(at,0,duration);
  }
  if(effect==='crack'){
   // First shell transient from Freesound #244735, redistributed as CC0:
   // https://soundofyoutube.com/sfx/eggshell-cracking-and-peeling-sounds-244735
   // Trimmed and filtered to exclude the heavier impact and peeling.
   if(!shellBuffer){
    const pcm=atob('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');
    shellBuffer=ac.createBuffer(1,pcm.length/2,24000);
    const output=shellBuffer.getChannelData(0);
    for(let i=0;i<output.length;i++){
     const sample=pcm.charCodeAt(2*i)|(pcm.charCodeAt(2*i+1)<<8);
     output[i]=(sample<<16>>16)/32768;
    }
   }
   const snap=ac.createBufferSource();snap.buffer=shellBuffer;snap.connect(ac.destination);snap.start(t);
  }
  else if(effect==='home'){note('sine',660,600,.074,.18);note('sine',880,800,.076,.23,.11)}
  else if(effect==='open'){note('triangle',320,160,.105,.085);rustle(1220,.32,.16);rustle(1780,.19,.13,.08)}
 }catch{}
}
function setPanel(m){
 mode=m;$('intro').hidden=m!=='intro';$('arrived').hidden=m!=='arrived';$('summary').hidden=m!=='result';$('late').hidden=m!=='late';$('hud').hidden=m!=='ride';
}
function start(){
 ride=fresh();jolt=0;broken=0;pointer=null;key=false;setPanel('ride');
 cv.focus({preventScroll:true});
 unlockAudio();
}
function openPack(){
 unlockAudio();sound('open');
 reveal=0;const [ok,name,desc]=result(ride);
 $('tally').replaceChildren();const tag=document.createElement('strong');tag.textContent=ok+' / 10個';$('tally').append(tag,'　'+ride.time.toFixed(1)+'秒');
 $('award').textContent=name;$('comment').textContent=desc;setPanel('result');
 $('tip').textContent='割らずに、もっと早く帰れる？';$('retry').focus({preventScroll:true});
}
function hud(){
 const bump=course[ride.next],remain=bump?bump.x-ride.x:1000;
 const alert=remain<10&&!!bump;
 $('dist').textContent='家まで '+Math.ceil(finish-ride.x)+' m';
 const remainTime=Math.max(0,Math.ceil(limit-ride.time));
 $('time').textContent='残り '+remainTime+' 秒'; $('time').dataset.danger=String(remainTime<=8);$('speed').textContent=Math.round(ride.v*3.6)+' km/h';
 $('speed').dataset.danger=String(alert&&ride.v>bump.safe);
 $('tip').textContent=alert?bump.name+'まで '+Math.ceil(remain)+'m。'+(ride.v>bump.safe?' 指を離そう！':' そのままゆっくり。'):'長押しでこぐ　・　離すと減速';
}
function frame(t){
 const dt=last?clamp((t-last)/1000,0,.045):0;last=t;now+=dt;
 if(!document.hidden){
  if(mode==='ride'){
   tick(ride,dt,pointer!==null||key);
   if(ride.event){broken=ride.event.broken.length;jolt=broken?.79+broken*.2:.19;if(broken)sound('crack');}
   jolt=Math.max(0,jolt-dt*1.85);hud();
   if(ride.done){sound('home');clear();setPanel('arrived');$('open').focus({preventScroll:true});$('tip').textContent='家に着いた！ パックを開けよう。';}
   else if(ride.timeout){clear();$('left').textContent='家まであと '+Math.ceil(finish-ride.x)+' m。卵のパックは開けられず。';setPanel('late');$('again').focus({preventScroll:true});$('tip').textContent='平らな道はこいで、段差の前だけ減速。';}
  }else if(mode==='result')reveal+=dt;
  c.setTransform(2,0,0,2,0,0);
  if(mode==='arrived'||mode==='result')indoor();
  else{background();bumps();bike();}
 }
 requestAnimationFrame(frame);
}
function clear(){pointer=null;key=false;}
$('limit').textContent=limit+'秒';$('start').onclick=start;$('retry').onclick=start;$('again').onclick=start;$('open').onclick=openPack;
cv.addEventListener('pointerdown',e=>{
 if(mode!=='ride'||pointer!==null||e.button!==0)return;
 e.preventDefault();unlockAudio();pointer=e.pointerId;cv.setPointerCapture(e.pointerId);
});
for(const name of ['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(name,e=>{if(pointer===e.pointerId)pointer=null;});
window.addEventListener('keydown',e=>{if(mode==='ride'&&(e.code==='Space'||e.code==='ArrowUp')){e.preventDefault();key=true;}});
window.addEventListener('keyup',e=>{if(e.code==='Space'||e.code==='ArrowUp'){key=false;}});
window.addEventListener('blur',clear);document.addEventListener('visibilitychange',clear);
setPanel('intro');requestAnimationFrame(frame);
