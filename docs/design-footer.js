(()=>{
 const lang=new URLSearchParams(location.search).get('lang');
 if(!['en','da'].includes(lang))return;
 const root=document.querySelector('.mj-prints'),en=lang==='en';
 for(const a of root.querySelectorAll('a'))a.href=a.href.replace('lang=de','lang='+lang);
 root.querySelector('.mj-prints-head a').textContent=en?'Browse all designs →':'Se alle designs →';
 root.querySelector('details details summary').textContent=en?'Show all 133 designs':'Vis alle 133 designs';
 for(const v of root.querySelectorAll('.mj-prints-grid span'))v.textContent=en?'T-Shirt · from €17.95':'T-shirt · fra 17,95 €';
 root.querySelector('#anlaesse summary').textContent=en?'Occasions':'Anledninger';root.setAttribute('aria-label',en?'Occasions and designs':'Anledninger og designs');if(typeof tr==='function')for(const v of root.querySelectorAll('strong,.mj-print-links a,.mj-topics a'))v.textContent=tr(v.textContent);
})();