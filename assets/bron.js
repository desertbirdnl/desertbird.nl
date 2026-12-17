/* DesertBird: onthoudt waar een bezoeker vandaan kwam (eerste bezoek, 30 dagen),
   zodat elke aanvraag in Airtable een bron heeft. Geen cookies, alleen localStorage. */
(function(){
  var KEY='db_bron',DAG=864e5;
  function bepaal(){
    var q=new URLSearchParams(location.search),r=document.referrer||'',h='';
    try{h=r?new URL(r).hostname:''}catch(e){}
    var src=(q.get('utm_source')||'').toLowerCase(),kanaal;
    if(q.get('gclid')||q.get('gbraid')||q.get('wbraid')||/google/.test(src)&&/cpc|paid|ads/.test(q.get('utm_medium')||''))kanaal='Google Ads';
    else if(q.get('fbclid')||/facebook|instagram|meta|fb|ig/.test(src))kanaal='Meta (Facebook/Instagram)';
    else if(src)kanaal=src;
    else if(/google\./.test(h))kanaal='Google zoeken (gratis)';
    else if(/bing\.|duckduckgo|yahoo|ecosia/.test(h))kanaal='Andere zoekmachine';
    else if(/facebook|instagram|fb\.|lm\.facebook/.test(h))kanaal='Meta (Facebook/Instagram)';
    else if(/whatsapp|wa\.me/.test(h))kanaal='WhatsApp';
    else if(h&&h.indexOf(location.hostname)<0)kanaal='Verwijzing: '+h;
    else return null;
    return {kanaal:kanaal,campagne:q.get('utm_campaign')||'',landing:location.pathname,datum:Date.now()};
  }
  var oud=null;try{oud=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){}
  if(oud&&Date.now()-oud.datum>30*DAG)oud=null;
  var nu=bepaal();
  /* een betaalde klik wint altijd van een eerder gratis bezoek */
  if(nu&&(!oud||/Ads|Meta/.test(nu.kanaal)&&!/Ads|Meta/.test(oud.kanaal))){oud=nu;try{localStorage.setItem(KEY,JSON.stringify(nu))}catch(e){}}
  window.dbBron=function(){
    var b=oud||{kanaal:'Direct (adres getypt of onbekend)',campagne:'',landing:location.pathname};
    return '\n\nBron: '+b.kanaal+(b.campagne?'\nCampagne: '+b.campagne:'')+'\nEerste pagina: '+b.landing+'\nFormulier op: '+location.pathname;
  };
})();
