const $=id=>
  document.getElementById(id);
const CSRF=(document.querySelector('meta[name=csrf-token]')||{}).content||'';
const h=(t,c,x)=>{
  const e=document.createElement(t);
  if(c)e.className=c;
  if(x!=null)e.textContent=x;return e};
const LOGO=s=>`<svg viewBox="0 0 48 48" width="${s}" height="${s}" fill="none" stroke="#f2b872" stroke-width="2.2" stroke-linecap="round"><circle cx="24" cy="24" r="20"/><path d="M20 14Q16 14 16 18V21Q16 24 13 24Q16 24 16 27V30Q16 34 20 34M28 14Q32 14 32 18V21Q32 24 35 24Q32 24 32 27V30Q32 34 28 34"/><circle cx="24" cy="24" r="2.2" fill="#f2b872" stroke="none"/></svg>`;
document.querySelectorAll('[data-logo]').forEach(e=>e.innerHTML=LOGO(+e.dataset.logo));
const store={get(k,d){try{
  const v=localStorage.getItem(k);
  return v?JSON.parse(v):d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const DEF={lang:'',size:'14px',glow:1,intro:1};
let ST=Object.assign({},DEF,store.get('chalk.set',{}));
const sv=()=>store.set('chalk.set',ST);
let raf=0;

function endIntro(){
  const e=$('intro');
  if(!e)return;
  cancelAnimationFrame(raf);
  e.classList.add('out');
  document.body.classList.remove('lock');
  setTimeout(()=>e.remove(),1700)
}

function runIntro(){
 const cv=$('ic'),x=cv.getContext('2d'),D=Math.min(devicePixelRatio||1,2),W=cv.width=innerWidth*D,H=cv.height=innerHeight*D;
 const sz=Math.min(230,Math.min(innerWidth,innerHeight)*.5)*D,ox=W/2-sz/2,oy=H*.4-sz/2,k=sz/48,T=[];
 ['p0','p1','p2'].forEach((id,j)=>{
  const p=$(id),L=p.getTotalLength(),n=j?110:210;
  for(let i=0;i<n;i++){
  const q=p.getPointAtLength(L*i/n);T.push([ox+q.x*k,oy+q.y*k,j])}});
 const P=T.map(([tx,ty,j])=>({tx,ty,j,sx:Math.random()*W,sy:Math.random()*H,d:Math.random()*1.2,ph:Math.random()*6.28,r:(Math.random()*1.3+.9)*D}));
 const M=[...Array(70)].map(()=>({x:Math.random()*W,y:Math.random()*H,v:.1+Math.random()*.3,r:(Math.random()+.4)*D,ph:Math.random()*6.28}));
 const ease=u=>u<0?0:u>1?1:u*u*(3-2*u),t0=performance.now();

 (function f(now){
  const t=(now-t0)/1000;x.clearRect(0,0,W,H);
  M.forEach(m=>{m.y-=m.v*D*.6;if(m.y<-5)m.y=H+5;
    x.fillStyle=`rgba(154,165,255,${Math.min(1,t/1.5)*(.22+.18*Math.sin(t*.8+m.ph))})`;
    x.beginPath();
    x.arc(m.x+Math.sin(t*.4+m.ph)*14*D,m.y,m.r,0,7);x.fill()});
  const g=ease((t-3.4)/1.8);if(g>0){
    const r=x.createRadialGradient(W/2,H*.4,0,W/2,H*.4,sz*1.2);
    r.addColorStop(0,`rgba(242,184,114,${.3*g})`);
    r.addColorStop(1,'rgba(242,184,114,0)');
    x.fillStyle=r;
    x.fillRect(0,0,W,H)}
  P.forEach(p=>{
    const u=ease((t-.8-p.d)/2.8),w=(1-u)*12*D,px=p.sx+(p.tx-p.sx)*u+Math.sin(t*1.3+p.ph)*w,py=p.sy+(p.ty-p.sy)*u+Math.cos(t*1.1+p.ph)*w;
   x.fillStyle=(p.j?'rgba(255,226,184,':'rgba(242,184,114,')+(Math.min(1,t)*(.3+.7*u)*(u<1?1:.7+.3*Math.sin(t*2+p.ph)))+')';
   x.beginPath();
   x.arc(px,py,p.r,0,7);
   x.fill()});
  raf=requestAnimationFrame(f)})(t0)
}

$('skip').onclick=endIntro;
if(!ST.intro){$('intro').remove();
  document.body.classList.remove('lock')
}

else if(matchMedia('(prefers-reduced-motion: reduce)').matches)setTimeout(endIntro,1800);
else{runIntro();setTimeout(endIntro,8000)
}

function applySt(){$('sl').value=ST.lang;
  $('sz').value=ST.size;
  $('sg').checked=!!ST.glow;
  $('si').checked=!!ST.intro;
  $('gl').hidden=!ST.glow;
  document.documentElement.style.setProperty('--cs',ST.size);
  if(!$('lang').value)$('lang').value=ST.lang
}

const gear=o=>$('set').classList.toggle('open',o);
$('nSet').onclick=()=>gear(true);
$('sdone').onclick=()=>gear(false);
$('sl').oninput=e=>{ST.lang=e.target.value.slice(0,40);
  sv()
}

;$('sz').oninput=e=>{ST.size=e.target.value;sv();
  applySt()};
  $('sg').oninput=e=>{ST.glow=+e.target.checked;
    sv();applySt()};
$('si').oninput=e=>{ST.intro=+e.target.checked;
  sv()};
$('srs').onclick=()=>{ST={...DEF};
sv();
$('lang').value='';
applySt()};
document.addEventListener('focusin',e=>{
  if(e.target.matches('input,textarea,select'))document.body.classList.add('typing')});
  document.addEventListener('focusout',()=>document.body.classList.remove('typing'));
addEventListener('pointermove',e=>{const s=document.documentElement.style;
  s.setProperty('--gx',e.clientX+'px');
  s.setProperty('--gy',e.clientY+'px')});
const HD={write:['Say what you want. <em>Get the code.</em>','Describe it in plain words. Chalk writes it in the language you pick, then keeps adjusting until it fits.'],
  learn:['Pick a topic. <em>Learn it properly.</em>','Short lessons with an exercise at the end. Write your answer and get honest feedback.'],
  explain:['Paste code. <em>Understand it.</em>','Get a plain walkthrough of what the code does, or have it hunt for bugs.']};

function tab(t){
  document.querySelectorAll('[data-p]').forEach(p=>p.hidden=p.dataset.p!==t);
  document.querySelectorAll('.nd[data-t]').forEach(b=>b.classList.toggle('on',b.dataset.t===t));
  document.querySelectorAll('.nd[data-t]').forEach(b=>b.dataset.t===t?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
  $('h1').innerHTML=HD[t][0];
  $('ld').textContent=HD[t][1];
  $('err').textContent='';
  scrollTo({top:0,behavior:'smooth'})
}
document.querySelectorAll('.nd[data-t]').forEach(b=>b.onclick=()=>tab(b.dataset.t));tab('write');
const LANGS=['Python','JavaScript','TypeScript','Java','C#','C','C++','Go','Rust','PHP','Swift','Kotlin','SQL','Ruby','Bash','Dart','R','Lua','Perl','Haskell','Scala','Elixir','MATLAB','COBOL','Assembly','HTML and CSS'];
$('ll').append(...LANGS.map(l=>{
  const o=h('option');o.value=l;return o}));
['Python','JavaScript','Java','C#','Go','Rust','SQL','C++']
.forEach(l=>{
  const b=h('button','chip',l);b.type='button';b.onclick=()=>{$('lang').value=l};
  $('lc').append(b)});
let tt;

async function loadTopics(){try{
  const r=await fetch('/api/topics?lang='+encodeURIComponent(lang())+'&level='+encodeURIComponent($('lv').value)),d=await r.json(),z=$('lz');
  z.replaceChildren();
  (d.topics||[])
  .forEach(t=>{
    const b=h('button','chip',t);
    b.type='button';
    b.onclick=()=>{$('lt').value=t};
    z.append(b)})}catch{}
  }

async function loadProgress(){
  try{
    const d=await(await fetch('/api/progress')).json(),r=$('lr');
    r.replaceChildren();$('lrw').hidden=!d.recent.length;
    d.recent.forEach(p=>{
      const b=h('button','chip',p.topic+' · '+p.language);
      b.type='button';b.onclick=()=>{$('lt').value=p.topic;
        $('lang').value=p.language;
        loadTopics()};
        r.append(b)})}catch{}
      }

function inline(el,t){t.split(/(\*\*[^*]+\*\*|`[^`\n]+`)/)
  .forEach(s=>{if(!s)return;
    if(s.startsWith('**')&&s.endsWith('**')&&s.length>4)el.append(h('b','',s.slice(2,-2)));
    else if(s.startsWith('`')&&s.endsWith('`')&&s.length>2)el.append(h('code','i',s.slice(1,-1)));
    else el.append(s)})
  }

function prose(f,t){t.split(/\n{2,}/)
  .forEach(c=>{c=c.trim();if(!c)return;
    const L=c.split('\n');
 if(/^#{1,4}\s/.test(c)){
  const nl=c.indexOf('\n'),x=h('h4');
  inline(x,(nl<0?c:c.slice(0,nl)).replace(/^#{1,4}\s*/,''));
  f.append(x);if(nl>-1)prose(f,c.slice(nl+1));return
}
 if(L.every(l=>/^\s*([-*]|\d+[.)])\s/.test(l))){
  const ol=/^\s*\d/.test(L[0]),u=h(ol?'ol':'ul');L.forEach(l=>{
    const li=h('li');
    inline(li,l.replace(/^\s*([-*]|\d+[.)])\s/,''));
    u.append(li)});
    f.append(u);return
  }

 const p=h('p');inline(p,c);f.append(p)})
}

function copy(t,b){
  const done=()=>{b.textContent='Copied';
    setTimeout(()=>b.textContent='Copy',1400)};
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(done,fb);
 else fb();
 function fb(){
  const a=h('textarea');a.value=t;
  a.style.position='fixed';
  a.style.opacity='0';
  document.body.append(a);
  a.select();try{document.execCommand('copy');
    done()}catch{b.textContent='Select and copy'}a.remove()}
  }

function block(lang,code){
  const d=h('div','cb'),c=h('div','ch'),b=h('button','chip','Copy');
  b.type='button';
  b.onclick=()=>copy(code,b);
  c.append(h('span','',lang||'code'),b);
  const pre=h('pre'),k=h('code');
  pre.tabIndex=0;
  pre.setAttribute('aria-label',(lang||'code')+' code');
  k.textContent=code;pre.append(k);d.append(c,pre);
  return d
}

function render(box,text){
  const f=document.createDocumentFragment();
  text.split('```').forEach((p,i)=>{if(i%2){
    const n=p.indexOf('\n'),lang=n>-1?p.slice(0,n).trim():'',code=(n>-1?p.slice(n+1):p).replace(/\n$/,'');
    f.append(block(lang,code))}else prose(f,p)});
    box.replaceChildren(f)
}

const ERR='[[error]]';let ctl=null;
const lang=()=>($('lang').value.trim()||ST.lang||'Python').slice(0,40);

function busy(on,id){['wgo','lgo','lck','lnx','ego','ebg','wst','lst','est'].forEach(i=>{
  const b=$(i);
  if(i.endsWith('st'))b.hidden=!on||i!==id+'st';
  else b.disabled=on})
}

async function ask(mode,msgs,box,id){
  const er=$('err');
  er.textContent='';
  if(ctl)ctl.abort();
  ctl=new AbortController();
  busy(true,id);
  box.hidden=false;
  box.setAttribute('aria-busy','true');
  box.replaceChildren(h('p','','Thinking…'));
  box.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'nearest'});
 try{const r=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json','X-CSRFToken':CSRF},body:JSON.stringify({mode,lang:lang(),level:$('lv').value,messages:msgs}),signal:ctl.signal});
  if(!r.ok){box.hidden=true;er.textContent=r.status===429?'Slow down a little, then try again.':r.status===503?'Chalk is busy. Try again in a moment.':'That did not work. Check what you typed and try again.';return null}
  const rd=r.body.getReader(),dc=new TextDecoder();
  let t='';
  for(;;){
    const{done,value}=await rd.read();
    if(done)break;t+=dc.decode(value,{stream:true});
    render(box,t.split(ERR)[0])
  }

  if(t.includes(ERR))er.textContent='The answer was cut off. Try again.';
  return t.split(ERR)[0]
}

 catch(e){
  if(e&&e.name==='AbortError')return null;
  box.hidden=true;
  er.textContent='Could not reach Chalk. Check your connection.';
  return null
}

 finally{box.setAttribute('aria-busy','false');busy(false,id)}
}

['wst','lst','est'].forEach(i=>$(i).onclick=()=>ctl&&ctl.abort());
const keep=m=>m.slice(-8);
let W=[];
$('wgo').onclick=async()=>{
  const t=$('wt').value.trim();
  if(t.length<5){$('err').textContent='Say a bit more about what it should do.';
    return
  }

 const m=[{role:'user',content:t}],r=await ask('write',m,$('wo'),'w');
 if(r){W=keep([...m,{role:'assistant',content:r}]);
 followChips()}};

function followChips(){
  const c=$('wf');
  c.replaceChildren();c.hidden=false;
  [['Add comments','Add clear comments to the code.'],
  ['Make it shorter','Make it shorter without losing clarity.'],
  ['Add error handling','Add sensible error handling.'],
  ['Add tests','Add tests for it.'],
  ['Convert language','Convert it to a different popular language and say which.']]
  .forEach(([n,i])=>{
    const b=h('button','chip',n);
    b.type='button';
    b.onclick=async()=>{
    const m=[...W,{role:'user',content:i}],r=await ask('write',m,$('wo'),'w');
  if(r)W=keep([...m,{role:'assistant',content:r}])};
  c.append(b)})
  }

let Lh=[];
async function lesson(m){
  const r=await ask('learn',m,$('lo'),'l');
  if(r){Lh=keep([...m,{role:'assistant',content:r}]);
  $('lans').hidden=false;
  $('lco').hidden=true;
  $('la').value='';
  loadProgress()}}
$('lgo').onclick=()=>{
  const t=$('lt').value.trim();if(t.length<2){$('err').textContent='Pick a topic first.';
    return}lesson([{role:'user',content:'Teach me: '+t}])};
$('lnx').onclick=()=>{if(Lh.length)lesson([...Lh,{role:'user',content:'Next lesson, building on this one.'}])};
$('lck').onclick=async()=>{const a=$('la').value.trim();
  if(a.length<2){$('err').textContent='Write your attempt first.';return}
 const r=await ask('learn',[...Lh,{role:'user',content:'My answer:\n```\n'+a+'\n```'}],$('lco'),'l')};

function explain(mode){
  const c=$('et').value.trim();
  if(c.length<3){$('err').textContent='Paste some code first.';
    return}ask(mode,[{role:'user',content:'```\n'+c+'\n```'}],$('eo'),'e')}
$('ego').onclick=()=>explain('explain');
$('ebg').onclick=()=>explain('bugs');
$('lang').addEventListener('input',()=>{clearTimeout(tt);
  tt=setTimeout(loadTopics,450)});
$('lv').addEventListener('input',loadTopics);
applySt();

loadTopics();loadProgress();
