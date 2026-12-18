// The lines form a sequence of moving surfaces in space. An action is
// represented by a single travelling pulse. A boundary can stop its path.
(()=>{
'use strict';
const $=s=>document.querySelector(s), canvas=$('#light'),ctx=canvas.getContext('2d'),story=$('.field'),header=$('header'),button=$('#motion'),menu=$('#burger'),low=matchMedia('(prefers-reduced-motion: reduce)');
const cos=Math.cos, sin=Math.sin, tau=Math.PI*2, mix=(a,b,t)=>a+(b-a)*t, sat=x=>Math.max(0,Math.min(1,x));
const smooth=x=>sat(x)**2*(3-2*sat(x)),gauss=x=>Math.exp(-x*x);
let seed=73;const rnd=()=>((seed=seed*16807%2147483647)-1)/2147483646;
const small=$('#mini-light'), portrait=matchMedia('(max-width:800px),(max-aspect-ratio:9/10)');
let W=0,H=0,time=.23,prev=0,raf=0,paused=low.matches,visible=true,progress=0,mouseX=0,mouseY=0,px=0,py=0;
let choice='wait',decision=-10,open=0,denial=0,uncertain=0,artWidth=0;
const colors=['#ffc177','#67efd6','#95ccff','#fff1bb','#ff9853'];
const stamps=colors.map(c=>{
 let e=document.createElement('canvas');e.width=e.height=128;
 let g=e.getContext('2d'),r=g.createRadialGradient(64,64,0,64,64,64);
 for(let [pos,a] of [[0,'ff'],[.028,'fe'],[.06,'bc'],[.17,'48'],[.36,'1f'],[.7,'06'],[1,'00']])r.addColorStop(pos,c+a);
 g.fillStyle=r;g.fillRect(0,0,128,128);return e
});
function light(x,y,r,idx,alpha,ratio=1){
 ctx.globalAlpha=sat(alpha);ctx.drawImage(stamps[idx],x-r,y-r*ratio,2*r,2*r*ratio)
}
const motes=Array.from({length:1120},()=>[rnd(),rnd(),rnd(),rnd(),rnd(),rnd()]);
const thread=Array.from({length:102},(_,i)=>[i/101,rnd(),rnd(),rnd()]);
const cuts=[[],[],[]];
const span=84,rows=49;
for(let a of cuts)for(let i=0;i<=rows;i++)a.push(new Float32Array((span+1)*2));
const dust=Array.from({length:370},()=>[rnd(),rnd(),rnd(),rnd()]);

function axis(x){return 542-.215*x+18*sin(.008*x+time*.6)+py*12}
function gate(k){
 const pass=k<2?1:open, col=k===0||k===2&&open>.65?1:0;
 const a=cuts[k],x0=[266,478,693][k]+px*(k-1)*18,y0=axis(x0);
 const baseR=[248,308,265][k], phi=[-.19,-.135,-.075][k]+.09*sin(time*.36+k*1.8)+px*.075+progress*.19;
 const ca=cos(phi),sa=sin(phi), breath=time*.38+k*1.3;
 const R=baseR*(1+sin(breath)*.047+progress*.03);
 // A pleated double curve. Rotating the profile opens a narrow waist.

 for(let n=0;n<=rows;n++){
  const u=n/rows,l=a[n],b=(u-.5),thick=sin(u*Math.PI),d=sin(u*tau+breath);
  const phase=breath+b*2.2, turn=.25*pass+.1*sin(phase);
  for(let j=0;j<=span;j++){
   const ang=(j/span)*tau, s=sin(ang),c=cos(ang);
   const warp=1+.092*sin(3*ang+phase)+.05*cos(2*ang-phase);
   const r=R*warp*(1.045-.39*u+.098*sin(tau*u+ang*2+breath)+.082*c);
   const x=r*(c*(.38+.1*sin(ang+phase))+.092*sin(ang*2+phase)) + 56*b+.11*r*s*d+cos(ang*2-time*.47)*turn*r*.34;
   const y=s*r*(.91+.09*thick)+R*b*.108+R*.07*cos(3*ang+phase);
   const z=c*r*.76+thick*20, persp=1320/(1320-z);
   l[j*2]=x0+(x*ca-y*sa)*persp;
   l[j*2+1]=y0+(x*sa+y*ca)*persp;
  }
 }
 light(x0,y0,R*1.72,col,.18,1.25);
}
function shells(k,front){
 const a=cuts[k],col=k===0?1:k===1?0:open>.72?1:0;
 const last=front?span*.25:span*.75,first=front?-span*.25:span*.25;

 for(let n=0;n<=rows;n++){
  let l=a[n],u=n/rows;
  const highlight=Math.pow(.5+.5*sin(time*.87-u*9+k*1.6),5);
  ctx.beginPath();for(let j=first;j<=last;j++){
   let h=2*((j+span)%span);
   if(j===first)ctx.moveTo(l[h],l[h+1]);else ctx.lineTo(l[h],l[h+1])
  }
  ctx.lineWidth=n%11===0?1.53:.87;
  ctx.strokeStyle=colors[n%11===0?3:(k===2&&(n<15||denial>.48)?4:col)];
  ctx.globalAlpha=(.159+.20*highlight+.25*(n%11===0)+.29*(n===rows||n===0))*(front?.96:.57);
  ctx.stroke();
 }
 for(let i=0;i<motes.length;i++){
  let [f,u,q,v,g,p]=motes[i],idx=(f+time*(.008+q*.006)+k*.125)%1;
  if((idx<.25||idx>=.75)!==front)continue;
  let l=a[Math.round(u*rows)],j=idx*span,h=2*Math.floor(j),w=j%1;
  let stray=(1-v)**9*73;
  let x=mix(l[h],l[h+2],w)+stray*(q-.46),y=mix(l[h+1],l[h+3],w)+stray*(g-.46);
  let alpha=(.54+.27*sin(time*2+g*56)+.38*gauss((idx-.275)*9))*(front?1:.55);
  ctx.globalAlpha=sat(alpha);ctx.fillStyle=colors[p>.36?col:3];
  let sz=.58+v**6*1.86;ctx.fillRect(x,y,sz,sz);
  if(v>.969)light(x,y,10+p*22,col,alpha*.97)
 }
 for(let i=0;i<6;i++){
  const j=((time*(i%2?.040:.052)+k*.42+i/6)%1)*span;
  if((j<span/4||j>=span*.75)!==front)continue;
  const h=Math.floor(j)*2,l=a[i*9],x=mix(l[h],l[h+2],j%1),y=mix(l[h+1],l[h+3],j%1);
  light(x,y,44,col,.66);light(x,y,13,3,.8)
 }
}
function stream(end,advance){
 const current=ctx.createLinearGradient(0,0,1080,0);
 current.addColorStop(0,'#388e9600');current.addColorStop(.155,'#50e2c6');
 current.addColorStop(.36,'#8ddad6');current.addColorStop(.55,'#ffc178');
 current.addColorStop(.73,'#ffe0a3');current.addColorStop(.91,uncertain>.5?'#7895ae24':'#a4f8dc');current.addColorStop(1,'#a4f8dc00');
 const pulse=(time*.19)%1;
 const P=(x,t,r,b)=>{
  let s=x*.012-time*.8;
  const p=(x-95)*.004;
  const amp=13+75*gauss((x-83)/121)+26*gauss((x-384)/78)+24*gauss((x-570)/64)+87*gauss((x-955)/113);
  return axis(x)+amp*(sin(s+t*4.5+b*.2)*.49+cos(p*4-t*4+time*.56)*.24+(t-.5)*.92)+9*(r-.5)+(.97-advance)*gauss((x-674)/36)*sin(t*7+time)*25;
 };
 for(let i=0;i<thread.length;i++){
  let [u,r,b,h]=thread[i];
  let stop=end+(1-advance)*(h-.5)*32;
  ctx.strokeStyle=current;ctx.lineWidth=i%14===0?1.5:.78;ctx.globalAlpha=.047+.082*b+.13*(i%14===0);
  ctx.beginPath();
  for(let j=0;j<=93;j++){let x=stop*j/93,y=P(x,u,r,b);if(j===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)}
  ctx.stroke();
  let v=(r+time*(.12+.16*h))%1,x=v*end,y=P(x,u,r,b);
  if(x>36){let strength=sat(v*6)*(.35+h*.5)*(1-uncertain*sat((x-710)/230));light(x,y,8+h*23,x<400?1:0,strength);ctx.fillStyle='#fff6dc';ctx.fillRect(x,y,1.55,1.55)}
 }
 const p=pulse*end;
 light(p,axis(p),128,1,.4*sat(p/140),.53);
 const exhaustion=(1-advance)*(1-denial*.8);
 if(exhaustion>.015){
  const sy=axis(end);light(end,sy,210,0,.64*exhaustion);light(end,sy,102,4,.94*exhaustion);light(end,sy,184,3,.83*exhaustion,.055);
  for(let i=0;i<dust.length;i++){
   let [u,r,b,v]=dust[i],s=(u+time*(.24+.21*b))%1, w=s*s;
   let x=end-93*w*b+sin(b*83+time*.77+w*5)*8;
   let y=sy+((v-.5)*2)*(4+133*w)+12*sin(time*2+b*6);
   ctx.globalAlpha=(1-s)*exhaustion;ctx.fillStyle=colors[r>.52?3:0];ctx.fillRect(x,y,b*1.7+1,b*1.7+1)
  }
 }
}
function draw(){
 const dpi=Math.min(devicePixelRatio||1,1.65),w=Math.min(1660,Math.round(artWidth*dpi));
 if(!w)return;
 if(w!==W){W=canvas.width=w;H=canvas.height=Math.round(w*5/6)}
 ctx.setTransform(W/1080,0,0,H/900,0,0);ctx.clearRect(0,0,1080,900);
 ctx.globalCompositeOperation='lighter';
 for(let k=2;k>=0;k--){gate(k);shells(k,false)}
 stream(685+open*386-174*denial,open);
 if(denial>0){const y=axis(681);light(681,y,77,4,denial*.69);light(681,y,156,4,denial*.37,.12)}
 if(uncertain>.01)for(let i=0;i<110;i++){const [a,b,c]=motes[i],q=(a+time*.14)%1,x=721+284*q;light(x,axis(x)+(b-.5)*q*158,12+c*12,0,uncertain*(1-q)*.72)}
 if(choice==='yes'&&progress>.49&&open>.96){
   const pos=(time-decision-1.03)%3.9;
   if(pos>=0&&pos<2){const x=1004-426*pos;light(x,axis(x),126,1,sin(Math.PI*pos/2),.48);light(x,axis(x),41,3,sin(Math.PI*pos/2))}
 }
 for(let k=2;k>=0;k--)shells(k,true);
 if(open>.02){let x=685+open*327;light(x,axis(x),140,3,(1-open)*2,.6);light(x,axis(x),52,1,open*(1-open)*4)}
 ctx.globalAlpha=1;
 if(portrait.matches&&progress>.01){
  const c=small.getContext('2d');
  if(small.width!==W){small.width=W;small.height=H}
  c.clearRect(0,0,W,H);c.drawImage(canvas,0,0);
 }
}
const stages={
 wait:['Approval required','The calendar still says 10 AM. Sabina can suggest a time, but your rule requires approval to move the visit.','No change','The request is recorded. No update is sent to the calendar.'],
 yes:['Approved once','Your approval is for today’s visit at 2 PM. The permit can be used once and cannot move another appointment.','Confirmed for 2 PM','The calendar saved the new time. With a record of that result, Sabina can confirm the change to the customer.'],
 denied:['Permission denied','The change stops here. DominusOS records the refusal and no request reaches the calendar.','Still at 10 AM','The original appointment remains in place. Sabina cannot offer the new time as confirmed.'],
 unknown:['Approved once','Your approval allows one attempt at this specific change. The request reaches the calendar.','Awaiting confirmation','The calendar hasn’t returned a saved result. Sabina has to check what happened before confirming the time or trying again.']
};
const choices=Array.from(document.querySelectorAll('.outcomes button'));
function select(v){
 choice=v;decision=time;
 for(let btn of choices)btn.setAttribute('aria-pressed',String(btn.dataset.pick===v));
 const a=stages[v];
 $('#situation').textContent=a[0];$('#why').textContent=a[1];$('#conclusion').textContent=a[2];$('#receipt').textContent=a[3];
 if(paused){still();draw()}else start()
}
choices.forEach(btn=>btn.addEventListener('click',()=>select(btn.dataset.pick)));
function still(){
 open=progress>.49&&(choice==='yes'||choice==='unknown')?1:0;
 denial=progress>.49&&choice==='denied'?1:0;
 uncertain=progress>.49&&choice==='unknown'?1:0;
}
function frame(ms){
 raf=0;const dt=Math.min(.05,Math.max(0,(ms-prev)/1000));prev=ms;
 if(!paused)time+=dt;
 px+=(mouseX-px)*(1-Math.exp(-4.5*dt));py+=(mouseY-py)*(1-Math.exp(-4.5*dt));
 const cycle=time%11;
 const flow=smooth((cycle-3.7)/1.4)*(1-smooth((cycle-9)/1.8));
 denial+=((progress>.49&&choice==='denied'?1:0)-denial)*(1-Math.exp(-4*dt));
 uncertain+=((progress>.49&&choice==='unknown'?1:0)-uncertain)*(1-Math.exp(-5*dt));
 const goal=progress<.49?flow:choice==='yes'||choice==='unknown'?1:0;
 if(!paused)open+=Math.sign(goal-open)*Math.min(Math.abs(goal-open),dt*.97);
 draw();start()
}
function start(){if(!raf&&!paused&&visible&&!document.hidden)raf=requestAnimationFrame(frame)}
function showPause(){
 button.setAttribute('aria-label',paused?'Play animation':'Pause animation');
 button.querySelector('use').setAttribute('href',paused?'#play':'#pause');
 document.body.classList.toggle('still-motion',paused);
 if(paused){cancelAnimationFrame(raf);raf=0;draw()}else start()
}
button.onclick=()=>{paused=!paused;showPause()};
low.addEventListener('change',()=>{paused=low.matches;showPause()});
function close(){header.classList.remove('expanded');menu.setAttribute('aria-expanded','false')}
menu.addEventListener('click',()=>menu.setAttribute('aria-expanded',String(header.classList.toggle('expanded'))));
document.addEventListener('click',e=>{if(!menu.contains(e.target))close()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&header.classList.contains('expanded')){close();menu.focus()}});
function scroll(){
 header.classList.toggle('dark',window.scrollY>32);
 const a=$('#record').getBoundingClientRect(),b=$('.hero').getBoundingClientRect();
 progress=smooth((innerHeight-a.top)/Math.min(innerHeight,b.height));
 if(paused){still();draw()}
}
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){mouseX=e.clientX/innerWidth-.5;mouseY=e.clientY/innerHeight-.5}},{passive:true});
addEventListener('scroll',scroll,{passive:true});
function resize(){artWidth=canvas.getBoundingClientRect().width;scroll();draw()}
addEventListener('resize',resize);
new IntersectionObserver(es=>{visible=es[0].isIntersecting;start()}).observe(story);
document.addEventListener('visibilitychange',start);

// Give the masthead its own space at large text sizes, even with fallback fonts.
const nav=$('.nav'),mark=$('header .brand'),title=$('h1');
function fit(){
 nav.classList.remove('compact','crest');
 const width=el=>el.getBoundingClientRect().width;
 const total=()=>[...nav.children].reduce((n,c)=>n+width(c),0)+2*parseFloat(getComputedStyle(nav).columnGap);
 if(total()>width(nav)+.3)nav.classList.add('compact');
 if(width(mark)+width($('.actions'))+parseFloat(getComputedStyle(nav).columnGap)>width(nav))nav.classList.add('crest');
 title.style.removeProperty('--factor');
 const lines=Array.from(title.children);
 const widest=Math.max(...lines.map(n=>n.scrollWidth));
 title.style.setProperty('--factor',Math.max(.56,Math.min(1,(title.clientWidth-1)/widest)));
}
let refit=0;
function queueFit(){if(!refit)refit=requestAnimationFrame(()=>{refit=0;fit()})}
new ResizeObserver(queueFit).observe(title);
document.fonts.ready.then(fit);addEventListener('resize',fit);fit()

resize();showPause()
})();
