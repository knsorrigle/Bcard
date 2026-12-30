{
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],root=document.documentElement;
// Motion only runs when the visitor allows it and every library loaded; otherwise the page is a normal static site.
if(!(window.gsap&&window.ScrollTrigger&&window.Lenis&&window.SplitText))root.classList.remove('mo');
const mo=root.classList.contains('mo'),fine=matchMedia('(hover:hover) and (pointer:fine)').matches,wide=()=>innerWidth>=900;
const NS='http://www.w3.org/2000/svg',mk=(p,t,a)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);p.append(e);return e};
let seed=7;const r=(a,b)=>a+(seed=(seed*16807)%2147483647)/2147483647*(b-a);
let running=true,lenis=null;

/* ---------- generated art ---------- */
all('[data-rep]').forEach(e=>e.innerHTML=e.innerHTML.repeat(e.dataset.rep*2));
for(let i=0;i<90;i++)mk($('#stars'),'circle',{cx:r(0,1440),cy:r(-20,400),r:r(1,3.2)});
const row=(g,top,lit)=>{for(let x=-20;x<1460;){const w=r(56,120),h=r(top[0],top[1]);mk($(g),'rect',{x,y:h,width:w+1,height:760-h});for(let a=x+12;a<x+w-14;a+=20)for(let y=h+16;y<610;y+=28)if(r(0,1)<lit)mk($(g),'rect',{x:a,y,width:9,height:13,fill:r(0,1)<.75?'#FFE600':'#35D6FF'});x+=w}};
row('#far',[380,500],.16);row('#near',[470,580],.3);
for(let i=0;i<4;i++)for(let j=0;j<15;j++){const y=608+i*15,o=i*10;mk($('#keys'),'rect',{x:188-o+j*(35.4+i*1.35),y,width:29,height:11,rx:3,fill:(j*7+i*5)%11==0?'#8C836B':'#F4EEDC',stroke:'#0B0A12','stroke-width':2.5})}
if(innerWidth/innerHeight<.85){$('#nb').setAttribute('transform','translate(-300 -128)');$('#nh').setAttribute('transform','translate(-300 -70)')}
// comic explosion: jagged shards around a centre
const shards=(parent,n,r0,r1,ok)=>{const cols=['#FF2D6F','#FFE600','#35D6FF','#B8FF1F','#fff','#0B0A12','#4F9BFF'],out=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2+r(-.06,.06);if(ok&&!ok(a))continue;const R=r(r0,r1),w=r(.05,.13),pt=(ang,d)=>(Math.cos(ang)*d).toFixed(0)+' '+(Math.sin(ang)*d).toFixed(0),c=cols[i%cols.length],g=mk(parent,'g',{class:'sh'}),
 d=`M${pt(a-w,R*.12)}L${pt(a-w*1.5,R*.62)} ${pt(a-w*.55,R*.58)} ${pt(a,R)} ${pt(a+w*.75,R*.5)} ${pt(a+w*1.4,R*.66)} ${pt(a+w,R*.12)}Z`;
 mk(g,'path',{d,fill:c,class:'o'});if(i%3==1)mk(g,'path',{d,fill:c=='#0B0A12'||c=='#FF2D6F'?'url(#pw)':'url(#pd)',opacity:.55});out.push(g)}return out};
const bs=mk($('#boom'),'svg',{viewBox:'-1000 -1000 2000 2000'}),boom=shards(bs,34,620,1150);
const hb=mk($('#hb'),'g',{transform:'translate(450 520)'}),hburst=shards(hb,26,300,440,a=>Math.sin(a)>-.42);

/* ---------- always on: pointer, copy, form, menu, card ---------- */
addEventListener('pointermove',e=>{const b=$('#hn').getBoundingClientRect(),x=e.clientX-(b.left+b.width*.49),y=e.clientY-(b.top+b.height*.2),d=Math.hypot(x,y)||1,m=Math.min(1,d/160);root.style.setProperty('--px',x/d*11*m+'px');root.style.setProperty('--py',Math.max(-3,y/d*9*m)+'px')},{passive:true});
const toast=t=>{const e=$('#ts');e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),2200)},copy=(t,ok)=>{const no=()=>toast("Copy blocked here. It's alph4nog@gmail.com");try{navigator.clipboard.writeText(t).then(()=>toast(ok),no)}catch{no()}};
all('[data-copy]').forEach(b=>b.onclick=()=>copy(b.dataset.copy,'Email copied'));
const v=i=>$('#b-'+i).value.trim(),msg=()=>`Hi Rohith,\n\nI'm ${v('name')||'[name]'}${v('who').startsWith('nowhere')?'':' from '+v('who')} and I need ${v('what')} ${v('when')}.\n\nHere's a bit more about it:\n`,link=()=>$('#bm').href='mailto:alph4nog@gmail.com?subject='+encodeURIComponent('Project: '+v('what'))+'&body='+encodeURIComponent(msg());
$('#bf').addEventListener('input',link);$('#bf').onsubmit=e=>{e.preventDefault();copy(msg(),'Message copied')};$('#bc').onclick=()=>copy(msg(),'Message copied');link();
const go=(t,o={})=>lenis?lenis.scrollTo(t,{duration:1.4,...o}):typeof t=='number'?scrollTo({top:t}):t.scrollIntoView();
all('.sv').forEach(b=>b.onclick=()=>{$('#b-what').value=b.dataset.need;$('#b-what').dispatchEvent(new Event('input',{bubbles:true}));go($('#talk'));$('#b-name').focus({preventScroll:true})});
const mn=$('#mn'),shut=()=>{mn.close();lenis?.start()};$('#mb').onclick=()=>{mn.showModal();lenis?.stop();if(mo){gsap.fromTo(mn,{yPercent:-100},{yPercent:0,duration:.55,ease:'power4.out'});gsap.fromTo('#mn nav a',{xPercent:-30,autoAlpha:0},{xPercent:0,autoAlpha:1,duration:.5,stagger:.06,delay:.15,ease:'back.out(1.6)',clearProps:'transform'});gsap.fromTo('#mn .hd',{y:120},{y:0,delay:.35,duration:.6,ease:'back.out(2)'})}};
$('#mx').onclick=shut;mn.onclose=()=>lenis?.start();
all('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();if(mn.open)shut();const t=$(a.hash);go(a.hash=='#top'?0:t)}));
const fl=$('#flip'),fi=$('#fi');let turn=0,flat=false;const flip=()=>{turn+=180;fl.classList.remove('mv');flat=turn/180%2>0;fi.style.setProperty('--f',turn+'deg');for(const k of['--rx','--ry'])flat?fi.style.setProperty(k,'0deg'):fi.style.removeProperty(k);$('#fb').textContent=flat?'Flip back':'Flip it';$('.f1').ariaHidden=flat?'true':'false'};
fl.onclick=$('#fb').onclick=flip;
if(mo&&fine){fl.onpointermove=e=>{if(flat)return;const b=fl.getBoundingClientRect();fl.classList.add('mv');fi.style.setProperty('--ry',((e.clientX-b.left)/b.width-.5)*34+'deg');fi.style.setProperty('--rx',(.5-(e.clientY-b.top)/b.height)*24+'deg')};fl.onpointerleave=()=>{if(flat)return;fl.classList.remove('mv');fi.style.removeProperty('--rx');fi.style.removeProperty('--ry')}}
$('#pz').onclick=()=>{running=!running;root.style.setProperty('--run',running?'running':'paused');$('#pz').ariaLabel=running?'Pause looping motion':'Play looping motion';$('#pz path').setAttribute('d',running?'M1 0h4v12H1zM7 0h4v12H7z':'M2 0l10 6-10 6z')};
const sc=$('#sc');let hz=null;const step=d=>{const w=sc.firstElementChild.offsetWidth+26;if(hz){const s=hz.scrollTrigger;go(Math.max(s.start,Math.min(s.end,scrollY+d*w)),{duration:.7})}else sc.scrollBy({left:d*w,behavior:mo?'smooth':'auto'})};
$('#pv').onclick=()=>step(-1);$('#nx').onclick=()=>step(1);sc.onkeydown=e=>{if(e.key=='ArrowRight'||e.key=='ArrowLeft'){e.preventDefault();step(e.key=='ArrowRight'?1:-1)}};

if(mo){
gsap.registerPlugin(ScrollTrigger,SplitText,DrawSVGPlugin,Draggable,InertiaPlugin,CustomEase);
CustomEase.create('slam','M0,0 C0.5,0 0.6,1.12 0.72,1.08 0.84,1.03 0.9,0.98 1,1');

/* ---------- smooth scroll ---------- */
lenis=new Lenis({lerp:.11,wheelMultiplier:1});lenis.on('scroll',ScrollTrigger.update);gsap.ticker.add(t=>lenis.raf(t*1000));gsap.ticker.lagSmoothing(0);
ScrollTrigger.config({ignoreMobileResize:true});

/* ---------- tapes: speed and direction follow the scroll ---------- */
const loops=all('[data-rep]').map(e=>({e,v:+e.dataset.v||60,x:0,w:0})),size=()=>loops.forEach(l=>l.w=l.e.scrollWidth/2);let dir=1,boost=0;
gsap.ticker.add((t,dt)=>{const s=lenis.velocity||0;if(Math.abs(s)>.5)dir=s>0?1:-1;boost+=(Math.min(Math.abs(s),60)*.16-boost)*.1;if(!running)return;for(const l of loops){if(!l.w)continue;l.x-=l.v*dir*(1+boost)*Math.min(dt,50)/1000;l.x=((l.x%l.w)-l.w)%l.w;l.e.style.transform=`translate3d(${l.x}px,0,0) skewX(${(-dir*boost*2.2).toFixed(2)}deg)`}});

/* ---------- intro, then the hero slams in ---------- */
const vis=s=>all(s).filter(e=>e.getClientRects().length),isM=innerWidth<=700,box=$(isM?'#in .m':'#in .w'),fr=[...box.querySelectorAll('.f')],lts=vis('#top .lt'),hero=gsap.timeline({paused:true});
hero.from(lts,{y:-620,rotation:()=>gsap.utils.random(-22,22),transformOrigin:'50% 100%',duration:.62,stagger:.055,ease:'slam'})
 .from('.bar,#top .tape',{yPercent:-140,duration:.5,ease:'power3.out'},.25)
 .from('#hnog',{y:-900,rotation:-24,transformOrigin:'50% 100%',duration:.55,ease:'power3.in'},.35)
 .addLabel('hit',.9)
 .fromTo('#hnog',{scaleY:.72,scaleX:1.18},{scaleY:1,scaleX:1,transformOrigin:'50% 100%',duration:.9,ease:'elastic.out(1.1,.35)'},'hit')
 .from(hburst,{scale:0,svgOrigin:'0 0',duration:.5,stagger:{each:.012,from:'random'},ease:'back.out(1.7)'},'hit')
 .from('#pile>g',{scale:.3,transformOrigin:'50% 50%',duration:.7,stagger:.05,ease:'elastic.out(1,.45)'},'hit-=.02')
 .fromTo(lts,{scaleY:1},{keyframes:{scaleY:[1,.9,1.05,1]},transformOrigin:'50% 100%',duration:.5,stagger:.015},'hit')
 .from('.say p,.say small,.ic a',{y:40,autoAlpha:0,duration:.45,stagger:.05,ease:'back.out(2)'},'hit+=.1')
 .from('#top .st',{scale:0,rotation:'-=120',duration:.7,stagger:.1,ease:'back.out(2)'},'hit+=.2');
const intro=gsap.timeline({onComplete:()=>$('#in').classList.add('off')});
fr.forEach((f,i)=>intro.set(f,{visibility:'visible'},.18+i*.2));
intro.fromTo(box.querySelector('.zz'),{scale:1.5,transformOrigin:'50% 50%'},{scale:1,duration:1.55,ease:'power3.out'},0).from(box,{scale:.86,duration:1.5,ease:'power2.out'},0);
const o={r:160};intro.to(o,{r:0,duration:.6,ease:'power3.in',onUpdate(){const b=vis('#top .oh')[0]?.getBoundingClientRect(),x=b?b.left+b.width/2:innerWidth/3,y=b?b.top+b.height/2:innerHeight/3;$('#in').style.clipPath=`circle(${o.r}vmax at ${x}px ${y}px)`}},1.55).add(()=>hero.play(),1.72);
hero.progress(1e-4).pause();
if(sessionSkip()){intro.progress(1);hero.progress(1)}
function sessionSkip(){return scrollY>innerHeight*.5||(location.hash&&location.hash!='#top')}
gsap.to('#rays',{rotation:360,duration:160,repeat:-1,ease:'none'});

/* letters squash under the pointer, and drift apart on the way out */
lts.forEach((l,i)=>{const g=l.firstElementChild;l.style.cursor='pointer';l.addEventListener('pointerenter',()=>gsap.fromTo(g.firstElementChild,{scaleY:.8,transformOrigin:'50% 100%'},{scaleY:1,duration:1,ease:'elastic.out(1.2,.3)'}));gsap.to(g,{y:'-='+[150,60,210,90,250,120][i],rotation:[-9,14,-6,12,-10,16][i],transformOrigin:'50% 50%',ease:'none',scrollTrigger:{trigger:'#top',start:'top top',end:'bottom top',scrub:.6}})});
gsap.to('#hn',{y:()=>innerHeight*.12,scale:1.1,transformOrigin:'50% 100%',ease:'none',scrollTrigger:{trigger:'#top',start:'top top',end:'bottom top',scrub:.4}});
gsap.fromTo('#tapes .a',{rotation:-2},{rotation:-9,ease:'none',scrollTrigger:{trigger:'#tapes',start:'top bottom',end:'bottom top',scrub:true}});gsap.fromTo('#tapes .z',{rotation:3},{rotation:8,ease:'none',scrollTrigger:{trigger:'#tapes',start:'top bottom',end:'bottom top',scrub:true}});

/* ---------- night shift: pinned, ends with the yellow planet rising ---------- */
const say=(a,b)=>()=>{$('#nt1').textContent=a;$('#nt2').textContent=b};
const night=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:'#night',start:'top top',end:'bottom bottom',scrub:.5,onUpdate(s){const p=s.progress,k=p<.24?0:p<.46?1:2;if(k!=night.k){night.k=k;say(...[['one more pixel…',"it's 2:38 am"],['ok, ONE more',"it's 4:12 am"],['shipped.','good morning']][k])();if(k)gsap.fromTo('#nb',{scale:.7},{scale:1,transformOrigin:'0% 100%',duration:.6,ease:'elastic.out(1.2,.4)'})}}}});
const ny=innerWidth/innerHeight<.85?-70:0;
night.fromTo('#stars',{y:0},{y:-150,duration:1},0).fromTo('#nh',{y:60+ny,scale:.8,transformOrigin:'50% 50%'},{y:-20+ny,scale:ny?1.15:1.5,rotation:20,duration:1},0).fromTo('#far',{y:90},{y:-10,duration:1},0).fromTo('#near',{y:140},{y:0,duration:1},0).fromTo('#nn',{y:30},{y:-26,scale:1.08,transformOrigin:'50% 100%',duration:1},0)
 .to('#planet',{y:()=>-(innerHeight+Math.max(innerWidth,innerHeight)*.16),duration:.46,ease:'power1.inOut'},.54);

/* ---------- manifesto ---------- */
const fonts=document.fonts?.ready||Promise.resolve();
fonts.then(()=>{size();
 const h=$('#hi h2'),sp=new SplitText('#hi h2',{type:'words,chars',charsClass:'char',wordsClass:'word',ignore:'#lasso,#loud'}),chars=sp.chars.filter(c=>!c.closest('#loud'));
 gsap.from(chars,{yPercent:130,scaleY:2.6,rotation:()=>gsap.utils.random(-30,30),opacity:0,duration:.9,stagger:.022,ease:'back.out(1.5)',scrollTrigger:{trigger:h,start:'top 78%'}});
 gsap.timeline({scrollTrigger:{trigger:'#hi .bk',start:'top 72%'}}).from('#lasso path',{drawSVG:0,duration:1.1,ease:'power2.inOut'},.5).from('#loud',{scale:0,rotation:40,duration:.6,ease:'back.out(3)'},1.3);
 const w=new SplitText('#hi>p',{type:'words'});gsap.fromTo(w.words,{opacity:.22},{opacity:1,stagger:.1,ease:'none',scrollTrigger:{trigger:'#hi>p',start:'top 85%',end:'bottom 55%',scrub:true}});
 // letters stretch towards the pointer
 if(fine){const q=chars.map(c=>gsap.quickTo(c,'scaleY',{duration:.45,ease:'power3'}));let rc=[];h.addEventListener('pointerenter',()=>rc=chars.map(c=>{const b=c.getBoundingClientRect();return[b.left+b.width/2,b.top+b.height/2+scrollY]}));h.addEventListener('pointermove',e=>rc.forEach((p,i)=>{const d=Math.hypot(e.clientX-p[0],(e.clientY+scrollY-p[1])*1.4);q[i](1+Math.max(0,1-d/230)*.55)}));h.addEventListener('pointerleave',()=>q.forEach(f=>f(1)))}
 for(const s of['#work .tx','#make>h2','#win h2','#card h2']){const t=new SplitText(s,{type:'words,chars',charsClass:'char',wordsClass:'word',ignore:'.spray'});gsap.from(t.chars,{yPercent:110,rotation:12,opacity:0,duration:.7,stagger:.025,ease:'back.out(1.8)',scrollTrigger:{trigger:s,start:'top 86%'}})}
 ScrollTrigger.refresh()});

/* ---------- boring website explodes, then the screen swallows the page ---------- */
const scr=$('#scr rect'),flood=$('#flood');gsap.set(boom,{scale:0,svgOrigin:'0 0'});gsap.set('#t2',{autoAlpha:0});
const pop=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:'#crt',start:'top top',end:'bottom bottom',scrub:.4,onUpdate(){const p=pop.progress(),a=Math.max(0,(p-.74)/.24),e=Math.min(1,a*a*(3-2*a));if(a<=0){flood.style.visibility='hidden';return}const s=scr.getBoundingClientRect(),b=flood.getBoundingClientRect(),k=1-e;flood.style.visibility='visible';flood.style.clipPath=`inset(${Math.max(0,(s.top-b.top)*k)}px ${Math.max(0,(b.right-s.right)*k)}px ${Math.max(0,(b.bottom-s.bottom)*k)}px ${Math.max(0,(s.left-b.left)*k)}px round ${16*k}px)`}}});
pop.fromTo('#mon',{scale:.82},{scale:.94,duration:.3},0).to('#dull',{y:-66,duration:.22},.04)
 .to('#mon',{keyframes:{x:[0,-9,11,-12,9,-6,0],rotation:[0,-1,1.4,-1.6,1,0]},duration:.08},.24)
 .set('#after',{visibility:'visible'},.32).to('#bg2',{clipPath:'circle(120% at 50% 56%)',duration:.14,ease:'power2.out'},.32)
 .to(boom,{scale:()=>Math.max(1,innerWidth/1300),duration:.12,stagger:{amount:.05,from:'random'},ease:'back.out(1.6)'},.32).to('#mon',{scale:1.05,duration:.1,ease:'back.out(3)'},.32)
 .to('#t1',{autoAlpha:0,y:-60,duration:.03},.31).fromTo('#t2',{scale:2.2},{autoAlpha:1,scale:1,duration:.09,ease:'back.out(1.6)'},.34)
 .to(bs,{rotation:14,scale:1.12,transformOrigin:'50% 50%',duration:.5},.46).to('#mon',{scale:1.5,duration:.26,ease:'power1.in'},.74).to('#t2',{autoAlpha:0,y:-80,duration:.06},.74);

/* ---------- card spins in ---------- */
gsap.fromTo('#fw',{rotationY:-400,rotationZ:-24,y:240,scale:.5},{rotationY:0,rotationZ:0,y:0,scale:1,ease:'power2.out',scrollTrigger:{trigger:'#card',start:'top 60%',end:'top -5%',scrub:.8}});
gsap.fromTo('#card .b1',{y:-120,rotation:-12},{y:120,rotation:8,ease:'none',scrollTrigger:{trigger:'#card',start:'top bottom',end:'bottom top',scrub:true}});gsap.fromTo('#card .b2',{y:160},{y:-90,ease:'none',scrollTrigger:{trigger:'#card',start:'top bottom',end:'bottom top',scrub:true}});

/* ---------- work: vertical scroll drives the strip sideways on wide screens ---------- */
gsap.matchMedia().add('(min-width:900px) and (min-height:560px)',()=>{root.classList.add('hz');const wk=$('#work'),dist=()=>Math.max(0,sc.scrollWidth-innerWidth*1.06),fit=()=>wk.style.setProperty('--len',(dist()/innerHeight+1)*100);fit();ScrollTrigger.addEventListener('refreshInit',fit);
 hz=gsap.to(sc,{x:()=>-dist(),ease:'none',scrollTrigger:{trigger:wk,start:'top top',end:'bottom bottom',scrub:.35,invalidateOnRefresh:true}});
 const im=gsap.quickTo('.pn .im','skewX',{duration:.4,ease:'power3'}),tick=()=>im(gsap.utils.clamp(-7,7,(lenis.velocity||0)*-.12));gsap.ticker.add(tick);
 const foc=e=>{const p=e.target.closest('.pn');if(!p||!p.matches(':focus-visible'))return;const s=hz.scrollTrigger;sc.parentElement.scrollLeft=0;go(s.start+(s.end-s.start)*Math.min(1,p.offsetLeft/dist()*.9),{duration:.5})};sc.addEventListener('focusin',foc);
 return()=>{root.classList.remove('hz');wk.style.removeProperty('--len');gsap.ticker.remove(tick);ScrollTrigger.removeEventListener('refreshInit',fit);sc.removeEventListener('focusin',foc);hz=null;gsap.set([sc,'.pn .im'],{clearProps:'transform'})}});

/* ---------- services: preview chases the pointer ---------- */
all('.sv').forEach(b=>b.addEventListener('pointerenter',e=>{const q=b.getBoundingClientRect();b.style.setProperty('--from',e.clientY<q.top+q.height/2?'0%':'100%')}));
gsap.from('.sv span',{xPercent:-25,opacity:0,duration:.7,stagger:.09,ease:'back.out(1.6)',scrollTrigger:{trigger:'.sv',start:'top 85%'}});
if(fine){const pk=$('#peek'),x=gsap.quickTo(pk,'x',{duration:.5,ease:'power3'}),y=gsap.quickTo(pk,'y',{duration:.5,ease:'power3'}),ro=gsap.quickTo(pk,'rotation',{duration:.6,ease:'power3'});gsap.set(pk,{scale:0,autoAlpha:0});let lx=0;
 all('.sv').forEach(b=>{b.addEventListener('mouseenter',()=>{pk.firstElementChild.firstElementChild.setAttribute('href','#'+b.dataset.art);gsap.to(pk,{scale:1,autoAlpha:1,duration:.45,ease:'back.out(2)',overwrite:'auto'})});b.addEventListener('mousemove',e=>{x(Math.min(innerWidth-pk.offsetWidth-90,e.clientX+26));y(e.clientY-pk.offsetHeight/2);ro(gsap.utils.clamp(-16,16,(e.clientX-lx)*1.2));lx=e.clientX});b.addEventListener('mouseleave',()=>gsap.to(pk,{scale:0,autoAlpha:0,duration:.25,overwrite:'auto'}))})}

/* ---------- podium ---------- */
gsap.timeline({scrollTrigger:{trigger:'.wn',start:'top 80%'}}).from('.wn>div',{yPercent:110,duration:.8,stagger:.14,ease:'back.out(1.3)'}).from('.wn b',{scale:0,transformOrigin:'0% 100%',duration:.6,stagger:.12,ease:'back.out(2.5)'},.45).from('.wn>div>svg',{yPercent:90,duration:.6,ease:'back.out(2.5)'},1);

/* ---------- balloon letters ---------- */
const bl=all('.bl');gsap.from(bl,{y:420,rotation:()=>gsap.utils.random(-50,50),scale:.3,transformOrigin:'50% 50%',duration:1.3,stagger:.09,ease:'elastic.out(1,.5)',scrollTrigger:{trigger:'#say',start:'top 78%'}});
bl.forEach((b,i)=>{const g=b.firstElementChild,poke=()=>gsap.fromTo(b,{scaleX:1.22,scaleY:.72},{scaleX:1,scaleY:1,transformOrigin:'50% 100%',duration:1.3,ease:'elastic.out(1.3,.25)',overwrite:'auto'});b.addEventListener('pointerenter',poke);b.addEventListener('click',poke)});
gsap.from('#wig path',{drawSVG:'50% 50%',ease:'none',scrollTrigger:{trigger:'#talk',start:'top 70%',end:'bottom 80%',scrub:.5}});

/* ---------- footer: light follows the pointer, signature writes itself ---------- */
gsap.from('.gt',{y:300,scaleY:.2,transformOrigin:'50% 100%',stagger:.05,ease:'power2.out',scrollTrigger:{trigger:'#glow',start:'top 85%',end:'top 25%',scrub:.6}});
gsap.timeline({scrollTrigger:{trigger:'#glow',start:'top 45%'}}).set('#sig',{fillOpacity:0}).from('#sig path',{drawSVG:0,duration:.75,stagger:.16,ease:'power1.inOut'}).to('#sig',{fillOpacity:1,duration:.4},'-=.35');
if(fine){const gl=$('#gl'),s={x:600,y:190},sx=gsap.quickTo(s,'x',{duration:.7,ease:'power3',onUpdate:()=>{gl.setAttribute('cx',s.x);gl.setAttribute('cy',s.y)}}),sy=gsap.quickTo(s,'y',{duration:.7,ease:'power3'});$('#glow').addEventListener('pointermove',e=>{const b=$('#glow .wd').getBoundingClientRect();sx((e.clientX-b.left)/b.width*1200);sy((e.clientY-b.top)/b.height*340)})}
gsap.fromTo('#wave path',{attr:{d:'M0 121V20C200 110 360 120 600 60S1020 0 1200 100V121Z'}},{attr:{d:'M0 121V70C200 10 360 10 600 60S1020 120 1200 40V121Z'},ease:'none',scrollTrigger:{trigger:'#glow',start:'center bottom',end:'bottom 40%',scrub:.6}});
gsap.from('.nw svg',{yPercent:100,duration:.9,ease:'back.out(1.4)',scrollTrigger:{trigger:'.end',start:'top 70%'}});

/* ---------- stickers you can throw ---------- */
all('.st').forEach(s=>{const inner=s.firstElementChild;if(!s.closest('#top'))gsap.from(s,{scale:0,rotation:-140,duration:.8,ease:'back.out(2)',scrollTrigger:{trigger:s,start:'top 92%'}});
 Draggable.create(s,{type:'x,y',inertia:true,zIndexBoost:false,onPress(){gsap.to(inner,{scale:1.16,rotation:gsap.utils.random(-9,9),duration:.2,ease:'back.out(3)'})},onRelease(){gsap.to(inner,{scale:1,rotation:0,duration:.8,ease:'elastic.out(1.2,.35)'})}})});

/* ---------- click spark ---------- */
addEventListener('pointerdown',e=>{if(e.button||e.target.closest('input,select,dialog'))return;const d=document.createElement('div');d.className='spark';const s=mk(d,'svg',{viewBox:'-60 -60 120 120'});for(let i=0;i<9;i++){const g=mk(s,'g',{transform:`rotate(${i*40+gsap.utils.random(-8,8)})`});mk(g,'path',{d:'M-5 0L0-24 5 0Z',fill:['#FF2D6F','#35D6FF','#fff'][i%3],stroke:'#0B0A12','stroke-width':3,'stroke-linejoin':'round'})}document.body.append(d);gsap.set(d,{x:e.clientX,y:e.clientY});gsap.fromTo(s.querySelectorAll('path'),{y:-6,scale:.4},{y:-30,scale:1,duration:.22,ease:'power3.out'});gsap.to(s.querySelectorAll('path'),{y:-44,scale:0,delay:.2,duration:.22,onComplete:()=>d.remove()})});

/* ---------- Nog keeps you company ---------- */
const lines={tapes:'yes, really',night:'that was last night',hi:'poke the letters',crt:'keep scrolling…',card:'it flips',work:'hover these',make:'pick one',win:'we don\'t talk about 2nd'},bud=$('#bud'),bt=$('#bt'),ring=$('#bud circle');let cur='';
ScrollTrigger.create({start:0,end:'max',onUpdate:s=>ring.setAttribute('stroke-dashoffset',(1-s.progress).toFixed(4))});
const near=()=>{const m=innerHeight*.55;let id='';for(const k in lines){const b=document.getElementById(k).getBoundingClientRect();if(b.top<m&&b.bottom>m)id=k}if(id==cur)return;cur=id;near.t?.kill();bud.classList.toggle('on',!!id);if(id)near.t=gsap.timeline().to(bt,{scale:0,duration:.12}).add(()=>bt.textContent=lines[id]).to(bt,{scale:1,duration:.5,ease:'back.out(2.4)',transformOrigin:'100% 50%'}).to(bt,{scale:0,duration:.25,ease:'back.in(2)'},'+=2.4')};
lenis.on('scroll',near);addEventListener('scroll',near,{passive:true});near();
addEventListener('load',()=>{size();ScrollTrigger.refresh()});addEventListener('resize',size);
}
}
