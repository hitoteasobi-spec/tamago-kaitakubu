export const finish=104, limit=30;
export const course=[
 {x:16,safe:3.8,name:'マンホール',order:[1,6]},
 {x:35,safe:3.0,name:'舗装のつなぎ目',order:[9,2]},
 {x:51,safe:3.6,name:'マンホール',order:[7,0]},
 {x:69,safe:2.65,name:'大きな段差',order:[5,3,8]},
 {x:89,safe:3.2,name:'玄関前の段差',order:[4,6,2]}
];
export const fresh=()=>({x:0,v:0,time:0,next:0,eggs:Array(10).fill(0),event:null,done:false,timeout:false});
export function tick(s,dt,pedal){
 if(s.done||s.timeout||dt<=0)return;
 dt=Math.min(dt,Math.max(0,limit-s.time));
 s.event=null;
 const old=s.v;
 const speed=pedal?7.3:1.5;
 s.v+=(speed-s.v)*(1-Math.exp(-dt*(pedal?1.08:1.94)));
 s.x=Math.min(finish,s.x+(old+s.v)*dt*.5);s.time+=dt;
 while(s.next<course.length&&s.x>=course[s.next].x){
  const b=course[s.next++],over=s.v-b.safe,broken=[];
  if(over>0){
   const n=over>3.3?b.order.length:over>1.55?2:1;
   for(let k=0;k<n;k++){
    const preferred=b.order[k],i=!s.eggs[preferred]?preferred:s.eggs.findIndex(v=>!v);
    if(i<0)break;
    s.eggs[i]=1;broken.push(i);
   }
  }
  s.event={b,broken};s.v*=broken.length?.86:.96;
 }
 if(s.x>=finish){s.done=true;s.v=0;}
 else if(s.time>=limit){s.time=limit;s.timeout=true;s.v=0;}
}
export function result(s){
 const ok=s.eggs.filter(e=>!e).length;
 if(ok===10&&s.time<26)return [ok,'卵界の無事故ドライバー。','10個無傷。しかもまだ夕焼け。'];
 if(ok===10)return [ok,'卵にやさしい帰り道。','10個無傷。段差にしっかりブレーキ。'];
 if(ok>=7)return [ok,'目玉焼き、まだ間に合う。','ヒビの分だけ、段差の記憶が残りました。'];
 if(ok>=3)return [ok,'カゴの中だけ震度５。','ただの帰り道が、卵には大冒険。'];
 if(ok>0)return [ok,'生き残り、よく帰った。','今夜の目玉焼きは早い者勝ち。'];
 return [0,'ただいま、液体です。','スーパーでは、たしか10個ありました。'];
}
