// Подиумът: шест снимки, наредени в дъга. pos е коя визия е отпред (дробно, докато се движи).
(()=>{
const $=id=>document.getElementById(id),N=LOOKS.length,mod=n=>((n%N)+N)%N;
const calm=matchMedia('(prefers-reduced-motion: reduce)'),phone=matchMedia('(max-width:599px),(max-width:899px) and (min-height:561px)');
const store={get(k){try{return JSON.parse(localStorage.getItem('rakurs-'+k))}catch{return null}},set(k,v){try{localStorage.setItem('rakurs-'+k,JSON.stringify(v))}catch{}}};
{const u=new URL(location.href),w=u.searchParams.get('lang');if(w==='en'||w==='bg'){store.set('lang',w);u.searchParams.delete('lang');history.replaceState(null,'',u)}}   // ?lang=en отваря направо английския
let lang=store.get('lang')==='en'?'en':'bg',t=TXT[lang];
const chosen={};                       // "визия-дреха" -> размер
let bag=(store.get('bag')||[]).filter(l=>LOOKS[l.l]?.items[l.i]&&SIZES[LOOKS[l.l].items[l.i].type].includes(l.s)&&l.q>0);
let cur=0,zoomed=false,openItem=-1;
const eur=n=>n+'\u00a0€',item=(l,i)=>LOOKS[l].items[i],src=(l,i)=>`img/item-${l+1}-${i+1}.webp`;
const X='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';

/* ---- сцена ---- */
const stage=$('stage'),ring=$('ring');
const RATIO=[573,526,544,523,547,533].map(w=>w/1700);
const els=LOOKS.map((L,l)=>{
  const d=document.createElement('div');d.className='look';
  d.innerHTML=`<img class="near" src="img/look-${l+1}.webp" alt="" draggable="false"><img class="far" src="img/far-${l+1}.webp" alt="" draggable="false">`+
    L.items.map((it,i)=>`<button class="pin" tabindex="-1" data-i="${i}" style="left:${it.pin[0]}%;top:${it.pin[1]}%;--i:${i}"><i>${i+1}</i><span></span></button>`).join('');
  ring.append(d);
  return{d,near:d.children[0],far:d.children[1]};
});
let W=0,H=0,base=0,space=0,cx=0,pos=0,vel=0,target=0,zoom=0,zv=0,raf=0,last=0,dragging=false;
function measure(){
  W=stage.clientWidth;H=stage.clientHeight;const p=phone.matches;
  const floor=p?Math.max(58,H*.13):Math.max(Math.min(84,Math.max(64,H*.2)),H*.145),head=p?$('intro').offsetTop+$('intro').offsetHeight+4:H*.13;
  stage.style.setProperty('--floor',floor+'px');
  base=Math.min(H-floor-head,W*(p?1.62:.95));
  space=p?Math.min(W*.4,base*.34):Math.min(W*.235,base*.42);
  cx=p&&W<600?.39:!p&&H<360?.58:.5;
  els.forEach((e,l)=>{const h=base*LOOKS[l].h;e.d.style.setProperty('--lh',h+'px');e.w=h*RATIO[l];e.d.style.width=e.w+'px'});
  draw();
}
function draw(){
  els.forEach((e,l)=>{
    let d=mod(l-pos+N/2)-N/2;const a=Math.abs(d),s=Math.sign(d);
    const depth=Math.min(1,a/2.4),scale=(1-.2*depth)*(1+zoom*.1*(a<.5?1:0));
    // при приближаване съседите се отдръпват встрани
    const x=W*(cx+(.5-cx)*zoom)+s*Math.pow(a,.92)*space*(1+zoom*.9)-e.w/2;
    const y=-depth*base*.045+zoom*(a<.5?base*.02:0);
    const edge=Math.max(0,Math.min(1,(2.95-a)/.5));
    const blur=Math.max(0,Math.min(1,(a-.35)/1.1)),show=edge*(1-Math.min(1,zoom*1.4)*Math.min(1,a*1.6));
    e.d.style.transform=`translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) rotateY(${(-Math.max(-1.2,Math.min(1.2,d))*13).toFixed(2)}deg) scale(${scale.toFixed(4)})`;
    e.d.style.opacity=(show*(1-.42*depth)).toFixed(3);
    e.d.style.zIndex=20-Math.round(a*5);
    e.d.style.visibility=show<.01?'hidden':'';
    e.far.style.opacity=blur.toFixed(3);
    e.near.style.opacity=(1-Math.max(0,(blur-.55)/.45)).toFixed(3);
  });
}
function tick(n){
  const dt=Math.max(.001,Math.min(.25,(n-last)/1000)),K=Math.ceil(dt*120);last=n;
  if(calm.matches){if(!dragging)pos=target;zoom=zoomed?1:0;vel=zv=0}
  else for(let k=0;k<K;k++){const h=dt/K;
    if(!dragging){vel+=(-92*(pos-target)-17.5*vel)*h;pos+=vel*h}
    const z=zoomed?1:0;zv+=(-150*(zoom-z)-24*zv)*h;zoom+=zv*h}
  const rest=!dragging&&Math.abs(pos-target)<.0008&&Math.abs(vel)<.004&&Math.abs(zoom-(zoomed?1:0))<.001&&Math.abs(zv)<.01;
  if(rest){pos=target=mod(target);vel=0;zoom=zoomed?1:0;zv=0}
  draw();
  raf=rest?0:requestAnimationFrame(tick);
}
const run=()=>{if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}};
function go(to,v){                     // to: цяло число, може и извън 0..5, за да се върти в правилната посока
  target=to;if(v!==undefined)vel=v;const n=mod(to);
  if(n!==cur){cur=n;openItem=-1;paint()}
  run();
}
const step=d=>{if(zoomed)setZoom(false);go(Math.round(target)+d)};
const near=l=>{let d=mod(l-target+N/2)-N/2;return Math.round(target+d)};
function setZoom(z,i=-1){
  zoomed=z;$('app').classList.toggle('zoom',z);
  $('lookhead').setAttribute('aria-hidden',!z);$('closeLook').tabIndex=z?0:-1;$('intro').setAttribute('aria-hidden',z);
  $('rail').inert=z;
  setItem(i);run();
}

/* ---- влачене, скрол, клавиши ---- */
let px=0,p0=0,moved=false,swipe=0,pid=null,trail=[];
stage.addEventListener('pointerdown',e=>{
  moved=false;if(e.button||!e.isPrimary||e.target.closest('button'))return;
  // ново докосване винаги започва начисто, дори краят на предишното да се е изгубил
  if(dragging){dragging=false;stage.classList.remove('drag');run()}
  pid=e.pointerId;px=e.clientX;swipe=0;trail=[[e.timeStamp,px]];
});
stage.addEventListener('pointermove',e=>{
  if(e.pointerId!==pid)return;
  const dx=e.clientX-px;swipe=dx;
  if(!moved){if(Math.abs(dx)<6)return;moved=true;if(zoomed)return;
    dragging=true;vel=0;px+=Math.sign(dx)*6;p0=pos;stage.classList.add('drag');try{stage.setPointerCapture(pid)}catch{}run()}
  if(!dragging)return;
  pos=p0-(e.clientX-px)/space;trail.push([e.timeStamp,e.clientX]);while(trail.length>2&&e.timeStamp-trail[0][0]>90)trail.shift();
});
function up(e){
  if(e.pointerId!==pid)return;pid=null;
  if(!dragging){if(moved&&e.type==='pointerup'&&Math.abs(swipe)>40)step(swipe<0?1:-1);return}
  dragging=false;stage.classList.remove('drag');
  const a=trail[0],b=trail[trail.length-1],still=e.timeStamp-b[0]>80;
  const v=still?0:-(b[1]-a[1])/Math.max(12,b[0]-a[0])*1000/space,from=Math.round(p0);
  // кратко хвърляне е една визия; повече само ако пръстът наистина я е довлякъл дотам
  let to=Math.round(pos);if(to===from&&Math.abs(v)>1.2&&Math.abs(pos-p0)>.08)to=from+Math.sign(v);
  target=Math.round(target);go(to,Math.max(-10,Math.min(10,v)));
}
// докосването е на click, а не на pointerup: иначе закъснелият click на iPhone натиска току-що появилата се точка
stage.addEventListener('click',e=>{
  if(moved){moved=false;return}if(e.target.closest('button'))return;
  const l=els.findIndex(x=>x.d===e.target.closest('.look'));
  if(l<0){if(zoomed)setZoom(false);return}
  if(l===cur){if(!zoomed)setZoom(true)}else if(!zoomed)go(near(l));
});
stage.addEventListener('pointerup',up);stage.addEventListener('pointercancel',up);
// едно движение на колелото или тъчпада: една визия
let wt=0,wz=0,lock=0;
stage.addEventListener('wheel',e=>{
  if(e.ctrlKey)return;e.preventDefault();
  const d=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY,z=Math.abs(d)*(e.deltaMode?30:1),n=e.timeStamp;
  const fresh=n-wt>220||(n>lock&&z>wz*1.7&&z>16);wt=n;wz=z;
  if(!fresh||z<3||n<lock)return;lock=n+380;step(d>0?1:-1);
},{passive:false});
stage.addEventListener('keydown',e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowDown'){e.preventDefault();step(1)}
  else if(e.key==='ArrowLeft'||e.key==='ArrowUp'){e.preventDefault();step(-1)}
  else if((e.key==='Enter'||e.key===' ')&&e.target===stage){e.preventDefault();setZoom(!zoomed)}
});
addEventListener('keydown',e=>{if(e.key==='Escape'&&zoomed&&!document.querySelector('dialog[open]')){setZoom(false);stage.focus({preventScroll:true})}});
$('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1);
$('closeLook').onclick=()=>{setZoom(false);stage.focus({preventScroll:true})};
$('home').onclick=()=>{setZoom(false);go(near(0))};
ring.addEventListener('click',e=>{const p=e.target.closest('.pin');if(p)tapItem(+p.dataset.i)});

/* Safari на iPhone понякога не праща click за докосване веднага след плъзгане.
   Чисто докосване без click до 120 ms го изпълняваме сами; закъснял истински click след това се пропуска. */
let press=null,ours=0;
document.addEventListener('pointerdown',e=>{press=e.pointerType==='touch'&&e.isPrimary?{el:e.target.closest('button,.look'),x:e.clientX,y:e.clientY,id:e.pointerId}:null},true);
document.addEventListener('pointercancel',()=>{press=null},true);
document.addEventListener('pointerup',e=>{
  const p=press;if(!p||!p.el||p.id!==e.pointerId||Math.hypot(e.clientX-p.x,e.clientY-p.y)>9)return press=null;
  setTimeout(()=>{if(press!==p)return;press=null;if(p.el.isConnected){p.el.click();ours=performance.now()}},120);
},true);
document.addEventListener('click',e=>{
  if(!e.isTrusted)return;press=null;
  if(performance.now()-ours<450&&e.pointerType!=='mouse'){e.stopPropagation();e.preventDefault()}
},true);

/* ---- списък ---- */
const key=(l,i)=>l+'-'+i;
const sizeRow=(l,i)=>{const it=item(l,i),c=chosen[key(l,i)];
  return `<div class="sizes" role="radiogroup" aria-label="${t.size}: ${it[lang]}">${SIZES[it.type].map((s,n)=>`<button class="sz" role="radio" aria-checked="${s===c}" tabindex="${s===c||!c&&!n?0:-1}" data-s="${s}">${s}</button>`).join('')}</div><p class="err" role="alert"></p>`};
function paint(){
  const L=LOOKS[cur];
  $('lookName').textContent=$('lookNameS').textContent=L[lang];$('lookNo').textContent=t.of(cur+1);$('count').textContent=t.pieces(L.items.length);
  $('items').innerHTML=L.items.map((it,i)=>`<li class="item" data-i="${i}"><button class="row" aria-expanded="false"><span class="thumb"><img src="${src(cur,i)}" alt=""></span><span><span class="name">${it[lang]}</span><span class="meta"></span></span><span class="plus"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></span></button><div class="fold"><div>${sizeRow(cur,i)}<button class="btn" data-add>${t.add}</button></div></div></li>`).join('');
  $('items').scrollLeft=0;
  [...$('segs').children].forEach((s,i)=>{s.classList.toggle('on',i===cur);s.setAttribute('aria-current',i===cur)});
  els.forEach((e,l)=>e.d.classList.toggle('on',l===cur));
  stage.setAttribute('aria-label',`${t.stage} ${t.of(cur+1)}: ${L[lang]}`);
  setItem(openItem);sync();
}
function sync(){                       // размери, цена и надпис на големия бутон
  const L=LOOKS[cur];let sum=0;
  document.querySelectorAll('#items .item').forEach((li,i)=>{const c=chosen[key(cur,i)],it=L.items[i];
    sum+=it.price;
    li.querySelector('.meta').textContent=eur(it.price)+(c?`, ${t.size.toLowerCase()} ${c}`:'');
    mark(li,c)});
  $('addAllT').textContent=t.addAll;$('addAllP').textContent=eur(sum);
}
function mark(root,c){root.querySelectorAll('.sz').forEach((b,n)=>{const on=b.dataset.s===c;b.setAttribute('aria-checked',on);b.tabIndex=on||!c&&!n?0:-1});if(c)root.classList.remove('need')}
function setItem(i){
  openItem=i;
  document.querySelectorAll('#items .item').forEach((li,n)=>{li.classList.toggle('open',n===i&&!phone.matches);li.classList.remove('need');li.querySelector('.row').setAttribute('aria-expanded',n===i)});
  els.forEach((e,l)=>e.d.querySelectorAll('.pin').forEach((p,n)=>{p.classList.toggle('on',l===cur&&n===i);p.tabIndex=zoomed&&l===cur?0:-1}));
}
function tapItem(i){
  if(phone.matches){setItem(i);openSheet(i);return}
  setItem(openItem===i?-1:i);
  if(openItem>=0)document.querySelector('#items .open')?.scrollIntoView({block:'nearest',behavior:calm.matches?'auto':'smooth'});
}
function ask(root){root.classList.add('need');root.querySelector('.err').textContent=t.need}
function need(root){ask(root);root.querySelector('.sz').focus({preventScroll:true})}
$('items').addEventListener('click',e=>{
  const li=e.target.closest('.item');if(!li)return;const i=+li.dataset.i;
  if(e.target.closest('.row'))return tapItem(i);
  const s=e.target.closest('.sz');if(s){chosen[key(cur,i)]=s.dataset.s;sync();if(all)nextMissing();return}
  if(e.target.closest('[data-add]')){const c=chosen[key(cur,i)];if(!c)return need(li);put([[cur,i,c]]);all=false}
});
document.addEventListener('keydown',e=>{
  const b=e.target.closest?.('.sz');if(!b)return;const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(!d)return;
  e.preventDefault();const a=[...b.parentNode.children],n=a[(a.indexOf(b)+d+a.length)%a.length];n.focus();
});
// „Добави цялата визия“: води през липсващите размери един по един
let all=false;
function nextMissing(){
  const i=LOOKS[cur].items.findIndex((_,n)=>!chosen[key(cur,n)]);
  if(i<0){all=false;setItem(-1);if($('sheet').open)$('sheet').close();return true}
  setItem(i);if(phone.matches){openSheet(i);ask(sheet)}else{const li=$('items').children[i];li.scrollIntoView({block:'nearest'});need(li)}
  return false;
}
$('addAll').onclick=()=>{all=true;if(LOOKS[cur].items.every((_,i)=>chosen[key(cur,i)])){all=false;put(LOOKS[cur].items.map((_,i)=>[cur,i,chosen[key(cur,i)]]))}else nextMissing()};

/* ---- долен лист на телефона ---- */
const sheet=$('sheet');let sheetI=0;
function openSheet(i){
  sheetI=i;const it=item(cur,i);
  $('sheetBody').innerHTML=`<div class="dhead"><span class="thumb"><img src="${src(cur,i)}" alt=""></span><div><h2 tabindex="-1">${it[lang]}</h2><span class="meta">${eur(it.price)}</span></div><button class="round" data-x aria-label="${t.close}">${X}</button></div>${sizeRow(cur,i)}${all?'':`<button class="btn" data-add>${t.add}</button>`}`;
  sheet.classList.remove('need');sheet.setAttribute('aria-label',it[lang]);
  if(!sheet.open){sheet.style.transform='';sheet.showModal()}
  sheet.querySelector('h2').focus({preventScroll:true});
}
sheet.addEventListener('click',e=>{
  if(e.target===sheet&&e.clientY<sheet.getBoundingClientRect().top||e.target.closest('[data-x]')){all=false;return sheet.close()}
  const s=e.target.closest('.sz');
  if(s){chosen[key(cur,sheetI)]=s.dataset.s;mark(sheet,s.dataset.s);sync();if(all)setTimeout(()=>{if(all&&sheet.open)nextMissing()},220);return}
  if(e.target.closest('[data-add]')){const c=chosen[key(cur,sheetI)];if(!c)return need(sheet);sheet.close();put([[cur,sheetI,c]])}
});
sheet.addEventListener('close',()=>{setItem(-1);all=false});
let sy=null,sd=0,st=[];
sheet.addEventListener('pointerdown',e=>{if(!e.target.closest('.grab,.dhead')||e.target.closest('button'))return;sy=e.clientY;sd=0;st=[[e.timeStamp,sy]];sheet.style.transition='none';try{sheet.setPointerCapture(e.pointerId)}catch{}});
sheet.addEventListener('pointermove',e=>{if(sy===null)return;sd=e.clientY-sy;if(sd<0)sd*=.2;sheet.style.transform=`translateY(${sd}px)`;st.push([e.timeStamp,e.clientY]);if(st.length>6)st.shift()});
const sUp=e=>{if(sy===null)return;sy=null;const v=(st[st.length-1][1]-st[0][1])/Math.max(1,st[st.length-1][0]-st[0][0]);sheet.style.transition='';sheet.offsetHeight;
  if(e.type==='pointerup'&&(sd>sheet.offsetHeight*.4||v>.5&&sd>10))sheet.close();sheet.style.transform=''};
sheet.addEventListener('pointerup',sUp);sheet.addEventListener('pointercancel',sUp);

/* ---- торба ---- */
function put(list){
  for(const[l,i,s]of list){const f=bag.find(b=>b.l===l&&b.i===i&&b.s===s);f?f.q++:bag.push({l,i,s,q:1})}
  saveBag();toast(t.added(list.length));const b=$('bagBtn');b.classList.remove('bump');b.offsetWidth;b.classList.add('bump');
}
function saveBag(){store.set('bag',bag);const n=bag.reduce((a,b)=>a+b.q,0);$('bagN').textContent=n;$('bagBtn').setAttribute('aria-label',`${t.bag}: ${n}`)}
function drawBag(){
  const sum=bag.reduce((a,b)=>a+b.q*item(b.l,b.i).price,0);
  $('bagBody').innerHTML=`<div class="dhead"><h2 tabindex="-1">${t.bag}</h2><button class="round" data-x aria-label="${t.close}">${X}</button></div>`+(bag.length?
   `<ul class="lines">${bag.map((b,n)=>{const it=item(b.l,b.i);return `<li class="line"><span class="thumb"><img src="${src(b.l,b.i)}" alt=""></span><div><span class="name">${it[lang]}</span><span class="meta">${t.size} ${b.s}</span><div class="qty"><button data-n="${n}" data-d="-1" aria-label="${b.q>1?t.less:t.remove}: ${it[lang]}">−</button><output>${b.q}</output><button data-n="${n}" data-d="1" aria-label="${t.more}: ${it[lang]}">+</button></div></div><span class="price">${eur(it.price*b.q)}</span></li>`}).join('')}</ul><div class="total"><span>${t.total}</span><span>${eur(sum)}</span></div><button class="btn" data-pay>${t.pay}</button><p class="demo" role="status"></p>`:
   `<div class="empty"><p>${t.empty}</p><button class="btn" data-x>${t.emptyB}</button></div>`);
}
const openD=(d,label)=>{d.setAttribute('aria-label',label);d.showModal();d.querySelector('h2').focus({preventScroll:true})};
$('bagBtn').onclick=()=>{drawBag();openD($('bag'),t.bag)};
$('bag').addEventListener('click',e=>{
  if(e.target===$('bag')&&e.offsetX<0||e.target.closest('[data-x]'))return $('bag').close();
  const q=e.target.closest('[data-n]');
  if(q){const n=+q.dataset.n,d=q.dataset.d;bag[n].q+=+d;if(bag[n].q<1)bag.splice(n,1);saveBag();const y=$('bag').querySelector('.lines').scrollTop;drawBag();const l=$('bag').querySelector('.lines');if(l)l.scrollTop=y;($('bag').querySelector(`[data-n="${n}"][data-d="${d}"]`)||$('bag').querySelector('h2')).focus({preventScroll:true});return}
  if(e.target.closest('[data-pay]'))$('bag').querySelector('.demo').textContent=t.demo;
});
$('navSizes').onclick=()=>{
  $('sizesBody').innerHTML=`<div class="dhead"><h2 tabindex="-1">${t.sizesH}</h2><button class="round" data-x aria-label="${t.close}">${X}</button></div><p>${t.sizesP}</p><table><thead><tr><th scope="col">${t.size}</th><th scope="col">${t.chest}</th><th scope="col">${t.waist}</th></tr></thead><tbody>${[['S','88–94','74–80'],['M','95–101','81–87'],['L','102–108','88–94'],['XL','109–116','95–102']].map(r=>`<tr><th scope="row">${r[0]}</th><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</tbody></table><p>${t.foot}</p>`;
  openD($('sizes'),t.sizesH);
};
$('sizes').addEventListener('click',e=>{if(e.target===$('sizes')){const r=$('sizes').getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)$('sizes').close()}else if(e.target.closest('[data-x]'))$('sizes').close()});
let tt=0;function toast(m){const e=$('toast');e.textContent=m;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),2200)}

/* ---- език и старт ---- */
function speak(){
  t=TXT[lang];document.documentElement.lang=lang;document.title=lang==='bg'?'Мъжки и дамски дрехи в шест готови визии | Ракурс':'Clothes for men and women in six full looks | Rakurs';
  $('home').textContent=lang==='bg'?'Ракурс':'Rakurs';
  document.querySelectorAll('[data-t]').forEach(e=>e.textContent=t[e.dataset.t]);
  $('lang').textContent=lang==='bg'?'EN':'БГ';$('lang').lang=lang==='bg'?'en':'bg';$('lang').setAttribute('aria-label',lang==='bg'?'English':'Български');
  $('prev').setAttribute('aria-label',t.prev);$('next').setAttribute('aria-label',t.next);$('closeLook').setAttribute('aria-label',t.close);
  $('segs').innerHTML=LOOKS.map((L,i)=>`<button class="seg" data-l="${i}" aria-label="${t.open}: ${L[lang]}"><span>${i+1}<b>${L[lang]}</b></span></button>`).join('');
  els.forEach((e,l)=>e.d.querySelectorAll('.pin').forEach((p,i)=>{p.lastChild.textContent=item(l,i)[lang];p.setAttribute('aria-label',item(l,i)[lang])}));
  saveBag();paint();
}
$('lang').onclick=()=>{lang=lang==='bg'?'en':'bg';store.set('lang',lang);speak()};
$('segs').addEventListener('click',e=>{const s=e.target.closest('.seg');if(s)go(near(+s.dataset.l))});
speak();measure();const ro=new ResizeObserver(measure);ro.observe(stage);ro.observe($('intro'));
phone.addEventListener('change',()=>{if(sheet.open)sheet.close();setItem(-1)});
// единственото представление: подиумът се завърта веднъж при отваряне
if(!calm.matches){pos=-3;target=0;draw();
  // чака снимките, но най-много секунда, за да не остане чужд модел отпред
  Promise.race([Promise.all(els.map(e=>e.near.decode().catch(()=>{}))),new Promise(r=>setTimeout(r,1000))]).then(()=>{if(!dragging)run()})}
})();
