// Dan Benoit Photo, reveal-on-scroll + lightbox
(function(){
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}})},{threshold:.08});
  document.querySelectorAll('.reveal').forEach(function(el){io.observe(el);});
  var figs=[].slice.call(document.querySelectorAll('.grid figure'));
  if(!figs.length)return;
  var lb=document.createElement('div');lb.className='lb';lb.setAttribute('role','dialog');lb.setAttribute('aria-modal','true');var frlb=(document.documentElement.lang||'en').indexOf('fr')===0;lb.setAttribute('aria-label',frlb?'Visionneuse de photos':'Photo viewer');
  lb.innerHTML='<button type="button" class="close" aria-label="'+(frlb?'Fermer':'Close')+'">\u00d7</button><img alt=""><div class="bar"><button type="button" class="prev" aria-label="'+(frlb?'Photo précédente':'Previous photo')+'">\u2039</button><span class="count" aria-live="polite"></span><button type="button" class="next" aria-label="'+(frlb?'Photo suivante':'Next photo')+'">\u203a</button></div>';
  document.body.appendChild(lb);
  var img=lb.querySelector('img'),count=lb.querySelector('.count'),i=0,lastFocus=null;
  function show(n){i=(n+figs.length)%figs.length;var f=figs[i],full=f.getAttribute('data-full'),alt=f.querySelector('img').getAttribute('alt')||'';img.src=full;img.alt=alt;count.textContent=(i+1)+' / '+figs.length;}
  function open(n){lastFocus=document.activeElement;show(n);lb.classList.add('open');document.body.style.overflow='hidden';lb.querySelector('.close').focus();}
  function close(){lb.classList.remove('open');document.body.style.overflow='';img.src='';if(lastFocus)lastFocus.focus();}
  figs.forEach(function(f,n){var b=f.querySelector('.lb-open')||f;b.addEventListener('click',function(){open(n);});});
  lb.querySelector('.close').addEventListener('click',close);
  lb.querySelector('.prev').addEventListener('click',function(){show(i-1);});
  lb.querySelector('.next').addEventListener('click',function(){show(i+1);});
  lb.addEventListener('click',function(e){if(e.target===lb)close();});
  document.addEventListener('keydown',function(e){if(!lb.classList.contains('open'))return;
    if(e.key==='Escape')close();else if(e.key==='ArrowLeft')show(i-1);else if(e.key==='ArrowRight')show(i+1);
    else if(e.key==='Tab'){var bs=lb.querySelectorAll('button');var first=bs[0],last=bs[bs.length-1];
      if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
      else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}});
  var x0=null;
  lb.addEventListener('touchstart',function(e){x0=e.touches[0].clientX;},{passive:true});
  lb.addEventListener('touchend',function(e){if(x0===null)return;var dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>42)show(i+(dx<0?1:-1));x0=null;},{passive:true});
})();
// reveal failsafe: never leave content hidden if the observer lags
setTimeout(function(){document.querySelectorAll('.reveal:not(.in)').forEach(function(el){var r=el.getBoundingClientRect();if(r.top<window.innerHeight*1.4)el.classList.add('in');});},1600);
// v2 UI: mobile menu, header shadow, back-to-top
(function(){
  var btn=document.querySelector('.menu-btn'),navwrap=document.querySelector('header.site .nav');
  if(btn&&navwrap){btn.addEventListener('click',function(){var open=navwrap.classList.toggle('open');btn.setAttribute('aria-expanded',open?'true':'false');});
    navwrap.querySelectorAll('nav a').forEach(function(a){a.addEventListener('click',function(){navwrap.classList.remove('open');btn.setAttribute('aria-expanded','false');});});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'){navwrap.classList.remove('open');btn.setAttribute('aria-expanded','false');}});}
  var hdr=document.querySelector('header.site'),top=document.querySelector('.totop');
  var prog=document.createElement('div');prog.className='scroll-progress';prog.setAttribute('aria-hidden','true');document.body.appendChild(prog);
  function onScroll(){if(hdr)hdr.classList.toggle('scrolled',window.scrollY>8);if(top)top.classList.toggle('show',window.scrollY>600);var h=document.documentElement;var max=h.scrollHeight-window.innerHeight;prog.style.transform='scaleX('+(max>0?Math.min(1,window.scrollY/max):0)+')';}
  window.addEventListener('scroll',onScroll,{passive:true});onScroll();
  if(top)top.addEventListener('click',function(){window.scrollTo({top:0,behavior:'smooth'});});
})();
// Site intro / main menu: DAN'S GATEWAY RULE (Dec 5, 2026; Back fix Dec 27, 2026).
// The gateway waits until the visitor picks PHOTO (this site) or WEB
// (web.danbenoit.com). Picking PHOTO marks intro_seen (once per session).
// Picking WEB must NOT mark intro_seen: it sets intro_return instead, so
// browser Back from the web site lands on this gateway menu again with the
// choices visible immediately (no 2.6s wait). ?menu=1 always shows the menu
// immediately, even when intro_seen. The intro EN/FR toggle links to
// /?menu=1 and /fr/?menu=1, so it stays in the gateway in the other
// language. Logo/Home/header language toggle after choosing PHOTO never
// replay the menu. No history manipulation except stripping menu=1 from
// the URL when PHOTO is chosen, so a reload does not reshow the menu.
(function(){var el=document.getElementById('intro');if(!el)return;
function sget(k){try{return sessionStorage.getItem(k)==='1';}catch(e){return false;}}
function sset(k,v){try{if(v)sessionStorage.setItem(k,'1');else sessionStorage.removeItem(k);}catch(e){}}
var menuParam=false;try{menuParam=new URLSearchParams(location.search).get('menu')==='1';}catch(e){}
var reduced=false;try{reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;}catch(e){}
var web=document.getElementById('introWeb');
if(web&&location.pathname.indexOf('/fr/')===0)web.href='https://web.danbenoit.com/fr/';
var photo=document.getElementById('introPhoto');
var gone=false;
function showNow(){el.classList.remove('bye');el.classList.add('show');}
function bye(){if(gone)return;gone=true;sset('intro_seen',true);sset('intro_return',false);
 try{var u=new URL(location.href);if(u.searchParams.has('menu')){u.searchParams.delete('menu');history.replaceState(null,'',u.pathname+u.search+u.hash);}}catch(e){}
 el.classList.add('bye');setTimeout(function(){if(el.parentNode)el.remove();},reduced?0:650);}
if(web)web.addEventListener('click',function(){sset('intro_return',true);});
if(photo)photo.addEventListener('click',function(e){e.stopPropagation();bye();});
var wantMenu=menuParam||sget('intro_return')||!sget('intro_seen');
if(!wantMenu){el.remove();return;}
if(menuParam||sget('intro_return')||reduced){showNow();}
else{el.addEventListener('click',showNow);setTimeout(showNow,2600);}
window.addEventListener('pageshow',function(e){if(!e.persisted)return;
 var backToMenu=false;try{backToMenu=new URLSearchParams(location.search).get('menu')==='1';}catch(err){}
 if((backToMenu||sget('intro_return')||!sget('intro_seen'))&&el.parentNode&&!gone){showNow();}
 else if(sget('intro_seen')&&el.parentNode&&gone){el.remove();}});})();
// Contact form, prefill from ?service=&date=, submit in-page via Dan's central
// dbw-forms endpoint (Dec 15, 2026). Success shows ONLY
// after the sender accepts (HTTP ok + ok:true). On failure the typed text
// stays put and an honest error shows the call/email fallback. No mail app.
(function(){var form=document.getElementById('inquiry');if(!form)return;
var fr=(document.documentElement.getAttribute('lang')||'en').indexOf('fr')===0;
var q=new URLSearchParams(location.search);
var svc=q.get('service'),dt=q.get('date');
var sel=form.querySelector('[name="service"]'),dti=form.querySelector('[name="date"]');
if(sel&&svc){for(var i=0;i<sel.options.length;i++){if(sel.options[i].value===svc)sel.selectedIndex=i;}}
if(dti&&dt)dti.value=dt;
var rendered=form.querySelector('input[name="rendered_at"]');
if(rendered)rendered.value=String(Date.now());
var T=fr?{sending:'Envoi en cours…',send:'Envoyer le message',
 err:"Désolé, votre message n'est pas passé. Le formulaire ne s'envoie pas ? Appelez ou textez le 613-889-2215, ou écrivez à dan@danbenoit.com. Votre texte est toujours là, vous pouvez réessayer."}
 :{sending:'Sending…',send:'Send message',
 err:'Sorry, your message did not go through. Form not sending? Call or text 613-889-2215, or email dan@danbenoit.com. Your text is still here, you can try again.'};
form.addEventListener('submit',function(ev){ev.preventDefault();
var btn=form.querySelector('button[type="submit"]');
var ok=document.getElementById('form-ok'),err=document.getElementById('form-err');
var obj={};new FormData(form).forEach(function(v,k){obj[k]=v;});
obj.site='dbw-photo';obj.lang=fr?'fr':'en';obj.page=location.pathname;
if(ok)ok.style.display='none';
if(err)err.style.display='none';
if(btn){btn.disabled=true;btn.textContent=T.sending;}
function fail(){if(err){err.textContent=T.err;err.style.display='block';err.scrollIntoView({behavior:'smooth',block:'center'});}
 if(btn){btn.disabled=false;btn.textContent=T.send;}}
fetch('https://dbw-forms.dan-273.workers.dev/v1/submit',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(obj)})
 .then(function(r){return r.json().catch(function(){return {};}).then(function(j){j._httpOk=r.ok;return j;});})
 .then(function(j){if(j&&j._httpOk&&j.ok===true){
   form.reset();
   if(rendered)rendered.value=String(Date.now());
   if(ok){ok.style.display='block';ok.scrollIntoView({behavior:'smooth',block:'center'});}
   if(btn){btn.disabled=false;btn.textContent=T.send;}
 }else{fail();}}).catch(fail);
});})();
document.querySelectorAll("[data-year]").forEach(function(el){el.textContent=new Date().getFullYear();});

/* animated light/dark switch (Dan, Dec 10 2026) */
(function(){var b=document.querySelector('.theme-switch');if(!b)return;
function paint(){b.setAttribute('aria-pressed',document.documentElement.getAttribute('data-theme')==='dark'?'true':'false');}
paint();b.addEventListener('click',function(){var h=document.documentElement;
var next=h.getAttribute('data-theme')==='dark'?'light':'dark';h.setAttribute('data-theme',next);
try{localStorage.setItem('dbp-theme',next);}catch(e){}paint();});})();
// Speculation Rules: moderate same-origin prefetch (hover intent), native
// only, feature-detected. Cross-origin Web links and the gateway choice are
// excluded; prefetch is GET-only and never prerenders, so the gateway menu
// and Back behaviour are untouched.
(function(){try{
 if(!window.HTMLScriptElement||!HTMLScriptElement.supports||!HTMLScriptElement.supports('speculationrules'))return;
 var sc=document.createElement('script');sc.type='speculationrules';
 sc.textContent=JSON.stringify({prefetch:[{source:'document',
   where:{and:[{href_matches:'/*'},{not:{selector_matches:'#introWeb,#introPhoto,.site-switch a'}}]},
   eagerness:'moderate'}]});
 document.head.appendChild(sc);
}catch(e){}})();
// premium v2: gallery images fade in as they load; reveals stagger in reading order
(function(){
  var reduced=false;try{reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;}catch(e){}
  if(reduced)return;
  document.documentElement.classList.add('imgfade');
  document.querySelectorAll('.grid img,.card img').forEach(function(im){
    if(im.complete&&im.naturalWidth)im.classList.add('loaded');
    else{im.addEventListener('load',function(){im.classList.add('loaded');});im.addEventListener('error',function(){im.classList.add('loaded');});}
  });
  document.querySelectorAll('.cards,.grid,.services,.plans,.checks').forEach(function(group){
    [].slice.call(group.children).forEach(function(el,i){
      if(el.classList.contains('reveal'))el.style.transitionDelay=Math.min(i,5)*60+'ms';
    });
  });
})();

