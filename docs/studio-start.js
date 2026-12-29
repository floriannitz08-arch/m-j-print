'use strict';
const startStyles=[["Haustiere","Herzportrait",1],["Haustiere","Retro Tierportrait",1],["Haustiere","Minimalistisches Tierportrait",1],["Haustiere","Blumen-Tierportrait",1],["Haustiere","Sternchen-Portrait",1],["Haustiere","Für immer im Herzen",1],["Paare","Foto im Doppelherz",1],["Paare","Polaroid Liebe",1],["Familie","Familienportrait",1],["Feiern","Party Foto",1],["Haustiere","Mein bester Freund",1],["Haustiere","Tierportrait mit Herzen",1],["Haustiere","Pfotenliebe",1],["Haustiere","Zwei Fellnasen",2],["Paare","Together forever",1],["Paare","Zwei Herzen",2],["Paare","Unser Datum",0],["Verein & Sport","Vereinswappen",1],["Verein & Sport","Team Nummer",0],["Verein & Sport","Teamgeist",0],["Verein & Sport","Champion",0],["Familie","Family crew",1],["Familie","Mama mit Herz",0],["Geburtstag","Birthday legend",0],["Geburtstag","Geburtstagskind",1],["Beruf & Firma","Deine Marke",1],["Beruf & Firma","Workwear",0],["Feiern","Party crew",0],["Feiern","Hochzeit",0],["Natur & Freizeit","Adventure",0],["Natur & Freizeit","Flower power",0],["Natur & Freizeit","Musikliebe",0]];
const startCats=['Alle',...new Set(startStyles.map(v=>v[0]))],startProduct=productKeys[initialProduct],startUrl='studio.html?lang='+studioLang+'&produkt='+encodeURIComponent(startProduct);
const startSlug=name=>name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss').replace(/[^a-z0-9]+/g,'-');
document.getElementById('selfStart').href=startUrl;
document.getElementById('studioAccountLink').href='konto.html?lang='+studioLang;
const filters=document.getElementById('styleFilters'),grid=document.getElementById('styleCards');let category='Alle';
function startRender(){
 for(const button of filters.children)button.setAttribute('aria-pressed',String(button.dataset.cat===category));
 grid.replaceChildren();
 startStyles.forEach(([cat,name,count],i)=>{
  if(category!=='Alle'&&cat!==category)return;
  const a=document.createElement('a'),picture=document.createElement('div'),label=document.createElement('strong'),meta=document.createElement('span');
  a.className='style-card';a.href=startUrl+'&vorlage='+encodeURIComponent(startSlug(name));picture.className='style-preview';picture.setAttribute('aria-hidden','true');picture.style.backgroundPosition=((i%4)/3*100)+'% '+(Math.floor(i/4)/7*100)+'%';
  label.textContent=tr(name);meta.textContent=tr(cat)+' · '+(count?count+' '+tr(count===1?'Foto':'Fotos'):tr('Ohne Foto'));a.append(picture,label,meta);grid.append(a);
 })
}
for(const cat of startCats){const b=document.createElement('button');b.type='button';b.dataset.cat=cat;b.textContent=tr(cat);b.onclick=()=>{category=cat;startRender()};filters.append(b)}
startRender();
