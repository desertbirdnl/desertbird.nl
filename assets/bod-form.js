/* DesertBird stap-voor-stap bodformulier. Post naar dezelfde Make-webhook als voorheen. */
(function(){
  var HOOK='https://hook.eu1.make.com/06yjgrqqhlihpvjqrdand7cirt91q9ct';
  var root=document.getElementById('bodform');if(!root)return;
  var f=root.querySelector('form'),steps=[].slice.call(root.querySelectorAll('.bf-step')),dots=[].slice.call(root.querySelectorAll('.bf-dots li'));
  var bar=root.querySelector('.bf-bar i'),stage=root.querySelector('.bf-stage'),time=root.querySelector('.bf-time b'),err=root.querySelector('.bf-err');
  var cur=0,secs=[60,45,30,15];
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;

  function g(k){var v=new FormData(f).get(k);return String(v==null?'':v).trim()}
  function track(name,extra){try{if(window.gtag)gtag('event',name,extra||{});if(window.fbq&&name==='form_start')fbq('trackCustom','FormStart')}catch(e){}}

  function go(n,back){
    if(n===cur)return;
    var h=stage.offsetHeight;stage.style.height=h+'px';
    steps[cur].classList.remove('on','back');
    steps[n].classList.add('on');if(back)steps[n].classList.add('back');
    var nh=steps[n].offsetHeight;
    requestAnimationFrame(function(){stage.style.height=nh+'px'});
    setTimeout(function(){stage.style.height=''},reduce?0:550);
    cur=n;
    bar.style.width=((n+1)/steps.length*100)+'%';
    dots.forEach(function(d,i){d.classList.toggle('on',i===n);d.classList.toggle('done',i<n);d.querySelector('b').textContent=i<n?'✓':(i+1)});
    if(time)time.textContent=secs[n]||15;
    err.hidden=true;
    if(n===1&&!root.dataset.started){root.dataset.started=1;track('form_start')}
    var first=steps[n].querySelector('input:checked,input:not([type=radio]):not([tabindex="-1"]),textarea');
    if(first&&!reduce&&window.innerWidth>700)setTimeout(function(){first.focus({preventScroll:true})},350);
    var top=root.getBoundingClientRect().top;
    if(top<0)root.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'});
  }

  // korte versie: start meten bij eerste invoer
  f.addEventListener('focusin',function(){if(!root.dataset.started){root.dataset.started=1;track('form_start')}});

  // tegel kiezen = automatisch door naar de volgende stap
  root.querySelectorAll('[data-auto] input').forEach(function(i){
    i.addEventListener('click',function(){var s=steps.indexOf(i.closest('.bf-step'));setTimeout(function(){if(cur===s)go(s+1)},reduce?0:420)});
  });
  // knop laten oplichten zodra een keuze is gemaakt
  root.querySelectorAll('.bf-step input[type=radio]').forEach(function(i){
    i.addEventListener('change',function(){err.hidden=true;var b=i.closest('.bf-step').querySelector('.bf-next');if(b){b.classList.remove('ready');void b.offsetWidth;b.classList.add('ready')}});
  });
  root.querySelectorAll('[data-next]').forEach(function(b){b.addEventListener('click',function(){
    var s=steps[cur];
    if(s.querySelector('[data-need]')){var nm=s.querySelector('[data-need]').getAttribute('data-need');if(!g(nm)){fail(s.querySelector('[data-need]').getAttribute('data-msg'));return}}
    go(cur+1)})});
  root.querySelectorAll('[data-back]').forEach(function(b){b.addEventListener('click',function(){go(cur-1,true)})});

  // huurveld alleen tonen als het pand (deels) verhuurd is
  var huur=root.querySelector('.bf-huur');
  root.querySelectorAll('input[name=verhuurd]').forEach(function(i){i.addEventListener('change',function(){if(huur)huur.hidden=(i.value==='Nee'&&i.checked)})});
  var hin=root.querySelector('#p-huur');if(hin)hin.addEventListener('input',function(){var d=hin.value.replace(/[^\d]/g,'');hin.value=d?Number(d).toLocaleString('nl-NL'):''});

  // teller voor kamers
  var cnt=root.querySelector('.bf-count input');
  root.querySelectorAll('.bf-count button').forEach(function(b){b.addEventListener('click',function(){
    var v=parseInt(cnt.value,10)||0;v=Math.max(1,Math.min(99,v+(+b.getAttribute('data-d'))));cnt.value=v;
    cnt.classList.remove('bump');void cnt.offsetWidth;cnt.classList.add('bump')})});

  // live controle met vinkje
  var checks={naam:function(v){return v.length>1},telefoon:function(v){return v.replace(/\D/g,'').length>=9},email:function(v){return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)},adres:function(v){return v.length>3}};
  Object.keys(checks).forEach(function(k){var el=f.elements[k];if(!el)return;var w=el.closest('.bf-fl');
    el.addEventListener('input',function(){w.classList.toggle('valid',checks[k](el.value.trim()));w.classList.remove('bad');err.hidden=true})});

  function fail(m,field){
    root.classList.remove('shake');void root.offsetWidth;root.classList.add('shake');
    var w=field&&field.closest('.bf-fl'),ms=w&&w.querySelector('.msg');
    if(ms){ms.textContent=m;w.classList.remove('bad');void w.offsetWidth;w.classList.add('bad');field.focus();return}
    err.textContent=m;err.hidden=false;if(field)field.focus();
  }

  // Enter in een tekstveld = volgende stap
  f.addEventListener('keydown',function(e){
    if(e.key==='Enter'&&e.target.tagName==='INPUT'&&cur<steps.length-1&&steps.length>1){e.preventDefault();var b=steps[cur].querySelector('[data-next]');if(b)b.click()}
  });

  f.addEventListener('submit',function(e){
    e.preventDefault();
    if(cur<steps.length-1){var b=steps[cur].querySelector('[data-next]');if(b)b.click();return}
    err.hidden=true;
    if(!g('naam')){fail('Vul uw naam in, dan weten we wie we mogen bellen.',f.naam);return}
    if(!checks.telefoon(g('telefoon'))){fail('Vul uw telefoonnummer in, dan bellen wij u.',f.telefoon);return}
    if(!g('plaats')){fail('Kies in welke stad het pand staat.');return}
    var btn=f.querySelector('button[type=submit]');btn.disabled=true;btn.classList.add('busy');
    var bericht='Pand aanbieden\nAdres: '+g('adres')+'\nPlaats: '+g('plaats')+'\nType: '+g('type')+'\nVerhuurd: '+g('verhuurd')+'\nKamers/units: '+g('kamers')+'\nKale huur per maand: '+(g('huur')?'€ '+g('huur'):'')+'\nOmzettingsvergunning: '+g('vergunning')+'\nToelichting: '+g('toelichting')+(window.dbBron?dbBron():'');
    var body=new URLSearchParams();
    body.append('naam',g('naam'));if(g('email'))body.append('email',g('email'));if(g('telefoon'))body.append('telefoon',g('telefoon'));
    body.append('onderwerp','Ik wil een pand verkopen');body.append('bericht',bericht);
    ['adres','plaats','type','verhuurd','kamers','huur','vergunning','website'].forEach(function(k){if(g(k))body.append(k,g(k))});
    var q=new URLSearchParams(location.search);['utm_source','utm_medium','utm_campaign','gclid','fbclid'].forEach(function(k){if(q.get(k))body.append(k,q.get(k))});
    body.append('pagina',location.href);
    fetch(HOOK,{method:'POST',mode:'no-cors',body:body}).then(function(){
      var vn=g('naam').split(/\s+/)[0];var t=root.querySelector('[data-hallo]');if(t&&vn)t.textContent='Bedankt, '+vn+'!';
      root.classList.add('sent');burst();
      root.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'});
      f.reset();
      if(window.gtag)gtag('event','generate_lead');if(window.fbq)fbq('track','Lead');
    }).catch(function(){fail('Versturen lukte niet. Probeer het nog eens, of mail ons op info@desertbird.nl.')})
    .finally(function(){btn.disabled=false;btn.classList.remove('busy')});
  });

  function burst(){
    if(reduce)return;var b=root.querySelector('.bf-burst');if(!b)return;b.innerHTML='';
    for(var i=0;i<18;i++){var p=document.createElement('i'),a=(i/18)*Math.PI*2+Math.random()*.3,r=60+Math.random()*70;
      p.style.setProperty('--x',Math.cos(a)*r+'px');p.style.setProperty('--y',Math.sin(a)*r+'px');p.style.setProperty('--r',(Math.random()*360)+'deg');b.appendChild(p)}
  }
})();
