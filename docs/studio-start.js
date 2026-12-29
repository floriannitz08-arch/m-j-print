'use strict';
const startStyles=[["Haustiere","Herzportrait",1],["Haustiere","Retro Tierportrait",1],["Haustiere","Minimalistisches Tierportrait",1],["Haustiere","Blumen-Tierportrait",1],["Haustiere","Sternchen-Portrait",1],["Haustiere","Für immer im Herzen",1],["Paare","Foto im Doppelherz",1],["Paare","Polaroid Liebe",1],["Familie","Familienportrait",1],["Feiern","Party Foto",1],["Haustiere","Mein bester Freund",1],["Haustiere","Tierportrait mit Herzen",1],["Haustiere","Pfotenliebe",1],["Haustiere","Zwei Fellnasen",2],["Paare","Together forever",1],["Paare","Zwei Herzen",2],["Paare","Unser Datum",0],["Verein & Sport","Vereinswappen",1],["Verein & Sport","Team Nummer",0],["Verein & Sport","Teamgeist",0],["Verein & Sport","Champion",0],["Familie","Family crew",1],["Familie","Mama mit Herz",0],["Geburtstag","Birthday legend",0],["Geburtstag","Geburtstagskind",1],["Beruf & Firma","Deine Marke",1],["Beruf & Firma","Workwear",0],["Feiern","Party crew",0],["Feiern","Hochzeit",0],["Natur & Freizeit","Adventure",0],["Natur & Freizeit","Flower power",0],["Natur & Freizeit","Musikliebe",0],["Muttertag","Herz für Mama",0],["Muttertag","Blumengruß",0],["Muttertag","Mein Lieblingsmensch",1],["Vatertag","Papa Abzeichen",0],["Vatertag","Vater und Kind",1],["Vatertag","Papa Deluxe",0],["Valentinstag","Herzen im Takt",0],["Valentinstag","Mein Herzfoto",1],["Hochzeit & JGA","Brautteam",0],["Hochzeit & JGA","Bräutigam Crew",0],["Hochzeit & JGA","Hochzeitserinnerung",1],["Karneval & Fasching","Konfetti Crew",0],["Karneval & Fasching","Karnevalskönig",0],["Weihnachten","Winterwald",0],["Weihnachten","Familienweihnacht",1],["Weihnachten","Festlicher Stern",0],["Weihnachten","Wichtel-Team",0],["Ostern","Osterfreude",0],["Ostern","Osterfoto",1],["Halloween","Kürbisnacht",0],["Halloween","Schaurig schön",0],["Silvester","Neues Jahr",0],["Silvester","Mitternachtscrew",0],["Oktoberfest","Festzelt Runde",0],["Oktoberfest","Wiesn Erinnerung",1],["Schule & Abschluss","Geschafft",0],["Schule & Abschluss","Klassenfoto",1],["Schule & Abschluss","Abschlusscrew",0],["Baby & Familie","Familienzuwachs",0],["Baby & Familie","Unser Nachwuchs",1],["Baby & Familie","Geschwister",0],["Freundschaft","Beste Freunde",1],["Freundschaft","Freunde fürs Leben",0],["Geburtstag","Volljährig",0],["Geburtstag","Runder Geburtstag",0],["Geburtstag","Geburtsjahr",0],["Essen & Trinken","Kaffeepause",0],["Essen & Trinken","Pizza-Abend",0],["Essen & Trinken","Grillrunde",0],["Essen & Trinken","Gemütlicher Abend",0],["Hobbys","Gaming Nacht",0],["Hobbys","Fotoabenteuer",0],["Hobbys","Leseliebe",0],["Hobbys","Gartenzeit",0],["Hobbys","Musik im Kopf",0],["Verein & Sport","Fitness Club",0],["Verein & Sport","Radelcrew",0],["Verein & Sport","Outdoor Yoga",0],["Verein & Sport","Fußball Fan",0],["Fanartikel","Heimspiel",0],["Fanartikel","Supporter Foto",1],["Fanartikel","Fan Club",0],["Auto & Fahrzeuge","Roadtrip",0],["Auto & Fahrzeuge","Schrauber",0],["Auto & Fahrzeuge","Mein Fahrzeug",1],["Tiere & Pflanzen","Katzenclub",0],["Tiere & Pflanzen","Hundeliebe",0],["Tiere & Pflanzen","Meeresliebe",0],["Tiere & Pflanzen","Botanik",0],["Tiere & Pflanzen","Pferdeportrait",1],["Länder & Reisen","Weltenbummler",0],["Länder & Reisen","Reiseerinnerung",1],["Länder & Reisen","Nächster Halt",0],["Stadt & Region","Flensburg Küste",0],["Stadt & Region","Heimatliebe",0],["Stadt & Region","Nordlicht",0],["Gesellschaft","Miteinander",0],["Gesellschaft","Vielfalt",0],["Lifestyle","Gute Energie",0],["Lifestyle","Minimalistisch",0],["Lifestyle","Mut zum Träumen",0],["Lustige Sprüche","Pause aktiv",0],["Lustige Sprüche","Gedanken geladen",0],["Lustige Sprüche","Gute Laune",0],["Lustige Sprüche","Modus aus",0],["Symbole","Sternenmoment",0],["Symbole","Unendlich",0],["Symbole","Küstenkompass",0],["Typen & Persönlichkeit","Nachtmensch",0],["Typen & Persönlichkeit","Sonnenmensch",0],["Typen & Persönlichkeit","Abenteuertyp",0],["Jahreszeiten","Frühlingsblüte",0],["Jahreszeiten","Sommerküste",0],["Jahreszeiten","Herbstwanderung",0],["Jahreszeiten","Schneeflocken",0],["Beruf & Firma","Handwerker Crew",0],["Beruf & Firma","Kreativteam",0],["Natur & Freizeit","Campfire Club",0],["Natur & Freizeit","Bergmomente",1],["Sternzeichen","Widder",0],["Sternzeichen","Stier",0],["Sternzeichen","Zwillinge",0],["Sternzeichen","Krebs",0],["Sternzeichen","Löwe",0],["Sternzeichen","Jungfrau",0],["Sternzeichen","Waage",0],["Sternzeichen","Skorpion",0],["Sternzeichen","Schütze",0],["Sternzeichen","Steinbock",0],["Sternzeichen","Wassermann",0],["Sternzeichen","Fische",0],["Tiere & Pflanzen","Feuertiger",0],["Haustiere","Bass & Bulldogge",0],["Stadt & Region","Leuchtfeuer",0],["Auto & Fahrzeuge","Rallye im Abendrot",0],["Natur & Freizeit","Mondwolf",0],["Symbole","Ankerrose",0],["Lifestyle","Orbit Surfer",0],["Tiere & Pflanzen","Koi im Kreis",0],["Hobbys","Neon Beats",0]];
const startCats=['Alle',...new Set(startStyles.map(v=>v[0]))];
const standardNames=['Tanktop','T-Shirt','Longsleeve','Pullover','Hoodie','Poloshirt'],guide=[1795,1795,2495,3995,4795,3295];
let available=productKeys.map((key,i)=>({key,id:i,active:true,priceCents:guide[i],names:{[studioLang]:tr(standardNames[i])}}));
try{const e=document.getElementById('mj-catalog');if(e){const data=JSON.parse(e.textContent);if(Array.isArray(data)&&data.length===6)available=data.map((p,i)=>({...p,key:productKeys[i]}))}}catch{}
const productSelect=document.getElementById('styleProduct'),search=document.getElementById('styleSearch');
const startMoney=n=>(n/100).toLocaleString(studioLocale,{style:'currency',currency:'EUR'}),startPrice=p=>tr('ab')+' '+startMoney(p.priceCents);
for(const p of available.filter(v=>v.active)){const opt=document.createElement('option');opt.value=p.key;opt.textContent=(p.names[studioLang]||p.names.de)+' · '+startPrice(p);productSelect.append(opt)}
productSelect.value=available[initialProduct]?.active?productKeys[initialProduct]:available.find(p=>p.active).key;
const startUrl=()=> 'studio.html?lang='+studioLang+'&produkt='+encodeURIComponent(productSelect.value);
const startSlug=name=>name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss').replace(/[^a-z0-9]+/g,'-');
document.getElementById('selfStart').href=startUrl();
document.getElementById('studioAccountLink').href='konto.html?lang='+studioLang;
const filters=document.getElementById('styleFilters'),grid=document.getElementById('styleCards');let category=startCats.includes(studioParams.get('thema'))?studioParams.get('thema'):'Alle';
const el=id=>document.getElementById(id);
const local=(de,en,da)=>studioLang==='en'?en:studioLang==='da'?da:de;
const mobile=matchMedia('(max-width:800px)');
function syncPanel(){el('panel').open=!mobile.matches}
syncPanel();mobile.addEventListener?.('change',syncPanel);
el('home').textContent=local('Startseite','Home','Forside');
el('filterTitle').textContent=local('Filter & Suche','Filters & search','Filtre og søgning');
el('withPhoto').textContent=local('Mit eigenem Foto','With your photo','Med eget foto');
el('topic').textContent=local('Themen','Topics','Temaer');
el('nothing').textContent=local('Keine passenden Designs gefunden.','No matching designs.','Ingen matchende designs.');
el('reset').textContent=local('Filter zurücksetzen','Reset filters','Nulstil filtre');
el('sortLabel').textContent=local('Sortierung','Sort by','Sortering');
el('order').children[0].textContent=local('Empfohlen','Recommended','Anbefalet');
el('order').children[1].textContent=local('Neueste zuerst','Newest first','Nyeste først');
const listUrl=cat=>startUrl().replace('studio.html','studio-start.html')+(cat==='Alle'?'':'&thema='+encodeURIComponent(cat));
function startRender(){
 for(const button of filters.children)button.setAttribute('aria-pressed',String(button.dataset.cat===category));
 grid.replaceChildren();
 const prod=available.find(p=>p.key===productSelect.value);
 const product=prod.names[studioLang]||prod.names.de;
 document.getElementById('selfStart').href=startUrl();
 el('all').href=listUrl('Alle');
 el('current').textContent=category==='Alle'?'':'/ '+tr(category);
 const title=category==='Alle'?local('Alle Designs','All designs','Alle designs'):tr(category);
 el('stylesTitle').textContent=title;
 document.title=title+' | M&J Print';
 el('previewNote').textContent=prod.key==='t-shirt'?'':local('Vorschau auf schwarzem T-Shirt. Im Designer siehst du dein gewähltes Textil.','Preview on a black T-shirt. Your selected garment appears in the designer.','Eksempel på sort T-shirt. Se dit valgte tekstil i designeren.');
 el('stylePrice').textContent=startPrice(prod);
 el('related').replaceChildren();
 for(const cat of ['Alle','Haustiere','Paare','Familie','Verein & Sport','Geburtstag','Natur & Freizeit','Lustige Sprüche','Hobbys'].filter(v=>v!==category)){
  const link=document.createElement('a');link.href=listUrl(cat);link.textContent=tr(cat);el('related').append(link)
 }
 const q=search.value.trim().toLowerCase(),mode=el('photo').value,order=el('order').value;
 const indices=[...startStyles.keys()].filter(i=>{
  const [cat,name,count]=startStyles[i];
  return (category==='Alle'||cat===category)&&(!mode||Boolean(count)===(mode==='yes'))&&(!q||[cat,name,tr(cat),tr(name)].join(' ').toLowerCase().includes(q))
 });
 indices.sort((a,b)=>{
  if(order==='new')return b-a;
  if(order==='az'||order==='za')return (order==='az'?1:-1)*tr(startStyles[a][1]).localeCompare(tr(startStyles[b][1]),studioLocale);
  return Number(b>=133)-Number(a>=133)
 });
 el('total').textContent=indices.length+(indices.length===1?' Design':' Designs');
 el('empty').hidden=indices.length!==0;
 for(const i of indices){
  const [,name,count]=startStyles[i];
  const a=document.createElement('a'),picture=document.createElement('div'),label=document.createElement('strong'),meta=document.createElement('span');
  a.className='style-card';a.href=startUrl()+'&vorlage='+encodeURIComponent(startSlug(name));
  picture.className='style-preview';picture.setAttribute('aria-hidden','true');picture.dataset.action=local('Jetzt gestalten','Customise','Tilpas');
  if(i>=133){picture.style.backgroundImage='url(shirt-'+(i-133)+'.webp)';picture.style.backgroundSize='cover';picture.style.backgroundPosition='center'}
  else{
   const page=Math.floor(i/32),n=i%32;
   picture.style.backgroundImage='url(studio-template-previews'+(page?'-'+(page+1):'')+'.webp?v=4)';
   picture.style.backgroundPosition=((n%4)/3*100)+'% '+(Math.floor(n/4)/7*100)+'%'
  }
  label.textContent=tr(name);meta.className='meta';
  meta.textContent=product+(count?' · '+count+' '+tr(count===1?'Foto':'Fotos'):'');
  const price=document.createElement('div'),dots=document.createElement('span');
  price.className='price';price.textContent=startPrice(prod);dots.className='dots';
  const colors=['Schwarz','Weiß','Rot','Grün','Blau'].map(tr).join(', ');
  dots.setAttribute('role','img');dots.setAttribute('aria-label',colors);dots.title=colors;
  for(const color of ['#080808','#fff','#d8323d','#269359','#2870d4']){
   const dot=document.createElement('i');dot.style.background=color;dots.append(dot)
  }
  price.append(dots);a.append(picture,label,meta,price);grid.append(a)
 }
}
function selectCategory(cat){
 category=cat;search.value='';if(mobile.matches)el('panel').open=false;
 startRender();history.replaceState(null,'',listUrl(category));
}
for(const cat of startCats){
 const b=document.createElement('button');b.type='button';b.dataset.cat=cat;b.textContent=tr(cat);
 b.onclick=()=>selectCategory(cat);filters.append(b)
}
el('reset').onclick=()=>{el('photo').value='';selectCategory('Alle')};
productSelect.onchange=()=>{startRender();history.replaceState(null,'',listUrl(category))};
search.oninput=el('order').onchange=el('photo').onchange=startRender;
startRender();
