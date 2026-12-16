/* DesertBird verkoperspagina's: bod-knoppen, kopanimatie, tellers, vaste balk */
(function(){
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var form=document.getElementById('bodform');

  // Elke "bod"-knop: naar het formulier scrollen en het laten oplichten
  function toForm(e){
    if(!form)return;e.preventDefault();
    var head=document.querySelector('header'),off=(head?head.offsetHeight:0)+16;
    var y=form.getBoundingClientRect().top+window.pageYOffset-off;
    var near=Math.abs(window.pageYOffset-y)<40||(form.getBoundingClientRect().top>off-10&&form.getBoundingClientRect().bottom<window.innerHeight+200&&form.getBoundingClientRect().top<window.innerHeight*.4);
    if(!near)window.scrollTo({top:y,behavior:reduce?'auto':'smooth'});
    setTimeout(function(){
      form.classList.remove('attn');void form.offsetWidth;form.classList.add('attn');
      var t=form.querySelector('.bf-step.on input:checked')||form.querySelector('.bf-step.on input,.bf-step.on textarea');
      if(t)try{t.focus({preventScroll:true})}catch(x){}
    },near||reduce?0:550);
    if(history.replaceState)history.replaceState(null,'','#bodform');
  }
  document.querySelectorAll('[data-tobod]').forEach(function(a){a.addEventListener('click',toForm)});

  // Kop woord voor woord laten opkomen
  var h1=document.querySelector('#aanbieden h1');
  if(h1&&!reduce){
    var words=h1.textContent.trim().split(/\s+/);h1.textContent='';
    words.forEach(function(w,i){var o=document.createElement('span');o.className='h1w';var s=document.createElement('span');s.textContent=w;s.style.animationDelay=(.15+i*.07)+'s';o.appendChild(s);h1.appendChild(o);if(i<words.length-1)h1.appendChild(document.createTextNode(' '))});
  }

  // Tellers en lijnen zodra ze in beeld komen
  function count(el){
    var to=+el.getAttribute('data-count'),pre=el.getAttribute('data-pre')||'',t0=null,d=1200;
    if(reduce){el.textContent=pre+to;return}
    function step(t){if(!t0)t0=t;var p=Math.min(1,(t-t0)/d),v=Math.round(to*(1-Math.pow(1-p,3)));el.textContent=pre+v;if(p<1)requestAnimationFrame(step)}
    requestAnimationFrame(step);
  }
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var el=e.target;if(el.hasAttribute('data-count'))count(el);else el.classList.add('in');io.unobserve(el)}})},{threshold:.4});
    document.querySelectorAll('[data-count],#werkwijze li').forEach(function(el){io.observe(el)});
  }else{document.querySelectorAll('#werkwijze li').forEach(function(l){l.classList.add('in')})}

  // Vaste balk onderaan op mobiel, verborgen zolang het formulier in beeld is
  var bar=document.querySelector('.pg-sticky');
  if(bar&&form){
    var formVisible=true;
    if('IntersectionObserver' in window){new IntersectionObserver(function(es){formVisible=es[0].isIntersecting;upd()},{threshold:.15}).observe(form)}
    function upd(){bar.classList.toggle('show',window.pageYOffset>250&&!formVisible&&!form.classList.contains('sent'))}
    window.addEventListener('scroll',upd,{passive:true});upd();
  }
})();
