;(()=>{
 const btn=document.getElementById('theme'),root=document.documentElement,sys=matchMedia('(prefers-color-scheme: dark)');
 let manual=root.dataset.preference;
 function sync(){
  const dark=manual?manual==='dark':sys.matches;
  root.dataset.theme=dark?'dark':'light';
  btn.title=dark?'Switch to light mode':'Switch to dark mode';
  btn.setAttribute('aria-label',btn.title);
  document.querySelector('meta[name=theme-color]').content=dark?'#0d1b1e':'#faf9f5';
  window.dispatchEvent(new Event('palettechange'));
 }
 btn.onclick=()=>{
  manual=root.dataset.theme==='dark'?'light':'dark';
  try{localStorage.setItem('jw-appearance',manual)}catch{}
  sync();
 };
 sys.addEventListener?.('change',sync);
 window.addEventListener('storage',e=>{if(e.key==='jw-appearance'){manual=e.newValue;sync()}});
 sync()
})();

'use strict';
(()=>{
const $=(s,r=document)=>r.querySelector(s), all=(s,r=document)=>Array.from(r.querySelectorAll(s));
const on=(el,k,fn)=>el.addEventListener(k,fn,{passive:true});
const cap=x=>Math.min(1,Math.max(0,x));
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const header=$('.mast'),menu=$('.menu'),nav=$('#nav');
function openNav(enabled){
 header.classList.toggle('open',enabled);
 menu.setAttribute('aria-expanded',String(enabled));
 menu.setAttribute('aria-label',enabled?'Close navigation':'Open navigation');
}
menu.onclick=()=>openNav(!header.classList.contains('open'));
on(document,'click',e=>{if(header.classList.contains('open')&&!menu.contains(e.target))openNav(false)});
on(document,'keydown',e=>{if(e.key==='Escape'&&header.classList.contains('open')){openNav(false);menu.focus()}});
on(nav,'focusout',e=>{if(e.relatedTarget&&!header.contains(e.relatedTarget))openNav(false)});
const papers=all('.pub'),expand=$('#expand'),count=$('#count'),query=$('#query'),clear=$('#clear');
const opts = $('#search-options'),find=$('#find'),firstAuthor=$('#first-author');
const resetFilters=$('#clear-facets'),tally=$('#pub-tally');
const normalize=s=>s.toLowerCase().replace(/\bsam\s*2\b/g,'sam2').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const types=all('.types button');
const facets={area:all('.choices [data-area]'),method:all('.choices [data-method]')};
const selects={area:$('#pub-area'),method:$('#pub-method')};
const selectedFacets={area:'all',method:'all'};
const topics={reg:'image alignment registration reliable imaging stitching',brain:'brain neuro neurology',pet:'PET positron emission tomography molecular imaging radiotracer NYU Langone CAI2R',uro:'urology genitourinary',heart:'cardiac heart',cell:'cell cells tissue pathology microscopy histology',retina:'retina retinal imaging',abdomen:'abdominal pancreas colon tumor',endo:'endoscopy',lead:'first author',foundation:'SAM foundation models',seg:'segmentation',synthesis:'synthesis generative AI gen AI genai',multi:'multimodal multi modal',detection:'detection',stats:'biostatistics statistics',depth:'depth estimation'};
const paperTags=papers.map(p=>p.dataset.tags.split(' '));
const words=papers.map((p,i)=>normalize([...p.querySelectorAll('.pubinfo b,.title,.resources')].map(n=>n.textContent).join(' ')+' '+[...p.querySelector('.pubinfo').childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join(' ')+' '+(p.dataset.tags.includes('brain')&&!p.dataset.tags.includes('pet')?'spine MS ':'')+p.dataset.kind+' '+(p.dataset.alias||'')+' '+paperTags[i].map(k=>topics[k]).join(' ')));
const labels=new Map(Object.entries(facets).flatMap(([key,items])=>items.map(b=>[b.dataset[key],b.textContent])));
papers.forEach((p,i)=>{
 const note=document.createElement('div');
 note.className='pub-topics';
 note.textContent=paperTags[i].filter(key=>labels.has(key)).map(key=>labels.get(key)).join('  ·  ');
 $('.title',p).append(note);
});
let kind='all',showAll=false;
function displayPapers(){
 const terms=normalize(query.value).split(' ');
 const active=kind!=='all'||firstAuthor.checked||query.value.length>0||Object.values(selectedFacets).some(k=>k!=='all');
 const selected=papers.filter((p,i)=>(kind==='all'||p.dataset.kind.split(' ').includes(kind))&&(!firstAuthor.checked||paperTags[i].includes('lead'))&&
  Object.values(selectedFacets).every(k=>k==='all'||paperTags[i].includes(k))&&terms.every(w=>w==='pet'?paperTags[i].includes('pet'):words[i].includes(w)));
 $('#publications').classList.toggle('show-metrics',kind==='journal'&&selected.some(p=>p.querySelector('.jmetric')));
 types.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.type===kind)));
 for(const [group,buttons] of Object.entries(facets)){
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset[group]===selectedFacets[group])));
  selects[group].value=selectedFacets[group];
 }
 const limit=showAll?selected.length:5;
 for(const p of papers){const k=selected.indexOf(p);p.hidden=k<0||k>=limit}
 const total=selected.length+' '+(selected.length===1?'work':'works');
 tally.textContent=total;
 count.textContent=Math.min(limit,selected.length)+' of '+total;
 expand.hidden=selected.length<=5;$('#nothing').hidden=selected.length>0;clear.hidden=!query.value;resetFilters.hidden=!active;
 expand.textContent=showAll?'Show fewer':'Show all '+selected.length+' works';
}
function refreshPapers(){
 showAll=kind!=='all'||firstAuthor.checked||!!query.value||Object.values(selectedFacets).some(k=>k!=='all');
 displayPapers();
}
function chooseFacet(k,value){
 selectedFacets[k]=value;refreshPapers()
}
function resetPapers(){
 selectedFacets.area=selectedFacets.method=kind='all';firstAuthor.checked=false;query.value='';refreshPapers();
}
types.forEach(b=>b.onclick=()=>{kind=b.dataset.type;refreshPapers()});
for(const [key,buttons] of Object.entries(facets)){
 buttons.forEach(b=>b.onclick=()=>chooseFacet(key,selectedFacets[key]===b.dataset[key]?'all':b.dataset[key]));
 on(selects[key],'change',()=>chooseFacet(key,selects[key].value));
}
on(firstAuthor,'change',refreshPapers);
on(query,'input',refreshPapers);
clear.onclick=()=>{query.value='';refreshPapers();query.focus()};
resetFilters.onclick=$('#reset-search').onclick=()=>{
 resetPapers();types[0].focus({preventScroll:true});$('#publications').scrollIntoView({block:'start'})
};
find.onclick=()=>{
 opts.hidden=!opts.hidden;
 find.setAttribute('aria-expanded',String(!opts.hidden));
 if(!opts.hidden)query.focus({preventScroll:true});
 else {query.value='';refreshPapers()}
};
expand.onclick=()=>{
 const firstNew=papers.filter(p=>!p.hidden).pop();
 showAll=!showAll;displayPapers();
 if(!showAll)$('#publications').scrollIntoView();
 else if(firstNew)firstNew.scrollIntoView({block:'nearest'});
};
displayPapers();

const modal=$('#demo'),frame=$('#embed'),save=$('#save-tool');
let download;
for(const btn of all('[data-tool]')){
 btn.onclick=()=>{
  const key=btn.dataset.tool,name=key==='bio'?'BioStitch Lite':'CTgov Atlas';
  const raw=Uint8Array.from(unpackSection(demoSource[key]),c=>c.charCodeAt(0));
  let source=new TextDecoder().decode(raw);
  if(document.documentElement.dataset.theme==='dark')source=source.replace('</head>',"<style>:root{color-scheme:dark;--ink:#edf5f2;--ink2:#c4d9d6;--green:#9fe4d4;--fog:#a7bcb7;--muted:#a7bcb7;--line:#354c4b;--paper:#14292a;--dark:#0b1c1f}\nbody{background:#0c1c1e}\n.overview,.panel,dialog,.viewer,aside,.search,select,.actions button,.pagination button,body:has(#tiles) header,body:has(#tiles) button:not(.bare,.text,.main){background:var(--paper);color:var(--ink);border-color:var(--line)}\n#stage{background:radial-gradient(#314647 1px,transparent 1px) 0 0/16px 16px,#102224}\nth,kbd,#mode,#strip{background:#0f2022;color:var(--muted)}\n#mode [aria-pressed=true],#dataset-name,tbody tr:hover,body:has(#tiles) button:not(.main):hover{background:#264545;color:var(--green)}\n#chart button strong,td:first-child button,.posted,.search input,.search input::placeholder{color:var(--green)}\n#chart button:hover i,#chart button.active i{background:var(--mint)}\nbutton.main{background:#176657;border-color:#266960}\n#note.alert,#badge.warn,td.warn{color:#fcb88c}\n</style></head>");
  $('#toolname').textContent=name;
  frame.title=name;save.download=name.replace(/ /g,'-')+'.html';
  download=URL.createObjectURL(new Blob([raw],{type:'text/html;charset=utf-8'}));
  save.href=download;
  modal.showModal();frame.srcdoc=source;
 };
}
$('#close').onclick=()=>modal.close();
on(modal,'close',()=>{frame.removeAttribute('srcdoc');if(download)URL.revokeObjectURL(download);save.removeAttribute('href')});
on(modal,'click',e=>{
 if(e.target!==modal)return;
 const box=modal.getBoundingClientRect();
 if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)modal.close();
});
function makeTissue(){
 const f=document.createElement("canvas");f.width=1152;f.height=864;
 const g=f.getContext('2d');let state=2333;
 const rng=()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296};
 g.fillStyle='#f1e6d7';g.fillRect(0,0,1152,864);
 g.lineCap='round';
 for(let i=0;i<85;i++){
  let x=1250*rng()-40,y=980*rng()-50,rad=36+85*rng(),t=rng()*6.28;
  g.beginPath();g.ellipse(x,y,rad,rad*.66,t,0,Math.PI*2);g.lineWidth=17+rng()*22;g.strokeStyle=i%2?'#a981a356':'#cb809555';g.stroke();
  g.lineWidth=3;g.strokeStyle='#73476985';g.stroke();
  for(let n=0;n<48;n++){
   let a=n*Math.PI/24+.02*rng(),rr=rad+22*(rng()-.5),u=rr*Math.cos(a),v=.66*rr*Math.sin(a);
   g.beginPath();g.ellipse(x+u*Math.cos(t)-v*Math.sin(t),y+v*Math.cos(t)+u*Math.sin(t),2+3*rng(),1.3+2*rng(),t+a,0,Math.PI*2);g.fillStyle=rng()>.3?'#603e63c5':'#98415e9d';g.fill()
  }
 }
 for(let j=0;j<12500;j++){
  let x=rng()*1152,y=rng()*864;
  g.fillStyle=j%3?'#c073834d':'#634d697b';g.fillRect(x,y,1+rng()*2,1+rng()*2)
 }
 return f.toDataURL("image/jpeg",.91)
}
const gallery=Object.fromEntries(all('[data-art]').map(el=>[el.dataset.art,el]));
gallery.fields.src=makeTissue();
const tour=$('#tour'),present=$('#present'),media=matchMedia('(min-width:900px) and (min-aspect-ratio: 6/5)');
const tourButtons=all('[data-tour]');
let showing=-1,enteredBy=null;
const labs=all('.lab').map((el,i)=>{
 const st=studies[i],q={...st.params},canvas=$('canvas',el),cx=canvas.getContext('2d'),photo=$('.frame-fallback',el);
 const range=$('.probe',el),names=all('.modes button',el),base=$('select',el),reset=$('.zero',el),caption=$('.readout',el);
 const controls=$('.tweaks',el),slot=el.parentElement;
 let touched=false,drag=null,loaded=false;
 const wide=()=>tour.open&&showing===i&&media.matches&&el.parentElement===present;
 const fixed=()=>(i===0&&q.mode===2)||(i===3&&q.mode===2)||(i===2&&q.mode===3);
 const plane=$('.wipe-plane',el),quick=$('.quick',el),picks=all('.quick button',el),zoom=$('.zoom-box input',el),pct=$('.split-readout',el);
 const saved=new Map(),rect=()=>compareRect(i,q.mode);
 const sappTabs=all('.sapp-tabs button',el),previousView=[0,3];
 const thumbs=i===1?inputKeys.map((name,j)=>{
  const thumb=document.createElement('button');
  thumb.type='button';thumb.className='sapp-thumb';
  thumb.onclick=()=>{
   if(q.mode>=3){pickMode(3+j);return}
   const pair=inputPairs[q.mode].includes(name)?q.mode:inputPairs.findIndex(pair=>pair.includes(name));
   pickMode(pair,inputPairs[pair][0]===name?100:0);
  };
  $('.surface',el).append(thumb);
  return thumb
 }):[];
 function reportSapp(){
  const inputs=q.mode<3;
  const [l,r]=pairNames(i,q);
  for(const [j,b] of thumbs.entries()){
   const active=inputs?(q.value===100&&l===inputKeys[j]||q.value===0&&r===inputKeys[j]):j===q.mode-3;
   b.setAttribute('aria-label',inputs?'View '+inputKeys[j]+' image':'View segmented slice '+(j+1));
   b.setAttribute('aria-pressed',String(active));
  }
 }
 function alignPlane(){
  if(!plane||!rect())return;
  const [x,y,w,h]=rect(),[cw,ch,dx,dy]=wide()?studyFrame.large:studyFrame.small;
  thumbs.forEach((b,j)=>Object.assign(b.style,{left:100*(dx+534)/cw+'%',top:100*(dy+63+151*j)/ch+'%',width:100*136/cw+'%',height:100*136/ch+'%'}));
  Object.assign(plane.style,{left:100*(dx+x)/cw+'%',top:100*(dy+y)/ch+'%',width:100*w/cw+'%',height:100*h/ch+'%'});
 }
 function report(){
  range.value=String(q.value);
  let desc=infoText(i,q);
  if(rect()){
   plane.style.setProperty('--split',q.value+'%');
   pct.textContent=q.value+'% / '+(100-q.value)+'%';
   const [l,r]=pairNames(i,q);
   if(picks[0].textContent!==l)picks[0].textContent=l;
   if(picks[2].textContent!==r)picks[2].textContent=r;
   picks.forEach((b,k)=>{
    b.setAttribute('aria-label',k===0?'Show only '+l:k===1?'Compare '+l+' and '+r:'Show only '+r);
    b.setAttribute('aria-pressed',String(k===0?q.value===100:k===2?q.value===0:q.value>0&&q.value<100));
   });
   desc=l+' '+q.value+'%, '+r+' '+(100-q.value)+'%';
  }
  if(i===1)reportSapp();
  canvas.setAttribute('aria-label',st.modes[q.mode]+'. '+desc+'. '+st.notes[q.mode]);
  range.setAttribute('aria-valuetext',desc);
 }
 function render(){
  const detail=$('.keydata',el);
  if(i===1){
   detail.textContent=(q.mode<3?st.modes[q.mode]+' · Same slice':'T2w · Slice '+(q.mode-2)+' of 3')+' · '+(q.zoom?'Detail':'Full slice');
  }else if(i===2){
   detail.textContent=q.mode===3?'Trunk only / With branches':q.mode===2?'Input CT / Loss mask':heartNames[q.baseline]+' / LISynSeg';
  }else if(i===3){
   detail.textContent=q.mode===2?'Aligned sample':q.mode===1?'Loop error · '+Math.abs(q.value)+' px':'B2 offset · '+infoText(i,q);
  }else{
   detail.textContent=q.mode===2?'7T SWI · Lesion masks':q.mode===1?'7T MRI / Mask':'Diameter angle · '+infoText(i,q);
  }
  if(!cx||!loaded)return;
  const big=wide(),[w,h]=big?studyFrame.large:studyFrame.small;
  const dpr=big?1.45:1.7, W=Math.round(w*dpr),H=Math.round(h*dpr);
  if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
  cx.setTransform(W/w,0,0,H/h,0,0);
  if(big)paintStory(cx,gallery,i,q);else paintStudy(cx,gallery,i,q,1);
  canvas.hidden=false;photo.hidden=true;alignPlane();
 }
 function update(){
  const offset=i===1&&q.mode>=3?3:0;
  names.forEach((b,k)=>{
    if(i===1)b.textContent=st.modes[k+offset];
    b.setAttribute('aria-pressed',String(k+offset===q.mode))
  });
  if(i===1){
   sappTabs.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===offset/3)));
   $('.modes',el).setAttribute('aria-label',offset?'Choose a T2-weighted slice':'Compare MRI inputs');
  }
  if(base){base.value=String(q.baseline);base.parentElement.hidden=i===2&&q.mode>=2}
  if(zoom)zoom.checked=q.zoom;
  controls.hidden=fixed();
  if(quick)quick.hidden=!rect();if(plane)plane.hidden=!rect();
  range.min=String(st.min);range.max=String(rect()?100:st.max);
  const prompt=rect()?'Move the divider':i===0?'Rotate the diameter':'Shift field B2';
  $('.adjust span',el).textContent=prompt;range.setAttribute('aria-label',prompt);
  canvas.classList.toggle('passive',fixed()||!!rect());caption.textContent=st.notes[q.mode];report();render();
 }
 function set(x){
  if(!Number.isFinite(x)||fixed())return;
  touched=true;q.value=Math.min(rect()?100:st.max,Math.max(st.min,Math.round(x)));report();render()
 }
 function cancel(){drag=null}
 function pickMode(k,split){
  cancel();touched=true;saved.set(q.mode,q.value);
  if(i===1)previousView[Math.floor(q.mode/3)]=q.mode;
  q.mode=k;
  q.value=split??saved.get(k)??(rect()?naturalSplit(i,q):i===0?28:i===3?q.value:50);update()
 }
 names.forEach((b,k)=>b.onclick=()=>pickMode(k+(i===1&&q.mode>=3?3:0),i===1&&q.mode<3?50:undefined));
 sappTabs.forEach((b,j)=>b.onclick=()=>{if(Math.floor(q.mode/3)!==j)pickMode(previousView[j])});
 if(base)on(base,'change',()=>{cancel();touched=true;q.baseline=Number(base.value);update()});
 if(zoom)on(zoom,'change',()=>{cancel();touched=true;q.zoom=zoom.checked;saved.clear();q.value=naturalSplit(i,q);update()});
 picks.forEach((b,k)=>b.onclick=()=>{cancel();set([100,naturalSplit(i,q),0][k])});
 const fromRange=()=>set(Number(range.value));on(range,'input',fromRange);on(range,'change',fromRange);
 reset.onclick=()=>{cancel();touched=true;q.value=rect()?naturalSplit(i,q):i===3?0:st.params.value;update()};
 function point(e){
  const r=canvas.getBoundingClientRect(),[w,h,dx,dy]=wide()?studyFrame.large:studyFrame.small;
  return {x:(e.clientX-r.left)*w/r.width-dx,y:(e.clientY-r.top)*h/r.height-dy};
 }
 function move(e){
  if(!drag||drag.id!==e.pointerId)return;
  if(e.cancelable)e.preventDefault();
  if(rect()){
   const b=plane.getBoundingClientRect();
   if(b.width>0)set(100*(e.clientX-b.left-drag.grip)/b.width)
  }
  else{
   const pos=point(e);
   if(i===0){const ang=Math.atan2(192-pos.y,pos.x-360)*180/Math.PI;if(Math.hypot(192-pos.y,pos.x-360)>9)set((Math.round(ang)+180)%180)}
   else if(i===3)set(drag.origin+(pos.x-drag.x)/(q.mode===1?3:1))
  }
 }
 function start(e){
  if(!loaded||fixed()||drag||e.isPrimary===false||e.button>0)return;
  const pos=point(e);
  if(!rect()&&(pos.x<0||pos.x>720||pos.y<0||pos.y>570))return;
  if(i===0&&!rect()&&Math.hypot(360-pos.x,192-pos.y)>205)return;
  if(rect()&&e.currentTarget!==plane)return;
  let grip=0;
  if(rect()){
   const b=plane.getBoundingClientRect();
   const dx=e.clientX-b.left-b.width*q.value/100,dy=e.clientY-b.top-b.height*.78;
   // Keep the pointer's grab offset; a click elsewhere still jumps to that slice position.
   if(Math.max(Math.abs(dx),Math.abs(dy))<=Math.max(24,b.width*.07))grip=dx;
  }
  drag={id:e.pointerId,origin:q.value,x:pos.x,grip};
  try{e.currentTarget.setPointerCapture(e.pointerId)}catch{}
  move(e);
 }
 function finish(e){if(!drag||drag.id!==e.pointerId)return;if(e.type==='pointerup'&&Number.isFinite(e.clientX))move(e);cancel()}
 for(const node of [canvas,plane].filter(Boolean)){node.addEventListener('pointerdown',start,{passive:false});on(node,'lostpointercapture',finish)}
 window.addEventListener('pointermove',move,{passive:false});window.addEventListener('pointerup',finish,{passive:false});
 on(window,'pointercancel',finish);on(window,'blur',cancel);if(media.addEventListener)on(media,'change',cancel);
 function attach(){cancel();touched=true;slot.style.minHeight=el.getBoundingClientRect().height+'px';present.appendChild(el);update()}
 function restore(){cancel();slot.appendChild(el);slot.style.minHeight='';update()}
 function introduce(){
  if(reduce.matches||touched||!loaded||!rect())return;
  const stop=naturalSplit(i,q),start=performance.now();
  const frame=now=>{
   if(touched||reduce.matches){if(!touched){q.value=stop;report();render()}return}
   const p=cap((now-start)/1100),next=Math.round(stop+28*Math.sin(p*Math.PI*2)*(1-p));
   if(next!==q.value){q.value=next;report();render()}if(p<1)requestAnimationFrame(frame)
  };requestAnimationFrame(frame)
 }
 return {el,q,slot,attach,restore,render,update,ready(){
  loaded=true;update();
  if(!reduce.matches&&rect()&&typeof IntersectionObserver==='function'){
   const watcher=new IntersectionObserver(entries=>{if(entries.some(entry=>entry.isIntersecting)){watcher.disconnect();introduce()}},{threshold:.35});watcher.observe(el)
  }
 }};
});
function changePage(n){
 if(showing!==-1)labs[showing].restore();
 showing=(n+labs.length)%labs.length;
 const st=studies[showing];
 $('#guide').textContent=st.agent;
 tour.style.setProperty('--accent',st.color);
 $('#step').textContent='0'+(showing+1)+' / 04';
 $('#tour-topic').textContent=st.topic+'  ·  '+st.area;
 $('#tour-question').textContent=st.titles.join(' ');
 $('#tour-note').textContent=st.why.join(' ')+' '+st.result.join(' ');
 labs[showing].attach();$('#tour-body').scrollTop=0;
}
for(const b of tourButtons)b.onclick=()=>{
 if(tour.open)return;
 enteredBy=b;openNav(false);tour.showModal();changePage(Number(b.dataset.tour));
};
$('#prev-case').onclick=()=>changePage(showing-1);
$('#next-case').onclick=()=>changePage(showing+1);
$('#exit-tour').onclick=()=>tour.close();
tour.addEventListener('keydown',e=>{
 if(e.target.tagName==='INPUT'||e.target.tagName==='SELECT'||e.shiftKey||e.altKey||e.metaKey||e.ctrlKey)return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  e.preventDefault();changePage(showing+(e.key==='ArrowLeft'?-1:1));
 }
});
on(tour,'close',()=>{
 const last=showing;showing=-1;
 if(last!==-1)labs[last].restore();
 const btn=enteredBy;
 btn?.focus({preventScroll:true});request();
});
if(media.addEventListener)on(media,'change',()=>{if(showing!==-1)labs[showing].render()});
on(window,'resize',()=>{if(showing!==-1)labs[showing].render()});
const artLoaded=img=>new Promise((resolve,reject)=>{
 if(img.complete){if(img.naturalWidth)resolve();else reject();return}
 img.addEventListener('load',resolve,{once:true});img.addEventListener('error',reject,{once:true});
});
const artKeys=Object.keys(gallery);
const groups=[['swi','rim','mask'],[...inputKeys.map(key=>key.toLowerCase()),...artKeys.filter(k=>/^(sapp|layer)\d$/.test(k))],artKeys.filter(k=>k.includes('-')).concat(['labels','ignore']),['fields']];
labs.forEach((lab,i)=>Promise.all(groups[i].map(key=>artLoaded(gallery[key]))).then(()=>{
 lab.ready();request();
}).catch(()=>{
 lab.el.classList.add('still');$('.readout',lab.el).textContent='Interactive view unavailable. The original figure is shown.';
}));

const moreNews=$('#more-news');
const moreItems=all("#news-items li[hidden]");
moreNews.onclick=()=>{
 const expanded=moreNews.getAttribute('aria-expanded')==='true';
 moreItems.forEach(n=>n.hidden=expanded);
 moreNews.setAttribute('aria-expanded',String(!expanded));
 moreNews.textContent=expanded?'View all news':'Show less';
};
const photoButtons=all('[data-photo]'),viewer=$('#photos'),full=$('#photo-large');
let photoIndex=0,photos=[];
function photoAt(i){
 photoIndex=(i+photos.length)%photos.length;
 const photo=photos[photoIndex],source=$('img',photo);
 full.src=source.src;
 full.alt=source.alt;
 const label=$('#photo-label');
 viewer.classList.toggle('travel',!!photo.dataset.place);
 if(photo.dataset.place)label.replaceChildren($('svg',photo).cloneNode(true),document.createTextNode(photo.dataset.place));
 else label.textContent=full.alt;
}
photoButtons.forEach(button=>button.onclick=()=>{
 photos=all('[data-photo]',button.closest('.moments, #honors'));
 photoAt(photos.indexOf(button));
 viewer.showModal();
});
$('#photo-back').onclick=()=>photoAt(photoIndex-1);
$('#photo-next').onclick=()=>photoAt(photoIndex+1);
$('#photo-close').onclick=()=>viewer.close();
viewer.addEventListener('click',e=>{
 const b=viewer.getBoundingClientRect();
 if(e.target===viewer&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))viewer.close();
});
viewer.addEventListener('keydown',e=>{
 if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
 e.preventDefault();photoAt(photoIndex+(e.key==='ArrowLeft'?-1:1))
});
let swipe;
full.addEventListener('touchstart',e=>{
 swipe=e.touches.length===1?e.touches[0]:null;
},{passive:true});
full.addEventListener('touchend',e=>{
 if(!swipe||!e.changedTouches.length)return;
 const dx=e.changedTouches[0].clientX-swipe.clientX,dy=e.changedTouches[0].clientY-swipe.clientY;
 swipe=null;
 if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.6)photoAt(photoIndex+(dx<0?1:-1))
},{passive:true});
full.addEventListener('touchcancel',()=>{swipe=null},{passive:true});

const chapters=all('.chapter'),tabs=all('.categories [role=tab]'),work=$('#research');
function selectArea(i,remember=false){
 if(i<0||i>=chapters.length)return;
 chapters.forEach((p,k)=>{p.hidden=k!==i;tabs[k].tabIndex=k===i?0:-1;tabs[k].setAttribute('aria-selected',String(k===i))});
 $('#begin').dataset.tour=String(i);
 if(remember){try{history.replaceState(null,'','#'+chapters[i].id)}catch{}}
}
tabs.forEach((tab,i)=>{
 tab.onclick=()=>selectArea(i,true);
 tab.addEventListener('keydown',e=>{
  const n=tabs.length,k=({ArrowLeft:(i+n-1)%n,ArrowRight:(i+1)%n,Home:0,End:n-1})[e.key];
  if(k===undefined)return;
  e.preventDefault();selectArea(k,true);tabs[k].focus({preventScroll:true})
 });
});
function follow(id=location.hash.slice(1),focus=false){
 if(id==='endoscopy'||id.startsWith('papers-')){
  const parts=(id==='endoscopy'?'endo':id.slice(7)).split('-');
  const key=parts[0];
  const type=Object.keys(facets).find(k=>facets[k].some(b=>b.dataset[k]===key));
  if(!type)return false;
  resetPapers();
  selectedFacets[type]=key;
  for(const extra of parts.slice(1)){
   const other=Object.keys(facets).find(group=>group!==type&&facets[group].some(b=>b.dataset[group]===extra));
   if(other)selectedFacets[other]=extra;
  }
  refreshPapers();
  if(focus){
   const btn=facets[type].find(b=>b.dataset[type]===key);
   (btn.getClientRects().length?btn:selects[type]).focus({preventScroll:true});
  }
  requestAnimationFrame(()=>$('#publications').scrollIntoView({block:'start'}));
  return true
 }
 const node=document.getElementById(id);if(!node)return false;
 const match=node.closest('.chapter');
 if(match)selectArea(chapters.indexOf(match));
 if(node.tagName==='DETAILS')node.open=true;
 if(!match&&node.tagName!=='DETAILS')return false;
 if(id==='light-my-cells'||id==='trials'||id==='molecular-imaging'){
  if(focus)$('summary',node)?.focus({preventScroll:true});
  requestAnimationFrame(()=>node.scrollIntoView({block:'center'}));
  return true
 }
 if(focus)(match?tabs[chapters.indexOf(match)]:$('summary',node))?.focus({preventScroll:true});
 requestAnimationFrame(()=>{(match?work:node).scrollIntoView({block:'start'})});
 return true
}
document.addEventListener('click',e=>{
 if(e.button!==0||e.metaKey||e.shiftKey||e.altKey||e.ctrlKey)return;
 const a=e.target.closest('a[href^="#"]');
 if(!a||!follow(a.hash.slice(1),true))return;
 e.preventDefault();
 if(a.hash!==location.hash){try{history.pushState(null,'',a.hash)}catch{}}
});
on(window,'hashchange',()=>follow());
if(location.hash)follow();

// Parametric surface of the figure. Distances share the same world coordinates
// as the organ illustrations, focus indicators and cellular emitters.
function anatomyAtlas({stage,reduce,select}){
 const canvas=stage.querySelector('#anatomy'), front=canvas.getContext('2d');
 const buffer=document.createElement('canvas'),ctx=buffer.getContext('2d',{willReadFrequently:true});
 const sprite=stage.querySelector('#sparks'),points=document.createElement('canvas'),light=points.getContext('2d',{willReadFrequently:true}),lit=sprite.getContext('2d');
 const organs=[...stage.querySelectorAll('.inset')],targets=[...stage.querySelectorAll('.focus-node')];
 const {PI,cos,sin,pow,abs,exp,sqrt,max,min}=Math;
 const tau=2*PI, clamp=v=>max(0,min(1,v)),mix=(a,b,k)=>a+(b-a)*k;
 const ramp=(v,l,h)=>{const p=clamp((v-l)/(h-l));return p*p*(3-2*p)};
 const ease=t=>.5-.5*cos(PI*t);
 const anatomy=[
   {x:0,y:499,z:0,angle:-.24,mag:1},
   {x:1,y:43,z:9,angle:-.52,mag:8.2,extent:106},
   {x:0,y:380,z:10,angle:.04,mag:4.65,extent:180},
   {x:19,y:242,z:53,angle:.23,mag:11.3,extent:79},
   {x:-29,y:63,z:40,angle:-.49,mag:22,extent:40},
   {x:0,y:500,z:0,angle:.14,mag:1}
 ];

 let seed=241183;
 const rng=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};
 const parts=[],dots=[];
 // Each cross section is [height, lateral shift, radius, depth, forward shift].
 // Interpolating between sections maintains the taper and curvature of the limbs.
 function surface(rows,side,type,levels,strands,nodes){
  function slice(y){
   let i=0;while(i+2<rows.length&&rows[i+1][0]<y)i++;
   const a=rows[max(0,i-1)],b=rows[i],c=rows[i+1],d=rows[min(i+2,rows.length-1)];
   const k=(y-b[0])/(c[0]-b[0]),p=k*k,q=p*k;
   const out=[y];for(let j=1;j<5;j++){
    const u=b[j]||0,v=c[j]||0,w=a[j]||0,r=d[j]||0;
    const l=(v-w)*(c[0]-b[0])/(c[0]-a[0]),m=(r-u)*(c[0]-b[0])/(d[0]-b[0]);
    out.push((2*q-3*p+1)*u+(q-2*p+k)*l+(-2*q+3*p)*v+(q-p)*m)
   }
   return out
  }
  function point(s,a,depth=1){
   const [y,cx,rx,rz,cz]=s,ca=cos(a),sa=sin(a);
   let x=rx*ca*depth,z=rz*sa*depth,yy=y;
   if(type==='face'){
    const nose=exp(-pow((y-72)/10,2))*11+exp(-pow((y-89)/6,2))*4;
    z+=nose*pow(max(0,sa),23)-4*exp(-pow((y-60)/5,2))*pow(max(0,sa),5);
    const turn=-.53;
    [x,z]=[x*cos(turn)+z*sin(turn),z*cos(turn)-x*sin(turn)];
   }else if(type==='core'){
    yy+=clamp((y-140)/32)*clamp((510-y)/55)*(4+4*cos(y/87))*sa;
    z+=max(sa,0)*8*exp(-pow((y-225)/44,2))*abs(ca);
   }else if(type==='arm'||type==='leg'){
    yy+=sa*(type==='arm'?2.8:4.2);z+=sa*ca*rx*.16;
   }
   return [side*(cx+x),yy,cz+z]
  }
  const start=rows[0][0],end=rows[rows.length-1][0],count=strands*2;
  const lines=Array.from({length:levels+1},(_,i)=>{
   const s=slice(mix(start,end,i/levels));
   return Array.from({length:count},(_,j)=>point(s,j*tau/count));
  });
  parts.push({lines,count,type,side});
  for(let n=0;n<nodes;n++){
   const s=slice(mix(start,end,rng())),t=rng()*tau;
   const at=point(s,t,.18+.82*sqrt(rng()));
   dots.push({at,delay:clamp((at[1]-.5)/1060+rng()*.21-.08),phase:rng()*tau,r:rng(),tone:rng()});
  }
 }
 for(const s of [-1,1]){
  surface([[442,54,33,47,-5],[485,57,53,74,-3],[538,61,54,69],[586,64,47,62,5],[664,68,33,42,10],[699,70,30,36,12],[721,72,32,34,9],[738,73,29,33,2],[788,75,35,44,-6],[817,78,34,41,-10],[863,81,25,31,-8],[926,83,17,22,-4],[953,84,18,22,0],[966,86,14,17,2]],s,'leg',66,14,188);
  surface([[932,84,13,19,-4],[954,85,19,28,0],[972,90,22,48,25],[987,98,26,66,37],[998,102,25,68,40],[1000,100,23,58,39]],s,'shoe',13,12,24);
 }
 surface([[80,0,31,35,-5],[106,0,33,39,-3],[132,0,35,39,-3],[143,0,46,43,-6],[158,0,87,54,-6],[171,0,114,66,-2],[195,0,119,76,0],[228,0,113,83,0],[263,0,110,78,0],[311,0,96,70,0],[354,0,86,63,0],[382,0,86,62,0],[420,0,98,73,-1],[451,0,107,81,-2],[476,0,108,75,-3],[495,0,94,68,-2],[507,0,67,49,0],[510,0,20,18,1]],1,'core',57,24,442);
 for(const s of [-1,1]){
  surface([[165,101,7,10,-4],[171,107,25,30,-4],[196,116,34,47,-2],[228,123,32,42,1],[250,128,28,37,3],[273,134,29,38,3],[312,145,24,31,-1],[342,152,21,24,-6],[359,157,23,27,-3],[383,164,24,29,2],[423,176,19,23,15],[470,187,13,15,27],[484,190,14,14,30]],s,'arm',39,12,100);
  surface([[471,187,12,13,27],[489,192,16,15,30],[509,197,20,13,34],[527,199,19,12,33],[537,201,14,10,33]],s,'hand',10,9,17);
  for(let j=0;j<4;j++){
   const dx=186+j*9.1,l=[37,44,39,28][j];
   surface([[522,dx,4.1,6,34],[538,dx+3,4.3,5.3,32],[530+l*.76,dx+4+j,3.6,4,28],[530+l,dx+4+j*1.4,2.4,3,21]],s,'digit',6,5,3)
  }
  surface([[494,183,6,8,36],[512,178,6.5,7,43],[528,172,5,5,48],[537,169,3,4,47]],s,'digit',6,5,4)
 }
 surface([[0,1,2,3,-3],[4,0,19,26,-2],[12,0,33,42,-1],[25,0,43,54,0],[42,0,47,59,1],[62,0,45,59,1],[76,0,43,53,5],[93,0,38,44,11],[107,0,32,34,17],[118,0,22,23,24],[123,0,9,11,30]],1,'face',28,21,86);
 const anatomyLines=[];
 function spline(nodes,w=1,tone='green'){
  const out=[nodes[0]];
  for(let i=0;i<nodes.length-1;i++){
   const a=nodes[max(0,i-1)],b=nodes[i],c=nodes[i+1],d=nodes[min(i+2,nodes.length-1)];
   for(let j=1;j<=6;j++){
    const u=j/6,v=u*u,f=v*u;
    out.push(b.map((x,n)=>.5*(2*x+(c[n]-a[n])*u+(2*a[n]-5*x+4*c[n]-d[n])*v+(3*x-a[n]-3*c[n]+d[n])*f)))
   }
  }
  anatomyLines.push({out,w,tone})
 }
 // Vertebrae, rib cage and limb landmarks give the camera stable depth cues.
 for(let n=0;n<23;n++){
  const y=105+14*n,z=-20-11*sin(n*.4),w=5+n*.24;
  spline([[-w,y,z],[0,y+2,z+6],[w,y,z]],2.1,'bone')
 }
 spline([[2,40,-10],[0,130,-24],[0,203,-32],[0,331,-16],[0,426,-38]],2.5,'bone');
 for(let s of [-1,1]){
  const line=(pts,w,t)=>spline(pts.map(([x,y,z])=>[s*x,y,z]),w,t);
  line([[8,175,54],[36,166,55],[78,169,46],[116,180,13]],3,'bone');
  line([[23,104,27],[23,129,29],[43,147,36],[98,168,29]],1.8);
  for(let i=0;i<10;i++){
   const w=62+28*sin((i+1)*.225),y=173+12*i;
   line([[4,y,-30],[w*.61,y-6,-43],[w,y+9,-12],[w*.93,y+21,25],[w*.55,y+28,56],[10+i*1.5,y+24,68]],1.7,'bone')
  }
  line([[10,204,25],[21,155,21],[17,116,14],[25,81,17]],1.7,'copper');
  line([[12,196,31],[52,171,27],[101,185,17],[125,243,17],[143,317,2],[154,353,9],[166,418,27],[187,478,35],[196,520,39]],1.6,'copper');
  line([[119,203,0],[147,339,-6],[180,467,25]],3,'bone');
  line([[15,447,20],[43,466,20],[56,520,21],[50,625,21],[67,711,13],[69,761,18],[79,835,3],[82,940,1],[93,988,55]],1.55,'copper');
  line([[73,476,-5],[62,585,-1],[70,708,7],[76,831,0],[84,953,0]],3.4,'bone');
  line([[5,476,31],[58,440,43],[90,409,12],[76,471,-15],[38,500,6],[5,476,31]],3.5,'bone');
  line([[5,242,53],[49,243,54],[52,218,11],[78,264,28],[67,290,39],[14,274,63],[5,242,53]],1.6);
  line([[8,390,54],[41,379,47],[72,342,30],[80,310,22]],1.7);
 }
 spline([[15,245,31],[0,297,39],[0,381,40],[0,438,30]],2.3,'copper');

 const factor=.296;
 let frame=0,last=0,chosen=0,travel=null,look=-1,atRest=false,previousState;
 const preset=i=>({...anatomy[i],cells:i===5?1:0,focus:[1,2,3,4].map(j=>+(i===j))});
 let cam=preset(0);
 const distance=1450;
 function project([x,y,z]){
  const a=cam.angle,xx=x-cam.x,zz=z-cam.z;
  const dz=zz*cos(a)-xx*sin(a);
  const unit=cam.mag*factor*distance/(distance-dz*min(3,sqrt(cam.mag)));
  return [(xx*cos(a)+zz*sin(a))*unit,(y-cam.y)*unit,dz]
 }
 const paths=(g,list)=>{
  g.moveTo(list[0][0],list[0][1]);for(let i=1;i<list.length;i++)g.lineTo(list[i][0],list[i][1])
 };
 function paintSkin(g,part){
  const {count,lines,type}=part;
  const outlineA=[],outlineB=[],grid=[];
  const zoom=cam.mag,large=zoom>3;
  let minX=Infinity,maxX=-Infinity;
  for(let i=0;i<lines.length;i++){
   const edge=lines[i],rough=(edge[0][1]-cam.y)*zoom*factor;
   if(abs(rough)>210+zoom*8)continue;
   const row=edge.map(project);
   let l=row[0],r=row[0];
   for(const p of row){if(p[0]<l[0])l=p;if(p[0]>r[0])r=p}
   minX=min(minX,l[0]);maxX=max(maxX,r[0]);
   outlineA.push(l);outlineB.push(r);grid.push(row)
  }
  if(!grid.length||minX>182||maxX< -182)return;
  const width=maxX-minX;
  if(width<.05)return;
  g.beginPath();paths(g,outlineA);
  for(let i=outlineB.length-1;i>=0;i--)g.lineTo(outlineB[i][0],outlineB[i][1]);g.closePath();
  const grad=g.createLinearGradient(minX,0,maxX,0);
  grad.addColorStop(0,'#92ece6c7');grad.addColorStop(.14,'#4cbfb1a6');
  grad.addColorStop(.31,'#468d9284');grad.addColorStop(.55,'#0630399d');
  grad.addColorStop(.86,'#5cd5c988');grad.addColorStop(1,'#c2fff4ba');
  g.fillStyle=grad;g.fill();
  if(cam.cells>.01){g.save();g.globalAlpha=cam.cells*.81;g.fillStyle='#08373b';g.fill();g.restore()}
  g.strokeStyle=type==='digit'?'#aefff896':'#bbfff8ec';g.lineWidth=type==='digit'?.4:.87;g.stroke();
  if(type==='digit')return;
  g.strokeStyle='#aafef96e';g.lineWidth=.43;
  g.beginPath();
  for(let k=0;k<grid.length;k++){
   const row=grid[k];
   for(let j=0;j<count;j++){
    const [x,y,d]=row[j];
    if(d< -22)continue;
    const right=row[(j+1)%count];
    g.moveTo(x,y);g.lineTo(right[0],right[1]);
    if(k&&!(j%2)){
     const n=grid[k-1][j],m=grid[k-1][(j+((k+j/2)%2===0?2:count-2))%count];
     g.moveTo(n[0],n[1]);g.lineTo(x,y);g.lineTo(m[0],m[1])
    }
   }
  }
  g.stroke();
  g.fillStyle='#bbfcf4';g.beginPath();
  for(let k=0;k<grid.length;k+=2)for(let j=0;j<count;j+=2){
   const [x,y,d]=grid[k][j];if(d< -22)continue;
   const size=(j+3*k)%7===0?1.47:.81;
   g.rect(x-size*.5,y-size*.5,size,size)
  }
  g.fill()
 }

 function initLayer(c,g){
  const dim=canvas.width;
  g.setTransform(dim/500,0,0,dim/500,dim/2,dim/2);
  g.clearRect(-251,-251,502,502);g.lineCap='round';g.lineJoin='round'
 }
 function dot(g,x,y,r,color){
  g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,tau);g.fill()
 }
 function halo(g,x,y,r,a,b){
  const grad=g.createRadialGradient(x,y,0,x,y,r);
  grad.addColorStop(0,a);grad.addColorStop(1,b);dot(g,x,y,r,grad)
 }
 function drawBody(){
  const paper=document.documentElement.dataset.theme==='dark'?'#0d1b1e':'#faf9f5';
  const z=cam.mag,fade=ramp(z,1.4,6.3);
  const g=ctx;initLayer(canvas,g);
  g.save();g.beginPath();g.arc(0,0,168,0,tau);g.clip();
  // The light field is sampled in the same camera coordinates as the mesh.
  const deep=1-ramp(z,1.02,3.15);
  g.save();g.globalAlpha=deep;
  const pool=g.createRadialGradient(-20,-38,7,0,0,173);
  pool.addColorStop(0,'#1c6568');pool.addColorStop(.56,'#0b3a40');pool.addColorStop(1,'#061f24');
  dot(g,0,0,168,pool);
  halo(g,-5,7,117,'#36b5ad30','#30a49900');
  g.strokeStyle='#83cac43a';g.lineWidth=.7;
  for(let j=0;j<120;j++){
   const u=tau*j/120,rt=j%10?160:155;
   g.beginPath();g.moveTo(rt*cos(u),rt*sin(u));g.lineTo(164*cos(u),164*sin(u));g.stroke()
  }
  for(const [w,h,angle] of [[119,145,.24],[110,150,-.51],[157,40,-.36],[153,56,.32]]){
   g.beginPath();g.ellipse(0,0,w,h,angle,0,tau);g.stroke()
  }
  for(let y=-141;y<148;y+=13)for(let x=-145;x<148;x+=13){
   if(x*x+y*y<23500)dot(g,x,y,.72,'#a0e2d94f')
  }
  g.lineWidth=.8;g.strokeStyle='#88fae08a';
  for(let i=1;i<=3;i++){g.beginPath();g.ellipse(0,147,16+10*i,1.3+i*1.8,0,0,tau);g.stroke()}
  g.restore();g.save();g.globalAlpha=1-ramp(z,1.45,4);

  for(const part of parts)paintSkin(g,part);
  for(const line of anatomyLines){
   g.beginPath();paths(g,line.out.map(project));
   g.strokeStyle=line.tone==='copper'?'#fbc788cf':line.tone==='bone'?'#d0fff9c6':'#9ae6d5ae';
   g.lineWidth=line.w*min(1.3,.33*sqrt(z));g.stroke()
  }
  g.restore();
  if(z>1.03){
   const rim=g.createRadialGradient(0,0,88,0,0,168);rim.addColorStop(0,paper+'00');rim.addColorStop(1,paper);
   g.globalAlpha=ramp(z,1,1.6);g.fillStyle=rim;g.fillRect(-170,-170,340,340)
  }
  g.restore();
  g.save();g.beginPath();g.arc(0,0,165,0,tau);g.clip();
  // The exact same projected world anchors drive the wireframe and organ layers.
  for(let k=0;k<4;k++){
   const i=k+1,a=anatomy[i],f=cam.focus[k],img=organs[k];
   const [x,y]=project([a.x,a.y,a.z]);
   const scale=min(286,a.extent*z*factor)*(i===4?(.25+.75*ramp(z,1,10)):1);
   const opacity=ramp(z,1.26,2.8)*(1-ramp(z,1,3.8)*(1-f))*(i===4?ramp(z,1.2,3.2):1)*(.93+.07*f);
   img.style.width=scale/5+'%';img.style.height=scale/5+'%';
   img.style.left=50+x/5+'%';img.style.top=50+y/5+'%';
   img.style.opacity=opacity;
   if(opacity>.01&&z>1.8){
    g.globalAlpha=opacity*ramp(z,1.8,4)*.84;halo(g,x,y,scale*.66,paper+'ed',paper+'00')
   }
  }
  g.restore();
  // Commit a complete frame together. Interrupted camera moves never expose
  // a cleared canvas beneath the four vector layers.
  front.globalCompositeOperation='copy';front.drawImage(buffer,0,0)
 }
 let cellCloud=[];
 function precompute(){
  cellCloud=dots.map(p=>{
   const [x,y,z]=project(p.at);return {...p,x,y,z}
  }).filter(p=>p.x*p.x+p.y*p.y<26300).sort((a,b)=>a.z-b.z)
 }
 function sparkle(t){
  const g=light;initLayer(sprite,g);g.save();
  g.beginPath();g.arc(0,0,164,0,tau);g.clip();
  const z=cam.mag,c=cam.cells;
  if(c>.002){
   // The pulse spreads over the same surface samples used by the mesh.
   g.globalAlpha=c*.68;
   for(const p of cellCloud){
    const intensity=reduce.matches?1:ramp(c*1.23,p.delay,p.delay+.22);
    if(intensity<=0)continue;
    const pulse=reduce.matches?.7:.56+.44*sin(t*.0024+p.phase-p.y*.022);
    const r=(.48+1.47*p.r*p.r)*(.75+.61*pulse)*intensity;
    const warm=p.tone>.67,front=(p.z+90)/180;
    g.globalAlpha=intensity*min(1,.62+.34*front+.18*pulse);
    if(p.r>.83){
     g.globalAlpha*=.60;dot(g,p.x,p.y,3.3*r,warm?'#ffb65b66':'#c1fff963');
     g.globalAlpha=min(1,intensity*.98);
     dot(g,p.x,p.y,1.18*r,warm?'#b6692e':'#1f7f76')
    }
    dot(g,p.x,p.y,r,warm?(p.r>.83?'#fff4a2':'#ed8a35'):(p.tone<.39?'#f1fff9':'#84fce2'))
   }
  }
  const overview=(1-ramp(z,1,2.75))*(1-c);
  if(overview>.002){
   if(z<1.52){
    g.save();
    const alpha=overview*(1-ramp(z,1,1.52));
    const laser=reduce.matches?-14:137*sin(.00064*t);
    g.globalAlpha=alpha;
    const fog=g.createLinearGradient(0,laser-22,0,laser+6);
    fog.addColorStop(0,'#77ffe800');fog.addColorStop(.82,'#77ffe81e');fog.addColorStop(1,'#77ffe800');
    g.fillStyle=fog;g.fillRect(-80,laser-22,160,28);
    g.strokeStyle='#9efbee77';g.lineWidth=.66;g.beginPath();
    g.ellipse(0,laser,77,6,0,0,tau);g.stroke();
    for(const p of cellCloud){
     const d=abs(p.y-laser);
     if(p.z< -20&&d>7)continue;
     const v=1-ramp(d,0,18),power=.32+.55*p.r;
     g.globalAlpha=alpha*power;dot(g,p.x,p.y,.45+.52*p.r+v,'#cefff8');
    }
    const labels=[[1,'Neuro',-51,-97],[3,'Cardiac',74,-62],[2,'Urology',74,42]];
    for(const [i,txt,l,y] of labels){
     const a=anatomy[i],[x0,y0]=project([a.x,a.y,a.z]),s=Math.sign(l);
     const hot=look===i;
     g.globalAlpha=alpha*(hot?1:.88);
     g.strokeStyle=hot?'#fac18a':'#a2d1ca';g.lineWidth=hot?1.6:.8;g.beginPath();
     g.moveTo(x0+s*6,y0+4);g.lineTo(l-s*16,y);g.lineTo(l-s*4,y);g.stroke();
     g.textAlign=s===-1?'right':'left';g.textBaseline='middle';g.fillStyle=hot?'#ffd89e':'#eefffb';g.font='500 15.8px Arial,sans-serif';g.fillText(txt,l,y)
    }
    g.restore()
   }


   for(const i of [1,2,3,4]){
    const a=anatomy[i],hot=look===i||(travel&&chosen===i),eye=i===4;
    if(eye&&!hot)continue;
    const [x,y]=project([a.x,a.y,a.z]);
    const p=reduce.matches?.52:.5+.5*sin(t*.0028+i*.9),size=hot?6:4.2;
    g.globalAlpha=overview*(hot?.97:.94);
    halo(g,x,y,(hot?22:11)+p*4,'#ffb45acc','#fbe2bf00');
    g.strokeStyle='#feb777';g.lineWidth=.91;g.globalAlpha=overview*(hot?.97:.64);
    g.beginPath();g.arc(x,y,size+2+(hot?6:3)*p,0,tau);g.stroke();
    g.globalAlpha=overview;dot(g,x,y,size+1.35,'#fff9e9');dot(g,x,y,size,hot?'#ff831a':'#f39450')
   }
  }
  g.restore();
  lit.globalCompositeOperation='copy';lit.drawImage(points,0,0)
 }
 function interpolate(a,b,k){
  const u=ease(k),q=ramp(k,0,1);
  // Lift the center before magnifying so the selected organ never leaves the aperture.
  const mag=1+(a.mag-1)*(1-u)**2+(b.mag-1)*u**2;
  const pan=a.mag>b.mag?u**1.45*b.mag/mag:1-(1-u)**1.45*a.mag/mag;
  return {x:mix(a.x,b.x,pan),y:mix(a.y,b.y,pan),z:mix(a.z,b.z,pan),angle:mix(a.angle,b.angle,u),mag,
   cells:mix(a.cells,b.cells,q),focus:a.focus.map((v,i)=>mix(v,b.focus[i],u))}
 }
 function tick(now){
  frame=0;
  if(document.hidden||(!travel&&previousState&&!inFrame()))return;
  const isMoving=!!travel;
  if(travel){
   const t=now-travel.start;
   const f=clamp(t/travel.length);
   if(travel.returning&&f<.43)cam=interpolate(travel.from,preset(0),f/.43);
   else if(travel.returning&&f<.49)cam=preset(0);
   else cam=interpolate(travel.returning?preset(0):travel.from,travel.to,travel.returning?(f-.49)/.51:f);
   if(f>=1||reduce.matches){cam=travel.to;travel=null}
  }
  const dim=Math.round(min(1250,stage.clientWidth*max(2,min(3,window.devicePixelRatio||1))));
  const resized=canvas.width!==dim;
  if(resized){
   for(const layer of [canvas,sprite,buffer,points]){layer.width=dim;layer.height=dim}
  }
  if(isMoving||resized||!previousState){drawBody();if(cam.cells>0||cam.mag<1.5)precompute();previousState=cam}
  if(!atRest||isMoving||resized||reduce.matches||look>=0){sparkle(now);last=now}
  else if(now-last>48){sparkle(now);last=now}
  atRest=!travel;
  if(!travel&&isMoving)stage.classList.remove('moving');
  if(travel||(!reduce.matches&&(chosen===0||chosen===5)))frame=requestAnimationFrame(tick)
 }
 function inFrame(){
  const r=stage.getBoundingClientRect();
  return r.bottom>0 && r.top<window.innerHeight && r.width>0
 }
 function schedule(){if(!frame&&!document.hidden)frame=requestAnimationFrame(tick)}
 function fly(i){
  chosen=i;
  const returning=cam.mag>1.04&&i!==0;
  const length=returning?1450:i===5?1250:i===0?800:1140;
  travel={start:performance.now(),length,from:cam,to:preset(i),returning};
  stage.dataset.location=String(i);stage.classList.add('moving');
  targets.forEach(b=>{b.disabled=i!==0});
  stage.querySelector('.home-view').hidden=i===0;
  look=-1;schedule()
 }
 function hover(i){look=i;atRest=false;schedule()}
 targets.forEach((b,k)=>{
  b.onclick=()=>{select(k+1);keys[k].focus({preventScroll:true})};
  b.onpointerenter=()=>hover(k+1);b.onpointerleave=()=>hover(-1)
 });
 stage.querySelector('.home-view').onclick=()=>select(0);
 const refresh=()=>{previousState=null;atRest=false;schedule()};
 // Keep transitions continuous even in embedded previews. Only pause
 // steady-state pulses outside the viewport. Recheck on scroll and reentry.
 window.addEventListener('scroll',schedule,{passive:true});
 window.addEventListener('pageshow',refresh);
 window.addEventListener('resize',refresh,{passive:true});
 if('ResizeObserver' in window)new ResizeObserver(refresh).observe(stage);
 document.addEventListener('visibilitychange',refresh);
 reduce.addEventListener?.('change',refresh);refresh();
 return {fly,hover,refresh}
}


// The strands trace the same closed curve with a phase shift.
const keys=all('.switch button'),route=$('.pathlink'),stage=$('.stage');
const loop=$('#orbit'),pen=loop.getContext('2d');
const turns=[0,.87,1.83,2.67,3.52,4.39];
let curr=0,phase=0,previous=-1,anim=0,pending=false;
const paintOrbit=()=>{
 pending=false;
 if(!pen)return;
 const b=stage.getBoundingClientRect();
 if(b.width<4||b.bottom<0)return;
 const dim=Math.round(b.width*Math.max(2,Math.min(2.4,window.devicePixelRatio||1.5)));
 const shift=reduce.matches?0:cap(window.scrollY/(b.width+160));
 const spin=phase+shift*.68;
 if(dim===loop.width&&previous===spin)return;
 previous=spin;
 if(loop.width!==dim)loop.width=loop.height=dim;
 pen.setTransform(dim/500,0,0,dim/500,dim/2,dim/2);
 pen.clearRect(-251,-251,502,502);
 const {PI,cos,sin}=Math, tau=PI*2;
 const ink=pen.createLinearGradient(-192,-200,145,190);
 const night=document.documentElement.dataset.theme==='dark';
 if(night){ink.addColorStop(0,'#589491');ink.addColorStop(.34,'#a5f7de');ink.addColorStop(.72,'#59c5b8');ink.addColorStop(1,'#8dbfbb')}
 else{ink.addColorStop(0,'#94b7a7');ink.addColorStop(.37,'#236c67');ink.addColorStop(.62,'#145552');ink.addColorStop(1,'#779d91')}
 pen.save();pen.rotate(spin-.37);
 function pos(t,u){
  const width=20+5*cos(3*t+.5)+3*cos(2*t-1);
  const r=201+6*cos(3*t+.9)+3*sin(5*t-.4)+width*cos(u+2*t+.48*sin(3*t))+5*sin(u-3*t);
  return [r*cos(t),r*sin(t)]
 }
 pen.lineJoin='round';
 for(let j=0;j<44;j++){
  const u=tau*j/44;
  pen.strokeStyle=ink;pen.lineWidth=j%11===0?1.12:.81;pen.globalAlpha=.575+.20*cos(u-.3);
  pen.beginPath();
  for(let n=0;n<=288;n++){const p=pos(n*tau/288,u);if(n)pen.lineTo(...p);else pen.moveTo(...p)}
  pen.closePath();pen.stroke()
 }
 pen.globalAlpha=.65;pen.lineWidth=.82;pen.strokeStyle=night?'#efae80':'#ae633b';pen.beginPath();
 for(let n=0;n<=144;n++){const t=n*tau/144,r=222+7*cos(3*t+1.2)+5*cos(t+.7);if(n)pen.lineTo(r*cos(t),r*sin(t));else pen.moveTo(r*cos(t),r*sin(t))}
 pen.closePath();pen.stroke();
 pen.globalAlpha=1;
 const t=-.42,r=222+7*cos(3*t+1.2)+5*cos(t+.7);
 pen.fillStyle=night?'#ffbd7a':'#b55d30';pen.strokeStyle=night?'#0d1b1e':'#faf9f5';pen.lineWidth=3;pen.beginPath();pen.arc(r*cos(t),r*sin(t),6.5,0,tau);pen.fill();pen.stroke();pen.restore();stage.classList.add('painted')
};
function request(){if(!pending){pending=true;requestAnimationFrame(paintOrbit)}}
function spinTo(target,duration){
 cancelAnimationFrame(anim);
 const a=phase,start=performance.now();
 if(reduce.matches){phase=target;request();return}
 const delta=Math.atan2(Math.sin(target-a),Math.cos(target-a));
 function tick(now){const u=cap((now-start)/duration);phase=a+delta*(1-(1-u)**3);paintOrbit();if(u<1)anim=requestAnimationFrame(tick)}
 anim=requestAnimationFrame(tick)
}
const atlas=anatomyAtlas({stage,reduce,select:choose});
const selections=[
 ['Explore the research',[],'Select a region to zoom in'],
 ['Neuro',[['Brain segmentation','neuro-work'],['Classification','clinical'],['MRI synthesis','neuro-work'],['Spinal cord lesion detection','neuro-work'],['PET imaging','molecular-imaging']],'MS-Multi-Spine 2025 · 1st place','neuro-work'],
 ['Urology',[['Multimodal MRI','foundation'],['Lesion segmentation','foundation'],['Foundation models','foundation'],['Clinical trial analysis','trials']],'ECCV 2026 · U.S. and Chinese patent filings','patents'],
 ['Cardiac',[['Whole-heart segmentation','benchmark'],['Image synthesis','benchmark'],['Cross-site evaluation','benchmark']],'MICCAI CARE 2026 · Best Paper & MRI winner','care-award'],
 ['Retinal imaging',[['OCT mosaicking','retina'],['Image alignment','registration'],['Benchmarking','registration']],'ISBI oral · IEEE TMI · Learn2Reg','registration'],
 ['Cells & tissue',[['Fluorescence synthesis','light-my-cells'],['Image stitching','science'],['Multimodal alignment','shg'],['Cell segmentation','papers-cell-seg']],'Light My Cells · ISBI 2024','light-my-cells']
];
const tasklist=$('.tasks'),resultline=$('.resultline');
function showTopics(i,ref){
 const [title,tasks,result,where]=selections[i];
 route.href='#'+ref.jump;route.textContent=title;
 const link=(s,id)=>{const e=document.createElement('a');e.textContent=s;e.href='#'+id;return e};
 tasklist.replaceChildren(...tasks.map(([s,target])=>link(s,target)));
 resultline.replaceChildren(where?link(result,where):document.createTextNode(result));
 if(i===5)resultline.append('  ·  ',link('Cell Reports','science'));
 if(!reduce.matches)tasklist.animate?.([{opacity:.1,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],{duration:300,easing:'ease-out'});
}
const steps=all('.jumpbar a'),sections=steps.map(b=>$(b.hash));
let queued=false;
function indicate(){
 queued=false;
 const point=window.innerHeight*.29;
 let current=0;
 for(let i=1;i<steps.length;i++)if(sections[i].getBoundingClientRect().top<=point)current=i;
 if(scrollY+innerHeight>=document.documentElement.scrollHeight-3)current=steps.length-1;
 steps.forEach((b,i)=>{if(current===i)b.setAttribute('aria-current','location');else b.removeAttribute('aria-current')});
 $('.jumpbar').classList.toggle('scrolled',scrollY>Math.min(440,sections[1].offsetTop*.69));
 const rect=work.getBoundingClientRect();
 $('.jumpbar').classList.toggle('night',rect.top<innerHeight/2&&rect.bottom>innerHeight/2);
}
function deferIndicate(){if(!queued){queued=true;requestAnimationFrame(indicate)}}
on(window,'scroll',deferIndicate);
on(window,'resize',deferIndicate);
if('ResizeObserver' in window)new ResizeObserver(deferIndicate).observe(document.body);
indicate();

const homeLink={jump:'research',question:'Explore the research'};
function choose(i){
 if(i===curr)return;
 curr=i;
 keys.forEach((b,k)=>b.setAttribute('aria-pressed',String(k+1===i)));
 const ref=i?keys[i-1].dataset:homeLink;
 showTopics(i,ref);
 if(i)selectArea([0,0,1,2,3,3][i]);
 if(i===5)$('#retina').open=false;
 atlas.fly(i);spinTo(turns[i],1150)
}
keys.forEach((b,j)=>{
 const i=j+1;
 b.onclick=()=>choose(i===curr?0:i);
 b.onpointerenter=()=>{if(!curr)atlas.hover(i)};
 b.onpointerleave=()=>atlas.hover(-1);
 b.onfocus=()=>{if(!curr)atlas.hover(i)};
 b.onblur=()=>atlas.hover(-1);
 b.addEventListener('keydown',e=>{
  if(!['ArrowRight','ArrowLeft'].includes(e.key))return;
  e.preventDefault();
  const k=(j+(e.key==='ArrowRight'?1:keys.length-1))%keys.length;
  keys[k].focus({preventScroll:true});choose(k+1)
 })
});
for(const b of all('button.spot')){
 const i=Number(b.dataset.focus);
 b.onpointerenter=()=>{if(!curr)atlas.hover(i)};
 b.onpointerleave=()=>atlas.hover(-1);
 b.onclick=()=>{
  choose(i);
  const dial=$('.dial'),r=dial.getBoundingClientRect();
  if(r.top<0||r.bottom>window.innerHeight)dial.scrollIntoView({behavior:reduce.matches?'instant':'smooth',block:'center'});
  keys[i-1].focus({preventScroll:true})
 }
}
on(document,'keydown',e=>{if(e.key==='Escape'&&curr&&!$('dialog[open]')&&!header.classList.contains('open')&&e.target.closest('.hero'))choose(0)});
on(window,'palettechange',()=>{previous=-1;atlas.refresh();request()});on(window,'scroll',request);on(window,'resize',request);on(window,'pageshow',request);
if(reduce.addEventListener)on(reduce,'change',()=>{spinTo(turns[curr],340)});
if(!reduce.matches)phase=-.66;
paintOrbit();spinTo(0,1750);
})();

// The two views share a single divider position. Neither image is resized by dragging.
;(()=>{
 const modal=document.querySelector('#portrait-study');
 const small=document.querySelector('.compare-face'),large=small.cloneNode(true);
 large.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));
 modal.querySelector('.large-face').append(large);
 const original=modal.querySelector('#uncropped'),stage=modal.querySelector('.large-face'),caption=modal.querySelector('p'),instructions=caption.textContent;
 const views=[small,large],buttons=[...modal.querySelectorAll('[data-split]')];
 // Each pair maps a point in the photograph to its counterpart on the painted layer.
 // Fit a smooth thin-plate spline in the reference frame and keep both sources intact.
 function fitPortrait(){
  const pairs=[
   [0,0,0,0],[128,0,128,0],[382,0,382,0],[512,0,512,0],
   [0,245,0,245],[512,249,512,249],[0,512,0,512],[512,512,512,512],
   // Hair, ears and jaw
   [151,67,145,67],[144,103,137,103],[154,147,151,148],[160,171,158,170],
   [174,112,170,112],[201,67,201,67],[238,80,233,85],[289,91,286,89],[330,127,329,128],
   [180,28,177,27],[215,10,216,5],[257,8,259,5],[303,17,302,17],[339,44,339,48],
   [356,70,359,71],[362,108,365,109],[357,145,355,144],
   [357,169,358,168],[347,205,345,204],[335,210,335,208],
   [165,198,163,198],[177,235,178,234],[194,261,195,257],[212,276,214,274],
   [240,285,240,280],[267,283,267,277],[300,265,301,260],[325,242,326,239],
   // Eyebrows, canthi and pupils
   [178,132,178,133],[202,125,201,125],[226,131,224,130],
   [258,126,257,125],[278,118,277,119],[304,126,302,128],
   [185,153,185,152],[207,150,205,149],[221,154,220,153],
   [261,151,260,151],[277,146,276,146],[299,146,299,145],
   // Nose, lips and chin
   [239,154,239,154],[238,183,237,182],[226,199,226,197],[251,198,252,195],
   [240,202,240,199],[211,229,210,226],[235,230,234,226],
   [249,228,248,224],[279,226,278,223],[245,244,244,240],[242,261,242,257],
   // Neckline, shoulders, lapels and buttons
   [198,283,197,279],[329,262,332,259],[181,304,180,302],[144,318,141,319],
   [107,334,104,334],[67,352,59,355],[48,399,40,395],[35,448,27,444],[22,506,14,505],
   [362,301,365,296],[412,327,415,323],[461,353,461,344],[511,383,511,368],
   [194,334,195,332],[168,366,170,365],[229,365,231,360],[264,347,264,344],
   [309,386,303,378],[339,284,337,283],[320,354,315,349],
   [158,399,164,397],[148,459,153,457],[145,508,149,508],
   [294,438,284,433],[272,508,260,507],[228,407,228,404],[206,497,212,491]
  ];
  // Constrain the outside edges so that paint is never stretched past the frame.
  for(let j=48;j<512;j+=48){
   if(j!==240)pairs.push([0,j,0,j]);
   if(j<350)pairs.push([512,j,512,j]);
   if(j>140 && j<380)pairs.push([j,0,j,0])
  }
  const n=pairs.length,a=n+3;
  function basis(x,y){
   const row=new Float64Array(a+2);
   for(let i=0;i<n;i++){
    const d=((x-pairs[i][0])**2+(y-pairs[i][1])**2)/262144;
    row[i]=d===0?0:d*Math.log(d)
   }
   row[n]=1;row[n+1]=x/512;row[n+2]=y/512;
   return row
  }
  const m=pairs.map(([x,y,u,v],i)=>{
   const row=basis(x,y);
   row[i]+=.00012;
   row[a]=u-x;row[a+1]=v-y;return row
  });
  for(let i=n;i<a;i++){
   const row=new Float64Array(a+2);
   for(let j=0;j<n;j++)row[j]=m[j][i];
   m.push(row)
  }
  for(let i=0;i<a;i++){
   let best=i;
   for(let j=i+1;j<a;j++)if(Math.abs(m[j][i])>Math.abs(m[best][i]))best=j;
   [m[best],m[i]]=[m[i],m[best]];
   const pivot=m[i][i];
   for(let k=i;k<a+2;k++)m[i][k]/=pivot;
   for(let j=0;j<a;j++)if(j!==i){
    const t=m[j][i];
    for(let k=i;k<a+2;k++)m[j][k]-=m[i][k]*t
   }
  }
  // Store only the coordinate field. Pointer movement changes the clip, never the fit.
  const dim=65,field=new Float32Array(dim*dim*2);
  for(let y=0;y<dim;y++)for(let x=0;x<dim;x++){
   const row=basis(x*8,y*8),k=(y*dim+x)*2;
   let dx=0,dy=0;
   for(let j=0;j<a;j++){dx+=row[j]*m[j][a];dy+=row[j]*m[j][a+1]}
   field[k]=x===0||x===64?0:dx;field[k+1]=y===0?0:Math.min(dy,512-8*y)
  }
  return field;
 }
 function registerPortrait(painting){
  const size=Math.min(896,painting.naturalWidth);
  if(!size)return;
  const field=fitPortrait(),canvas=document.createElement('canvas');
  canvas.width=canvas.height=size;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  ctx.drawImage(painting,0,0,size,size);
  const pixels=ctx.getImageData(0,0,size,size).data;
  const out=ctx.createImageData(size,size),bytes=out.data,scale=size/512;
  for(let y=0,i=0;y<size;y++){
   const gy=64*(y+.5)/size,v=gy|0,t=gy-v;
   for(let x=0;x<size;x++,i+=4){
    const gx=64*(x+.5)/size,u=gx|0,s=gx-u,k=(65*v+u)*2;
    const p=(1-s)*(1-t),q=s*(1-t),r=(1-s)*t,h=s*t;
    const dx=p*field[k]+q*field[k+2]+r*field[k+130]+h*field[k+132];
    const dy=p*field[k+1]+q*field[k+3]+r*field[k+131]+h*field[k+133];
    const px=Math.max(0,Math.min(size-1.001,x+scale*dx)),py=Math.max(0,Math.min(size-1.001,y+scale*dy));
    const ix=px|0,iy=py|0,fx=px-ix,fy=py-iy,j=4*(iy*size+ix),l=j+4*size;
    for(let c=0;c<3;c++)bytes[i+c]=(1-fy)*((1-fx)*pixels[j+c]+fx*pixels[j+c+4])+fy*((1-fx)*pixels[l+c]+fx*pixels[l+c+4]);
    bytes[i+3]=255
   }
  }
  ctx.putImageData(out,0,0);
  for(const view of views){
   const image=view.querySelector('img.oil'),layer=document.createElement('canvas');
   layer.className='oil';layer.width=layer.height=size;
   layer.setAttribute('role','img');layer.setAttribute('aria-label',image.alt);
   layer.getContext('2d').drawImage(canvas,0,0);
   image.replaceWith(layer);
  }
 }
 const painting=small.querySelector('img.oil');
 painting.decode().then(()=>registerPortrait(painting)).catch(()=>{ /* Keep the original split if canvas access is restricted. */ });

 function fullPhoto(active){
  stage.classList.toggle('uncropped',active);
  original.setAttribute('aria-pressed',String(active));
  caption.textContent=active?'The full photograph. Select Split to compare the two portraits.':instructions;
  for(const b of buttons)b.setAttribute('aria-pressed',String(!active&&Number(b.dataset.split)===small.querySelector('input').valueAsNumber))
 }
 original.onclick=()=>fullPhoto(!stage.classList.contains('uncropped'));
 modal.addEventListener('close',()=>fullPhoto(false));
 function split(value){
  if(stage.classList.contains('uncropped'))fullPhoto(false);
  const pct=Math.round(Math.max(0,Math.min(100,value))*100)/100;
  for(const view of views){
   const slider=view.querySelector('input');
   slider.value=pct;
   slider.setAttribute('aria-valuetext',pct+'% photograph, '+(Math.round((100-pct)*100)/100)+'% painting');
   view.style.setProperty('--split',pct+'%');
  }
  buttons.forEach(b=>b.setAttribute('aria-pressed', Number(b.dataset.split)===pct?'true':'false'));
 }
 for(const view of views){
  const slider=view.querySelector('input');
  let dragging=null,offset=0;
  slider.addEventListener('keydown',e=>{
   const k=e.key;
   if(!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp','Home','End','PageUp','PageDown'].includes(k))return;
   e.preventDefault();
   const delta=(k.startsWith('Page')||e.shiftKey?10:1)*(['ArrowLeft','ArrowDown','PageDown'].includes(k)?-1:1);
   split(k==='Home'?0:k==='End'?100:slider.valueAsNumber+delta)
  });
  function position(e){
   const box=view.getBoundingClientRect();
   split((e.clientX-box.left-offset)/box.width*100)
  }
  slider.addEventListener('input',()=>split(slider.valueAsNumber));
  slider.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button!==0)return;
   e.preventDefault();
   slider.focus({preventScroll:true});
   slider.setPointerCapture(e.pointerId);
   dragging=e.pointerId;
   const box=view.getBoundingClientRect();
   const dx=e.clientX-box.left-box.width*slider.valueAsNumber/100;
   offset=Math.abs(dx)<14 && slider.valueAsNumber>10 && slider.valueAsNumber<90 ? dx : 0;
   position(e);
  });
  slider.addEventListener('pointermove',e=>{if(e.pointerId===dragging)position(e)});
  slider.addEventListener('pointerup',e=>{if(e.pointerId===dragging){position(e);dragging=null}});
  for(const name of ['lostpointercapture','pointercancel'])slider.addEventListener(name,()=>{dragging=null});
  slider.addEventListener('dblclick',()=>split(50));
 }
 buttons.forEach(b=>b.onclick=()=>split(Number(b.dataset.split)));
 document.querySelector('#expand-face').onclick=()=>modal.showModal();
 document.querySelector('#painting-close').onclick=()=>modal.close();
 modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});
 split(50);
})();
