/* DesertBird: animaties die uitnodigen om het bodformulier in te vullen */
(function(){
  var form=document.getElementById('bodform');if(!form)return;
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var touched=false,timers=[];

  // wrapper om het formulier voor rand, pijl en hand
  var wrap=document.createElement('div');wrap.className='bf-wrap lure';
  form.parentNode.insertBefore(wrap,form);wrap.appendChild(form);
  var glow=document.createElement('div');glow.className='bf-glow';glow.setAttribute('aria-hidden','true');wrap.insertBefore(glow,form);
  var hint=document.createElement('div');hint.className='lk-hint';hint.setAttribute('aria-hidden','true');
  hint.innerHTML='<span>Begin hier<small>duurt maar 1 minuut</small></span><svg width="70" height="56" viewBox="0 0 70 56" fill="none" stroke="#111" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10c22-6 42 4 50 34M46 38l8 9 7-10"/></svg>';
  wrap.appendChild(hint);

  // levend puntje bij "Vrijblijvend bod"
  var kick=form.querySelector('.bf-kicker');if(kick){var d=document.createElement('span');d.className='lk-dot';d.setAttribute('aria-hidden','true');kick.insertBefore(d,kick.firstChild)}

  // tikkende hand + golf door de tegels tot iemand iets doet
  var hand=document.createElement('div');hand.className='lk-hand';hand.setAttribute('aria-hidden','true');
  hand.innerHTML='<svg viewBox="0 0 24 24" width="44" height="44"><path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V10m0-1.5a1.5 1.5 0 0 1 3 0V11m0-1a1.5 1.5 0 0 1 3 0v4.5c0 3.6-2.4 6.5-6 6.5h-1.2c-1.8 0-3.4-.9-4.4-2.4L3.3 14.9a1.4 1.4 0 0 1 2.2-1.7L9 16" fill="#fff" stroke="#111" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  form.appendChild(hand);
  function tapTarget(){
    var step=form.querySelector('.bf-step.on');if(!step)return null;
    var t=step.querySelector('.bf-tile input:not(:checked)');
    if(step.querySelector('.bf-tile input:checked')||!t)return step.querySelector('.bf-next');
    return t.parentNode.querySelector('span');
  }
  function nudge(){
    if(touched||reduce||form.classList.contains('sent'))return;
    var r=form.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;
    var tiles=form.querySelector('.bf-step.on .bf-tiles');
    if(tiles){tiles.classList.remove('wave');void tiles.offsetWidth;tiles.classList.add('wave')}
    var t=tapTarget();if(!t)return;
    var fr=form.getBoundingClientRect(),tr=t.getBoundingClientRect();
    hand.style.left=(tr.left-fr.left+tr.width*.55)+'px';hand.style.top=(tr.top-fr.top+tr.height*.45)+'px';
    setTimeout(function(){hand.classList.remove('go');void hand.offsetWidth;hand.classList.add('go')},750);
  }
  timers.push(setTimeout(nudge,2600));timers.push(setInterval(nudge,7000));

  function stopLure(){
    if(touched)return;touched=true;wrap.classList.remove('lure');hand.classList.remove('go');
    timers.forEach(function(t){clearTimeout(t);clearInterval(t)});hideToast();
  }
  form.addEventListener('pointerdown',stopLure);form.addEventListener('focusin',stopLure);form.addEventListener('keydown',stopLure);

  // aanmoediging bij elke nieuwe stap
  var cheer=document.createElement('div');cheer.className='lk-cheer';cheer.setAttribute('aria-hidden','true');form.appendChild(cheer);
  var msgs=['','Top! Nog 3 korte vragen','Goed bezig, nog 2 stappen','Bijna klaar, alleen uw contactgegevens nog'];
  var steps=[].slice.call(form.querySelectorAll('.bf-step')),last=0,bar=form.querySelector('.bf-bar');
  new MutationObserver(function(){
    var n=steps.findIndex(function(s){return s.classList.contains('on')});
    if(n>last&&msgs[n]&&!reduce){cheer.textContent=msgs[n];cheer.classList.remove('show');void cheer.offsetWidth;cheer.classList.add('show');
      if(bar){bar.classList.remove('flash');void bar.offsetWidth;bar.classList.add('flash')}}
    last=n;
  }).observe(form,{subtree:true,attributes:true,attributeFilter:['class']});

  // duwtje: na 18 seconden rondkijken zonder in te vullen, één keer per bezoek
  var toast=null;
  function hideToast(){if(toast)toast.classList.remove('show')}
  function showToast(){
    if(touched||form.classList.contains('sent'))return;
    try{if(sessionStorage.getItem('db_lk_toast'))return;sessionStorage.setItem('db_lk_toast','1')}catch(e){}
    var r=form.getBoundingClientRect();if(r.top<innerHeight&&r.bottom>0)return;
    toast=document.createElement('div');toast.className='lk-toast';toast.setAttribute('role','dialog');toast.setAttribute('aria-label','Vrijblijvend bod aanvragen');
    toast.innerHTML='<button type="button" aria-label="Sluiten">×</button><strong><span class="lk-clock" aria-hidden="true"></span>Binnen 60 seconden geregeld</strong><p>Vier korte vragen en wij bellen u terug met een vrijblijvend bod. Geen makelaar, geen verplichtingen.</p><a href="#bodform">Start nu <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg></a>';
    document.body.appendChild(toast);
    requestAnimationFrame(function(){requestAnimationFrame(function(){toast.classList.add('show')})});
    toast.querySelector('button').onclick=hideToast;
    toast.querySelector('a').addEventListener('click',function(e){
      hideToast();var b=document.querySelector('[data-tobod]');if(b){e.preventDefault();b.click()}
    });
    var sticky=document.querySelector('.pg-sticky');if(sticky)sticky.style.visibility='hidden';
    toast.addEventListener('transitionend',function(){if(!toast.classList.contains('show')&&sticky)sticky.style.visibility=''});
  }
  timers.push(setTimeout(showToast,18000));
})();
